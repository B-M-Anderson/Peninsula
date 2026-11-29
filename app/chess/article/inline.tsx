import type { ReactNode } from "react";
import { typeset } from "../../lib/typeset";

// The inline half of the Markdown: **bold**, *italic*, `code`, [links](url).

const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

/** Real quotes and ellipses. `before` is the text just ahead, so an apostrophe after **bold** stays one. */
const pretty = (text: string, before: string) => (/\S$/.test(before) ? typeset(`x${text}`).slice(1) : typeset(text));

export function inline(text: string, before = ""): ReactNode[] {
  const parts = text.split(INLINE);
  return parts.map((part, i) => {
    const lead = i ? (before + parts.slice(0, i).join("")).replace(/[*`]+$/, "") : before;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{inline(part.slice(2, -2), lead)}</strong>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) return <em key={i}>{inline(part.slice(1, -1), lead)}</em>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      return /^(https:\/\/|\/(?!\/)|#)/.test(link[2]) ? (
        <a key={i} href={link[2]}>
          {pretty(link[1], lead)}
        </a>
      ) : (
        link[1]
      );
    }
    return pretty(part, lead);
  });
}
