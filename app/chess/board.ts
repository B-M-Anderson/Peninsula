// Drawing-side chess helpers. Nothing here decides legality: the node does that.
// These only show a move before the node answers, and say which squares a
// premove may be queued to (checked against the real legal list when it's sent).

export type Piece = { type: string; color: "w" | "b" };
export type Squares = (Piece | null)[];

export const FILES = "abcdefgh";

/** 64 squares, index = rank * 8 + file (a1 = 0, h8 = 63). */
export function parseFen(fen: string): Squares {
  const board: Squares = Array(64).fill(null);
  fen.split(" ")[0].split("/").forEach((row, i) => {
    let file = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) {
        file += Number(ch);
      } else {
        board[(7 - i) * 8 + file] = { type: ch.toLowerCase(), color: ch === ch.toLowerCase() ? "b" : "w" };
        file += 1;
      }
    }
  });
  return board;
}

export const sqName = (sq: number) => `${FILES[sq % 8]}${Math.floor(sq / 8) + 1}`;
export const sqIndex = (name: string) => (Number(name[1]) - 1) * 8 + FILES.indexOf(name[0]);

/** The board after a UCI move, including castling, en passant and promotion. */
export function applyMove(board: Squares, uci: string): Squares {
  const from = sqIndex(uci.slice(0, 2));
  const to = sqIndex(uci.slice(2, 4));
  const piece = board[from];
  if (!piece) return board;
  const next = board.slice();
  if (piece.type === "p" && from % 8 !== to % 8 && !board[to]) next[Math.floor(from / 8) * 8 + (to % 8)] = null;
  if (piece.type === "k" && Math.abs(to - from) === 2) {
    const rank = from - (from % 8);
    const [rookFrom, rookTo] = to > from ? [rank + 7, rank + 5] : [rank, rank + 3];
    next[rookTo] = next[rookFrom];
    next[rookFrom] = null;
  }
  next[from] = null;
  next[to] = uci[4] ? { type: uci[4], color: piece.color } : piece;
  return next;
}

/**
 * Where a piece could conceivably go once the opponent has moved: its movement
 * pattern, ignoring whatever is in the way (blockers may have gone by then).
 */
export function premoveTargets(board: Squares, from: number): number[] {
  const piece = board[from];
  if (!piece) return [];
  const f0 = from % 8;
  const r0 = Math.floor(from / 8);
  const dir = piece.color === "w" ? 1 : -1;
  const home = piece.color === "w" ? 0 : 7;
  const out: number[] = [];
  for (let to = 0; to < 64; to++) {
    if (to === from) continue;
    const df = (to % 8) - f0;
    const dr = Math.floor(to / 8) - r0;
    const adf = Math.abs(df);
    const adr = Math.abs(dr);
    const straight = df === 0 || dr === 0;
    const diagonal = adf === adr;
    let ok = false;
    if (piece.type === "n") ok = adf * adr === 2;
    else if (piece.type === "b") ok = diagonal;
    else if (piece.type === "r") ok = straight;
    else if (piece.type === "q") ok = straight || diagonal;
    else if (piece.type === "k") ok = (adf <= 1 && adr <= 1) || (r0 === home && f0 === 4 && dr === 0 && adf === 2);
    else if (piece.type === "p") ok = (dr === dir && adf <= 1) || (df === 0 && dr === 2 * dir && r0 === home + dir);
    if (ok) out.push(to);
  }
  return out;
}

const SET: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
const WORTH: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };

/** Pieces each colour has lost, and the material balance in pawns (positive = White ahead). */
export function material(board: Squares): { lost: Record<"w" | "b", string[]>; balance: number } {
  const lost: Record<"w" | "b", string[]> = { w: [], b: [] };
  let balance = 0;
  for (const color of ["w", "b"] as const) {
    for (const type of ["q", "r", "b", "n", "p"]) {
      const have = board.filter((p) => p?.color === color && p.type === type).length;
      balance += (color === "w" ? 1 : -1) * have * WORTH[type];
      for (let i = have; i < SET[type]; i++) lost[color].push(type);
    }
  }
  return { lost, balance };
}
