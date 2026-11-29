import type { ChessStatusResponse, ChessVersion } from "../lib/api-types";

/** "0.1.0" reads as "0.1". */
export const shortVersion = (v: string) => v.replace(/^(\d+\.\d+)\.0$/, "$1");

/** "JewelBot Version 0.1"; just the name until we know which. */
export const versionName = (v: string | null | undefined) => (v ? `JewelBot Version ${shortVersion(v)}` : "JewelBot");

/** The current version's name. */
export const jewelName = (status: ChessStatusResponse | null) => versionName(status?.build?.version);

export const findVersion = (status: ChessStatusResponse | null, v: string | null | undefined): ChessVersion | undefined =>
  status?.versions?.find((x) => (v ? x.version === v : x.current));
