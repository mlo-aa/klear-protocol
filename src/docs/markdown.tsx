// Renders the small Markdown subset docs/INTEGRATION.md uses: headings, paragraphs, lists,
// tables, fenced code, and inline code, bold, italics and links. No HTML is ever injected.
import type { ReactNode } from "react";
import { CodeBlock } from "./CodeBlock";

export type Block =
  | { kind: "heading"; level: number; text: string }
  | { kind: "code"; lang: string; code: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "table"; rows: string[][] }
  | { kind: "marker"; name: string }
  | { kind: "paragraph"; text: string };

const LIST = /^(-|\d+\.)\s+/;

export function parse(source: string): Block[] {
  const lines = source.replace(/\r/g, "").split("\n");
  const blocks: Block[] = [];
  for (let i = 0; i < lines.length; ) {
    const line = lines[i];
    const heading = /^(#{1,6})\s+(.*)/.exec(line);
    const marker = /^<!-- docs:(\w+) -->$/.exec(line);
    if (line.startsWith("```")) {
      const end = lines.indexOf("```", i + 1);
      blocks.push({ kind: "code", lang: line.slice(3).trim(), code: lines.slice(i + 1, end).join("\n") });
      i = end + 1;
    } else if (heading) {
      blocks.push({ kind: "heading", level: heading[1].length, text: heading[2] });
      i++;
    } else if (marker) {
      blocks.push({ kind: "marker", name: marker[1] });
      i++;
    } else if (line.startsWith("|")) {
      const rows: string[][] = [];
      for (; lines[i]?.startsWith("|"); i++) {
        const cells = lines[i].slice(1, -1).split("|").map((c) => c.trim());
        if (!cells.every((c) => /^-+$/.test(c))) rows.push(cells);
      }
      blocks.push({ kind: "table", rows });
    } else if (LIST.test(line)) {
      const items: string[] = [];
      for (; LIST.test(lines[i] ?? ""); i++) items.push(lines[i].replace(LIST, ""));
      blocks.push({ kind: "list", ordered: !line.startsWith("-"), items });
    } else if (line.trim() === "" || line.startsWith("<!--") || line === "---") {
      i++;
    } else {
      const text: string[] = [];
      for (; lines[i]?.trim() && !/^(#|```|\||<!--)/.test(lines[i]); i++) text.push(lines[i]);
      blocks.push({ kind: "paragraph", text: text.join(" ") });
    }
  }
  return blocks;
}

export function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[(?:`[^`]*`|[^\]])+\]\([^)]+\))/g).map((part, i) => {
    if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**")) return <strong key={i}>{inline(part.slice(2, -2))}</strong>;
    if (part.startsWith("*") && part.length > 2) return <em key={i}>{inline(part.slice(1, -1))}</em>;
    const link = /^\[(.+)\]\(([^)]+)\)$/.exec(part);
    if (link && /^https:\/\//.test(link[2])) return <a key={i} href={link[2]} rel="noopener">{inline(link[1])}</a>;
    return part;
  });
}

export function render(block: Block, key: number): ReactNode {
  switch (block.kind) {
    case "heading":
      return <h3 key={key}>{inline(block.text)}</h3>;
    case "code":
      return <CodeBlock key={key} lang={block.lang} code={block.code} />;
    case "paragraph":
      return <p key={key}>{inline(block.text)}</p>;
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return <List key={key}>{block.items.map((item, i) => <li key={i}>{inline(item)}</li>)}</List>;
    }
    case "table": {
      const [head, ...body] = block.rows;
      return (
        <div key={key} className="docs__table">
          <table>
            <thead><tr>{head.map((c, i) => <th key={i}>{inline(c)}</th>)}</tr></thead>
            <tbody>{body.map((row, i) => <tr key={i}>{row.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    }
    default:
      return null;
  }
}
