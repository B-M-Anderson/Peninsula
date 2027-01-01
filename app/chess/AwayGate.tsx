"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "../components/ui";
import type { ChessFloorResponse } from "../lib/api-types";
import { WATCH_LABEL, WATCH_URL, awayText } from "./watch";

/**
 * While JewelBot is away on Lichess, what's underneath is greyed out and can't
 * be used, with a notice over it saying why and where to watch. The wrapper is
 * always there, so opening and closing never resets what's inside.
 */
export default function AwayGate({ floor, away, onPeek, children }: { floor: ChessFloorResponse | null | undefined; away: boolean; onPeek?: () => void; children: ReactNode }) {
  const shut = away && Boolean(floor);
  return (
    <div className="ch-gate" data-shut={shut}>
      <div className="ch-gated" inert={shut}>
        {children}
      </div>
      {shut && floor ? (
        <div className="ch-gate-over">
          <div className="ch-gate-note" role="alert">
            <strong>{awayText(floor)}</strong>
            <p>It plays other bots there, one game at a time, with the whole computer to itself. You can watch each move as it happens.</p>
            <Button variant="primary" href={WATCH_URL} className="ch-big">
              {WATCH_LABEL}
            </Button>
            {onPeek ? (
              <Button onClick={onPeek}>Look at my saved game</Button>
            ) : (
              <p>
                <Link href="/chess/learn">Or learn more about it</Link>
              </p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
