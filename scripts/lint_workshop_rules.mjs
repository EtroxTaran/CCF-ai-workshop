#!/usr/bin/env node
/**
 * Workshop UI & Didactics Guardrail Linter (zero-dependency Node ESM).
 * Enforces rules documented in docs/LEARNINGS.md across workshop-ui/src/.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const UI_SRC = path.join(ROOT, "workshop-ui", "src");

function walkFiles(dir, predicate, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, out);
    } else if (predicate(full)) {
      out.push(full);
    }
  }
  return out;
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

/**
 * Finds the end index (exclusive) of a JSX opening tag starting at `startIdx`
 * (where `text[startIdx] === "<"`), respecting `{...}` expressions and quotes.
 */
function findOpeningTagEnd(text, startIdx) {
  let i = startIdx + 1;
  let braceDepth = 0;
  let quote = null;
  while (i < text.length) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\" && i + 1 < text.length) {
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
    } else {
      if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
      } else if (ch === "{") {
        braceDepth++;
      } else if (ch === "}") {
        if (braceDepth > 0) braceDepth--;
      } else if (ch === ">" && braceDepth === 0) {
        return i + 1;
      }
    }
    i++;
  }
  return text.length;
}

/**
 * Given the opening tag `<tagName ...>` starting at `tagStart` and ending at `tagEnd`,
 * finds the matching closing `</tagName>` index (or `tagEnd` if self-closing).
 */
function findMatchingClosingTag(text, tagName, tagStart, tagEnd) {
  if (text.slice(tagEnd - 2, tagEnd) === "/>") return tagEnd;
  const openRe = new RegExp(`<${tagName}(?=[\\s>/])`, "g");
  const closeRe = new RegExp(`</${tagName}\\s*>`, "g");
  let depth = 1;
  let cursor = tagEnd;
  while (cursor < text.length && depth > 0) {
    openRe.lastIndex = cursor;
    closeRe.lastIndex = cursor;
    const nextOpen = openRe.exec(text);
    const nextClose = closeRe.exec(text);
    if (!nextClose) return text.length;
    if (nextOpen && nextOpen.index < nextClose.index) {
      const endOfNestedOpen = findOpeningTagEnd(text, nextOpen.index);
      if (text.slice(endOfNestedOpen - 2, endOfNestedOpen) !== "/>") {
        depth++;
      }
      cursor = endOfNestedOpen;
    } else {
      depth--;
      cursor = nextClose.index + nextClose[0].length;
    }
  }
  return cursor;
}

const OPAQUE_JARGON_PATTERNS = [
  { label: "Alle 4×4 Pfade", regex: /Alle\s+4×4\s+Pfade/g },
  { label: "Live-Workshop (Fokus)", regex: /Live-Workshop\s*\(Fokus\)/g },
  { label: "Valid Claim", regex: /\bValid Claim\b/g },
];

const violations = [];

const allSrcFiles = walkFiles(UI_SRC, (f) => /\.(tsx?|jsx?)$/.test(f));
const tsxFiles = allSrcFiles.filter((f) => f.endsWith(".tsx"));

// Rule 1: FB-001/no-opaque-jargon-labels
for (const file of allSrcFiles) {
  const text = fs.readFileSync(file, "utf8");
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  for (const { label, regex } of OPAQUE_JARGON_PATTERNS) {
    regex.lastIndex = 0;
    let m;
    while ((m = regex.exec(text)) !== null) {
      violations.push({
        rule: "FB-001/no-opaque-jargon-labels",
        file: rel,
        line: lineNumberAt(text, m.index),
        message: `Forbidden opaque/jargon label "${label}" found in workshop-ui/src.`,
      });
    }
  }
}

// Rules 2 & 3: FB-001/group-requires-aria-label & FB-001/toggle-requires-tooltip
for (const file of tsxFiles) {
  const text = fs.readFileSync(file, "utf8");
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");

  const tagRe = /<([a-zA-Z][a-zA-Z0-9]*)(?=[\s>])/g;
  let tagMatch;
  while ((tagMatch = tagRe.exec(text)) !== null) {
    const tagName = tagMatch[1];
    const tagStart = tagMatch.index;
    const tagEnd = findOpeningTagEnd(text, tagStart);
    const openTag = text.slice(tagStart, tagEnd);

    if (!/\brole\s*=\s*["']group["']/.test(openTag)) continue;

    const groupLine = lineNumberAt(text, tagStart);

    // Rule 2: role="group" must have aria-label or aria-labelledby
    if (!/\baria-label(?:ledby)?\s*=/.test(openTag)) {
      violations.push({
        rule: "FB-001/group-requires-aria-label",
        file: rel,
        line: groupLine,
        message: `<${tagName} role="group"> is missing aria-label or aria-labelledby.`,
      });
    }

    // Rule 3: Compact aria-pressed buttons inside role="group" must have a tooltip/description
    const groupCloseEnd = findMatchingClosingTag(text, tagName, tagStart, tagEnd);
    const groupBody = text.slice(tagEnd, groupCloseEnd);

    const btnRe = /<(?:button|Button)(?=[\s>])/g;
    let btnMatch;
    while ((btnMatch = btnRe.exec(groupBody)) !== null) {
      const btnStartInBody = btnMatch.index;
      const btnEndInBody = findOpeningTagEnd(groupBody, btnStartInBody);
      const btnOpenTag = groupBody.slice(btnStartInBody, btnEndInBody);

      if (!/\baria-pressed\s*=/.test(btnOpenTag)) continue;

      // Exclude multi-line choice cards (e.g., flex-col cards with title + subtitle/badge)
      if (/\bflex-col\b/.test(btnOpenTag)) continue;

      const absBtnStart = tagEnd + btnStartInBody;
      const precedingSlice = text.slice(Math.max(tagEnd, absBtnStart - 400), absBtnStart);

      const hasInlineTip = /\b(?:aria-describedby|title)\s*=/.test(btnOpenTag);
      const hasTooltipWrapper =
        /<HintTooltip\b[^>]*>[\s\S]*$/.test(precedingSlice) ||
        /<TooltipTrigger\b[^>]*>[\s\S]*$/.test(precedingSlice);

      // Ensure any matched HintTooltip/TooltipTrigger wasn't already closed before this button
      const unclosedHint =
        hasTooltipWrapper &&
        precedingSlice.lastIndexOf("<HintTooltip") > precedingSlice.lastIndexOf("</HintTooltip>")
          ? true
          : precedingSlice.lastIndexOf("<TooltipTrigger") >
            precedingSlice.lastIndexOf("</TooltipTrigger>");

      if (!hasInlineTip && !unclosedHint) {
        violations.push({
          rule: "FB-001/toggle-requires-tooltip",
          file: rel,
          line: lineNumberAt(text, absBtnStart),
          message:
            'Compact aria-pressed button inside role="group" must be wrapped in <HintTooltip> / <TooltipTrigger> or provide aria-describedby / title.',
        });
      }
    }
  }
}

// Rule 4: FB-003/no-participant-time-preset-or-pressure
// Forbids participant-facing Zeit-Format / duration-preset controls and time-pressure labels
// (Trainer BeamerApp.tsx & BeamerPresenterPage.tsx are explicitly excluded).
const FB003_EXCLUDED_FILES = new Set([
  "workshop-ui/src/pages/BeamerApp.tsx",
  "workshop-ui/src/pages/BeamerPresenterPage.tsx",
]);
const FB003_PATTERNS = [
  { label: "duration-preset-bar", regex: /duration-preset-bar/g },
  { label: "Zeit-Format", regex: /Zeit-Format/g },
  { label: "setDurationPreset", regex: /\bsetDurationPreset\b/g },
  { label: "durationPresets.join", regex: /durationPresets\.join/g },
  { label: "Fast-Finisher", regex: /Fast-Finisher/g },
];

for (const file of allSrcFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  if (FB003_EXCLUDED_FILES.has(rel)) continue;
  const text = fs.readFileSync(file, "utf8");
  for (const { label, regex } of FB003_PATTERNS) {
    regex.lastIndex = 0;
    let m;
    while ((m = regex.exec(text)) !== null) {
      violations.push({
        rule: "FB-003/no-participant-time-preset-or-pressure",
        file: rel,
        line: lineNumberAt(text, m.index),
        message: `Forbidden participant time-preset or time-pressure pattern "${label}" found.`,
      });
    }
  }
}

// Rule 5: FB-004/no-duplicate-md-explainer
// Forbids an open standalone "Was ist eigentlich eine .md-Datei?" heading in step files
// (must stay inside an expandable <Accordion> so it doesn't duplicate GlossaryTip id="markdown").
const stepFiles = walkFiles(path.join(UI_SRC, "components", "steps"), (f) => f.endsWith(".tsx"));
for (const file of stepFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const text = fs.readFileSync(file, "utf8");
  const re = /<span>\s*Was ist eigentlich eine \.md-Datei\?\s*<\/span>/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    violations.push({
      rule: "FB-004/no-duplicate-md-explainer",
      file: rel,
      line: lineNumberAt(text, m.index),
      message:
        'Open standalone "Was ist eigentlich eine .md-Datei?" heading found in step component; move into an expandable <Accordion>.',
    });
  }
}

// Rule 6: FB-005/no-brittle-positional-refs
const FB005_PATTERNS = [
  { label: "Prompt steht ganz oben", regex: /Prompt steht ganz oben/g },
  { label: "schalte links auf", regex: /schalte links auf/g },
  { label: "Button unten", regex: /Button unten/g },
  { label: "Web-Chat-Hubs oben", regex: /Web-Chat-Hubs oben/g },
  { label: "unten im Output-Validator", regex: /unten im Output-Validator/g },
  { label: "(Tab 1 unten)", regex: /\(Tab 1 unten\)/g },
];
const buildModulesFile = path.join(ROOT, "scripts", "build_modules.mjs");
const fb005Files = fs.existsSync(buildModulesFile)
  ? [...allSrcFiles, buildModulesFile]
  : [...allSrcFiles];

for (const file of fb005Files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const text = fs.readFileSync(file, "utf8");
  for (const { label, regex } of FB005_PATTERNS) {
    regex.lastIndex = 0;
    let m;
    while ((m = regex.exec(text)) !== null) {
      violations.push({
        rule: "FB-005/no-brittle-positional-refs",
        file: rel,
        line: lineNumberAt(text, m.index),
        message: `Brittle positional reference "${label}" found; use exact UI section/tab/button names.`,
      });
    }
  }
}

// Rule 7: FB-006/require-step-eyebrow
const REQUIRED_STEP_EYEBROWS = [
  { file: "workshop-ui/src/components/steps/Step01Start.tsx", expected: "Schritt 01" },
  { file: "workshop-ui/src/components/steps/Step02Methods.tsx", expected: "Schritt 02" },
  { file: "workshop-ui/src/components/steps/Step03Stages.tsx", expected: "Schritt 03" },
  { file: "workshop-ui/src/components/steps/Step04GoalLab.tsx", expected: "Schritt 04" },
];
for (const { file, expected } of REQUIRED_STEP_EYEBROWS) {
  const abs = path.join(ROOT, file);
  if (!fs.existsSync(abs)) continue;
  const text = fs.readFileSync(abs, "utf8");
  if (!text.includes(expected)) {
    violations.push({
      rule: "FB-006/require-step-eyebrow",
      file,
      line: 1,
      message: `Step component is missing required orientation eyebrow "${expected}".`,
    });
  }
}

// Rule 8: FB-002/no-primary-module-switch-in-steps
// Module switching lives in the sticky Header switcher & Hub, not as competing banners inside steps.
for (const file of stepFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const text = fs.readFileSync(file, "utf8");
  for (const marker of ["l2-quick-switch", "l1-quick-switch"]) {
    const idx = text.indexOf(marker);
    if (idx !== -1) {
      violations.push({
        rule: "FB-002/no-primary-module-switch-in-steps",
        file: rel,
        line: lineNumberAt(text, idx),
        message: `Competing in-step module switcher "${marker}" found; keep module switching in the Header switcher & Hub.`,
      });
    }
  }
}

// Rule 9: FB-007/table-requires-interactive-controls
// ToolTranslationMatrix must provide interactive 3-mode visual controls (focus, compare, all) + live search.
{
  const matrixRel = "workshop-ui/src/components/guidance/ToolTranslationMatrix.tsx";
  const matrixAbs = path.join(ROOT, matrixRel);
  if (fs.existsSync(matrixAbs)) {
    const text = fs.readFileSync(matrixAbs, "utf8");
    for (const requiredToken of [
      "matrix-mode-focus",
      "matrix-mode-compare",
      "matrix-mode-all",
      "<Input",
    ]) {
      if (!text.includes(requiredToken)) {
        violations.push({
          rule: "FB-007/table-requires-interactive-controls",
          file: matrixRel,
          line: 1,
          message: `ToolTranslationMatrix is missing required interactive control "${requiredToken}".`,
        });
      }
    }
  }
}

// Rule 10: FB-008/graph-default-focus-mode
// ObsidianKnowledgeGraph must default to focused ego-layout ("focus"), and Step03Stages must render it in Daylight theme.
{
  const graphRel = "workshop-ui/src/components/ObsidianKnowledgeGraph.tsx";
  const graphAbs = path.join(ROOT, graphRel);
  if (fs.existsSync(graphAbs)) {
    const text = fs.readFileSync(graphAbs, "utf8");
    if (!/useState<"focus"\s*\|\s*"all">\("focus"\)/.test(text)) {
      violations.push({
        rule: "FB-008/graph-default-focus-mode",
        file: graphRel,
        line: 1,
        message: 'ObsidianKnowledgeGraph must initialize graphScope state with default "focus".',
      });
    }
  }
  const step3Rel = "workshop-ui/src/components/steps/Step03Stages.tsx";
  const step3Abs = path.join(ROOT, step3Rel);
  if (fs.existsSync(step3Abs)) {
    const text = fs.readFileSync(step3Abs, "utf8");
    const graphTagRe = /<ObsidianKnowledgeGraph\b[\s\S]*?\/>/g;
    let gm;
    while ((gm = graphTagRe.exec(text)) !== null) {
      if (/\bdarkMode\b/.test(gm[0])) {
        violations.push({
          rule: "FB-008/graph-default-focus-mode",
          file: step3Rel,
          line: lineNumberAt(text, gm.index),
          message:
            "<ObsidianKnowledgeGraph /> in Step03Stages must use Daylight theme (do not pass darkMode prop).",
        });
      }
    }
  }
}

// Rule 11: FB-009/no-disconnected-reflection-pills
// Forbids disconnected self-reflection checklists that do not count toward verified Outcome Gates.
for (const file of stepFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const text = fs.readFileSync(file, "utf8");
  for (const pattern of [
    { label: "Kurze Selbst-Reflexion", regex: /Kurze Selbst-Reflexion/g },
    { label: "zählt nicht zu den 6 Nachweisen", regex: /zählt nicht zu den 6 Nachweisen/g },
  ]) {
    pattern.regex.lastIndex = 0;
    let m;
    while ((m = pattern.regex.exec(text)) !== null) {
      violations.push({
        rule: "FB-009/no-disconnected-reflection-pills",
        file: rel,
        line: lineNumberAt(text, m.index),
        message: `Disconnected reflection pill pattern "${pattern.label}" found in step component.`,
      });
    }
  }
}

// Rule 12: FB-011/web-default-prompt-not-bundle
// In PromptMethodComparator, primary copy button must be the clean prompt (step2-copy-prompt-btn) before the no-upload bundle fallback (step2-copy-bundle-btn).
{
  const compRel = "workshop-ui/src/components/PromptMethodComparator.tsx";
  const compAbs = path.join(ROOT, compRel);
  if (fs.existsSync(compAbs)) {
    const text = fs.readFileSync(compAbs, "utf8");
    const promptIdx = text.indexOf('data-testid="step2-copy-prompt-btn"');
    const bundleIdx = text.indexOf('data-testid="step2-copy-bundle-btn"');
    if (promptIdx === -1 || bundleIdx === -1) {
      violations.push({
        rule: "FB-011/web-default-prompt-not-bundle",
        file: compRel,
        line: 1,
        message:
          'PromptMethodComparator must expose both data-testid="step2-copy-prompt-btn" and data-testid="step2-copy-bundle-btn".',
      });
    } else if (promptIdx > bundleIdx) {
      violations.push({
        rule: "FB-011/web-default-prompt-not-bundle",
        file: compRel,
        line: lineNumberAt(text, bundleIdx),
        message:
          "Clean prompt copy button (step2-copy-prompt-btn) must appear before the no-upload bundle fallback (step2-copy-bundle-btn).",
      });
    }
  }
}

// Rule 13: FB-010/no-unexplained-english-jargon
// Forbids raw English/academic jargon in UI copy & module specs (exempts data/glossary.ts).
const FB010_PATTERNS = [
  { label: "Sycophancy", regex: /\bSycophancy\b/g },
  { label: "Binary Eval", regex: /\bBinary Eval\b/g },
  { label: "Binary Critique", regex: /\bBinary Critique\b/g },
  { label: "Scrubbing the Data Room", regex: /Scrubbing the Data Room/g },
  { label: "Ratio-Preserving Scaling", regex: /Ratio-Preserving Scaling/g },
  { label: "Token-Masking", regex: /Token-Masking/g },
  { label: "Data Minimization", regex: /Data Minimization/g },
  { label: "Stakeholder-Pushback", regex: /Stakeholder-Pushback/g },
  { label: "Skeptical Critic", regex: /Skeptical Critic/g },
  { label: "Fresh-Context", regex: /Fresh-Context/g },
  { label: "Monday Lock-In", regex: /Monday Lock-In/g },
  { label: "Anti-Amnesia", regex: /Anti-Amnesia/g },
  { label: "Anti-Slop", regex: /Anti-Slop/g },
  { label: "Break Your Own Guardrail", regex: /Break Your Own Guardrail/g },
  { label: "Happy-Path", regex: /Happy-Path/g },
  { label: "Smoke-Check", regex: /Smoke-Check/g },
  { label: "Zero-Install", regex: /Zero-Install/g },
  { label: "Karpathy LLM-Wiki", regex: /Karpathy LLM-Wiki/g },
  { label: "Orphans", regex: /\bOrphans\b/g },
];

const modulesDir = path.join(ROOT, "modules");
const moduleJsonFiles = fs.existsSync(modulesDir)
  ? walkFiles(modulesDir, (f) => path.basename(f) === "module.json")
  : [];

for (const file of [...allSrcFiles, ...moduleJsonFiles]) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  if (rel === "workshop-ui/src/data/glossary.ts") continue;
  const text = fs.readFileSync(file, "utf8");
  for (const { label, regex } of FB010_PATTERNS) {
    regex.lastIndex = 0;
    let m;
    while ((m = regex.exec(text)) !== null) {
      violations.push({
        rule: "FB-010/no-unexplained-english-jargon",
        file: rel,
        line: lineNumberAt(text, m.index),
        message: `Unexplained English/academic jargon "${label}" found; replace with plain German + GlossaryTip.`,
      });
    }
  }
}

// Rule 14: FB-012/no-meta-instructions-in-prompts
// Prevents human workflow meta-instructions from leaking into copyable prompt payloads.
const FB012_FILES = [
  "workshop-ui/src/data/goalTracks.ts",
  "workshop-ui/src/data/trackUpgrades.ts",
  "workshop-ui/src/components/guidance/PeerRubricModal.tsx",
  "workshop-ui/src/components/guidance/OutputValidatorWidget.tsx",
  "workshop-ui/src/components/PromptMethodComparator.tsx",
];
const FB012_PATTERNS = [
  { label: "NEUER CHAT (", regex: /NEUER CHAT\s*\(/g },
  { label: "Starte einen NEUEN Chat", regex: /Starte einen NEUEN Chat/g },
  { label: "Starte im Plan-Modus", regex: /Starte im Plan-Modus/g },
  { label: "Reverse-Prompting-Regel:", regex: /Reverse-Prompting-Regel:/g },
];

for (const rel of FB012_FILES) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) continue;
  const text = fs.readFileSync(abs, "utf8");
  for (const { label, regex } of FB012_PATTERNS) {
    regex.lastIndex = 0;
    let m;
    while ((m = regex.exec(text)) !== null) {
      violations.push({
        rule: "FB-012/no-meta-instructions-in-prompts",
        file: rel,
        line: lineNumberAt(text, m.index),
        message: `Human meta-instruction "${label}" leaked into copyable prompt source; move to UI instruction text.`,
      });
    }
  }
}

// Rule 15: FB-014/no-dead-end-evidence-json
// Forbids dead-end Nachweis (.json) exports and legacy "Takeaway-Kit" phrasing.
const FB014_PATTERNS = [
  { label: "export-takeaway-json", regex: /export-takeaway-json/g },
  { label: "downloadJsonEvidence", regex: /\bdownloadJsonEvidence\b/g },
  { label: "Nachweis (.json)", regex: /Nachweis\s*\(\.json\)/g },
  { label: "Takeaway-Kit", regex: /Takeaway-Kit/g },
];
for (const file of fb005Files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const text = fs.readFileSync(file, "utf8");
  for (const { label, regex } of FB014_PATTERNS) {
    regex.lastIndex = 0;
    let m;
    while ((m = regex.exec(text)) !== null) {
      violations.push({
        rule: "FB-014/no-dead-end-evidence-json",
        file: rel,
        line: lineNumberAt(text, m.index),
        message: `Forbidden dead-end JSON export or legacy label "${label}" found; use "Mein Spickzettel & Regel-Vorlage" (.md / Copy).`,
      });
    }
  }
}

// Rule 16: FB-018/no-trainer-ctas-on-participant-cards
// Trainer-Bühne & Presenter-Konsole links in ModuleHubPage must live ONLY inside <footer>, never inside <article> cards.
{
  const hubRel = "workshop-ui/src/pages/ModuleHubPage.tsx";
  const hubAbs = path.join(ROOT, hubRel);
  if (fs.existsSync(hubAbs)) {
    const text = fs.readFileSync(hubAbs, "utf8");
    const articleRe = /<article\b[\s\S]*?<\/article>/g;
    let am;
    while ((am = articleRe.exec(text)) !== null) {
      if (/Trainer-Bühne|Presenter-Konsole/.test(am[0])) {
        violations.push({
          rule: "FB-018/no-trainer-ctas-on-participant-cards",
          file: hubRel,
          line: lineNumberAt(text, am.index),
          message:
            "ModuleHubPage participant <article> card must not contain Trainer-Bühne or Presenter-Konsole links (keep once in <footer>).",
        });
      }
    }
  }
}

// Rule 17: FB-019/no-dev-jargon-in-app-building
// Ensures the "app-building" goal track stays 100 % accessible for non-developer business roles (Sales, HR, PM).
{
  const goalTracksRel = "workshop-ui/src/data/goalTracks.ts";
  const goalTracksAbs = path.join(ROOT, goalTracksRel);
  if (fs.existsSync(goalTracksAbs)) {
    const text = fs.readFileSync(goalTracksAbs, "utf8");
    const appStart = text.indexOf('id: "app-building"');
    const presStart = text.indexOf('id: "presentations"', appStart === -1 ? 0 : appStart);
    if (appStart !== -1 && presStart !== -1) {
      const appBlock = text.slice(appStart, presStart);
      const FB019_PATTERNS = [
        { label: "Agentic-Engineering", regex: /Agentic-Engineering/gi },
        { label: "Vibe-Coding", regex: /Vibe-Coding/gi },
        { label: "Spec-First", regex: /Spec-First/gi },
        { label: "<!doctype html>", regex: /<!doctype\s+html>/gi },
        { label: "innerHTML", regex: /\binnerHTML\b/g },
        { label: "textContent", regex: /\btextContent\b/g },
        { label: "createElement", regex: /\bcreateElement\b/g },
        { label: "eval(", regex: /\beval\s*\(/gi },
        { label: "XSS", regex: /\bXSS\b/g },
        { label: "CDN", regex: /\bCDN\b/g },
        { label: "Happy-Path", regex: /Happy-Path/gi },
        { label: "Break-It", regex: /Break-It/gi },
        { label: "Headless-Browser", regex: /Headless-Browser/gi },
        { label: "Playwright", regex: /\bPlaywright\b/gi },
        { label: "F12", regex: /\bF12\b/g },
        { label: "DevTools", regex: /\bDevTools\b/gi },
        { label: "/grill-me", regex: /\/grill-me/gi },
      ];
      for (const { label, regex } of FB019_PATTERNS) {
        regex.lastIndex = 0;
        let m;
        while ((m = regex.exec(appBlock)) !== null) {
          violations.push({
            rule: "FB-019/no-dev-jargon-in-app-building",
            file: goalTracksRel,
            line: lineNumberAt(text, appStart + m.index),
            message: `Forbidden developer jargon "${label}" found inside app-building goal track; keep copy 100 % accessible for business roles.`,
          });
        }
      }
    }
  }
}

// Rule 18: FB-030/multi-track-architecture
// Ensures all 5 tracks (including "rag") are registered and TrackChapterStep.tsx is Daylight-clean.
{
  const typesRel = "workshop-ui/src/types/workshop.ts";
  const typesAbs = path.join(ROOT, typesRel);
  if (fs.existsSync(typesAbs)) {
    const text = fs.readFileSync(typesAbs, "utf8");
    if (!/export\s+type\s+GoalId\s*=[^;]*["']rag["']/.test(text)) {
      violations.push({
        rule: "FB-030/multi-track-architecture",
        file: typesRel,
        line: 1,
        message: 'GoalId must include the 5th first-class track "rag".',
      });
    }
  }
  const trackStepRel = "workshop-ui/src/components/steps/TrackChapterStep.tsx";
  const trackStepAbs = path.join(ROOT, trackStepRel);
  if (!fs.existsSync(trackStepAbs)) {
    violations.push({
      rule: "FB-030/multi-track-architecture",
      file: trackStepRel,
      line: 1,
      message: "TrackChapterStep.tsx is required for dedicated Chapters 02 & 03 per goal track.",
    });
  } else {
    const text = fs.readFileSync(trackStepAbs, "utf8");
    const graphTagRe = /<ObsidianKnowledgeGraph\b[\s\S]*?\/>/g;
    let gm;
    while ((gm = graphTagRe.exec(text)) !== null) {
      if (/\bdarkMode\b/.test(gm[0])) {
        violations.push({
          rule: "FB-030/multi-track-architecture",
          file: trackStepRel,
          line: lineNumberAt(text, gm.index),
          message:
            "<ObsidianKnowledgeGraph /> in TrackChapterStep must use Daylight theme (do not pass darkMode prop).",
        });
      }
    }
  }
}

// Rule 19: FB-031/vault-reader-safe-renderer
// Ensures VaultMarkdownRenderer uses zero dangerouslySetInnerHTML, VaultReaderPage exists, and App.tsx routes #/vault.
{
  const rendererRel = "workshop-ui/src/components/vault/VaultMarkdownRenderer.tsx";
  const rendererAbs = path.join(ROOT, rendererRel);
  if (!fs.existsSync(rendererAbs)) {
    violations.push({
      rule: "FB-031/vault-reader-safe-renderer",
      file: rendererRel,
      line: 1,
      message: "VaultMarkdownRenderer.tsx is required for safe full-text Markdown & [[Wikilink]] rendering.",
    });
  } else {
    const text = fs.readFileSync(rendererAbs, "utf8");
    const dangerIdx = text.indexOf("dangerouslySetInnerHTML");
    if (dangerIdx !== -1) {
      violations.push({
        rule: "FB-031/vault-reader-safe-renderer",
        file: rendererRel,
        line: lineNumberAt(text, dangerIdx),
        message: "VaultMarkdownRenderer must never use dangerouslySetInnerHTML (XSS-safe React rendering only).",
      });
    }
  }
  const readerRel = "workshop-ui/src/pages/VaultReaderPage.tsx";
  if (!fs.existsSync(path.join(ROOT, readerRel))) {
    violations.push({
      rule: "FB-031/vault-reader-safe-renderer",
      file: readerRel,
      line: 1,
      message: "VaultReaderPage.tsx is required for the 3-pane Obsidian Vault Reader.",
    });
  }
  const appRel = "workshop-ui/src/App.tsx";
  const appAbs = path.join(ROOT, appRel);
  if (fs.existsSync(appAbs)) {
    const text = fs.readFileSync(appAbs, "utf8");
    if (!text.includes('kind: "vault"')) {
      violations.push({
        rule: "FB-031/vault-reader-safe-renderer",
        file: appRel,
        line: 1,
        message: 'App.tsx must register the "vault" route kind for #/vault and #/m/<slug>/vault.',
      });
    }
  }
}

// Rule 20: FB-034/no-mid-step04-goal-switcher
// Ensures Step04GoalLab does not render a mid-page "Workshop-Ziel wählen" switcher that skips Chapters 02 & 03.
{
  const step04Rel = "workshop-ui/src/components/steps/Step04GoalLab.tsx";
  const step04Abs = path.join(ROOT, step04Rel);
  if (fs.existsSync(step04Abs)) {
    const text = fs.readFileSync(step04Abs, "utf8");
    const switcherIdx = text.indexOf('aria-label="Workshop-Ziel wählen"');
    if (switcherIdx !== -1) {
      violations.push({
        rule: "FB-034/no-mid-step04-goal-switcher",
        file: step04Rel,
        line: lineNumberAt(text, switcherIdx),
        message:
          'Do not render a mid-Step-04 "Workshop-Ziel wählen" switcher; new tracks must start cleanly from Chapter 02 via step4-next-track-launcher.',
      });
    }
  }
}

// Rule 21: FB-035/step04-track-context
// Ensures step04TrackContext.ts defines tailored 4.2-4.5 context for all 5 GoalId tracks.
{
  const ctxRel = "workshop-ui/src/data/step04TrackContext.ts";
  const ctxAbs = path.join(ROOT, ctxRel);
  if (!fs.existsSync(ctxAbs)) {
    violations.push({
      rule: "FB-035/step04-track-context",
      file: ctxRel,
      line: 1,
      message: "step04TrackContext.ts is required to tailor Chapters 4.2-4.5 per GoalId track.",
    });
  } else {
    const text = fs.readFileSync(ctxAbs, "utf8");
    for (const key of ["prompting:", '"app-building":', "presentations:", '"everyday-ai":', "rag:"]) {
      if (!text.includes(key)) {
        violations.push({
          rule: "FB-035/step04-track-context",
          file: ctxRel,
          line: 1,
          message: `Missing track context entry ${key} in STEP04_TRACK_CONTEXT.`,
        });
      }
    }
  }
}

// Rule 22: FB-036/obsidian-vault-workbench
// Ensures VaultReaderPage uses a locked Obsidian app-shell, VaultLocalGraph, navigation history, theme toggle, and heading extraction.
{
  const localGraphRel = "workshop-ui/src/components/vault/VaultLocalGraph.tsx";
  if (!fs.existsSync(path.join(ROOT, localGraphRel))) {
    violations.push({
      rule: "FB-036/obsidian-vault-workbench",
      file: localGraphRel,
      line: 1,
      message: "VaultLocalGraph.tsx is required for the dedicated sidebar local graph.",
    });
  }

  const readerRel = "workshop-ui/src/pages/VaultReaderPage.tsx";
  const readerAbs = path.join(ROOT, readerRel);
  if (fs.existsSync(readerAbs)) {
    const text = fs.readFileSync(readerAbs, "utf8");
    const requiredTokens = [
      "h-dvh",
      "overflow-hidden",
      "vault-nav-back",
      "vault-toggle-left",
      "vault-toggle-right",
      "vault-theme-toggle",
      "vault-right-tab-outline",
    ];
    for (const token of requiredTokens) {
      if (!text.includes(token)) {
        violations.push({
          rule: "FB-036/obsidian-vault-workbench",
          file: readerRel,
          line: 1,
          message: `VaultReaderPage.tsx is missing required workbench token "${token}".`,
        });
      }
    }
  }

  const rendererRel = "workshop-ui/src/components/vault/VaultMarkdownRenderer.tsx";
  const rendererAbs = path.join(ROOT, rendererRel);
  if (fs.existsSync(rendererAbs)) {
    const text = fs.readFileSync(rendererAbs, "utf8");
    for (const token of ["extractMarkdownHeadings", "stripLeadingH1"]) {
      if (!text.includes(token)) {
        violations.push({
          rule: "FB-036/obsidian-vault-workbench",
          file: rendererRel,
          line: 1,
          message: `VaultMarkdownRenderer.tsx must export/support "${token}".`,
        });
      }
    }
  }
}

// Rule 23: FB-037/rag-three-mode-comparator
// Ensures shared 3-mode RAG exports exist and RagRetrievalComparator is wired into InBrowserCorpusLab & TrackChapterStep.
{
  const engineRel = "shared/corpus-engine.mjs";
  const engineAbs = path.join(ROOT, engineRel);
  if (fs.existsSync(engineAbs)) {
    const text = fs.readFileSync(engineAbs, "utf8");
    for (const fn of [
      "export function searchKeywordCorpus",
      "export function searchVectorCorpus",
      "export function searchGraphCorpus",
      "export function compareRetrievalModes",
    ]) {
      if (!text.includes(fn)) {
        violations.push({
          rule: "FB-037/rag-three-mode-comparator",
          file: engineRel,
          line: 1,
          message: `Missing required 3-mode retrieval export "${fn}" in shared/corpus-engine.mjs.`,
        });
      }
    }
  }

  const compRel = "workshop-ui/src/components/participant/RagRetrievalComparator.tsx";
  if (!fs.existsSync(path.join(ROOT, compRel))) {
    violations.push({
      rule: "FB-037/rag-three-mode-comparator",
      file: compRel,
      line: 1,
      message: "RagRetrievalComparator.tsx is required for comparing keyword, vector, and graph retrieval.",
    });
  }

  for (const hostRel of [
    "workshop-ui/src/components/participant/InBrowserCorpusLab.tsx",
    "workshop-ui/src/components/steps/TrackChapterStep.tsx",
  ]) {
    const hostAbs = path.join(ROOT, hostRel);
    if (fs.existsSync(hostAbs)) {
      const text = fs.readFileSync(hostAbs, "utf8");
      if (!text.includes("RagRetrievalComparator")) {
        violations.push({
          rule: "FB-037/rag-three-mode-comparator",
          file: hostRel,
          line: 1,
          message: `${hostRel} must render RagRetrievalComparator for interactive 3-mode RAG comparison.`,
        });
      }
    }
  }
}

// Rule 24: FB-038/trainer-intro-and-facilitation
// Ensures Beamer intro overview, Presenter coaching compass, Step 01 usability guide, and modernized PRESENTER_RUNBOOK exist.
{
  const checks = [
    { rel: "workshop-ui/src/pages/BeamerApp.tsx", tokens: ["beamer-intro-overview", "beamer-intro-open-vault"] },
    { rel: "workshop-ui/src/pages/BeamerPresenterPage.tsx", tokens: ["presenter-coaching-guide", "INTRO_CHECKLIST_ITEMS"] },
    { rel: "workshop-ui/src/components/steps/Step01Start.tsx", tokens: ["step1-usability-guide"] },
  ];
  for (const { rel, tokens } of checks) {
    const abs = path.join(ROOT, rel);
    if (fs.existsSync(abs)) {
      const text = fs.readFileSync(abs, "utf8");
      for (const tok of tokens) {
        if (!text.includes(tok)) {
          violations.push({
            rule: "FB-038/trainer-intro-and-facilitation",
            file: rel,
            line: 1,
            message: `${rel} must include "${tok}" for trainer intro/facilitation guidance.`,
          });
        }
      }
    }
  }
  const runbookRel = "PRESENTER_RUNBOOK.md";
  const runbookAbs = path.join(ROOT, runbookRel);
  if (fs.existsSync(runbookAbs)) {
    const text = fs.readFileSync(runbookAbs, "utf8");
    if (/12 fiktive|12 synthetische/i.test(text)) {
      violations.push({
        rule: "FB-038/trainer-intro-and-facilitation",
        file: runbookRel,
        line: 1,
        message: "PRESENTER_RUNBOOK.md must not reference stale 12-doc L2 count (72 docs active).",
      });
    }
    if (!text.includes("Wie begleitest du den Workshop am besten")) {
      violations.push({
        rule: "FB-038/trainer-intro-and-facilitation",
        file: runbookRel,
        line: 1,
        message: "PRESENTER_RUNBOOK.md must include the facilitation guide section.",
      });
    }
  }
}

// Rule 25: FB-039/stage-and-doc-80-72-alignment
// Ensures 80-article parity across Stage 1-3 + corpus_manifest.json and blocks stale 68/48/12/4-Ziele counts in core docs.
{
  const manifestPath = path.join(ROOT, "scripts", "corpus_manifest.json");
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    const manifestSlugs = manifest.map((entry) => entry.slug).sort();
    if (manifestSlugs.length !== 80) {
      violations.push({
        rule: "FB-039/stage-and-doc-80-72-alignment",
        file: "scripts/corpus_manifest.json",
        line: 1,
        message: `Expected 80 entries in corpus_manifest.json, found ${manifestSlugs.length}.`,
      });
    }
    const stageDirs = [
      { rel: "stufe-1-chaos/docs", recursive: false },
      { rel: "stufe-2-skills-guardrails/docs", recursive: false },
      { rel: "stufe-3-obsidian-vault/raw", recursive: false },
      { rel: "stufe-3-obsidian-vault/wiki", recursive: true },
    ];
    const collectSlugs = (dirAbs, recursive) => {
      const slugs = [];
      for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
        const full = path.join(dirAbs, entry.name);
        if (entry.isDirectory() && recursive) slugs.push(...collectSlugs(full, true));
        else if (entry.isFile() && entry.name.endsWith(".md")) slugs.push(path.basename(entry.name, ".md"));
      }
      return slugs.sort();
    };
    for (const { rel, recursive } of stageDirs) {
      const abs = path.join(ROOT, rel);
      if (fs.existsSync(abs)) {
        const slugs = collectSlugs(abs, recursive);
        if (slugs.length !== 80 || JSON.stringify(slugs) !== JSON.stringify(manifestSlugs)) {
          violations.push({
            rule: "FB-039/stage-and-doc-80-72-alignment",
            file: rel,
            line: 1,
            message: `${rel} must contain the exact 80 L1 articles from corpus_manifest.json (got ${slugs.length}).`,
          });
        }
      }
    }
  }

  for (const relDoc of [
    "README.md",
    "AGENTS.md",
    "LOESUNGEN_TRAINER.md",
    "aufgaben.md",
    "docs/ISOLATION_GUIDE.md",
  ]) {
    const docAbs = path.join(ROOT, relDoc);
    if (fs.existsSync(docAbs)) {
      const docText = fs.readFileSync(docAbs, "utf8");
      if (/\b(?:12|48)\s+(?:synthetische|fiktive|Projekt-?Dokumente)\b|\b68\s+(?:öffentliche|flache[ns]?|Tierwelt-Artikel|Artikel|Dateien)\b|\b4\s+Ziele\b/i.test(docText)) {
        violations.push({
          rule: "FB-039/stage-and-doc-80-72-alignment",
          file: relDoc,
          line: 1,
          message: `${relDoc} still contains stale L1/L2 count or '4 Ziele' wording instead of 80 L1 / 72 L2 / 5 Ziele.`,
        });
      }
    }
  }
}

// Rule 26 (FB-040): Trainer-Bühne 2.0 chronologische 5-Schritt-Führung, spoilerfreies Warm-Up & 1-Screen-Konsole
{
  const beamerPath = path.join(ROOT, "workshop-ui/src/pages/BeamerApp.tsx");
  const beamerText = fs.readFileSync(beamerPath, "utf8");
  const presenterPath = path.join(ROOT, "workshop-ui/src/pages/BeamerPresenterPage.tsx");
  const presenterText = fs.readFileSync(presenterPath, "utf8");
  const demoSimPath = path.join(ROOT, "workshop-ui/src/components/BeamerDemoSimulator.tsx");
  const demoSimText = fs.readFileSync(demoSimPath, "utf8");

  if (!beamerText.includes('data-testid="beamer-room-badge"')) {
    violations.push({
      rule: "FB-040/trainer-stage-room-badge",
      file: "workshop-ui/src/pages/BeamerApp.tsx",
      line: 1,
      message: "BeamerApp muss den Raum-Badge `data-testid=\"beamer-room-badge\"` für alle 5 Bühnen-Modi rendern.",
    });
  }
  if (!beamerText.includes("ZUSCHAUEN") || !beamerText.includes("SELBST MACHEN")) {
    violations.push({
      rule: "FB-040/trainer-stage-cues",
      file: "workshop-ui/src/pages/BeamerApp.tsx",
      line: 1,
      message: "BeamerApp muss die klaren Raum-Signale `ZUSCHAUEN` und `SELBST MACHEN` enthalten.",
    });
  }
  for (const forbidden of ["4 Ziele", "68 Dateien"]) {
    if (beamerText.includes(forbidden)) {
      violations.push({
        rule: "FB-040/trainer-stage-no-stale-counts",
        file: "workshop-ui/src/pages/BeamerApp.tsx",
        line: 1,
        message: `BeamerApp enthält veralteten Begriff "${forbidden}" (erwartet 5 Ziele / 80 Dateien).`,
      });
    }
  }
  if (demoSimText.includes("68 Dateien")) {
    violations.push({
      rule: "FB-040/demo-sim-no-stale-counts",
      file: "workshop-ui/src/components/BeamerDemoSimulator.tsx",
      line: 1,
      message: "BeamerDemoSimulator enthält veraltetes Literal \"68 Dateien\" statt dynamischer articleCount.",
    });
  }
  if (!presenterText.includes("SET_QR_MODE") || !presenterText.includes("SET_QR_VIEW")) {
    violations.push({
      rule: "FB-040/presenter-qr-remote-controls",
      file: "workshop-ui/src/pages/BeamerPresenterPage.tsx",
      line: 1,
      message: "BeamerPresenterPage muss Remote-Controls `SET_QR_MODE` und `SET_QR_VIEW` unterstützen.",
    });
  }
  for (const forbidden of ["4 Ziele", "Kapitel 4.1 ein Ziel", "Express-Paket"]) {
    if (presenterText.includes(forbidden)) {
      violations.push({
        rule: "FB-040/presenter-no-stale-script",
        file: "workshop-ui/src/pages/BeamerPresenterPage.tsx",
        line: 1,
        message: `BeamerPresenterPage enthält veraltetes Skript-Literal "${forbidden}".`,
      });
    }
  }

  const l1Data = JSON.parse(
    fs.readFileSync(path.join(ROOT, "scripts/legacy-export/workshopData.json"), "utf8")
  );
  const l1Warmup = l1Data.liveFacilitatorConfig?.twoTruthsItems || [];
  if (l1Warmup.length !== 1 || (l1Warmup[0]?.statements || []).length !== 3) {
    violations.push({
      rule: "FB-040/l1-warmup-single-round",
      file: "scripts/legacy-export/workshopData.json",
      line: 1,
      message: `L1 twoTruthsItems muss genau 1 spoilerfreie Runde mit 3 Aussagen enthalten (gefunden: ${l1Warmup.length} Runde(n)).`,
    });
  }
  if (/Squalen|Sialinsäure|38 Zähne|42 Zähne|Schneeleopard/i.test(JSON.stringify(l1Warmup))) {
    violations.push({
      rule: "FB-040/l1-warmup-no-spoilers",
      file: "scripts/legacy-export/workshopData.json",
      line: 1,
      message: "L1 Warm-Up darf keine Aussagen aus den Q1–Q4 Demo-/Übungsfragen spoilern.",
    });
  }

  const l1Spec = JSON.parse(
    fs.readFileSync(path.join(ROOT, "modules/prompt-werkstatt-tierwelt/module.json"), "utf8")
  );
  const l1SpecWarmup = l1Spec.liveFacilitatorConfig?.twoTruthsItems || [];
  if (
    l1SpecWarmup.length !== 1 ||
    (l1SpecWarmup[0]?.statements || []).length !== 3 ||
    /Squalen|Sialinsäure|38 Zähne|42 Zähne|Schneeleopard/i.test(JSON.stringify(l1SpecWarmup))
  ) {
    violations.push({
      rule: "FB-040/l1-module-warmup-single-round",
      file: "modules/prompt-werkstatt-tierwelt/module.json",
      line: 1,
      message: "L1 module.json twoTruthsItems muss ebenfalls genau 1 spoilerfreie Runde (3 Aussagen) enthalten.",
    });
  }

  const l2Spec = JSON.parse(
    fs.readFileSync(path.join(ROOT, "modules/context-engineering-projekt/module.json"), "utf8")
  );
  const l2Stmts = l2Spec.liveFacilitatorConfig?.twoTruthsAndALie?.statements || [];
  if (l2Stmts.length !== 3) {
    violations.push({
      rule: "FB-040/l2-warmup-three-statements",
      file: "modules/context-engineering-projekt/module.json",
      line: 1,
      message: `L2 twoTruthsAndALie.statements muss genau 3 Aussagen enthalten (gefunden: ${l2Stmts.length}).`,
    });
  }
  if (/Krypto-Wallet|50\.000|6 Stunden|4 Stunden|\bRTO\b|montags/i.test(JSON.stringify(l2Stmts))) {
    violations.push({
      rule: "FB-040/l2-warmup-no-spoilers",
      file: "modules/context-engineering-projekt/module.json",
      line: 1,
      message: "L2 Warm-Up darf keine Aussagen aus den Kernbank-Demo-/Übungsfragen spoilern.",
    });
  }
}

if (violations.length > 0) {
  console.error(`\n[lint_workshop_rules] Found ${violations.length} violation(s):\n`);
  for (const v of violations) {
    console.error(`  - [${v.rule}] ${v.file}:${v.line}: ${v.message}`);
  }
  console.error("");
  process.exit(1);
}

console.log(
  `[lint_workshop_rules] OK (${allSrcFiles.length} source files checked, 0 violations across FB-001..FB-040 rules).`
);
