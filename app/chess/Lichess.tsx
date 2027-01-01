"use client";

import type { ChessLichess, ChessStatusResponse } from "../lib/api-types";
import { Tally } from "./Record";
import { useFloor } from "./floor";
import { useChessStatus } from "./status";
import { eloOf } from "./elo";
import { gemOf, shortVersion, versionName } from "./version";

// JewelBot's life on Lichess, and how each version has done there and here.

const SPEED: Record<string, string> = { bullet: "Bullet", blitz: "Blitz", rapid: "Rapid", classical: "Classical", correspondence: "Correspondence" };
const RESULT = { W: "Won", L: "Lost", D: "Drew" } as const;

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "±0");
const score = (r: { wins: number; losses: number; draws: number }) => `${r.wins}–${r.losses}–${r.draws}`;

const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : (items[0] ?? ""));

/** `playing`: set while JewelBot is away on Lichess; the link to its game, if known. */
function Summary({ lichess, playing }: { lichess: ChessLichess; playing: string | null | undefined }) {
  const { total } = lichess;
  const provisional = lichess.ratings.some((r) => r.provisional);
  return (
    <section aria-labelledby="ch-lichess-title">
      <h2 id="ch-lichess-title">On Lichess</h2>
      <p>
        JewelBot also has its own account,{" "}
        <a href={lichess.url} target="_blank" rel="noopener noreferrer">
          @{lichess.username} &#8599;
        </a>
        , where it plays people and other bots. {lichess.ratings.length ? "Its " : ""}
        {list(lichess.ratings.map((r) => `${(SPEED[r.speed] ?? r.speed).toLowerCase()} rating is ${r.rating}${r.provisional ? " (provisional)" : ""}`))}
        {lichess.ratings.length ? ". " : ""}
        Over <b>{total.games}</b> {total.games === 1 ? "game" : "games"} ({total.rated} rated) it has won <b>{total.wins}</b>, lost <b>{total.losses}</b> and drawn <b>{total.draws}</b>.
        {provisional ? " A provisional rating can still move a long way, until JewelBot has played more rated games." : ""}
      </p>
      {playing !== undefined ? (
        <p className="ch-full">
          It&rsquo;s playing there right now.{" "}
          <a href={playing || lichess.url} target="_blank" rel="noopener noreferrer">
            Watch &#8599;
          </a>
        </p>
      ) : null}
      {lichess.recent.length ? (
        <>
          <p>Its latest games, each linked to the full replay:</p>
          <ul className="ch-recent">
            {lichess.recent.map((g) => (
              <li key={g.id}>
                <b data-result={g.result}>{RESULT[g.result]}</b>{" "}
                <a href={`https://lichess.org/${g.id}${g.color === "black" ? "/black" : ""}`} target="_blank" rel="noopener noreferrer">
                  against {g.opponent}
                  {g.opponentRating ? ` (${g.opponentRating})` : ""}
                </a>
                <small>
                  {" "}
                  &middot; {SPEED[g.speed ?? ""] ?? g.speed}, {g.rated ? "rated" : "casual"}
                  {g.rated && typeof g.ratingDiff === "number" ? ` ${signed(g.ratingDiff)}` : ""}
                  {g.version ? `, version ${shortVersion(g.version)}` : ""}
                </small>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}

function ByVersion({ status, table }: { status: ChessStatusResponse; table: number }) {
  const site = status.versions ?? [];
  const away = status.lichess?.byVersion ?? [];
  const names = [...new Set([...site.map((v) => v.version), ...away.map((v) => v.version)])].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  if (!names.length) return null;
  const untracked = status.lichess?.untracked ?? 0;
  return (
    <section className="ch-byversion" aria-labelledby="ch-byversion-title">
      <h2 id="ch-byversion-title">Progress by version</h2>
      <p>When I change the version number, you can still play the old JewelBot and it keeps its own record, so you can check whether the new one is really any better.</p>
      <p className="ch-tablehead">
        <b>Table {table}.</b> Each version&rsquo;s results.
      </p>
      <div className="ch-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Version</th>
              <th scope="col">Estimated Elo</th>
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
              const rating = eloOf(name);
              return (
                <tr key={name}>
                  <th scope="row">
                    {gemOf(name) ? versionName(name) : shortVersion(name)}
                    {here?.current ? <small> current</small> : null}
                  </th>
                  <td>
                    {rating ? (
                      <>
                        <b>{rating.elo}</b> <small>±{rating.margin}</small>
                      </>
                    ) : (
                      "–"
                    )}
                  </td>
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
        Estimated Elo is an engine rating, which runs on a different scale from Lichess ratings. I measure it by having the version play Stockfish, held to a known rating, at a fraction of a second a move. The ± is the 95% range. Scores are JewelBot&rsquo;s: wins, losses, draws. Performance is the average rating of its rated opponents, moved up by as much as 400 points for winning or down by as much for losing. It appears after five rated games.
        {untracked ? ` ${untracked} Lichess ${untracked === 1 ? "game" : "games"} played before versions were tracked ${untracked === 1 ? "counts" : "count"} only in the totals.` : ""}
      </p>
    </section>
  );
}

export default function Lichess({ table }: { table: number }) {
  const status = useChessStatus();
  const floor = useFloor();
  if (!status?.online) return null;
  return (
    <>
      {status.lichess ? <Summary lichess={status.lichess} playing={floor?.closed === "lichess" ? (floor.lichessGame ?? null) : undefined} /> : null}
      <ByVersion status={status} table={table} />
    </>
  );
}
