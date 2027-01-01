import { useId } from "react";
import { cutOf } from "./gemCuts";

/** A cut stone for each bot, every facet lit from the upper left. Small ones drop the finer touches. */
export default function GemIcon({ bot, size }: { bot: string; size?: number }) {
  const id = useId();
  const { outline, rim, facets, gleam, table } = cutOf(bot);
  const fine = !size || size > 48;
  return (
    <svg className="ch-gem" viewBox="-50 -50 100 100" width={size} height={size} aria-hidden="true">
      <path d={outline} fill={rim} />
      {facets.map((f) => (
        // A hairline of its own colour closes the seams between neighbours.
        <path key={f.d} d={f.d} fill={f.fill} stroke={f.fill} strokeWidth={0.3} />
      ))}
      {fine ? (
        <>
          <defs>
            <radialGradient id={id} cx="0.3" cy="0.18" r="0.95">
              <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
              <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.6" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.26" />
            </radialGradient>
          </defs>
          <path d={gleam} fill="#fff" opacity="0.1" />
          <path d={table} fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="0.4" />
          <path d={outline} fill={`url(#${id})`} />
        </>
      ) : null}
    </svg>
  );
}
