import type { ReactNode } from "react";

// A small Markdown renderer for the README section. It builds React elements
// and never injects HTML, so nothing in the file can run on the page.
//
// ## heading        a section
// ### heading       a card; consecutive cards sit in a grid
// > **Term.** text  inside a card: the technical name and what it means
// Also: paragraphs, "-" lists, | tables |, **bold**, *italic*, `code`, [links](url).

const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      return /^(https:\/\/|\/(?!\/))/.test(link[2]) ? (
        <a key={i} className="md-link" href={link[2]}>
          {link[1]}
        </a>
      ) : (
        link[1]
      );
    }
    return part;
  });
}

/** Blank-line separated blocks, with headings always standing alone. */
function blocks(markdown: string): string[][] {
  const out: string[][] = [];
  let current: string[] = [];
  const flush = () => {
    if (current.length) out.push(current);
    current = [];
  };
  for (const line of markdown.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/)) {
    if (!line.trim()) flush();
    else if (/^#{1,6} /.test(line)) {
      flush();
      out.push([line]);
    } else if (line.startsWith(">") && current.length && !current[0].startsWith(">")) {
      flush();
      current.push(line);
    } else current.push(line);
  }
  flush();
  return out;
}

function block(lines: string[], key: number): ReactNode {
  if (lines.every((l) => /^[-*] /.test(l))) {
    return (
      <ul key={key} className="ch-prose">
        {lines.map((l, i) => (
          <li key={i}>{inline(l.slice(2))}</li>
        ))}
      </ul>
    );
  }
  if (lines.length > 1 && lines.every((l) => l.startsWith("|"))) {
    const rows = lines.filter((l) => !/^\|[\s|:-]+$/.test(l)).map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
    return (
      <div key={key} style={{ overflowX: "auto" }}>
        <table className="ch-tree">
          <thead>
            <tr>
              {rows[0].map((c, i) => (
                <th key={i} scope="col">{inline(c)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(1).map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j}>{inline(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <p key={key} className="ch-prose">
      {inline(lines.join(" "))}
    </p>
  );
}

/** The quoted block of a card: a bold first phrase becomes the term's label. */
function term(lines: string[], key: number): ReactNode {
  const text = lines.map((l) => l.replace(/^>\s?/, "")).join(" ").trim();
  const named = /^\*\*(.+?)\.?\*\*\s*(.*)$/.exec(text);
  return (
    <div key={key} className="ch-term">
      {named ? <span className="md-label">{named[1]}</span> : null}
      {(named ? named[2] : text) ? <p>{inline(named ? named[2] : text)}</p> : null}
    </div>
  );
}

export default function Readme({ markdown }: { markdown: string }) {
  type Card = { name: string; body: ReactNode[] };
  type Section = { title: string | null; items: Array<ReactNode | Card[]> };
  const sections: Section[] = [{ title: null, items: [] }];
  let card: Card | null = null;

  blocks(markdown).forEach((lines, i) => {
    const section = sections[sections.length - 1];
    const head = /^(#{1,6}) (.*)$/.exec(lines[0]);
    if (head && head[1].length <= 2) {
      sections.push({ title: head[2], items: [] });
      card = null;
    } else if (head) {
      card = { name: head[2], body: [] };
      const last = section.items[section.items.length - 1];
      if (Array.isArray(last) && typeof last[0] === "object" && last[0] !== null && "body" in last[0]) (last as Card[]).push(card);
      else section.items.push([card]);
    } else if (card) {
      card.body.push(lines[0].startsWith(">") ? term(lines, i) : <p key={i}>{inline(lines.join(" "))}</p>);
    } else {
      section.items.push(block(lines, i));
    }
  });

  return (
    <>
      {sections
        .filter((s) => s.title || s.items.length)
        .map((s, i) => (
          <section key={i}>
            {s.title ? <h2>{s.title}</h2> : null}
            {s.items.map((item, j) =>
              Array.isArray(item) ? (
                <ul key={j} className="ch-cards">
                  {(item as Card[]).map((c) => (
                    <li key={c.name}>
                      <strong>{inline(c.name)}</strong>
                      {c.body}
                    </li>
                  ))}
                </ul>
              ) : (
                item
              ),
            )}
          </section>
        ))}
    </>
  );
}
