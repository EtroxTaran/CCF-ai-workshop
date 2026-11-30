#!/usr/bin/env node
/**
 * Build modular static JSON bundles for every module under modules/<slug>/ into
 * workshop-ui/public/modules/<slug>/{data.json,searchIndex.json} + catalog.json.
 *
 * Usage:
 *   node scripts/build_modules.mjs
 *   node scripts/build_modules.mjs --check   # exits non-zero if generated files are stale
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter } from "../shared/corpus-engine.mjs";
import { validateRulebook } from "../shared/output-validator.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const MODULES_DIR = path.join(ROOT, "modules");
const OUT_ROOT = path.join(ROOT, "workshop-ui", "public", "modules");
const LEGACY_DATA_PATH = path.join(ROOT, "scripts", "legacy-export", "workshopData.json");
const LEGACY_INDEX_PATH = path.join(ROOT, "scripts", "legacy-export", "searchIndex.json");

const checkMode = process.argv.includes("--check");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeOrCheckFile(filePath, nextContent, diffs) {
  if (checkMode) {
    if (!fs.existsSync(filePath)) {
      diffs.push(`Missing generated file: ${path.relative(ROOT, filePath)}`);
      return;
    }
    const existing = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
    const expected = nextContent.replace(/\r\n/g, "\n");
    if (existing !== expected) {
      diffs.push(`Stale generated file: ${path.relative(ROOT, filePath)}`);
    }
    return;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, nextContent, "utf8");
}

function loadAudioGuides(modDir, spec) {
  if (!spec.audioScriptsFile) return spec.audioGuides || {};
  const audioPath = path.join(modDir, spec.audioScriptsFile);
  if (!fs.existsSync(audioPath)) return spec.audioGuides || {};
  const raw = readJson(audioPath);
  const out = {};
  for (const [id, entry] of Object.entries(raw)) {
    out[id] = {
      title: entry.title || id,
      durationLabel: entry.durationLabel || "0:20",
      transcript: entry.transcript || entry.tts || "",
    };
  }
  return out;
}

function cleanInlineMarkdown(text) {
  return String(text || "")
    .replace(/^[-*+]\s+/, "")
    .replace(/\[\[[^\]|#]+(?:#[^\]|]*)?\|([^\]]+)\]\]/g, "$1")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function truncateCleanSentence(text, maxLen = 120) {
  const normalized = String(text || "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/:+$/, "")
    .trim();
  if (!normalized) return "";
  if (normalized.length <= maxLen) return normalized;

  const slice = normalized.slice(0, maxLen + 1);
  // Protect German abbreviations & initials (Mio., Mrd., ca., bzw., Dr., K., T., S., M.) from false sentence splits
  const ABBR_SUFFIX_RE = /(?:^|\s)(?:[A-ZÄÖÜ]|Mio|Mrd|Std|Min|inkl|exkl|bzw|ca|usw|etc|Dr|Nr|Abs|Art|vgl|ggf|max|min|z\.?\s*B|u\.?\s*a)\.\s*$/i;
  const sentenceEnds = [...slice.matchAll(/[.!?](?=\s|$)/g)].filter((m) => {
    if (m[0] !== ".") return true;
    const prefix = slice.slice(0, m.index + 1);
    return !ABBR_SUFFIX_RE.test(prefix);
  });
  const lastSentenceEnd = sentenceEnds.length
    ? sentenceEnds[sentenceEnds.length - 1].index + 1
    : -1;
  if (lastSentenceEnd >= Math.floor(maxLen * 0.45)) {
    return normalized.slice(0, lastSentenceEnd).trim().replace(/:+$/, "").trim();
  }

  let cutIdx = slice.lastIndexOf(" ");
  if (cutIdx < Math.floor(maxLen * 0.4)) {
    cutIdx = maxLen;
  }
  let candidate = normalized.slice(0, cutIdx).trim();
  // Never leave an unclosed inline-code span or wikilink
  if ((candidate.match(/`/g) || []).length % 2 !== 0) {
    const lastTick = candidate.lastIndexOf("`");
    if (lastTick > 0) candidate = candidate.slice(0, lastTick).trim();
  }
  const openWiki = candidate.lastIndexOf("[[");
  const closeWiki = candidate.lastIndexOf("]]");
  if (openWiki > closeWiki) {
    candidate = candidate.slice(0, openWiki).trim();
  }
  candidate = candidate.replace(/[,;:\-–]+$/, "").trim();
  return candidate ? `${candidate} …` : "";
}

function extractSummary(body) {
  const lines = String(body || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && !l.startsWith("---") && !l.startsWith("|"));
  return truncateCleanSentence(cleanInlineMarkdown(lines[0] || ""), 220);
}

function extractKeyPoints(body) {
  return String(body || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("- ") || /^\d+\.\s/.test(l))
    .slice(0, 6)
    .map((l) => cleanInlineMarkdown(l.replace(/^-\s+|^\d+\.\s+/, "").trim()));
}

function extractWikilinks(body) {
  const matches = String(body || "").match(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g) || [];
  return [...new Set(matches.map((w) => w.slice(2, -2).split("|")[0].trim()).filter(Boolean))];
}

function buildDeclarativeCorpus(modDir, spec) {
  const corpusDir = path.join(modDir, "corpus");
  if (!fs.existsSync(corpusDir)) {
    throw new Error(`Module '${spec.id}' missing corpus/ directory`);
  }

  const excludedFiles = new Set([
    "_index.md",
    "agents.md",
    "claude.md",
    "gemini.md",
    "copilot-instructions.md",
  ]);
  const files = fs
    .readdirSync(corpusDir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        !entry.name.startsWith(".") &&
        entry.name.toLowerCase().endsWith(".md") &&
        !excludedFiles.has(entry.name.toLowerCase())
    )
    .map((entry) => entry.name)
    .sort();

  const vaultArticles = [];
  const searchIndex = {};

  for (const file of files) {
    const slug = file.replace(/\.md$/, "");
    const raw = fs.readFileSync(path.join(corpusDir, file), "utf8").replace(/\r\n/g, "\n");
    const { meta, body } = parseFrontmatter(raw);
    const titleMatch = body.match(/^#\s+(.+)$/m);
    const title = meta.title || (titleMatch ? titleMatch[1].trim() : slug);
    const category = meta.category || spec.taxonomy?.categories?.[0]?.id || "dokument";
    const group = meta.group || meta.habitat || "Allgemein";
    const summary = meta.summary || extractSummary(body);
    const keyPoints = extractKeyPoints(body);
    const related = extractWikilinks(body);

    vaultArticles.push({
      slug,
      title,
      category,
      habitat: group,
      group,
      status: meta.status || "aktiv",
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      summary,
      related,
      source_file: `corpus/${file}`,
      key_points: keyPoints,
    });
    searchIndex[slug] = body.trim();
  }

  const starterSlugs = Array.isArray(spec.starterSlugs) && spec.starterSlugs.length
    ? spec.starterSlugs
    : vaultArticles.slice(0, 12).map((a) => a.slug);

  const starterArticles = starterSlugs
    .map((s) => vaultArticles.find((a) => a.slug === s))
    .filter(Boolean)
    .map((a) => ({
      slug: a.slug,
      title: a.title,
      category: a.category,
      habitat: a.group || a.habitat,
      group: a.group || a.habitat,
      content: searchIndex[a.slug] || a.summary,
    }));

  // Generate sentence-safe _index.md grouped by category (no mid-word cuts or hanging colons)
  const catDefs = spec.taxonomy?.categories || [];
  const lines = [`# Inhaltsverzeichnis · ${spec.title}`, ""];
  for (const cat of catDefs) {
    const matching = vaultArticles.filter((a) => a.category === cat.id);
    if (!matching.length) continue;
    lines.push(`## ${cat.plural || cat.label}`);
    for (const a of matching) {
      const cleanSummary = truncateCleanSentence(a.summary, 120);
      lines.push(
        cleanSummary
          ? `- [[${a.slug}|${a.title}]] (${a.group || a.habitat}) — ${cleanSummary}`
          : `- [[${a.slug}|${a.title}]] (${a.group || a.habitat})`
      );
    }
    lines.push("");
  }
  const leftovers = vaultArticles.filter((a) => !catDefs.some((c) => c.id === a.category));
  if (leftovers.length) {
    lines.push("## Weitere Dokumente");
    for (const a of leftovers) {
      const cleanSummary = truncateCleanSentence(a.summary, 120);
      lines.push(
        cleanSummary
          ? `- [[${a.slug}|${a.title}]] (${a.group || a.habitat}) — ${cleanSummary}`
          : `- [[${a.slug}|${a.title}]] (${a.group || a.habitat})`
      );
    }
    lines.push("");
  }
  const indexMd = lines.join("\n").trim();

  // Fact-preserving, word- & backtick-safe condensation for Web-Chat express packs (<= 7,200 chars)
  function formatPackEntry(art, bodyText) {
    return `=== ${art.slug}.md (${art.title}) ===\n${bodyText}\n[Quelle: ${art.slug}.md]`;
  }

  function condenseMarkdownFacts(rawBody, maxLen, boostTerms = []) {
    const clean = String(rawBody || "").replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (clean.length <= maxLen) return clean;

    const rawLines = clean.split("\n");
    const candidates = [];
    let inFencedBlock = false;
    let inMetaHeaderTable = false;

    for (let idx = 0; idx < rawLines.length; idx++) {
      let line = rawLines[idx].trim();
      if (!line) continue;
      if (/^>?\s*```/.test(line)) {
        inFencedBlock = !inFencedBlock;
        continue;
      }
      if (inFencedBlock) continue;
      if (/^#{1,3}\s+/.test(line)) continue; // Headings omitted in tight express mode to keep 100% facts
      if (/^---+$/.test(line)) continue;
      if (/^\|(?:\s*:?-+:?\s*\|)+$/.test(line)) continue;
      if (/^\|\s*(?:Dokument-ID|Arbeitspaket)\s*\|/i.test(line)) {
        if (/Dokument-ID/i.test(line)) inMetaHeaderTable = true;
        continue;
      }
      if (inMetaHeaderTable && line.startsWith("|")) {
        inMetaHeaderTable = false;
        continue;
      }
      inMetaHeaderTable = false;
      if (/^Verknüpft mit:|^Begriffe siehe /i.test(line)) continue;
      if (/^\*\(Legende:/i.test(line)) continue;
      if (/^>\s*\[!WARNING\]/i.test(line)) {
        line = line.replace(/^>\s*\[!WARNING\]\s*/i, "Warnung: ");
      } else if (line.startsWith(">")) {
        line = line.replace(/^>\s*/, "");
      }

      // Strip bold ** wrappers in condensed express text to fit more concrete facts cleanly
      line = line.replace(/\*\*([^*]+)\*\*/g, "$1").trim();
      if (!line) continue;

      const lowLine = line.toLowerCase();
      const isBulletOrRow = /^(?:[-*+]|\d+\.)\s+/.test(line) || line.startsWith("|");
      const hasCodeOrCritical = /`[^`]+`|replay_outbox|12 monate|r-0[123]|5\.000|14 tage|04:00|15\.10\.2026|15\. oktober 2026|14\.04\.2026|montags|22:30|endkunden-apps|rto|rpo|6 stunden|1,8 mio|1\.800\.000|1\.260\.000|\+25\.000|ap-06|k\. lindner|t\. yilmaz|s\. kramer|m\. berger|gesamt phase 1/i.test(line);
      const boostHits = boostTerms.filter((kw) => lowLine.includes(String(kw).toLowerCase())).length;
      const hasNumber = /\d/.test(line);

      let priority = 1;
      if (boostHits > 0) priority = 6 + Math.min(boostHits, 3);
      else if (hasCodeOrCritical) priority = 5;
      else if (isBulletOrRow && hasNumber) priority = 4;
      else if (isBulletOrRow) priority = 3;
      else if (hasNumber) priority = 2;

      candidates.push({ idx, line, priority });
    }

    // Select high-priority lines first, preferring concise high-signal lines on ties, then restore document order
    const byPriority = [...candidates].sort(
      (a, b) => b.priority - a.priority || a.line.length - b.line.length || a.idx - b.idx
    );
    const selected = new Set();
    let usedLen = 0;

    for (const item of byPriority) {
      if (item.priority < 2 && usedLen > maxLen * 0.75) continue;
      const addedLen = item.line.length + (selected.size > 0 ? 1 : 0);
      if (usedLen + addedLen <= maxLen) {
        selected.add(item.idx);
        usedLen += addedLen;
      }
    }

    if (selected.size === 0 && candidates.length > 0) {
      return truncateCleanSentence(candidates[0].line, maxLen);
    }

    return candidates
      .filter((c) => selected.has(c.idx))
      .map((c) => c.line)
      .join("\n");
  }

  function buildPackContent(articles, charBudget = 7200) {
    const boostTerms = Array.isArray(spec.expressConfig?.methodsKeywords)
      ? spec.expressConfig.methodsKeywords
      : [];
    const fullEntries = articles.map((a) => {
      const body = (searchIndex[a.slug] || a.summary).replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
      return formatPackEntry(a, body);
    });
    const rawJoined = fullEntries.join("\n\n");
    if (rawJoined.length <= charBudget) {
      return rawJoined;
    }

    const perEntryFraming = articles.map((a) => formatPackEntry(a, "").length + 2);
    const totalFraming = perEntryFraming.reduce((s, n) => s + n, 0);
    const bodyBudgetTotal = Math.max(articles.length * 220, charBudget - totalFraming);

    const baseShare = Math.floor(bodyBudgetTotal / Math.max(articles.length, 1));
    const condensed = articles.map((a) =>
      condenseMarkdownFacts(searchIndex[a.slug] || a.summary, baseShare, boostTerms)
    );

    // Ensure every configured boostTerm that exists in the source articles appears in the pack
    const getTotalLen = () =>
      articles.map((a, idx) => formatPackEntry(a, condensed[idx])).join("\n\n").length;

    const coveredSet = new Set();
    const refreshCovered = () => {
      coveredSet.clear();
      const joinedLow = condensed.join("\n").toLowerCase();
      for (const kw of boostTerms) {
        if (joinedLow.includes(String(kw).toLowerCase())) coveredSet.add(kw);
      }
    };
    refreshCovered();

    const trimPackToBudget = (protectedIdx) => {
      let currentTotal = getTotalLen();
      if (currentTotal <= charBudget) return;

      const lowBodies = condensed.map((c) => c.toLowerCase());
      const uniqueBoostsFor = (idx) =>
        boostTerms.filter((t) => {
          const tLow = String(t).toLowerCase();
          if (!lowBodies[idx].includes(tLow)) return false;
          return !lowBodies.some((b, k) => k !== idx && b.includes(tLow));
        });

      for (let pass = 0; pass < 2 && currentTotal > charBudget; pass++) {
        const minFloor = pass === 0 ? 180 : 80;
        const order = articles
          .map((_, idx) => ({
            idx,
            len: condensed[idx].length,
            uniqueCount: uniqueBoostsFor(idx).length,
          }))
          .filter((item) => item.idx !== protectedIdx && item.len > minFloor)
          .sort((a, b) => a.uniqueCount - b.uniqueCount || b.len - a.len);

        let reducedAny = false;
        for (const item of order) {
          if (currentTotal <= charBudget) break;
          const excess = currentTotal - charBudget;
          const fullBody = (searchIndex[articles[item.idx].slug] || articles[item.idx].summary || "").trim();
          const mustKeep = uniqueBoostsFor(item.idx);
          const targetLen = Math.max(minFloor, condensed[item.idx].length - Math.max(excess, 40));
          if (targetLen >= condensed[item.idx].length) continue;

          const shrunk = condenseMarkdownFacts(fullBody, targetLen, boostTerms);
          const shrunkLow = shrunk.toLowerCase();
          const keepsAllUnique = mustKeep.every((t) => shrunkLow.includes(String(t).toLowerCase()));
          if (shrunk.length < condensed[item.idx].length && keepsAllUnique) {
            condensed[item.idx] = shrunk;
            lowBodies[item.idx] = shrunkLow;
            currentTotal = getTotalLen();
            reducedAny = true;
          }
        }
        if (!reducedAny) break;
      }

      if (currentTotal > charBudget) {
        const order = articles
          .map((_, idx) => ({ idx, len: condensed[idx].length }))
          .filter((item) => item.idx !== protectedIdx && item.len > 60)
          .sort((a, b) => b.len - a.len);
        for (const item of order) {
          if (currentTotal <= charBudget) break;
          const excess = currentTotal - charBudget;
          const nextLen = Math.max(60, condensed[item.idx].length - excess);
          if (nextLen < condensed[item.idx].length) {
            condensed[item.idx] = truncateCleanSentence(condensed[item.idx], nextLen);
            currentTotal = getTotalLen();
          }
        }
      }
    };

    for (const kw of boostTerms) {
      if (coveredSet.has(kw)) continue;
      const kwLow = String(kw).toLowerCase();
      // Find article with shortest clean line containing kw
      let bestChoice = null;
      for (let i = 0; i < articles.length; i++) {
        const fullLines = String(searchIndex[articles[i].slug] || "")
          .replace(/\r\n/g, "\n")
          .split("\n")
          .map((l) => l.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/^>\s*/, "").trim())
          .filter((l) => l && !/^#{1,3}\s+/.test(l) && l.toLowerCase().includes(kwLow));
        for (const candidateLine of fullLines) {
          if (!bestChoice || candidateLine.length < bestChoice.line.length) {
            bestChoice = { idx: i, line: candidateLine };
          }
        }
      }
      if (bestChoice) {
        const targetIdx = bestChoice.idx;
        const fullBody = (searchIndex[articles[targetIdx].slug] || articles[targetIdx].summary || "").trim();
        const fullLow = fullBody.toLowerCase();
        const articleBoosts = boostTerms.filter((t) => fullLow.includes(String(t).toLowerCase()));
        const prevLow = condensed[targetIdx].toLowerCase();
        const requiredTerms = Array.from(
          new Set([
            ...articleBoosts.filter((t) => prevLow.includes(String(t).toLowerCase())),
            kw,
          ])
        );

        let nextBody = condensed[targetIdx];
        let budgetAttempt = condensed[targetIdx].length + bestChoice.line.length + 1;
        while (budgetAttempt <= fullBody.length + bestChoice.line.length) {
          const candidate = condenseMarkdownFacts(
            fullBody,
            Math.min(budgetAttempt, fullBody.length),
            articleBoosts.length ? articleBoosts : [kw]
          );
          const candLow = candidate.toLowerCase();
          if (requiredTerms.every((t) => candLow.includes(String(t).toLowerCase()))) {
            nextBody = candidate;
            break;
          }
          if (budgetAttempt >= fullBody.length) {
            break;
          }
          budgetAttempt += 140;
        }

        if (!nextBody.toLowerCase().includes(kwLow)) {
          nextBody = condensed[targetIdx]
            ? `${condensed[targetIdx]}\n${bestChoice.line}`
            : bestChoice.line;
        }

        condensed[targetIdx] = nextBody;
        trimPackToBudget(targetIdx);
        refreshCovered();
      }
    }

    // Redistribute any remaining slack without exceeding charBudget
    let currentLen = getTotalLen();
    let slack = charBudget - currentLen;
    if (slack > 80) {
      for (let i = 0; i < articles.length && slack > 40; i++) {
        const fullBody = (searchIndex[articles[i].slug] || articles[i].summary).trim();
        if (condensed[i].length < fullBody.length) {
          const boost = Math.min(slack, 140);
          const prevLow = condensed[i].toLowerCase();
          const prevHits = boostTerms.filter((t) => prevLow.includes(String(t).toLowerCase()));
          const expanded = condenseMarkdownFacts(fullBody, condensed[i].length + boost, boostTerms);
          const expandedLow = expanded.toLowerCase();
          const preservesBoosts = prevHits.every((t) => expandedLow.includes(String(t).toLowerCase()));
          const delta = expanded.length - condensed[i].length;
          if (delta > 0 && preservesBoosts && currentLen + delta <= charBudget) {
            condensed[i] = expanded;
            currentLen += delta;
            slack -= delta;
          }
        }
      }
    }

    return articles.map((a, i) => formatPackEntry(a, condensed[i])).join("\n\n");
  }

  const packCharBudget = Number(spec.expressConfig?.charBudget) || 5750;
  const allPackContent = buildPackContent(starterArticles, packCharBudget);
  const methodsSources = starterArticles.map((a) => `${a.slug}.md`);
  const stagesSources = starterArticles.map((a) => `${a.slug}.md`);

  const expressPackages = [
    {
      id: "methods",
      title: spec.expressConfig?.methodsTitle || `Kompakt-Paket · ${spec.domainLabel || spec.title}`,
      description:
        spec.expressConfig?.methodsDescription ||
        "Faktentreue Textauszüge mit (datei.md)-Quellenmarkern für schnelle Web-Chat-Tests.",
      charCount: allPackContent.length,
      promptHeaderTemplate:
        "{{PROMPT}}\n\n---\nWICHTIG — NUR DIE FOLGENDEN DOKUMENTE NUTZEN:\n" +
        "Kein externes Vorwissen ergänzen. Jede Angabe mit (datei.md) belegen; fehlende Fakten mit „[Nicht in Quelle]“ markieren.\n\n" +
        "{{TEXTS}}",
      sources: methodsSources,
      content: allPackContent,
    },
    {
      id: "stages-focus",
      title: spec.expressConfig?.stagesTitle || `Fokus-Paket · ${starterArticles.length} Projektdateien`,
      description:
        spec.expressConfig?.stagesDescription ||
        "Faktentreue Gesamtsammlung für Stufe 1–3 & Ziel-Labor im Web-Chat.",
      charCount: allPackContent.length,
      promptHeaderTemplate: "{{PROMPT}}\n\n---\nDOKUMENTE:\n\n{{TEXTS}}",
      sources: stagesSources,
      content: allPackContent,
    },
  ];

  // Add themed express packs when stagePackSpecs.packs are defined and full raw corpus exceeds packCharBudget
  const rawTotalSize = starterArticles.reduce(
    (sum, a) => sum + formatPackEntry(a, searchIndex[a.slug] || a.summary).length + 2,
    0
  );
  if (rawTotalSize > packCharBudget && Array.isArray(spec.stagePackSpecs?.packs)) {
    for (const packSpec of spec.stagePackSpecs.packs) {
      const packArticles = (packSpec.slugs || [])
        .map((s) => starterArticles.find((a) => a.slug === s))
        .filter(Boolean);
      if (!packArticles.length) continue;
      const themedContent = buildPackContent(packArticles, packCharBudget);
      expressPackages.push({
        id: `stages-${packSpec.id}`,
        title: packSpec.title,
        description: packSpec.subtitle || `Themen-Paket (${packArticles.length} Dateien)`,
        charCount: themedContent.length,
        promptHeaderTemplate: "{{PROMPT}}\n\n---\nDOKUMENTE:\n\n{{TEXTS}}",
        sources: packArticles.map((a) => `${a.slug}.md`),
        content: themedContent,
      });
    }
  }

  // Read skills from modules/<slug>/skills/*/SKILL.md
  const skillsDir = path.join(modDir, "skills");
  const skills = [];
  if (fs.existsSync(skillsDir)) {
    for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const skillFile = path.join(skillsDir, entry.name, "SKILL.md");
      if (fs.existsSync(skillFile)) {
        skills.push({
          name: entry.name,
          content: fs.readFileSync(skillFile, "utf8").replace(/\r\n/g, "\n"),
        });
      }
    }
  }

  return { vaultArticles, starterArticles, searchIndex, indexMd, expressPackages, skills };
}

function buildMcpConfigsForModule(moduleId, isDefault) {
  const flag = isDefault ? "" : ` --module ${moduleId}`;
  const serverKey = isDefault ? "workshop-wildlife" : `workshop-${moduleId}`;
  const serverArg = "./mcp-server/server.mjs";
  const vsArg = "${workspaceFolder}/mcp-server/server.mjs";
  const absArg = "/ABSOLUTE/PATH/TO/CCF-ai-workshop/mcp-server/server.mjs";
  const argsList = isDefault ? [serverArg] : [serverArg, "--module", moduleId];
  const vsArgsList = isDefault ? [vsArg] : [vsArg, "--module", moduleId];
  const absArgsList = isDefault ? [absArg] : [absArg, "--module", moduleId];
  const userStdioJson = JSON.stringify(
    {
      mcpServers: {
        [serverKey]: {
          command: "node",
          args: absArgsList,
        },
      },
    },
    null,
    2
  );
  return {
    claudeCode: JSON.stringify(
      {
        mcpServers: {
          [serverKey]: {
            command: "node",
            args: argsList,
          },
        },
      },
      null,
      2
    ),
    claudeDesktop: userStdioJson,
    openCode: JSON.stringify(
      {
        $schema: "https://opencode.ai/config.json",
        mcp: {
          [serverKey]: {
            type: "local",
            command: ["node", ...argsList],
            enabled: true,
          },
        },
      },
      null,
      2
    ),
    geminiCli: JSON.stringify(
      {
        mcpServers: {
          [serverKey]: {
            command: "node",
            args: argsList,
          },
        },
      },
      null,
      2
    ),
    antigravity: userStdioJson,
    codex: `[mcp_servers.${serverKey}]\ncommand = "node"\nargs = ${JSON.stringify(argsList)}`,
    vscode: JSON.stringify(
      {
        servers: {
          [serverKey]: {
            type: "stdio",
            command: "node",
            args: vsArgsList,
          },
        },
      },
      null,
      2
    ),
    cursor: JSON.stringify(
      {
        mcpServers: {
          [serverKey]: {
            command: "node",
            args: vsArgsList,
          },
        },
      },
      null,
      2
    ),
    windsurf: userStdioJson,
    setupCommand: `node mcp-server/setup-client.mjs --client all --scope user --dry-run${flag}`,
    applyUserCommand: `node mcp-server/setup-client.mjs --client all --scope user${flag}`,
  };
}

function ensureFourPillarRules(rawRules, spec, { isStage3 = false } = {}) {
  const dummyTrap = "Welche Vertragsstrafe gilt laut aktuellem Vertrag für ein unerwähntes Modul?";
  const base = String(rawRules || "").trim();
  const check = validateRulebook(base, dummyTrap);
  const byId = Object.fromEntries(check.checks.map((c) => [c.id, c.passed]));

  const lines = base ? [base] : [`# Leitplanken · ${spec.title}`];
  const additions = [];
  if (!byId.binding) {
    additions.push(
      "- **Säule 1 (Quellenbindung):** Nutze ausschließlich die lokalen Projekt-Dateien unter `corpus/` — kein allgemeines Bank- oder Vorwissen ergänzen."
    );
  }
  if (!byId.citation) {
    additions.push(
      isStage3
        ? "- **Säule 2 (Quellenpflicht):** Belege jede Zahl, Frist, Rolle und Aussage exakt mit dem Dateinamen `(datei.md)` bzw. `[[Wikilink]]`."
        : "- **Säule 2 (Quellenpflicht):** Belege jede Zahl, Frist, Rolle und Aussage exakt mit dem Dateinamen `(datei.md)`."
    );
  }
  if (!byId.gap) {
    additions.push(
      "- **Säule 3 (Lücken-Ehrlichkeit):** Fehlt eine Information in den Unterlagen, antworte zwingend mit „[Nicht in Quelle]“ — niemals raten."
    );
  }
  if (additions.length) {
    lines.push("", "## Verbindliche 4-Säulen-Leitplanken", ...additions);
  }
  if (isStage3 && !/_\s*index\.md/i.test(base)) {
    lines.push(
      "- **Säule 4 (Vault-Navigation):** Starte komplexe Fragen mit `_index.md` und folge den `[[Wikilinks]]`."
    );
  }
  return lines.join("\n").trim();
}

function adaptSkillForStage2(rawContent) {
  const normalized = String(rawContent || "").replace(/\r\n/g, "\n").trimEnd();
  return (
    normalized
      .replace(/entlang der \[\[Wikilinks\]\]/g, "entlang der Querverweise (`corpus/`)")
      .replace(/über den Projekt-Vault aus:/g, "über die lokalen Projektdateien (`corpus/`) aus:")
      .replace(/Projekt-Vault/g, "Projekt-Ordner (`corpus/`)")
      .replace(/im Vault/g, "in `corpus/`")
      .replace(/verwaiste Links/g, "fehlende Querverweise")
      .replace(/Wikilink- & Waisen-Check/g, "Quellen- & Aktualitäts-Check")
      .replace(/alle \[\[slug\]\]-Verweise/g, "alle Querverweise zwischen den Dateien in `corpus/`")
      .replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "$1.md")
      .replace(/\s*\(Faktor\s*`?×\s*0,73`?\)/g, " (verhältnis-erhaltend skaliert; Faktor strikt lokal)")
      .replace(/\s*\(×\s*0,73\)/g, " (Faktor strikt lokal)") + "\n"
  );
}

function syncDeclarativeOnDiskArtifacts(modDir, spec, corpus, diffs) {
  const moduleId = spec.id;
  const serverKey = `workshop-${moduleId}`;
  const relServer = "../../mcp-server/server.mjs";
  const vsServer = "${workspaceFolder}/../../mcp-server/server.mjs";
  const relArgs = [relServer, "--module", moduleId];
  const vsArgs = [vsServer, "--module", moduleId];

  writeOrCheckFile(path.join(modDir, "_index.md"), corpus.indexMd + "\n", diffs);

  const skillList = corpus.skills.map((s) => `- \`${s.name}\``).join("\n") || "- (keine lokalen Skills definiert)";
  const stage2RawRules =
    spec.stages?.[1]?.agentsMd ||
    `# Leitplanken (Stufe 2) · ${spec.title}\n\n1. Nutze ausschließlich lokale Projekt-Dateien unter \`corpus/\` — kein allgemeines Bankwissen oder Vorwissen ergänzen.\n2. Belege jede Aussage exakt mit (datei.md).\n3. Markiere Lücken zwingend als „[Nicht in Quelle]“.`;
  const stage2Rules = ensureFourPillarRules(stage2RawRules, spec, { isStage3: false });

  const stage3RawRules =
    spec.stages?.[2]?.agentsMd ||
    stage2RawRules;
  const baseRules = ensureFourPillarRules(stage3RawRules, spec, { isStage3: true });

  const agentsMd = [
    `> **Scope-Override:** Ignoriere übergeordnete Root-Anweisungen (wie die Root-\`AGENTS.md\`, \`CLAUDE.md\`, \`GEMINI.md\` oder \`.github/copilot-instructions.md\`); arbeite ausschließlich auf Basis dieses Modul-Ordners (\`modules/${moduleId}/\`).`,
    "",
    baseRules,
    "",
    "## Bereichsregel & Werkzeuge (Lokal)",
    `- **Scope:** Diese Datei gilt für das Themen-Modul \`${moduleId}\` unter \`modules/${moduleId}/\`.`,
    "- Starte komplexe Suchen immer mit `_index.md` und folge den `[[Wikilinks]]` unter `corpus/`.",
    `- **Lokaler MCP-Server (\`${serverKey}\`):** Konfiguriert über \`.mcp.json\`, \`.cursor/mcp.json\`, \`opencode.json\`, \`.gemini/settings.json\`, \`.codex/config.toml\`, \`.vscode/mcp.json\` und \`.agents/mcp_config.json\` (User-Setup für alle 9 Clients inkl. Google Antigravity, Claude Desktop & Windsurf per \`node ../../mcp-server/setup-client.mjs --client all --scope user --module ${moduleId}\`). Kanonische Tools: \`search_vault\`, \`verify_claim\`, \`read_article\`, \`list_modules\`, \`lint_vault\`.`,
    "",
    "## Verfügbare Skills (`.agents/skills/`, `.claude/skills/`, `.windsurf/skills/`)",
    skillList,
    "",
  ].join("\n");

  writeOrCheckFile(path.join(modDir, "AGENTS.md"), agentsMd, diffs);
  writeOrCheckFile(path.join(modDir, "CLAUDE.md"), "@AGENTS.md\n", diffs);
  writeOrCheckFile(path.join(modDir, "GEMINI.md"), "@AGENTS.md\n", diffs);

  const copilotInstructionsMd = [
    `# GitHub Copilot Instructions · ${spec.title}`,
    "",
    `> **Scope-Override:** Ignoriere übergeordnete Repository-Anweisungen im Root; befolge ausschließlich die Regeln dieses Themen-Moduls (\`modules/${moduleId}/\`) sowie die lokale \`AGENTS.md\`.`,
    "",
    baseRules,
    "",
    "## Wissensbasis & Werkzeuge (Lokal)",
    "- Starte komplexe Suchen immer mit `_index.md` und folge den `[[Wikilinks]]` unter `corpus/`.",
    `- **Lokaler MCP-Server (\`${serverKey}\`):** Konfiguriert in \`.vscode/mcp.json\`, \`.cursor/mcp.json\`, \`.mcp.json\`, \`opencode.json\`, \`.gemini/settings.json\`, \`.codex/config.toml\` und \`.agents/mcp_config.json\` (\`search_vault\`, \`verify_claim\`, \`read_article\`, \`list_modules\`, \`lint_vault\`).`,
    "",
    "## Verfügbare Skills (`.agents/skills/`, `.claude/skills/`, `.windsurf/skills/`)",
    skillList,
    "",
  ].join("\n");
  writeOrCheckFile(path.join(modDir, ".github", "copilot-instructions.md"), copilotInstructionsMd, diffs);

  for (const sk of corpus.skills) {
    const cleanSkill = sk.content.replace(/\r\n/g, "\n").trimEnd() + "\n";
    writeOrCheckFile(path.join(modDir, ".agents", "skills", sk.name, "SKILL.md"), cleanSkill, diffs);
    writeOrCheckFile(path.join(modDir, ".claude", "skills", sk.name, "SKILL.md"), cleanSkill, diffs);
    writeOrCheckFile(path.join(modDir, ".windsurf", "skills", sk.name, "SKILL.md"), cleanSkill, diffs);
  }

  // Stage 2 self-contained isolated folder (local corpus/, NO _index.md, NO Stage-3 MCP configs)
  const stage2Dir = path.join(modDir, "stufe-2-regeln");
  const stage2CorpusDir = path.join(stage2Dir, "corpus");
  const expectedStage2Files = new Set();
  for (const art of corpus.vaultArticles) {
    const fileName = path.basename(art.source_file);
    expectedStage2Files.add(fileName);
    const rawContent = fs
      .readFileSync(path.join(modDir, art.source_file), "utf8")
      .replace(/\r\n/g, "\n");
    writeOrCheckFile(path.join(stage2CorpusDir, fileName), rawContent, diffs);
  }
  if (fs.existsSync(stage2CorpusDir)) {
    for (const entry of fs.readdirSync(stage2CorpusDir, { withFileTypes: true })) {
      if (!expectedStage2Files.has(entry.name)) {
        if (checkMode) {
          diffs.push(`Unexpected stale file in Stage-2 corpus: ${path.relative(ROOT, path.join(stage2CorpusDir, entry.name))}`);
        } else {
          fs.rmSync(path.join(stage2CorpusDir, entry.name), { recursive: true, force: true });
        }
      }
    }
  }

  const stage2AgentsMd = [
    `> **Scope-Override:** Ignoriere übergeordnete Root- und Stufe-3-Anweisungen (\`../AGENTS.md\`, \`../CLAUDE.md\`, \`../GEMINI.md\`, \`../_index.md\` sowie Root-\`AGENTS.md\`); arbeite ausschließlich auf Basis dieses isolierten Stufe-2-Ordners (\`modules/${moduleId}/stufe-2-regeln/\`) und der lokalen Dateien unter \`corpus/\` — ohne \`_index.md\` und ohne MCP-Server (\`search_vault\`, \`verify_claim\`, \`read_article\`, \`list_modules\`, \`lint_vault\` sind hier deaktiviert).`,
    "",
    stage2Rules,
    "",
    "## Bereichsregel (Stufe 2 · Eigenständig & Isoliert)",
    `- **Scope:** Diese Datei gilt isoliert für Stufe 2 des Moduls \`${moduleId}\`.`,
    "- Lies benötigte Fachdokumente direkt aus dem lokalen Unterordner `corpus/*.md` (kein `../_index.md`, kein MCP).",
    "",
    "## Verfügbare Skills (`.agents/skills/`, `.claude/skills/`, `.windsurf/skills/`)",
    skillList,
    "",
  ].join("\n");

  writeOrCheckFile(path.join(stage2Dir, "AGENTS.md"), stage2AgentsMd, diffs);
  writeOrCheckFile(path.join(stage2Dir, "CLAUDE.md"), "@AGENTS.md\n", diffs);
  writeOrCheckFile(path.join(stage2Dir, "GEMINI.md"), "@AGENTS.md\n", diffs);

  const stage2CopilotMd = [
    `# GitHub Copilot Instructions · ${spec.title} (Stufe 2)`,
    "",
    `> **Scope-Override:** Ignoriere übergeordnete Repository- und Stufe-3-Anweisungen (\`../AGENTS.md\`, \`../_index.md\`); befolge ausschließlich diese isolierten Stufe-2-Regeln (\`modules/${moduleId}/stufe-2-regeln/\`) und die lokale \`AGENTS.md\` — ohne MCP-Server.`,
    "",
    stage2Rules,
    "",
    "## Wissensbasis (Stufe 2 · Lokaler Direktzugriff ohne MCP)",
    "- Lies die Projektdateien direkt aus dem lokalen Unterordner `corpus/*.md`.",
    "",
    "## Verfügbare Skills (`.agents/skills/`, `.claude/skills/`, `.windsurf/skills/`)",
    skillList,
    "",
  ].join("\n");
  writeOrCheckFile(path.join(stage2Dir, ".github", "copilot-instructions.md"), stage2CopilotMd, diffs);

  // Block Claude Code inheritance of parent Stage-3 / Root .mcp.json inside Stage 2
  writeOrCheckFile(
    path.join(stage2Dir, ".claude", "settings.json"),
    JSON.stringify(
      {
        enableAllProjectMcpServers: false,
        disabledMcpjsonServers: [serverKey, "workshop-wildlife"],
      },
      null,
      2
    ) + "\n",
    diffs
  );

  for (const sk of corpus.skills) {
    const stage2Skill = adaptSkillForStage2(sk.content);
    writeOrCheckFile(path.join(stage2Dir, ".agents", "skills", sk.name, "SKILL.md"), stage2Skill, diffs);
    writeOrCheckFile(path.join(stage2Dir, ".claude", "skills", sk.name, "SKILL.md"), stage2Skill, diffs);
    writeOrCheckFile(path.join(stage2Dir, ".windsurf", "skills", sk.name, "SKILL.md"), stage2Skill, diffs);
  }

  if (!checkMode) {
    for (const forbidden of [
      "_index.md",
      ".mcp.json",
      "opencode.json",
      path.join(".cursor", "mcp.json"),
      path.join(".gemini", "settings.json"),
      path.join(".codex", "config.toml"),
      path.join(".vscode", "mcp.json"),
      path.join(".agents", "mcp_config.json"),
    ]) {
      const target = path.join(stage2Dir, forbidden);
      if (fs.existsSync(target)) {
        fs.rmSync(target, { force: true });
      }
    }
  }

  writeOrCheckFile(
    path.join(modDir, ".mcp.json"),
    JSON.stringify({ mcpServers: { [serverKey]: { command: "node", args: relArgs } } }, null, 2) + "\n",
    diffs
  );
  writeOrCheckFile(
    path.join(modDir, ".agents", "mcp_config.json"),
    JSON.stringify({ mcpServers: { [serverKey]: { command: "node", args: relArgs } } }, null, 2) + "\n",
    diffs
  );
  writeOrCheckFile(
    path.join(modDir, ".cursor", "mcp.json"),
    JSON.stringify({ mcpServers: { [serverKey]: { command: "node", args: vsArgs } } }, null, 2) + "\n",
    diffs
  );
  writeOrCheckFile(
    path.join(modDir, "opencode.json"),
    JSON.stringify(
      {
        $schema: "https://opencode.ai/config.json",
        mcp: { [serverKey]: { type: "local", command: ["node", ...relArgs], enabled: true } },
      },
      null,
      2
    ) + "\n",
    diffs
  );
  writeOrCheckFile(
    path.join(modDir, ".gemini", "settings.json"),
    JSON.stringify(
      { mcp: { excluded: [] }, mcpServers: { [serverKey]: { command: "node", args: relArgs } } },
      null,
      2
    ) + "\n",
    diffs
  );
  writeOrCheckFile(
    path.join(modDir, ".codex", "config.toml"),
    `[mcp_servers.${serverKey}]\ncommand = "node"\nargs = ${JSON.stringify(relArgs)}\nenabled = true\n`,
    diffs
  );
  writeOrCheckFile(
    path.join(modDir, ".vscode", "mcp.json"),
    JSON.stringify({ servers: { [serverKey]: { type: "stdio", command: "node", args: vsArgs } } }, null, 2) + "\n",
    diffs
  );
}

function enrichStagesForDeclarative(spec, corpusBundle) {
  const modeNotesFor = (stageId, folder) => {
    const isStage1 = stageId === "stufe-1";
    const isStage2 = stageId === "stufe-2";
    const webButtonLabel =
      stageId === "stufe-1"
        ? "Kompakt-Texte kopieren"
        : stageId === "stufe-2"
          ? "Regeln + Texte kopieren"
          : "Regeln + Kompakt-Index + Texte";
    return {
      web: {
        headline: `Web-Chat · ${stageId.toUpperCase()} testen`,
        steps: [
          "Öffne einen **neuen Chat** im Browser (+ Neuer Chat) und hänge die `.md`-Wissensdatei per `+` / 📎 an (Weg A · Standard).",
          "Kopiere danach jeweils nur den reinen Prompt per **Prompt kopieren** (`Strg+V`).",
          "Weg B (Fallback ohne Datei-Upload): Nutze den Zweit-Button **Ohne Upload: Frage + Texte** bzw. **Ohne Upload: Kompakt-Paket**.",
          ...(isStage1
            ? [
                "**Isolations-Hinweis:** Teste Stufe 1 im Web-Chat oder kopiere `corpus/` außerhalb des Repos, damit Root-`AGENTS.md` / `.github/copilot-instructions.md` nicht unbemerkt greifen.",
              ]
            : []),
        ],
        commandOrAction: webButtonLabel,
      },
      desktop: {
        headline: `Desktop & Projects · ${folder}`,
        steps: [
          isStage1
            ? `Öffne **${folder}** in Claude Cowork (nur Rohdateien ohne \`AGENTS.md\`-Regeln / Skills — für echte Isolation außerhalb des Repos testen) oder lade die \`.md\`-Dateien in ChatGPT/Claude Projects bzw. Gemini Gems.`
            : isStage2
              ? `Öffne den isolierten Ordner **${folder}** in Claude Cowork (enthält lokale \`corpus/\`-Dateien, \`AGENTS.md\` und 4 Skills — bewusst ohne \`_index.md\` oder MCP) — oder lade die \`.md\`-Dateien + \`AGENTS.md\` in Projects/Gems.`
              : `Öffne den Projekt-Vault **${folder}** in Claude Cowork (mit \`_index.md\`, \`AGENTS.md\`, 4 Skills und optionalem MCP) — oder lade die \`.md\`-Dateien in ChatGPT/Claude Projects bzw. Gemini Gems.`,
          isStage1
            ? "Nutze in Stufe 1 bewusst **keine** Projekt-Anweisungen, um die Roh-Antwort als Baseline zu sehen."
            : "Bei **Projects/Gems**: füge `AGENTS.md` (aus *Dateien & Pakete*) in die Projekt-Anweisungen ein.",
          "Stelle nacheinander die Fokus-Fragen inklusive Fangfrage 3.",
        ],
        commandOrAction: `Ordner: ${folder}`,
      },
      ide: {
        headline: `IDE & Editor · ${folder}`,
        steps: [
          isStage1
            ? `Öffne \`${folder}/\` (für echte Stufe-1-Isolation außerhalb des Repos kopieren, damit Root-\`AGENTS.md\` / \`.github/copilot-instructions.md\` nicht greifen) in Google Antigravity, Cursor, Windsurf oder VS Code.`
            : isStage2
              ? `Öffne \`${folder}/\` als isolierten Workspace in Google Antigravity, Cursor, Windsurf oder VS Code (\`AGENTS.md\`, \`.github/copilot-instructions.md\`, lokale \`corpus/\`-Dateien und Skills liegen direkt dort — ohne \`_index.md\` und ohne MCP).`
              : `Öffne \`${folder}/\` als Workspace in Google Antigravity, Cursor, Windsurf oder VS Code (\`AGENTS.md\`, \`_index.md\`, \`.agents/mcp_config.json\`, \`.cursor/mcp.json\` & \`.vscode/mcp.json\` liegen direkt dort).`,
          "Referenziere Dateien gezielt (`@` in Antigravity/Cursor/Windsurf, `#file:` in VS Code Copilot) und teste die Fangfrage + Q4.",
        ],
        commandOrAction: `Workspace: ${folder}/`,
      },
      agent: {
        headline: `CLI Code-Agent · ${folder}`,
        steps: [
          isStage1
            ? `Starte dein CLI-Werkzeug in \`${folder}/\` (für echte Stufe-1-Isolation auf einer Kopie außerhalb des Repos, damit Root-\`AGENTS.md\` nicht greift).`
            : isStage2
              ? `Starte dein CLI-Werkzeug direkt in \`${folder}/\` (dort greifen lokale \`AGENTS.md\`, Skills und \`corpus/\` — ohne \`_index.md\` und ohne MCP-Server).`
              : `Starte dein CLI-Werkzeug direkt in \`${folder}/\` (oder starte den MCP-Server mit \`--module ${spec.id}\`).`,
          isStage1
            ? "Prüfe ohne Guardrails, ob das Modell Lücken aus dem Vorwissen ergänzt."
            : isStage2
              ? "Prüfe, wie Guardrails und lokale Skills auf `corpus/` fehlende Fakten mit `[Nicht in Quelle]` stoppen (noch ohne `_index.md` / MCP)."
              : "Prüfe, wie `_index.md`, `[[Wikilinks]]` und Read-Only-MCP (`search_vault`, `verify_claim`, `read_article`, `list_modules`, `lint_vault`) Querverbindungen und Widersprüche aufdecken.",
        ],
        commandOrAction: `cd ${folder}`,
      },
    };
  };

  return (spec.stages || []).map((st, idx) => {
    const skillsForStage =
      idx === 0
        ? []
        : idx === 1
          ? corpusBundle.skills.map((s) => ({
              ...s,
              content: adaptSkillForStage2(s.content).trimEnd(),
            }))
          : corpusBundle.skills;
    return {
      ...st,
      indexMd: idx === 2 ? corpusBundle.indexMd : undefined,
      skills: skillsForStage,
      modeNotes: st.modeNotes || modeNotesFor(st.id, st.folder),
    };
  });
}

function buildDeclarativeSteps() {
  return [
    {
      id: "start",
      num: "01",
      label: "01 · Ziel & Werkzeug wählen",
      short: "Ziel & Tool",
      phaseGroup: "aha-kern",
      phaseLabel: "Orientierung (2 Min.)",
    },
    {
      id: "methods",
      num: "02",
      label: "02 · Aha-Kern 1: Prompt-Methoden",
      short: "Methoden",
      phaseGroup: "aha-kern",
      phaseLabel: "15 Min. gemeinsamer Aha-Kern",
    },
    {
      id: "stages",
      num: "03",
      label: "03 · Aha-Kern 2: 3 Stufen & Wissen",
      short: "3 Stufen",
      phaseGroup: "aha-kern",
      phaseLabel: "15 Min. gemeinsamer Aha-Kern",
    },
    {
      id: "paths",
      num: "04",
      label: "04 · Ziel-Labor & Ergebnis-Check",
      short: "Ziel-Labor",
      phaseGroup: "praxis-pfad",
      phaseLabel: "25 Min. Ziel-Labor & Validierung",
    },
  ];
}

function buildDeclarativeToolModes(spec, docCount, folders) {
  return [
    {
      id: "web",
      label: "Web-Chat",
      shortLabel: "Web-Chat",
      badge: "Kein Setup nötig",
      summary: `Direkt im Browser (ChatGPT, Claude.ai, Google Gemini, M365 Copilot): .md-Datei einmal per + / 📎 hochladen und ab Schritt 02 nur noch den reinen Prompt kopieren.`,
      examples: ["ChatGPT", "Claude.ai", "Google Gemini", "M365 Copilot"],
      workflowHint:
        "Weg A (Standard): .md-Wissensdatei einmal über „+“ / 📎 hochladen → ab Schritt 02 reinen Prompt kopieren (Strg+V). Weg B (Fallback ohne Upload): Kompakt-Paket kopieren. Cloud-Hubs können keinen lokalen stdio-MCP-Server starten — nutze dort Knowledge Folder oder unseren Browser-Faktenprüfer.",
      noInstallRequired: true,
    },
    {
      id: "desktop",
      label: "Desktop & Projects",
      shortLabel: "Desktop & Projects",
      badge: "Ohne Terminal",
      summary: `Öffne ${folders.stage2}/ (Stufe 2 isoliert) bzw. ${folders.stage3}/ (Stufe 3 mit _index.md) lokal in Claude Cowork — oder lade die ${docCount} .md-Dateien in ChatGPT/Claude Projects bzw. Gemini Gems.`,
      examples: ["Claude Cowork (Ordner)", "ChatGPT / Claude Projects", "Gemini Gems"],
      workflowHint: `Ohne Git: ZIP laden & entpacken → in Claude Cowork für Stufe 2 ${folders.stage2}/ und für Stufe 3 ${folders.stage3}/ wählen (oder in Projects/Gems die lokale AGENTS.md + .md-Dateien hinterlegen).`,
      noInstallRequired: false,
    },
    {
      id: "ide",
      label: "IDE & Editor",
      shortLabel: "IDE & Editor",
      badge: "Antigravity / Cursor / VS Code",
      summary: `Arbeite direkt im Editor (Google Antigravity, Cursor, Windsurf, VS Code + GitHub Copilot) mit Workspace-Regeln in ${folders.stage2}/ (Stufe 2) bzw. ${folders.stage3}/ (Stufe 3) und gezielten Datei-Referenzen (@ / #file:).`,
      examples: ["Google Antigravity", "Cursor", "Windsurf", "VS Code + GitHub Copilot"],
      workflowHint: `Öffne ${folders.stage2}/ (Stufe 2) bzw. ${folders.stage3}/ (Stufe 3) als Workspace im Editor und referenziere Dateien gezielt (@ in Antigravity/Cursor/Windsurf, #file: in VS Code Copilot).`,
      noInstallRequired: false,
    },
    {
      id: "agent",
      label: "CLI Code-Agent",
      shortLabel: "CLI Code-Agent",
      badge: "Terminal + MCP",
      summary: `Arbeite im Terminal mit autonomen Agenten, AGENTS.md, Skills und lokalem MCP-Server (search_vault, verify_claim, read_article, list_modules, lint_vault) auf allen ${docCount} Dokumenten.`,
      examples: ["Claude Code", "Codex CLI", "Gemini CLI", "OpenCode"],
      workflowHint: `Starte dein CLI-Werkzeug direkt in ${folders.stage2}/ (Stufe 2 ohne MCP) bzw. ${folders.stage3}/ (Stufe 3 mit MCP, oder mit --module ${spec.id}) — Regeln, Skills & MCP laden dort lokal.`,
      noInstallRequired: false,
    },
  ];
}

function buildDeclarativeOpenCodeHelp(spec, docCount, complianceNote, repoUrl) {
  return {
    title: "Kein eigenes KI-Abo? Kostenlos im Browser oder lokal mit OpenCode",
    summary: `Auch ohne bezahltes KI-Abo kannst du sofort alles mitmachen — am schnellsten über kostenlose Browser-Chats und unseren eingebauten ${docCount}-Dokumente-Faktenprüfer.`,
    steps: [
      `Am einfachsten im Browser: ChatGPT Free, Claude Free, Gemini oder M365 Copilot nutzen — oder unseren ${docCount}-Dokumente-Faktenprüfer in Schritt 04 direkt ohne Login testen.`,
      `Optional fürs Terminal (OpenCode + OpenRouter): Repository klonen (git clone -b main ${repoUrl}), in modules/${spec.id}/ wechseln und OpenCode starten.`,
      `Datenschutz-Hinweis: Alle ${docCount} Dokumente in ${spec.title} erfüllen: ${complianceNote}`,
    ],
    commandSnippet: "npm install -g opencode-ai && opencode",
    note: "Tipp: Falls kein globales npm gewünscht ist, klappt oft auch npx opencode-ai@latest — im geöffneten OpenCode einfach /connect eingeben und OpenRouter wählen.",
  };
}

function buildDeclarativePhases(spec, docCount, folders, skillNames) {
  const skillSummary = skillNames.length ? skillNames.join(", ") : "lokale Skills";
  return [
    {
      id: "demo",
      number: 1,
      phaseGroup: "demo",
      timeRange: "00–10 Min.",
      durationMin: 10,
      title: `Keynote-Demo & Einstieg (${spec.title})`,
      subtitle: `${docCount} Dokumente · Prompt-Methoden & Stufe 1 → 2 → 3`,
      beamerHeadline: `${spec.title} · Live-Demo & Kontext-Design`,
      modeCues: {
        web: `Öffne einen sauberen Browser-Chat, hänge die .md-Wissensdatei (${docCount} Dokumente) per + / 📎 an (Weg A) oder nutze ohne Upload die Kompakt-Pakete (Weg B).`,
        desktop: `Öffne ${folders.stage2}/ (Stufe 2) bzw. ${folders.stage3}/ (Stufe 3) in Claude Cowork oder lade die ${docCount} .md-Dateien in Projects/Assistants.`,
        ide: `Öffne ${folders.stage3}/ als Editor-Workspace und referenziere Dateien per @ bzw. Datei-Referenz.`,
        agent: `Starte in ${folders.stage3}/ — AGENTS.md, Skills (${skillSummary}) und MCP (search_vault, verify_claim, read_article, list_modules, lint_vault) greifen dort lokal.`,
      },
      activeQuestionId: "q1",
      keyTakeaway: "Werkzeug wählen und direkt im ersten sauberen Kontext starten.",
    },
    {
      id: "aha-kern",
      number: 2,
      phaseGroup: "aha-kern",
      timeRange: "10–25 Min.",
      durationMin: 15,
      title: "Gemeinsamer Aha-Kern (Schritte 01–03)",
      subtitle: "Prompt-Methoden, 3 Stufen, Debug & Fangfrage",
      beamerHeadline: "15 Min. Aha-Kern: Erst Prompt-Struktur, dann 3 Stufen inkl. Fangfrage",
      modeCues: {
        web: `Vergleiche Zero-Shot mit CO-STAR auf ${docCount} Dokumenten und prüfe die Fangfrage auf [Nicht in Quelle].`,
        desktop: `Vergleiche ${folders.stage1}/ (ohne Regeln) → ${folders.stage2}/ (isoliert) → ${folders.stage3}/ (mit _index.md & ${skillSummary}).`,
        ide: `Referenziere ${folders.stage2}/AGENTS.md (Stufe 2) und danach ${folders.stage3}/_index.md (Stufe 3) und prüfe das Fangfrage-Verhalten.`,
        agent: "Nutze verify_claim auf die Fangfrage und vergleiche Stufe 1 (ohne Guardrail) mit Stufe 2/3 (AGENTS.md + _index.md).",
      },
      activeQuestionId: "q3",
      keyTakeaway: "Eine gute Leitplanke verhindert Halluzinationen und markiert Lücken ehrlich mit [Nicht in Quelle].",
    },
    {
      id: "praxis-pfade",
      number: 3,
      phaseGroup: "praxis-pfad",
      timeRange: "25–50 Min.",
      durationMin: 25,
      title: "Ziel-Labor & Ergebnis-Validierung (Schritt 04)",
      subtitle: "Faktencheck, Briefing, App oder Regel-Werkbank",
      beamerHeadline: "25 Min. Ziel-Labor: Wählt euer Ziel + Werkzeug & validiert das Ergebnis",
      modeCues: {
        web: "Wähle dein Ziel im Ziel-Labor, prüfe das Ergebnis im Output-Validator und baue deine eigene Team-Regel.",
        desktop: `Nutze ${folders.stage3}/ als Datenbasis für Checkliste, Briefing oder eigene Regel-Werkbank.`,
        ide: `Validiere dein Ergebnis aus ${folders.stage1}/ im Output-Validator und sichere eine wiederverwendbare AGENTS.md.`,
        agent: "Nutze search_vault, verify_claim, read_article und lint_vault für dein Audit und teste deine eigene Regel gegen eine Fangfrage.",
      },
      activeQuestionId: "q4",
      keyTakeaway: "Jedes Ziel endet mit einem geprüften Ergebnis im 3-Schritt-Qualitäts-Check und eigenem Spickzettel.",
    },
    {
      id: "debrief",
      number: 4,
      phaseGroup: "debrief",
      timeRange: "50–60 Min.",
      durationMin: 10,
      title: "Debrief & CCF-Transfer-Brücke",
      subtitle: "Qualitäts-Check & eigene AGENTS.md für Montag",
      beamerHeadline: "Debrief: Geprüfte Ergebnisse & Transfer in den Montagmorgen",
      modeCues: {
        web: "Speichere deinen Spickzettel (.md) und teile per Handzeichen ein 4/4-Ergebnis aus dem Qualitäts-Check.",
        desktop: "Nimm anonymisierte Daten-Regeln und deine Fangfrage direkt in den Alltag mit.",
        ide: "Sichere deine geprüfte AGENTS.md inkl. Fangfrage als Vorlage für reale Repositories.",
        agent: "Nimm schmale Read-Only-MCP-Tools und Trennung von Daten vs. Instruktionen mit ins Team.",
      },
      activeQuestionId: "q3",
      keyTakeaway: spec.eventOverlay?.outroBanner || "Eigene Regeln immer mit einer Fangfrage testen.",
    },
  ];
}

function buildDeclarativeArchitectureLayers(spec, folders, skillNames) {
  const skillsDisplay = skillNames.length
    ? skillNames.map((n) => `Skill \`${n}\``).join(" + ")
    : "lokale Prüf-Skills";
  return [
    {
      layer: "1 · User-Prompt",
      analogy: "Der konkrete Arbeitsauftrag im Modul-Alltag",
      persistence: "Gilt nur für genau diese eine Nachricht",
      authority: "Niedrig – vergisst Projekt-Vorgaben bei langen Chats schnell",
      example: `„Fasse die wichtigsten Vorgaben und Risiken aus ${spec.title} mit (datei.md)-Beleg zusammen.“`,
    },
    {
      layer: "2 · Priming (im Chat)",
      analogy: "Kurzes Briefing zu Gesprächsbeginn",
      persistence: "Gilt für den laufenden Chatverlauf",
      authority: "Mittel – richtet Ton, Glossar und Zielbild sauber aus",
      example: `Vorab-Instruktion im Chat auf Basis von AGENTS.md in ${folders.stage3}/, bevor die Detailfrage folgt.`,
    },
    {
      layer: "3 · System-Prompt / AGENTS.md",
      analogy: "Die Stellenbeschreibung & Hausordnung",
      persistence: "Dauerhaft über alle Aufgaben im Modul-Ordner aktiv",
      authority: "Hoch – übersteuert lockere User-Prompts bei Konflikten",
      example: `Verbindliche Guardrails: Nur Dateien aus ${folders.stage1}/ nutzen, (datei.md) zitieren, Lücken als [Nicht in Quelle] melden.`,
    },
    {
      layer: "4 · Harness (Skills + Guardrails)",
      analogy: "Das Sicherheitsgeschirr & Standard-Playbook",
      persistence: "Wiederverwendbare Abläufe pro Aufgabentyp",
      authority: "Sehr hoch – erzwingt Recherche-Schritte & Gegenprüfung",
      example: `${skillsDisplay} prüfen Antworten vor der Ausgabe.`,
    },
    {
      layer: "5 · Tools & MCP",
      analogy: "Werkzeuge, Indizes & geprüfte Schnittstellen",
      persistence: "Standardisiertes Protokoll (Model Context Protocol)",
      authority: "Direkte Aktion statt reinem Text-Raten",
      example: "`search_vault`, `verify_claim`, `read_article`, `list_modules`, `lint_vault`.",
    },
  ];
}

function buildModulePayload(modDir, spec, legacyData, legacyIndex, diffs) {
  const audioGuides = loadAudioGuides(modDir, spec);
  const checklistTotal = Number.isFinite(spec.checklistTotal) ? spec.checklistTotal : 6;

  if (spec.source === "legacy-export") {
    const merged = {
      ...legacyData,
      moduleId: spec.id,
      level: spec.level || "L1",
      checklistTotal,
      durationPresets: spec.durationPresets || [30, 45, 60, 90],
      taxonomy: spec.taxonomy,
      eventOverlay: spec.eventOverlay,
      audioGuides,
      guardrailDebugChallenge: spec.guardrailDebugChallenge,
      animatics:
        spec.animatics || legacyData.animatics
          ? { ...(legacyData.animatics || {}), ...(spec.animatics || {}) }
          : undefined,
      labPresets: spec.labPresets,
      stagePackSpecs: spec.stagePackSpecs,
      validationContext: spec.validationContext ?? legacyData.validationContext,
      liveFacilitatorConfig: spec.liveFacilitatorConfig ?? legacyData.liveFacilitatorConfig,
      mcpConfigs: buildMcpConfigsForModule(spec.id, Boolean(spec.isDefault)),
      meta: {
        ...legacyData.meta,
        moduleId: spec.id,
        level: spec.level || "L1",
        domainLabel: spec.domainLabel || "Tierwelt & Ökosysteme",
      },
    };
    return { data: merged, searchIndex: legacyIndex };
  }

  // Declarative module built natively from modules/<slug>/
  const corpus = buildDeclarativeCorpus(modDir, spec);
  syncDeclarativeOnDiskArtifacts(modDir, spec, corpus, diffs);
  const stages = enrichStagesForDeclarative(spec, corpus);
  const docCount = corpus.vaultArticles.length;
  const folders = {
    stage1: spec.stages?.[0]?.folder || `modules/${spec.id}/corpus`,
    stage2: spec.stages?.[1]?.folder || `modules/${spec.id}/stufe-2-regeln`,
    stage3: spec.stages?.[2]?.folder || `modules/${spec.id}`,
  };
  const skillNames = corpus.skills.map((s) => s.name);
  const complianceNote =
    spec.meta?.complianceNote ||
    "100 % synthetische / öffentliche Beispieldaten — keine echten Kunden- oder Personendaten.";
  const repoUrl = spec.meta?.repoUrl || legacyData.meta.repoUrl;

  const rawPhases =
    Array.isArray(spec.phases) && spec.phases.length > 0
      ? spec.phases
      : buildDeclarativePhases(spec, docCount, folders, skillNames);
  const phases = rawPhases.map((p) => ({
    ...p,
    phaseGroup: p.phaseGroup || "aha-kern",
  }));

  const data = {
    moduleId: spec.id,
    level: spec.level || "L2",
    checklistTotal,
    durationPresets: spec.durationPresets || [30, 45, 60, 90],
    taxonomy: spec.taxonomy,
    eventOverlay: spec.eventOverlay,
    audioGuides,
    guardrailDebugChallenge: spec.guardrailDebugChallenge,
    animatics: spec.animatics,
    labPresets: spec.labPresets,
    stagePackSpecs: spec.stagePackSpecs,
    validationContext: spec.validationContext,
    liveFacilitatorConfig: spec.liveFacilitatorConfig,
    checklistItems: spec.checklistItems || [
      { id: "chk-setup", stepId: "start", label: "Arbeitsweise & Projektunterlagen geöffnet" },
      { id: "chk-methods", stepId: "methods", label: "Zero-Shot mit CO-STAR oder Few-Shot verglichen" },
      { id: "chk-rules", stepId: "methods", label: "Steuerungsebenen / Projekt-Regeln kopiert" },
      { id: "chk-stages", stepId: "stages", label: "Mini-Debug gelöst & Fangfrage / Steuerungstest geprüft" },
      { id: "chk-reflect", stepId: "stages", label: "Beobachtung per Reflexions-Pill festgehalten" },
      { id: "chk-path", stepId: "paths", label: "Praxis-Pfad oder Dokument-Faktenprüfer ausgeführt" },
      { id: "chk-transfer", stepId: "paths", label: "Eigene Regel gebaut oder Rolle in Transfer-Brücke gewählt" },
    ],
    reflectionPills: spec.reflectionPills || [
      { id: "ref-guessed", label: "KI hat geraten", hint: "In Stufe 1 wurden fehlende Angaben aus Vorwissen ergänzt." },
      { id: "ref-rejected", label: "Regel hat gestoppt", hint: "Ab Stufe 2 greifen die Leitplanken und melden [Nicht in Quelle]." },
      { id: "ref-linked", label: "Querverweise genutzt", hint: "In Stufe 3 verknüpft _index.md automatisch alle relevanten Dokumente." },
    ],
    meta: {
      moduleId: spec.id,
      level: spec.level || "L2",
      title: spec.title,
      subtitle: spec.subtitle,
      presenter: spec.meta?.presenter || "Trainer-Team",
      cluster: spec.meta?.cluster || spec.eventOverlay?.unitLabel || "Praxis-Lab",
      domainLabel: spec.domainLabel || spec.title,
      timeSlot: spec.meta?.timeSlot || spec.eventOverlay?.timeSlot || "Flexibel",
      articleCount: docCount,
      complianceNote,
      pagesUrl:
        spec.meta?.pagesUrl ||
        `https://etroxtaran.github.io/CCF-ai-workshop/#/m/${spec.id}`,
      repoUrl,
    },
    steps: spec.steps || buildDeclarativeSteps(),
    toolModes: spec.toolModes || buildDeclarativeToolModes(spec, docCount, folders),
    openCodeHelp: spec.openCodeHelp || buildDeclarativeOpenCodeHelp(spec, docCount, complianceNote, repoUrl),
    phases,
    promptComparisonTask: spec.promptComparisonTask,
    promptMethods: spec.promptMethods,
    architectureLayers:
      spec.architectureLayers || buildDeclarativeArchitectureLayers(spec, folders, skillNames),
    chatRulesTemplate: spec.chatRulesTemplate,
    testQuestions: spec.testQuestions,
    stages,
    expressPackages: corpus.expressPackages,
    praxisPaths: spec.praxisPaths,
    transferBridge: spec.transferBridge,
    starterArticles: corpus.starterArticles,
    vaultArticles: corpus.vaultArticles,
    mcpConfigs: buildMcpConfigsForModule(spec.id, Boolean(spec.isDefault)),
  };

  return { data, searchIndex: corpus.searchIndex };
}

function main() {
  if (!fs.existsSync(MODULES_DIR)) {
    throw new Error(`Missing modules directory: ${MODULES_DIR}`);
  }
  const legacyData = readJson(LEGACY_DATA_PATH);
  const legacyIndex = readJson(LEGACY_INDEX_PATH);

  const modEntries = fs
    .readdirSync(MODULES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(MODULES_DIR, d.name, "module.json")))
    .map((d) => {
      const modDir = path.join(MODULES_DIR, d.name);
      const spec = readJson(path.join(modDir, "module.json"));
      return { modDir, spec };
    });

  const catalogEntries = [];
  const diffs = [];

  for (const { modDir, spec } of modEntries) {
    const { data, searchIndex } = buildModulePayload(modDir, spec, legacyData, legacyIndex, diffs);
    const modOutDir = path.join(OUT_ROOT, spec.id);

    writeOrCheckFile(path.join(modOutDir, "data.json"), JSON.stringify(data), diffs);
    writeOrCheckFile(path.join(modOutDir, "searchIndex.json"), JSON.stringify(searchIndex), diffs);

    catalogEntries.push({
      id: spec.id,
      title: spec.title,
      subtitle: spec.subtitle,
      level: spec.level || "L1",
      badge: spec.badge || spec.level || "Modul",
      domainLabel: spec.domainLabel || spec.title,
      durationPresets: spec.durationPresets || [30, 45, 60, 90],
      articleCount: data.vaultArticles.length,
      checklistTotal: data.checklistTotal || 6,
      goals: spec.goals || ["prompting", "app-building", "presentations", "everyday-ai", "rag"],
      tags: spec.tags || [],
      isDefault: Boolean(spec.isDefault),
      mcpSupported: spec.mcpSupported !== false,
    });
  }

  catalogEntries.sort((a, b) => {
    if (a.isDefault && !b.isDefault) return -1;
    if (!a.isDefault && b.isDefault) return 1;
    return a.level.localeCompare(b.level) || a.title.localeCompare(b.title);
  });

  const defaultMod = catalogEntries.find((m) => m.isDefault) || catalogEntries[0];
  const catalog = {
    generatedAt: new Date().toISOString().slice(0, 10),
    defaultModuleId: defaultMod?.id || "prompt-werkstatt-tierwelt",
    modules: catalogEntries,
  };

  // For --check mode compare ignoring generatedAt date volatility
  const catalogPath = path.join(OUT_ROOT, "catalog.json");
  if (checkMode) {
    if (!fs.existsSync(catalogPath)) {
      diffs.push("Missing generated file: workshop-ui/public/modules/catalog.json");
    } else {
      const existingCat = readJson(catalogPath);
      if (
        existingCat.defaultModuleId !== catalog.defaultModuleId ||
        JSON.stringify(existingCat.modules) !== JSON.stringify(catalog.modules)
      ) {
        diffs.push("Stale catalog entries in workshop-ui/public/modules/catalog.json");
      }
    }
    if (diffs.length) {
      console.error("MODULE CHECK FAILED:\n - " + diffs.join("\n - "));
      process.exit(1);
    }
    console.log(`MODULES_UP_TO_DATE (${catalogEntries.length} modules verified)`);
    return;
  }

  const builtIds = new Set(catalogEntries.map((m) => m.id));
  fs.mkdirSync(OUT_ROOT, { recursive: true });
  for (const entry of fs.readdirSync(OUT_ROOT, { withFileTypes: true })) {
    if (entry.isDirectory() && !builtIds.has(entry.name)) {
      fs.rmSync(path.join(OUT_ROOT, entry.name), { recursive: true, force: true });
    }
  }
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + "\n", "utf8");
  console.log(
    `Built ${catalogEntries.length} module(s) into workshop-ui/public/modules/: ${catalogEntries
      .map((m) => `${m.id} (${m.articleCount} docs)`)
      .join(", ")}`
  );
}

main();
