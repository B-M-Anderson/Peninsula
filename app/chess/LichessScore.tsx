"use client";

import { Tally } from "./Record";
import { useChessStatus } from "./status";

/** Beside the title: JewelBot's Lichess rating (from the speed it has played most) and its record there. */
export default function LichessScore() {
  const lichess = useChessStatus()?.lichess;
  const main = lichess?.ratings.reduce<(typeof lichess.ratings)[number] | undefined>((best, r) => (!best || r.games > best.games ? r : best), undefined);
  if (!lichess) return null;
  const note = main ? `Current Lichess ${main.speed} rating${main.provisional ? " (provisional: it can still move a long way)" : ""}` : "";
  return (
    <span className="ch-score ch-score-lichess">
      <a className="ch-score-name" href={lichess.url} target="_blank" rel="noopener noreferrer">
        Lichess{main ? ` ${main.speed}` : ""} &#8599;
      </a>
      <span className="ch-score-line">
        {main ? (
          <strong className="ch-rating" title={note} aria-label={`${note}: ${main.rating}`}>
            {main.rating}
            {main.provisional ? "?" : ""}
          </strong>
        ) : null}
        <Tally record={lichess.total} label="JewelBot's record on Lichess" />
      </span>
    </span>
  );
}
