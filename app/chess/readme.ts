// The explanation on /chess/read. It lives in article/saved.ts, because the
// engine's repo is private and its README describes the first version.

import { readFile } from "node:fs/promises";
import { SAVED_ARTICLE } from "./article/saved";

/** To preview a draft, set CHESS_README_FILE to the path of a Markdown file (read on the server only). */
export async function article(): Promise<string> {
  const file = process.env.CHESS_README_FILE;
  return file ? readFile(/* turbopackIgnore: true */ file, "utf8") : SAVED_ARTICLE;
}
