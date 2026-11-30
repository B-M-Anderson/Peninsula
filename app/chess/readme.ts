// The explanations come from the README in the engine's repo, so editing it on
// GitHub updates the site. Only the part between the two marker comments is
// shown. Which repo that is gets set on the desktop (JewelMonitor's Config tab),
// so the page asks the desktop.

import { readFile } from "node:fs/promises";
import { CHESS_NODE } from "./node";

type Source = { repo: string; branch: string };

/** Used when the desktop can't be asked, and for the article until a new repo has its own. */
const DEFAULT: Source = { repo: "B-M-Anderson/Jewel", branch: "pst-eval" };

export const REFRESH_SECONDS = 3600;

const START = "<!-- site:start -->";
const END = "<!-- site:end -->";
const REPO = /^[A-Za-z0-9-]{1,39}\/(?!\.\.?$)[A-Za-z0-9_.-]{1,100}$/;
const BRANCH = /^(?!-)(?!.*\.\.)[A-Za-z0-9._/-]{1,100}$/;

export const readmeUrl = (s: Source) => `https://github.com/${s.repo}/blob/${s.branch}/README.md`;
export const sourceUrl = (s: Source) => `https://github.com/${s.repo}/tree/${s.branch}`;

export async function engineSource(): Promise<Source> {
  try {
    const r = await fetch(`${CHESS_NODE}/status`, { next: { revalidate: REFRESH_SECONDS }, signal: AbortSignal.timeout(6000) });
    const found = ((await r.json()) as { source?: Partial<Source> }).source;
    // Checked again here, because it ends up in a web address.
    if (found?.repo && found.branch && REPO.test(found.repo) && BRANCH.test(found.branch)) return { repo: found.repo, branch: found.branch };
  } catch {
    // the desktop is off: use the default
  }
  return DEFAULT;
}

async function sectionOf(s: Source): Promise<string> {
  const r = await fetch(`https://raw.githubusercontent.com/${s.repo}/${s.branch}/README.md`, {
    next: { revalidate: REFRESH_SECONDS },
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`README fetch: ${r.status}`);
  return marked(await r.text());
}

function marked(readme: string): string {
  const text = readme.slice(0, 60_000);
  const from = text.indexOf(START);
  const to = text.indexOf(END);
  if (from < 0 || to < from) throw new Error("README is missing the site:start / site:end comments");
  return text.slice(from + START.length, to).trim();
}

export async function siteSection(source: Source): Promise<string | null> {
  try {
    // To preview a draft before it is pushed, set CHESS_README_FILE to its path
    // (read on the server only).
    const file = process.env.CHESS_README_FILE;
    if (file) return marked(await readFile(/* turbopackIgnore: true */ file, "utf8"));
    try {
      return await sectionOf(source);
    } catch (e) {
      if (source.repo === DEFAULT.repo && source.branch === DEFAULT.branch) throw e;
      return await sectionOf(DEFAULT);
    }
  } catch (e) {
    // While building, ship the page with a link instead. Later, failing here
    // makes Next keep serving the last good copy and try again.
    if (process.env.NEXT_PHASE === "phase-production-build") return null;
    throw e;
  }
}
