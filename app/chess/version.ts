import type { ChessStatusResponse, ChessVersion } from "../lib/api-types";

// The desktop marks which design a version belongs to after a plus sign. The one
// that plays here needs no label; others being tried out are B and C.
const DESIGN: Record<string, string> = { Emerald: "", Ruby: " B", Sapphire: " C" };

/** "0.1.0" reads as "0.1"; an unfamiliar label is shown as it is, "0.1 (NewBot)". */
export function shortVersion(v: string): string {
  const [number, line] = v.split("+");
  const short = number.replace(/^(\d+\.\d+)\.0$/, "$1");
  return line ? `${short}${DESIGN[line] ?? ` (${line})`}` : short;
}

/** "JewelBot version 0.1"; just the name until we know which. */
export const versionName = (v: string | null | undefined) => (v ? `JewelBot version ${shortVersion(v)}` : "JewelBot");

/** The current version's name. */
export const jewelName = (status: ChessStatusResponse | null) => versionName(status?.build?.version);

export const findVersion = (status: ChessStatusResponse | null, v: string | null | undefined): ChessVersion | undefined =>
  status?.versions?.find((x) => (v ? x.version === v : x.current));
