import type { Metadata } from "next";
import PageFrame from "../components/PageFrame";
import { TextLink } from "../components/ui";
import ChessClient from "./ChessClient";
import { openGraphFor } from "../lib/og";

const description = "Play JewelBot, the chess engine I'm writing in Julia. It runs on an old desktop in my house and updates itself when I push a new version.";

export const metadata: Metadata = {
  title: "Play JewelBot",
  description,
  alternates: { canonical: "/chess" },
  openGraph: openGraphFor("/chess", description),
};

const STEPS = [
  ["Looks ahead", "It tries each legal move, then the replies, one half-move deeper each round until its time budget runs short."],
  ["Skips dead ends", "Alpha-beta pruning drops lines that can't change the answer. Likely good captures are tried first so more gets dropped."],
  ["Finishes trades", "At the end of a line it keeps following captures, so it's less likely to stop halfway through an exchange."],
  ["Counts material", "Then it scores the position: pawn 1, knight 3, bishop 3, rook 5, queen 9."],
];

const WEAKNESSES = [
  ["No sense of place", "A knight in the corner counts the same as one in the center. In quiet positions it may shuffle a piece back and forth."],
  ["No plan", "It doesn't know about king safety, pawn structure or developing pieces. It only finds what its search can reach."],
  ["Short memory for draws", "Its search doesn't account for repeating a position or the fifty-move rule, so it can wander into a draw."],
];

export default function ChessPage() {
  const title = (
    <span className="ch-title">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="thumb-light" src="/thumbnails/jewel.png" alt="" width={64} height={64} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="thumb-dark" src="/thumbnails/jewel-dark.png" alt="" width={64} height={64} />
      Play JewelBot
    </span>
  );

  return (
    <PageFrame title={title} subtitle="A chess engine I'm writing in Julia, running on a desktop in my house" maxWidth={980} minHeight="60vh">
      <ChessClient />

      <div className="ch-about">
        <p className="ch-prose">
          Drag a piece, or click it and then click where it goes. While JewelBot thinks you can premove, even several in a row. A premove is only played if it&rsquo;s still legal when your turn comes; right-click, press Esc or
          click an empty square to cancel. Premoved pawns promote to a queen.
        </p>

        <section aria-labelledby="ch-how">
          <h2 id="ch-how">How it picks a move</h2>
          <ol className="ch-cards">
            {STEPS.map(([name, text]) => (
              <li key={name}>
                <strong>{name}</strong>
                {text}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="ch-weak">
          <h2 id="ch-weak">How to beat it</h2>
          <ul className="ch-cards">
            {WEAKNESSES.map(([name, text]) => (
              <li key={name}>
                <strong>{name}</strong>
                {text}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="ch-next">
          <h2 id="ch-next">What&rsquo;s next</h2>
          <p className="ch-prose">
            I&rsquo;m training it to value where pieces stand, using piece-square tables learned from example positions. Those aren&rsquo;t connected to the playing engine yet. When a new version passes its tests, the desktop
            switches to it, so the opponent here changes as I work on it.
          </p>
          <p className="ch-prose" style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-7)", marginTop: "var(--space-6)" }}>
            <TextLink href="/projects/jewelbot" arrow>About the project</TextLink>
            <TextLink href="https://github.com/B-M-Anderson/Jewel/tree/pst-eval">Source code</TextLink>
            <TextLink href="https://lichess.org/@/JewelBot">JewelBot on Lichess</TextLink>
          </p>
        </section>
        <p className="ch-credit">Chess pieces by Colin M.L. Burnett (Cburnett), BSD license.</p>
      </div>
    </PageFrame>
  );
}
