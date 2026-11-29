// The explanations under the board come from the README in the Jewel repo, so
// editing it on GitHub updates the site. Only the part between the two marker
// comments is shown.

import { readFile } from "node:fs/promises";

const REPO = "B-M-Anderson/Jewel";
const BRANCH = "pst-eval"; // the branch the desktop plays; change both together

export const README_URL = `https://github.com/${REPO}/blob/${BRANCH}/README.md`;
export const SOURCE_URL = `https://github.com/${REPO}/tree/${BRANCH}`;
export const REFRESH_SECONDS = 3600;

const START = "<!-- site:start -->";
const END = "<!-- site:end -->";

// To preview a draft before it is pushed, set CHESS_README_FILE to its path
// (read on the server only).
async function readmeText(): Promise<string> {
  const file = process.env.CHESS_README_FILE;
  if (file) return readFile(/* turbopackIgnore: true */ file, "utf8");
  const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${BRANCH}/README.md`, {
    next: { revalidate: REFRESH_SECONDS },
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`README fetch: ${r.status}`);
  return r.text();
}

export async function siteSection(): Promise<string | null> {
  try {
    const text = (await readmeText()).slice(0, 60_000);
    const from = text.indexOf(START);
    const to = text.indexOf(END);
    if (from < 0 || to < from) throw new Error("README is missing the site:start / site:end comments");
    return text.slice(from + START.length, to).trim();
  } catch (e) {
    // While building, ship the page with a link instead. Later, failing here
    // makes Next keep serving the last good copy and try again.
    if (process.env.NEXT_PHASE === "phase-production-build") return null;
    throw e;
  }
}
