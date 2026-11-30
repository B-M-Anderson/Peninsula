"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useChessStatus } from "./status";
import { isOver, loadSaved } from "./game";
import { jewelName } from "./version";
import Floor from "./Floor";
import Lichess from "./Lichess";
import QueueNotice from "./QueueNotice";
import { useFloor, waitText } from "./floor";

const noop = () => () => {};

/** The two ways in. */
export default function Landing() {
  const status = useChessStatus();
  const floor = useFloor();
  const full = Boolean(floor && !floor.closed && !floor.canStart);
  const unfinished = useSyncExternalStore(
    noop,
    () => {
      const s = loadSaved();
      return Boolean(s && !isOver(s) && s.game.moves.length > 0);
    },
    () => false,
  );

  return (
    <>
    <QueueNotice />
    <div className="ch-doors">
      <Link href="/chess/play" className="ch-door">
        <strong>Play against {jewelName(status)}</strong>
        <span>{unfinished ? "You have a game in progress. Pick up where you left off." : "Pick a time control and a color."}</span>
        {status && !status.online ? <span>The desktop that runs it is off right now.</span> : null}
        {floor?.closed === "lichess" ? <span>It&rsquo;s away playing on Lichess, so new games here have to wait.</span> : null}
        {full && floor && !unfinished ? <span>Every board is taken. The wait is {waitText(floor.waitSeconds)}.</span> : null}
        <em className="ch-cta md-btn md-btn-primary ch-big" aria-hidden="true">
          {unfinished ? "Resume" : floor?.closed ? "Closed for now" : full ? "Join the queue" : "Play"}
        </em>
      </Link>
      <p className="ch-or">or</p>
      <Link href="/chess/read" className="ch-door">
        <strong>Read about how JewelBot works</strong>
        <span>How it searches, what it counts, how it spends its time and where it goes wrong.</span>
        <em className="ch-cta md-btn md-btn-secondary ch-big" aria-hidden="true">
          Read
        </em>
      </Link>
    </div>
    <Floor />
    <Lichess />
    </>
  );
}
