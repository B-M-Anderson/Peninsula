import { useLayoutEffect, useRef, type RefObject } from "react";
import type { Squares } from "./board";

// Animates whatever changed between two drawn positions: a piece that appeared
// glides from where the same piece vanished (so castling, premoves, takebacks
// and promotions all move), and a captured piece fades out where it stood.
// Runs before paint, so a piece is never seen at its destination first.

const MOVE_MS = 180;
const FADE_MS = 220;

export function usePieceMotion(boardRef: RefObject<HTMLDivElement | null>, shown: Squares, orientation: string, skip: RefObject<number | null>) {
  const previous = useRef<{ squares: Squares; orientation: string } | null>(null);
  const signature = shown.map((p) => (p ? p.color + p.type : "-")).join("");

  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = { squares: shown, orientation };
    const dropped = skip.current; // a piece the visitor dragged there needs no glide
    skip.current = null;
    const root = boardRef.current;
    if (!before || !root || before.orientation !== orientation) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const same = (a: Squares[number], b: Squares[number]) => a?.type === b?.type && a?.color === b?.color;
    const changed = shown.map((_, i) => i).filter((i) => !same(before.squares[i], shown[i]));
    if (changed.length === 0 || changed.length > 10) return; // a whole new game just appears
    const left = changed.filter((i) => before.squares[i]);
    const arrived = changed.filter((i) => shown[i]);
    const cell = (i: number) => root.querySelector<HTMLElement>(`[data-sq="${i}"]`);
    const used = new Set<number>();
    const distance = (a: number, b: number) => Math.hypot((a % 8) - (b % 8), Math.floor(a / 8) - Math.floor(b / 8));

    for (const to of arrived) {
      const piece = shown[to]!;
      const sources = left.filter((i) => !used.has(i) && before.squares[i]!.color === piece.color);
      const exact = sources.filter((i) => before.squares[i]!.type === piece.type);
      // No same piece left means a promotion: the pawn is what moved.
      const from = (exact.length ? exact : sources.filter((i) => before.squares[i]!.type === "p" || piece.type === "p")).sort((a, b) => distance(a, to) - distance(b, to))[0];
      if (from === undefined) continue;
      used.add(from);
      if (to === dropped) continue;
      const target = cell(to);
      const origin = cell(from);
      const glyph = target?.querySelector<HTMLElement>(".ch-piece");
      if (!target || !origin || !glyph) continue;
      const a = origin.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      glyph.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "translate(0, 0)" }], {
        duration: MOVE_MS,
        easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
      });
    }

    for (const sq of left) {
      if (used.has(sq)) continue;
      const gone = before.squares[sq]!;
      const host = cell(sq);
      if (!host || shown[sq]?.color === gone.color) continue;
      const fading = document.createElement("span");
      fading.className = "ch-piece ch-fading";
      fading.dataset.piece = gone.color + gone.type;
      fading.setAttribute("aria-hidden", "true");
      host.appendChild(fading);
      const animation = fading.animate([{ opacity: 0.9, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.5)" }], { duration: FADE_MS, easing: "ease-out", fill: "forwards" });
      animation.onfinish = animation.oncancel = () => fading.remove();
    }
    // `signature` is the board's contents; `shown` is a new array every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, orientation]);
}
