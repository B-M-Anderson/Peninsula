import type { ChessVersion } from "../lib/api-types";
import { gemOf } from "./version";

// The bots as a visitor sees them: one entry per line of JewelBot, each with
// every version of it that the desktop can still play.

export type Bot = { id: string; name: string; about: string; versions: ChessVersion[]; lichessOnly?: boolean };

const ORIGINAL = "Original";
export const DIAMOND = "Diamond";
const ABOUT: Record<string, string> = {
  Emerald: "Searches millions of positions a move and judges them with a small neural network.",
  Ruby: "Reads every pair of pieces on the board at once, from a table small enough to fit in the processor's cache.",
  [DIAMOND]: "The strongest gem, using all four cores of my desktop. It only plays on Lichess.",
  [ORIGINAL]: "The first version. Counts up the pieces and doesn't know much else.",
};

/** Diamond, then the gems you can play, then the original; newest version first within each. Diamond is always shown, and can't be played here. */
export function botsFrom(versions: ChessVersion[]): Bot[] {
  const bots = new Map<string, Bot>([[DIAMOND, { id: DIAMOND, name: DIAMOND, about: ABOUT[DIAMOND], versions: [], lichessOnly: true }]]);
  const ordered = [...versions].sort((a, b) => Number(!gemOf(a.version)) - Number(!gemOf(b.version)) || b.version.localeCompare(a.version, undefined, { numeric: true }));
  for (const v of ordered) {
    const id = gemOf(v.version) ?? ORIGINAL;
    const bot = bots.get(id) ?? { id, name: id, about: ABOUT[id] ?? "", versions: [] };
    bot.versions.push(v);
    bots.set(id, bot);
  }
  return [...bots.values()];
}
