// A still board, drawn as SVG so it scales cleanly. No coordinates. Used on the
// server for diagrams and in the browser by the step-through viewer.

import Annotations, { type BoardMark } from "../Annotations";
import { sqName, type Squares } from "../board";

const NAMES: Record<string, string> = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };

export type Label = { from: number; to: number; text: string };

/** The position in words, for screen readers. */
export function describe(squares: Squares): string {
  return (["w", "b"] as const)
    .map((color) => {
      const list = ["k", "q", "r", "b", "n", "p"].flatMap((type) => {
        const on = squares.flatMap((p, sq) => (p?.color === color && p.type === type ? [sqName(sq)] : []));
        return on.length ? [`${NAMES[type]}${on.length > 1 ? "s" : ""} ${on.join(" ")}`] : [];
      });
      return `${color === "w" ? "White" : "Black"}: ${list.join(", ")}.`;
    })
    .join(" ");
}

type Props = { squares: Squares; alt: string; flipped?: boolean; marks?: BoardMark[]; labels?: Label[]; last?: number[] };

export default function Diagram({ squares, alt, flipped = false, marks = [], labels = [], last = [] }: Props) {
  const at = (sq: number): [number, number] => {
    const file = sq % 8;
    const rank = Math.floor(sq / 8);
    return flipped ? [7 - file, rank] : [file, 7 - rank];
  };
  // "ch" is where chess.css keeps the board colours.
  return (
    <div className="ar-board ch" role="img" aria-label={alt}>
      <svg viewBox="0 0 8 8" aria-hidden="true">
        {squares.map((_, sq) => {
          const [x, y] = at(sq);
          // A hair oversize, so no seam shows between squares at odd widths.
          return <rect key={sq} className={(x + y) % 2 ? "ar-dark" : "ar-light"} x={x} y={y} width={x < 7 ? 1.01 : 1} height={y < 7 ? 1.01 : 1} />;
        })}
        {last.map((sq) => {
          const [x, y] = at(sq);
          return <rect key={`last-${sq}`} className="ar-last" x={x} y={y} width={1} height={1} />;
        })}
        {squares.map((p, sq) => {
          if (!p) return null;
          const [x, y] = at(sq);
          return <image key={`piece-${sq}`} href={`/chess/${p.color}${p.type}.svg`} x={x + 0.04} y={y + 0.04} width={0.92} height={0.92} />;
        })}
      </svg>
      {marks.length ? <Annotations marks={marks} flipped={flipped} /> : null}
      {labels.length ? (
        <svg className="ar-badges" viewBox="0 0 8 8" aria-hidden="true">
          {labels.map(({ from, to, text }) => {
            const [fx, fy] = at(from);
            const [tx, ty] = at(to);
            // A knight's badge sits on the target square, toward where the arrow came
            // from; any other sits halfway along, so arrows that end together stay apart.
            const knight = Math.abs((fx - tx) * (fy - ty)) === 2;
            const x = 0.5 + (knight ? tx + Math.sign(fx - tx) * 0.3 : (fx + tx) / 2);
            const y = 0.5 + (knight ? ty + Math.sign(fy - ty) * 0.3 : (fy + ty) / 2);
            return (
              <g key={`${from}-${to}`}>
                <circle cx={x} cy={y} r={0.23} />
                <text x={x} y={y} dy="0.115">
                  {text}
                </text>
              </g>
            );
          })}
        </svg>
      ) : null}
    </div>
  );
}
