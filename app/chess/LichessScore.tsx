"use client";

import { Tally } from "./Record";
import { useChessStatus } from "./status";
import { versionName } from "./version";

/** Beside the title: JewelBot's Lichess rating (from the speed it has played most) and the record there of the version playing now. */
export default function LichessScore() {
  const status = useChessStatus();
  const lichess = status?.lichess;
  const main = lichess?.ratings.reduce<(typeof lichess.ratings)[number] | undefined>((best, r) => (!best || r.games > best.games ? r : best), undefined);
  if (!lichess) return null;
  const note = main ? `Current Lichess ${main.speed} rating${main.provisional ? " (provisional: it can still move a long way)" : ""}` : "";
  // Games from before versions were tracked only count in the account's total.
  const own = lichess.byVersion.find((v) => v.version === status.build?.version);
  const who = own ? versionName(own.version) : "JewelBot";
  return (
    <span className="ch-score ch-score-lichess">
      <a className="ch-score-name" href={lichess.url} target="_blank" rel="noopener noreferrer">
        {who}, on Lichess{main ? ` (${main.speed})` : ""} &#8599;
      </a>
      <span className="ch-score-line">
        {main ? (
          <strong className="ch-rating" title={note} aria-label={`${note}: ${main.rating}`}>
            {main.rating}
            {main.provisional ? "?" : ""}
          </strong>
        ) : null}
        <Tally record={own ?? lichess.total} label={`${who}'s record on Lichess`} />
      </span>
    </span>
  );
}
