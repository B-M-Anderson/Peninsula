"use client";

import Link from "next/link";
import { useQueue } from "./queue";

/** On the other JewelBot pages: you're still in line. */
export default function QueueNotice() {
  const state = useQueue()?.state;
  if (!state || (state.state !== "queued" && state.state !== "ready")) return null;
  return (
    <p className="ch-full ch-queue-notice" role="status">
      {state.state === "ready" ? "Your board is ready. " : `You're number ${state.position} in line. `}
      <Link href="/chess/play">{state.state === "ready" ? "Start your game" : "Back to your place"}</Link>
    </p>
  );
}
