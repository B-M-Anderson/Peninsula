import type { Metadata } from "next";
import PageFrame from "../components/PageFrame";
import { openGraphFor } from "../lib/og";
import PlayClient from "./play/PlayClient";
import "./chess.css";

const description = "Play JewelBot, my family of chess engines written in Julia. Pick a gem, a clock and a side. They run on an old desktop in my house.";

export const metadata: Metadata = {
  title: "JewelBot",
  description,
  alternates: { canonical: "/chess" },
  openGraph: openGraphFor("/chess", description),
};

export default function ChessPage() {
  return (
    <PageFrame title="JewelBot" maxWidth={1120} minHeight="60vh">
      <div className="ch-play">
        <PlayClient />
      </div>
    </PageFrame>
  );
}
