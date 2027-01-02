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
        JewelBot is a chess engine I&rsquo;m writing from scratch in Julia, and it runs on an old desktop in my house. You can play it here or watch other people&rsquo;s games against it. The first version only counted pieces. This one looks much further ahead and has learned to judge a position, and it&rsquo;s a lot harder to beat.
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
        Everything here runs on that one computer, which has four cores and room for three games. In two of them JewelBot also thinks during your turn. It guesses your reply and starts on its answer, so if the guess was right it already has a head start. The third game only gets its own turns, because there aren&rsquo;t enough cores for all three to think the whole time.
      </p>
      <p>
        During the day one of the boards can go to a game on Lichess, if nobody here needs it.
      </p>
      <Floor figure={1} />

      <h2>How long it thinks</h2>
      <p>
        You pick the time control and JewelBot has to work with it. Before each move it gets a budget based on what&rsquo;s left on its clock, so the time it spends changes during a game. It looks one half-move deeper at a time until the budget runs out. Moves from its opening book take no time at all.
      </p>
      <ThinkTool figure={2} />

      <Lichess table={1} />

      <h2>How it works</h2>
      <p>
        I wrote a longer explanation of how it searches, how it learned to judge a position, how it stores a board in 64-bit numbers, and how you might beat it. It has positions you can step through. <TextLink href="/chess/read">Read about how JewelBot works</TextLink>.
      </p>
    </article>
  );
}
