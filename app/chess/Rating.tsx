"use client";

import { useChessStatus } from "./status";

/** Beside the title: JewelBot's current Lichess rating, from the speed it has played most. */
export default function Rating() {
  const lichess = useChessStatus()?.lichess;
  const main = lichess?.ratings.reduce<(typeof lichess.ratings)[number] | undefined>((best, r) => (!best || r.games > best.games ? r : best), undefined);
  if (!lichess || !main) return null;
  const note = `Current Lichess ${main.speed} rating${main.provisional ? " (provisional: it can still move a long way)" : ""}`;
  return (
    <a className="ch-rating" href={lichess.url} target="_blank" rel="noopener noreferrer" title={note} aria-label={`${note}: ${main.rating}`}>
      <strong>
        {main.rating}
        {main.provisional ? "?" : ""}
      </strong>
      <span>Lichess {main.speed}</span>
    </a>
  );
}
