import type { ReactNode } from "react";
import { fence } from "./article/figures";
import { inline } from "./article/inline";

// A small Markdown renderer for the README section, laid out as an article. It
// builds React elements and never injects HTML, so nothing in the file can run
// on the page.
//
// The text before the first heading is the opening. "##" starts a section (these
// make the contents list) and "###" a subsection. Also: paragraphs, "-" and
// "1." lists, "|" tables, ">" quotes, **bold**, *italic*, `code`, [links](url),
// and fenced blocks. The diagram fences (chess, tree, bitboard, move, budget)
// are drawn by ./article/figures.tsx; how to write them is noted at the top of
// the README's site section.

type Block =
  | { kind: "fence"; name: string; lines: string[] }
  | { kind: "heading"; level: number; text: string }
  | { kind: "text"; lines: string[] };

function blocks(markdown: string): Block[] {
  const out: Block[] = [];
  let text: string[] = [];
  let open: { mark: string; name: string; lines: string[] } | null = null;
  const flush = () => {
    if (text.length) out.push({ kind: "text", lines: text });
    text = [];
  };
  for (const line of markdown.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/)) {
    if (open) {
      if (line.trim().startsWith(open.mark)) {
        out.push({ kind: "fence", name: open.name, lines: open.lines });
        open = null;
      } else open.lines.push(line);
      continue;
    }
    const start = /^\s*(```+|~~~+)\s*([\w-]*)/.exec(line);
    const head = /^(#{1,6}) (.*)$/.exec(line);
    if (start) {
      flush();
      open = { mark: start[1], name: start[2].toLowerCase(), lines: [] };
    } else if (head) {
      flush();
      out.push({ kind: "heading", level: head[1].length, text: head[2].trim() });
    } else if (!line.trim()) flush();
    else {
      if (text.length && line.startsWith(">") !== text[0].startsWith(">")) flush();
      text.push(line);
    }
  }
  if (open) out.push({ kind: "fence", name: open.name, lines: open.lines });
  flush();
  return out;
}

/** List items, with unmarked lines carrying on the item above. */
function items(lines: string[], mark: RegExp): string[] {
  const out: string[] = [];
  for (const line of lines) {
    if (mark.test(line)) out.push(line.replace(mark, ""));
    else out[out.length - 1] += ` ${line.trim()}`;
  }
  return out;
}

function table(lines: string[], key: number): ReactNode {
  const cells = (line: string) => line.replace(/^\||\|\s*$/g, "").split("|").map((c) => c.trim());
  const divider = lines.find((l) => /^\|[\s|:-]+$/.test(l));
  const align = divider ? cells(divider).map((c) => (c.endsWith(":") ? ("right" as const) : undefined)) : [];
  const [head, ...rows] = lines.filter((l) => l !== divider).map(cells);
  return (
    <div key={key} className="ar-table">
      <table>
        <thead>
          <tr>
            {head.map((c, i) => (
              <th key={i} scope="col" style={{ textAlign: align[i] }}>{inline(c)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} style={{ textAlign: align[j] }}>{inline(c)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function prose(lines: string[], key: number): ReactNode {
  if (/^[-*] /.test(lines[0])) {
    return (
      <ul key={key}>
        {items(lines, /^[-*] /).map((item, i) => (
          <li key={i}>{inline(item)}</li>
        ))}
      </ul>
    );
  }
  if (/^1\. /.test(lines[0])) {
    return (
      <ol key={key}>
        {items(lines, /^\d+\. /).map((item, i) => (
          <li key={i}>{inline(item)}</li>
        ))}
      </ol>
    );
  }
  if (lines.length > 1 && lines.every((l) => l.startsWith("|"))) return table(lines, key);
  if (lines[0].startsWith(">")) {
    return <blockquote key={key}>{inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "))}</blockquote>;
  }
  return <p key={key}>{inline(lines.join(" "))}</p>;
}

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-") || "section";

export default function Readme({ markdown }: { markdown: string }) {
  const used = new Map<string, number>();
  const contents: Array<{ id: string; text: string }> = [];
  const lede: ReactNode[] = [];
  const body: ReactNode[] = [];
  let sections = false;

  blocks(markdown).forEach((b, i) => {
    if (b.kind === "heading") {
      sections = true;
      const base = slug(b.text);
      const seen = used.get(base) ?? 0;
      used.set(base, seen + 1);
      const id = seen ? `${base}-${seen + 1}` : base;
      if (b.level <= 2) {
        contents.push({ id, text: b.text });
        body.push(<h2 key={i} id={id}>{inline(b.text)}</h2>);
      } else body.push(<h3 key={i} id={id}>{inline(b.text)}</h3>);
    } else {
      (sections ? body : lede).push(b.kind === "fence" ? fence(b.name, b.lines, i) : prose(b.lines, i));
    }
  });

  return (
    <article className="ar">
      {lede.length ? <div className="ar-lede">{lede}</div> : null}
      {contents.length > 2 ? (
        <nav className="ar-contents" aria-label="Contents">
          <ol>
            {contents.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`}>{inline(c.text)}</a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      {body}
    </article>
  );
}
