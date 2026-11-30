import type { Metadata } from "next";
import Image from "next/image";
import PageFrame from "../components/PageFrame";
import { TextLink } from "../components/ui";
import { openGraphFor } from "../lib/og";

const description = "askB.AI is retired. It was a small language model on an old desktop in my house that answered questions about my work.";

export const metadata: Metadata = {
  title: "askB.AI (retired)",
  description,
  alternates: { canonical: "/ask" },
  openGraph: openGraphFor("/ask", description),
  robots: { index: false },
};

export default function AskPage() {
  return (
    <PageFrame title="askB.AI" subtitle="Retired in November 2026" maxWidth={760} minHeight="60vh">
      <div className="md-prose" style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)", maxWidth: "var(--measure)", color: "var(--text-body)", lineHeight: "var(--leading-relaxed)" }}>
        <p style={{ margin: 0 }}>
          This page used to answer questions about me, using a small language model on an old desktop in my house. I&rsquo;ve stopped running it, and that desktop now runs <TextLink href="/chess">JewelBot</TextLink>, my chess engine. If
          you have a question for me, <TextLink href="/contact">get in touch</TextLink>.
        </p>
        <p style={{ margin: 0 }}>
          <TextLink href="/projects/local-llm-site-concierge" arrow>
            How it worked, and what it got wrong
          </TextLink>
        </p>
        <figure style={{ margin: 0 }}>
          <Image src="/Previews/AskBAI.png" alt="askB.AI while it was running: the question “How does askB.AI work?” and its answer" width={1584} height={1562} sizes="(max-width: 760px) 100vw, 700px" style={{ width: "100%", height: "auto", display: "block", border: "1px solid var(--border-subtle)" }} />
          <figcaption style={{ marginTop: "var(--space-3)", fontSize: "var(--text-sm)", color: "var(--text-muted)" }}>One of its last answers. Mostly right, though questions did pass through outside servers.</figcaption>
        </figure>
      </div>
    </PageFrame>
  );
}
