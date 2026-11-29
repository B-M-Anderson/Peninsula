"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useChessStatus } from "./status";
import { isOver, loadSaved } from "./game";
import { jewelName } from "./version";
import Versions from "./Versions";


const noop = () => () => {};

/** The two ways in. */
export default function Landing() {
  const status = useChessStatus();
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
    <div className="ch-doors">
      <Link href="/chess/play" className="ch-door">
        <strong>Play against {jewelName(status)}</strong>
        <span>{unfinished ? "You have a game in progress. Pick up where you left off." : "Pick a time control and a color."}</span>
        {status && !status.online ? <span>The desktop that runs it is off right now.</span> : null}
        <em className="ch-cta md-btn md-btn-primary ch-big" aria-hidden="true">
          {unfinished ? "Resume" : "Play"}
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
    <Versions />
    </>
  );
}
