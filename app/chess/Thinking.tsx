import type { ChessReply } from "../lib/api-types";
import { clockText } from "./game";

// JewelBot's own account of its last move: how much time it gave itself, how
// long each depth took, and why it stopped. Gems can stop partway through a
// depth, so the rule about the next one not fitting is only for the original.

const secs = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);

/** White's share of the evaluation bar, and the same thing in words. */
function evaluation(reply: ChessReply | null): { share: number; verdict: string } {
  const s = reply?.search;
  if (!s) return { share: 0.5, verdict: "No evaluation yet." };
  const pawns = (s.cp ?? 0) / 100;
  if (s.mate !== null) return { share: s.mate > 0 ? 1 : 0, verdict: `It sees a forced mate for ${s.mate > 0 ? "White" : "Black"}.` };
  return {
    share: 0.5 + Math.max(-0.5, Math.min(0.5, pawns / 18)),
    verdict: s.cp === 0 ? "By its count, the position is even." : `By its count, ${pawns > 0 ? "White" : "Black"} is ahead by ${Math.abs(pawns).toFixed(Math.abs(pawns) % 1 ? 1 : 0)}.`,
  };
}

/** The one line that shows while the panel is closed. */
function summary(s: NonNullable<ChessReply["search"]>): string {
  const ahead = s.mate !== null ? `mate for ${s.mate > 0 ? "White" : "Black"}` : !s.cp ? "even" : `${s.cp > 0 ? "White" : "Black"} +${(Math.abs(s.cp) / 100).toFixed(1)}`;
  return `${s.depth} half-moves ahead, ${ahead}`;
}

/** Collapsed, only the summary and the evaluation bar stay. */
export default function Thinking({ reply, gem, open, onToggle }: { reply: ChessReply | null; gem?: boolean; open: boolean; onToggle: () => void }) {
  const { share, verdict } = evaluation(reply);
  return (
    <section className="ch-panel" aria-label="What JewelBot was thinking">
      <button type="button" className="ch-fold" aria-expanded={open} aria-controls="ch-thinking-body" onClick={onToggle}>
        <span>
          <strong>Its thinking</strong>
          {reply?.search ? <small>{summary(reply.search)}</small> : reply ? <small>{reply.by === "random" ? "Random move" : "No search needed"}</small> : null}
        </span>
      </button>
      <div className="ch-eval" role="img" aria-label={`Evaluation: ${verdict}`}>
        <span style={{ width: `${share * 100}%` }} />
      </div>
      <div id="ch-thinking-body" className="ch-fold-body" hidden={!open}>
        <Report reply={reply} verdict={verdict} gem={gem} />
      </div>
    </section>
  );
}

function Report({ reply, verdict, gem }: { reply: ChessReply | null; verdict: string; gem?: boolean }) {
  if (!reply) return <p className="ch-note">After each reply, you&rsquo;ll see how JewelBot budgeted its time and how deep it got.</p>;
  if (reply.by === "random") return <p className="ch-note">JewelBot couldn&rsquo;t answer, so {reply.san} was picked at random.</p>;
  const s = reply.search;
  const t = reply.timing;
  if (!s) return <p className="ch-note">{reply.san}: played without searching, because it was in the opening book or the only legal move.</p>;

  const depths = s.depths ?? [];
  const longest = Math.max(1, ...depths.map((d, i) => d.ms - (depths[i - 1]?.ms ?? 0)));
  const last = depths.at(-1);
  const lastStep = last ? last.ms - (depths.at(-2)?.ms ?? 0) : 0;
  let stop = "";
  if (last && t) {
    if (s.mate !== null) stop = "It stopped once it found a forced mate.";
    else if (!gem && last.ms + 5 * lastStep > t.budgetMs) {
      stop = `It stopped after depth ${last.depth}: it expects the next one to take about five times as long (${secs(5 * lastStep)}), more than it had left.`;
    }
  }

  return (
    <>
      <p className="ch-note">
        Played <strong>{reply.san}</strong>, looking {s.depth} half-moves ahead. {verdict}
      </p>
      {t ? (
        <p className="ch-note">
          Time budget: <strong>{secs(t.budgetMs)}</strong>
          {t.mode === "fixed" ? " (no clock, so a fixed amount)." : null}
          {t.mode === "clock" && t.wantedMs <= t.budgetMs ? ` from ${clockText(t.clockMs ?? 0)} left${t.incrementMs ? ` plus a ${secs(t.incrementMs)} increment` : ""}.` : null}
          {t.mode === "clock" && t.wantedMs > t.budgetMs ? `. Its own rule asked for ${secs(t.wantedMs)}; this site caps a move at ${secs(t.budgetMs)} so one game can't hog the desktop.` : null} Used{" "}
          {secs(reply.ms)}.
        </p>
      ) : null}
      {depths.length ? (
        <table className="ch-depths">
          <caption className="md-label">Time spent on each depth</caption>
          <tbody>
            {depths.map((d, i) => {
              const step = d.ms - (depths[i - 1]?.ms ?? 0);
              return (
                <tr key={d.depth}>
                  <th scope="row">{d.depth}</th>
                  <td className="ch-bar">
                    <span style={{ width: `${Math.max(2, (step / longest) * 100)}%` }} />
                  </td>
                  <td>{step < 1 ? "<1 ms" : secs(step)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : null}
      {stop ? <p className="ch-note">{stop}</p> : null}
    </>
  );
}
