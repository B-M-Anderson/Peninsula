"use client";

import { useState, useSyncExternalStore } from "react";
import { json, type ChessMoveResponse, type ChessStatusResponse } from "../../lib/api-types";
import ChessClient from "../ChessClient";
import { Button } from "../../components/ui";
import Floor from "../Floor";
import QueueRoom from "../QueueRoom";
import { useFloor } from "../floor";
import { SOUND_KEY, isOver, loadSaved, read, type Saved } from "../game";
import { nodePost } from "../node";
import { joinQueue, leaveQueue, useQueue } from "../queue";
import { useChessStatus } from "../status";
import { WATCH_LABEL, WATCH_URL, awayText, onLichess } from "../watch";
import Setup from "./Setup";

const noop = () => () => {};

/** Setup, the queue, or the board. The saved game only exists in the browser, so nothing is chosen until it has loaded. */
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

  const waiting = useQueue();
  const floor = useFloor();

  // A new game takes one of the desktop's boards first; if they're all taken, it gets in line.
  async function play(game: Saved) {
    if (starting) return;
    setStarting(true);
    setNotice(null);
    // A game you never made a move in gives its board back first.
    const old = loadSaved();
    if (old && old.id !== game.id && !isOver(old) && !old.pending && old.game.moves.length < (old.player === "white" ? 1 : 2)) {
      await nodePost("/move", { moves: old.game.moves, reply: false, game: old.id, end: "resign" }, { timeoutMs: 5000 }).catch(() => {});
    }
    let refused: Extract<ChessMoveResponse, { ok: false }> | null = null;
    try {
      const r = await nodePost("/move", { moves: [], reply: false, game: game.id, tc: game.tc?.id ?? "none", version: game.version ?? undefined }, { timeoutMs: 10_000 });
      const data = await json<ChessMoveResponse>(r);
      if (!data.ok) refused = data;
    } catch {
      // Unreachable isn't "full": open the board, which says what's wrong.
    }
    setStarting(false);
    if (refused) {
      if (refused.full) joinQueue(game);
      else {
        setNotice(refused.error);
        setChoosing(true);
      }
      return;
    }
    leaveQueue(false); // the desktop took the place when it gave out the board
    // The new board saves itself once the old one has closed.
    setSaved(game);
    setChoosing(false);
    setRound((n) => n + 1);
  }

  if (waiting) {
    return (
      <>
        <QueueRoom waiting={waiting} busy={starting} onStart={(game) => void play(game)} />
        {notice ? (
          <p className="ch-full" role="alert">
            {notice}
          </p>
        ) : null}
        <Floor />
      </>
    );
  }

  if (!saved || choosing) {
    return (
      <>
        {floor && onLichess(floor) ? (
          <div className="ch-act" data-live="true">
            <strong role="status">{awayText(floor)}</strong>
            <Button variant="primary" href={WATCH_URL} className="ch-big">
              {WATCH_LABEL}
            </Button>
          </div>
        ) : null}
        <Setup
          last={saved}
          onPlay={(game) => void play(game)}
          busy={starting}
          floor={floor}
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
        <Floor />
      </>
    );
  }
  return <ChessClient key={round} saved={saved} status={status} soundOn={read(SOUND_KEY) === "1"} onNewGame={() => setChoosing(true)} onRematch={(game) => void play(game)} />;
}
