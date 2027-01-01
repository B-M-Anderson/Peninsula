"use client";

import { useState } from "react";
import { Button, TextLink } from "../../components/ui";
import type { ChessFloorResponse, ChessVersion } from "../../lib/api-types";
import { eloOf } from "../elo";
import { BoardStrip, ShowBoard } from "../Floor";
import GemIcon from "../GemIcon";
import { clockTime, closingSoon, waitText } from "../floor";
import { NO_CLOCK, TIME_CONTROLS, freshGame, type Color, type Saved } from "../game";
import { botsFrom } from "../gems";
import { shortVersion } from "../version";

type Side = Color | "random";
const SIDES: Array<[Side, string]> = [
  ["white", "White"],
  ["random", "Random"],
  ["black", "Black"],
];

const colorFor = (side: Side): Color => (side === "random" ? (Math.random() < 0.5 ? "white" : "black") : side);

/** Choose a bot, a clock and a side, then Play. */
type Props = { last: Saved | null; onPlay: (game: Saved) => void; onCancel?: () => void; busy?: boolean; notice?: string | null; versions?: ChessVersion[]; floor?: ChessFloorResponse | null };

export default function Setup({ last, onPlay, onCancel, busy, notice, versions, floor }: Props) {
  const bots = botsFrom(versions ?? []);
  // Until someone picks: the first bot, and its newest version.
  const [botId, setBotId] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const bot = bots.find((b) => b.id === botId) ?? bots[0];
  const version = bot?.versions.find((v) => v.version === picked) ?? bot?.versions[0];
  const rating = eloOf(version?.version);

  const [control, setControl] = useState(last ? (last.tc?.id ?? NO_CLOCK) : "5+3");
  const [side, setSide] = useState<Side>("random");

  // With every board taken, the same choices get you a place in line.
  const closed = Boolean(floor?.closed);
  const full = Boolean(floor && !floor.closed && !floor.canStart);

  function start() {
    onPlay(freshGame(colorFor(side), TIME_CONTROLS.find((t) => t.id === control) ?? null, version?.version ?? null));
  }

  return (
    <div className="ch-lobby">
      <ShowBoard black={side === "black"} />
      <form
        className="ch-new"
        onSubmit={(e) => {
          e.preventDefault();
          start();
        }}
      >
        <div className="ch-bot" key={bot?.id ?? "none"}>
          <GemIcon bot={bot?.id ?? "Original"} size={56} />
          <div>
            <strong className="ch-bot-name">{bot?.name ?? "JewelBot"}</strong>
            <p>{bot?.about ?? "Looking for the desktop…"}</p>
          </div>
        </div>

        {version ? (
          <dl className="ch-stats">
            <div>
              <dt>Estimated Elo</dt>
              <dd>{rating?.elo ?? "–"}</dd>
            </div>
            <div>
              <dt>Won</dt>
              <dd>{version.record.wins}</dd>
            </div>
            <div>
              <dt>Lost</dt>
              <dd>{version.record.losses}</dd>
            </div>
            <div>
              <dt>Drawn</dt>
              <dd>{version.record.draws}</dd>
            </div>
          </dl>
        ) : null}

        <div className="ch-list">
          <label className="ch-item">
            <span>Bot</span>
            <select
              value={bot?.id ?? ""}
              disabled={!bot}
              onChange={(e) => {
                setBotId(e.target.value);
                setPicked(null);
              }}
            >
              {bots.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <label className="ch-item">
            <span>Version</span>
            <select value={version?.version ?? ""} disabled={!version} onChange={(e) => setPicked(e.target.value)}>
              {bot?.versions.map((v, i) => (
                <option key={v.version} value={v.version}>
                  {shortVersion(v.version.split("+")[0])}
                  {i === 0 ? " (newest)" : ""}
                </option>
              ))}
            </select>
          </label>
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
          </label>
          <div className="ch-item" role="radiogroup" aria-label="Your side">
            <span aria-hidden="true">Your side</span>
            <div className="ch-seg">
              {SIDES.map(([value, label]) => (
                <label key={value} title={label}>
                  <input type="radio" name="side" value={value} checked={side === value} onChange={() => setSide(value)} aria-label={label} />
                  <i data-side={value} aria-hidden="true">
                    {value === "random" ? null : <b className="ch-piece" data-piece={value === "white" ? "wk" : "bk"} />}
                    {value === "random" ? "?" : null}
                  </i>
                </label>
              ))}
            </div>
          </div>
          <label className="ch-item ch-toggle">
            <span>
              Thinks on your turn <small>Coming soon</small>
            </span>
            <input type="checkbox" role="switch" disabled />
            <i aria-hidden="true" />
          </label>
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
        <Button variant="primary" type="submit" className="ch-big" disabled={busy || closed}>
          {closed ? "Boards are closed" : busy ? "Setting up the board…" : full && floor ? `Join the queue, ${waitText(floor.waitSeconds)}` : "Play"}
        </Button>
        {onCancel ? <Button onClick={onCancel}>Back to your game</Button> : null}

        <div className="ch-new-foot">
          <BoardStrip />
          <TextLink href="/chess/learn">Learn more</TextLink>
        </div>
      </form>
    </div>
  );
}
