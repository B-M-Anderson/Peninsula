"use client";

import Link from "next/link";
import { Button } from "../components/ui";
import { waitText } from "./floor";
import { NO_CLOCK, TIME_CONTROLS, type Saved } from "./game";
import GemIcon from "./GemIcon";
import { joinQueue, leaveQueue, type Waiting } from "./queue";
import { gemOf, versionName } from "./version";

/** Your place in line, and the button that starts your game when it's your turn. */
export default function QueueRoom({ waiting, busy, onStart }: { waiting: Waiting; busy: boolean; onStart: (game: Saved) => void }) {
  const { game, state, error } = waiting;
  const kind = game.tc?.id ?? NO_CLOCK;

  function change(next: string) {
    const control = TIME_CONTROLS.find((t) => t.id === next) ?? null;
    const base = control?.baseMs ?? 0;
    joinQueue({ ...game, tc: control, clocks: { white: base, black: base } });
  }

  let body;
  if (!state) {
    body = <p className="ch-note">Getting in line…</p>;
  } else if (state.state === "ready") {
    body = (
      <>
        <strong className="ch-queue-big">Your board is ready</strong>
        <p className="ch-note">{state.offerSeconds !== undefined ? `It's held for you for ${state.offerSeconds} more seconds.` : "Start when you like."}</p>
        <Button variant="primary" className="ch-big" disabled={busy} onClick={() => onStart(game)}>
          {busy ? "Setting up the board…" : "Start the game"}
        </Button>
      </>
    );
  } else if (state.state === "queued") {
    body = (
      <>
        <strong className="ch-queue-big" key={state.position}>
          {state.position === 1 ? "You're next" : `You're number ${state.position} in line`}
        </strong>
        <p className="ch-queue-wait">
          Estimated wait: <b>{waitText(state.waitSeconds ?? 0)}</b>
        </p>
        <p className="ch-note">
          Keep a JewelBot page open to hold your place. When it&rsquo;s your turn, this tab&rsquo;s title changes and you have a minute to start. <Link href="/chess/read">Read how it works while you wait</Link>.
        </p>
      </>
    );
  } else if (state.state === "closed") {
    body = <strong className="ch-queue-big">{state.why === "lichess" ? "JewelBot has gone to play on Lichess" : "The boards are closed for a moment"}</strong>;
  } else {
    body = (
      <>
        <strong className="ch-queue-big">You&rsquo;ve lost your place</strong>
        <p className="ch-note">A turn that isn&rsquo;t started within a minute passes to the next person. So does a place whose page stops checking in.</p>
        <Button variant="primary" className="ch-big" onClick={() => joinQueue(game)}>
          Get back in line
        </Button>
      </>
    );
  }

  return (
    <section className="ch-queue" data-ready={state?.state === "ready"} aria-label="Your place in line">
      <GemIcon bot={gemOf(game.version) ?? "Original"} size={132} />
      <div className="ch-queue-state" role="status">
        {body}
      </div>
      {error ? (
        <p className="ch-full" role="alert">
          {error}
        </p>
      ) : null}
      <div className="ch-queue-foot">
        <label>
          <span>
            {versionName(game.version)}, you play {game.player}
          </span>
          <select value={kind} onChange={(e) => change(e.target.value)} aria-label="Time control">
            {TIME_CONTROLS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label} {t.kind.toLowerCase()}
              </option>
            ))}
            <option value={NO_CLOCK}>no clock</option>
          </select>
        </label>
        <Button onClick={() => leaveQueue()}>Leave the line</Button>
      </div>
    </section>
  );
}
