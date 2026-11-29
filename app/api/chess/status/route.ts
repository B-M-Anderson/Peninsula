import { NextResponse } from "next/server";
import type { ChessStatusResponse } from "../../../lib/api-types";
import { chessConfigured, chessNode } from "../node";

// Is the desktop up, and which Jewel build is it running.
export const dynamic = "force-dynamic";

// Vercel's CDN keeps the answer, so a busy page doesn't run this once per visitor.
const SHARED_CACHE = { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=30" };

export async function GET() {
  if (!chessConfigured()) {
    return NextResponse.json({ online: false, note: "not set up yet" } satisfies ChessStatusResponse);
  }
  try {
    const r = await chessNode("/status", {}, 6000);
    if (!r.ok) throw new Error(String(r.status));
    const s = (await r.json()) as Omit<ChessStatusResponse, "online">;
    return NextResponse.json({ online: true, engine: s.engine, build: s.build, versions: s.versions, boards: s.boards } satisfies ChessStatusResponse, { headers: SHARED_CACHE });
  } catch {
    return NextResponse.json({ online: false, note: "the desktop is off or unreachable" } satisfies ChessStatusResponse, { headers: SHARED_CACHE });
  }
}
