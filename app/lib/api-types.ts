/**
 * The shapes the API routes return and the pages read. Routes `satisfies`
 * these; clients parse with `json<T>()`, so a field renamed on one side is a
 * type error on the other.
 */

export type Machine = { cpu?: string; cores?: number; ramGb?: number; gpu?: string | null };

/** What the desktop last reported, kept after its heartbeat expires so the page can still show it. */
export type LastSeen = {
  model: string | null;
  machine?: Machine | null;
  kb?: { updated?: string | null; sections?: number } | null;
  /** When these numbers were read from a live heartbeat (epoch ms). */
  at: number;
};

export type StatusResponse = {
  online: boolean;
  provisioned: boolean;
  model: string | null;
  runtime: string;
  host: string;
  note?: string;
  latencyMs?: number;
  machine?: Machine | null;
  kb?: { updated?: string | null; sections?: number } | null;
  /** What an extended answer means on the node right now, or false when it is off. */
  extended?: "thinking" | "careful" | false | null;
  /** Online: when these numbers were read (now). Offline: the last live reading, or null if there has never been one. */
  lastSeen?: LastSeen | null;
};

/** One of: an answer, a soft refusal (limited / busy), the fast-lane unlock, or offline. */
export type AskResponse = {
  online: boolean;
  canned?: boolean;
  answer: string | null;
  /** The job is in the queue; poll /progress with this id for its answer. */
  queued?: true;
  id?: string;
  limited?: true;
  /** The extended-answer budget for this address is spent; a normal question still works. */
  extendedLimited?: true;
  busy?: true;
  unlocked?: true;
};

export type ProgressResponse = {
  state: string;
  ahead?: number;
  via?: string | null;
  ms?: number | null;
  /** Present once, when the answer has landed. */
  answer?: string | null;
};

export type Photo = { url: string; pathname: string; uploadedAt: string };

export type PhotosResponse = {
  configured: boolean;
  photos: Photo[];
  error?: string;
};

export type UploadResponse = { ok?: true; url?: string; error?: string };

// ---- Chess (/chess) ----------------------------------------------------------
// The browser talks straight to the desktop node (~/chess-host on the
// OptiPlex; see app/chess/node.ts). These are the shapes it answers with. It
// referees every move, hands out boards, runs the queue and keeps the records.

export type ChessOutcome = {
  over: boolean;
  /** "1-0", "0-1", "1/2-1/2" */
  result: string | null;
  /** python-chess termination name: "checkmate", "stalemate", "insufficient_material", "threefold_repetition", ... */
  reason: string | null;
  winner?: "white" | "black" | null;
};

export type ChessGame = {
  fen: string;
  /** Every move so far, UCI ("e2e4", "e7e8q"). The node is stateless: the page sends this back each turn. */
  moves: string[];
  san: string[];
  turn: "white" | "black";
  check: boolean;
  /** Legal moves for the side to move, UCI. */
  legal: string[];
  outcome: ChessOutcome;
};

/** Jewel's own search report. `cp` (hundredths of a pawn) and `mate` are from White's side. */
export type ChessSearch = {
  depth: number;
  cp: number | null;
  mate: number | null;
  /** One entry per depth; `ms` counts from the start of the search. */
  depths?: Array<{ depth: number; ms: number; cp: number | null; mate: number | null }>;
};

/** How long JewelBot meant to think. `wantedMs` is its own time rule; `budgetMs` is that after the site's cap. */
export type ChessTiming = { mode: "fixed" | "clock"; budgetMs: number; wantedMs: number; clockMs?: number; incrementMs?: number };

export type ChessReply = { uci: string; san: string; by: "jewel" | "random"; ms: number; search?: ChessSearch | null; timing?: ChessTiming;
  /** It goes on thinking during your turn. */
  ahead?: boolean;
  /** You played the move it expected, and this is how long it had already thought about it. */
  ponderedMs?: number;
};

export type ChessMoveResponse =
  /** `reply.by: "random"` means Jewel could not answer and a random legal move stood in. */
  | ({ ok: true; reply: ChessReply | null; tally?: { version: string; record: ChessRecord } } & ChessGame)
  /** `full`: every board is taken. `closed`: the boards are shut, e.g. while JewelBot is on Lichess. */
  | { ok: false; error: string; full?: boolean; closed?: "lichess" | "switching" };

/** JewelBot's results on this site, kept by the desktop. `recent` is oldest first. */
export type ChessRecord = { wins: number; losses: number; draws: number; recent: Array<"W" | "L" | "D">; since: string | null };

/** Each version keeps its own record. `retired`: listed for that record, no longer played here. */
export type ChessVersion = { version: string; current: boolean; commit: string | null; committedAt: string | null; record: ChessRecord; retired?: boolean };

export type ChessStatusResponse = {
  online: boolean;
  /** Newest first. */
  versions?: ChessVersion[];
  /** Games under way on the desktop, the most it will run at once, and how many are waiting. */
  boards?: { playing: number; cap: number; waiting: number };
  mode?: ChessMode;
  lichess?: ChessLichess | null;
  engine?: { state: "idle" | "starting" | "ready" | "missing" | "failed"; name: string | null; error: string | null };
  build?: {
    version?: string | null;
    commit: string | null;
    message: string | null;
    committedAt: string | null;
    deployedAt: string | null;
    playable: boolean;
  };
  note?: string;
};

type Score = { wins: number; losses: number; draws: number };

/** JewelBot's numbers on Lichess. `byVersion` only covers games played since versions were tracked. */
export type ChessLichess = {
  username: string;
  url: string;
  ratings: Array<{ speed: string; rating: number; provisional: boolean; games: number }>;
  total: Score & { games: number; rated: number };
  byVersion: Array<Score & { version: string; games: number; rated: number; ratings: Record<string, { from: number; to: number; games: number }>; opponentAverage: number | null; performance: number | null }>;
  untracked: number;
  /** Newest first. */
  recent: Array<{ id: string; version: string | null; result: "W" | "L" | "D"; rated: boolean; speed: string | null; color: "white" | "black"; opponent: string; opponentRating: number | null; ratingDiff: number | null; at: number | null }>;
  /** A link to the game being played now, if there is one. */
  current?: string | null;
  fetchedAt: number | null;
};

/** The live picture: every board in use, every engine, and the line. Boards carry no player or game id. */
export type ChessFloorResponse = {
  ok: true;
  /** The desktop's clock, Unix seconds. */
  now: number;
  closed: "lichess" | "switching" | null;
  cap: number;
  playing: number;
  /** Free boards being held for the front of the line. */
  held: number;
  boards: Array<{ slot: number; serial: number; tc: string; fen: string; last: string | null; plies: number; jewel: "white" | "black" | null; thinking: boolean; seconds: number;
    /** JewelBot may think on the other side's turn here. */
    ahead?: boolean;
    /** A game on Lichess, and where to watch it. */
    lichess?: string | null;
  }>;
  engines: Array<{ engine: number; state: "idle" | "thinking" | "starting" | "off"; board?: number | null; depth?: number; ms?: number; budgetMs?: number;
    /** Idle, but thinking ahead during the visitor's turn on `board`. */
    pondering?: boolean;
  }>;
  queue: Array<{ tc: string; ready: boolean; waitSeconds: number }>;
  canStart: boolean;
  /** Estimated wait for someone joining now. */
  waitSeconds: number;
  typicalSeconds: Record<string, number>;
  /** How many finished games the estimates have learned from. */
  measured: number;
  lichessGame?: string | null;
  mode: ChessMode;
};

/** Where JewelBot is playing, this site or Lichess, and its daily Lichess hours. */
export type ChessMode = {
  mode: "web" | "lichess";
  choice: "auto" | "web" | "lichess";
  phase: string;
  since: string | null;
  /** `on`: the hours are being followed. `nextStart` and `nextEnd` are Unix seconds. */
  schedule: { start: string; end: string; on: boolean; zone: string; nextStart: number; nextEnd: number };
  /** Lichess challenges accepted beside the games here. `capped`: today's Lichess games are used up, so the evening hours are skipped. */
  day?: { on: boolean; start: string; accepting: boolean; games: number; cap: number; capped: boolean };
};

export type ChessQueueResponse =
  /** `ready`: start now (`offerSeconds` counts down if a board is held for you). `out`: not in line. */
  | { ok: true; state: "queued" | "ready" | "out" | "closed"; position?: number; length?: number; tc?: string; waitSeconds?: number; offerSeconds?: number; why?: "lichess" | "switching" }
  | { ok: false; error: string };

/** `fetch(...).then(json<T>)` — one place to say what a response is. */
export function json<T>(r: Response): Promise<T> {
  return r.json() as Promise<T>;
}
