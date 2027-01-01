"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import GemIcon from "../GemIcon";
import type { Bot } from "../gems";

/**
 * The bots as a row of stones, one in the middle at a time. Swipe and it snaps
 * to the next; a click, the arrow keys or the menu under it scroll it there.
 */
export default function GemPicker({ bots, value, onPick }: { bots: Bot[]; value: string; onPick: (id: string) => void }) {
  const row = useRef<HTMLDivElement>(null);
  /** Where a scroll we started is heading, so the stones it passes aren't picked on the way. */
  const heading = useRef<number | null>(null);
  const placed = useRef(false);
  const index = Math.max(0, bots.findIndex((b) => b.id === value));

  const nearest = (el: HTMLDivElement) => {
    const step = el.firstElementChild?.getBoundingClientRect().width ?? 1;
    return Math.min(bots.length - 1, Math.max(0, Math.round(el.scrollLeft / step)));
  };

  useEffect(() => {
    const el = row.current;
    const item = el?.children[index];
    if (!el || !item) return;
    const left = index * item.getBoundingClientRect().width;
    const first = !placed.current;
    placed.current = true;
    if (Math.abs(el.scrollLeft - left) < item.getBoundingClientRect().width / 2) return; // a swipe is already bringing it here
    heading.current = index;
    el.scrollTo({ left, behavior: first || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [index]);

  const letGo = () => {
    heading.current = null;
  };

  return (
    <div
      ref={row}
      className="ch-gems"
      role="radiogroup"
      aria-label="Bot"
      onTouchStart={letGo}
      onWheel={letGo}
      onScroll={(e) => {
        const at = nearest(e.currentTarget);
        if (heading.current !== null) {
          if (at === heading.current) heading.current = null;
          return;
        }
        if (at !== index) onPick(bots[at].id);
      }}
    >
      {bots.map((b, i) => (
        <label key={b.id} data-on={i === index} style={{ "--side": Math.sign(i - index) } as CSSProperties}>
          <input type="radio" name="bot" value={b.id} checked={i === index} onChange={() => onPick(b.id)} aria-label={b.name} />
          <GemIcon bot={b.id} />
        </label>
      ))}
    </div>
  );
}
