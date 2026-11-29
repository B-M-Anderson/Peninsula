import type { Metadata } from "next";
import PageFrame from "../components/PageFrame";
import { TextLink } from "../components/ui";
import ChessClient from "./ChessClient";
import Readme from "./Readme";
import { README_URL, SOURCE_URL, siteSection } from "./readme";
import { openGraphFor } from "../lib/og";

const description = "Play JewelBot, the chess engine I'm writing in Julia. It runs on an old desktop in my house and updates itself when I push a new version.";

export const metadata: Metadata = {
  title: "Play JewelBot",
  description,
  alternates: { canonical: "/chess" },
  openGraph: openGraphFor("/chess", description),
};

export const revalidate = 3600; // look for a new README about once an hour

export default async function ChessPage() {
  const readme = await siteSection();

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
          click an empty square to cancel. Premoved pawns promote to a queen. With no premove waiting, right-click a square to highlight it or right-drag to draw an arrow (Shift, Ctrl or Alt change the color); a left click
          clears them.
        </p>

        {readme ? <Readme markdown={readme} /> : <p className="ch-prose">How JewelBot works is written up in its <TextLink href={README_URL}>README on GitHub</TextLink>.</p>}

        <section aria-label="Links">
          <p className="ch-prose" style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-7)", marginTop: "var(--space-6)" }}>
            <TextLink href="/projects/jewelbot" arrow>About the project</TextLink>
            <TextLink href={SOURCE_URL}>Source code</TextLink>
            <TextLink href="https://lichess.org/@/JewelBot">JewelBot on Lichess</TextLink>
          </p>
        </section>
        <p className="ch-credit">Chess pieces by Colin M.L. Burnett (Cburnett), BSD license.</p>
      </div>
    </PageFrame>
  );
}
