export const MAX_SAFE_CLIPBOARD_CHARS = 7500;
export const MAX_M365_COPILOT_CHARS = 3800;

interface ExpressSection {
  slug: string;
  header: string;
  body: string;
  block: string;
}

const GENERIC_SECTION_HEADER_RE = /^===\s*.+?\s*===\s*$/;
const SLUG_FIRST_HEADER_RE =
  /^===\s*(?:[^=\r\n]*\/)?([a-z0-9äöüß_-]+)(?:\.md)?(?:\s+(?:\([^=\r\n]*\)|·[^=\r\n]*))?\s*===\s*$/i;
const TITLE_WITH_PARENS_SLUG_RE =
  /^===\s*.+?\(([a-z0-9äöüß_-]+)\.md\)\s*===\s*$/i;

function extractSlugFromHeader(line: string): string {
  const m1 = line.match(SLUG_FIRST_HEADER_RE);
  if (m1) return m1[1].toLowerCase();
  const m2 = line.match(TITLE_WITH_PARENS_SLUG_RE);
  if (m2) return m2[1].toLowerCase();
  return "";
}

function parseExpressSections(expressContent: string): ExpressSection[] {
  const raw = String(expressContent || "").trim();
  if (!raw) return [];
  const lines = raw.split(/\r?\n/);
  const sections: ExpressSection[] = [];
  let currentSlug = "";
  let currentHeader = "";
  let currentBodyLines: string[] = [];

  for (const line of lines) {
    const slug = extractSlugFromHeader(line);
    if (slug || GENERIC_SECTION_HEADER_RE.test(line)) {
      if (currentHeader || currentBodyLines.length > 0) {
        const body = currentBodyLines.join("\n").trim();
        const block = currentHeader ? (body ? `${currentHeader}\n${body}` : currentHeader) : body;
        if (block.length > 0) {
          sections.push({
            slug: currentSlug,
            header: currentHeader,
            body,
            block,
          });
        }
      }
      currentSlug = slug;
      currentHeader = line.trim();
      currentBodyLines = [];
    } else {
      currentBodyLines.push(line);
    }
  }

  if (currentHeader || currentBodyLines.length > 0) {
    const body = currentBodyLines.join("\n").trim();
    const block = currentHeader ? (body ? `${currentHeader}\n${body}` : currentHeader) : body;
    if (block.length > 0) {
      sections.push({
        slug: currentSlug,
        header: currentHeader,
        body,
        block,
      });
    }
  }

  return sections;
}

export interface CompactSliceResult {
  text: string;
  charCount: number;
  originalCharCount: number;
  wasTrimmed: boolean;
  matchedSlugs: string[];
  missingSlugs: string[];
}

/**
 * Slices an express-package string (with `=== slug.md ===` sections) down to the requested slugs
 * and reports exact trimmed character counts as well as matched/missing slugs.
 * Returns `text: ""` if target slugs were specified and none matched (preventing silent full-pack fallback).
 */
export function sliceExpressBySlugsWithStats(
  expressContent: string,
  slugs: string[],
  maxChars: number = MAX_SAFE_CLIPBOARD_CHARS
): CompactSliceResult {
  const raw = String(expressContent || "").trim();
  if (!raw) {
    return {
      text: "",
      charCount: 0,
      originalCharCount: 0,
      wasTrimmed: false,
      matchedSlugs: [],
      missingSlugs: [],
    };
  }

  const orderedTargets = slugs
    .map((s) => String(s || "").trim().toLowerCase().replace(/\.md$/, ""))
    .filter(Boolean);
  const normalizedTarget = new Set(orderedTargets);

  if (normalizedTarget.size === 0) {
    const text = compactToCharLimit(raw, maxChars);
    return {
      text,
      charCount: text.length,
      originalCharCount: raw.length,
      wasTrimmed: text.length < raw.length,
      matchedSlugs: [],
      missingSlugs: [],
    };
  }

  const sections = parseExpressSections(raw);
  if (sections.length === 0) {
    const text = compactToCharLimit(raw, maxChars);
    return {
      text,
      charCount: text.length,
      originalCharCount: raw.length,
      wasTrimmed: text.length < raw.length,
      matchedSlugs: [],
      missingSlugs: orderedTargets,
    };
  }

  const matched = sections.filter((s) => s.slug && normalizedTarget.has(s.slug));
  const matchedSet = new Set(matched.map((s) => s.slug));
  const missingSlugs = orderedTargets.filter((s) => !matchedSet.has(s));

  if (matched.length === 0) {
    // Do NOT silently fall back to the full express pack when requested slugs do not match
    return {
      text: "",
      charCount: 0,
      originalCharCount: raw.length,
      wasTrimmed: false,
      matchedSlugs: [],
      missingSlugs: orderedTargets,
    };
  }

  const selected = matched.map((s) => s.block).join("\n\n");
  const text = compactToCharLimit(selected, maxChars);
  return {
    text,
    charCount: text.length,
    originalCharCount: selected.length,
    wasTrimmed: text.length < selected.length,
    matchedSlugs: matched.map((s) => s.slug),
    missingSlugs,
  };
}

/**
 * Slices an express-package string (with `=== slug.md ===` sections) down to the requested slugs.
 * Preserves section order from the express package and guarantees <= maxChars.
 * Returns `""` if target slugs were provided and none matched.
 */
export function sliceExpressBySlugs(
  expressContent: string,
  slugs: string[],
  maxChars: number = MAX_SAFE_CLIPBOARD_CHARS
): string {
  return sliceExpressBySlugsWithStats(expressContent, slugs, maxChars).text;
}

function isPrimaryFocusLine(line: string, normalizedSlugs: string[]): boolean {
  const bulletMatch = line.match(/^\s*-\s*\[\[([^\]|#]+)(?:[|#\]])/i);
  if (bulletMatch) {
    return normalizedSlugs.includes(bulletMatch[1].trim().toLowerCase());
  }
  const low = line.toLowerCase();
  return normalizedSlugs.some(
    (slug) =>
      low.includes(`[[${slug}|`) || low.includes(`[[${slug}]`) || low.includes(`[[${slug}#`)
  );
}

function shortenIndexEntryLine(line: string): string {
  // Keep bullet + [[wikilink|title]] + optional *(status)*, drop verbose description tail if needed
  const dashIdx = line.indexOf(" — ");
  if (dashIdx > 0) {
    return line.slice(0, dashIdx).trimEnd();
  }
  return line;
}

function stripIndexMetadataTail(line: string): string {
  return shortenIndexEntryLine(line)
    .replace(/\s*\*\([^)]*(?:\([^)]*\)[^)]*)?\)\*\s*$/g, "")
    .replace(/\s*\([^)]*\)\s*$/g, "")
    .trimEnd();
}

/**
 * Compacts a Stage-3 `_index.md` string to fit cleanly within `maxChars` (default 900)
 * while preserving the root heading, relevant section headers, and all focus-article `[[wikilinks]]`.
 */
export function buildCompactIndex(
  rawIndexMd: string,
  focusSlugs: string[],
  maxChars: number = 900
): string {
  const raw = String(rawIndexMd || "").trim();
  if (!raw) return "";
  if (raw.length <= maxChars) return raw;

  const normalizedSlugs = focusSlugs
    .map((s) => String(s || "").trim().toLowerCase().replace(/\.md$/, ""))
    .filter(Boolean);

  const lines = raw.split(/\r?\n/);

  // Group focus lines under their nearest preceding headings so empty sections are omitted
  let mainTitle = "";
  let pendingH2 = "";
  let pendingH3 = "";
  const selectedLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith("# ")) {
      if (!mainTitle) {
        mainTitle = trimmed;
        selectedLines.push(trimmed);
      }
      continue;
    }
    if (trimmed.startsWith("## ")) {
      pendingH2 = trimmed;
      pendingH3 = "";
      continue;
    }
    if (trimmed.startsWith("### ")) {
      pendingH3 = trimmed;
      continue;
    }
    if (isPrimaryFocusLine(trimmed, normalizedSlugs)) {
      if (pendingH2) {
        selectedLines.push(pendingH2);
        pendingH2 = "";
      }
      if (pendingH3) {
        selectedLines.push(pendingH3);
        pendingH3 = "";
      }
      selectedLines.push(trimmed);
    }
  }

  if (selectedLines.length <= 1) {
    return compactToCharLimit(raw, maxChars);
  }

  const fullJoined = selectedLines.join("\n");
  if (fullJoined.length <= maxChars) {
    return fullJoined;
  }

  // Tier 1: Strip verbose descriptions after ` — ` so focus wikilinks fit inside maxChars
  const compactLines = selectedLines.map((l) =>
    l.startsWith("#") ? l : shortenIndexEntryLine(l)
  );
  const compactJoined = compactLines.join("\n");
  if (compactJoined.length <= maxChars) {
    return compactJoined;
  }

  // Tier 2: Also strip trailing *(status)* / (category) metadata tails
  const minimalLines = selectedLines.map((l) =>
    l.startsWith("#") ? l : stripIndexMetadataTail(l)
  );
  const minimalJoined = minimalLines.join("\n");
  if (minimalJoined.length <= maxChars) {
    return minimalJoined;
  }

  // Tier 3: Collapse `### ` subheaders if still above maxChars
  const noH3Joined = minimalLines.filter((l) => !l.startsWith("### ")).join("\n");
  if (noH3Joined.length <= maxChars) {
    return noH3Joined;
  }

  return compactToCharLimit(noH3Joined, maxChars);
}

function stripDanglingBacktick(text: string): string {
  const backtickCount = (text.match(/`/g) || []).length;
  if (backtickCount % 2 === 1) {
    const lastTick = text.lastIndexOf("`");
    if (lastTick >= 0) {
      return text.slice(0, lastTick).trimEnd();
    }
  }
  return text;
}

function buildCompactFooter(finalLen: number, origLen: number): string {
  return `\n… [Kompakt gekürzt auf ${finalLen} von ${origLen} Zeichen für Web-Chat]`;
}

function stabilizeWithFooter(cleanBody: string, origLen: number, maxChars: number): string {
  let totalLen = cleanBody.length + buildCompactFooter(cleanBody.length, origLen).length;
  for (let i = 0; i < 3; i++) {
    totalLen = cleanBody.length + buildCompactFooter(totalLen, origLen).length;
  }
  const footer = buildCompactFooter(totalLen, origLen);
  if (cleanBody.length + footer.length <= maxChars) {
    return `${cleanBody}${footer}`;
  }
  const allowedBody = Math.max(0, maxChars - footer.length);
  const trimmedBody = stripDanglingBacktick(cleanBody.slice(0, allowedBody).trimEnd());
  return `${trimmedBody}${footer}`.slice(0, maxChars);
}

function trimBodyCleanly(body: string, budget: number): string {
  if (budget <= 0) return "";
  if (body.length <= budget) return body;

  const ellipsis = budget > 12 ? "…" : "";
  const sliceLimit = Math.max(0, budget - ellipsis.length);
  const slice = body.slice(0, sliceLimit);
  const lastNewline = slice.lastIndexOf("\n");
  const lastSpace = slice.lastIndexOf(" ");
  const cutPoint =
    lastNewline > sliceLimit * 0.55
      ? lastNewline
      : lastSpace > sliceLimit * 0.45
        ? lastSpace
        : sliceLimit;
  const clean = stripDanglingBacktick(slice.slice(0, cutPoint).trimEnd());

  if (clean) {
    return `${clean}${ellipsis}`.slice(0, budget);
  }
  return stripDanglingBacktick(body.slice(0, budget));
}

function trimSectionToBudget(section: ExpressSection, budget: number): string {
  if (section.block.length <= budget) {
    return section.block;
  }
  if (!section.header) {
    return trimBodyCleanly(section.body, budget);
  }

  let chosenHeader = section.header;
  if (budget < 360 && section.slug) {
    const shortHeader = `=== ${section.slug}.md ===`;
    if (shortHeader.length < chosenHeader.length) {
      chosenHeader = shortHeader;
    }
  }

  if (chosenHeader.length >= budget) {
    return chosenHeader.slice(0, budget).trimEnd();
  }

  const cleanedBody = section.body
    .replace(/\n*\[Quelle:\s*[^\]\r\n]+\]\s*$/i, "")
    .trim();
  const bodyBudget = budget - chosenHeader.length - 1;
  if (bodyBudget <= 8 || !cleanedBody) {
    return chosenHeader;
  }

  const trimmedBody = trimBodyCleanly(cleanedBody, bodyBudget);
  return trimmedBody ? `${chosenHeader}\n${trimmedBody}` : chosenHeader;
}

function compactSectionsProportionally(str: string, maxChars: number): string | null {
  const lines = str.split(/\r?\n/);
  const preambleLines: string[] = [];
  const sections: ExpressSection[] = [];
  let inSections = false;
  let currentSlug = "";
  let currentHeader = "";
  let currentBodyLines: string[] = [];

  for (const line of lines) {
    const slug = extractSlugFromHeader(line);
    if (slug || GENERIC_SECTION_HEADER_RE.test(line)) {
      if (!inSections) {
        inSections = true;
      } else {
        const body = currentBodyLines.join("\n").trim();
        const block = body ? `${currentHeader}\n${body}` : currentHeader;
        sections.push({ slug: currentSlug, header: currentHeader, body, block });
      }
      currentSlug = slug;
      currentHeader = line.trim();
      currentBodyLines = [];
    } else if (!inSections) {
      preambleLines.push(line);
    } else {
      currentBodyLines.push(line);
    }
  }

  if (inSections && currentHeader) {
    const body = currentBodyLines.join("\n").trim();
    const block = body ? `${currentHeader}\n${body}` : currentHeader;
    sections.push({ slug: currentSlug, header: currentHeader, body, block });
  }

  if (sections.length < 2) {
    return null;
  }

  const footerReserve = 82;
  const joinOverhead = (sections.length - 1) * 2;
  const minPerSection = 60;
  const minTotalSections = sections.length * minPerSection;

  let preamble = preambleLines.join("\n").trim();
  if (maxChars <= footerReserve + joinOverhead + minTotalSections) {
    return null;
  }

  const maxPreambleAllowed =
    maxChars - footerReserve - joinOverhead - minTotalSections - (preamble ? 2 : 0);
  if (preamble.length > maxPreambleAllowed) {
    preamble = trimBodyCleanly(preamble, Math.max(0, maxPreambleAllowed));
  }

  const preambleBlockLen = preamble ? preamble.length + 2 : 0;
  const sectionsBudget = maxChars - preambleBlockLen - footerReserve - joinOverhead;
  if (sectionsBudget < minTotalSections) {
    return null;
  }

  // Water-filling allocation: short sections stay intact, longer ones share remaining budget proportionally
  const allocations = new Array<number>(sections.length).fill(0);
  let remainingBudget = sectionsBudget;
  let remainingIndices = sections.map((_, idx) => idx);

  while (remainingIndices.length > 0) {
    const fairShare = Math.floor(remainingBudget / remainingIndices.length);
    const fitsCompletely = remainingIndices.filter(
      (idx) => sections[idx].block.length <= fairShare
    );
    if (fitsCompletely.length === 0) {
      const rem = remainingBudget - fairShare * remainingIndices.length;
      remainingIndices.forEach((idx, pos) => {
        allocations[idx] = fairShare + (pos < rem ? 1 : 0);
      });
      break;
    }
    const fitSet = new Set(fitsCompletely);
    for (const idx of fitsCompletely) {
      allocations[idx] = sections[idx].block.length;
      remainingBudget -= sections[idx].block.length;
    }
    remainingIndices = remainingIndices.filter((idx) => !fitSet.has(idx));
  }

  const compactedBlocks = sections.map((sec, idx) =>
    trimSectionToBudget(sec, allocations[idx])
  );
  const combinedSections = compactedBlocks.join("\n\n");
  const combinedBody = preamble ? `${preamble}\n\n${combinedSections}` : combinedSections;

  return stabilizeWithFooter(combinedBody, str.length, maxChars);
}

/**
 * Guarantees a clipboard string never exceeds `maxChars`.
 * When multiple `=== slug.md ===` sections are present, applies section-aware proportional
 * water-filling compaction so tail documents (e.g. `budget-kennzahlen-2026.md`,
 * `lieferanten-mail-notiz.md`) are never silently cut off.
 */
export function compactToCharLimit(
  text: string,
  maxChars: number = MAX_SAFE_CLIPBOARD_CHARS
): string {
  const str = String(text || "");
  if (str.length <= maxChars) return str;

  const sectionCompacted = compactSectionsProportionally(str, maxChars);
  if (sectionCompacted !== null) {
    return sectionCompacted;
  }

  const maxReserve = 82;
  const budget = Math.max(0, maxChars - maxReserve);
  if (budget <= 0) return stripDanglingBacktick(str.slice(0, maxChars));

  const slice = str.slice(0, budget);
  const lastNewline = slice.lastIndexOf("\n");
  const cutPoint = lastNewline > budget * 0.6 ? lastNewline : slice.lastIndexOf(" ");
  const clean = stripDanglingBacktick((cutPoint > 0 ? slice.slice(0, cutPoint) : slice).trimEnd());
  return stabilizeWithFooter(clean, str.length, maxChars);
}

/**
 * Compacts any prompt/pack text safely into M365 Copilot's ~4,000-character chat input ceiling.
 */
export function compactToM365Limit(
  text: string,
  maxChars: number = MAX_M365_COPILOT_CHARS
): string {
  return compactToCharLimit(text, maxChars);
}

/**
 * Builds an ultra-compact (default <= 3,800 chars) M365-Copilot-safe pack from an express bundle,
 * optionally scoped to `slugs`, preserving headers and key facts across all selected documents.
 */
export function buildUltraCompactPack(
  expressContent: string,
  slugs?: string[],
  maxChars: number = MAX_M365_COPILOT_CHARS
): string {
  if (slugs && slugs.length > 0) {
    return sliceExpressBySlugs(expressContent, slugs, maxChars);
  }
  return compactToCharLimit(expressContent, maxChars);
}
