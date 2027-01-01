import LichessScore from "./LichessScore";
import Record from "./Record";

/** The reading pages' heading: JewelBot's logo, in whichever version suits the ground, and its scores. */
export default function Title({ children }: { children: string }) {
  return (
    <span className="ch-title">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="thumb-light" src="/thumbnails/jewel.png" alt="" width={64} height={64} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="thumb-dark" src="/thumbnails/jewel-dark.png" alt="" width={64} height={64} />
      {children}
      <span className="ch-scores">
        <LichessScore />
        <Record />
      </span>
    </span>
  );
}
