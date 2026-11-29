import { NextResponse } from "next/server";
import type { ChessMoveResponse } from "../../../lib/api-types";
import { chessConfigured, chessNode } from "../node";

// Forwards one turn to the desktop node. Only the move list and the reply flag
// pass through, and the node re-checks every move from the start position, so
// nothing a visitor sends here can put an illegal position on the board.
export const revalidate = 0;
export const maxDuration = 30; // the node may think for a few seconds, after waiting its turn

const MAX_PLIES = 600;
const MAX_CLOCK_MS = 3 * 60 * 60 * 1000;
const UCI = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

export async function POST(req: Request) {
  if (!chessConfigured()) {
    return NextResponse.json({ ok: false, error: "The chess board isn't set up yet.", offline: true } satisfies ChessMoveResponse, { status: 503 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Expected a JSON body." } satisfies ChessMoveResponse, { status: 400 });
  }
  const b = (body ?? {}) as { moves?: unknown; reply?: unknown; clock?: Record<string, unknown>; game?: unknown; end?: unknown; version?: unknown };
  const moves = Array.isArray(b.moves) ? b.moves : null;
  if (!moves || moves.length > MAX_PLIES || !moves.every((m) => typeof m === "string" && UCI.test(m))) {
    return NextResponse.json({ ok: false, error: "moves must be a list of UCI moves." } satisfies ChessMoveResponse, { status: 400 });
  }
  // Only the four clock numbers pass through; the node caps how long they can buy.
  let clock: Record<string, number> | undefined;
  if (b.clock !== undefined) {
    const values = ["wtime", "btime", "winc", "binc"].map((k) => [k, b.clock?.[k]] as const);
    if (!values.every(([, v]) => typeof v === "number" && v >= 0 && v <= MAX_CLOCK_MS)) {
      return NextResponse.json({ ok: false, error: "clock must hold wtime, btime, winc and binc in milliseconds." } satisfies ChessMoveResponse, { status: 400 });
    }
    clock = Object.fromEntries(values.map(([k, v]) => [k, Math.round(v as number)]));
  }
  // The game id and how a game ended, for JewelBot's record. The node decides what counts.
  const game = typeof b.game === "string" && /^[A-Za-z0-9-]{8,64}$/.test(b.game) ? b.game : undefined;
  const end = b.end === "resign" || b.end === "player-timeout" || b.end === "jewel-timeout" ? b.end : undefined;
  const version = typeof b.version === "string" && /^[0-9A-Za-z.+-]{1,24}$/.test(b.version) ? b.version : undefined;
  try {
    const r = await chessNode("/move", { method: "POST", body: JSON.stringify({ moves, reply: b.reply !== false, movetime: 1000, clock, game, end, version }) }, 25000);
    const data = (await r.json()) as ChessMoveResponse;
    return NextResponse.json(data, { status: r.status });
  } catch {
    return NextResponse.json({ ok: false, error: "The desktop that runs the bot is off or unreachable right now.", offline: true } satisfies ChessMoveResponse, { status: 503 });
  }
}
