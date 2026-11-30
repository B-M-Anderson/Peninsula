import type { Metadata } from "next";
import PageFrame from "../../components/PageFrame";
import { Button, TextLink } from "../../components/ui";
import { openGraphFor } from "../../lib/og";
import QueueNotice from "../QueueNotice";
import Readme from "../Readme";
import Title from "../Title";
import { engineSource, readmeUrl, siteSection, sourceUrl } from "../readme";
import "../chess.css";
import "../article.css";

const description = "How JewelBot, a chess engine written in Julia, searches, scores positions and spends its time.";

export const metadata: Metadata = {
  title: "How JewelBot works",
  description,
  alternates: { canonical: "/chess/read" },
  openGraph: openGraphFor("/chess/read", description),
};

export const revalidate = 3600; // look for a new README about once an hour

export default async function ReadPage() {
  const source = await engineSource();
  const readme = await siteSection(source);
  const play = (
    <Button variant="primary" href="/chess/play" className="ch-big">
      Play against JewelBot
    </Button>
  );
  return (
    <PageFrame title={<Title>How JewelBot works</Title>} kicker={<TextLink href="/chess">&larr; JewelBot</TextLink>} maxWidth={680} minHeight="60vh">
      <div className="ar-page">
        <QueueNotice />
        <p>{play}</p>
        {readme ? (
          <Readme markdown={readme} />
        ) : (
          <p>
            How JewelBot works is written up in its <TextLink href={readmeUrl(source)}>README on GitHub</TextLink>.
          </p>
        )}
        <section className="ar-end" aria-label="Links">
          {play}
          <p>
            <TextLink href="/projects/jewelbot">About the project</TextLink>
            <TextLink href={sourceUrl(source)}>Source code</TextLink>
            <TextLink href="https://lichess.org/@/JewelBot">JewelBot on Lichess</TextLink>
          </p>
        </section>
      </div>
    </PageFrame>
  );
}
