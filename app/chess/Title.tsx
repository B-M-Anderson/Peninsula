import LichessScore from "./LichessScore";
import Record from "./Record";

/** The page heading with JewelBot's logo, in whichever version suits the ground. `compact` is the play screen's: small, and no scores. */
export default function Title({ children, compact = false }: { children: string; compact?: boolean }) {
  return (
    <span className="ch-title" data-compact={compact}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="thumb-light" src="/thumbnails/jewel.png" alt="" width={64} height={64} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="thumb-dark" src="/thumbnails/jewel-dark.png" alt="" width={64} height={64} />
      {children}
      {compact ? null : (
        <span className="ch-scores">
          <LichessScore />
          <Record />
        </span>
      )}
    </span>
  );
}
