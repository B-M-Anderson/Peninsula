// The article's diagrams. Each one is written in the README as a fenced block:
// the fence's name picks the drawing, and "key: value" lines inside describe it.
// A block that can't be understood is shown as the text it is.

import type { ReactNode } from "react";
import { sqIndex, sqName } from "../board";
import type { BoardMark, MarkColor } from "../Annotations";
import { inline } from "./inline";
import { readFen, readLine } from "./position";
import Diagram, { describe, type Label } from "./Diagram";
import Stepper from "./Stepper";

type Fields = { map: Map<string, string>; rows: Array<[string, string]> };

/** "key: value" lines. A line without a key carries on the value above it. */
function fields(lines: string[], keys: string[], scoreRows = false): Fields {
  const rows: Array<[string, string]> = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const current = rows[rows.length - 1];
    // Inside {a note}, a colon is just a colon.
    const inNote = !!current && current[1].lastIndexOf("{") > current[1].lastIndexOf("}");
    const m = /^([^:{}]+):\s*(.*)$/.exec(line);
    const key = m?.[1].trim().toLowerCase() ?? "";
    // A tree's rows have names of their own, and only numbers after the colon.
    if (m && !inNote && (keys.includes(key) || (scoreRows && /^[-+\d.\s]+$/.test(m[2])))) rows.push([keys.includes(key) ? key : m[1].trim(), m[2]]);
    else if (current) current[1] = `${current[1]} ${line}`.trim();
    else throw new Error(`expected "key: value", got: ${line}`);
  }
  return { map: new Map(rows), rows };
}

const need = (f: Fields, key: string) => {
  const value = f.map.get(key);
  if (!value) throw new Error(`missing "${key}:"`);
  return value;
};

const list = (text = "") => text.split(",").map((s) => s.trim()).filter(Boolean);

const COLORS = ["orange", "green", "red", "blue"];

/** "e2e4 green 1" is an arrow (colour and badge optional); "e4 red" is a highlighted square. */
function marksFrom(f: Fields): { marks: BoardMark[]; labels: Label[]; words: string[] } {
  const marks: BoardMark[] = [];
  const labels: Label[] = [];
  const words: string[] = [];
  for (const [key, pattern] of [["arrows", /^([a-h][1-8])([a-h][1-8])$/], ["highlight", /^([a-h][1-8])$/]] as const) {
    for (const item of list(f.map.get(key))) {
      const [where, ...extra] = item.split(/\s+/);
      const m = pattern.exec(where);
      if (!m) throw new Error(`can't read ${key}: ${item}`);
      const from = sqIndex(m[1]);
      const to = m[2] ? sqIndex(m[2]) : from;
      const color = (extra.find((x) => COLORS.includes(x)) ?? "orange") as MarkColor;
      const badge = extra.find((x) => !COLORS.includes(x))?.slice(0, 2);
      marks.push({ from, to, color });
      if (badge) labels.push({ from, to, text: badge });
      words.push(m[2] ? `${badge ? `${badge}, ` : ""}arrow from ${sqName(from)} to ${sqName(to)}` : `${sqName(from)} highlighted`);
    }
  }
  return { marks, labels, words };
}

function Figure({ caption, wide, children }: { caption?: string; wide?: boolean; children: ReactNode }) {
  return (
    <figure className={wide ? "ar-figure ar-figure-wide" : "ar-figure"}>
      {children}
      {caption ? <figcaption>{inline(caption)}</figcaption> : null}
    </figure>
  );
}

// ---- chess: a position, or a line to step through ---------------------------

function chess(lines: string[]): ReactNode {
  const f = fields(lines, ["fen", "moves", "open", "arrows", "highlight", "side", "caption"]);
  const start = readFen(f.map.get("fen") ?? "start");
  const flipped = f.map.get("side") === "black";
  const caption = f.map.get("caption");
  const moves = f.map.get("moves");
  if (moves) {
    const frames = readLine(start, moves);
    const open = Math.max(0, Math.min(frames.length - 1, Math.floor(Number(f.map.get("open") ?? 0)) || 0));
    return (
      <Figure caption={caption}>
        <Stepper frames={frames} notes={frames.map((x) => inline(x.note))} flipped={flipped} open={open} label={`Move-by-move board${caption ? `: ${caption.replace(/[*`]/g, "")}` : ""}`} />
      </Figure>
    );
  }
  if (!f.map.has("fen")) throw new Error('a diagram needs "fen:" or "moves:"');
  const { marks, labels, words } = marksFrom(f);
  const alt = `Chess diagram, ${start.turn === "w" ? "White" : "Black"} to move. ${describe(start.squares)}${words.length ? ` Marked: ${words.join("; ")}.` : ""}`;
  return (
    <Figure caption={caption}>
      <Diagram squares={start.squares} flipped={flipped} marks={marks} labels={labels} alt={alt} />
    </Figure>
  );
}

// ---- tree: a toy alpha-beta search ------------------------------------------

function tree(lines: string[]): ReactNode {
  const f = fields(lines, ["caption"], true);
  const branches = f.rows.filter(([k]) => k !== "caption").map(([name, text]) => ({ name, scores: text.split(/\s+/).map(Number) }));
  if (branches.length < 2 || branches.length > 4) throw new Error("a tree takes two to four moves");
  if (branches.some((b) => b.scores.length > 4 || b.scores.some((n) => !Number.isFinite(n)))) throw new Error("each move takes one to four reply scores");

  // The same cut the engine makes: once a reply holds a move to no more than the
  // best found so far, the replies after it can't change anything.
  let best = -Infinity;
  let pick = 0;
  const searched = branches.map((b, i) => {
    let worst = Infinity;
    let read = 0;
    for (const score of b.scores) {
      worst = Math.min(worst, score);
      read += 1;
      if (worst <= best) break;
    }
    if (worst > best) {
      best = worst;
      pick = i;
    }
    return { ...b, worst, read, cut: read < b.scores.length };
  });

  const leaves = searched.reduce((n, b) => n + b.scores.length, 0);
  const GAP = 0.7; // between one move's replies and the next's, in leaf widths
  const unit = 360 / (leaves + GAP * (searched.length - 1));
  let x = 0;
  const placed = searched.map((b) => {
    const xs = b.scores.map((_, i) => (x + i + 0.5) * unit);
    x += b.scores.length + GAP;
    return { ...b, xs, mid: (xs[0] + xs[xs.length - 1]) / 2 };
  });
  const r = Math.min(13, unit * 0.45);

  const words = searched
    .map((b) => {
      const left = b.scores.length - b.read;
      const skipped = b.cut ? ` The other ${left === 1 ? "reply is" : `${left} replies are`} never read.` : "";
      return `${b.name}: replies read score ${b.scores.slice(0, b.read).join(", ")}, so it is worth ${b.cut ? "at most " : ""}${b.worst}.${skipped}`;
    })
    .join(" ");

  return (
    <Figure caption={f.map.get("caption")} wide>
      <svg className="ar-tree" viewBox="0 0 360 214" role="img" aria-label={`Search tree. ${words} ${placed[pick].name} is chosen, worth ${best}.`}>
        {placed.map((b, i) => (
          <g key={i}>
            <line className={i === pick ? "ar-edge ar-pick" : "ar-edge"} x1={180} y1={44} x2={b.mid} y2={96} />
            {b.xs.map((lx, j) => (
              <g key={j} className={j < b.read ? undefined : "ar-skipped"}>
                <line className="ar-edge" x1={b.mid} y1={118} x2={lx} y2={168 - r} />
                <circle cx={lx} cy={168} r={r} />
                <text x={lx} y={172.5}>{j < b.read ? b.scores[j] : "?"}</text>
              </g>
            ))}
            <rect className={i === pick ? "ar-node ar-pick" : "ar-node"} x={b.mid - 22} y={96} width={44} height={22} />
            <text x={b.mid} y={111.5}>{b.cut ? `≤ ${b.worst}` : b.worst}</text>
            <text className="ar-small" x={b.mid} y={204}>{b.name}</text>
          </g>
        ))}
        <rect className="ar-node ar-pick" x={158} y={22} width={44} height={22} />
        <text x={180} y={37.5}>{best}</text>
        <text className="ar-small" x={180} y={13}>the position now</text>
      </svg>
    </Figure>
  );
}

// ---- bitboard: one set AND another ------------------------------------------

const PIECES: Record<string, string> = { pawns: "p", knights: "n", bishops: "b", rooks: "r", queens: "q", kings: "k" };

function Bits({ title, set }: { title: string; set: boolean[] }) {
  const on = set.flatMap((v, sq) => (v ? [sqName(sq)] : []));
  const hex = set.reduce((n, v, sq) => (v ? n | (BigInt(1) << BigInt(sq)) : n), BigInt(0)).toString(16).padStart(16, "0");
  return (
    <div className="ar-bits">
      <span className="ar-bits-title">{title}</span>
      <svg viewBox="0 0 160 160" role="img" aria-label={`${title}: ${on.length} bits set, on ${on.join(" ") || "no squares"}.`}>
        {set.map((v, sq) => {
          const x = (sq % 8) * 20;
          const y = (7 - Math.floor(sq / 8)) * 20;
          return (
            <g key={sq} data-on={v}>
              <rect x={x + 0.5} y={y + 0.5} width={19} height={19} />
              <text x={x + 10} y={y + 14}>{v ? 1 : 0}</text>
            </g>
          );
        })}
      </svg>
      <code>0x{hex}</code>
    </div>
  );
}

function bitboard(lines: string[]): ReactNode {
  const f = fields(lines, ["fen", "pieces", "color", "caption"]);
  const { squares } = readFen(f.map.get("fen") ?? "start");
  const name = need(f, "pieces").toLowerCase();
  const color = need(f, "color").toLowerCase();
  const type = PIECES[name];
  if (!type || (color !== "white" && color !== "black")) throw new Error("bitboard: pieces is knights, pawns, ...; color is white or black");
  const kind = squares.map((p) => p?.type === type);
  const side = squares.map((p) => p?.color === color[0]);
  return (
    <Figure caption={f.map.get("caption")} wide>
      <div className="ar-and">
        <Bits title={`all ${name}`} set={kind} />
        <span className="ar-op">AND</span>
        <Bits title={`all ${color} pieces`} set={side} />
        <span className="ar-op">=</span>
        <Bits title={`${color} ${name}`} set={kind.map((v, i) => v && side[i])} />
      </div>
    </Figure>
  );
}

// ---- move: the 16 bits of one move ------------------------------------------

// The flag numbers in Jewel's src/moves.jl.
const FLAGS: Record<string, number> = {
  quiet: 0,
  "double push": 1,
  "castle kingside": 2,
  "castle queenside": 3,
  capture: 4,
  "en passant": 5,
  "promote knight": 8,
  "promote bishop": 9,
  "promote rook": 10,
  "promote queen": 11,
  "capture promote knight": 12,
  "capture promote bishop": 13,
  "capture promote rook": 14,
  "capture promote queen": 15,
};

function moveBits(lines: string[]): ReactNode {
  const f = fields(lines, ["move", "flag", "caption"]);
  const m = /^([a-h][1-8])([a-h][1-8])$/.exec(need(f, "move"));
  const flagName = need(f, "flag").toLowerCase();
  const flag = FLAGS[flagName];
  if (!m || flag === undefined) throw new Error("move: needs squares like b8a6 and a known flag");
  const from = sqIndex(m[1]);
  const to = sqIndex(m[2]);
  const bin = (n: number, width: number) => n.toString(2).padStart(width, "0");
  // Highest bits first, as a binary number is written.
  const parts = [
    { title: "flag", bits: bin(flag, 4), means: `${flagName} = ${flag}` },
    { title: "to", bits: bin(to, 6), means: `${m[2]} = square ${to}` },
    { title: "from", bits: bin(from, 6), means: `${m[1]} = square ${from}` },
  ];
  return (
    <Figure caption={f.map.get("caption")} wide>
      <dl className="ar-word">
        {parts.map((p) => (
          <div key={p.title} style={{ flexGrow: p.bits.length }}>
            <dt>{p.title}</dt>
            <dd>
              <span className="ar-cells" aria-label={`bits ${[...p.bits].join(" ")}`} role="img">
                {[...p.bits].map((bit, i) => (
                  <span key={i}>{bit}</span>
                ))}
              </span>
              <span className="ar-means">{p.means}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Figure>
  );
}

// ---- budget: where one move's time went -------------------------------------

const duration = (ms: number) => (ms < 1 ? "<1 ms" : ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`);

function budget(lines: string[]): ReactNode {
  const f = fields(lines, ["budget", "done", "guess", "caption"]);
  const limit = Number(need(f, "budget"));
  const factor = Number(f.map.get("guess") ?? 5);
  // "depth=milliseconds since the search began", as the engine reports it.
  const done = need(f, "done")
    .split(/\s+/)
    .map((pair) => pair.split("=").map(Number));
  if (!(limit > 0) || !(factor > 0) || done.some((d) => d.length !== 2 || d.some((n) => !Number.isFinite(n)))) throw new Error("budget: done: takes pairs like 6=152");
  const steps = done.map(([depth, end], i) => {
    const begin = i ? done[i - 1][1] : 0;
    const before = i > 1 ? done[i - 2][1] : 0;
    // Where the engine expected this depth to finish, judged when the one before it did.
    const expected = i ? begin + factor * (begin - before) : null;
    return { depth, begin, end, took: end - begin, expected };
  });
  const top = Math.max(limit, ...steps.map((s) => s.end)) * 1.02;
  const pct = (ms: number) => `${(ms / top) * 100}%`;
  const last = steps[steps.length - 1];

  return (
    <Figure caption={f.map.get("caption")} wide>
      <table className="ar-time">
        <thead>
          <tr>
            <th scope="col">Depth</th>
            <th scope="col">
              <span className="ar-sr">Timeline</span>
            </th>
            <th scope="col">Took</th>
            <th scope="col">Done at</th>
          </tr>
        </thead>
        <tbody>
          {steps.map((s) => (
            <tr key={s.depth}>
              <th scope="row">{s.depth}</th>
              <td>
                <span className="ar-track" aria-hidden="true">
                  {s === last && s.expected !== null ? <i className="ar-expected" style={{ left: pct(s.begin), width: pct(s.expected - s.begin) }} /> : null}
                  <i className="ar-spent" data-over={s.end > limit} style={{ left: pct(s.begin), width: pct(s.took) }} />
                  <i className="ar-limit" style={{ left: pct(limit) }} />
                </span>
              </td>
              <td>{duration(s.took)}</td>
              <td>{duration(s.end)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="ar-key">
        <li>
          <i className="ar-limit" aria-hidden="true" /> Budget: {duration(limit)}
        </li>
        {last.expected !== null ? (
          <li>
            <i className="ar-expected" aria-hidden="true" /> Expected: depth {last.depth} done by {duration(last.expected)}. Actual: {duration(last.end)}.
          </li>
        ) : null}
      </ul>
    </Figure>
  );
}

const KINDS: Record<string, (lines: string[]) => ReactNode> = { chess, tree, bitboard, move: moveBits, budget };

export function fence(kind: string, lines: string[], key: number): ReactNode {
  const draw = Object.hasOwn(KINDS, kind) ? KINDS[kind] : null;
  if (draw) {
    try {
      return <div key={key}>{draw(lines)}</div>;
    } catch (e) {
      console.warn(`README ${kind} block shown as text: ${e instanceof Error ? e.message : e}`);
    }
  }
  return (
    <pre key={key} className="ar-code">
      <code>{lines.join("\n")}</code>
    </pre>
  );
}
