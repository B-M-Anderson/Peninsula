import type { ChessReply } from "../lib/api-types";
import { clockText } from "./game";

// JewelBot's own account of its last move: how much time it gave itself, how
// long each depth took, and whether it had a head start.

const secs = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);

/** White's share of the evaluation bar, and the same thing in words. */
function evaluation(reply: ChessReply | null): { share: number; verdict: string } {
  const s = reply?.search;
  if (!s) return { share: 0.5, verdict: "No evaluation yet." };
  const pawns = (s.cp ?? 0) / 100;
  if (s.mate !== null) return { share: s.mate > 0 ? 1 : 0, verdict: `It sees a forced mate for ${s.mate > 0 ? "White" : "Black"}.` };
  return {
    share: 0.5 + Math.max(-0.5, Math.min(0.5, pawns / 18)),
    verdict: s.cp === 0 ? "It thinks the position is even." : `It thinks ${pawns > 0 ? "White" : "Black"} is ahead by about ${Math.abs(pawns).toFixed(1)} pawns.`,
  };
}

/** The one line that shows while the panel is closed. */
function summary(s: NonNullable<ChessReply["search"]>): string {
  const ahead = s.mate !== null ? `mate for ${s.mate > 0 ? "White" : "Black"}` : !s.cp ? "even" : `${s.cp > 0 ? "White" : "Black"} +${(Math.abs(s.cp) / 100).toFixed(1)}`;
  return `${s.depth} half-moves ahead, ${ahead}`;
}

/** Collapsed, only the summary and the evaluation bar stay. */
export default function Thinking({ reply, open, onToggle }: { reply: ChessReply | null; open: boolean; onToggle: () => void }) {
  const { share, verdict } = evaluation(reply);
  return (
    <section className="ch-panel" aria-label="What JewelBot was thinking">
      <button type="button" className="ch-fold" aria-expanded={open} aria-controls="ch-thinking-body" onClick={onToggle}>
        <span className="md-label">What JewelBot was thinking</span>
        {!open && reply?.search ? <small>{summary(reply.search)}</small> : null}
      </button>
      <div className="ch-eval" role="img" aria-label={`Evaluation: ${verdict}`}>
        <span style={{ width: `${share * 100}%` }} />
      </div>
      <div id="ch-thinking-body" className="ch-fold-body" hidden={!open}>
        <Report reply={reply} verdict={verdict} />
      </div>
    </section>
  );
}

function Report({ reply, verdict }: { reply: ChessReply | null; verdict: string }) {
  if (!reply) return <p className="ch-note">After each reply, you&rsquo;ll see how JewelBot budgeted its time and how deep it got.</p>;
  if (reply.by === "random") return <p className="ch-note">JewelBot couldn&rsquo;t answer, so {reply.san} was picked at random.</p>;
  const s = reply.search;
  const t = reply.timing;
  if (!s) return <p className="ch-note">{reply.san}: played without searching, because it was in the opening book or the only legal move.</p>;

  const depths = s.depths ?? [];
  const longest = Math.max(1, ...depths.map((d, i) => d.ms - (depths[i - 1]?.ms ?? 0)));
  const stop = s.mate !== null ? "It stopped once it found a forced mate." : "";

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
          {t.mode === "clock" && t.wantedMs > t.budgetMs ? `. The rule gives ${secs(t.wantedMs)}, but this site caps a move at ${secs(t.budgetMs)} so one game can't hog the desktop.` : null} Used{" "}
          {secs(reply.ms)}.
        </p>
      ) : null}
      {reply.ponderedMs ? (
        <p className="ch-note">
          You played the move it expected, so it had already been thinking about this for <strong>{secs(reply.ponderedMs)}</strong>.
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
      {reply.ahead && s.mate === null ? <p className="ch-note">In this game it also thinks during your turn.</p> : null}
      {stop ? <p className="ch-note">{stop}</p> : null}
    </>
  );
}
