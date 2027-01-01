import type { ChessStatusResponse, ChessVersion } from "../lib/api-types";

/** "0.1.0" reads as "0.1"; "0.1.0+NewBot" (a later repo reusing a number) as "0.1 (NewBot)". */
export function shortVersion(v: string): string {
  const [number, line] = v.split("+");
  const short = number.replace(/^(\d+\.\d+)\.0$/, "$1");
  return line ? `${short} (${line})` : short;
}

// Each gem is its own line of JewelBot. The desktop lists one as "1.0.0+Emerald".
const GEMS = ["Ruby", "Emerald", "Sapphire", "Diamond"];

/** The gem a version belongs to, or null for the original JewelBot. */
export const gemOf = (v: string | null | undefined) => GEMS.find((gem) => v?.split("+")[1] === gem) ?? null;

/** "Emerald 1.0" for a gem, "JewelBot Version 0.1" otherwise; just the name until we know which. */
export function versionName(v: string | null | undefined): string {
  if (!v) return "JewelBot";
  const gem = gemOf(v);
  return gem ? `${gem} ${shortVersion(v.split("+")[0])}` : `JewelBot Version ${shortVersion(v)}`;
}

/** The current version's name. */
export const jewelName = (status: ChessStatusResponse | null) => versionName(status?.build?.version);

export const findVersion = (status: ChessStatusResponse | null, v: string | null | undefined): ChessVersion | undefined =>
  status?.versions?.find((x) => (v ? x.version === v : x.current));
