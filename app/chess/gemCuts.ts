// Each gem's cut, worked out from geometry rather than traced: where the
// facets meet, which way each one faces, and how much light that catches from
// the upper left. Drawn from straight above, as a stone is photographed.
// Coordinates run from -50 to 50.

type Point = [x: number, y: number];
export type Facet = { d: string; fill: string };
/** `gleam` is a window's reflection in the table, the flat facet on top. */
export type Cut = { outline: string; rim: string; facets: Facet[]; gleam: string; table: string };

/** Each stone from its deepest shadow to its brightest flash. */
const RAMPS: Record<string, string[]> = {
  Emerald: ["#03301f", "#07553a", "#0c8055", "#23ab74", "#74dba8", "#e2fff0"],
  Ruby: ["#47030f", "#7f0a1f", "#b81532", "#dd3550", "#f78a97", "#fff0f0"],
  Sapphire: ["#071a4d", "#10307f", "#1d4db5", "#3b78de", "#8db9fa", "#eef6ff"],
  Diamond: ["#5f7f92", "#8fadbd", "#b5cdd9", "#d3e4ec", "#ecf5f9", "#ffffff"],
  Original: ["#4f5654", "#666e6b", "#7d8582", "#959c99", "#adb3b0", "#c5cac7"],
};

const LIGHT = -2.25; // radians: up and to the left

function tint(ramp: string[], tone: number): string {
  const at = Math.min(0.9999, Math.max(0, tone)) * (ramp.length - 1);
  const i = Math.floor(at);
  const part = (hex: string, k: number) => parseInt(hex.slice(1 + k * 2, 3 + k * 2), 16);
  return `rgb(${[0, 1, 2].map((k) => Math.round(part(ramp[i], k) + (part(ramp[i + 1], k) - part(ramp[i], k)) * (at - i))).join(" ")})`;
}

const path = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;
const facing = (points: Point[], [cx, cy]: Point) => {
  const x = points.reduce((sum, p) => sum + p[0], 0) / points.length - cx;
  const y = points.reduce((sum, p) => sum + p[1], 0) / points.length - cy;
  return Math.cos(Math.atan2(y, x) - LIGHT);
};
/** The same small unevenness every time, so no two neighbours match. */
const grain = (i: number) => ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 0.5;

/** A brilliant: a table, a ring of stars and kites, a girdle, and the far side flashing through the table. */
function brilliant(ramp: string[], edge: (turn: number) => Point, center: Point, table: number, contrast: number, offset = 0): Cut {
  const N = 8;
  const step = (Math.PI * 2) / N;
  const at = (r: number, k: number): Point => {
    const [x, y] = edge((k + offset) * step);
    return [center[0] + r * (x - center[0]), center[1] + r * (y - center[1])];
  };
  const arc = (from: number, to: number) => Array.from({ length: 7 }, (_, i) => at(1, from + ((to - from) * i) / 6));
  const facets: Facet[] = [];
  let n = 0;
  const add = (points: Point[], base: number, slope: number, swing = 0) => facets.push({ d: path(points), fill: tint(ramp, base + facing(points, center) * slope * contrast + swing * contrast + grain(n++) * 0.14) });

  for (let k = 0; k < N; k++) {
    const star = at((1 + table) / 2 + 0.03, k + 0.5);
    add([star, ...arc(k, k + 0.5)], 0.42, 0.3, 0.07);
    add([star, ...arc(k + 0.5, k + 1)], 0.42, 0.3, -0.07);
    add([at(table, k), at((1 + table) / 2 + 0.03, k - 0.5), at(1, k), star], 0.52, 0.34);
    add([at(table, k), star, at(table, k + 1)], 0.6, 0.3, 0.04);
  }
  // Through the table, the facets face the other way, and sharper.
  for (let k = 0; k < N; k++) {
    const mid = at(table * 0.955, k + 0.5);
    const inner = at(table * 0.5, k + 0.5);
    add([at(table, k), mid, inner], 0.34, -0.2, 0.04);
    add([at(table, k + 1), mid, inner], 0.34, -0.2, -0.12);
    add([center, at(table * 0.5, k - 0.5), at(table, k), inner], 0.56, -0.24, k % 2 ? 0.1 : -0.04);
  }
  return {
    outline: path(Array.from({ length: 96 }, (_, i) => at(1, (i / 96) * N))),
    rim: tint(ramp, 0.12),
    facets,
    gleam: path([at(table, 4), at(table, 5), at(table, 6), at(table * 0.25, 6), at(table * 0.25, 4)]),
    table: path(Array.from({ length: N }, (_, k) => at(table, k))),
  };
}

/** An emerald cut: long steps, cut corners, and a hall of mirrors under the table. */
function stepped(ramp: string[], w: number, h: number, corner: number): Cut {
  const ring = (inset: number): Point[] => {
    const [x, y, c] = [w - inset, h - inset, Math.max(1, corner - inset * 0.586)];
    return [[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c], [-x, -y + c]];
  };
  const facets: Facet[] = [];
  let n = 0;
  const band = (from: number, to: number, base: number, slope: number) => {
    const [a, b] = [ring(from), ring(to)];
    for (let k = 0; k < 8; k++) {
      const next = (k + 1) % 8;
      // A side faces straight out, whatever its length.
      const faces = Math.atan2(-(a[next][0] - a[k][0]), a[next][1] - a[k][1]);
      facets.push({ d: path([a[k], a[next], b[next], b[k]]), fill: tint(ramp, base + Math.cos(faces - LIGHT) * slope + (k % 2 ? 0.06 : 0) + grain(n++) * 0.1) });
    }
  };
  band(0, 5, 0.5, 0.34);
  band(5, 10.5, 0.4, 0.3);
  band(10.5, 16, 0.56, 0.34);
  band(16, 21, 0.34, -0.24);
  band(21, 26, 0.56, -0.3);
  band(26, 30.5, 0.36, -0.26);
  facets.push({ d: path(ring(30.5)), fill: tint(ramp, 0.62) });
  const t = ring(16);
  return { outline: path(ring(0)), rim: tint(ramp, 0.1), facets, gleam: path([t[7], t[0], t[1], [t[6][0], 8]]), table: path(t) };
}

/** The first JewelBot: a plain stone, knapped rather than cut. */
function rough(ramp: string[]): Cut {
  const out: Point[] = [[-16, -38], [12, -41], [34, -27], [43, -3], [36, 24], [14, 38], [-15, 36], [-37, 20], [-42, -8], [-33, -27]];
  const top: Point[] = [[-12, -20], [10, -23], [23, -6], [15, 14], [-8, 17], [-23, 1]];
  const joins: Array<[number[], number[]]> = [
    [[0, 1], [1, 0]], [[1, 2], [2, 1]], [[2, 3], [2]], [[3, 4], [3, 2]], [[4, 5], [3]], [[5, 6], [4, 3]], [[6, 7], [5, 4]], [[7, 8], [5]], [[8, 9], [0, 5]], [[9, 0], [0]],
  ];
  const facets = joins.map(([o, t], i) => {
    const points = [...o.map((k) => out[k]), ...t.map((k) => top[k])];
    return { d: path(points), fill: tint(ramp, 0.46 + facing(points, [0, 0]) * 0.36 + grain(i) * 0.12) };
  });
  facets.push({ d: path(top), fill: tint(ramp, 0.68) });
  return { outline: path(out), rim: tint(ramp, 0.1), facets, gleam: path([top[5], top[0], top[1]]), table: path(top) };
}

const circle = (r: number) => (a: number): Point => [Math.cos(a) * r, Math.sin(a) * r];
/** A square with its corners and sides let out. */
const cushion = (r: number) => (a: number): Point => {
  const soft = (v: number) => Math.sign(v) * Math.abs(v) ** 0.68;
  return [soft(Math.cos(a)) * r, soft(Math.sin(a)) * r];
};
/** A teardrop, point up. */
const pear = (a: number): Point => [Math.sin(a) * Math.abs(Math.sin(a / 2)) ** 0.9 * 42, -Math.cos(a) * 47];

const CUTS: Record<string, Cut> = {
  Emerald: stepped(RAMPS.Emerald, 37, 46, 15),
  Ruby: brilliant(RAMPS.Ruby, cushion(41), [0, 0], 0.58, 1, 0.5),
  Sapphire: brilliant(RAMPS.Sapphire, pear, [0, 9], 0.56, 1),
  Diamond: brilliant(RAMPS.Diamond, circle(45), [0, 0], 0.54, 1.25, 0.5),
  Original: rough(RAMPS.Original),
};

export const cutOf = (bot: string): Cut => CUTS[bot] ?? CUTS.Original;
