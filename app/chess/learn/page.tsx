import type { Metadata } from "next";
import PageFrame from "../../components/PageFrame";
import { Button, TextLink } from "../../components/ui";
import { openGraphFor } from "../../lib/og";
import Title from "../Title";
import Learn from "./Learn";
import "../chess.css";

const description = "What JewelBot is, what it runs on, how each version has done, and how it decides how long to think.";

export const metadata: Metadata = {
  title: "About JewelBot",
  description,
  alternates: { canonical: "/chess/learn" },
  openGraph: openGraphFor("/chess/learn", description),
};

export default function LearnPage() {
  return (
    <PageFrame title={<Title>About JewelBot</Title>} kicker={<TextLink href="/chess">&larr; Play</TextLink>} maxWidth={680} minHeight="60vh">
      <Learn />
      <p>
        <Button variant="primary" href="/chess" className="ch-big">
          Play
        </Button>
      </p>
    </PageFrame>
  );
}
