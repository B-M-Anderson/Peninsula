// Right-click marks, as on the big chess sites: click a square to highlight it,
// drag to draw an arrow. They're only notes for the person looking.

export type MarkColor = "orange" | "green" | "red" | "blue";
/** from === to is a highlighted square; otherwise an arrow. */
export type BoardMark = { from: number; to: number; color: MarkColor };

export const markColor = (e: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean }, square: boolean): MarkColor =>
  e.shiftKey ? "green" : e.ctrlKey || e.metaKey ? "red" : e.altKey ? "blue" : square ? "red" : "orange";

/** Drawing the same mark again removes it; a different colour replaces it. */
export function toggleMark(marks: BoardMark[], next: BoardMark): BoardMark[] {
  const old = marks.find((m) => m.from === next.from && m.to === next.to);
  const rest = marks.filter((m) => m !== old);
  return old && old.color === next.color ? rest : [...rest, next];
}

const HEAD = 0.4;
const START_GAP = 0.32;

/** The arrow's corner points in board units, bent for a knight's move. */
function path(from: number, to: number, flipped: boolean): Array<[number, number]> {
  const at = (sq: number): [number, number] => {
    const file = sq % 8;
    const rank = Math.floor(sq / 8);
    return flipped ? [7.5 - file, rank + 0.5] : [file + 0.5, 7.5 - rank];
  };
  const a = at(from);
  const b = at(to);
  const dx = Math.abs(a[0] - b[0]);
  const dy = Math.abs(a[1] - b[1]);
  if (dx * dy !== 2) return [a, b];
  return [a, dx === 2 ? [b[0], a[1]] : [a[0], b[1]], b]; // long leg first
}

export default function Annotations({ marks, flipped }: { marks: BoardMark[]; flipped: boolean }) {
  return (
    <svg className="ch-marks" viewBox="0 0 8 8" aria-hidden="true">
      {marks.map(({ from, to, color }) => {
        const key = `${from}-${to}`;
        const points = path(from, to, flipped);
        if (from === to) {
          const [x, y] = points[0];
          return <rect key={key} data-color={color} x={x - 0.5} y={y - 0.5} width={1} height={1} />;
        }
        const unit = (p: [number, number], q: [number, number]): [number, number] => {
          const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
          return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
        };
        const first = unit(points[0], points[1]);
        const last = unit(points[points.length - 2], points[points.length - 1]);
        const end = points[points.length - 1];
        const neck: [number, number] = [end[0] - last[0] * HEAD, end[1] - last[1] * HEAD];
        const shaft = [[points[0][0] + first[0] * START_GAP, points[0][1] + first[1] * START_GAP], ...points.slice(1, -1), neck];
        const head = [end, [neck[0] - last[1] * 0.26, neck[1] + last[0] * 0.26], [neck[0] + last[1] * 0.26, neck[1] - last[0] * 0.26]];
        return (
          <g key={key} data-color={color}>
            <polyline points={shaft.map((p) => p.join(",")).join(" ")} />
            <polygon points={head.map((p) => p.join(",")).join(" ")} />
          </g>
        );
      })}
    </svg>
  );
}
