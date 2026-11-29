"use client";

import { useState } from "react";
import { Button } from "../../components/ui";
import { NO_CLOCK, TIME_CONTROLS, freshGame, type Color, type Saved } from "../game";
import { Tally } from "../Record";
import type { ChessVersion } from "../../lib/api-types";
import { versionName } from "../version";

type Side = Color | "random";
const SIDES: Array<[Side, string]> = [["white", "White"], ["black", "Black"], ["random", "Random"]];

/** Choose a time control and a colour, then Play. */
type Props = { last: Saved | null; onPlay: (game: Saved) => void; onCancel?: () => void; busy?: boolean; notice?: string | null; versions?: ChessVersion[] };

export default function Setup({ last, onPlay, onCancel, busy, notice, versions }: Props) {
  // null follows the current version; picking an older one holds on to it.
  const [picked, setPicked] = useState<string | null>(null);
  const opponent = versions?.find((v) => (picked ? v.version === picked : v.current));
  const [control, setControl] = useState(last ? (last.tc?.id ?? NO_CLOCK) : "5+3");
  const [side, setSide] = useState<Side>("random");

  function start() {
    const color: Color = side === "random" ? (Math.random() < 0.5 ? "white" : "black") : side;
    onPlay(freshGame(color, TIME_CONTROLS.find((t) => t.id === control) ?? null, opponent?.version ?? null));
  }

  return (
    <form
      className="ch-setup"
      onSubmit={(e) => {
        e.preventDefault();
        start();
      }}
    >
      {versions?.length ? (
        <fieldset>
          <legend>Opponent</legend>
          <div className="ch-options ch-options-version">
            {versions.map((v) => (
              <label key={v.version}>
                <input type="radio" name="version" value={v.version} checked={opponent?.version === v.version} onChange={() => setPicked(v.current ? null : v.version)} />
                <span>
                  <span>
                    <strong>{versionName(v.version)}</strong>
                    <small>{v.current ? "Current version" : `Earlier version${v.committedAt ? `, ${v.committedAt.slice(0, 10)}` : ""}`}</small>
                  </span>
                  <Tally record={v.record} label={`${versionName(v.version)}'s record`} />
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <fieldset>
        <legend>Time control</legend>
        <p className="ch-note">Minutes each, plus seconds added after every move. JewelBot plans its thinking around this clock.</p>
        <div className="ch-options ch-options-time">
          {TIME_CONTROLS.map((t) => (
            <label key={t.id}>
              <input type="radio" name="time" value={t.id} checked={control === t.id} onChange={() => setControl(t.id)} />
              <span>
                <strong>{t.label}</strong>
                <small>{t.kind}</small>
              </span>
            </label>
          ))}
          <label className="ch-wide">
            <input type="radio" name="time" value={NO_CLOCK} checked={control === NO_CLOCK} onChange={() => setControl(NO_CLOCK)} />
            <span>
              <strong>No clock</strong>
              <small>JewelBot gets a fixed 1 second. Take-backs allowed.</small>
            </span>
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Play as</legend>
        <div className="ch-options">
          {SIDES.map(([value, label]) => (
            <label key={value}>
              <input type="radio" name="side" value={value} checked={side === value} onChange={() => setSide(value)} />
              <span>
                <strong>{label}</strong>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="ch-start">
        {notice ? (
          <p className="ch-full" role="alert">
            {notice}
          </p>
        ) : null}
        <Button variant="primary" type="submit" className="ch-big" disabled={busy}>
          {busy ? "Setting up the board…" : "Play"}
        </Button>
        {onCancel ? <Button onClick={onCancel}>Back to your game</Button> : null}
      </div>
    </form>
  );
}
