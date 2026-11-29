"use client";

import { useState, useSyncExternalStore } from "react";
import type { ChessStatusResponse } from "../../lib/api-types";
import ChessClient from "../ChessClient";
import { SOUND_KEY, loadSaved, read, type Saved } from "../game";
import Setup from "./Setup";
import { useChessStatus } from "../status";

const noop = () => () => {};

/** Setup or board. The saved game only exists in the browser, so nothing is chosen until it has loaded. */
export default function PlayClient() {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const status = useChessStatus();

  if (!hydrated) return <p className="ch-note">Loading the board…</p>;
  return <Loaded status={status} />;
}

function Loaded({ status }: { status: ChessStatusResponse | null }) {
  const [saved, setSaved] = useState<Saved | null>(loadSaved);
  const [choosing, setChoosing] = useState(false);
  const [round, setRound] = useState(0);

  const [starting, setStarting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // A new game takes one of the desktop's boards first; if they're all in use it doesn't start.
  async function play(game: Saved) {
    if (starting) return;
    setStarting(true);
    setNotice(null);
    let full = false;
    try {
      const r = await fetch("/api/chess/move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moves: [], reply: false, game: game.id, version: game.version ?? undefined }),
      });
      full = r.status === 429;
    } catch {
      // Unreachable isn't "full": open the board, which says what's wrong.
    }
    setStarting(false);
    if (full) {
      setNotice("Every board is in use right now. Try again in a few minutes.");
      setChoosing(true);
      return;
    }
    // The new board saves itself once the old one has closed.
    setSaved(game);
    setChoosing(false);
    setRound((n) => n + 1);
  }

  if (!saved || choosing) {
    return (
      <Setup
        last={saved}
        onPlay={(game) => void play(game)}
        busy={starting}
        versions={status?.versions}
        notice={notice}
        onCancel={
          saved
            ? () => {
                setSaved(loadSaved());
                setChoosing(false);
              }
            : undefined
        }
      />
    );
  }
  return <ChessClient key={round} saved={saved} status={status} soundOn={read(SOUND_KEY) === "1"} onNewGame={() => setChoosing(true)} onRematch={(game) => void play(game)} />;
}
