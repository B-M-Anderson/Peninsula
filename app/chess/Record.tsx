"use client";

import { useState } from "react";
import type { ChessRecord } from "../lib/api-types";
import { useChessStatus } from "./status";
import { eloOf } from "./elo";
import { versionName } from "./version";

/** A win-loss-draw tally from JewelBot's side. */
export function Tally({ record, label }: { record: Pick<ChessRecord, "wins" | "losses" | "draws">; label: string }) {
  // Which number just went up, if one has since this was first shown.
  const [seen, setSeen] = useState({ record, bumped: "" });
  if (seen.record !== record) {
    const up = record.wins > seen.record.wins ? "W" : record.losses > seen.record.losses ? "L" : record.draws > seen.record.draws ? "D" : "";
    setSeen({ record, bumped: up || seen.bumped });
  }
  const parts = [
    ["W", record.wins, "wins"],
    ["L", record.losses, "losses"],
    ["D", record.draws, "draws"],
  ] as const;
  return (
    <span className="ch-record" title={label} role="img" aria-label={`${label}: ${parts.map(([, n, word]) => `${n} ${word}`).join(", ")}`}>
      {parts.map(([letter, count]) => (
        <span key={`${letter}${count}`} data-bumped={seen.bumped === letter} aria-hidden="true">
          <strong>{count}</strong>
          {letter}
        </span>
      ))}
    </span>
  );
}

/** Beside the title: each version's estimated rating and its own record against visitors here. */
export default function Record() {
  const versions = useChessStatus()?.versions ?? [];
  return versions.map((v) => {
    const rating = eloOf(v.version);
    return (
      <span key={v.version} className="ch-score ch-score-site">
        <span className="ch-score-name">{versionName(v.version)}, on this site</span>
        <span className="ch-score-line">
          {rating ? (
            <strong className="ch-rating" title={`Estimated engine rating, ±${rating.margin}`} aria-label={`Estimated engine rating: ${rating.elo}`}>
              {rating.elo}
            </strong>
          ) : null}
          <Tally record={v.record} label={`${versionName(v.version)}'s record on this site`} />
        </span>
      </span>
    );
  });
}
