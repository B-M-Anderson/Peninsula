import type { Metadata } from "next";
import PageFrame from "../../components/PageFrame";
import { TextLink } from "../../components/ui";
import { openGraphFor } from "../../lib/og";
import Title from "../Title";
import PlayClient from "./PlayClient";
import "../chess.css";

const description = "Play JewelBot with a clock. It plans its thinking around the time control and shows you how it spent it.";

export const metadata: Metadata = {
  title: "Play JewelBot",
  description,
  alternates: { canonical: "/chess/play" },
  openGraph: openGraphFor("/chess/play", description),
};

export default function PlayPage() {
  return (
    <PageFrame title={<Title>Play JewelBot</Title>} kicker={<TextLink href="/chess">&larr; JewelBot</TextLink>} maxWidth={980} minHeight="60vh">
      <PlayClient />
      <div className="ch-about">
        <details className="ch-help">
          <summary>Board controls</summary>
          <p className="ch-prose">
            Drag a piece, or click it and then click where it goes. While JewelBot thinks you can premove, even several in a row. A premove is only played if it&rsquo;s still legal when your turn comes; right-click, press Esc or
            click an empty square to cancel. Premoved pawns promote to a queen. With no premove waiting, right-click a square to highlight it or right-drag to draw an arrow (Shift, Ctrl or Alt change the color); a left click
            clears them. Your game is saved in this browser, and your clock pauses while you&rsquo;re away from this page.
          </p>
        </details>
        <p className="ch-credit">Chess pieces by Colin M.L. Burnett (Cburnett), BSD license.</p>
      </div>
    </PageFrame>
  );
}
