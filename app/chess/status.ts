"use client";

import { useEffect, useSyncExternalStore } from "react";
import { json, type ChessRecord, type ChessStatusResponse } from "../lib/api-types";
import { nodeGet } from "./node";

// One status request shared by everything on the page that wants it (the
// record beside the title, the start screen, the board).

const FRESH_MS = 30_000;

let value: ChessStatusResponse | null = null;
/** The newest tally heard for each version, from a finished game on this page. */
const heard = new Map<string, ChessRecord>();

const games = (r: ChessRecord) => r.wins + r.losses + r.draws;

/** A record only grows, so a cached status can't take a newer result back. */
function withHeard(status: ChessStatusResponse | null): ChessStatusResponse | null {
  if (!status?.versions) return status;
  return {
    ...status,
    versions: status.versions.map((v) => {
      const newer = heard.get(v.version);
      return newer && games(newer) > games(v.record) ? { ...v, record: newer } : v;
    }),
  };
}

function publish(next: ChessStatusResponse | null) {
  value = next;
  listeners.forEach((l) => l());
}

/** The desktop answers every move with its tally; show a change straight away. */
export function noteTally(tally: { version: string; record: ChessRecord } | undefined) {
  if (!tally) return;
  const known = value?.versions?.find((v) => v.version === tally.version)?.record;
  heard.set(tally.version, tally.record);
  if (known && games(tally.record) > games(known)) publish(withHeard(value));
}
let askedAt = 0;
const listeners = new Set<() => void>();

function load() {
  if (askedAt && Date.now() - askedAt < FRESH_MS) return;
  askedAt = Date.now();
  nodeGet("/status")
    .then(async (r): Promise<ChessStatusResponse> => {
      if (!r.ok) throw new Error(String(r.status));
      return { ...(await json<Omit<ChessStatusResponse, "online">>(r)), online: true };
    })
    .catch((): ChessStatusResponse => ({ online: false, note: "unreachable" }))
    .then((next) => publish(withHeard(next)));
}

let again: number | undefined;

function subscribe(cb: () => void) {
  listeners.add(cb);
  again ??= window.setInterval(() => {
    if (!document.hidden) load();
  }, 60_000);
  return () => {
    listeners.delete(cb);
    if (!listeners.size) {
      window.clearInterval(again);
      again = undefined;
    }
  };
}

export function useChessStatus(): ChessStatusResponse | null {
  const status = useSyncExternalStore(subscribe, () => value, () => null);
  useEffect(load, []);
  return status;
}
