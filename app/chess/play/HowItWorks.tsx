import { ChevronRight } from "lucide-react";
import Link from "next/link";

const PAGES = [
  ["/chess/read", "How JewelBot works"],
  ["/chess/learn", "The computer it runs on"],
];

/** The way to the two reading pages, under the setup and under a game. During a game they open in a new tab, so the board stays put. */
export default function HowItWorks({ inGame }: { inGame?: boolean }) {
  return (
    <nav className="ch-list ch-more" aria-label="About JewelBot">
      {PAGES.map(([href, title]) => (
        <Link key={href} href={href} className="ch-item" target={inGame ? "_blank" : undefined}>
          <span>
            {title}
            {inGame ? <span className="sr-only"> (opens in a new tab)</span> : null}
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      ))}
    </nav>
  );
}
