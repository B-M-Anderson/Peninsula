import LichessScore from "./LichessScore";
import Record from "./Record";

/** The page heading with JewelBot's logo, in whichever version suits the ground. */
export default function Title({ children, scores = true }: { children: string; scores?: boolean }) {
  return (
    <span className="ch-title">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="thumb-light" src="/thumbnails/jewel.png" alt="" width={64} height={64} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="thumb-dark" src="/thumbnails/jewel-dark.png" alt="" width={64} height={64} />
      {children}
      {scores ? (
        <span className="ch-scores">
          <LichessScore />
          <Record />
        </span>
      ) : null}
    </span>
  );
}
