"use client";

import type { ChessLichess, ChessStatusResponse } from "../lib/api-types";
import { Tally } from "./Record";
import { useFloor } from "./floor";
import { useChessStatus } from "./status";
import { shortVersion, versionName } from "./version";

// JewelBot's life on Lichess, and how each version has done there and here.

const SPEED: Record<string, string> = { bullet: "Bullet", blitz: "Blitz", rapid: "Rapid", classical: "Classical", correspondence: "Correspondence" };
const RESULT = { W: "Won", L: "Lost", D: "Drew" } as const;

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "±0");
const score = (r: { wins: number; losses: number; draws: number }) => `${r.wins}–${r.losses}–${r.draws}`;

/** `playing`: set while JewelBot is away on Lichess; the link to its game, if known. */
function Summary({ lichess, playing }: { lichess: ChessLichess; playing: string | null | undefined }) {
  return (
    <section className="ch-lichess" aria-labelledby="ch-lichess-title">
      <header>
        <h2 id="ch-lichess-title">On Lichess</h2>
        <a href={lichess.url} target="_blank" rel="noopener noreferrer">
          @{lichess.username} &#8599;
        </a>
      </header>
      {playing !== undefined ? (
        <p className="ch-full">
          Playing there right now.{" "}
          <a href={playing || lichess.url} target="_blank" rel="noopener noreferrer">
            Watch &#8599;
          </a>
        </p>
      ) : null}
      <dl className="ch-stats">
        {lichess.ratings.map((r) => (
          <div key={r.speed}>
            <dt>{SPEED[r.speed] ?? r.speed} rating</dt>
            <dd>
              {r.rating}
              {r.provisional ? <abbr title="Provisional: too few rated games for Lichess to be sure of it yet">?</abbr> : null}
            </dd>
          </div>
        ))}
        <div>
          <dt>Wins–losses–draws</dt>
          <dd>{score(lichess.total)}</dd>
        </div>
        <div>
          <dt>Games ({lichess.total.rated} rated)</dt>
          <dd>{lichess.total.games}</dd>
        </div>
      </dl>
      {lichess.ratings.some((r) => r.provisional) ? <p className="ch-note">A ? means the rating is still provisional. It can move a long way until JewelBot has played more rated games.</p> : null}
      {lichess.recent.length ? (
        <>
          <h3 className="md-label">Latest games</h3>
          <ul className="ch-recent">
            {lichess.recent.map((g) => (
              <li key={g.id}>
                <a href={`https://lichess.org/${g.id}${g.color === "black" ? "/black" : ""}`} target="_blank" rel="noopener noreferrer">
                  <b data-result={g.result}>{RESULT[g.result]}</b> against {g.opponent}
                  {g.opponentRating ? ` (${g.opponentRating})` : ""}
                </a>
                <small>
                  {SPEED[g.speed ?? ""] ?? g.speed}, {g.rated ? "rated" : "casual"}
                  {g.rated && typeof g.ratingDiff === "number" ? ` ${signed(g.ratingDiff)}` : ""}
                  {g.version ? ` · version ${shortVersion(g.version)}` : ""}
                </small>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}

function ByVersion({ status }: { status: ChessStatusResponse }) {
  const site = status.versions ?? [];
  const away = status.lichess?.byVersion ?? [];
  const names = [...new Set([...site.map((v) => v.version), ...away.map((v) => v.version)])].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  if (!names.length) return null;
  const untracked = status.lichess?.untracked ?? 0;
  return (
    <section className="ch-byversion" aria-labelledby="ch-byversion-title">
      <h2 id="ch-byversion-title">Progress by version</h2>
      <div className="ch-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Version</th>
              <th scope="col">Visitors here</th>
              <th scope="col">Lichess</th>
              <th scope="col">Lichess rating</th>
              <th scope="col">Performance</th>
            </tr>
          </thead>
          <tbody>
            {names.map((name) => {
              const here = site.find((v) => v.version === name);
              const there = away.find((v) => v.version === name);
              const ratings = Object.entries(there?.ratings ?? {});
              return (
                <tr key={name}>
                  <th scope="row">
                    {shortVersion(name)}
                    {here?.current ? <small> current</small> : null}
                  </th>
                  <td>{here ? <Tally record={here.record} label={`${versionName(name)}'s record against visitors`} /> : "–"}</td>
                  <td>{there ? score(there) : "–"}</td>
                  <td>
                    {ratings.length
                      ? ratings.map(([speed, r]) => (
                          <span key={speed}>
                            {SPEED[speed] ?? speed} {r.from} → <b>{r.to}</b> <small>({signed(r.to - r.from)})</small>
                          </span>
                        ))
                      : "–"}
                  </td>
                  <td>{there?.performance ?? "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="ch-note">
        Scores are JewelBot&rsquo;s: wins, losses, draws. Performance is the average rating of its rated opponents, moved up by as much as 400 points for winning or down by as much for losing. It appears after five rated games.
        {untracked ? ` ${untracked} Lichess ${untracked === 1 ? "game" : "games"} played before versions were tracked ${untracked === 1 ? "counts" : "count"} only in the totals.` : ""}
      </p>
    </section>
  );
}

export default function Lichess() {
  const status = useChessStatus();
  const floor = useFloor();
  if (!status?.online) return null;
  return (
    <>
      {status.lichess ? <Summary lichess={status.lichess} playing={floor?.closed === "lichess" ? (floor.lichessGame ?? null) : undefined} /> : null}
      <ByVersion status={status} />
    </>
  );
}
