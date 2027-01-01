"use client";

import { TextLink } from "../../components/ui";
import Floor from "../Floor";
import Lichess from "../Lichess";
import QueueNotice from "../QueueNotice";
import ThinkTool from "../ThinkTool";

/** Everything behind the play screen: an article, with the live desktop and the tools set into it. */
export default function Learn() {
  return (
    <article className="ch-article ch-learn">
      <QueueNotice />
      <p className="ch-lede">
        JewelBot is a chess engine I&rsquo;m writing from scratch in Julia, and it runs on an old desktop in my house. You can play it here or watch other people&rsquo;s games against it. I&rsquo;m still working on it, so check back to see whether it&rsquo;s gotten any better.
      </p>

      <h2>The desktop right now</h2>
      <p>
        Everything here runs on that one computer. It has room for a handful of games at once, with three copies of the engine shared between them. When a move comes in, whichever engine is free takes that board, thinks, sends its reply and then waits for the next one.
      </p>
      <Floor figure={1} />

      <h2>How long it thinks</h2>
      <p>
        You pick the time control and JewelBot has to work with it. Before each move it sets a budget based on what&rsquo;s left on its clock, so the time it spends changes during a game. It searches one half-move deeper at a time and stops once it doesn&rsquo;t expect the next depth to fit.
      </p>
      <ThinkTool figure={2} />

      <Lichess table={1} />

      <h2>How it works</h2>
      <p>
        I wrote a longer explanation of how it searches and scores positions, how it stores a board in 64-bit numbers, and where it still messes up. It has positions you can step through. <TextLink href="/chess/read">Read about how JewelBot works</TextLink>.
      </p>
    </article>
  );
}
