import type { ChessVersion } from "../lib/api-types";
import { gemOf } from "./version";

// The bots as a visitor sees them: one entry per line of JewelBot, each with
// every version of it that the desktop can still play.

export type Bot = { id: string; name: string; about: string; versions: ChessVersion[] };

const ORIGINAL = "Original";
const ABOUT: Record<string, string> = {
  Emerald: "Looks millions of positions ahead and judges them with a small neural network.",
  [ORIGINAL]: "The first version. Counts up the pieces and doesn't know much else.",
};

/** Gems first, newest version first within each. */
export function botsFrom(versions: ChessVersion[]): Bot[] {
  const bots = new Map<string, Bot>();
  const ordered = [...versions].sort((a, b) => Number(!gemOf(a.version)) - Number(!gemOf(b.version)) || b.version.localeCompare(a.version, undefined, { numeric: true }));
  for (const v of ordered) {
    const id = gemOf(v.version) ?? ORIGINAL;
    const bot = bots.get(id) ?? { id, name: id, about: ABOUT[id] ?? "", versions: [] };
    bot.versions.push(v);
    bots.set(id, bot);
  }
  return [...bots.values()];
}
