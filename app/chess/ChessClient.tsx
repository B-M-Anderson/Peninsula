"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { Copy, FlipVertical2, Flag, Undo2, Volume2, VolumeX } from "lucide-react";
import { Button } from "../components/ui";
import { json, type ChessGame, type ChessMoveResponse, type ChessReply, type ChessStatusResponse } from "../lib/api-types";
import Annotations, { markColor, toggleMark, type BoardMark } from "./Annotations";
import { usePieceMotion } from "./usePieceMotion";
import { applyMove, material, parseFen, premoveTargets, sqIndex, sqName, type Squares } from "./board";
import "./chess.css";

// The browser draws the board and collects moves (click, drag, keyboard or
// premove). Every move goes to /api/chess/move with the whole game so far; the
// desktop node checks it, answers, and sends back the new position.

type Color = "white" | "black";

const START_LEGAL = [
  "a2a3", "a2a4", "b2b3", "b2b4", "c2c3", "c2c4", "d2d3", "d2d4", "e2e3", "e2e4",
  "f2f3", "f2f4", "g2g3", "g2g4", "h2h3", "h2h4", "b1a3", "b1c3", "g1f3", "g1h3",
];
const START: ChessGame = {
  fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  moves: [],
  san: [],
  turn: "white",
  check: false,
  legal: START_LEGAL,
  outcome: { over: false, result: null, reason: null },
};

const NAME: Record<string, string> = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
const PREMOVE_PAUSE_MS = 350; // long enough to see Jewel's move before yours goes
const DRAG_SLOP = 5;

// ---- saved game and preferences (this browser only) -------------------------

type Saved = { game: ChessGame; player: Color; flipped: boolean; resigned: boolean; reply: ChessReply | null };
const SAVE_KEY = "chess-game";
const SOUND_KEY = "chess-sound";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage blocked: the game just won't survive a refresh
  }
}
function loadSaved(): Saved | null {
  try {
    const s = JSON.parse(read(SAVE_KEY) ?? "null") as Saved | null;
    return s && Array.isArray(s.game?.moves) && Array.isArray(s.game?.legal) ? s : null;
  } catch {
    return null;
  }
}

let audio: AudioContext | null = null;
/** A short wooden knock; a capture sits lower. */
function knock(capture: boolean) {
  try {
    audio ??= new AudioContext();
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(capture ? 190 : 320, t);
    osc.frequency.exponentialRampToValueAtTime(capture ? 70 : 120, t + 0.07);
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  } catch {
    // no audio available
  }
}

// ---- words ------------------------------------------------------------------

function outcomeText(game: ChessGame, player: Color): string {
  const o = game.outcome;
  if (!o.over) return "";
  if (o.reason === "checkmate") return o.winner === player ? "Checkmate. You beat JewelBot." : "Checkmate. JewelBot wins.";
  const why: Record<string, string> = {
    stalemate: "stalemate",
    insufficient_material: "insufficient material",
    threefold_repetition: "threefold repetition",
    fivefold_repetition: "fivefold repetition",
    fifty_moves: "the fifty-move rule",
    seventyfive_moves: "the seventy-five-move rule",
  };
  return `Draw by ${why[o.reason ?? ""] ?? "rule"}.`;
}

function engineNote(status: ChessStatusResponse | null): string {
  if (!status) return "Checking on the desktop…";
  if (!status.online) {
    return status.note === "not set up yet"
      ? "The board isn't connected to the desktop yet."
      : "The desktop that runs JewelBot is off right now, so the board can't take moves.";
  }
  if (!status.build?.playable) return "The current build can't choose moves yet, so random legal moves stand in.";
  return `Running build ${status.build.commit?.slice(0, 7) ?? "unknown"}.`;
}

function Thinking({ reply }: { reply: ChessReply | null }) {
  const s = reply?.search;
  if (!reply) return <p className="ch-note">After each reply, JewelBot&rsquo;s own search report shows up here.</p>;
  if (reply.by === "random") return <p className="ch-note">JewelBot couldn&rsquo;t answer, so {reply.san} was picked at random.</p>;
  if (!s) return <p className="ch-note">{reply.san}: no search report for this move (it may have been the only legal one).</p>;
  const pawns = (s.cp ?? 0) / 100;
  const share = s.mate !== null ? (s.mate > 0 ? 1 : 0) : 0.5 + Math.max(-0.5, Math.min(0.5, pawns / 18));
  const verdict =
    s.mate !== null
      ? `It sees a forced mate for ${s.mate > 0 ? "White" : "Black"}.`
      : s.cp === 0
        ? "By its count, the position is even."
        : `By its count, ${pawns > 0 ? "White" : "Black"} is ahead by ${Math.abs(pawns).toFixed(Math.abs(pawns) % 1 ? 1 : 0)}.`;
  return (
    <>
      <p className="ch-note">
        Played <strong>{reply.san}</strong> after looking {s.depth} half-moves ahead, in {(reply.ms / 1000).toFixed(1)} s. {verdict}
      </p>
      <div className="ch-eval" role="img" aria-label={verdict}>
        <span style={{ width: `${share * 100}%` }} />
      </div>
    </>
  );
}

function Taken({ types, color, ahead }: { types: string[]; color: "w" | "b"; ahead: number }) {
  return (
    <span className="ch-taken" aria-label={types.length ? `Captured: ${types.map((t) => NAME[t]).join(", ")}` : "Nothing captured yet"}>
      {types.map((t, i) => (
        <span key={i} className="ch-piece" data-piece={color + t} aria-hidden="true" />
      ))}
      {ahead > 0 ? <span className="ch-ahead">+{ahead}</span> : null}
    </span>
  );
}

// ---- the board ---------------------------------------------------------------

export default function ChessClient() {
  // The saved game only exists in the browser, so the board mounts again once
  // hydrated and starts from it. The server render is a fresh board.
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  // Asked for here, above the part that mounts twice, so it's one request per visit.
  const [status, setStatus] = useState<ChessStatusResponse | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/chess/status")
      .then(json<ChessStatusResponse>)
      .then((st) => live && setStatus(st))
      .catch(() => live && setStatus({ online: false, note: "unreachable" }));
    return () => {
      live = false;
    };
  }, []);
  return <Game status={status} key={hydrated ? "client" : "server"} saved={hydrated ? loadSaved() : null} soundOn={hydrated && read(SOUND_KEY) === "1"} />;
}

type Drag = { from: number; x: number; y: number; startX: number; startY: number; size: number; moved: boolean; wasSelected: boolean };

function Game({ saved, soundOn, status }: { saved: Saved | null; soundOn: boolean; status: ChessStatusResponse | null }) {
  const [game, setGame] = useState<ChessGame>(saved?.game ?? START);
  const [player, setPlayer] = useState<Color>(saved?.player ?? "white");
  const [flipped, setFlipped] = useState(saved?.flipped ?? false);
  const [resigned, setResigned] = useState(saved?.resigned ?? false);
  const [lastReply, setLastReply] = useState<ChessReply | null>(saved?.reply ?? null);
  /** Moves shown on the board that the node hasn't answered yet. */
  const [pending, setPending] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [premoves, setPremoves] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [marks, setMarks] = useState<BoardMark[]>([]);
  /** The arrow being drawn while the right button is held. */
  const [drawing, setDrawing] = useState<BoardMark | null>(null);
  const [promo, setPromo] = useState<{ from: string; to: string } | null>(null);
  const [sound, setSound] = useState(soundOn);
  const [copied, setCopied] = useState(false);
  const [focusSq, setFocusSq] = useState<number>(sqIndex("e2"));

  const gameId = useRef(0);
  const queue = useRef<string[]>([]); // the same list as `premoves`, readable when a reply lands
  const soundRef = useRef(soundOn);
  const boardRef = useRef<HTMLDivElement>(null);
  const droppedOn = useRef<number | null>(null);

  useEffect(() => {
    const ids = gameId;
    return () => {
      ids.current += 1; // drop anything still in flight
    };
  }, []);

  const myColor = player === "white" ? "w" : "b";
  const bottom: Color = flipped ? (player === "white" ? "black" : "white") : player;
  const over = game.outcome.over || resigned;
  const myTurn = !over && !busy && game.turn === player;
  const premoving = !over && busy;
  const canAct = myTurn || premoving;

  // What's drawn: the node's position, plus your move while it's in flight, plus queued premoves.
  let shown: Squares = parseFen(game.fen);
  if (pending) shown = applyMove(shown, pending);
  const afterPending = shown;
  for (const m of premoves) shown = applyMove(shown, m);

  const legalFrom = (sq: number) => game.legal.filter((m) => m.startsWith(sqName(sq)));
  const targetsOf = (sq: number): number[] =>
    myTurn ? legalFrom(sq).map((m) => sqIndex(m.slice(2, 4))) : premoving ? premoveTargets(shown, sq) : [];
  const grabbable = (sq: number) => canAct && shown[sq]?.color === myColor && targetsOf(sq).length > 0;
  const targets = new Set(selected === null ? [] : targetsOf(selected));

  const lastMove = pending ?? game.moves.at(-1);
  const lastSquares = new Set(lastMove ? [sqIndex(lastMove.slice(0, 2)), sqIndex(lastMove.slice(2, 4))] : []);
  const premoveSquares = new Set(premoves.flatMap((m) => [sqIndex(m.slice(0, 2)), sqIndex(m.slice(2, 4))]));
  const kingInCheck = game.check && !pending ? shown.findIndex((p) => p?.type === "k" && p.color === (game.turn === "white" ? "w" : "b")) : -1;
  const { lost, balance } = material(afterPending);
  usePieceMotion(boardRef, shown, bottom, droppedOn);

  function setQueue(next: string[]) {
    queue.current = next;
    setPremoves(next);
  }

  function persist(next: Partial<Saved>) {
    write(SAVE_KEY, JSON.stringify({ game, player, flipped, resigned, reply: lastReply, ...next } satisfies Saved));
  }

  async function ask(moves: string[], reply: boolean): Promise<ChessMoveResponse> {
    const r = await fetch("/api/chess/move", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moves, reply }),
    });
    return json<ChessMoveResponse>(r);
  }

  function fail(message: string) {
    setPending(null);
    setQueue([]);
    setSelected(null);
    setBusy(false);
    setError(message);
  }

  /** `who` is passed in because a premove or a new game runs before state has re-rendered. */
  async function send(moves: string[], mine: string | null, who: Color, id: number) {
    setBusy(true);
    setError(null);
    setPending(mine);
    let data: ChessMoveResponse;
    try {
      data = await ask(moves, true);
    } catch {
      if (id === gameId.current) fail("Couldn't reach the board. Check your connection and try that move again.");
      return;
    }
    if (id !== gameId.current) return; // a new game or takeback happened while this one was thinking
    if (!data.ok) {
      fail(data.error);
      return;
    }
    setGame(data);
    setPending(null);
    setLastReply(data.reply);
    persist({ game: data, player: who, resigned: false, reply: data.reply });
    if (data.reply && soundRef.current) knock(data.reply.san.includes("x"));

    const next = queue.current[0];
    if (!next || data.outcome.over) {
      setQueue([]);
      setSelected(null);
      setBusy(false);
      return;
    }
    // Stay "busy" through the pause so more premoves can be queued behind this one.
    window.setTimeout(() => {
      if (id !== gameId.current) return;
      const head = queue.current[0]; // may have been cancelled during the pause
      if (!head || !data.legal.includes(head)) {
        setQueue([]);
        setSelected(null);
        setBusy(false);
        return;
      }
      setQueue(queue.current.slice(1));
      if (soundRef.current) knock(false);
      void send([...data.moves, head], head, who, id);
    }, PREMOVE_PAUSE_MS);
  }

  /** Your move or premove from `from` to `to`. `dragged` skips the slide: you already carried it there. */
  function attempt(from: number, to: number, dragged: boolean) {
    setSelected(null);
    const base = sqName(from) + sqName(to);
    if (premoving) {
      if (dragged) droppedOn.current = to;
      const piece = shown[from];
      const lastRank = Math.floor(to / 8) === 0 || Math.floor(to / 8) === 7;
      setQueue([...queue.current, piece?.type === "p" && lastRank ? `${base}q` : base]);
      return;
    }
    const matches = game.legal.filter((m) => m.startsWith(base));
    if (matches.length > 1) setPromo({ from: sqName(from), to: sqName(to) });
    else if (matches.length === 1) play(matches[0], dragged);
  }

  function play(uci: string, dragged = false) {
    setPromo(null);
    setSelected(null);
    droppedOn.current = dragged ? sqIndex(uci.slice(2, 4)) : null;
    if (soundRef.current) knock(Boolean(parseFen(game.fen)[sqIndex(uci.slice(2, 4))]));
    void send([...game.moves, uci], uci, player, gameId.current);
  }

  function reset() {
    gameId.current += 1;
    setQueue([]);
    setPending(null);
    setSelected(null);
    setPromo(null);
    setDrag(null);
    setDrawing(null);
    setMarks([]);
    setError(null);
    setBusy(false);
    setCopied(false);
  }

  function newGame(color: Color) {
    reset();
    setGame(START);
    setPlayer(color);
    setFlipped(false);
    setResigned(false);
    setLastReply(null);
    setFocusSq(sqIndex(color === "white" ? "e2" : "e7"));
    persist({ game: START, player: color, flipped: false, resigned: false, reply: null });
    if (color === "black") void send([], null, color, gameId.current);
  }

  // Back to your previous turn: your move and JewelBot's answer to it.
  const takebackTo = game.moves.length - (game.turn === player ? 2 : 1);
  const canTakeBack = !busy && takebackTo >= (player === "white" ? 0 : 1);

  async function takeBack() {
    reset();
    const id = gameId.current;
    setBusy(true);
    try {
      const data = await ask(game.moves.slice(0, takebackTo), false);
      if (id !== gameId.current) return;
      if (!data.ok) return fail(data.error);
      setGame(data);
      setResigned(false);
      setLastReply(null);
      setBusy(false);
      persist({ game: data, resigned: false, reply: null });
    } catch {
      if (id === gameId.current) fail("Couldn't reach the board to take that back.");
    }
  }

  function resign() {
    reset();
    setResigned(true);
    persist({ resigned: true });
  }

  function cancelPremoves() {
    if (queue.current.length) setQueue([]);
    setSelected(null);
    setPromo(null);
  }

  // ---- pointer: one path for clicking and dragging, mouse or touch ----------

  function squareAt(x: number, y: number): number | null {
    const r = boardRef.current?.getBoundingClientRect();
    if (!r) return null;
    const col = Math.floor(((x - r.left) / r.width) * 8);
    const row = Math.floor(((y - r.top) / r.height) * 8);
    if (col < 0 || col > 7 || row < 0 || row > 7) return null;
    return bottom === "white" ? (7 - row) * 8 + col : row * 8 + (7 - col);
  }

  /** A press on a square, from a mouse, a finger or the keyboard. Returns true if a piece was picked up. */
  function press(sq: number): boolean {
    setFocusSq(sq);
    setPromo(null);
    if (selected !== null && targets.has(sq)) {
      attempt(selected, sq, false);
      return false;
    }
    if (grabbable(sq)) {
      setSelected(sq);
      return true;
    }
    if (premoves.length) cancelPremoves();
    else setSelected(null);
    return false;
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    const sq = squareAt(e.clientX, e.clientY);
    if (sq === null) return;
    if (e.button === 2) {
      // With premoves waiting, a right click cancels them instead of drawing.
      if (queue.current.length) return cancelPremoves();
      e.preventDefault();
      boardRef.current?.setPointerCapture(e.pointerId);
      setSelected(null);
      setDrawing({ from: sq, to: sq, color: markColor(e, true) });
      return;
    }
    if (e.button !== 0) return;
    setMarks([]);
    const wasSelected = selected === sq;
    if (!press(sq)) return;
    e.preventDefault();
    boardRef.current?.setPointerCapture(e.pointerId);
    const size = (boardRef.current?.getBoundingClientRect().width ?? 0) / 8;
    setDrag({ from: sq, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, size, moved: false, wasSelected });
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (drawing) {
      const to = squareAt(e.clientX, e.clientY);
      if (to !== null && to !== drawing.to) setDrawing({ from: drawing.from, to, color: markColor(e, to === drawing.from) });
      return;
    }
    if (!drag) return;
    // The right button pressed mid-drag puts the piece back.
    if (e.buttons & 2) {
      setDrag(null);
      setSelected(null);
      return;
    }
    const moved = drag.moved || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > DRAG_SLOP;
    setDrag({ ...drag, x: e.clientX, y: e.clientY, moved });
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    if (drawing) {
      if (e.button !== 2) return;
      setDrawing(null);
      const to = squareAt(e.clientX, e.clientY);
      if (to !== null) setMarks((all) => toggleMark(all, { from: drawing.from, to, color: markColor(e, to === drawing.from) }));
      return;
    }
    if (!drag || e.button !== 0) return;
    setDrag(null);
    if (!drag.moved) {
      if (drag.wasSelected) setSelected(null); // second tap puts it back down
      return;
    }
    const to = squareAt(e.clientX, e.clientY);
    if (to !== null && to !== drag.from && targetsOf(drag.from).includes(to)) attempt(drag.from, to, true);
  }

  // One tab stop for the whole board; arrows move, Enter or Space presses, Escape cancels.
  function onBoardKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") return cancelPremoves();
    const turn = bottom === "black" ? -1 : 1;
    const step: Record<string, [number, number]> = { ArrowUp: [0, turn], ArrowDown: [0, -turn], ArrowLeft: [-turn, 0], ArrowRight: [turn, 0] };
    const d = step[e.key];
    if (!d) return;
    e.preventDefault();
    const file = Math.min(7, Math.max(0, (focusSq % 8) + d[0]));
    const rank = Math.min(7, Math.max(0, Math.floor(focusSq / 8) + d[1]));
    const next = rank * 8 + file;
    setFocusSq(next);
    boardRef.current?.querySelector<HTMLButtonElement>(`[data-sq="${next}"]`)?.focus();
  }

  async function copyMoves() {
    const result = resigned ? (player === "white" ? "0-1" : "1-0") : (game.outcome.result ?? "*");
    const body = game.san.map((m, i) => (i % 2 ? m : `${i / 2 + 1}. ${m}`)).join(" ");
    const you = "Visitor";
    const pgn = `[Event "bennett-anderson.com/chess"]\n[White "${player === "white" ? you : "JewelBot"}"]\n[Black "${player === "black" ? you : "JewelBot"}"]\n[Result "${result}"]\n\n${body} ${result}\n`;
    try {
      await navigator.clipboard.writeText(pgn);
      setCopied(true);
    } catch {
      setError("Your browser wouldn't allow copying.");
    }
  }

  function toggleSound() {
    const next = !sound;
    soundRef.current = next;
    setSound(next);
    write(SOUND_KEY, next ? "1" : "0");
    if (next) knock(false);
  }

  const order: number[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      order.push(bottom === "white" ? (7 - row) * 8 + col : row * 8 + (7 - col));
    }
  }

  let statusLine: string;
  if (error) statusLine = error;
  else if (resigned) statusLine = "You resigned. JewelBot wins.";
  else if (game.outcome.over) statusLine = outcomeText(game, player);
  else if (premoves.length) statusLine = `${premoves.length === 1 ? "Premove" : `${premoves.length} premoves`} queued. Click an empty square or press Esc to cancel.`;
  else if (busy) statusLine = "JewelBot is thinking. You can premove";
  else if (game.turn === player) statusLine = game.check ? "Your move. You're in check." : "Your move.";
  else statusLine = "Waiting for JewelBot.";

  const pairs: Array<[number, string, string | undefined]> = [];
  for (let i = 0; i < game.san.length; i += 2) pairs.push([i / 2 + 1, game.san[i], game.san[i + 1]]);

  const strip = (color: Color) => {
    const isYou = color === player;
    const c = color === "white" ? "w" : "b";
    const theirs = c === "w" ? "b" : "w";
    return (
      <div className="ch-player" data-turn={!over && (busy ? !isYou : isYou)}>
        {isYou ? (
          <span className="ch-avatar" aria-hidden="true">You</span>
        ) : (
          <span className="ch-avatar" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="thumb-light" src="/thumbnails/jewel.png" alt="" width={36} height={36} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="thumb-dark" src="/thumbnails/jewel-dark.png" alt="" width={36} height={36} />
          </span>
        )}
        <span className="ch-who">
          <strong>{isYou ? "You" : "JewelBot"}</strong>
          <Taken types={lost[theirs]} color={theirs} ahead={c === "w" ? balance : -balance} />
        </span>
      </div>
    );
  };

  const ghost = drag?.moved ? shown[drag.from] : null;

  return (
    <div className="ch">
      <div className="ch-main">
        {strip(bottom === "white" ? "black" : "white")}
        <div
          ref={boardRef}
          className="ch-board"
          role="group"
          aria-label={`Chess board, you play ${player}`}
          data-dragging={Boolean(drag?.moved)}
          onKeyDown={onBoardKey}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            setDrag(null);
            setDrawing(null);
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <Annotations marks={drawing ? [...marks.filter((m) => m.from !== drawing.from || m.to !== drawing.to), drawing] : marks} flipped={bottom === "black"} />
          {order.map((sq) => {
            const p = shown[sq];
            const name = sqName(sq);
            const label = p ? `${name}, ${p.color === "w" ? "white" : "black"} ${NAME[p.type]}` : name;
            const isTarget = targets.has(sq);
            return (
              <button
                key={sq}
                type="button"
                className="ch-sq"
                data-sq={sq}
                data-dark={(Math.floor(sq / 8) + (sq % 8)) % 2 === 0}
                data-sel={selected === sq}
                data-target={isTarget}
                data-occupied={Boolean(p)}
                data-last={lastSquares.has(sq)}
                data-pre={premoveSquares.has(sq)}
                data-check={kingInCheck === sq}
                data-grab={grabbable(sq)}
                data-can={isTarget || grabbable(sq)}
                tabIndex={focusSq === sq ? 0 : -1}
                aria-label={isTarget ? `${label}, ${premoving ? "premove here" : "move here"}` : label}
                aria-pressed={selected === sq}
                // Mouse and touch arrive as pointer events above; detail 0 means the keyboard.
                onClick={(e) => {
                  if (e.detail === 0) {
                    if (selected === sq) setSelected(null);
                    else press(sq);
                  }
                }}
              >
                {p ? <span className="ch-piece" data-piece={p.color + p.type} data-lifted={Boolean(drag?.moved && drag.from === sq)} aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
        {ghost && drag
          ? createPortal(
              <span className="ch-ghost ch-piece" data-piece={ghost.color + ghost.type} style={{ left: drag.x, top: drag.y, width: drag.size, height: drag.size }} aria-hidden="true" />,
              document.body,
            )
          : null}
        {strip(bottom)}
      </div>

      <div className="ch-side">
        <p className="ch-status" role="status" aria-live="polite">
          {statusLine}
          {busy && !error && !premoves.length ? (
            <span className="ch-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          ) : null}
        </p>

        {promo ? (
          <div className="ch-promo" role="group" aria-label="Promote to">
            <span className="md-label">Promote to</span>
            {["q", "r", "b", "n"].map((t) => (
              <button key={t} type="button" aria-label={NAME[t]} onClick={() => play(`${promo.from}${promo.to}${t}`)}>
                <span className="ch-piece" data-piece={myColor + t} aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : null}

        <div className="ch-actions">
          <Button variant="primary" size="sm" onClick={() => newGame("white")}>
            Play white
          </Button>
          <Button size="sm" onClick={() => newGame("black")}>
            Play black
          </Button>
        </div>

        <div className="ch-actions">
          <Button size="sm" onClick={() => void takeBack()} disabled={!canTakeBack} iconLeft={<Undo2 size={14} aria-hidden="true" />}>
            Take back
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setFlipped(!flipped);
              persist({ flipped: !flipped });
            }}
            pressed={flipped}
            iconLeft={<FlipVertical2 size={14} aria-hidden="true" />}
          >
            Flip
          </Button>
          <Button size="sm" onClick={toggleSound} pressed={sound} iconLeft={sound ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}>
            Sound
          </Button>
          <Button size="sm" onClick={resign} disabled={over || game.moves.length < 2} iconLeft={<Flag size={14} aria-hidden="true" />}>
            Resign
          </Button>
          <Button size="sm" onClick={() => void copyMoves()} disabled={!game.moves.length} iconLeft={<Copy size={14} aria-hidden="true" />}>
            {copied ? "Copied" : "Copy PGN"}
          </Button>
        </div>

        <section className="ch-panel" aria-labelledby="ch-thinking">
          <h2 id="ch-thinking" className="md-label">What JewelBot was thinking</h2>
          <Thinking reply={lastReply} />
        </section>

        {pairs.length ? (
          <ol className="ch-moves" aria-label="Moves" ref={(el) => el?.scrollTo(0, el.scrollHeight)}>
            {pairs.map(([n, w, b]) => (
              <li key={n}>
                <span className="ch-no">{n}.</span>
                <span>{w}</span>
                <span>{b ?? ""}</span>
              </li>
            ))}
          </ol>
        ) : null}

        <p className="ch-note">{engineNote(status)}</p>
      </div>
    </div>
  );
}
