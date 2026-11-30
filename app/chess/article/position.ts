// Just enough chess to draw the article's examples: read a FEN, and follow a
// line written in ordinary notation ("1. e4 Na6") or as squares ("e2e4").
// It runs on the server. Anything it can't read throws, and the page then shows
// that block as plain text instead.

import { applyMove, parseFen, sqIndex, sqName, type Piece, type Squares } from "../board";

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export type Position = { squares: Squares; turn: "w" | "b"; number: number };

export function readFen(text: string): Position {
  const fen = text === "start" ? START_FEN : text;
  const [placement, turn = "w", , , , number = "1"] = fen.split(/\s+/);
  const rows = placement.split("/");
  const full = (row: string) => /^[1-8pnbrqk]+$/i.test(row) && [...row].reduce((n, c) => n + (/\d/.test(c) ? Number(c) : 1), 0) === 8;
  if (rows.length !== 8 || !rows.every(full) || !/^[wb]$/.test(turn)) throw new Error(`not a FEN: ${text}`);
  for (const king of ["K", "k"]) if (placement.split(king).length !== 2) throw new Error(`a position needs one king each: ${text}`);
  return { squares: parseFen(fen), turn: turn as "w" | "b", number: Number(number) || 1 };
}

/** Could the piece on `from` capture or move to `to`, going by how it travels and what is in the way? */
function reaches(board: Squares, from: number, to: number): boolean {
  const piece = board[from];
  if (!piece || from === to || board[to]?.color === piece.color) return false;
  const df = (to % 8) - (from % 8);
  const dr = Math.floor(to / 8) - Math.floor(from / 8);
  const adf = Math.abs(df);
  const adr = Math.abs(dr);
  const clear = () => {
    const step = Math.sign(dr) * 8 + Math.sign(df);
    for (let sq = from + step; sq !== to; sq += step) if (board[sq]) return false;
    return true;
  };
  switch (piece.type) {
    case "n":
      return adf * adr === 2;
    case "k":
      return adf <= 1 && adr <= 1;
    case "b":
      return adf === adr && clear();
    case "r":
      return (df === 0 || dr === 0) && clear();
    case "q":
      return (adf === adr || df === 0 || dr === 0) && clear();
    default: {
      const dir = piece.color === "w" ? 1 : -1;
      // A diagonal step onto an empty square is only en passant: the pawn beside it must be there.
      if (adf === 1) {
        const beside = board[to - dir * 8];
        const passingRank = piece.color === "w" ? 5 : 2;
        return dr === dir && (!!board[to] || (Math.floor(to / 8) === passingRank && beside?.type === "p" && beside.color !== piece.color));
      }
      if (df !== 0 || board[to]) return false;
      const home = piece.color === "w" ? 1 : 6;
      return dr === dir || (dr === 2 * dir && Math.floor(from / 8) === home && !board[from + dir * 8]);
    }
  }
}

function attacked(board: Squares, square: number, by: "w" | "b"): boolean {
  return board.some((p, from) => {
    if (p?.color !== by) return false;
    if (p.type !== "p") return reaches(board, from, square);
    return Math.abs((square % 8) - (from % 8)) === 1 && Math.floor(square / 8) - Math.floor(from / 8) === (by === "w" ? 1 : -1);
  });
}

const other = (c: "w" | "b") => (c === "w" ? "b" : "w");

function inCheck(board: Squares, color: "w" | "b"): boolean {
  const king = board.findIndex((p) => p?.type === "k" && p.color === color);
  return attacked(board, king, other(color));
}

/** Legal as far as the drawing needs: the piece can get there and its king is safe afterwards. */
function playable(board: Squares, uci: string, turn: "w" | "b"): boolean {
  const from = sqIndex(uci.slice(0, 2));
  const to = sqIndex(uci.slice(2, 4));
  const piece: Piece | null = board[from];
  if (piece?.color !== turn) return false;
  if (piece.type === "k" && Math.abs(to - from) === 2 && Math.floor(to / 8) === Math.floor(from / 8)) {
    const home = turn === "w" ? 4 : 60;
    const rook = to > from ? home + 3 : home - 4;
    if (from !== home || board[rook]?.type !== "r" || board[rook]?.color !== turn) return false;
    for (let sq = Math.min(from, rook) + 1; sq < Math.max(from, rook); sq++) if (board[sq]) return false;
    return ![from, (from + to) / 2, to].some((sq) => attacked(board, sq, other(turn)));
  }
  const promotes = piece.type === "p" && (to < 8 || to >= 56);
  if (promotes !== (uci.length === 5)) return false;
  return reaches(board, from, to) && !inCheck(applyMove(board, uci), turn);
}

function toUci(board: Squares, token: string, turn: "w" | "b"): string {
  const bare = token.replace(/[+#!?]+$/, "");
  if (/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(bare)) {
    if (!playable(board, bare, turn)) throw new Error(`illegal move: ${token}`);
    return bare;
  }
  const castle = /^[O0]-[O0](-[O0])?$/.exec(bare);
  if (castle) {
    const rank = turn === "w" ? 1 : 8;
    const uci = `e${rank}${castle[1] ? "c" : "g"}${rank}`;
    if (!playable(board, uci, turn)) throw new Error(`illegal move: ${token}`);
    return uci;
  }
  const san = /^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBN]))?$/.exec(bare);
  if (!san) throw new Error(`can't read the move: ${token}`);
  const [, letter, file, rank, target, promotion] = san;
  const type = letter ? letter.toLowerCase() : "p";
  const fits: string[] = [];
  board.forEach((p, from) => {
    const name = sqName(from);
    if (p?.type !== type || p.color !== turn) return;
    if ((file && name[0] !== file) || (rank && name[1] !== rank)) return;
    // A pawn written without a file ("e4") moves straight ahead.
    if (type === "p" && !file && name[0] !== target[0]) return;
    const uci = name + target + (promotion?.toLowerCase() ?? "");
    if (playable(board, uci, turn)) fits.push(uci);
  });
  if (fits.length !== 1) throw new Error(`${fits.length ? "ambiguous" : "illegal"} move: ${token}`);
  return fits[0];
}

export type Frame = {
  squares: Squares;
  /** The move that led here; null for the opening position. */
  move: { uci: string; san: string; number: number; color: "w" | "b" } | null;
  note: string;
};

/** "1. e4 {a note} Na6" -> one frame per position. A note belongs to the move before it. */
export function readLine(start: Position, text: string): Frame[] {
  const frames: Frame[] = [{ squares: start.squares, move: null, note: "" }];
  let { squares, turn, number } = start;
  for (const token of text.match(/\{[^}]*\}|[^\s{}]+/g) ?? []) {
    if (token.startsWith("{")) {
      const frame = frames[frames.length - 1];
      frame.note = `${frame.note} ${token.slice(1, -1).trim()}`.trim();
      continue;
    }
    const san = token.replace(/^\d+\.+/, "");
    if (!san || /^(\*|1-0|0-1|1\/2-1\/2)$/.test(san)) continue;
    const uci = toUci(squares, san, turn);
    squares = applyMove(squares, uci);
    frames.push({ squares, move: { uci, san, number, color: turn }, note: "" });
    if (turn === "b") number += 1;
    turn = other(turn);
  }
  if (frames.length < 2) throw new Error("no moves");
  return frames;
}
