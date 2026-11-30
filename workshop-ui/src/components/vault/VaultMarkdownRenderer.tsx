import { useMemo, type ReactNode } from "react";
import type { VaultArticle } from "@/types/workshop";

export interface VaultMarkdownRendererProps {
  content: string;
  articles: VaultArticle[];
  onSelectSlug?: (slug: string) => void;
  darkMode?: boolean;
  compact?: boolean;
}

function normalizeLookup(value: string): string {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\.md$/i, "")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

function stripLeadingFrontmatter(raw: string): string {
  const normalized = String(raw || "").replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n[\s\S]*?\n---\n?/);
  return match ? normalized.slice(match[0].length).trimStart() : normalized;
}

type MdBlock =
  | { kind: "heading"; level: 1 | 2 | 3 | 4; text: string }
  | { kind: "hr" }
  | { kind: "code"; lang: string; code: string }
  | { kind: "blockquote"; lines: string[] }
  | { kind: "table"; headers: string[]; rows: string[][] }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "paragraph"; text: string };

function isTableRow(line: string): boolean {
  const t = line.trim();
  return t.startsWith("|") && t.endsWith("|") && t.length >= 3;
}

function isTableSeparator(line: string): boolean {
  const t = line.trim();
  return /^\|?[\s:|-]+\|?$/.test(t) && t.includes("-");
}

function splitTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function parseMarkdownBlocks(raw: string): MdBlock[] {
  const body = stripLeadingFrontmatter(raw);
  const lines = body.split("\n");
  const blocks: MdBlock[] = [];

  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith("```")) {
        i += 1;
      }
      blocks.push({ kind: "code", lang, code: codeLines.join("\n") });
      continue;
    }

    // Horizontal rule
    if (/^(?:---+|___+|\*\*\*+)$/.test(trimmed)) {
      blocks.push({ kind: "hr" });
      i += 1;
      continue;
    }

    // Headings (# .. ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4;
      blocks.push({ kind: "heading", level, text: headingMatch[2].trim() });
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ kind: "blockquote", lines: quoteLines });
      continue;
    }

    // Markdown pipe table
    if (isTableRow(rawLine) && i + 1 < lines.length && isTableRow(lines[i + 1])) {
      const tableLines: string[] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        tableLines.push(lines[i]);
        i += 1;
      }
      if (tableLines.length >= 2) {
        const headers = splitTableCells(tableLines[0]);
        const hasSep = isTableSeparator(tableLines[1]);
        const rows = tableLines.slice(hasSep ? 2 : 1).map(splitTableCells);
        blocks.push({ kind: "table", headers, rows });
        continue;
      }
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ""));
        i += 1;
      }
      blocks.push({ kind: "ul", items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push({ kind: "ol", items });
      continue;
    }

    // Paragraph (consume consecutive plain lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (
        !curTrim ||
        curTrim.startsWith("```") ||
        /^(#{1,4})\s+/.test(curTrim) ||
        /^(?:---+|___+|\*\*\*+)$/.test(curTrim) ||
        curTrim.startsWith(">") ||
        (isTableRow(cur) && i + 1 < lines.length && isTableRow(lines[i + 1])) ||
        /^\s*[-*+]\s+/.test(cur) ||
        /^\s*\d+\.\s+/.test(cur)
      ) {
        break;
      }
      paraLines.push(curTrim);
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ kind: "paragraph", text: paraLines.join(" ") });
    } else {
      i += 1;
    }
  }

  return blocks;
}

export function VaultMarkdownRenderer({
  content,
  articles,
  onSelectSlug,
  darkMode = false,
  compact = false,
}: VaultMarkdownRendererProps) {
  const articleLookup = useMemo(() => {
    const map = new Map<string, VaultArticle>();
    for (const art of articles) {
      map.set(art.slug.toLowerCase(), art);
      map.set(normalizeLookup(art.slug), art);
      map.set(normalizeLookup(art.title), art);
    }
    return map;
  }, [articles]);

  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);

  const styles = darkMode
    ? {
        heading: "text-[#F2F4EE]",
        text: "text-[#D3DACD]",
        strong: "text-[#F2F4EE]",
        codeInline: "border-[#2A3427] bg-[#161D14] text-[#CBD5C0]",
        codeBlock: "border-[#232B20] bg-[#0B0F0A] text-[#D3DACD]",
        quote: "border-[#A9C23F]/60 bg-[#171E15] text-[#D3DACD]",
        hr: "border-[#232B20]",
        tableWrap: "border-[#232B20] bg-[#0B0F0A]",
        tableHead: "border-[#232B20] bg-[#161D14] text-[#F2F4EE]",
        tableRow: "border-[#232B20] text-[#D3DACD]",
        wikiLink:
          "border-[#A9C23F]/45 bg-[#1B2419] text-[#A9C23F] hover:border-[#A9C23F] hover:bg-[#243021]",
        wikiUnresolved: "border-[#2A3427] bg-[#171E15] text-[#9FA998]",
      }
    : {
        heading: "text-foreground",
        text: "text-foreground/90",
        strong: "text-foreground",
        codeInline: "border-border bg-muted/70 text-foreground",
        codeBlock: "border-border bg-muted/45 text-foreground",
        quote: "border-brand-lime bg-secondary/35 text-foreground/90",
        hr: "border-border",
        tableWrap: "border-border bg-card",
        tableHead: "border-border bg-muted/60 text-foreground",
        tableRow: "border-border text-foreground/90",
        wikiLink:
          "border-[#8DA62A]/45 bg-[#EEF3D8] text-[#3F5107] hover:border-[#6E8A12] hover:bg-[#E2EAC0]",
        wikiUnresolved: "border-border bg-muted/50 text-muted-foreground",
      };

  function renderInline(text: string, keyPrefix: string): ReactNode[] {
    const tokenRe = /(\[\[[^\]]+\]\]|`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
    const parts = String(text || "").split(tokenRe);

    return parts.map((part, idx) => {
      const key = `${keyPrefix}-${idx}`;
      if (!part) return null;

      // [[Wikilink]] or [[slug|Display Label]]
      if (part.startsWith("[[") && part.endsWith("]]") && part.length > 4) {
        const inner = part.slice(2, -2).trim();
        const [rawTarget, rawAlias] = inner.split("|");
        const targetKey = normalizeLookup(rawTarget);
        const target =
          articleLookup.get(rawTarget.trim().toLowerCase()) || articleLookup.get(targetKey);
        const label = (rawAlias || target?.title || rawTarget).trim();

        if (target && onSelectSlug) {
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectSlug(target.slug)}
              className={`mx-0.5 inline-flex items-baseline rounded-md border px-1.5 py-0.5 font-mono text-[0.85em] font-medium leading-tight transition-colors ${styles.wikiLink}`}
              title={`Dokument öffnen: ${target.title} (${target.source_file})`}
            >
              [[{label}]]
            </button>
          );
        }

        return (
          <span
            key={key}
            className={`mx-0.5 inline-flex items-baseline rounded-md border px-1.5 py-0.5 font-mono text-[0.85em] leading-tight ${styles.wikiUnresolved}`}
          >
            [[{label}]]
          </span>
        );
      }

      // Inline `code`
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return (
          <code
            key={key}
            className={`rounded border px-1 py-0.5 font-mono text-[0.88em] ${styles.codeInline}`}
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      // **bold** (may contain nested inline tokens like [[wikilinks]] or `code`)
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return (
          <strong key={key} className={`font-semibold ${styles.strong}`}>
            {renderInline(part.slice(2, -2), `${key}-b`)}
          </strong>
        );
      }

      // *italic*
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return <em key={key}>{part.slice(1, -1)}</em>;
      }

      return part;
    });
  }

  return (
    <div
      className={`${compact ? "space-y-2.5 text-xs" : "space-y-3 text-sm"} leading-relaxed ${styles.text}`}
    >
      {blocks.map((block, idx) => {
        const key = `md-blk-${idx}`;
        switch (block.kind) {
          case "heading": {
            const cls =
              block.level === 1
                ? compact
                  ? "pt-1 font-display text-base font-extrabold tracking-tight"
                  : "pt-1 font-display text-xl font-extrabold tracking-tight"
                : block.level === 2
                  ? compact
                    ? "pt-2 font-display text-sm font-bold tracking-tight"
                    : "pt-2 font-display text-base font-bold tracking-tight"
                  : block.level === 3
                    ? compact
                      ? "pt-1.5 font-display text-xs font-bold"
                      : "pt-1.5 font-display text-sm font-bold"
                    : "pt-1 font-display text-xs font-semibold uppercase tracking-wide";

            if (block.level === 1) {
              return (
                <h2 key={key} className={`${cls} ${styles.heading}`}>
                  {renderInline(block.text, key)}
                </h2>
              );
            }
            if (block.level === 2) {
              return (
                <h3 key={key} className={`${cls} ${styles.heading}`}>
                  {renderInline(block.text, key)}
                </h3>
              );
            }
            if (block.level === 3) {
              return (
                <h4 key={key} className={`${cls} ${styles.heading}`}>
                  {renderInline(block.text, key)}
                </h4>
              );
            }
            return (
              <h5 key={key} className={`${cls} ${styles.heading}`}>
                {renderInline(block.text, key)}
              </h5>
            );
          }

          case "hr":
            return <hr key={key} className={`my-2 border-t ${styles.hr}`} />;

          case "code":
            return (
              <div key={key} className={`overflow-x-auto rounded-xl border p-3 ${styles.codeBlock}`}>
                {block.lang && (
                  <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider opacity-65">
                    {block.lang}
                  </div>
                )}
                <pre className="whitespace-pre font-mono text-xs leading-relaxed">{block.code}</pre>
              </div>
            );

          case "blockquote":
            return (
              <blockquote
                key={key}
                className={`space-y-1.5 rounded-r-xl border-l-4 px-3.5 py-2.5 italic ${styles.quote}`}
              >
                {block.lines.map((line, lIdx) => (
                  <p key={`${key}-q-${lIdx}`}>{renderInline(line, `${key}-q-${lIdx}`)}</p>
                ))}
              </blockquote>
            );

          case "table":
            return (
              <div key={key} className={`overflow-x-auto rounded-xl border ${styles.tableWrap}`}>
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className={`border-b ${styles.tableHead}`}>
                      {block.headers.map((header, hIdx) => (
                        <th key={`${key}-th-${hIdx}`} className="px-3 py-2 font-semibold">
                          {renderInline(header, `${key}-th-${hIdx}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={`${key}-tr-${rIdx}`}
                        className={`border-b last:border-b-0 ${styles.tableRow}`}
                      >
                        {row.map((cell, cIdx) => (
                          <td key={`${key}-td-${rIdx}-${cIdx}`} className="px-3 py-2 align-top">
                            {renderInline(cell, `${key}-td-${rIdx}-${cIdx}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "ul":
            return (
              <ul key={key} className="list-disc space-y-1.5 pl-5">
                {block.items.map((item, itemIdx) => (
                  <li key={`${key}-li-${itemIdx}`} className="pl-0.5">
                    {renderInline(item, `${key}-li-${itemIdx}`)}
                  </li>
                ))}
              </ul>
            );

          case "ol":
            return (
              <ol key={key} className="list-decimal space-y-1.5 pl-5">
                {block.items.map((item, itemIdx) => (
                  <li key={`${key}-oli-${itemIdx}`} className="pl-0.5">
                    {renderInline(item, `${key}-oli-${itemIdx}`)}
                  </li>
                ))}
              </ol>
            );

          case "paragraph":
            return (
              <p key={key} className="break-words">
                {renderInline(block.text, key)}
              </p>
            );
        }
      })}
    </div>
  );
}
