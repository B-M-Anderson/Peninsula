// The browser talks straight to the chess desktop over its public Tailscale
// Funnel address, so moves, the queue and the live boards use none of the site
// host's request allowance. The address is public by design; the desktop only
// accepts posts from this site's pages and limits what one visitor can use.
// NEXT_PUBLIC_CHESS_NODE_URL points a local build somewhere else.

export const CHESS_NODE = (process.env.NEXT_PUBLIC_CHESS_NODE_URL || "https://optiplex.tailfa5611.ts.net/chess").replace(/\/+$/, "");

export function nodeGet(path: "/status" | "/floor", timeoutMs = 8000): Promise<Response> {
  return fetch(`${CHESS_NODE}${path}`, { cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
}

export type NodePath = "/move" | "/beat" | "/queue/join" | "/queue/poll" | "/queue/leave";

/** `keepalive` lets a report that ends a game still go out if the visitor leaves. */
export function nodePost(path: NodePath, body: unknown, { timeoutMs = 30_000, keepalive = false } = {}): Promise<Response> {
  return fetch(`${CHESS_NODE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: keepalive ? undefined : AbortSignal.timeout(timeoutMs),
    keepalive,
  });
}
