"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { Copy, FlipVertical2, Flag, Plus, RotateCcw, Undo2, Volume2, VolumeX } from "lucide-react";
import { Button } from "../components/ui";
import { json, type ChessGame, type ChessMoveResponse, type ChessReply, type ChessStatusResponse } from "../lib/api-types";
import Annotations, { markColor, toggleMark, type BoardMark } from "./Annotations";
import { usePieceMotion } from "./usePieceMotion";
import Thinking from "./Thinking";
import { findVersion, gemOf, versionName } from "./version";
import { noteTally } from "./status";
import { nodePost } from "./node";
import { BusyLine } from "./Floor";
import { Tally } from "./Record";
import { SOUND_KEY, clockText, freshGame, isOver, outcomeText, read, storeSaved, write, type Clocks, type Color, type Saved } from "./game";
import { applyMove, material, parseFen, premoveTargets, sqIndex, sqName, type Squares } from "./board";
import "./chess.css";

// The browser draws the board and collects moves (click, drag, keyboard or
// premove). Every move goes to the desktop with the whole game so far; it
// checks it, answers, and sends back the new position.

const NAME: Record<string, string> = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
const PREMOVE_PAUSE_MS = 350; // long enough to see Jewel's move before yours goes
const DRAG_SLOP = 5;
/** The least a reply takes to appear, so a quick move can still be followed. */
const MIN_REPLY_MS = 450;
const FOLD_KEY = "chess-open-";
/** How often an open game tells the desktop it's still there. */
const BEAT_MS = 20_000;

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

function engineNote(status: ChessStatusResponse | null): string {
  if (!status) return "Checking on the desktop…";
  if (!status.online) return "The desktop that runs JewelBot is off right now, so the board can't take moves.";
  if (!status.build?.playable) return "The current build can't choose moves yet, so random legal moves stand in.";
  return `The desktop's current build is ${status.build.commit?.slice(0, 7) ?? "unknown"}.`;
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

type Drag = { from: number; x: number; y: number; startX: number; startY: number; size: number; moved: boolean; wasSelected: boolean };

type Props = {
  saved: Saved;
  soundOn: boolean;
  status: ChessStatusResponse | null;
  /** JewelBot is away: the visitor's clock stands still. */
  paused?: boolean;
  onNewGame: () => void;
  onRematch: (game: Saved) => void;
};

export default function ChessClient({ saved, soundOn, status, paused, onNewGame, onRematch }: Props) {
  const [game, setGame] = useState<ChessGame>(saved.game);
  const { player, tc } = saved;
  const [flipped, setFlipped] = useState(saved.flipped);
  const [resigned, setResigned] = useState(saved.resigned);
  const [flagged, setFlagged] = useState<Color | null>(saved.flagged);
  const [clocks, setClocks] = useState<Clocks>(saved.clocks);
  /** True only while the desktop is searching: JewelBot's clock runs then. */
  const [thinking, setThinking] = useState(false);
  const [lastReply, setLastReply] = useState<ChessReply | null>(saved.reply);
  /** Moves shown on the board that the node hasn't answered yet. */
  const [pending, setPending] = useState<string | null>(saved.pending);
  const [busy, setBusy] = useState(saved.waiting);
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
  /** Which side panels are open; remembered in this browser. */
  const [folds, setFolds] = useState(() => ({ thinking: read(FOLD_KEY + "thinking") !== "0", moves: read(FOLD_KEY + "moves") !== "0" }));
  /** Waiting on "Resign this game?": from the Resign button, or on the way to a new game. */
  const [asking, setAsking] = useState<"resign" | "new" | null>(null);
  const [focusSq, setFocusSq] = useState<number>(sqIndex(saved.player === "white" ? "e2" : "e7"));

  const gameId = useRef(0);
  const queue = useRef<string[]>([]); // the same list as `premoves`, readable when a reply lands
  const soundRef = useRef(soundOn);
  const boardRef = useRef<HTMLDivElement>(null);
  const droppedOn = useRef<number | null>(null);
  const keepRef = useRef<HTMLSpanElement>(null);
  /** Everything worth keeping, readable when a reply lands or the page closes. */
  const record = useRef<Saved>(saved);
  const time = useRef<Clocks>({ ...saved.clocks });

  // A reply was owed when the page was last closed (or you're Black and the game is new).
  const sendRef = useRef<() => void>(() => {});
  const reportRef = useRef<(moves: string[], end: "player-timeout") => void>(() => {});
  useEffect(() => {
    const ids = gameId;
    const owed = saved.waiting && !isOver(saved) ? window.setTimeout(() => sendRef.current(), 0) : undefined;
    const keep = () => storeSaved({ ...record.current, clocks: { ...time.current } });
    keep();
    window.addEventListener("pagehide", keep);
    return () => {
      window.clearTimeout(owed);
      window.removeEventListener("pagehide", keep);
      ids.current += 1; // drop anything still in flight
      keep();
    };
  }, [saved]);

  const myColor = player === "white" ? "w" : "b";
  const opponent = findVersion(status, saved.version);
  const theirName: Color = player === "white" ? "black" : "white";
  const bottom: Color = flipped ? theirName : player;
  const over = game.outcome.over || resigned || flagged !== null;
  const myTurn = !over && !busy && game.turn === player;
  const running: Color | null = !tc || over || paused ? null : thinking ? theirName : myTurn && game.moves.length > 0 ? player : null;

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const startedWith = time.current[running];
    let spent = 0;
    let ticks = 0;
    const timer = window.setInterval(() => {
      const now = performance.now();
      spent += now - last;
      last = now;
      const left = Math.max(0, startedWith - spent);
      // JewelBot is only charged what the desktop reports; this display is an estimate.
      if (running === player) {
        time.current = { ...time.current, [running]: left };
        if (++ticks % 20 === 0) storeSaved({ ...record.current, clocks: { ...time.current } });
      }
      setClocks({ ...time.current, [running]: left });
      if (running === player && left <= 0) {
        gameId.current += 1;
        queue.current = [];
        setPremoves([]);
        setSelected(null);
        setDrag(null);
        setPromo(null);
        setFlagged(player);
        record.current = { ...record.current, flagged: player, waiting: false, clocks: { ...time.current } };
        storeSaved(record.current);
        reportRef.current(record.current.game.moves, "player-timeout");
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [running, player]);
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
    record.current = { ...record.current, ...next, clocks: { ...time.current } };
    storeSaved(record.current);
  }

  function clockFor() {
    if (!tc) return undefined;
    // At least 1 ms, so a clock that has just run out is still a valid number.
    const ms = (c: Color) => Math.max(1, Math.round(time.current[c]));
    return { wtime: ms("white"), btime: ms("black"), winc: tc.incMs, binc: tc.incMs };
  }

  async function ask(moves: string[], reply: boolean, end?: "resign" | "player-timeout" | "jewel-timeout"): Promise<ChessMoveResponse> {
    const body = { moves, reply, clock: reply ? clockFor() : undefined, game: saved.id, tc: tc?.id ?? "none", end, version: saved.version ?? undefined };
    const data = await json<ChessMoveResponse>(await nodePost("/move", body, { keepalive: Boolean(end) }));
    if (data.ok) noteTally(data.tally);
    return data;
  }

  // While the game is on screen and unfinished, keep its board. Closing the tab frees it.
  useEffect(() => {
    if (over) return;
    const hello = () => void nodePost("/beat", { game: saved.id }, { timeoutMs: 8000 }).catch(() => {});
    const timer = window.setInterval(hello, BEAT_MS);
    const seen = () => {
      if (!document.hidden) hello();
    };
    document.addEventListener("visibilitychange", seen);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", seen);
    };
  }, [over, saved.id]);

  /** A move that didn't go through gives back its increment; sending it again adds it again. */
  function returnIncrement(mine: string | null) {
    if (!mine || !tc || !record.current.game.moves.length) return;
    time.current = { ...time.current, [player]: Math.max(0, time.current[player] - tc.incMs) };
    setClocks({ ...time.current });
  }

  function fail(message: string, keepOwed = false) {
    setThinking(false);
    setPending(null);
    if (!keepOwed) persist({ waiting: false, pending: null });
    setQueue([]);
    setSelected(null);
    setBusy(false);
    setError(message);
  }

  /** `moves` includes your newest move, `mine`; both are saved until the desktop confirms them. */
  async function send(moves: string[], mine: string | null, id: number) {
    setBusy(true);
    setThinking(true);
    setError(null);
    setPending(mine);
    persist({ waiting: true, pending: mine });
    const started = performance.now();
    let data: ChessMoveResponse;
    try {
      data = await ask(moves, true);
      const early = MIN_REPLY_MS - (performance.now() - started);
      if (early > 0) await new Promise((done) => window.setTimeout(done, early));
    } catch {
      if (id === gameId.current) {
        returnIncrement(mine);
        fail("Couldn't reach the board. Check your connection and try that move again.", true);
      }
      return;
    }
    if (id !== gameId.current) return; // resigned, a new game, or the page moved on while this one was thinking
    if (!data.ok) {
      returnIncrement(mine);
      fail(data.error);
      return;
    }
    setThinking(false);
    setGame(data);
    setPending(null);
    setLastReply(data.reply);
    let ranOut: Color | null = null;
    if (tc && data.reply) {
      const left = time.current[theirName] - data.reply.ms;
      if (left <= 0) ranOut = theirName;
      time.current = { ...time.current, [theirName]: left <= 0 ? 0 : left + tc.incMs };
      setClocks({ ...time.current });
    }
    if (ranOut) {
      setFlagged(ranOut);
      void ask(data.moves, false, "jewel-timeout").catch(() => {});
    }
    persist({ game: data, reply: data.reply, waiting: false, pending: null, flagged: ranOut });
    if (data.reply && soundRef.current) knock(data.reply.san.includes("x"));

    const next = queue.current[0];
    if (!next || data.outcome.over || ranOut) {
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
      addIncrement();
      void send([...data.moves, head], head, id);
    }, PREMOVE_PAUSE_MS);
  }

  function addIncrement() {
    if (!tc || !record.current.game.moves.length) return;
    time.current = { ...time.current, [player]: time.current[player] + tc.incMs };
    setClocks({ ...time.current });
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
    addIncrement();
    void send([...game.moves, uci], uci, gameId.current);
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
    setThinking(false);
    setCopied(false);
  }

  // Back to your previous turn: your move and JewelBot's answer to it.
  const takebackTo = game.moves.length - (game.turn === player ? 2 : 1);
  const canTakeBack = !tc && !busy && takebackTo >= (player === "white" ? 0 : 1);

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
      record.current = { ...record.current, game: data };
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
    persist({ resigned: true, waiting: false, pending: null });
    void ask(game.moves, false, "resign").catch(() => {});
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

  useEffect(() => {
    if (asking) keepRef.current?.querySelector("button")?.focus();
  }, [asking]);

  /** There's a game to lose once you've made a move in it. */
  const inProgress = !over && (game.moves.length >= (player === "white" ? 1 : 2) || pending !== null);

  function confirmResign() {
    const then = asking;
    setAsking(null);
    if (!inProgress) return;
    resign();
    if (then === "new") onNewGame();
  }

  async function copyMoves() {
    const loser = resigned ? player : flagged;
    const result = loser ? (loser === "white" ? "0-1" : "1-0") : (game.outcome.result ?? "*");
    const control = tc ? `${tc.baseMs / 1000}+${tc.incMs / 1000}` : "-";
    const body = game.san.map((m, i) => (i % 2 ? m : `${i / 2 + 1}. ${m}`)).join(" ");
    const you = "Visitor";
    const pgn = `[Event "bennett-anderson.com/chess"]\n[White "${player === "white" ? you : "JewelBot"}"]\n[Black "${player === "black" ? you : "JewelBot"}"]\n[Result "${result}"]\n[TimeControl "${control}"]\n\n${body} ${result}\n`;
    try {
      await navigator.clipboard.writeText(pgn);
      setCopied(true);
    } catch {
      setError("Your browser wouldn't allow copying.");
    }
  }

  function fold(name: "thinking" | "moves") {
    write(FOLD_KEY + name, folds[name] ? "0" : "1");
    setFolds({ ...folds, [name]: !folds[name] });
  }

  function toggleSound() {
    const next = !sound;
    soundRef.current = next;
    setSound(next);
    write(SOUND_KEY, next ? "1" : "0");
    if (next) knock(false);
  }

  useEffect(() => {
    reportRef.current = (moves, end) => void ask(moves, false, end).catch(() => {});
    sendRef.current = () => void send(saved.pending ? [...saved.game.moves, saved.pending] : saved.game.moves, saved.pending, gameId.current);
  });

  const order: number[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      order.push(bottom === "white" ? (7 - row) * 8 + col : row * 8 + (7 - col));
    }
  }

  let statusLine: string;
  if (error) statusLine = error;
  else if (over) statusLine = outcomeText({ ...saved, game, resigned, flagged });
  else if (premoves.length) statusLine = `${premoves.length === 1 ? "Premove" : `${premoves.length} premoves`} queued. Click an empty square or press Esc to cancel.`;
  else if (busy) statusLine = "JewelBot is thinking. You can premove";
  else if (tc && !game.moves.length) statusLine = "Your move. Your clock starts after it.";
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
        {tc ? (
          <span className="ch-clock" data-running={running === color} data-low={clocks[color] < 20_000} role="timer" aria-label={`${isYou ? "Your" : "JewelBot's"} clock`}>
            {clockText(clocks[color])}
          </span>
        ) : null}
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
        <p className="ch-underboard">
          <Link href="/chess/read">Read how JewelBot works &rarr;</Link>
        </p>
        <BusyLine />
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

        {over && opponent ? (
          <p className="ch-result-record">
            <span className="md-label">{versionName(opponent.version)}&rsquo;s record</span>
            <Tally record={opponent.record} label={`${versionName(opponent.version)}'s record`} />
          </p>
        ) : null}

        {asking && !over ? (
          <div className="ch-confirm" role="alertdialog" aria-labelledby="ch-confirm-title" aria-describedby="ch-confirm-text" onKeyDown={(e) => e.key === "Escape" && setAsking(null)}>
            <strong id="ch-confirm-title">Resign this game?</strong>
            <p id="ch-confirm-text" className="ch-note">
              It counts as a win for JewelBot.{tc ? " Your clock keeps running while you decide." : ""}
            </p>
            <div className="ch-actions">
              <Button variant="primary" size="sm" onClick={confirmResign}>
                Yes, resign
              </Button>
              {/* Focus lands on the safe answer, so a stray Enter can't resign. */}
              <span ref={keepRef}>
                <Button size="sm" onClick={() => setAsking(null)}>
                  Keep playing
                </Button>
              </span>
            </div>
          </div>
        ) : null}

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

        {error && !over && !busy && game.turn !== player ? (
          <div className="ch-actions">
            <Button variant="primary" size="sm" onClick={() => void send(game.moves, null, gameId.current)}>
              Try again
            </Button>
          </div>
        ) : null}
        <p className="ch-note">
          <strong>{tc ? `${tc.label} ${tc.kind.toLowerCase()}` : "No clock"}</strong>, you play {player} against {versionName(opponent?.version ?? saved.version)}.
          {opponent && !opponent.current && !over ? (
            <span className="ch-opponent">
              {gemOf(opponent.version) ? "Its" : "This earlier version\u2019s"} record: <Tally record={opponent.record} label={`${versionName(opponent.version)}'s record`} />
            </span>
          ) : null}
        </p>
        <div className="ch-actions">
          {over ? (
            <Button variant="primary" size="sm" onClick={() => onRematch(freshGame(theirName, tc, saved.version ?? null))} iconLeft={<RotateCcw size={14} aria-hidden="true" />}>
              Rematch, sides swapped
            </Button>
          ) : null}
          <Button variant={over ? "secondary" : "primary"} size="sm" onClick={() => (inProgress ? setAsking("new") : onNewGame())} iconLeft={<Plus size={14} aria-hidden="true" />}>
            New game
          </Button>
        </div>

        <div className="ch-actions">
          {tc ? null : (
            <Button size="sm" onClick={() => void takeBack()} disabled={!canTakeBack} iconLeft={<Undo2 size={14} aria-hidden="true" />}>
              Take back
            </Button>
          )}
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
          <Button size="sm" onClick={() => setAsking("resign")} disabled={!inProgress} iconLeft={<Flag size={14} aria-hidden="true" />}>
            Resign
          </Button>
          <Button size="sm" onClick={() => void copyMoves()} disabled={!game.moves.length} iconLeft={<Copy size={14} aria-hidden="true" />}>
            {copied ? "Copied" : "Copy PGN"}
          </Button>
        </div>

        <Thinking reply={lastReply} gem={Boolean(gemOf(opponent?.version ?? saved.version))} open={folds.thinking} onToggle={() => fold("thinking")} />

        {pairs.length ? (
          <button type="button" className="ch-fold ch-fold-bar" aria-expanded={folds.moves} aria-controls="ch-move-list" onClick={() => fold("moves")}>
            <span className="md-label">Moves ({pairs.length})</span>
          </button>
        ) : null}
        {pairs.length && folds.moves ? (
          <ol id="ch-move-list" className="ch-moves" aria-label="Moves" ref={(el) => el?.scrollTo(0, el.scrollHeight)}>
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
