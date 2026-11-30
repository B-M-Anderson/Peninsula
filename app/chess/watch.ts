import type { ChessFloorResponse } from "../lib/api-types";
import { clockTime } from "./floor";

/** Lichess's own live view of the account: it moves on to each new game by itself. */
export const WATCH_URL = "https://lichess.org/@/JewelBot/tv";
export const WATCH_LABEL = "Watch it play live ↗";

export const onLichess = (floor: ChessFloorResponse | null | undefined): boolean => floor?.closed === "lichess";

/** What's happening and when the boards come back, in the visitor's own time. */
export function awayText(floor: ChessFloorResponse): string {
  const { schedule, mode } = floor.mode;
  const back = schedule.on && mode === "lichess" ? ` You can play it here again around ${clockTime(schedule.nextEnd)}.` : "";
  if (floor.mode.phase === "finishing-web") return `JewelBot is heading to Lichess, so no new games can start.${back}`;
  return `JewelBot is playing on Lichess right now.${back}`;
}
