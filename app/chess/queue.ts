"use client";

import { useSyncExternalStore } from "react";
import { json, type ChessQueueResponse } from "../lib/api-types";
import { read, write, type Saved } from "./game";
import { nodePost } from "./node";

// Your place in line. The check-ins live here rather than in a page, so reading
// about JewelBot while you wait doesn't lose your place. The waiting game is
// also saved in this browser, so a refresh doesn't either.

const KEY = "chess-queue";
const EVERY_MS = 4000;
const ALERT = "Your board is ready";

export type Waiting = {
  /** The game that will start when a board comes free. */
  game: Saved;
  /** The desktop's latest word; null until it answers. */
  state: Extract<ChessQueueResponse, { ok: true }> | null;
  error: string | null;
};

let value: Waiting | null | undefined; // undefined: not read from storage yet
const listeners = new Set<() => void>();
let timer: number | undefined;
let plainTitle: string | null = null;

function loadStored(): Waiting | null {
  try {
    const game = JSON.parse(read(KEY) ?? "null") as Saved | null;
    return game && game.v === 2 && typeof game.id === "string" ? { game, state: null, error: null } : null;
  } catch {
    return null;
  }
}

function current(): Waiting | null {
  if (value === undefined) value = loadStored();
  return value;
}

/** Say so in the tab's title, for someone who has gone to look at something else. */
function title(ready: boolean) {
  if (ready && !document.title.startsWith(ALERT)) {
    plainTitle = document.title;
    document.title = `${ALERT} · JewelBot`;
  } else if (!ready && plainTitle !== null) {
    if (document.title.startsWith(ALERT)) document.title = plainTitle;
    plainTitle = null;
  }
}

function publish(next: Waiting | null) {
  value = next;
  title(next?.state?.state === "ready");
  listeners.forEach((l) => l());
  run();
}

async function ask(path: "/queue/join" | "/queue/poll") {
  const mine = current();
  if (!mine) return;
  let next: Waiting;
  try {
    const r = await nodePost(path, { game: mine.game.id, tc: mine.game.tc?.id ?? "none" }, { timeoutMs: 8000 });
    const data = await json<ChessQueueResponse>(r);
    next = data.ok ? { ...mine, state: data, error: null } : { ...mine, error: data.error };
  } catch {
    next = { ...mine, error: "Can't reach the desktop right now. Still trying." };
  }
  // Left or changed while this was out: the newer state wins.
  if (value === mine) publish(next);
}

/** Keep checking in while there's a place to keep. */
function run() {
  const waiting = Boolean(value) && value?.state?.state !== "out" && value?.state?.state !== "closed";
  if (waiting && timer === undefined) {
    // Until the desktop has answered once, keep asking to join.
    timer = window.setInterval(() => void ask(value?.state ? "/queue/poll" : "/queue/join"), EVERY_MS);
  } else if (!waiting && timer !== undefined) {
    window.clearInterval(timer);
    timer = undefined;
  }
}

/** Get in line (or change the time control of your place). */
export function joinQueue(game: Saved) {
  write(KEY, JSON.stringify(game));
  publish({ game, state: current()?.state?.state === "queued" ? current()!.state : null, error: null });
  void ask("/queue/join");
}

/** Forget the place; `tell` frees it on the desktop too. */
export function leaveQueue(tell = true) {
  const mine = current();
  if (!mine) return;
  write(KEY, "null");
  publish(null);
  if (tell) void nodePost("/queue/leave", { game: mine.game.id }, { keepalive: true }).catch(() => {});
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (current() && timer === undefined && !value?.state) {
    run();
    // A place remembered from before a refresh: ask where it stands, without taking a new one.
    void ask("/queue/poll");
  }
  const seen = () => {
    if (!document.hidden && value) void ask("/queue/poll");
  };
  document.addEventListener("visibilitychange", seen);
  return () => {
    listeners.delete(cb);
    document.removeEventListener("visibilitychange", seen);
  };
}

export function useQueue(): Waiting | null {
  return useSyncExternalStore(subscribe, current, () => null);
}
