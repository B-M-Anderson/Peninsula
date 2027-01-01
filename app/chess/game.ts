// A game as it's kept in this browser, plus time controls and the clock.
import type { ChessGame, ChessReply } from "../lib/api-types";
import { material, parseFen } from "./board";
import { versionName } from "./version";

export type Color = "white" | "black";
export type TimeControl = { id: string; label: string; kind: string; baseMs: number; incMs: number };
export type Clocks = Record<Color, number>;

const tc = (minutes: number, inc: number, kind: string): TimeControl => ({
  id: `${minutes}+${inc}`,
  label: `${minutes}+${inc}`,
  kind,
  baseMs: minutes * 60_000,
  incMs: inc * 1000,
});

export const TIME_CONTROLS: TimeControl[] = [tc(1, 0, "Bullet"), tc(2, 1, "Bullet"), tc(3, 2, "Blitz"), tc(5, 0, "Blitz"), tc(5, 3, "Blitz"), tc(10, 0, "Rapid"), tc(10, 5, "Rapid"), tc(15, 10, "Rapid")];
export const NO_CLOCK = "none";

export const START_GAME: ChessGame = {
  fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  moves: [],
  san: [],
  turn: "white",
  check: false,
  legal: [
    "a2a3", "a2a4", "b2b3", "b2b4", "c2c3", "c2c4", "d2d3", "d2d4", "e2e3", "e2e4",
    "f2f3", "f2f4", "g2g3", "g2g4", "h2h3", "h2h4", "b1a3", "b1c3", "g1f3", "g1h3",
  ],
  outcome: { over: false, result: null, reason: null },
};

export type Saved = {
  v: 2;
  /** Random per game, so the desktop can count each result once. */
  id: string;
  /** The last position the desktop confirmed. */
  game: ChessGame;
  /** Which JewelBot this game is against; null means whatever is current. */
  version?: string | null;
  /** Options chosen for this game; missing in games saved before there were any. */
  ponder?: boolean;
  cores?: number;
  player: Color;
  tc: TimeControl | null;
  clocks: Clocks;
  /** True while a reply is owed; `pending` is the visitor's move it hasn't confirmed yet. */
  waiting: boolean;
  pending: string | null;
  flipped: boolean;
  resigned: boolean;
  /** Whose clock ran out. */
  flagged: Color | null;
  reply: ChessReply | null;
};

/** How the bot may use the desktop in this game. Only what's switched on is kept or sent. */
export type EngineOptions = Pick<Saved, "ponder" | "cores">;
export const ALL_CORES = 4;
export const engineOptions = ({ ponder, cores }: EngineOptions): EngineOptions => ({ ...(ponder ? { ponder } : {}), ...(cores ? { cores } : {}) });

function newId(): string {
  // randomUUID needs a secure page; this works everywhere.
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function freshGame(player: Color, control: TimeControl | null, version: string | null = null, options: EngineOptions = {}): Saved {
  const base = control?.baseMs ?? 0;
  return {
    v: 2,
    id: newId(),
    game: START_GAME,
    version,
    ...engineOptions(options),
    player,
    tc: control,
    clocks: { white: base, black: base },
    waiting: player === "black",
    pending: null,
    flipped: false,
    resigned: false,
    flagged: null,
    reply: null,
  };
}

export const isOver = (s: Saved) => s.game.outcome.over || s.resigned || s.flagged !== null;

const SAVE_KEY = "chess-game";
export const SOUND_KEY = "chess-sound";

export function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage blocked: the game just won't survive a refresh
  }
}
export function loadSaved(): Saved | null {
  try {
    const s = JSON.parse(read(SAVE_KEY) ?? "null") as Saved | null;
    return s && s.v === 2 && typeof s.id === "string" && Array.isArray(s.game?.moves) && Array.isArray(s.game?.legal) && s.clocks ? s : null;
  } catch {
    return null;
  }
}
export const storeSaved = (s: Saved) => write(SAVE_KEY, JSON.stringify(s));

/** 4:59, or 0:09.4 under twenty seconds. */
export function clockText(ms: number): string {
  const safe = Math.max(0, ms);
  if (safe < 20_000) return `0:${(Math.floor(safe / 100) / 10).toFixed(1).padStart(4, "0")}`;
  const total = Math.ceil(safe / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** When a clock runs out it's a draw if the other side has nothing but its king. */
export function opponentHasOnlyKing(fen: string, flagged: Color): boolean {
  const other = flagged === "white" ? "b" : "w";
  const board = parseFen(fen);
  return board.every((p) => !p || p.color !== other || p.type === "k") && material(board).lost[other].length >= 15;
}

export function outcomeText(s: Saved): string {
  const bot = versionName(s.version);
  if (s.resigned) return `You resigned. ${bot} wins.`;
  if (s.flagged) {
    if (opponentHasOnlyKing(s.game.fen, s.flagged)) return "Time ran out, but a lone king can't win. Draw.";
    return s.flagged === s.player ? `Your time ran out. ${bot} wins.` : `${bot} ran out of time. You win.`;
  }
  const o = s.game.outcome;
  if (!o.over) return "";
  if (o.reason === "checkmate") return o.winner === s.player ? `Checkmate. You beat ${bot}.` : `Checkmate. ${bot} wins.`;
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
