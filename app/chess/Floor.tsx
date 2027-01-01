"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import type { ChessFloorResponse } from "../lib/api-types";
import { parseFen, sqIndex } from "./board";
import { clockTime, closingSoon, useFloor, waitText } from "./floor";
import { START_GAME } from "./game";
import { WATCH_LABEL, WATCH_URL, onLichess } from "./watch";

// The desktop at a glance: its boards with the games on them, its engines
// moving to whichever board they're working on, and the line for a board.

type Board = ChessFloorResponse["boards"][number];
type EngineState = ChessFloorResponse["engines"][number];

const timeName = (tc: string) => (tc === "none" ? "No clock" : tc);

/** A small live board, with the visitor's side at the bottom. */
function MiniBoard({ board }: { board: Board | null }) {
  const squares = board ? parseFen(board.fen) : null;
  const flipped = board?.jewel === "white";
  const from = board?.last ? sqIndex(board.last.slice(0, 2)) : -1;
  const to = board?.last ? sqIndex(board.last.slice(2, 4)) : -1;
  const place = (sq: number) => ({ col: flipped ? 7 - (sq % 8) : sq % 8, row: flipped ? Math.floor(sq / 8) : 7 - Math.floor(sq / 8) });
  const cells = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const sq = flipped ? row * 8 + (7 - col) : (7 - row) * 8 + col;
      const p = squares?.[sq];
      const arrived = sq === to && from >= 0;
      const slide = arrived ? ({ "--dx": `${(place(from).col - col) * 100}%`, "--dy": `${(place(from).row - row) * 100}%` } as CSSProperties) : undefined;
      cells.push(
        <span key={sq} className="ch-mini-sq" data-dark={(Math.floor(sq / 8) + (sq % 8)) % 2 === 0} data-last={sq === from || sq === to}>
          {/* a new key for each ply replays the slide */}
          {p ? <span key={arrived ? board?.plies : "still"} className="ch-piece" data-piece={p.color + p.type} data-arrived={arrived} style={slide} /> : null}
        </span>,
      );
    }
  }
  return (
    <span className="ch-mini" aria-hidden="true">
      {cells}
    </span>
  );
}

function boardLine(board: Board): string {
  if (board.thinking) return "JewelBot is thinking";
  if (!board.plies) return "Setting up";
  return "Visitor to move";
}

function engineLine(engine: EngineState): string {
  if (engine.state === "thinking") return `Thinking on board ${engine.board}${engine.depth ? `, depth ${engine.depth}` : ""}`;
  if (engine.state === "starting") return "Starting up";
  return engine.state === "idle" ? "Waiting for a move" : "Switched off";
}

function Gem({ number }: { number: number }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="thumb-light" src="/thumbnails/jewel.png" alt="" width={30} height={30} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="thumb-dark" src="/thumbnails/jewel-dark.png" alt="" width={30} height={30} />
      <b>{number}</b>
    </>
  );
}

function Boards({ floor }: { floor: ChessFloorResponse }) {
  const root = useRef<HTMLDivElement>(null);
  const count = Math.max(floor.cap, ...floor.boards.map((b) => b.slot));
  const slots = Array.from({ length: count }, (_, i) => floor.boards.find((b) => b.slot === i + 1) ?? null);
  // Free boards kept for the people at the front of the line.
  const held = new Set(slots.flatMap((b, i) => (b ? [] : [i + 1])).slice(0, floor.held));

  // Each engine's marker sits in its bay, or travels to the board it's working on.
  useLayoutEffect(() => {
    const box = root.current;
    if (!box) return;
    const move = () => {
      const origin = box.getBoundingClientRect();
      for (const engine of floor.engines) {
        const token = box.querySelector<HTMLElement>(`[data-token="${engine.engine}"]`);
        const board = engine.state === "thinking" ? box.querySelector(`[data-slot="${engine.board}"] .ch-mini`) : null;
        const target = board ?? box.querySelector(`[data-bay="${engine.engine}"]`);
        if (!token || !target) continue;
        const r = target.getBoundingClientRect();
        const x = r.left - origin.left + (board ? r.width - 20 : (r.width - 30) / 2);
        const y = r.top - origin.top + (board ? -12 : (r.height - 30) / 2);
        token.style.transform = `translate(${x}px, ${y}px)`;
        token.dataset.placed = "true";
      }
    };
    move();
    const watch = new ResizeObserver(move);
    watch.observe(box);
    return () => watch.disconnect();
  }, [floor]);

  return (
    <div className="ch-floor-body" ref={root}>
      <ul className="ch-tiles">
        {slots.map((board, i) => {
          const slot = i + 1;
          const worker = floor.engines.find((e) => e.state === "thinking" && e.board === slot);
          const state = board ? "taken" : held.has(slot) ? "held" : "open";
          return (
            <li key={slot} data-slot={slot} data-state={state} data-thinking={Boolean(board?.thinking)}>
              <MiniBoard key={board?.serial ?? 0} board={board} />
              {/* fills over the time JewelBot plans to spend on this move */}
              <span className="ch-tile-bar" aria-hidden="true">
                {worker?.budgetMs ? <i key={`${board?.serial}-${board?.plies}`} style={{ animationDuration: `${worker.budgetMs}ms`, animationDelay: `${-(worker.ms ?? 0)}ms` }} /> : null}
              </span>
              <strong>
                Board {slot}
                {board ? ` · ${timeName(board.tc)}` : ""}
              </strong>
              <small>
                {board ? `${boardLine(board)}${board.plies ? ` · move ${Math.floor(board.plies / 2) + 1}` : ""}` : state === "held" ? "Held for the next in line" : "Open"}
              </small>
            </li>
          );
        })}
      </ul>

      <ul className="ch-engines" aria-label="JewelBot's engines">
        {floor.engines.map((engine) => (
          <li key={engine.engine} data-state={engine.state}>
            <span className="ch-bay" data-bay={engine.engine} aria-hidden="true" />
            <span>
              <strong>Engine {engine.engine}</strong>
              <small>{engineLine(engine)}</small>
            </span>
          </li>
        ))}
      </ul>

      {floor.engines.map((engine) => (
        <span key={engine.engine} className="ch-token" data-token={engine.engine} data-state={engine.state} aria-hidden="true">
          <Gem number={engine.engine} />
        </span>
      ))}
    </div>
  );
}

function headline(floor: ChessFloorResponse): string {
  const used = `${floor.playing} of ${floor.cap} boards in use`;
  return floor.queue.length ? `${used} · ${floor.queue.length} waiting` : used;
}

export function Meter({ floor }: { floor: ChessFloorResponse }) {
  return (
    <span className="ch-meter" aria-hidden="true">
      {Array.from({ length: floor.cap }, (_, i) => (
        <i key={i} data-on={i < floor.playing} data-held={i >= floor.playing && i < floor.playing + floor.held} />
      ))}
    </span>
  );
}

/** The board beside the setup form on wide screens: just the starting position, from the side you'll play. */
export function ShowBoard({ black }: { black: boolean }) {
  return (
    <div className="ch-show ch-floor">
      <MiniBoard board={{ slot: 0, serial: 0, fen: START_GAME.fen, plies: 0, jewel: black ? "white" : "black", tc: "none", thinking: false, last: null, seconds: 0 }} />
    </div>
  );
}

/** Every board at a glance, live, for the play screen. */
export function BoardStrip() {
  const floor = useFloor();
  if (floor === undefined) return <div className="ch-strip" aria-hidden="true" />;
  if (!floor) return <p className="ch-note">The desktop that runs JewelBot is off right now.</p>;
  if (floor.closed) return null;
  const free = Math.max(0, floor.cap - floor.playing - floor.held);
  return (
    <div className="ch-strip ch-floor">
      <span className="ch-strip-boards" aria-hidden="true">
        {Array.from({ length: floor.cap }, (_, i) => {
          const board = floor.boards.find((b) => b.slot === i + 1) ?? null;
          return (
            <span key={i} data-open={!board}>
              <MiniBoard key={board?.serial ?? 0} board={board} />
            </span>
          );
        })}
      </span>
      <small role="status">{floor.canStart ? `${free} of ${floor.cap} boards open` : `All boards are taken. The wait is ${waitText(floor.waitSeconds)}.`}</small>
    </div>
  );
}

/** When JewelBot is away on Lichess, said in the visitor's own time. */
function Hours({ floor }: { floor: ChessFloorResponse }) {
  const { schedule } = floor.mode;
  if (!schedule.on) return null;
  const range = `${clockTime(schedule.nextStart)} to ${clockTime(schedule.nextEnd)}`;
  if (floor.closed) return null;
  return closingSoon(floor) ? (
    <p className="ch-full" role="status">
      The boards close at {clockTime(schedule.nextStart)}, when JewelBot goes to play on Lichess. A game already going then has 20 minutes to finish.
    </p>
  ) : (
    <p className="ch-note">
      Every day from {range} (your time), JewelBot plays other bots on{" "}
      <a href={WATCH_URL} target="_blank" rel="noopener noreferrer">
        Lichess, where you can watch
      </a>
      . The boards here are closed then.
    </p>
  );
}

/** `figure`: its number, where it sits in an article. */
export default function Floor({ figure }: { figure?: number }) {
  const floor = useFloor();
  const open = floor && !floor.closed;
  return (
    <figure className="ch-floor ch-fig" aria-label="The desktop right now">
      {open ? (
        <p className="ch-reading">
          <Meter floor={floor} />
          <span>
            <b>{headline(floor)}.</b> {floor.canStart ? "A new game can start now." : `The wait for a new game is ${waitText(floor.waitSeconds)}.`}
          </span>
        </p>
      ) : null}

      {floor === undefined ? <p className="ch-note">Looking at the desktop…</p> : null}
      {floor === null ? <p className="ch-note">The desktop that runs JewelBot is off or unreachable right now.</p> : null}
      {onLichess(floor) ? (
        <p className="ch-full">
          JewelBot is out playing other bots on Lichess, one game at a time with the whole machine to itself, so the boards here are closed.{" "}
          <a href={WATCH_URL} target="_blank" rel="noopener noreferrer">
            <b>{WATCH_LABEL}</b>
          </a>
        </p>
      ) : null}
      {floor ? <Hours floor={floor} /> : null}
      {floor?.closed === "switching" ? <p className="ch-full">JewelBot is on its way back from Lichess. The boards open in a few minutes.</p> : null}

      {floor && !floor.closed ? (
        <>
          <Boards floor={floor} />
          {floor.queue.length ? (
            <div className="ch-line">
              <p>
                <b>In line:</b>
              </p>
              <ol>
                {floor.queue.map((q, i) => (
                  <li key={i} data-ready={q.ready}>
                    {timeName(q.tc)}, {q.ready ? "board ready" : waitText(q.waitSeconds)}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </>
      ) : null}

      <figcaption>
        {figure ? <b>Figure {figure}. </b> : null}
        The desktop, live. Each board is a real game in progress, shown without names, and each numbered gem is an engine. When all {floor ? floor.cap : "the"} boards are taken, new players line up. Wait times are estimates
        from the games on the boards and the time controls ahead in line{floor?.measured ? `, adjusted using ${floor.measured} finished ${floor.measured === 1 ? "game" : "games"}` : ""}.
      </figcaption>
    </figure>
  );
}
