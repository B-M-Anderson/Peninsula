"use client";

import { useSyncExternalStore } from "react";
import { Button, TextLink } from "../components/ui";
import Floor from "./Floor";
import Lichess from "./Lichess";
import QueueNotice from "./QueueNotice";
import ThinkTool from "./ThinkTool";
import { useFloor, waitText } from "./floor";
import { isOver, loadSaved } from "./game";
import { useChessStatus } from "./status";
import { WATCH_LABEL, WATCH_URL, awayText, onLichess } from "./watch";
import { jewelName } from "./version";

const noop = () => () => {};

/** The front of the tab: an article, with the live desktop and the tools set into it. */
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

  let now = "";
  if (unfinished) now = "You have a game in progress.";
  else if (status && !status.online) now = "The desktop that runs it is off right now.";
  else if (floor?.closed) now = "The boards open again in a few minutes.";
  else if (full && floor) now = `Every board is taken. The wait is ${waitText(floor.waitSeconds)}.`;
  else if (floor) now = "A board is free.";

  return (
    <article className="ch-article">
      <QueueNotice />
      <p className="ch-lede">
        JewelBot is a chess engine I&rsquo;m writing from scratch in Julia. It runs on an old desktop in my house, and you can play it from here, watch the games other people are playing against it, and follow how it
        does as I improve it.
      </p>

      <div className="ch-act" data-live={onLichess(floor)}>
        {/* while it's away, watching is the thing to do, so it takes Play's place */}
        {floor && onLichess(floor) ? <strong role="status">{awayText(floor)}</strong> : null}
        <div>
          {onLichess(floor) ? (
            <Button variant="primary" href={WATCH_URL} className="ch-big">
              {WATCH_LABEL}
            </Button>
          ) : (
            <Button variant={floor?.closed && !unfinished ? "secondary" : "primary"} href="/chess/play" className="ch-big">
              {unfinished ? "Resume your game" : full ? "Join the queue" : "Play"}
            </Button>
          )}
          <Button href="/chess/read" className="ch-big">
            Read how it works
          </Button>
        </div>
        {/* holds its line before the desktop answers, so nothing below jumps */}
        <p>
          {status?.build?.version ? `${jewelName(status)}. ` : ""}
          {onLichess(floor) ? (unfinished ? "Your game here is saved in this browser." : "") : now}
        </p>
      </div>

      <h2>The desktop right now</h2>
      <p>
        There&rsquo;s one computer behind all of this. It has room for a handful of games at once and three copies of the engine to share between them. When a move comes in, a free engine goes to that board, thinks, answers,
        and waits for the next one.
      </p>
      <Floor figure={1} />

      <h2>How long it thinks</h2>
      <p>
        You choose the time control, and JewelBot has to live with it. It doesn&rsquo;t spend the same time on every move: it works out a budget from what&rsquo;s left on its clock, searches one half-move deeper at a time,
        and stops when it doesn&rsquo;t expect the next depth to fit.
      </p>
      <ThinkTool figure={2} />

      <Lichess table={1} />

      <h2>How it works</h2>
      <p>
        The longer explanation covers how it searches, how it scores a position, how it stores a board in 64-bit numbers and where it still goes wrong, with positions you can step through. <TextLink href="/chess/read">Read about how JewelBot works</TextLink>.
      </p>
    </article>
  );
}
