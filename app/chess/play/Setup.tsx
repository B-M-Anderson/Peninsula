"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button, TextLink } from "../../components/ui";
import type { ChessFloorResponse, ChessStatusResponse } from "../../lib/api-types";
import { eloOf } from "../elo";
import { LiveGames } from "../Floor";
import { clockTime, closingSoon, waitText } from "../floor";
import GemIcon from "../GemIcon";
import { NO_CLOCK, TIME_CONTROLS, freshGame, type Color, type Saved } from "../game";
import { DIAMOND, botsFrom } from "../gems";
import { WATCH_URL } from "../watch";
import { gemOf, shortVersion } from "../version";
import GemPicker from "./GemPicker";

type Side = Color | "random";
const SIDES: Array<[Side, string]> = [
  ["white", "White"],
  ["random", "Random"],
  ["black", "Black"],
];

const colorFor = (side: Side): Color => (side === "random" ? (Math.random() < 0.5 ? "white" : "black") : side);

/** Wins, draws and losses, from the bot's side. Nothing until it has played. */
function Score({ label, record }: { label: string; record: { wins: number; draws: number; losses: number } | undefined }) {
  if (!record || !(record.wins + record.draws + record.losses)) return null;
  return (
    <div>
      <dt>{label}: </dt>
      <dd>
        <b>{record.wins}</b> won, <b>{record.draws}</b> drawn, <b>{record.losses}</b> lost
      </dd>
    </div>
  );
}

/** One of the bot's options. */
function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="ch-item ch-toggle">
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <i aria-hidden="true" />
    </label>
  );
}

type Props = { last: Saved | null; onPlay: (game: Saved) => void; onCancel?: () => void; busy?: boolean; notice?: string | null; status: ChessStatusResponse | null; floor?: ChessFloorResponse | null };

/** Choose a bot, a clock and a side, then Play. */
export default function Setup({ last, onPlay, onCancel, busy, notice, status, floor }: Props) {
  const bots = botsFrom(status?.versions ?? []);
  // Until someone picks: the first bot, and its newest version.
  const [botId, setBotId] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const bot = bots.find((b) => b.id === botId) ?? bots.find((b) => !b.lichessOnly) ?? bots[0];
  const version = bot?.versions.find((v) => v.version === picked) ?? bot?.versions[0];
  const rating = eloOf(version?.version);
  const onLichess = status?.lichess?.byVersion ?? [];
  const lichess = onLichess.find((v) => (bot?.lichessOnly ? gemOf(v.version) === DIAMOND : v.version === version?.version));

  const [control, setControl] = useState(last ? (last.tc?.id ?? NO_CLOCK) : "5+3");
  const [side, setSide] = useState<Side>("random");
  const [ponder, setPonder] = useState(Boolean(last?.ponder));

  // With every board taken, the same choices get you a place in line.
  const closed = Boolean(floor?.closed);
  const full = Boolean(floor && !floor.closed && !floor.canStart);

  function pickBot(id: string) {
    setBotId(id);
    setPicked(null);
  }

  function start() {
    onPlay(
      freshGame(colorFor(side), TIME_CONTROLS.find((t) => t.id === control) ?? null, version?.version ?? null, {
        ponder: Boolean(version?.ponder && ponder),
      }),
    );
  }

  return (
    <>
      <div className="ch-corner">
        {onCancel ? (
          <button type="button" onClick={onCancel}>
            Back to your game
          </button>
        ) : null}
        <TextLink href="/chess/read">How it works</TextLink>
      </div>
      <form
        className="ch-lobby"
        onSubmit={(e) => {
          e.preventDefault();
          start();
        }}
      >
        <div className="ch-hero" aria-busy={!status}>
          {bot ? <GemPicker bots={bots} value={bot.id} onPick={pickBot} /> : <div className="ch-gems ch-gems-off">{status ? <GemIcon bot="Original" /> : null}</div>}
          {bot ? (
            <>
              {/* The name is the menu: the whole heading opens it. */}
              <div className="ch-name">
                <h2 key={bot.id}>
                  {bot.name}
                  {bots.length > 1 ? <ChevronDown size={22} strokeWidth={2.5} aria-hidden="true" /> : null}
                </h2>
                <select aria-label="Choose a bot" value={bot.id} onChange={(e) => pickBot(e.target.value)}>
                  {bots.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="ch-facts" key={version?.version}>
                {bot.about ? <p>{bot.about}</p> : null}
                <dl>
                  {rating ? (
                    <div>
                      <dt>Estimated Elo: </dt>
                      <dd>
                        <b>{rating.elo}</b>
                      </dd>
                    </div>
                  ) : null}
                  <Score label="Visitors" record={version?.record} />
                  <Score label="Lichess" record={lichess} />
                </dl>
              </div>
            </>
          ) : status ? (
            <p className="ch-facts">The desktop that runs JewelBot is off right now.</p>
          ) : null}
        </div>

        {bot?.lichessOnly ? (
          <div className="ch-choices">
            {lichess ? null : <p className="ch-away-note">It hasn&rsquo;t played yet. Diamond will be whichever gem wins a tournament between the others.</p>}
            <div className="ch-go">
              <Button variant="primary" href={WATCH_URL} className="ch-big">
                {lichess ? "Watch on Lichess" : "JewelBot on Lichess"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="ch-choices">
            <div className="ch-list">
              {bot && bot.versions.length > 1 ? (
                <label className="ch-item">
                  <span>Version</span>
                  <select value={version?.version ?? ""} disabled={!version} onChange={(e) => setPicked(e.target.value)}>
                    {version ? null : <option value="">Newest</option>}
                    {bot?.versions.map((v, i) => (
                      <option key={v.version} value={v.version}>
                        {shortVersion(v.version.split("+")[0])}
                        {i === 0 && bot.versions.length > 1 ? " (newest)" : ""}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={18} aria-hidden="true" />
                </label>
              ) : null}
              <label className="ch-item">
                <span>Time</span>
                <select value={control} onChange={(e) => setControl(e.target.value)}>
                  {["Bullet", "Blitz", "Rapid"].map((kind) => (
                    <optgroup key={kind} label={kind}>
                      {TIME_CONTROLS.filter((t) => t.kind === kind).map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label} {t.kind.toLowerCase()}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  <option value={NO_CLOCK}>No clock</option>
                </select>
                <ChevronDown size={18} aria-hidden="true" />
              </label>
              <div className="ch-item" role="radiogroup" aria-label="Your side">
                <span aria-hidden="true">Your side</span>
                <div className="ch-seg">
                  {SIDES.map(([value, label]) => (
                    <label key={value} title={label}>
                      <input type="radio" name="side" value={value} checked={side === value} onChange={() => setSide(value)} aria-label={label} />
                      <i data-side={value} aria-hidden="true">
                        {value === "black" ? null : <b className="ch-piece" data-piece="wk" />}
                        {value === "white" ? null : <b className="ch-piece" data-piece="bk" />}
                      </i>
                    </label>
                  ))}
                </div>
              </div>
              {version?.ponder ? <Switch label="Think on my turn" on={ponder} onChange={setPonder} /> : null}
            </div>
  
            {notice ? (
              <p className="ch-full" role="alert">
                {notice}
              </p>
            ) : null}
            {floor && closingSoon(floor) ? (
              <p className="ch-full" role="status">
                The boards close at {clockTime(floor.mode.schedule.nextStart)} for JewelBot&rsquo;s Lichess hours. A game still going then has 20 minutes to finish.
              </p>
            ) : null}
            <div className="ch-go">
              <Button variant="primary" type="submit" className="ch-big" disabled={busy || closed}>
                {closed ? "Boards are closed" : busy ? "Setting up the board…" : full && floor ? `Join the queue, ${waitText(floor.waitSeconds)}` : "Play"}
              </Button>
            </div>
          </div>
        )}
      </form>
      <LiveGames floor={floor} />
    </>
  );
}
