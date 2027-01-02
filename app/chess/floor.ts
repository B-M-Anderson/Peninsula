"use client";

import { useSyncExternalStore } from "react";
import { json, type ChessFloorResponse } from "../lib/api-types";
import { nodeGet, usingRelay } from "./node";

// The live picture of the desktop's boards, engines and queue. One poll is
// shared by everything on screen, and it stops when nothing is showing it or
// the tab is hidden.

const EVERY_MS = 1500;
/** Through the relay every look costs the site's host a request, so look less often. */
const RELAY_EVERY_MS = 5000;
let askedAt = 0;

/** undefined until the first answer; null if the desktop can't be reached. */
let value: ChessFloorResponse | null | undefined;
const listeners = new Set<() => void>();
let timer: number | undefined;
let asking = false;
let misses = 0;

async function poll() {
  if (asking || document.hidden) return;
  if (usingRelay() && Date.now() - askedAt < RELAY_EVERY_MS) return;
  askedAt = Date.now();
  asking = true;
  try {
    const r = await nodeGet("/floor", 6000);
    if (!r.ok) throw new Error(String(r.status));
    value = await json<ChessFloorResponse>(r);
    misses = 0;
    listeners.forEach((l) => l());
  } catch {
    // One slow answer isn't "off": keep the last picture until a few in a row fail.
    if (++misses >= 3 || value === undefined) {
      value = null;
      listeners.forEach((l) => l());
    }
  } finally {
    asking = false;
  }
}

const seen = () => {
  if (!document.hidden) void poll();
};

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (timer === undefined) {
    timer = window.setInterval(() => void poll(), EVERY_MS);
    document.addEventListener("visibilitychange", seen);
    void poll();
  }
  return () => {
    listeners.delete(cb);
    if (!listeners.size) {
      window.clearInterval(timer);
      timer = undefined;
      document.removeEventListener("visibilitychange", seen);
    }
  };
}

export function useFloor() {
  return useSyncExternalStore(subscribe, () => value, () => undefined);
}

/** A moment as the visitor's own clock shows it: "7:00 PM". */
export const clockTime = (unixSeconds: number) => new Date(unixSeconds * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** The boards are about to close for the daily Lichess hours. */
export function closingSoon(floor: ChessFloorResponse, withinSeconds = 20 * 60): boolean {
  const { schedule } = floor.mode;
  return !floor.closed && schedule.on && !floor.mode.day?.capped && schedule.nextStart - floor.now <= withinSeconds;
}

/** "under a minute", "about 4 min". */
export function waitText(seconds: number): string {
  if (seconds < 45) return "under a minute";
  return `about ${Math.max(1, Math.round(seconds / 60))} min`;
}
