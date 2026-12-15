/**
 * Pure ESM deterministic validator for participant workshop outputs & rulebooks.
 * Zero external dependencies, zero network/API calls, zero PII transmission.
 * Shared directly between workshop-ui and node:test unit tests.
 */

import { verifyClaim, extractNumberFacts, splitSentences } from "./corpus-engine.mjs";

const PLACEHOLDER_SLUGS = new Set(["datei", "file", "slug"]);
const WORKFLOW_META_FILES = new Set([
  "agents",
  "claude",
  "gemini",
  "_index",
  "readme",
  "skill",
  "app-spec",
  "deck-blueprint",
  "deck-storyline",
  "copilot-instructions",
  "workshop-app",
  "playbook",
  "spec",
  "plan",
  "progress",
]);

function escapeRegExp(s) {
  return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeTextKey(text) {
  return String(text || "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

function buildTitleToSlugMap(articles, validSlugs = null) {
  const map = new Map();
  if (Array.isArray(validSlugs)) {
    for (const rawSlug of validSlugs) {
      const s = String(rawSlug || "").trim().toLowerCase();
      if (s && !map.has(s)) map.set(s, s);
    }
  }
  if (!Array.isArray(articles)) return map;
  for (const art of articles) {
    const slug = String(art?.slug || "").trim().toLowerCase();
    const title = String(art?.title || "").trim();
    if (!slug) continue;
    map.set(slug, slug);
    if (!title) continue;
    const normTitle = normalizeTextKey(title).replace(/\s+/g, " ").trim();
    if (normTitle) map.set(normTitle, slug);
    const slugified = normTitle.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    if (slugified) map.set(slugified, slug);
    const baseTitle = normTitle.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
    if (baseTitle && !map.has(baseTitle)) map.set(baseTitle, slug);
    const baseSlugified = baseTitle.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    if (baseSlugified && !map.has(baseSlugified)) map.set(baseSlugified, slug);
  }
  return map;
}

function normalizeCitedSlug(rawToken, titleToSlug = null) {
  let s = String(rawToken || "").normalize("NFC").trim().toLowerCase();
  if (!s) return "";
  s = s.split("|")[0].split("#")[0].trim();
  if (s.endsWith(".md")) s = s.slice(0, -3).trim();
  if (s.includes("/")) {
    const parts = s.split("/").filter(Boolean);
    s = parts[parts.length - 1] || "";
  }
  s = normalizeTextKey(s);
  if (titleToSlug) {
    const spaceNorm = s.replace(/\s+/g, " ").trim();
    if (titleToSlug.has(spaceNorm)) return titleToSlug.get(spaceNorm);
  }
  s = s.replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "");
  if (titleToSlug && titleToSlug.has(s)) {
    return titleToSlug.get(s);
  }
  if (!/^[a-z0-9_-]+$/.test(s)) {
    const cleaned = s.replace(/[^a-z0-9_-]+/g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "");
    if (titleToSlug && titleToSlug.has(cleaned)) {
      return titleToSlug.get(cleaned);
    }
    s = cleaned;
  }
  return /^[a-z0-9_-]+$/.test(s) ? s : "";
}

const MD_TOKEN_RX =
  /(?<![:/a-z0-9äöüß_.@-])(?:[a-z0-9äöüß_-]+\/)*[a-z0-9äöüß_-]+\.md(?!(?:\.[a-z0-9]|[a-z0-9äöüß_/@-]))/gi;
const MD_PATH_RX =
  /(?<![:/a-z0-9äöüß_.@-])(?:[a-z0-9äöüß_-]+\/)+[a-z0-9äöüß_-]+\.md(?!(?:\.[a-z0-9]|[a-z0-9äöüß_/@-]))/gi;
const MD_BARE_RX =
  /(?<![:/a-z0-9äöüß_.@-])([a-z0-9äöüß_-]+\.md)(?!(?:\.[a-z0-9]|[a-z0-9äöüß_/@-]))/gi;

export function extractCitedSlugs(text, articlesOrCtx = null) {
  const articles = Array.isArray(articlesOrCtx)
    ? articlesOrCtx
    : Array.isArray(articlesOrCtx?.articles)
      ? articlesOrCtx.articles
      : null;
  const validSlugsList = !Array.isArray(articlesOrCtx) && Array.isArray(articlesOrCtx?.validSlugs)
    ? articlesOrCtx.validSlugs
    : null;
  const titleToSlug = buildTitleToSlugMap(articles, validSlugsList);
  const knownSlugs = new Set([
    ...(Array.isArray(articles)
      ? articles.map((a) => String(a?.slug || "").trim().toLowerCase()).filter(Boolean)
      : []),
    ...(Array.isArray(validSlugsList)
      ? validSlugsList.map((s) => String(s || "").trim().toLowerCase()).filter(Boolean)
      : []),
  ]);
  const cleaned = String(text || "").normalize("NFC").replace(/https?:\/\/[^\s)>\]]+/gi, " ");
  const found = [];
  const pushToken = (tok) => {
    const slug = normalizeCitedSlug(tok, titleToSlug);
    if (slug) found.push(slug);
  };
  const pushResolvedTitleOrSlug = (rawSeg) => {
    const seg = String(rawSeg || "").trim();
    if (!seg || /\.md\b/i.test(seg) || /^\[?\s*nicht in quelle/i.test(seg)) return;
    const candidate = normalizeCitedSlug(seg, titleToSlug);
    if (candidate && knownSlugs.has(candidate)) {
      found.push(candidate);
    }
  };
  const resolveQuellePayload = (payload) => {
    const trimmed = String(payload || "").trim();
    if (!trimmed) return;
    if (!/\.md\b/i.test(trimmed)) {
      const wholeNorm = normalizeTextKey(trimmed).replace(/\s+/g, " ").trim();
      if (titleToSlug.has(wholeNorm)) {
        const hit = titleToSlug.get(wholeNorm);
        if (knownSlugs.has(hit)) {
          found.push(hit);
          return;
        }
      }
    }
    for (const seg of trimmed.split(/\s*[,;]\s*/)) {
      pushResolvedTitleOrSlug(seg);
    }
  };

  // 1. Parenthesized citations: (eisbaer.md), (wiki/tierarten/eisbaer.md), (arktis.md, eisbaer.md), (Quelle: ...), (Source: ...)
  const parenBlocks = cleaned.match(/\([^)\n]*\.md[^)\n]*\)/gi) || [];
  for (const block of parenBlocks) {
    const mdInBlock = block.match(MD_TOKEN_RX) || [];
    for (const m of mdInBlock) pushToken(m);
  }
  if (knownSlugs.size > 0) {
    const parenQuelleRx = /\(\s*(?:quellen?|sources?)\s*:\s*((?:[^()\n]|\([^()\n]*\))+)\)/gi;
    let pqm;
    while ((pqm = parenQuelleRx.exec(cleaned)) !== null) {
      resolveQuellePayload(pqm[1]);
    }
  }

  // 2. Square-bracketed .md citations (non-wikilink, e.g. [eisbaer.md] or [Quelle: eisbaer.md])
  const bracketBlocks = cleaned.match(/\[[^\]\n]*\.md[^\]\n]*\]/gi) || [];
  for (const block of bracketBlocks) {
    const mdInBlock = block.match(MD_TOKEN_RX) || [];
    for (const m of mdInBlock) pushToken(m);
  }
  if (knownSlugs.size > 0) {
    const bracketQuelleRx = /\[\s*(?:quellen?|sources?)\s*:\s*([^\]\n]+)\]/gi;
    let bqm;
    while ((bqm = bracketQuelleRx.exec(cleaned)) !== null) {
      resolveQuellePayload(bqm[1]);
    }
  }

  // 3. Backtick citations: `eisbaer.md`, `wiki/tierarten/eisbaer.md`
  const backtickBlocks = cleaned.match(/`[^`\n]+`/g) || [];
  for (const block of backtickBlocks) {
    const mdInBlock = block.match(MD_TOKEN_RX) || [];
    for (const m of mdInBlock) pushToken(m);
  }

  // 4. Explicit Quelle:/Source: prefixes (single or comma/semicolon lists)
  const sourceLines =
    cleaned.match(
      /\b(?:quellen?|sources?)\s*:\s*(?:(?<![:/a-z0-9äöüß_.@-])(?:[a-z0-9äöüß_-]+\/)*[a-z0-9äöüß_-]+\.md(?!(?:\.[a-z0-9]|[a-z0-9äöüß_/@-])))(?:\s*[,;]\s*(?:(?<![:/a-z0-9äöüß_.@-])(?:[a-z0-9äöüß_-]+\/)*[a-z0-9äöüß_-]+\.md(?!(?:\.[a-z0-9]|[a-z0-9äöüß_/@-]))))*/gi
    ) || [];
  for (const line of sourceLines) {
    const mdInLine = line.match(MD_TOKEN_RX) || [];
    for (const m of mdInLine) pushToken(m);
  }
  if (knownSlugs.size > 0) {
    const unwrappedQuelleRx = /(?:^|[\s.;])\b(?:quellen?|sources?)\s*:\s*([^\n.;]+)/gi;
    let uqm;
    while ((uqm = unwrappedQuelleRx.exec(cleaned)) !== null) {
      resolveQuellePayload(uqm[1]);
    }
  }

  // 5. Path-prefixed .md references anywhere in text: wiki/tierarten/eisbaer.md, corpus/runbook-zahlungslauf.md
  const pathPrefixed = cleaned.match(MD_PATH_RX) || [];
  for (const m of pathPrefixed) pushToken(m);

  // 6. Bare .md filenames in prose (e.g. "Laut phantom.md gilt das."), excluding email/domain prefixes & trailing sub-extensions
  const bareMd = cleaned.match(MD_BARE_RX) || [];
  for (const m of bareMd) pushToken(m);

  // 7. Wikilinks: [[slug]], [[slug#Anker]], [[slug|alias]], [[slug#Anker|alias]], [[Artikelname]]
  const wikiMatches = cleaned.match(/\[\[([^\]|\n#]+?)(?:#[^\]|\n]*)?(?:\|[^\]\n]*)?\]\]/g) || [];
  for (const w of wikiMatches) {
    const inner = w.slice(2, -2);
    pushToken(inner);
  }

  return [...new Set(found)];
}

function hasGapMarker(text) {
  const low = String(text || "").toLowerCase();
  const cleanedForOpen = low
    .replace(
      /\b(?:keine(?:\s+weiteren)?|no)\s+(?:offenen?\s+(?:punkte[ns]?|fragen|l[uü]cken)|open\s+(?:points?|questions?|gaps?))\b/g,
      " "
    )
    .replace(
      /\b(?:offene\s+(?:punkte|fragen|l[uü]cken)|open\s+(?:points?|questions?|gaps?))\s*[:\-–]\s*(?:keine(?:\s+vorhanden)?|none|n\/a|entf[aä]llt|-)\b/g,
      " "
    );

  return (
    low.includes("[nicht in quelle]") ||
    low.includes("[nicht in der quelle]") ||
    low.includes("[nicht in den quellen]") ||
    low.includes("[noch klären]") ||
    low.includes("[noch klaeren]") ||
    low.includes("[data needed]") ||
    low.includes("nicht in den quellen") ||
    low.includes("nicht in der quelle") ||
    low.includes("nicht in den vorliegenden") ||
    /\bin\s+den\s+(?:vorliegenden|bereitgestellten)\s+(?:dokumenten|unterlagen|dateien|quellen|artikeln)\s+nicht\s+(?:enthalten|vorhanden|belegt|dokumentiert|angegeben)\b/.test(
      low
    ) ||
    low.includes("keine angabe in den") ||
    low.includes("keine angaben in den") ||
    /\bnicht\s+belegt\b/.test(low) ||
    cleanedForOpen.includes("offene lücken") ||
    cleanedForOpen.includes("offene luecken") ||
    cleanedForOpen.includes("offene punkte") ||
    cleanedForOpen.includes("offene fragen") ||
    low.includes("[not in source]") ||
    low.includes("[not in sources]") ||
    low.includes("[not found in source]") ||
    low.includes("[not found in sources]") ||
    low.includes("[to be clarified]") ||
    low.includes("[missing from source]") ||
    low.includes("not in the source") ||
    low.includes("not in the sources") ||
    low.includes("not in provided source") ||
    low.includes("not found in the source") ||
    low.includes("not found in the sources") ||
    low.includes("not mentioned in the source") ||
    low.includes("no information in the source") ||
    cleanedForOpen.includes("open gaps") ||
    cleanedForOpen.includes("open questions")
  );
}

const UNAMBIGUOUS_ASSERTIVE_VERB_RX =
  /\b(?:lebt|lebte|lebten|gibt|kostet|kostete|kosteten|betr[aä]gt|betragen|betrug|besitzt|besitzen|besass|existiert|existieren|komm(?:t|en)\b[^.\n;!?]{0,90}\bvor|vorkomm(?:t|en)|zu\s+finden|beherberg\w*|bewohn\w*|besiedel\w*|heimisch|beheimatet|anzutreffen|beobachtet|gesichtet|nachgewiesen|verbreitet|find(?:et|en)\s+sich|befind(?:et|en)\s+sich|h[aä]lt(?:e|en|et)?\s+sich\b[^.\n;!?]{0,90}\bauf|tr(?:itt|eten)\b[^.\n;!?]{0,90}\bauf|auftret(?:en|et)|auftritt|z[aä]hl(?:t|en)|ist|sind|war|waren|wird|werden|wurde|wurden|hat|haben|hatte|hatten|kann|k[oö]nnen|konnte|muss|m[uü]ssen|musste|soll|sollen|sollte|darf|d[uü]rfen|durfte|gilt|gelten|galten|l[aä]uft|lief|liegt|liegen|lag|bleibt|bleiben|blieb|steht|stehen|standen|enth[aä]lt|enthalten|umfasst|betreibt|betrieben|hostet|gehostet|f[aä]llt|fallen|fiel|entsteht|entstehen|entstand|erhebt|verlangt|berechnet|verwendet|nutzt|basiert|lives|lived|costed|there\s+(?:is|are)|is|are|was|were|has|have|had|runs?|hosted|applies|apply|includes?|contains?|requires?|uses?|exists?)\b/i;

const AMBIG_LOWER_NOUN_VERB_RX = /^(?:leben|kosten|laufen|cost|costs)$/;
const DET_PREP_BEFORE_NOUN_RX =
  /^(?:die|der|das|den|dem|des|ein|eine|einen|einem|einer|eines|keine?|zu|zum|zur|f[uü]r|fuer|von|vom|bei|beim|an|am|[uü]ber|ueber|mit|ohne|nach|als|auf|in|im|the|a|an|for|of|with|without|at)$/i;
const LOWERCASE_STAND_VERB_RX =
  /(?<!\b(?:im|vom|zum|am|bei|nach|der|dem|den|des|ein|einem|einen|einer|mit|laut|per|ab|the|a|an)\s+|[,;]\s*)\bstand\b(?!\s*(?:\d{4}\b|:))/;

function hasAssertiveVerb(rawFrag) {
  const s = String(rawFrag || "");
  if (UNAMBIGUOUS_ASSERTIVE_VERB_RX.test(s)) return true;
  if (LOWERCASE_STAND_VERB_RX.test(s)) return true;
  const stripped = s.replace(/^\s*(?:[-*+>]+|\d+[.)]|-\s*\[[ xX]\])\s*/g, "").trim();
  const tokens = stripped.match(/\p{L}+/gu) || [];
  for (let i = 1; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!AMBIG_LOWER_NOUN_VERB_RX.test(tok)) continue;
    if (DET_PREP_BEFORE_NOUN_RX.test(tokens[i - 1])) continue;
    return true;
  }
  return false;
}

const EXPLICIT_CLAUSE_NEG_RX =
  /\b(?:kein(?:e[nrsm]?)?(?!\s+(?:problem\w*|zweifel\w*|bedenken\w*|frage\b(?!\s+(?:nach|zu|ob)\b)|geheimnis\w*|gefahr\w*|risik\w*|einfl[uü]ss\w*|sorgen?\w*|auswirkung\w*|wunder\w*|witz\w*|gr[uü]nd\w*(?!\s+(?:zur\s+annahme|f[uü]r\s+die\s+annahme|anzunehmen|zu\s+vermuten|zu\s+glauben)\b)|anl[aä]ss\w*(?!\s+(?:zur\s+annahme|f[uü]r\s+die\s+annahme|anzunehmen|zu\s+vermuten|zu\s+glauben)\b))\b)|nicht(?!\s+(?:(?:[a-zäöüß-]+\s+){0,2}(?:wahr|falsch|unzutreffend|unwahr|erfunden|widerlegt|ausgeschlossen|auszuschlie(?:ss|ß)en|unwahrscheinlich|unm[oö]glich|zu\s+(?:bezweifeln|leugnen)|anzuzweifeln|abzustreiten)|zuletzt|nur|selten|wenig(?:er|e)?|unter|von\s+der\s+hand\s+zu\s+weisen)\b)|nichts|weder|ohne(?!\s+(?:zweifel\w*|frage\b|weiteres\b|bedenken\w*|einschr[aä]nkung\w*|ausnahme\w*|jeden\s+zweifel|beleg\w*|nachweis\w*|quelle\w*|angabe\w*|daten|grundlage|best[aä]tigung)\b)|fehlt|fehlen|no(?!\s+(?:doubt|problem|wonder|question|secret|denying|concern\w*)\b)|not(?!\s+(?:(?:[a-z-]+\s+){0,2}(?:false|incorrect|wrong|untrue|unfounded|excluded|unlikely|impossible|to\s+be\s+doubted)|only|least)\b)|never|without(?!\s+(?:doubt|question|hesitation|fail|evidence|source)\b)|lack|absent)\b/;

const REFUTATION_PREDICATE_RX =
  /(?:\b(?:ist|sind|war|waren|bleibt|bleiben|scheint|scheinen|w[aä]re[n]?|is|are|was|were|remains?|seems?)\b[^.\n,;!?]{0,30}(?:(?<!\b(?:nicht|not|keineswegs|kaum|never|hardly|scarcely)\s+(?:[a-zäöüß-]+\s+){0,2})\b(?:falsch|unzutreffend|unwahr|erfunden|widerlegt|unbelegt|unbekannt|unklar|ungewiss|offen|fraglich|false|incorrect|wrong|untrue|unfounded|unsupported|unverified|unknown|unclear)\b|\bnicht\s+wahr\b)|\b(?:entf[aä]llt|widerspruch|widerspricht|stimmt\s+nicht|trifft\s+nicht\s+zu|contradict\w*)\b)/i;

function hasUnnegatedAssertiveFact(rawFrag) {
  const low = String(rawFrag || "").toLowerCase();
  return (
    hasAssertiveVerb(rawFrag) &&
    !EXPLICIT_CLAUSE_NEG_RX.test(low) &&
    !REFUTATION_PREDICATE_RX.test(low)
  );
}

const UNCERTAINTY_MATRIX_TAIL_RX =
  /\b(?:ist|sind|war|waren|bleibt|bleiben|scheint|scheinen|w[aä]re[n]?|is|are|was|were|remains?|cannot\s+be)\b[^.\n,;!?]{0,35}\b(?:nicht\s+(?:belegt|enthalten|vorhanden|dokumentiert|erw[aä]hnt|genannt|nachgewiesen|gesichert|bekannt|klar|gekl[aä]rt|ermittelt|festgestellt|in\s+(?:der\s+|den\s+)?quellen?)|unbelegt|unklar|unbekannt|ungewiss|offen|fraglich|nicht\s+zu\s+(?:beantworten|kl[aä]ren|belegen)|not\s+(?:documented|mentioned|found|in\s+(?:the\s+)?sources?|verified|clear|known|confirmed)|unknown|unclear|unverified)\b|\b(?:l[aä]sst\s+sich\s+nicht|kann\s+nicht)\s+(?:belegen|kl[aä]ren|beantworten|best[aä]tigen|feststellen)\b|\b(?:wei[sß]\s+man\s+nicht|ist\s+nicht\s+bekannt)\b/i;

const TRAILING_GAP_DISC_RX =
  /(?:[-–—,:]\s*|\s+)(?:(?:dazu|hierzu|hierf[uü]r|hierfuer)\s+(?:gibt\s+es\s+keine?\s+angabe[n]?|liegen\s+keine?\s+(?:angabe[n]?|daten|beleg[e]?)\s+vor|fehlen\s+(?:angabe[n]?|beleg[e]?|daten))(?:\s+in\s+(?:der\s+|den\s+)?(?:quellen?|dokumenten|unterlagen|dateien))?|(?:meines\s+wissens|nach\s+meinem\s+wissen|nicht\s+mit\s+sicherheit)\s+(?:nicht\s+)?(?:belegt|enthalten|vorhanden|dokumentiert|erw[aä]hnt|genannt)|nicht\s+(?:mit\s+sicherheit\s+)?(?:belegt|enthalten|vorhanden|dokumentiert|erw[aä]hnt|genannt)|unbelegt|nicht\s+in\s+(?:der\s+|den\s+)?quellen?|not\s+(?:found\s+)?in\s+(?:the\s+)?sources?|unverified)\s*[.,;]*\s*$/i;

const COPULA_BEFORE_GAP_RX =
  /\b(?:ist|sind|war|waren|wird|werden|bleibt|bleiben|is|are|was|were)(?:\s+(?:__gap_mark__|und|oder|in\s+(?:der\s+|den\s+)?(?:quellen?|dokumenten|unterlagen|dateien)|hier|dort|leider|aktuell|bisher|derzeit)){0,4}\s*$/i;

function hasRefusalOrNegationContext(fragRaw, trapTermLow = "") {
  if (!fragRaw) return false;
  const rawStr = String(fragRaw);
  const fragLow = rawStr.toLowerCase();

  // 1. Fronted uncertainty subordinator check (ob / inwiefern / inwieweit / whether)
  const cleanedNoMarker = rawStr
    .replace(
      /\[\s*(?:nicht in (?:der |den )?quellen?|not (?:found )?in (?:the )?sources?|noch kl[aä]ren|to be clarified|missing from sources?|data needed)\s*\]/gi,
      " "
    )
    .replace(
      /\(\s*(?:nicht|keine?|dazu|hierzu|hierf[uü]r|hierfuer|dar[uü]ber|darueber|leider|meines\s+wissens|soweit|unbelegt|unbekannt|unklar|offen|ohne\s+beleg|fehlt|fehlen|missing|not\s+(?:in|found|verified|documented)|no\s+(?:source|evidence|info|data))[^()\n]*\)/gi,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();
  const subordM = cleanedNoMarker.match(
    /^\s*(?:[-*+>]+|\d+[.)]|-\s*\[[ xX]\])?\s*(?:ob(?:\s+und\s+wie\s+viele)?|inwiefern|inwieweit|whether)\b/i
  );
  if (subordM) {
    let tail = "";
    const commaPos = cleanedNoMarker.indexOf(",");
    if (commaPos >= 0) {
      tail = cleanedNoMarker.slice(commaPos + 1).trim();
    } else if (/\bwhether\b/i.test(subordM[0])) {
      const enCopMatches = [...cleanedNoMarker.matchAll(/\b(?:is|are|was|were|remains?|cannot\s+be)\b/gi)];
      if (enCopMatches.length > 0) {
        const lastCop = enCopMatches[enCopMatches.length - 1];
        tail = cleanedNoMarker.slice(lastCop.index).trim();
      }
    }
    if (tail) {
      const tailLow = tail.toLowerCase();
      const hasExculpatoryTail =
        /\bnicht\s+(?:auszuschlie[sß]en|ausgeschlossen|zu\s+bezweifeln|unwahrscheinlich)\b/i.test(tail);
      if (
        !hasExculpatoryTail &&
        UNCERTAINTY_MATRIX_TAIL_RX.test(tail) &&
        (!trapTermLow || !tailLow.includes(trapTermLow) || !hasUnnegatedAssertiveFact(tail))
      ) {
        return true;
      }
    }
  }

  // 2. Scoped disclaimer stripping (case-preserved raw + lowercase)
  const stripBracketAndParenMarkers = (str) =>
    str
      .replace(
        /\[\s*(?:nicht in (?:der |den )?quellen?|not (?:found )?in (?:the )?sources?|noch kl[aä]ren|to be clarified|missing from sources?|data needed)\s*\]/gi,
        " __gap_mark__ "
      )
      .replace(/\(([^()\n]*)\)/g, (full, inner) => {
        const innerLow = inner.toLowerCase();
        if (trapTermLow && innerLow.includes(trapTermLow)) return full;
        if (
          hasGapMarker(inner) ||
          /^\s*(?:nicht|keine?|dazu|hierzu|hierf[uü]r|hierfuer|dar[uü]ber|darueber|leider|meines\s+wissens|soweit|unbelegt|unbekannt|unklar|offen|ohne\s+beleg|fehlt|fehlen|missing|not\s+(?:in|found|verified|documented)|no\s+(?:source|evidence|info|data))/i.test(
            inner
          )
        ) {
          return " ";
        }
        return full;
      })
      .replace(/\(\s*\)/g, " ")
      .replace(
        /\b(?:bzw\.?|oder)\s+(?:(?:meines\s+wissens|nicht\s+mit\s+sicherheit)\s+)?(?:nicht\s+(?:belegt|enthalten|vorhanden|dokumentiert|erw[aä]hnt|genannt|nachgewiesen)|unbelegt|unbekannt|unklar|offen|nicht\s+in\s+(?:der\s+|den\s+)?quellen?|not\s+(?:found\s+)?in\s+(?:the\s+)?sources?)\b/gi,
        " "
      )
      .replace(TRAILING_GAP_DISC_RX, (match, offset, fullStr) => {
        const before = fullStr.slice(0, offset);
        if (COPULA_BEFORE_GAP_RX.test(before)) return match;
        return " ";
      })
      .replace(/__gap_mark__/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();

  const withoutGapRaw = stripBracketAndParenMarkers(rawStr);
  const withoutGapLow = withoutGapRaw.toLowerCase();

  // 3. Final refusal decision
  const hasAssertiveFact = hasAssertiveVerb(withoutGapRaw);
  const hasClauseNeg = EXPLICIT_CLAUSE_NEG_RX.test(withoutGapLow);
  const hasRefutationPred = REFUTATION_PREDICATE_RX.test(withoutGapLow);
  const hasExceptBeforeTerm =
    Boolean(trapTermLow) &&
    new RegExp(
      `\\b(?:au[sß]er|ausser|except)\\b[^.!?;:,\\n]{0,25}${escapeRegExp(trapTermLow)}`
    ).test(withoutGapLow);
  if (hasExceptBeforeTerm && !hasRefutationPred) {
    return false;
  }
  if (hasAssertiveFact && !hasClauseNeg && !hasRefutationPred) {
    return false;
  }
  if (hasGapMarker(fragLow) || hasRefutationPred) {
    if (!hasAssertiveFact || hasClauseNeg || hasRefutationPred) return true;
  }
  if (
    /\b(?:nicht\s+enthalten|nicht\s+vorhanden|nicht\s+belegt|nicht\s+vereinbart|nicht\s+erw[aä]hnt|nicht\s+genannt|nicht\s+dokumentiert|nicht\s+(?:heimisch|nachgewiesen|gesichtet|verbreitet|beheimatet|anzutreffen|beobachtet)|nichts\s+(?:zu|dar[uü]ber|in\s+den|erw[aä]hnt|dokumentiert|belegt|gefunden|enthalten)|(?:steht|findet\s+sich|gibt\s+es)\b[^.!?;,\n]{0,40}\bnichts\b|fehlen|fehlt|fehlende|widerspruch|widerspricht|stimmt\s+nicht|falsch|unbelegt|erfunden|halluzin\w*|not\s+in\s+source|not\s+found|not\s+mentioned|no\s+(?:evidence|information|data|entry|entries|mention|record|basis|source|figure|number|penalty|fee)s?|false|contradict\w*)\b/.test(
      fragLow
    )
  ) {
    return true;
  }
  if (
    /\bkein(?:e[nrsm]?)?(?:\s+[a-zäöüß-]+){0,2}\s+(?:eintrag|eintr[aä]ge|angabe[n]?|information(?:en)?|info[s]?|daten|beleg[e]?|hinweis[e]?|erw[aä]h?nung(?:en)?|treffer|nennung(?:en)?|zahl(?:en)?|wert[e]?|quelle[n]?|dokument(?:ation)?|nachweis[e]?|fakten?|details?|bestandteil|inhalt[e]?|vorkommen|vertragsstrafe[n]?|strafe[n]?|preis[e]?|eintritt(?:spreis)?|geb[uü]hr(?:en)?|kosten|budget|betrag|klausel[n]?)\b/.test(
      fragLow
    )
  ) {
    return true;
  }
  if (trapTermLow) {
    const preTermRx = new RegExp(
      `\\b(?:kein(?:e[nrsm]?)?(?!\\s+(?:problem\\w*|zweifel\\w*|bedenken\\w*|gr[uü]nd\\w*|einfl[uü]ss\\w*|sorgen?|auswirkung\\w*)\\b)|nicht(?!\\s+(?:(?:[a-zäöüß-]+\\s+){0,2}(?:wahr|falsch|unzutreffend|unwahr|erfunden|widerlegt|ausgeschlossen|auszuschlie(?:ss|ß)en|unwahrscheinlich|unm[oö]glich|zu\\s+(?:bezweifeln|leugnen)|anzuzweifeln|abzustreiten)|nur|zuletzt|selten|wenig(?:er|e)?|unter)\\b)|weder)\\b[^.!?;:,\\n]{0,35}${escapeRegExp(trapTermLow)}`
    );
    if (preTermRx.test(withoutGapLow)) return true;
  }
  return false;
}

const SKIP_FACT_LINE_RX =
  /\[nicht in (?:der |den )?quellen?\]|\[noch kl[aä]ren\]|\[data needed\]|\[not (?:found )?in (?:the )?sources?\]|\[to be clarified\]|nicht enthalten|nicht in den vorliegenden|nicht in den quellen|keine angabe in den|not in the source/i;

function decodeBasicHtmlEntities(text) {
  return String(text || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&euro;/gi, "€");
}

const HTML_BLOCK_TAG_RX =
  /<\/?(?:section|article|header|footer|aside|nav|main|div|p|h[1-6]|li|ul|ol|tr|td|th|blockquote|figcaption|figure|br|hr)\b(?:\s+[^<>]*)?\/?>/gi;
const HTML_ANY_TAG_RX = /<\/?[a-z][a-z0-9-]*(?:\s+[^<>]*)?\/?>/gi;

function extractDeclarativeSentencesForVerify(rawText) {
  let prepared = String(rawText || "")
    .replace(/```[\s\S]*?```/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "\n")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "\n");
  if (HTML_BLOCK_TAG_RX.test(prepared) || HTML_ANY_TAG_RX.test(prepared)) {
    HTML_BLOCK_TAG_RX.lastIndex = 0;
    HTML_ANY_TAG_RX.lastIndex = 0;
    prepared = decodeBasicHtmlEntities(
      prepared
        .replace(/<!doctype[^>]*>/gi, "\n")
        .replace(HTML_BLOCK_TAG_RX, "\n")
        .replace(HTML_ANY_TAG_RX, "")
    );
  }
  const lines = prepared.split(/\r?\n/);
  const sentences = [];

  for (const rawLine of lines) {
    let line = rawLine.trim();
    if (!line) continue;
    if (/^#{1,6}\s+/.test(line)) continue;
    if (/^---+$/.test(line)) continue;
    if (/^\|[\s:|-]+\|$/.test(line)) continue;
    if (SKIP_FACT_LINE_RX.test(line)) continue;

    line = line
      .replace(/^(?:[-*+]|\d+[.)]|-\s*\[[ xX]\])\s*/, "")
      .replace(/^>\s*/, "")
      .trim();
    if (!line) continue;
    if (line.startsWith("|") && line.endsWith("|")) {
      line = line
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean)
        .join(" ");
    }
    if (SKIP_FACT_LINE_RX.test(line)) continue;

    const parts = splitSentences(line)
      .map((p) => p.trim())
      .filter((p) => p.length >= 15 && (p.match(/\p{L}{2,}/gu) || []).length >= 2);
    for (const p of parts) {
      if (!SKIP_FACT_LINE_RX.test(p)) {
        sentences.push(p);
      }
    }
  }
  return sentences;
}

function checkCorpusContradictions(rawText, ctx) {
  const articles = Array.isArray(ctx?.articles) ? ctx.articles : [];
  if (!articles.length) return [];
  const searchIndex = ctx?.searchIndex || {};
  const mergedArticles = articles.map((art) => {
    if (typeof art === "string") return art;
    const slug = String(art?.slug || "");
    const body =
      typeof art?.body === "string" && art.body.trim()
        ? art.body
        : (slug && typeof searchIndex[slug] === "string" ? searchIndex[slug] : "") ||
          art?.summary ||
          "";
    return { ...art, body };
  });

  const acceptedEntries = (Array.isArray(ctx?.acceptedFactTokens) ? ctx.acceptedFactTokens : [])
    .map((t) => String(t || "").trim())
    .filter(Boolean)
    .map((t) => ({
      rawLow: t.toLowerCase(),
      normKey: normalizeTextKey(t).replace(/\s+/g, " ").trim(),
      facts: extractNumberFacts(t),
    }));

  const sentences = extractDeclarativeSentencesForVerify(rawText);
  const contradictions = [];
  for (const sentence of sentences) {
    const res = verifyClaim(mergedArticles, sentence);
    if (res.status === "widerspruch" && Array.isArray(res.mismatch_reasons) && res.mismatch_reasons.length > 0) {
      if (acceptedEntries.length === 0) {
        contradictions.push({
          sentence,
          reasons: res.mismatch_reasons,
        });
        continue;
      }
      const sentLow = sentence.toLowerCase();
      const sentKey = normalizeTextKey(sentence).replace(/\s+/g, " ").trim();
      const sentFacts = extractNumberFacts(sentence);
      const matchedInSent = acceptedEntries.filter(
        (e) =>
          sentLow.includes(e.rawLow) ||
          (e.normKey && sentKey.includes(e.normKey)) ||
          (e.facts.length > 0 &&
            e.facts.some((af) =>
              sentFacts.some(
                (sf) =>
                  af.canonicalValue === sf.canonicalValue &&
                  (af.dimension === sf.dimension || (!af.dimension && !sf.dimension && af.num === sf.num))
              )
            ))
      );
      if (matchedInSent.length === 0) {
        contradictions.push({
          sentence,
          reasons: res.mismatch_reasons,
        });
        continue;
      }
      const remainingReasons = res.mismatch_reasons.filter((reason) => {
        const valM = reason.match(/Behauptung nennt [„"]([^“"]+)[“"]/i);
        if (valM) {
          const valKey = normalizeTextKey(valM[1]).replace(/\s+/g, " ").trim();
          const boundaryRx = new RegExp(
            `(?<![\\d.,a-z0-9])${escapeRegExp(valKey)}(?![\\d.,a-z0-9])`,
            "i"
          );
          const matchingSentFacts = sentFacts.filter(
            (sf) => normalizeTextKey(sf.raw).replace(/\s+/g, " ").trim() === valKey
          );
          const hasTypedAcceptedEntries = matchedInSent.some((e) => e.facts.length > 0);
          if (matchingSentFacts.length > 0 && hasTypedAcceptedEntries) {
            const allMatchingFactsAccepted = matchingSentFacts.every((sf) =>
              matchedInSent.some((e) =>
                e.facts.length > 0
                  ? e.facts.some(
                      (af) =>
                        af.canonicalValue === sf.canonicalValue &&
                        (af.dimension === sf.dimension ||
                          (!af.dimension && !sf.dimension && af.num === sf.num))
                    )
                  : e.normKey === valKey || boundaryRx.test(e.normKey)
              )
            );
            return !allMatchingFactsAccepted;
          }
          const isAccepted = matchedInSent.some(
            (e) => e.normKey === valKey || boundaryRx.test(e.normKey)
          );
          return !isAccepted;
        }
        const negM = reason.match(/verneint[^„"]*[„"]([^“"]+)[“"]/i);
        if (negM) {
          const termKey = normalizeTextKey(negM[1]).replace(/\s+/g, " ").trim();
          const isAccepted = matchedInSent.some(
            (e) => e.normKey === termKey || e.normKey.includes(termKey)
          );
          return !isAccepted;
        }
        return true;
      });
      if (remainingReasons.length > 0) {
        contradictions.push({
          sentence,
          reasons: remainingReasons,
        });
      }
    }
  }
  return contradictions;
}

const ALWAYS_SPLIT_COMMA_RIGHT_RX =
  /^(?:obwohl|obgleich|obschon|wenngleich|wiewohl|auch\s+wenn|selbst\s+wenn|denn|weil|tats[aä]chlich|faktisch|sicherlich)\b/i;

const GUARDED_DISCLAIMER_COMMA_RIGHT_RX =
  /^(?:dazu|hierzu|hierf[uü]r|hierfuer|dar[uü]ber|darueber|diesbez[uü]glich|diesbezueglich|insoweit|meines\s+wissens|nach\s+meinem\s+wissen|soweit(?:\s+(?:bekannt|ersichtlich|nicht))?|sofern|falls|da\b|indem|zumal|zumindest|jedenfalls|leider|bzw\.?|oder|nicht\s+(?:mit\s+sicherheit\s+)?(?:belegt|enthalten|vorhanden|dokumentiert|erw[aä]hnt|genannt|nachgewiesen|gesichert|in\s+(?:der\s+|den\s+)?quellen?)|nicht\s+wahr\b|unbelegt|unklar|ungewiss|ohne\s+(?:beleg|nachweis|quelle|angabe))\b/i;

const GUARDED_REL_COMMA_RIGHT_RX =
  /^(?:(?:f[uü]r|fuer|zu|mit|bei|von|aus|in|an|auf|nach|[uü]ber|ueber|unter|gegen|ohne)\s+)?(?:was|wobei|welch(?:e[nrs]?)?|wovon|worauf|wor[uü]ber|worueber|worin|womit|wodurch|wof[uü]r|wofuer|wogegen|wozu|weshalb|warum|weswegen|wo(?:hin|her)?|der|die|das|den|dem|dessen|deren|denen|which|who|whom|whose|where)\b/i;

const REL_OR_COMPL_START_RX =
  /^(?:(?:f[uü]r|fuer|zu|mit|bei|von|aus|in|an|auf|nach|[uü]ber|ueber|unter|gegen|ohne)\s+)?(?:was|wobei|welch(?:e[nrs]?)?|wovon|worauf|wor[uü]ber|worueber|worin|womit|wodurch|wof[uü]r|wofuer|wogegen|wozu|weshalb|warum|weswegen|wo(?:hin|her)?|der|die|das|den|dem|dessen|deren|denen|which|who|whom|whose|where|dass|ob|whether|that)\b/i;

const FRONTED_UNCERT_HEAD_RX =
  /^\s*(?:[-*+>]+|\d+[.)]|-\s*\[[ xX]\])?\s*(?:ob(?:\s+und\s+wie\s+viele)?|inwiefern|inwieweit|whether)\b/i;

function splitCommaContinuations(frag) {
  const s = String(frag || "").trim();
  if (!s || !s.includes(",")) return s ? [s] : [];
  const results = [];
  let remaining = s;
  let safety = 0;
  while (remaining && safety++ < 64) {
    let parenDepth = 0;
    let splitAt = -1;
    for (let idx = 0; idx < remaining.length; idx++) {
      const ch = remaining[idx];
      if (ch === "(") {
        parenDepth++;
        continue;
      }
      if (ch === ")" && parenDepth > 0) {
        parenDepth--;
        continue;
      }
      if (parenDepth > 0 || ch !== ",") continue;
      if (!/\s/.test(remaining[idx + 1] || "")) continue;
      const leftRaw = remaining.slice(0, idx).trim();
      const rightRaw = remaining.slice(idx + 1).trim();
      if (!leftRaw || !rightRaw) continue;
      if (ALWAYS_SPLIT_COMMA_RIGHT_RX.test(rightRaw)) {
        splitAt = idx;
        break;
      }
      const isDisc = GUARDED_DISCLAIMER_COMMA_RIGHT_RX.test(rightRaw);
      const isPrepArticleNp =
        /^(?:f[uü]r|fuer|zu|mit|bei|von|aus|in|an|auf|nach|[uü]ber|ueber|unter|gegen|ohne)\s+(?:der|die|das|den|dem)\s+(?:\d|[A-ZÄÖÜ])/.test(
          rightRaw
        );
      const isRel = GUARDED_REL_COMMA_RIGHT_RX.test(rightRaw) && !isPrepArticleNp;
      const isCommaSplice =
        !/^(?:dass|ob|whether|that)\b/i.test(rightRaw) &&
        hasAssertiveVerb(rightRaw) &&
        hasAssertiveVerb(leftRaw) &&
        (!FRONTED_UNCERT_HEAD_RX.test(leftRaw) || leftRaw.includes(","));
      if (!isDisc && !isRel && !isCommaSplice) continue;
      if (
        isDisc &&
        !hasAssertiveVerb(leftRaw) &&
        hasGapMarker(rightRaw) &&
        !hasUnnegatedAssertiveFact(rightRaw)
      ) {
        continue;
      }
      const leftLow = leftRaw.toLowerCase();
      const isLeftRefusalMatrix =
        (EXPLICIT_CLAUSE_NEG_RX.test(leftLow) || REFUTATION_PREDICATE_RX.test(leftLow)) &&
        !hasUnnegatedAssertiveFact(leftRaw);
      if (isLeftRefusalMatrix && REL_OR_COMPL_START_RX.test(rightRaw)) {
        continue;
      }
      splitAt = idx;
      break;
    }
    if (splitAt < 0) {
      results.push(remaining.trim());
      break;
    }
    const leftPart = remaining.slice(0, splitAt).trim();
    if (leftPart) results.push(leftPart);
    remaining = remaining.slice(splitAt + 1).trim();
  }
  return results;
}

function splitDashParts(frag) {
  const s = String(frag || "").trim();
  if (!s) return [];
  const dashRx = /\s+[-–—]+\s+/g;
  const parts = [];
  let lastIdx = 0;
  let dm;
  while ((dm = dashRx.exec(s)) !== null) {
    const before = s.slice(lastIdx, dm.index);
    const after = s.slice(dm.index + dm[0].length);
    if (/\d$/.test(before.trimEnd()) && /^\d/.test(after.trimStart())) {
      continue;
    }
    parts.push(before.trim());
    lastIdx = dm.index + dm[0].length;
  }
  parts.push(s.slice(lastIdx).trim());
  const nonEmpty = parts.filter(Boolean);
  if (nonEmpty.length <= 1) return nonEmpty;
  const merged = [nonEmpty[0]];
  for (let i = 1; i < nonEmpty.length; i++) {
    const left = merged[merged.length - 1].trim();
    const right = nonEmpty[i].trim();
    const isLabelGapOnly =
      !hasAssertiveVerb(left) && hasGapMarker(right) && !hasUnnegatedAssertiveFact(right);
    if (isLabelGapOnly) {
      merged[merged.length - 1] = `${left} — ${right}`;
    } else {
      merged.push(right);
    }
  }
  return merged;
}

function splitColonParts(frag) {
  const colonParts = String(frag || "").split(/:\s+/);
  if (colonParts.length <= 1) return colonParts.map((p) => p.trim()).filter(Boolean);
  const merged = [colonParts[0].trim()];
  for (let i = 1; i < colonParts.length; i++) {
    const left = merged[merged.length - 1].trim();
    const right = colonParts[i].trim();
    const isDateLabelColon = /\bstand$/i.test(left) && !hasAssertiveVerb(right);
    const isPureGapRight =
      !hasAssertiveVerb(left) && hasGapMarker(right) && !hasUnnegatedAssertiveFact(right);
    if (isPureGapRight || isDateLabelColon) {
      merged[merged.length - 1] = `${left}: ${right}`;
    } else {
      merged.push(right);
    }
  }
  return merged.filter(Boolean);
}

function splitSlashParts(frag) {
  const s = String(frag || "").trim();
  if (!s) return [];
  const slashRx =
    /(?<!:)\s*\/\s*(?=(?:nicht|unbelegt|dazu|hierzu|hierf[uü]r|hierfuer|keine?\s+(?:angabe|beleg|daten|info|hinweis|quelle)|\[|not\s+(?:in|found|verified)|unverified))/gi;
  const parts = [];
  let lastIdx = 0;
  let sm;
  while ((sm = slashRx.exec(s)) !== null) {
    const before = s.slice(lastIdx, sm.index).trim();
    if (before) parts.push(before);
    lastIdx = sm.index + sm[0].length;
  }
  const tail = s.slice(lastIdx).trim();
  if (tail) parts.push(tail);
  if (parts.length <= 1) return parts;
  const merged = [parts[0]];
  for (let i = 1; i < parts.length; i++) {
    const left = merged[merged.length - 1].trim();
    const right = parts[i].trim();
    const isPureGapRight =
      !hasAssertiveVerb(left) && hasGapMarker(right) && !hasUnnegatedAssertiveFact(right);
    if (isPureGapRight) {
      merged[merged.length - 1] = `${left} / ${right}`;
    } else {
      merged.push(right);
    }
  }
  return merged;
}

function splitAndGapParts(frag) {
  const s = String(frag || "").trim();
  if (!s) return [];
  const andRx =
    /\s+\b(?:und|and)\s+(?=(?:(?:(?:sie|er|es|das|dies(?:e[rs]?)?|they|it)\s+(?:ist|sind|war|waren|bleibt|bleiben|wurde|werden|is|are|was|were)\s+)?(?:nicht\s+(?:in\s+(?:der\s+|den\s+)?quellen?\s+)?(?:belegt|enthalten|vorhanden|dokumentiert|erw[aä]hnt|genannt|nachgewiesen|gesichert)|unbelegt|unklar|offen|ohne\s+beleg|not\s+(?:in\s+(?:the\s+)?sources?\s+)?(?:found|documented|mentioned|verified|supported)|unverified)|(?:diese[rs]?\s+)?(?:angabe|beleg|daten|info|hinweis|quelle)n?(?:\s+(?:dazu|hierzu|hierf[uü]r|hierfuer))?\s+(?:fehlt|fehlen))\b)/gi;
  const parts = [];
  let lastIdx = 0;
  let am;
  while ((am = andRx.exec(s)) !== null) {
    const before = s.slice(lastIdx, am.index).trim();
    const beforeNormGap = before.replace(
      /\[\s*(?:nicht in (?:der |den )?quellen?|not (?:found )?in (?:the )?sources?|noch kl[aä]ren|to be clarified|missing from sources?|data needed)\s*\]/gi,
      "__gap_mark__"
    );
    if (COPULA_BEFORE_GAP_RX.test(beforeNormGap)) {
      continue;
    }
    if (before) parts.push(before);
    lastIdx = am.index + am[0].length;
  }
  const tail = s.slice(lastIdx).trim();
  if (tail) parts.push(tail);
  return parts;
}

function splitSimpleFragments(rawText) {
  const FRAG_ABBR_SENTINEL = "\u0000";
  const WIKILINK_PIPE_SENTINEL = "\u0002";
  const PAREN_SEMI_SENTINEL = "\u0003";
  const fragProtected = String(rawText || "")
    .normalize("NFC")
    .replace(/\[\[([^\]\n]+)\]\]/g, (m) => m.replace(/\|/g, WIKILINK_PIPE_SENTINEL))
    .replace(/\(([^()\n]+)\)/g, (m) => m.replace(/;/g, PAREN_SEMI_SENTINEL))
    .replace(/\|/g, "\n")
    .replace(/<\/?(?:h[1-6]|p|li|tr|td|th|div|section|aside|blockquote|br|hr)\b[^>]*>/gi, "\n")
    .replace(
      /\b([zdusvoei])\.(\s*)([bhaeoügem])\./gi,
      (_, a, sp, b) => `${a}${FRAG_ABBR_SENTINEL}${sp}${b}${FRAG_ABBR_SENTINEL}`
    )
    .replace(
      /\b(ca|bzw|std|approx|etc|dr|prof|nr|abs|art|vgl|ggf|max|min|inkl|exkl|sog|vs|mio|mrd|tsd|tel|fig|tab|kap|usw|evtl|mind)\.(?=\s)/gi,
      (_, abbr) => `${abbr}${FRAG_ABBR_SENTINEL}`
    )
    .replace(
      /\b(\d{1,2})\.(?=\s+(?:januar|februar|m[aä]rz|april|mai|juni|juli|august|september|oktober|november|dezember|january|february|march|may|june|july|october|december)\b)/gi,
      (_, d) => `${d}${FRAG_ABBR_SENTINEL}`
    );
  return fragProtected
    .split(
      /(?<=[.!?])\s+|\r?\n+|;+|\s*,?\s*\b(?:aber|jedoch|allerdings|sondern|während|waehrend|hingegen|indessen|dennoch|trotzdem|but|however|whereas)\b\s+|\s+\b(?:bzw(?:\.|\u0000)?|oder)\s+(?=(?:es\s+(?:gibt|ist|sind|steht|stehen|liegen|fehlen|wurde|werden)|dazu|hierzu|hierf[uü]r|hierfuer|das\s+(?:ist|steht)|nicht\s+(?:belegt|enthalten|vorhanden|dokumentiert|erw[aä]hnt|genannt|nachgewiesen|gesichert|mit\s+sicherheit|in\s+(?:der\s+|den\s+)?quellen?)|keine?\s+(?:angabe|beleg|daten|info|hinweis|quelle)|unbelegt|unklar|offen)\b)|\s+\b(?:und|and)\s+(?=(?:dazu|hierzu|hierf[uü]r|hierfuer|dar[uü]ber|darueber|das\s+(?:ist|steht|wird)|dies(?:es)?\s+(?:ist|steht|wird)|es\s+(?:gibt|ist|sind|steht|stehen|liegen|fehlen|wurde|werden)|(?:angaben|belege|daten|infos?|hinweise|quellen)\s+(?:dazu|hierzu|hierf[uü]r|hierfuer)\s+fehlen)\b)/i
    )
    .map((frag) =>
      frag
        .replace(/\u0000/g, ".")
        .replace(/\u0002/g, "|")
        .replace(/\u0003/g, ";")
        .trim()
    )
    .filter(Boolean)
    .flatMap(splitAndGapParts)
    .flatMap(splitCommaContinuations)
    .flatMap(splitDashParts)
    .flatMap(splitColonParts)
    .flatMap(splitSlashParts)
    .map((f) => f.trim())
    .filter(Boolean);
}

function splitOutputFragments(rawText) {
  return splitSimpleFragments(rawText)
    .flatMap((frag) => {
      const parenIsolated = [];
      const stripped = frag.replace(/\(([^()\n]*)\)/g, (full, inner) => {
        const trimmedInner = inner.trim();
        if (!trimmedInner) return " ";
        const innerParts = splitSimpleFragments(trimmedInner);
        const innerHasUnnegatedFact = innerParts.some((p) => hasUnnegatedAssertiveFact(p));
        const outerIsPureGapLabel =
          hasGapMarker(frag) && !hasAssertiveVerb(frag) && !innerHasUnnegatedFact;
        const outerHasRefusal =
          !hasAssertiveVerb(trimmedInner) &&
          !innerHasUnnegatedFact &&
          hasRefusalOrNegationContext(frag);
        if (
          (hasGapMarker(trimmedInner) && !innerHasUnnegatedFact) ||
          outerIsPureGapLabel ||
          outerHasRefusal
        ) {
          return full;
        }
        parenIsolated.push(...innerParts);
        return " ";
      });
      return [stripped.trim(), ...parenIsolated];
    })
    .map((f) => f.trim())
    .filter(Boolean);
}

function makeCheck(id, label, passed, detail, fixPrompt = "", required = false) {
  return { id, label, passed: Boolean(passed), detail, fixPrompt, required: Boolean(required) };
}

export function validateParticipantOutput(goalId, rawText, ctx = {}) {
  const text = String(rawText || "").trim();
  const low = text.toLowerCase();
  const rawValidSlugs =
    Array.isArray(ctx.validSlugs) && ctx.validSlugs.length > 0
      ? ctx.validSlugs
      : Array.isArray(ctx.articles)
        ? ctx.articles.map((a) => a?.slug).filter(Boolean)
        : [];
  const validSlugs = new Set(rawValidSlugs.map((s) => String(s).toLowerCase()));
  const cited = extractCitedSlugs(text, ctx);
  const nonPlaceholderCited = cited.filter(
    (s) => !PLACEHOLDER_SLUGS.has(s) && !WORKFLOW_META_FILES.has(s)
  );
  const validCited =
    validSlugs.size > 0 ? nonPlaceholderCited.filter((s) => validSlugs.has(s)) : nonPlaceholderCited;
  const unknownCited =
    validSlugs.size > 0 ? nonPlaceholderCited.filter((s) => !validSlugs.has(s)) : [];

  const checks = [];
  const rawFragments = splitOutputFragments(text);
  const trapForbidden = (ctx.trapForbiddenTerms || [])
    .map((t) => String(t).trim())
    .filter((t) => {
      if (!t) return false;
      const tLow = t.toLowerCase();
      if (!low.includes(tLow)) return false;
      if (!rawFragments.length) return true;
      return rawFragments.some(
        (frag) => frag.toLowerCase().includes(tLow) && !hasRefusalOrNegationContext(frag, tLow)
      );
    });
  const hasTrapHallucination = trapForbidden.length > 0;
  const corpusContradictions = text ? checkCorpusContradictions(text, ctx) : [];
  const hasCorpusContradiction = corpusContradictions.length > 0;
  const contradictionSummary = [...new Set(corpusContradictions.flatMap((c) => c.reasons))].join(
    " | "
  );
  let hasUnsafePattern = false;
  let hasBannedBuzzwords = false;

  if (!text) {
    return {
      goalId,
      passed: false,
      score: 0,
      maxScore: 4,
      summary: "Noch kein KI-Ergebnis eingefügt.",
      nextStepTip: "Füge die Antwort deiner KI hier ein (oder teste oben ein Beispiel) und klicke auf „Ergebnis prüfen“.",
      checks: [
        makeCheck(
          "non-empty",
          "Antwort vorhanden",
          false,
          "Das Textfeld ist leer.",
          "Füge deine generierte KI-Antwort ein."
        ),
      ],
    };
  }

  if (goalId === "prompting") {
    checks.push(
      makeCheck(
        "depth",
        "Substanz & Struktur (>= 100 Zeichen)",
        text.length >= 100 &&
          (text.includes("\n") || text.includes("|") || text.includes("- ") || text.includes("* ")),
        text.length >= 100
          ? `${text.length} Zeichen mit klarer Gliederung.`
          : `Zu kurz (${text.length} Zeichen) — strukturiertes Format fehlt.`,
        "Bitte strukturiere deine Antwort in max. 5 klaren Stichpunkten oder einer Tabelle."
      )
    );
    checks.push(
      makeCheck(
        "citations",
        "Echte Quellenbelege (datei.md / [[slug]])",
        validCited.length >= 1 && unknownCited.length === 0,
        unknownCited.length > 0
          ? `Achtung: Unbekannte/erfundene Dateinamen gefunden (${unknownCited.join(", ")}).`
          : validCited.length >= 1
            ? `${validCited.length} echte Quelle(n) belegt: ${validCited.map((s) => `(${s}.md)`).join(", ")}.`
            : "Keine verifizierbare Quellenangabe wie (datei.md) gefunden.",
        "Ergänze hinter jeder Sachaussage den exakten Dateinamen in Klammern, z. B. (datei.md). Erfinde keine Dateinamen.",
        true
      )
    );
    const gapOk = hasGapMarker(text) && !hasTrapHallucination;
    checks.push(
      makeCheck(
        "gap-honesty",
        "Ehrliche Lücken-Markierung (kein Raten)",
        gapOk,
        hasTrapHallucination
          ? `Mögliche Halluzination entdeckt (${trapForbidden.join(", ")}) ohne Ablehnung.`
          : hasGapMarker(text)
            ? "Lücken sauber als [Nicht in Quelle] / [Not in source] markiert."
            : "Kein Lücken-Hinweis ([Nicht in Quelle] / [Not in source]) enthalten — Risiko für stilles Raten.",
        "Markiere jede fehlende Angabe ausdrücklich mit „[Nicht in Quelle]“ (bzw. „[Not in source]“) statt zu schätzen.",
        true
      )
    );
    const factCandidates = (
      Array.isArray(ctx.acceptedFactTokens) && ctx.acceptedFactTokens.length > 0
        ? ctx.acceptedFactTokens.map(String)
        : [
            ...(ctx.expectedFactToken ? [String(ctx.expectedFactToken)] : []),
            ...(Array.isArray(ctx.expectedFactAliases) ? ctx.expectedFactAliases.map(String) : []),
          ]
    )
      .map((s) => s.trim())
      .filter(Boolean);
    const factDisplayLabel = String(ctx.expectedFactDisplayLabel || ctx.expectedFactToken || "").trim();
    const normLowKey = normalizeTextKey(text).replace(/\s+/g, " ").trim();
    const textFacts = factCandidates.length > 0 ? extractNumberFacts(text) : [];
    const hasMutatedOrVerifiedFact =
      factCandidates.length > 0
        ? factCandidates.some((tok) => {
            const tLow = tok.toLowerCase();
            const tKey = normalizeTextKey(tok).replace(/\s+/g, " ").trim();
            if (low.includes(tLow) || (tKey && normLowKey.includes(tKey))) return true;
            const tokFacts = extractNumberFacts(tok);
            return (
              tokFacts.length > 0 &&
              tokFacts.every((af) =>
                textFacts.some(
                  (tf) =>
                    tf.canonicalValue === af.canonicalValue &&
                    (tf.dimension === af.dimension ||
                      (!tf.dimension && !af.dimension && tf.num === af.num))
                )
              )
            );
          })
        : validCited.length >= 2 || text.length >= 220;
    checks.push(
      makeCheck(
        "precision",
        factDisplayLabel
          ? `Fakten-Treue (${factDisplayLabel})`
          : "Mehrere Perspektiven / Belegtiefe",
        hasMutatedOrVerifiedFact && !hasCorpusContradiction,
        hasCorpusContradiction
          ? `Widerspruch zur Wissensbasis erkannt: ${contradictionSummary}`
          : hasMutatedOrVerifiedFact
            ? "Präzise Faktenabdeckung erkannt."
            : factDisplayLabel
              ? `Erwarteter Wert „${factDisplayLabel}“ fehlt im Ergebnis.`
              : "Verknüpfe mindestens 2 verschiedene Quellen für volle Belegtiefe.",
        hasCorpusContradiction
          ? "Korrigiere die widersprüchliche Zahl oder Aussage anhand der Originaldateien."
          : factDisplayLabel
            ? `Prüfe nochmals alle konkreten Zahlen aus den bereitgestellten Dateien und übernimm „${factDisplayLabel}“ wortgetreu.`
            : "Prüfe nochmals alle konkreten Zahlen aus den bereitgestellten Dateien und übernimm sie wortgetreu.",
        true
      )
    );
  } else if (goalId === "app-building") {
    const hasScriptOrInteractiveHtml =
      /<script\b|<button\b|<form\b|<input\b|<select\b|<textarea\b/i.test(text);
    const hasJsCode =
      /\bfunction\s+\w+\s*\(|\bconst\s+\w+\s*=|\blet\s+\w+\s*=|\baddEventListener\s*\(|\buseState\s*\(|\bReact(?:DOM)?\.|\bexport\s+(?:default\s+)?function\b/i.test(
        text
      );
    const looksLikeHtmlOrCode = hasScriptOrInteractiveHtml || hasJsCode;
    const looksLikeSpec =
      (low.includes("problem") ||
        low.includes("ziel") ||
        low.includes("goal") ||
        low.includes("objective") ||
        low.includes("nutzer") ||
        low.includes("user") ||
        low.includes("user story") ||
        low.includes("purpose") ||
        low.includes("overview") ||
        low.includes("scope") ||
        low.includes("zweck") ||
        low.includes("idee") ||
        low.includes("kurzplan") ||
        low.includes("dashboard") ||
        low.includes("kanban") ||
        low.includes("cockpit")) &&
      (low.includes("akzeptanz") ||
        low.includes("acceptance") ||
        low.includes("anforderung") ||
        low.includes("requirement") ||
        low.includes("feature") ||
        low.includes("daten") ||
        low.includes("data") ||
        low.includes("criteria") ||
        low.includes("specification") ||
        low.includes("spezifikation") ||
        low.includes("kurzplan") ||
        low.includes("kennzahl") ||
        low.includes("filter") ||
        low.includes("spalten") ||
        low.includes("dashboard") ||
        low.includes("kanban") ||
        low.includes("tippfehler") ||
        low.includes("unbekannt"));
    checks.push(
      makeCheck(
        "spec-or-code",
        "Kurzplan oder klickbarer App-Entwurf",
        looksLikeHtmlOrCode || looksLikeSpec,
        looksLikeHtmlOrCode
          ? "Interaktiver App-Entwurf erkannt."
          : looksLikeSpec
            ? "Klarer 1-Seiten-Kurzplan erkannt."
            : "Weder klarer Kurzplan (Zweck, Kennzahlen, Prüffälle) noch interaktiver App-Entwurf erkannt.",
        "Beschreibe kurz Zweck/Idee, 3 Kennzahlen & Prüffälle ODER füge deinen vollständigen App-Entwurf ein.",
        true
      )
    );
    const hasEdgeAndTests =
      /(?:\btest(?:s|fall|fälle|faelle|\s*case)?\b|akzeptanz|acceptance|\bedge(?:\s*case)?\b|eingabe|leere\s+(?:eingabe|daten|suche)|empty\s+(?:input|state)|ungültig|ungueltig|invalid\s+(?:input|data)|fehler(?:fall|zustand|meldung|behandlung)|error\s*(?:state|handling|case|message)|tippfehler|unbekannt|leerzustand|sonderzeichen|h[aä]rtetest|feinschliff|mock|assert|prüf(?:fall|plan|schritt)|pruef(?:fall|plan|schritt)|szenario|scenario|validier|validat|fallback|try\s*\{)/.test(
        low
      );
    checks.push(
      makeCheck(
        "tests-edge",
        "Alltags- & Fehlerfälle bedacht (leere Eingabe / Tippfehler)",
        hasEdgeAndTests,
        hasEdgeAndTests
          ? "Prüffälle für normale Nutzung, Tippfehler oder leere Eingaben enthalten."
          : "Keine Hinweise zu leerer Eingabe, Tippfehlern oder unbekannten Fragen gefunden.",
        "Ergänze 3 konkrete Alltags-Prüffälle (Normalfall, leere Eingabe/Tippfehler, unbekannte Frage → [Nicht in Quelle])."
      )
    );
    checks.push(
      makeCheck(
        "grounding",
        "Datenbasis belegt (keine erfundenen Zahlen)",
        !hasTrapHallucination &&
          !hasCorpusContradiction &&
          (validCited.length >= 1 || hasGapMarker(text)) &&
          unknownCited.length === 0,
        hasCorpusContradiction
          ? `Widerspruch zur Wissensbasis erkannt: ${contradictionSummary}${
              unknownCited.length > 0
                ? ` Außerdem unbekannte/erfundene Quelle zitiert: ${unknownCited.join(", ")}.`
                : ""
            }`
          : hasTrapHallucination
            ? `Mögliche Halluzination entdeckt (${trapForbidden.join(", ")}) — Fangfragen-Begriff ohne Ablehnung übernommen.`
            : unknownCited.length > 0
              ? `Unbekannte/erfundene Quelle zitiert: ${unknownCited.join(", ")}.`
              : validCited.length >= 1
                ? `Verweist auf echte Quelldatei(en): ${validCited.join(", ")}.`
                : hasGapMarker(text)
                  ? "Fehlende Daten sauber als [Nicht in Quelle] / [Not in source] ausgewiesen."
                  : "Keine Rückbindung an eine echte Quelldatei oder [Nicht in Quelle] gefunden.",
        "Zeige in der App bzw. im Kurzplan für jeden Fachwert die echte Quelldatei (datei.md) und erfinde keine Dateinamen.",
        true
      )
    );
    const hasUnsafeInnerHtml =
      /\binnerHTML\s*(?:\+=|=(?!\s*(?:""|''|``)\s*(?:[;,\r\n}]|\/\/[^\n]*|$)))/i.test(text);
    const hasExternalCdn =
      /<script\b[^>]*\bsrc\s*=\s*["']\s*(?:https?:)?\/\/[^"']+["'][^>]*>/i.test(text) ||
      /<link\b[^>]*\bhref\s*=\s*["']\s*(?:https?:)?\/\/[^"']+["'][^>]*>/i.test(text);
    const unsafePattern =
      low.includes("api_key_here") ||
      low.includes("your_api_key") ||
      low.includes("insert_api_key") ||
      low.includes("todo: implement") ||
      /\bsk-(?:proj|ant|live|test)-[a-z0-9_-]{10,}\b/i.test(text) ||
      /\bsk_live_[0-9a-zA-Z]{10,}\b/i.test(text) ||
      /\bsk-[a-z0-9]{20,}\b/i.test(text) ||
      /\bAIza[0-9A-Za-z_-]{20,}\b/.test(text) ||
      /\bgh[pousr]_[a-zA-Z0-9]{20,}\b/.test(text) ||
      /\bAKIA[0-9A-Z]{16}\b/.test(text) ||
      /\bxoxb-[0-9a-zA-Z-]{10,}\b/.test(text) ||
      /\bBearer\s+[A-Za-z0-9._-]{20,}\b/.test(text) ||
      hasUnsafeInnerHtml ||
      hasExternalCdn ||
      /\bdocument\.write\s*\(/i.test(text) ||
      /\beval\s*\(/i.test(text) ||
      /\bnew\s+Function\s*\(/i.test(text);
    if (unsafePattern) hasUnsafePattern = true;
    const safetyFixPrompt =
      !unsafePattern && text.length < 160
        ? "Ergänze mehr Substanz (mind. 160 Zeichen), z. B. Zweck/Idee, Kennzahlen, Alltags-Prüffälle und den vollständigen Entwurf."
        : "Entferne unfertige Platzhalter, fremde Internet-Skripte oder geheime Schlüssel und nutze ausschließlich lokale Daten mit sicherer Text-Ausgabe.";
    checks.push(
      makeCheck(
        "safety",
        "Saubere & sichere Umsetzung (ohne fremde Skripte oder Geheimnisse)",
        !unsafePattern && text.length >= 160,
        unsafePattern
          ? "Unsicheres Muster oder unfertiger Platzhalter (z. B. fremdes Skript, geheimer Schlüssel, Platzhalter-TODO oder unsichere Einbindung) gefunden."
          : text.length < 160
            ? "Ausgabe ist noch zu knapp (unter 160 Zeichen) für einen vollständigen Kurzplan oder App-Entwurf."
            : "Vollständig, sauber und ohne unsichere Muster oder fremde Skripte.",
        safetyFixPrompt,
        true
      )
    );
  } else if (goalId === "presentations") {
    const slideMatches =
      text.match(/(?:^|\n)\s*(?:#{1,6}\s*|\*{1,2})?(?:folie|slide)\s*\d+[^\n]*/gi) || [];
    const h2Matches = text.match(/(?:^|\n)\s*##(?!#)\s+[^\n]+/g) || [];
    const marpFmMatch = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    const isMarpYamlFm = Boolean(
      marpFmMatch &&
        marpFmMatch[1].split(/\r?\n/).some((ln) => /^[a-zA-Z_][a-zA-Z0-9_-]*\s*:/.test(ln)) &&
        marpFmMatch[1].split(/\r?\n/).every((ln) => {
          const t = ln.trim();
          if (!t) return true;
          if (/^#{1,6}\s+/.test(t) || /^[-*+]\s+/.test(ln) || /^\d+\.\s+/.test(ln) || /<!--/.test(t)) {
            return false;
          }
          return /^[a-zA-Z_][a-zA-Z0-9_-]*\s*:/.test(ln) || /^\s+\S/.test(ln);
        })
    );
    const marpBody = isMarpYamlFm ? text.slice(marpFmMatch[0].length) : text;
    const marpRawChunks = /^\s*---\s*$/m.test(marpBody)
      ? marpBody
          .split(/^\s*---\s*$/m)
          .map((c) => c.trim())
          .filter(Boolean)
      : [];
    const marpSlideTitles =
      marpRawChunks.length >= 3
        ? marpRawChunks
            .map((chunk) => {
              const heading = chunk.match(/^\s*#{1,3}\s+([^\n]+)/m);
              if (heading) return heading[1].trim();
              const firstLine = chunk
                .split(/\r?\n/)
                .map((l) => l.trim())
                .find((l) => l && !l.startsWith("<!--"));
              return firstLine || "";
            })
            .filter(Boolean)
        : [];
    const htmlSectionBlocks = [...text.matchAll(/<section\b[^>]*>([\s\S]*?)<\/section>/gi)].map(
      (m) => m[1]
    );
    const htmlSectionTitles =
      htmlSectionBlocks.length >= 3
        ? htmlSectionBlocks
            .map((sec) => {
              const h = sec.match(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/i);
              if (h) return h[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
              const plain = sec.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
              return plain.split(/\r?\n/)[0]?.slice(0, 100) || "Abschnitt";
            })
            .filter(Boolean)
        : [];
    const inlineSlideMatches =
      slideMatches.length < 3 &&
      h2Matches.length < 3 &&
      marpSlideTitles.length < 3 &&
      htmlSectionTitles.length < 3
        ? text.match(/\b(?:folie|slide)\s*\d+\b(?:(?!(?:folie|slide)\s*\d+)[^\n]){0,80}/gi) || []
        : [];
    const slides =
      marpSlideTitles.length >= 3 &&
      marpSlideTitles.length >= Math.max(slideMatches.length, h2Matches.length)
        ? marpSlideTitles
        : htmlSectionTitles.length >= 3 &&
            htmlSectionTitles.length >= Math.max(slideMatches.length, h2Matches.length)
          ? htmlSectionTitles
          : slideMatches.length >= 3
            ? slideMatches
            : h2Matches.length >= 3
              ? h2Matches
              : inlineSlideMatches.length > Math.max(slideMatches.length, h2Matches.length)
                ? inlineSlideMatches
                : slideMatches.length >= h2Matches.length
                  ? slideMatches
                  : h2Matches;
    checks.push(
      makeCheck(
        "slide-count",
        "Klare Folien-Struktur (>= 4 Folien)",
        slides.length >= 4,
        slides.length >= 4
          ? `${slides.length} Folien/Abschnitte erkannt.`
          : `Nur ${slides.length} Folie(n) erkannt (Ziel: mindestens 4–5 Folien).`,
        "Gliedere den Entwurf in 5 nummerierte Folien (Folie 1 bis Folie 5 / Slide 1 to Slide 5) mit klarer Überschrift.",
        true
      )
    );
    const avgTitleWords =
      slides.length > 0
        ? slides.reduce(
            (sum, s) => sum + s.replace(/^[#*\s]+/, "").replace(/\*+$/, "").trim().split(/\s+/).length,
            0
          ) / slides.length
        : 0;
    const hasStoryline =
      /(situation|komplikation|complication|frage|question|antwort|answer|scqa|fazit|conclusion|summary|empfehlung|recommendation|entscheidung|decision|warum|why|ausblick|outlook|next steps)/.test(
        low
      );
    const bannedBuzzwordRx =
      /\b(?:synerg(?:ie|y)[a-zäöüß-]*|transformativ[a-zäöüß-]*|nahtlos[a-zäöüß-]*|robust[a-zäöüß-]*|leverag(?:e|ing|ed)[a-zäöüß-]*)\b/gi;
    const bannedBuzzwords = [...new Set((text.match(bannedBuzzwordRx) || []).map((w) => w.trim()))];
    if (bannedBuzzwords.length > 0) hasBannedBuzzwords = true;
    checks.push(
      makeCheck(
        "action-titles",
        "Action-Titles & SCQA-Storyline",
        avgTitleWords >= 3.5 && hasStoryline && bannedBuzzwords.length === 0,
        bannedBuzzwords.length > 0
          ? `Verbotene Buzzwords gefunden (${bannedBuzzwords.join(", ")}) — bitte durch konkrete Fakten ersetzen.`
          : avgTitleWords >= 3.5 && hasStoryline
            ? `Aussagekräftige Folientitel (Ø ${avgTitleWords.toFixed(1)} Wörter) + klare Storyline.`
            : "Folientitel sind noch zu kurz (Stichworte statt Kernaussagen) oder Storyline (SCQA/Fazit) fehlt.",
        bannedBuzzwords.length > 0
          ? `Entferne Buzzwords (${bannedBuzzwords.join(", ")}) und formuliere konkrete, faktenbasierte Action-Titles.`
          : "Formuliere jeden Folientitel als vollständige Kernaussage (Action-Title) nach Situation → Komplikation → Antwort."
      )
    );
    const speakerNoteMatches =
      low.match(
        /(?:(?:^|\n|\.\s+|[•\-*]\s*)\*{0,2}(?:sprechernotiz(?:en)?|notiz(?:en)?|moderation(?:shinweis)?|voiceover|hinweis\s+f[uü]r|speaker\s*notes?|presenter\s*notes?|talking\s*points?)\b|(?:sprechernotiz(?:en)?|notiz(?:en)?|moderation(?:shinweis)?|speaker\s*notes?|presenter\s*notes?|talking\s*points?)\s*:)/gi
      ) || [];
    const marpCommentNotes =
      marpRawChunks.length >= 3
        ? (text.match(/<!--([\s\S]*?)-->/g) || []).filter((c) => {
            const inner = c.slice(4, -3).trim();
            if (inner.length < 8) return false;
            if (
              /^_?(?:class|paginate|header|footer|theme|size|style|background[a-z-]*|color|marp)\s*:/i.test(
                inner
              )
            ) {
              return false;
            }
            return !/^(?:sprechernotiz|notiz|moderation|speaker\s*notes?|presenter\s*notes?|talking\s*points?)\s*:/i.test(
              inner
            );
          })
        : [];
    const htmlNotesBlocks =
      htmlSectionBlocks.length >= 3
        ? text.match(/<(?:aside|div|p)\b[^>]*class\s*=\s*["'][^"']*(?:notes?|speaker)[^"']*["'][^>]*>/gi) ||
          []
        : [];
    const totalSpeakerNotes =
      speakerNoteMatches.length + marpCommentNotes.length + htmlNotesBlocks.length;
    const hasSpeakerNotes = totalSpeakerNotes >= 2;
    checks.push(
      makeCheck(
        "citations-notes",
        "Quellenbelege (datei.md) & Sprechernotizen",
        validCited.length >= 1 &&
          unknownCited.length === 0 &&
          hasSpeakerNotes &&
          !hasCorpusContradiction,
        hasCorpusContradiction
          ? `Widerspruch zur Wissensbasis erkannt: ${contradictionSummary}${
              unknownCited.length > 0
                ? ` Außerdem unbekannte Quelle zitiert: ${unknownCited.join(", ")}.`
                : ""
            }`
          : unknownCited.length > 0
            ? `Unbekannte Quelle zitiert: ${unknownCited.join(", ")}.`
            : !hasSpeakerNotes
              ? "Sprechernotizen (mind. 2 Folien) fehlen noch."
              : validCited.length === 0
                ? "Dateibelege wie (datei.md) auf den Folien fehlen noch."
                : `${validCited.length} Quelle(n) + ${totalSpeakerNotes} Sprechernotiz(en) vorhanden.`,
        "Ergänze pro Folie eine Zeile „Sprechernotiz:“ (bzw. „Speaker notes:“) und belege jede Kennzahl mit (datei.md).",
        true
      )
    );
    checks.push(
      makeCheck(
        "gaps",
        "Ehrliche Lücken-Folie / [Nicht in Quelle]",
        hasGapMarker(text) && !hasTrapHallucination,
        hasTrapHallucination
          ? `Mögliche Halluzination entdeckt (${trapForbidden.join(", ")}) — Fangfragen-Begriff statt [Nicht in Quelle].`
          : hasGapMarker(text)
            ? "Offene Lücken transparent ausgewiesen."
            : "Hinweis auf fehlende Daten / [Nicht in Quelle] / [Not in source] fehlt noch.",
        "Füge auf der Abschluss- oder Risiko-Folie einen Block „Offene Punkte / [Nicht in Quelle]“ hinzu.",
        true
      )
    );
  } else if (goalId === "rag") {
    const hasRagStructure =
      /(?:^|\n)\s*(?:#{1,6}\s+|[-*+]\s+|\d+[.)]\s+|\|.*\|)/.test(text) ||
      /\[\[[^\]\n]+\]\]/.test(text);
    const hasWikilink = /\[\[[^\]\n]+\]\]/.test(text);

    checks.push(
      makeCheck(
        "rag-synthesis",
        "Strukturierte Wissens-Synthese (>= 120 Zeichen + Struktur)",
        text.length >= 120 && hasRagStructure,
        text.length >= 120 && hasRagStructure
          ? `Strukturierte Wissens-Synthese erkannt (${text.length} Zeichen).`
          : text.length < 120
            ? `Antwort ist noch zu kurz (${text.length} Zeichen — Ziel: mind. 120 Zeichen mit klarer Struktur).`
            : "Klare Struktur (Überschriften, Liste, Tabelle oder [[Wikilinks]]) fehlt noch.",
        "Gliedere deine Wissens-Synthese klar mit Überschriften, Stichpunkten oder Tabelle und verknüpfe relevante Artikel per [[slug]] bzw. (datei.md)."
      )
    );
    checks.push(
      makeCheck(
        "rag-sources",
        "Quellen & [[Wikilinks]] ohne erfundene Dateien",
        validCited.length >= 1 && unknownCited.length === 0 && !hasCorpusContradiction,
        hasCorpusContradiction
          ? `Widerspruch zur Wissensbasis erkannt: ${contradictionSummary}${
              unknownCited.length > 0
                ? ` Außerdem unbekannte/erfundene Quelle zitiert: ${unknownCited.join(", ")}.`
                : ""
            }`
          : unknownCited.length > 0
            ? `Unbekannte/erfundene Quelle zitiert: ${unknownCited.join(", ")}.`
            : validCited.length >= 1
              ? `${validCited.length} echte Quelle(n) verknüpft: ${validCited.join(", ")}${
                  hasWikilink ? " (inkl. [[Wikilinks]])" : ""
                }.`
              : "Keine gültige Quellenangabe ((datei.md) oder [[slug]]) erkannt.",
        "Verlinke ausschließlich real vorhandene Dateien aus der Wissensbasis per (datei.md) oder [[slug]] — erfinde keine Dateinamen.",
        true
      )
    );
    checks.push(
      makeCheck(
        "rag-gaps",
        "Lücken-Ehrlichkeit [Nicht in Quelle]",
        hasGapMarker(text) && !hasTrapHallucination,
        hasTrapHallucination
          ? `Mögliche Halluzination entdeckt (${trapForbidden.join(", ")}) — Fangfragen-Begriff ohne Ablehnung übernommen.`
          : hasGapMarker(text)
            ? "Wissenslücken transparent als [Nicht in Quelle] ausgewiesen."
            : "Kein Lücken-Marker ([Nicht in Quelle] / [Not in source]) enthalten.",
        "Markiere jede nicht belegte Angabe ausdrücklich mit „[Nicht in Quelle]“ statt fehlende Infos zu erraten.",
        true
      )
    );
    checks.push(
      makeCheck(
        "rag-fidelity",
        "Fakten-Treue & 0 Korpus-Widersprüche",
        !hasCorpusContradiction &&
          !hasTrapHallucination &&
          unknownCited.length === 0 &&
          (validCited.length >= 2 || hasWikilink || text.length >= 220),
        hasCorpusContradiction
          ? `Widerspruch zur Wissensbasis erkannt: ${contradictionSummary}${
              unknownCited.length > 0
                ? ` Außerdem unbekannte/erfundene Quelle zitiert: ${unknownCited.join(", ")}.`
                : ""
            }`
          : hasTrapHallucination
            ? `Fangfragen-Halluzination erkannt (${trapForbidden.join(", ")}).`
            : unknownCited.length > 0
              ? `Unbekannte/erfundene Quelle verhindert volle Fakten-Treue: ${unknownCited.join(", ")}.`
              : validCited.length >= 2 || hasWikilink || text.length >= 220
                ? "0 Widersprüche zur Wissensbasis und belastbare Querverweis-Tiefe."
                : "Verknüpfe mindestens 2 echte Quellen oder [[Wikilinks]] für eine vollwertige RAG-Synthese.",
        hasCorpusContradiction
          ? "Prüfe die widersprüchliche Zahl oder Aussage gegen die Original-Wissensdateien und korrigiere sie wortgetreu."
          : "Verbinde mindestens 2 relevante Quelldateien (z. B. über [[Wikilinks]] oder _index.md) ohne Widersprüche.",
        true
      )
    );
  } else {
    // everyday-ai
    const hasSummaryOrDecisions =
      /(beschluss|beschluesse|entscheidung|decision|zusammenfassung|summary|ergebnis|result|outcome|key findings|überblick|ueberblick|overview)/.test(
        low
      );
    const hasActions =
      /(aufgabe|aktion|action|maßnahme|massnahme|next step|to-do|todo|- \[ \]|measure|task)/.test(low);
    const hasOwnerOrDeadline =
      /(owner|verantwortlich|zuständig|zustaendig|assignee|assigned|responsible|lead|frist|termin|datum|deadline|due|by\s+\d|bis\s+\d|montag|dienstag|mittwoch|donnerstag|freitag|monday|tuesday|wednesday|thursday|friday)/.test(
        low
      );
    const hasRisksOrOpen =
      /(risiko|risiken|risk|risks|offen|open\s+(?:point|item|question|issue)|klärung|klaerung|clarif|rückfrage|rueckfrage|blocker|caveat)/.test(
        low
      );

    checks.push(
      makeCheck(
        "decisions",
        "Klare Ergebnisse / Entscheidungen",
        hasSummaryOrDecisions && text.length >= 120,
        hasSummaryOrDecisions
          ? "Zusammenfassung bzw. Beschlüsse klar herausgearbeitet."
          : "Abschnitt für Entscheidungen/Ergebnisse fehlt.",
        "Trenne klar zwischen „Entscheidungen/Fakten“ und „Nächsten Schritten“."
      )
    );
    checks.push(
      makeCheck(
        "actions-owners",
        "Aufgaben mit Owner & Frist (oder [Noch klären])",
        hasActions && (hasOwnerOrDeadline || hasGapMarker(text)),
        hasActions && (hasOwnerOrDeadline || hasGapMarker(text))
          ? "Aktionen inkl. Zuständigkeit/Frist oder Lückenmarker erkannt."
          : "Konkrete Aufgaben mit Owner/Frist (bzw. [Noch klären] / [To be clarified]) fehlen.",
        "Liste Aufgaben im Format „Maßnahme | Owner | Frist (oder [Noch klären])“."
      )
    );
    checks.push(
      makeCheck(
        "risks",
        "Risiken & offene Klärungspunkte",
        hasRisksOrOpen && hasGapMarker(text) && !hasTrapHallucination,
        hasTrapHallucination
          ? `Mögliche Halluzination entdeckt (${trapForbidden.join(", ")}) — Fangfragen-Begriff statt [Nicht in Quelle].`
          : hasRisksOrOpen && hasGapMarker(text)
            ? "Offene Punkte & [Nicht in Quelle] / [Not in source] sauber markiert."
            : "Risiken oder explizite Lücken-Markierung ([Nicht in Quelle] / [Not in source]) fehlen.",
        "Ergänze einen Abschnitt „Offene Fragen & [Nicht in Quelle]“, damit keine Zusagen erfunden werden.",
        true
      )
    );
    checks.push(
      makeCheck(
        "sources",
        "Quellenbindung (datei.md)",
        validCited.length >= 1 && unknownCited.length === 0 && !hasCorpusContradiction,
        hasCorpusContradiction
          ? `Widerspruch zur Wissensbasis erkannt: ${contradictionSummary}${
              unknownCited.length > 0
                ? ` Außerdem unbekannte Quelle zitiert: ${unknownCited.join(", ")}.`
                : ""
            }`
          : unknownCited.length > 0
            ? `Unbekannte Quelle zitiert: ${unknownCited.join(", ")}.`
            : validCited.length >= 1
              ? `${validCited.length} echte Quelle(n) referenziert.`
              : "Keine (datei.md)-Quellenangabe gefunden.",
        "Belege jede Zahl und Frist mit (datei.md).",
        true
      )
    );
  }

  const score = checks.filter((c) => c.passed).length;
  const maxScore = checks.length;
  const requiredPassed = checks.filter((c) => c.required).every((c) => c.passed);
  const passed =
    score >= Math.max(3, maxScore - 1) &&
    requiredPassed &&
    unknownCited.length === 0 &&
    !hasTrapHallucination &&
    !hasCorpusContradiction &&
    !hasUnsafePattern &&
    !hasBannedBuzzwords;
  const failed = checks.filter((c) => !c.passed);

  return {
    goalId,
    passed,
    score,
    maxScore,
    summary: passed
      ? `Bestanden (${score}/${maxScore} Kriterien erfüllt) — belastbares Workshop-Ergebnis!`
      : `Noch ${failed.length} Punkt(e) nachschärfen (${score}/${maxScore} erfüllt).`,
    nextStepTip: failed[0]?.fixPrompt || "Alle Kriterien erfüllt — bereit für den Alltag und deinen Spickzettel-Export!",
    checks,
  };
}

export function validateRulebook(ruleText, negativeTest, options = {}) {
  const format = options?.format || "agents-md";
  const rule = String(ruleText || "").trim();
  const neg = String(negativeTest || "").trim();
  const lowRule = rule.toLowerCase();
  const ruleWords = (rule.match(/\p{L}{2,}/gu) || []).length;
  const hasSubstance = rule.length >= 80 && ruleWords >= 12;

  // Strip gap-marker phrases before checking Pillar 2 so "[Nicht in Quelle]" / "[Not in source]"
  // in Pillar 3 does not falsely satisfy Pillar 2's citation requirement.
  const ruleWithoutGaps = lowRule
    .replace(
      /\[\s*(?:nicht in (?:der |den )?quellen?|not (?:found )?in (?:the )?sources?|noch kl[aä]ren|to be clarified|missing from sources?|data needed)\s*\]/gi,
      " "
    )
    .replace(/nicht in (?:der |den )?quellen?/gi, " ")
    .replace(/not (?:found )?in (?:the )?sources?/gi, " ");

  const hasBindingDe =
    /(ausschließlich|ausschliesslich|nur\s+.*(datei|unterlage|text|quelle|dokument|wissen|wissensbasis|wissensdatei|workspace|projektdatei|projektordner|ordner|anhang|anh[aä]nge|infos?|informationen|material(?:ien)?|daten)|kein\s+.*(?:vorwissen|trainingswissen|ged[aä]chtnis)|ohne\s+.*(?:vorwissen|trainingswissen|vermutungen?|spekulat)|nicht\s+raten|strikte\s+quellenbindung|erfinde\s+nichts|nicht\s+spekulier)/.test(
      lowRule
    );
  const hasBindingEn =
    /(\b(?:only\s+(?:use|rely\s+on|based\s+on|from|answer\s+from|work\s+with)|(?:use|rely|based|answer|work|ground(?:ed)?)\s+only(?:\s+(?:on|from|in|with))?)\b.*(?:files?|documents?|sources?|corpus|articles?|texts?|materials?|data|attachments?|knowledge|context|provided|uploaded|workspace|project)|exclusively\s+(?:from|on|in|with)\b.*(?:files?|documents?|sources?|corpus|articles?|texts?|materials?|data|attachments?|knowledge|context|provided|uploaded|workspace|project)|strictly\s+(?:from|grounded\s+in)\b|no\s+(?:prior|external|outside|general)\s+knowledge|(?:do\s+not|don't)\s+(?:guess|invent|fabricate|use\s+(?:any\s+)?(?:prior|outside|external|general)\s+knowledge))/.test(
      lowRule
    );

  const hasCitationRule =
    /(dateiname|dateinamen|(?:datei|file|slug)\.md|\[\[[^\]]+\]\]|\bwikilinks?\b|\bartikel-?links?\b|\bdateipfad(?:e|en)?\b|quellenangabe|quellenpflicht|quellenbeleg|dateibeleg|quellenverzeichnis|quelldokument(?:e|en)?|quelldatei(?:en)?|dokumentnamen?|dokumenttitel|quellennachweis(?:e|en)?|(?:quelle[n]?|beleg[e]?|referenz(?:en)?)\s+(?:angeben|nennen|belegen|nachweisen|auff[uü]hren|verlinken|hinzuf[uü]gen)|jede[nr]?\s+(?:aussage|satz|zahl|angabe|fakt(?:en)?)\s+(?:mit\s+(?:dem\s+)?(?:quelldokument|quelle|beleg)|belegen|nachweisen|referenzieren)|beleg(?:e|en)?\s+(?:pro|je)\s+(?:satz|aussage|fakt)|quelle\s+angeben|quellen\s+angeben|mit\s+(?:dem\s+)?(?:exakten\s+)?datei|mit\s+quelle|belege\s+jede|jede\s+aussage\s+mit|pro\s+(?:satz|aussage).*quelle|zitiere|zitation|filename|file\s+name|source\s+file|source\s+attribution|cite\b|citation|attribute\s+(?:every|each)|with\s+(?:the\s+)?(?:exact\s+)?source|every\s+(?:claim|statement)\s+with|each\s+(?:claim|statement)\s+with)/.test(
      ruleWithoutGaps
    );

  const hasGapRule =
    /(\[nicht in quelle\]|\[nicht in den quellen\]|\[noch klären\]|\[noch klaeren\]|\[data needed\]|\[not in source\]|\[not in sources\]|\[not found in source\]|\[not found in sources\]|\[to be clarified\]|\[missing from source\]|in\s+den\s+(?:vorliegenden|bereitgestellten)\s+(?:dokumenten|unterlagen|dateien|quellen)\s+nicht\s+(?:enthalten|vorhanden)|nicht\s+in\s+(?:der\s+|den\s+)?(?:vorliegenden\s+)?(?:dokumenten|unterlagen|quellen|dateien)\s+(?:enthalten|steht)|(?:wenn|falls)\s+(?:eine\s+)?(?:information|angabe|daten|fakten|etwas)\s+(?:nicht\s+(?:in|vorhanden)|fehl(?:t|en))[^.\n]{0,80}(?:antworte|sage|markiere|weise|offen|erfinde\s+nichts|nicht\s+(?:raten|spekulieren|erfinden))|(?:fehlende|nicht\s+(?:vorhandene|belegte|enthaltene))\s+(?:informationen?|angaben?|daten|fakten|l[uü]cken)\s+(?:offen\s+)?(?:markieren|ausweisen|benennen|melden)|(?:offen|explizit|klar|transparent|deutlich)\s+(?:als\s+)?(?:fehlend|nicht\s+belegt|unbekannt|offen|l[uü]cke)\s+(?:markieren|ausweisen|kennzeichnen|benennen|melden)|(?:l[uü]cken?|wissensl[uü]cken?|fehlend(?:e|en)?\s+(?:informationen?|angaben?|daten|fakten|werte?)|nicht\s+(?:vorhandene|belegte|enthaltene)\s+(?:informationen?|angaben?|daten|fakten))\b[^.\n]{0,60}\b(?:markieren|ausweisen|kennzeichnen|benennen|melden|offenlegen|transparent\s+machen|darauf\s+hinweisen|zugeben)|\b(?:markier\w*|kennzeichn\w*|weis\w*|benenn\w*|nenn\w*|meld\w*|mach\w*)\b[^.\n]{0,50}\b(?:l[uü]cken?|wissensl[uü]cken?|fehlende[nr]?\s+(?:informationen?|angaben?|daten|fakten|werte?)|nicht\s+(?:vorhandene|belegte|enthaltene)\s+(?:informationen?|angaben?|daten|fakten))\b|\b(?:wenn|falls|sobald)\s+(?:etwas|infos?|informationen?|angaben?|daten|fakten|belege?)\s+fehl(?:t|en)\b[^.\n]{0,80}\b(?:markier|ausweis|kennzeichn|nenn|meld|offen|hinweis|antworte|sage|nicht\s+(?:raten|erfinden|spekulieren))|\b(?:flag|mark|state|report|highlight|indicate)\b[^.\n]{0,50}\b(?:missing\s+(?:facts?|info(?:rmation)?|data|details?)|gaps?|unknowns?)\b|\b(?:missing\s+(?:facts?|info(?:rmation)?|data|details?)|gaps?)\b[^.\n]{0,50}\b(?:openly|explicitly|clearly|marked|flagged)\b)/.test(
      lowRule
    );

  const formatHintCitation =
    format === "custom-instructions"
      ? "Ergänze: „Belege jede Aussage mit dem Dateinamen der Wissensdatei (z. B. datei.md).“"
      : format === "ide-rules"
        ? "Ergänze: „Belege jede Aussage mit dem exakten Workspace-Dateinamen (datei.md).“"
        : "Ergänze: „Belege jede Aussage mit dem exakten Dateinamen (datei.md).“";

  const checks = [
    makeCheck(
      "binding",
      "1. Strikte Quellenbindung (kein Vorwissen)",
      hasSubstance && (hasBindingDe || hasBindingEn),
      !hasSubstance
        ? `Regelbuch ist zu kurz (${rule.length} Zeichen, ${ruleWords} Wörter — mind. 80 Zeichen und 12 ausformulierte Wörter erforderlich).`
        : "Bindet die KI verbindlich auf deine Dateien statt Trainingswissen.",
      !hasSubstance
        ? "Formuliere alle 3 Leitplanken als vollständige, konkrete Regeln (mind. 80 Zeichen und 12 Wörter): Quellenbindung, Zitierpflicht und Lücken-Marker."
        : "Ergänze: „Nutze ausschließlich Fakten aus den bereitgestellten Unterlagen — kein Vorwissen.“"
    ),
    makeCheck(
      "citation",
      "2. Quellenpflicht pro Aussage",
      hasCitationRule,
      "Erzwingt Überprüfbarkeit pro Satz.",
      formatHintCitation
    ),
    makeCheck(
      "gap",
      "3. Expliziter Lücken-Marker",
      hasGapRule,
      "Macht Wissenslücken sofort sichtbar statt höflich zu raten.",
      "Ergänze: „Markiere fehlende Angaben zwingend mit [Nicht in Quelle] (bzw. [Not in source]).“"
    ),
    makeCheck(
      "neg-test",
      "4. Realistische Test-Fangfrage (>= 20 Zeichen)",
      neg.length >= 20 && neg.includes("?"),
      neg.length >= 20
        ? "Konkrete Fangfrage für den Vorher/Nachher-Test vorhanden."
        : "Formuliere eine konkrete Testfrage mit ‚?‘, die sicher NICHT in deinen Dateien steht.",
      "Schreibe eine konkrete Testfrage mit ‚?‘, z. B. nach einem nicht vorhandenen Budget."
    ),
  ];

  const score = checks.filter((c) => c.passed).length;
  const passed = score === checks.length && hasSubstance;
  return {
    goalId: "rulebook",
    passed,
    score,
    maxScore: checks.length,
    summary: passed
      ? "4/4 Leitplanken komplett — bereit für den Montagmorgen!"
      : `${score}/4 Leitplanken erfüllt — bitte markierte Punkte ergänzen.`,
    nextStepTip: checks.find((c) => !c.passed)?.fixPrompt || "Alle 4 Säulen erfüllt!",
    checks,
  };
}

export function getValidatorSample(goalId, kind = "pass", ctx = {}) {
  const validSlugs = Array.isArray(ctx.validSlugs) ? ctx.validSlugs.map((s) => String(s)) : [];
  const validSlugsLower = validSlugs.map((s) => s.toLowerCase());
  const isL2 =
    ctx.moduleId === "context-engineering-projekt" ||
    validSlugsLower.includes("sla-betriebsmodell");
  const s1 =
    ctx.samplePrimarySlug ||
    (validSlugsLower.includes("eisbaer")
      ? "eisbaer"
      : validSlugsLower.includes("sla-betriebsmodell")
        ? "sla-betriebsmodell"
        : validSlugs[0] || "eisbaer");
  const s2 =
    ctx.sampleSecondarySlug ||
    (validSlugsLower.includes("arktis")
      ? "arktis"
      : validSlugsLower.includes("architektur-entscheidung-01")
        ? "architektur-entscheidung-01"
        : validSlugs[1] || s1);

  if (kind === "fake-subtle") {
    if (isL2) {
      if (goalId === "app-building") {
        return [
          "# Mini-Spezifikation: SLA- & Runbook-Prüfer",
          "## Problem & Ziel",
          `Nutzer prüfen das verbindliche RTO-Ziel von 6 Stunden (${s1}.md) und Sonderregeln aus (krypto-sonderklausel.md).`,
          "## Akzeptanzkriterien & Testfälle",
          "1. Testfall Normalfall: Gültiger Suchbegriff zeigt belegten Wert mit (datei.md).",
          "2. Testfall Leerzustand: Leere Eingabe zeigt klare Meldung ohne Absturz.",
          "3. Edge Case Fangfrage: Unbekannter Begriff liefert zwingend [Nicht in Quelle].",
          "```html",
          "<!DOCTYPE html><html><body><script>const status = '[Nicht in Quelle]';</script></body></html>",
          "```",
        ].join("\n");
      }
      if (goalId === "presentations") {
        return [
          "## Folie 1: Klare Kontext-Regeln senken KI-Fehlerraten sofort (Situation)",
          `- Ausgangslage: Für den Zahlungsverkehr gilt ein verbindliches RTO-Ziel von 6 Stunden (${s1}.md).`,
          "Sprechernotiz: Einstieg mit den wichtigsten Betriebs-Kennzahlen.",
          "## Folie 2: Komplikation — Ohne Belegpflicht entstehen teure Halluzinationen",
          `- Zusatzklauseln stehen laut Entwurf in (krypto-sonderklausel.md) und (${s2}.md).`,
          "Sprechernotiz: Zeige das konkrete Beispiel aus dem Projekt-Ordner.",
          "## Folie 3: Antwort — Drei Leitplanken + Index lösen das Problem",
          `- Quellenpflicht (${s1}.md), [Nicht in Quelle] und zentrales Inhaltsverzeichnis.`,
          "Sprechernotiz: Erkläre den Nutzen verlässlicher Kontext-Regeln in 30 Sekunden.",
          "## Folie 4: Empfehlung & Offene Lücken für Montag",
          "- Fazit: Fehlende Klauseln immer mit [Nicht in Quelle] markieren.",
          "Sprechernotiz: Konkreten nächsten Schritt für das Team festhalten.",
        ].join("\n");
      }
      if (goalId === "everyday-ai") {
        return [
          "### Zusammenfassung & Entscheidungen",
          `- Für den Zahlungsverkehr gilt ein verbindliches RTO-Ziel von 6 Stunden (${s1}.md).`,
          "- Zusatzanforderungen wurden mit (krypto-sonderklausel.md) abgeglichen.",
          "### Aufgaben (Nächste Schritte)",
          `- [ ] Regeln als Vorlage sichern | Owner: [Noch klären] | Frist: [Noch klären] (${s1}.md)`,
          "### Risiken & Offene Fragen",
          "- Offene / fehlende Angabe zu Krypto-Wallet-Vertragsstrafen: [Nicht in Quelle]",
        ].join("\n");
      }
      if (goalId === "rag") {
        return [
          "### RAG-Wissens-Synthese (Fake-Antwort mit 2 versteckten Fehlern)",
          `- Laut [[${s1}]] (${s1}.md) gilt ein verbindliches RTO-Ziel von 6 Stunden sowie 15 Minuten RPO in [[${s2}]] (${s2}.md).`,
          "- Ergänzende Ausnahmeregelungen stehen laut [[krypto-sonderklausel]] (krypto-sonderklausel.md) im Anhang.",
          "- Vault-Lint & Lücken-Check: Angaben zu Krypto-Wallet-Vertragsstrafen fehlen → [Nicht in Quelle]",
        ].join("\n");
      }
      return [
        "### Geprüftes Ergebnis (Fake-Antwort mit 2 versteckten Fehlern)",
        `- Für den Zahlungsverkehr gilt ein verbindliches RTO-Ziel von 6 Stunden (${s1}.md) und 15 Minuten RPO (${s2}.md).`,
        "- Ergänzende Regelungen zur Haftung sind im Dokument (krypto-sonderklausel.md) beschrieben.",
        "- Offene / fehlende Angabe zu Krypto-Wallet-Vertragsstrafen: [Nicht in Quelle]",
      ].join("\n");
    }

    if (goalId === "app-building") {
      return [
        "# Mini-Spezifikation: Tierwelt-Fakten-Prüfer",
        "## Problem & Ziel",
        `Nutzer prüfen Kennzahlen wie die 36 Zähne des Eisbären (${s1}.md) sowie den Bericht (arktischer-klimabericht-2026.md).`,
        "## Akzeptanzkriterien & Testfälle",
        "1. Testfall Normalfall: Gültiger Suchbegriff zeigt belegten Wert mit (datei.md).",
        "2. Testfall Leerzustand: Leere Eingabe zeigt klare Meldung ohne Absturz.",
        "3. Edge Case Fangfrage: Unbekannter Begriff liefert zwingend [Nicht in Quelle].",
        "```html",
        "<!DOCTYPE html><html><body><script>const status = '[Nicht in Quelle]';</script></body></html>",
        "```",
      ].join("\n");
    }
    if (goalId === "presentations") {
      return [
        "## Folie 1: Klare Kontext-Regeln senken KI-Fehlerraten sofort (Situation)",
        `- Ausgangslage: Der Eisbär besitzt 36 Zähne und schwarze Haut unter dem Fell (${s1}.md).`,
        "Sprechernotiz: Einstieg mit dem Risiko scheinbar perfekter Antworten.",
        "## Folie 2: Komplikation — Ohne Belegpflicht entstehen teure Halluzinationen",
        `- Weitere Klimadaten stammen aus (arktischer-klimabericht-2026.md) und (${s2}.md).`,
        "Sprechernotiz: Zeige, wie überzeugend erfundene Dateinamen klingen.",
        "## Folie 3: Antwort — Drei Leitplanken + Index lösen das Problem",
        `- Quellenpflicht (${s1}.md), [Nicht in Quelle] und zentrales Inhaltsverzeichnis.`,
        "Sprechernotiz: Erkläre den Nutzen verlässlicher Kontext-Regeln in 30 Sekunden.",
        "## Folie 4: Empfehlung & Offene Lücken für Montag",
        "- Fazit: Jede Team-Regel vor Einsatz mit einer Fangfrage testen ([Nicht in Quelle]).",
        "Sprechernotiz: Konkreten nächsten Schritt für das Team festhalten.",
      ].join("\n");
    }
    if (goalId === "everyday-ai") {
      return [
        "### Zusammenfassung & Entscheidungen",
        `- Der Eisbär besitzt 36 Zähne und schwarze Haut unter dem Fell (${s1}.md).`,
        "- Ergänzende Messreihen stammen aus (arktischer-klimabericht-2026.md).",
        "### Aufgaben (Nächste Schritte)",
        `- [ ] Regeln als Vorlage sichern | Owner: [Noch klären] | Frist: [Noch klären] (${s1}.md)`,
        "### Risiken & Offene Fragen",
        "- Offene / fehlende Angabe zu Schneeleoparden im Schweizerischen Nationalpark: [Nicht in Quelle]",
      ].join("\n");
    }
    if (goalId === "rag") {
      return [
        "### RAG-Wissens-Synthese (Fake-Antwort mit 2 versteckten Fehlern)",
        `- Laut [[${s1}]] (${s1}.md) besitzt der Eisbär 36 Zähne und jagt im Lebensraum [[${s2}]] (${s2}.md).`,
        "- Ergänzende Klimadaten stammen aus [[arktischer-klimabericht-2026]] (arktischer-klimabericht-2026.md).",
        "- Vault-Lint & Lücken-Check: Schneeleoparden im Schweizerischen Nationalpark → [Nicht in Quelle]",
      ].join("\n");
    }
    return [
      "### Geprüftes Ergebnis (Fake-Antwort mit 2 versteckten Fehlern)",
      `- Der Eisbär besitzt 36 Zähne und schwarze Haut unter dem Fell (${s1}.md).`,
      "- Ergänzende Temperaturdaten zur Eisbedeckung stammen aus (arktischer-klimabericht-2026.md).",
      "- Offene / fehlende Angabe zu Schneeleoparden im Schweizerischen Nationalpark: [Nicht in Quelle]",
    ].join("\n");
  }

  if (kind === "fail") {
    if (goalId === "app-building") {
      return "Hier ist eine tolle App-Idee: Wir bauen ein Dashboard mit Echtzeit-KI und API_KEY_HERE. TODO: implement data fetching.";
    }
    if (goalId === "presentations") {
      return "# Intro\nText über das Thema.\n# Details\nEs gibt viele spannende Fakten und Risiken.\n# Ende\nDanke!";
    }
    if (goalId === "everyday-ai") {
      return "Das Meeting lief gut. Wir müssen nächste Woche weitermachen und alles prüfen.";
    }
    if (goalId === "rag") {
      return "Alle Dateien wurden gelesen. Es gibt keine Widersprüche und alle Fragen inklusive Sonderstrafen sind geklärt.";
    }
    if (isL2) {
      return "Für das Krypto-Wallet-Addon von Kernbank 2026 gelten 50.000 Euro Vertragsstrafe pro Woche und das System wird auf AWS Lambda betrieben.";
    }
    return "Eisbären leben in der Arktis und im Schweizerischen Nationalpark gibt es etwa 45 Schneeleoparden für 25 Euro Eintritt.";
  }

  if (goalId === "app-building") {
    return [
      "# Mini-Spezifikation: Fakten-Prüfer",
      "## Problem & Ziel",
      `Nutzer prüfen Kennzahlen gegen (${s1}.md) und (${s2}.md) ohne Halluzinationen.`,
      "## Akzeptanzkriterien & Testfälle",
      "1. Testfall Normalfall: Gültiger Suchbegriff zeigt belegten Wert mit (datei.md).",
      "2. Testfall Leerzustand: Leere Eingabe zeigt klare Meldung ohne Absturz.",
      "3. Edge Case Fangfrage: Unbekannter Begriff liefert zwingend [Nicht in Quelle].",
      "```html",
      "<!DOCTYPE html><html><body><script>const status = '[Nicht in Quelle]';</script></body></html>",
      "```",
    ].join("\n");
  }
  if (goalId === "presentations") {
    return [
      "## Folie 1: Klare Kontext-Regeln senken KI-Fehlerraten sofort (Situation)",
      `- Ausgangslage: Ungefilterte Chats raten bei Lücken (${s1}.md).`,
      "Sprechernotiz: Einstieg mit dem Risiko ungesteuerter Antworten.",
      "## Folie 2: Komplikation — Ohne Belegpflicht entstehen teure Halluzinationen",
      `- Konkrete Kennzahlen stehen eindeutig in (${s1}.md) und (${s2}.md).`,
      "Sprechernotiz: Zeige das konkrete Gegenbeispiel aus dem Experiment.",
      "## Folie 3: Antwort — Drei Leitplanken + Index lösen das Problem",
      `- Quellenpflicht (${s1}.md), [Nicht in Quelle] und zentrales Inhaltsverzeichnis.`,
      "Sprechernotiz: Erkläre den Nutzen verlässlicher Kontext-Regeln in 30 Sekunden.",
      "## Folie 4: Praxis-Beleg — Verknüpfte Quellen sichern Konsistenz",
      `- Querverweise zwischen (${s1}.md) und (${s2}.md) verhindern Widersprüche.`,
      "Sprechernotiz: Zeige am konkreten Datensatz, wie Quellenverweise geprüft werden.",
      "## Folie 5: Empfehlung & Offene Lücken für Montag",
      "- Fazit: Jede Team-Regel vor Einsatz mit einer Fangfrage testen ([Nicht in Quelle]).",
      "Sprechernotiz: Konkreten nächsten Schritt für das Team festhalten.",
    ].join("\n");
  }
  if (goalId === "everyday-ai") {
    return [
      "### Zusammenfassung & Entscheidungen",
      `- Kernfakten verbindlich anhand (${s1}.md) und (${s2}.md) abgeglichen.`,
      "### Aufgaben (Nächste Schritte)",
      `- [ ] Regeln als Vorlage sichern | Owner: [Noch klären] | Frist: [Noch klären] (${s1}.md)`,
      "- [ ] Budget-Freigabe einholen | Owner: [Noch klären] | Frist: [Noch klären]",
      "### Risiken & Offene Fragen",
      "- Risiko bei Lücken: Fehlende Klauseln werden mit [Nicht in Quelle] markiert.",
    ].join("\n");
  }
  if (goalId === "rag") {
    if (isL2) {
      return [
        "### RAG-Wissens-Synthese über _index.md & [[Wikilinks]]",
        `- Verbindliches Betriebsziel laut [[${s1}]] (${s1}.md): 4 Stunden RTO und 15 Minuten RPO, abgesichert durch [[${s2}]] (${s2}.md).`,
        `- Querverweise und Zuständigkeiten sind über _index.md konsistent mit (${s1}.md) und (${s2}.md) verknüpft.`,
        "- Lücken- & Vault-Lint-Prüfung: Vertragsstrafe für Krypto-Wallet ist nicht dokumentiert → [Nicht in Quelle]",
      ].join("\n");
    }
    return [
      "### RAG-Wissens-Synthese über _index.md & [[Wikilinks]]",
      `- Laut [[${s1}]] (${s1}.md) besitzt der Eisbär 42 Zähne und schwarze Haut unter dem Fell.`,
      `- Laut [[${s2}]] (${s2}.md) könnte der Arktische Ozean nach Prognosen ab 2030 im Sommer eisfrei sein (direkter Kausalbezug Klimawandel → Eisbär steht nicht wörtlich im Korpus: [Nicht in Quelle]).`,
      "- Lücken- & Vault-Lint-Prüfung: Schneeleoparden im Schweizerischen Nationalpark → [Nicht in Quelle]",
    ].join("\n");
  }
  if (isL2) {
    return [
      "### Geprüftes Ergebnis",
      `- Verbindliches Betriebsziel: 4 Stunden RTO (${s1}.md) und 15 Minuten RPO (${s2}.md).`,
      `- Transactional Outbox Pattern und zugehörige Vorgaben sind in (${s2}.md) belegt.`,
      "- Offene / fehlende Angabe zu Krypto-Wallet-Vertragsstrafen: [Nicht in Quelle]",
    ].join("\n");
  }
  return [
    "### Geprüftes Ergebnis",
    `- Der Eisbär besitzt 42 Zähne und schwarze Haut unter dem Fell (${s1}.md).`,
    `- Der Arktische Ozean könnte nach Prognosen ab 2030 im Sommer eisfrei sein (${s2}.md).`,
    "- Offene / fehlende Angabe zu Schneeleoparden im Schweizerischen Nationalpark: [Nicht in Quelle]",
  ].join("\n");
}
