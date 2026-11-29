import type { Metadata } from "next";
import PageFrame from "../components/PageFrame";
import { openGraphFor } from "../lib/og";
import Landing from "./Landing";
import Title from "./Title";
import "./chess.css";

const description = "JewelBot, the chess engine I'm writing in Julia. Play it, or read how it works. It runs on an old desktop in my house.";

export const metadata: Metadata = {
  title: "JewelBot",
  description,
  alternates: { canonical: "/chess" },
  openGraph: openGraphFor("/chess", description),
};

export default function ChessPage() {
  return (
    <PageFrame title={<Title>JewelBot</Title>} subtitle="A chess engine I'm writing in Julia, running on a desktop in my house" maxWidth={980} minHeight="60vh">
      <Landing />
    </PageFrame>
  );
}
