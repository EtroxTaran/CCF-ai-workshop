import { useMemo, useState, type ReactNode } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import type { VaultArticle } from "@/types/workshop";

export interface VaultMarkdownRendererProps {
  content: string;
  articles: VaultArticle[];
  onSelectSlug?: (slug: string) => void;
  darkMode?: boolean;
  compact?: boolean;
  stripLeadingH1?: boolean;
}

export interface MarkdownHeading {
  id: string;
  level: 1 | 2 | 3 | 4;
  text: string;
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

function stripMarkdownDecorators(text: string): string {
  return String(text || "")
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_m, target, alias) =>
      String(alias || target || "").trim()
    )
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim();
}

function slugifyHeading(text: string): string {
  const plain = normalizeLookup(stripMarkdownDecorators(text))
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `vault-h-${plain || "abschnitt"}`;
}

function stripLeadingFrontmatter(raw: string): string {
  const normalized = String(raw || "").replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n[\s\S]*?\n---\n?/);
  return match ? normalized.slice(match[0].length).trimStart() : normalized;
}

type ListItemSpec = {
  text: string;
  depth: number;
};

type MdBlock =
  | { kind: "heading"; id: string; level: 1 | 2 | 3 | 4; text: string }
  | { kind: "hr" }
  | { kind: "code"; lang: string; code: string }
  | { kind: "blockquote"; lines: string[]; calloutKind?: string; calloutTitle?: string }
  | { kind: "table"; headers: string[]; rows: string[][] }
  | { kind: "ul"; items: ListItemSpec[] }
  | { kind: "ol"; items: ListItemSpec[] }
  | { kind: "paragraph"; text: string };

function isTableRow(line: string): boolean {
  const t = line.trim();
  return t.startsWith("|") && t.endsWith("|") && t.length >= 3;
}

function isTableSeparator(line: string): boolean {
  const t = line.trim();
  return /^\|?[\s:|-]+\|?$/.test(t) && t.includes("-");
}

/**
 * Splits a Markdown table row into trimmed cells while preserving `|` inside
 * `[[slug|Label]]` wikilinks, `` `code` `` spans, and `\|` escapes.
 */
function splitTableCells(line: string): string[] {
  let inner = line.trim();
  if (inner.startsWith("|")) inner = inner.slice(1);
  if (inner.endsWith("|") && !inner.endsWith("\\|")) inner = inner.slice(0, -1);

  const cells: string[] = [];
  let cur = "";
  let wikiDepth = 0;
  let inCode = false;

  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    const next = inner[i + 1];

    if (ch === "\\" && next === "|") {
      cur += "|";
      i += 1;
      continue;
    }

    if (ch === "`") {
      inCode = !inCode;
      cur += ch;
      continue;
    }

    if (!inCode && ch === "[" && next === "[") {
      wikiDepth += 1;
      cur += "[[";
      i += 1;
      continue;
    }

    if (!inCode && wikiDepth > 0 && ch === "]" && next === "]") {
      wikiDepth = Math.max(0, wikiDepth - 1);
      cur += "]]";
      i += 1;
      continue;
    }

    if (ch === "|" && wikiDepth === 0 && !inCode) {
      cells.push(cur.trim());
      cur = "";
      continue;
    }

    cur += ch;
  }

  cells.push(cur.trim());
  return cells;
}

function parseMarkdownBlocks(raw: string, stripLeadingH1 = false): MdBlock[] {
  const body = stripLeadingFrontmatter(raw);
  const lines = body.split("\n");
  const blocks: MdBlock[] = [];
  const usedHeadingIds = new Map<string, number>();

  const nextHeadingId = (text: string): string => {
    const base = slugifyHeading(text);
    const seen = usedHeadingIds.get(base) || 0;
    usedHeadingIds.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen + 1}`;
  };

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
      const text = headingMatch[2].trim();
      if (stripLeadingH1 && blocks.length === 0 && level === 1) {
        i += 1;
        continue;
      }
      blocks.push({ kind: "heading", id: nextHeadingId(text), level, text });
      i += 1;
      continue;
    }

    // Blockquote & Obsidian Callouts (> [!NOTE] ...)
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      const firstLine = quoteLines[0] || "";
      const calloutMatch = firstLine.match(/^\[!(NOTE|TIP|INFO|WARNING|IMPORTANT|CAUTION)\]\s*(.*)$/i);
      if (calloutMatch) {
        const calloutKind = calloutMatch[1].toUpperCase();
        const calloutTitle = calloutMatch[2].trim() || calloutKind;
        blocks.push({
          kind: "blockquote",
          lines: quoteLines.slice(1),
          calloutKind,
          calloutTitle,
        });
      } else {
        blocks.push({ kind: "blockquote", lines: quoteLines });
      }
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

    // Unordered list (preserving indentation depth)
    if (/^\s*[-*+]\s+/.test(rawLine)) {
      const items: ListItemSpec[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const m = lines[i].match(/^(\s*)[-*+]\s+(.*)$/);
        if (m) {
          const spaces = m[1].replace(/\t/g, "  ").length;
          items.push({ text: m[2].trim(), depth: Math.min(3, Math.floor(spaces / 2)) });
        }
        i += 1;
      }
      blocks.push({ kind: "ul", items });
      continue;
    }

    // Ordered list (preserving indentation depth)
    if (/^\s*\d+\.\s+/.test(rawLine)) {
      const items: ListItemSpec[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const m = lines[i].match(/^(\s*)\d+\.\s+(.*)$/);
        if (m) {
          const spaces = m[1].replace(/\t/g, "  ").length;
          items.push({ text: m[2].trim(), depth: Math.min(3, Math.floor(spaces / 2)) });
        }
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

export function extractMarkdownHeadings(
  raw: string,
  stripLeadingH1 = false
): MarkdownHeading[] {
  const blocks = parseMarkdownBlocks(raw, stripLeadingH1);
  const headings: MarkdownHeading[] = [];
  for (const blk of blocks) {
    if (blk.kind === "heading") {
      headings.push({
        id: blk.id,
        level: blk.level,
        text: stripMarkdownDecorators(blk.text),
      });
    }
  }
  return headings;
}

function isSafeHttpUrl(url: string): boolean {
  return /^https?:\/\/\S+$/i.test(url.trim());
}

function CodeBlockCard({
  lang,
  code,
  darkMode,
  codeBlockClass,
}: {
  lang: string;
  code: string;
  darkMode: boolean;
  codeBlockClass: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopyCode() {
    let ok = false;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(code);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  }

  return (
    <div className={`overflow-hidden rounded-xl border ${codeBlockClass}`}>
      <div
        className={`flex items-center justify-between border-b px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider ${
          darkMode
            ? "border-[#232B20] bg-[#141A12] text-[#9FA998]"
            : "border-border bg-muted/60 text-muted-foreground"
        }`}
      >
        <span>{lang || "Code"}</span>
        <button
          type="button"
          onClick={handleCopyCode}
          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-sans text-[11px] normal-case transition-colors ${
            darkMode ? "hover:bg-[#1B2419] hover:text-[#F2F4EE]" : "hover:bg-background hover:text-foreground"
          }`}
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          <span>{copied ? "Kopiert" : "Kopieren"}</span>
        </button>
      </div>
      <div className="overflow-x-auto p-3">
        <pre className="whitespace-pre font-mono text-xs leading-relaxed">{code}</pre>
      </div>
    </div>
  );
}

export function VaultMarkdownRenderer({
  content,
  articles,
  onSelectSlug,
  darkMode = false,
  compact = false,
  stripLeadingH1 = false,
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

  const blocks = useMemo(
    () => parseMarkdownBlocks(content, stripLeadingH1),
    [content, stripLeadingH1]
  );

  const styles = darkMode
    ? {
        heading: "text-[#F2F4EE]",
        headingBorder: "border-[#232B20]",
        text: "text-[#D3DACD]",
        strong: "text-[#F2F4EE]",
        codeInline: "border-[#2A3427] bg-[#161D14] text-[#CBD5C0]",
        codeBlock: "border-[#232B20] bg-[#0B0F0A] text-[#D3DACD]",
        quote: "border-[#A9C23F]/60 bg-[#171E15] text-[#D3DACD]",
        calloutWarn: "border-amber-400/70 bg-amber-950/35 text-amber-100",
        calloutNote: "border-[#A9C23F]/70 bg-[#171E15] text-[#E6ECE0]",
        hr: "border-[#232B20]",
        tableWrap: "border-[#232B20] bg-[#0E130D]",
        tableHead: "border-[#232B20] bg-[#161D14] text-[#F2F4EE]",
        tableRow: "border-[#232B20] text-[#D3DACD] even:bg-[#131811] hover:bg-[#1A2117]",
        wikiLink:
          "text-[#A9C23F] underline decoration-[#A9C23F]/45 decoration-[1.5px] underline-offset-4 hover:decoration-[#A9C23F] hover:text-[#C5DC64]",
        wikiUnresolved:
          "text-[#9FA998] underline decoration-dashed decoration-[#4D5748] underline-offset-4",
        extLink:
          "text-[#A9C23F] underline decoration-[#A9C23F]/45 underline-offset-4 hover:decoration-[#A9C23F]",
      }
    : {
        heading: "text-foreground",
        headingBorder: "border-border",
        text: "text-foreground/90",
        strong: "text-foreground",
        codeInline: "border-border bg-muted/70 text-foreground",
        codeBlock: "border-border bg-muted/35 text-foreground",
        quote: "border-brand-lime bg-secondary/35 text-foreground/90",
        calloutWarn: "border-amber-500 bg-amber-50/80 text-amber-950",
        calloutNote: "border-[#6E8A12] bg-[#F2F5E6] text-foreground",
        hr: "border-border",
        tableWrap: "border-border bg-card shadow-2xs",
        tableHead: "border-border bg-muted/70 text-foreground",
        tableRow: "border-border text-foreground/90 even:bg-muted/20 hover:bg-[#F5F8E9]/60",
        wikiLink:
          "text-[#495C0A] underline decoration-[#8DA62A]/60 decoration-[1.5px] underline-offset-4 hover:text-[#2F3E05] hover:decoration-[#6E8A12]",
        wikiUnresolved:
          "text-muted-foreground underline decoration-dashed decoration-border underline-offset-4",
        extLink:
          "text-[#495C0A] underline decoration-[#8DA62A]/55 underline-offset-4 hover:text-[#2F3E05] hover:decoration-[#6E8A12]",
      };

  function resolveWikilinkTarget(rawInner: string): {
    target: VaultArticle | undefined;
    label: string;
  } {
    const [rawTarget, rawAlias] = rawInner.split("|");
    const targetKey = normalizeLookup(rawTarget);
    const target =
      articleLookup.get(rawTarget.trim().toLowerCase()) || articleLookup.get(targetKey);
    const label = (rawAlias || target?.title || rawTarget).trim();
    return { target, label };
  }

  function renderWikilinkButton(inner: string, key: string): ReactNode {
    const { target, label } = resolveWikilinkTarget(inner);
    if (target && onSelectSlug) {
      return (
        <button
          key={key}
          type="button"
          onClick={() => onSelectSlug(target.slug)}
          className={`inline cursor-pointer rounded-sm px-0.5 font-medium transition-colors ${styles.wikiLink}`}
          title={`Dokument öffnen: ${target.title} (${target.source_file})`}
        >
          {label}
        </button>
      );
    }
    return (
      <span key={key} className={`inline px-0.5 ${styles.wikiUnresolved}`}>
        [[{label}]]
      </span>
    );
  }

  function renderInline(text: string, keyPrefix: string): ReactNode[] {
    const tokenRe =
      /(`\[\[[^\]]+\]\]`|\[\[[^\]]+\]\]|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>()]+|`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
    const parts = String(text || "").split(tokenRe);

    return parts.map((part, idx) => {
      const key = `${keyPrefix}-${idx}`;
      if (!part) return null;

      // Backtick-wrapped [[slug]] -> clickable if it resolves to a known Vault note
      if (part.startsWith("`[[") && part.endsWith("]]`") && part.length > 6) {
        const inner = part.slice(3, -3).trim();
        const { target } = resolveWikilinkTarget(inner);
        if (target && onSelectSlug) {
          return renderWikilinkButton(inner, key);
        }
        return (
          <code
            key={key}
            className={`rounded border px-1 py-0.5 font-mono text-[0.86em] ${styles.codeInline}`}
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      // [[Wikilink]] or [[slug|Display Label]]
      if (part.startsWith("[[") && part.endsWith("]]") && part.length > 4) {
        return renderWikilinkButton(part.slice(2, -2).trim(), key);
      }

      // Markdown link [label](https://...)
      const mdLinkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (mdLinkMatch && isSafeHttpUrl(mdLinkMatch[2])) {
        return (
          <a
            key={key}
            href={mdLinkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-baseline gap-0.5 font-medium ${styles.extLink}`}
          >
            <span>{mdLinkMatch[1]}</span>
            <ExternalLink className="inline h-3 w-3 shrink-0 opacity-75" />
          </a>
        );
      }

      // Bare safe URL https://...
      if (/^https?:\/\/\S+$/.test(part)) {
        const cleanUrl = part.replace(/[.,;:!?)]+$/, "");
        const trailing = part.slice(cleanUrl.length);
        if (isSafeHttpUrl(cleanUrl)) {
          return (
            <span key={key}>
              <a
                href={cleanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`break-all font-medium ${styles.extLink}`}
              >
                {cleanUrl}
              </a>
              {trailing}
            </span>
          );
        }
      }

      // Inline `code`
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return (
          <code
            key={key}
            className={`rounded border px-1 py-0.5 font-mono text-[0.86em] ${styles.codeInline}`}
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      // **bold**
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
      className={`${
        compact ? "space-y-2.5 text-xs leading-relaxed" : "space-y-4 text-[15px] leading-[1.72]"
      } ${styles.text}`}
    >
      {blocks.map((block, idx) => {
        const key = `md-blk-${idx}`;
        switch (block.kind) {
          case "heading": {
            const cls =
              block.level === 1
                ? compact
                  ? "pt-1 font-display text-base font-extrabold tracking-tight"
                  : `mt-7 border-b pb-2 font-display text-xl font-extrabold tracking-tight ${styles.headingBorder}`
                : block.level === 2
                  ? compact
                    ? "pt-2 font-display text-sm font-bold tracking-tight"
                    : `mt-7 border-b pb-1.5 font-display text-lg font-bold tracking-tight ${styles.headingBorder}`
                  : block.level === 3
                    ? compact
                      ? "pt-1.5 font-display text-xs font-bold"
                      : "mt-5 font-display text-base font-bold tracking-tight"
                    : "mt-4 font-display text-xs font-bold uppercase tracking-wide";

            if (block.level === 1) {
              return (
                <h2 key={key} id={block.id} className={`scroll-mt-6 ${cls} ${styles.heading}`}>
                  {renderInline(block.text, key)}
                </h2>
              );
            }
            if (block.level === 2) {
              return (
                <h3 key={key} id={block.id} className={`scroll-mt-6 ${cls} ${styles.heading}`}>
                  {renderInline(block.text, key)}
                </h3>
              );
            }
            if (block.level === 3) {
              return (
                <h4 key={key} id={block.id} className={`scroll-mt-6 ${cls} ${styles.heading}`}>
                  {renderInline(block.text, key)}
                </h4>
              );
            }
            return (
              <h5 key={key} id={block.id} className={`scroll-mt-6 ${cls} ${styles.heading}`}>
                {renderInline(block.text, key)}
              </h5>
            );
          }

          case "hr":
            return <hr key={key} className={`my-4 border-t ${styles.hr}`} />;

          case "code":
            return (
              <CodeBlockCard
                key={key}
                lang={block.lang}
                code={block.code}
                darkMode={darkMode}
                codeBlockClass={styles.codeBlock}
              />
            );

          case "blockquote": {
            if (block.calloutKind) {
              const isWarn =
                block.calloutKind === "WARNING" || block.calloutKind === "CAUTION";
              return (
                <div
                  key={key}
                  className={`space-y-1.5 rounded-r-xl border-l-4 px-4 py-3 ${
                    isWarn ? styles.calloutWarn : styles.calloutNote
                  }`}
                >
                  <div className="font-mono text-[11px] font-bold uppercase tracking-wider opacity-85">
                    {block.calloutTitle || block.calloutKind}
                  </div>
                  {block.lines.map((line, lIdx) => (
                    <p key={`${key}-q-${lIdx}`} className="leading-relaxed">
                      {renderInline(line, `${key}-q-${lIdx}`)}
                    </p>
                  ))}
                </div>
              );
            }
            return (
              <blockquote
                key={key}
                className={`space-y-1.5 rounded-r-xl border-l-4 px-4 py-3 italic ${styles.quote}`}
              >
                {block.lines.map((line, lIdx) => (
                  <p key={`${key}-q-${lIdx}`}>{renderInline(line, `${key}-q-${lIdx}`)}</p>
                ))}
              </blockquote>
            );
          }

          case "table":
            return (
              <div key={key} className={`overflow-x-auto rounded-xl border ${styles.tableWrap}`}>
                <table className="min-w-full border-collapse text-left text-[12.5px]">
                  <thead>
                    <tr className={`border-b ${styles.tableHead}`}>
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={`${key}-th-${hIdx}`}
                          className="px-3 py-2 font-semibold align-bottom leading-snug"
                        >
                          {renderInline(header, `${key}-th-${hIdx}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={`${key}-tr-${rIdx}`}
                        className={`border-b last:border-b-0 transition-colors ${styles.tableRow}`}
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={`${key}-td-${rIdx}-${cIdx}`}
                            className="px-3 py-2 align-top leading-snug"
                          >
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
                  <li
                    key={`${key}-li-${itemIdx}`}
                    className={`pl-0.5 ${
                      item.depth === 1
                        ? "ml-4 list-[circle]"
                        : item.depth >= 2
                          ? "ml-8 list-[square]"
                          : ""
                    }`}
                  >
                    {renderInline(item.text, `${key}-li-${itemIdx}`)}
                  </li>
                ))}
              </ul>
            );

          case "ol":
            return (
              <ol key={key} className="list-decimal space-y-1.5 pl-5">
                {block.items.map((item, itemIdx) => (
                  <li
                    key={`${key}-oli-${itemIdx}`}
                    className={`pl-0.5 ${item.depth === 1 ? "ml-4" : item.depth >= 2 ? "ml-8" : ""}`}
                  >
                    {renderInline(item.text, `${key}-oli-${itemIdx}`)}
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
