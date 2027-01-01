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
        JewelBot is a family of chess engines built from scratch in Julia, and they all run on an old desktop in my house. Each one is named after a gem and judges a position in its own way. I&rsquo;m still working on them, so check back to see whether they&rsquo;ve gotten any better.
      </p>

      <h2>The gems</h2>
      <p>
        <b>Emerald</b> searches the most positions and judges each with a small neural network. <b>Ruby</b> looks at every pair of pieces at once, using a table squeezed down until it fits in the processor&rsquo;s cache. <b>Sapphire</b> searches far fewer and leans on a small transformer, the kind of network chatbots use, to tell it which moves are worth a look. The <b>Original</b> only counts pieces, and it&rsquo;s the one to play if you&rsquo;d like to win.
      </p>
      <p>
        <b>Diamond</b> is the title for whichever gem is strongest with the whole desktop to itself. It only plays on <TextLink href="https://lichess.org/@/JewelBot">Lichess</TextLink>.
      </p>
      <p>
        I wrote a longer explanation of how they search, what makes each one different and how strong they are, with positions you can step through. <TextLink href="/chess/read">Read how JewelBot works</TextLink>.
      </p>

      <h2>The desktop right now</h2>
      <p>
        Everything here runs on that one computer. It has room for a handful of games at once, with three copies of the engine shared between them. When a move comes in, whichever engine is free takes that board, thinks, sends its reply and then waits for the next one.
      </p>
      <Floor figure={1} />

      <h2>How long it thinks</h2>
      <p>
        You pick the time control and the gem has to work with it. Before each move it makes a plan based on what&rsquo;s left on its clock, so the time it spends changes during a game. The original uses a simpler rule of its own.
      </p>
      <ThinkTool figure={2} />

      <Lichess table={1} />
    </article>
  );
}
