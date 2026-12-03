// The browser talks straight to the chess desktop over its public Tailscale
// Funnel address, so moves, the queue and the live boards use none of the site
// host's request allowance. The address is public by design; the desktop only
// accepts posts from this site's pages and limits what one visitor can use.
// NEXT_PUBLIC_CHESS_NODE_URL points a local build somewhere else.
//
// Some browsers can't take the direct road: a device on the desktop's own
// Tailscale network finds it at a private address, which browsers won't let a
// public page reach, and some networks block the Funnel's domain. For those,
// requests go to this site's /chess-relay, which the host forwards to the
// desktop (a rewrite in next.config.ts).

export const CHESS_NODE = (process.env.NEXT_PUBLIC_CHESS_NODE_URL || "https://optiplex.tailfa5611.ts.net/chess").replace(/\/+$/, "");
const RELAY = "/chess-relay";
/** After the relay fails too (the desktop is probably off), leave it alone this long. */
const RELAY_REST_MS = 60_000;

let relayed = false;
let directWorked = false;
let relayRestUntil = 0;

/** True once this page has had to go through the relay. */
export const usingRelay = () => relayed;

async function send(path: string, init: () => RequestInit): Promise<Response> {
  if (relayed) return fetch(RELAY + path, init());
  const options = init();
  try {
    const r = await fetch(CHESS_NODE + path, options);
    directWorked = true;
    return r;
  } catch (e) {
    // A refused or blocked connection is a TypeError. A browser waiting on a
    // permission question just times out, which only counts before the direct
    // road has ever worked, and only for requests that read.
    const blocked = e instanceof TypeError || (!directWorked && options.method !== "POST");
    if (!blocked || Date.now() < relayRestUntil) throw e;
    const r = await fetch(RELAY + path, init()).catch(() => null);
    // The relay answers 5xx when it can't reach the desktop either; the desktop's own 503 is JSON.
    if (!r || (r.status >= 500 && !r.headers.get("content-type")?.includes("application/json"))) {
      relayRestUntil = Date.now() + RELAY_REST_MS;
      throw e;
    }
    relayed = true;
    return r;
  }
}

export function nodeGet(path: "/status" | "/floor", timeoutMs = 8000): Promise<Response> {
  return send(path, () => ({ cache: "no-store", signal: AbortSignal.timeout(timeoutMs) }));
}

export type NodePath = "/move" | "/beat" | "/queue/join" | "/queue/poll" | "/queue/leave";

/** `keepalive` lets a report that ends a game still go out if the visitor leaves. */
export function nodePost(path: NodePath, body: unknown, { timeoutMs = 30_000, keepalive = false } = {}): Promise<Response> {
  return send(path, () => ({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: keepalive ? undefined : AbortSignal.timeout(timeoutMs),
    keepalive,
  }));
}
