import type { Metadata } from "next";
import PageFrame from "../components/PageFrame";
import { openGraphFor } from "../lib/og";
import Title from "./Title";
import PlayClient from "./play/PlayClient";
import "./chess.css";

const description = "Play JewelBot, the chess engine I'm writing in Julia. Pick a bot, a clock and a side. It runs on an old desktop in my house.";

export const metadata: Metadata = {
  title: "JewelBot",
  description,
  alternates: { canonical: "/chess" },
  openGraph: openGraphFor("/chess", description),
};

export default function ChessPage() {
  return (
    <PageFrame title={<Title compact>JewelBot</Title>} maxWidth={980} minHeight="60vh">
      <div className="ch-play">
        <PlayClient />
      </div>
    </PageFrame>
  );
}
