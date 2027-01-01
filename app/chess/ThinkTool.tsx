"use client";

import { useState } from "react";
import { TIME_CONTROLS, clockText } from "./game";

// A figure you can work: JewelBot's own time rule, with the clock in your hands.

/** The most this site lets one move take. */
const SITE_CAP_MS = 5000;

/** What the gems plan around (time_budget in src/uci.jl): a twenty-eighth of the clock plus most of the increment, never over a quarter of what's left. */
const budget = (leftMs: number, incMs: number) => Math.max(Math.min(leftMs / 28 + incMs * 0.7, leftMs / 4), 20);

const seconds = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);

export default function ThinkTool({ figure }: { figure: number }) {
  const [id, setId] = useState("5+3");
  const [share, setShare] = useState(100);
  const control = TIME_CONTROLS.find((t) => t.id === id) ?? TIME_CONTROLS[0];
  const left = Math.max(1000, Math.round((control.baseMs * share) / 100));
  const wanted = budget(left, control.incMs);
  const used = Math.min(wanted, SITE_CAP_MS);
  // The bar's full width is what it would ask for with a full 15+10 clock.
  const scale = budget(15 * 60_000, 10_000);

  return (
    <figure className="ch-fig">
      <div className="ch-tool">
        <div className="ch-picks" role="group" aria-label="Time control">
          {TIME_CONTROLS.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === id} onClick={() => setId(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <label className="ch-slider">
          <span>
            Time left on JewelBot&rsquo;s clock: <b>{clockText(left)}</b>
          </span>
          <input type="range" min={0} max={100} value={share} onChange={(e) => setShare(Number(e.target.value))} aria-valuetext={clockText(left)} />
        </label>
        <div className="ch-budget" aria-hidden="true">
          <i className="ch-budget-wanted" style={{ width: `${Math.min(100, (wanted / scale) * 100)}%` }} />
          <i className="ch-budget-used" style={{ width: `${Math.min(100, (used / scale) * 100)}%` }} />
        </div>
        <p role="status">
          It plans on about <b>{seconds(wanted)}</b> for this move.
          {wanted > SITE_CAP_MS ? ` Here that’s cut to ${seconds(SITE_CAP_MS)}, so one game can’t hog the desktop.` : ""}
        </p>
      </div>
      <figcaption>
        <b>Figure {figure}.</b> The gems&rsquo; time rule: a twenty-eighth of the clock plus most of the increment, and never more than a quarter of what&rsquo;s left. They finish early when the move looks settled and take longer when it doesn&rsquo;t. Pick a time control and drag the clock down. The pale
        bar is the plan, the solid bar is what this site allows.
      </figcaption>
    </figure>
  );
}
