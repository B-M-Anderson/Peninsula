"use client";

// Steps through a short line. The server has already worked out every position.

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { sqIndex } from "../board";
import type { Frame } from "./position";
import Diagram, { describe } from "./Diagram";

const moveName = (m: NonNullable<Frame["move"]>) => `${m.number}${m.color === "w" ? "." : "..."} ${m.san}`;

type Props = { frames: Frame[]; notes: ReactNode[]; flipped: boolean; open: number; label: string };

export default function Stepper({ frames, notes, flipped, open, label }: Props) {
  const [at, setAt] = useState(open);
  const end = frames.length - 1;
  const go = (n: number) => setAt(Math.max(0, Math.min(end, n)));
  const frame = frames[at];
  const said = frame.move ? `After ${moveName(frame.move)}` : "Starting position";

  function keys(e: KeyboardEvent) {
    const next = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: end }[e.key];
    if (next === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    go(next);
  }

  return (
    <div className="ar-stepper" role="group" aria-label={label} onKeyDown={keys}>
      <div className="ar-stage" role="group" tabIndex={0} aria-label="Board. Left and right arrow keys step through the moves.">
        <Diagram
          squares={frame.squares}
          flipped={flipped}
          alt={`${said}. ${describe(frame.squares)}`}
          last={frame.move ? [sqIndex(frame.move.uci.slice(0, 2)), sqIndex(frame.move.uci.slice(2, 4))] : []}
        />
      </div>
      {/* aria-disabled rather than disabled, so reaching an end doesn't drop keyboard focus. */}
      <div className="ar-controls">
        <button type="button" onClick={() => go(0)} aria-disabled={at === 0} aria-label="First position">
          &#x00AB;
        </button>
        <button type="button" onClick={() => go(at - 1)} aria-disabled={at === 0}>
          Previous
        </button>
        <button type="button" onClick={() => go(at + 1)} aria-disabled={at === end}>
          Next
        </button>
        <button type="button" onClick={() => go(end)} aria-disabled={at === end} aria-label="Last position">
          &#x00BB;
        </button>
      </div>
      <ol className="ar-line">
        {frames.map((f, i) =>
          f.move ? (
            <li key={i}>
              {f.move.color === "w" || i === 1 ? (
                <span aria-hidden="true">
                  {f.move.number}
                  {f.move.color === "w" ? "." : "…"}
                </span>
              ) : null}
              <button type="button" onClick={() => go(i)} aria-current={at === i ? "step" : undefined} aria-label={moveName(f.move)}>
                {f.move.san}
              </button>
            </li>
          ) : null,
        )}
      </ol>
      {/* Every note shares one cell, so the page doesn't jump as they change. */}
      <div className="ar-notes">
        {notes.map((note, i) => (
          <p key={i} data-on={i === at} aria-hidden={i !== at}>
            {note}
          </p>
        ))}
      </div>
      <p className="ar-sr" aria-live="polite">
        {said}. {frame.note}
      </p>
    </div>
  );
}
