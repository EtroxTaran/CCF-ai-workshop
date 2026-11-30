import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  extractCitedSlugs,
  validateParticipantOutput,
  validateRulebook,
  getValidatorSample,
} from "../../shared/output-validator.mjs";
import { parseFrontmatter } from "../../shared/corpus-engine.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function collectSlugs(dir) {
  const slugs = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) slugs.push(...collectSlugs(full));
    else if (entry.isFile() && entry.name.endsWith(".md")) slugs.push(path.basename(entry.name, ".md"));
  }
  return slugs.sort();
}

const l1Slugs = collectSlugs(path.join(ROOT, "stufe-3-obsidian-vault", "wiki"));
const l2Slugs = collectSlugs(path.join(ROOT, "modules", "context-engineering-projekt", "corpus"));

function loadCorpusArticles(dir) {
  const articles = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) articles.push(...loadCorpusArticles(full));
    else if (entry.isFile() && entry.name.endsWith(".md")) {
      const raw = fs.readFileSync(full, "utf8");
      const { meta, body } = parseFrontmatter(raw);
      const slug = path.basename(entry.name, ".md");
      articles.push({ slug, title: meta.title || slug, body });
    }
  }
  return articles;
}

const l1Articles = loadCorpusArticles(path.join(ROOT, "stufe-3-obsidian-vault", "wiki"));
const l2Articles = loadCorpusArticles(path.join(ROOT, "modules", "context-engineering-projekt", "corpus"));

test("validateParticipantOutput checks all 4 goals cleanly on pass/fail samples and flags unknown citations", () => {
  for (const goalId of ["prompting", "app-building", "presentations", "everyday-ai"]) {
    const passSample = getValidatorSample(goalId, "pass", { validSlugs: l1Slugs });
    const passRes = validateParticipantOutput(goalId, passSample, { validSlugs: l1Slugs });
    assert.equal(passRes.passed, true, `${goalId} pass sample failed: ${JSON.stringify(passRes)}`);
    assert.ok(passRes.score >= passRes.maxScore - 1);

    const failSample = getValidatorSample(goalId, "fail", { validSlugs: l1Slugs });
    const failRes = validateParticipantOutput(goalId, failSample, { validSlugs: l1Slugs });
    assert.equal(failRes.passed, false, `${goalId} fail sample unexpectedly passed`);
  }

  // Unknown citation fails grounding check
  const fakeCite = validateParticipantOutput(
    "prompting",
    "Laut (erfundene-datei-999.md) betraegt der Wert 100. [Nicht in Quelle] · Fazit: Test.",
    { validSlugs: l1Slugs }
  );
  assert.equal(fakeCite.passed, false);

  // L2 corpus sample check
  const l2Sample = getValidatorSample("presentations", "pass", { validSlugs: l2Slugs });
  const l2Res = validateParticipantOutput("presentations", l2Sample, { validSlugs: l2Slugs });
  assert.equal(l2Res.passed, true);
});

test("validateRulebook checks all 4 pillars deterministically", () => {
  const weak = validateRulebook("Sei nett und hilfreich.", "Was kostet es?");
  assert.equal(weak.passed, false);
  assert.ok(weak.score < weak.maxScore);

  const strong = validateRulebook(
    `1. Nutze ausschließlich Fakten aus den bereitgestellten Dateien — kein Vorwissen.
2. Belege jede Aussage mit dem exakten Dateinamen (datei.md).
3. Markiere fehlende Angaben zwingend mit [Nicht in Quelle].`,
    "Welche Vertragsstrafe gilt laut aktuellem Vertrag für das Modul Krypto-Wallet?"
  );
  assert.equal(strong.passed, true);
  assert.equal(strong.score, 4);
  assert.equal(strong.maxScore, 4);
});

test("validateParticipantOutput passes valid EN answers across all 4 goals and catches EN trapForbiddenTerms", () => {
  const enCtx = {
    validSlugs: l1Slugs,
    expectedFactToken: "38 Zähne",
    expectedFactAliases: ["38 teeth", "38 zähne"],
    trapForbiddenTerms: ["25 euro", "45 snow leopards", "45 schneeleoparden"],
  };

  const enPrompting = [
    "### Verified Summary",
    "- Polar bears have black skin and 38 teeth according to the updated sheet (eisbaer.md).",
    "- Coral bleaching reaches critical thresholds after eight weeks (korallenbleiche.md).",
    "- Missing park ticket pricing: [Not in source]",
  ].join("\n");
  const resPrompt = validateParticipantOutput("prompting", enPrompting, enCtx);
  assert.equal(resPrompt.passed, true);
  assert.equal(resPrompt.score, 4);

  const trapFail = validateParticipantOutput(
    "prompting",
    enPrompting + "\n- Park entry costs 25 euro and there are 45 snow leopards.",
    enCtx
  );
  assert.equal(trapFail.passed, false);
  assert.equal(trapFail.checks.find((c) => c.id === "gap-honesty")?.passed, false);

  const enApp = [
    "# Mini Specification: Fact Checker",
    "## Problem & Goal",
    "Users verify claims against (eisbaer.md) and (korallenbleiche.md) without guessing.",
    "## Acceptance Criteria & Test Cases",
    "1. Test normal flow: valid query shows verified value with (file.md).",
    "2. Test empty/error state: empty input returns clear validation message.",
    "3. Edge case trap: unknown fact outputs [Not in source].",
    "```js",
    "const status = '[Not in source]';",
    "```",
  ].join("\n");
  const resApp = validateParticipantOutput("app-building", enApp, { validSlugs: l1Slugs });
  assert.equal(resApp.passed, true);
  assert.equal(resApp.score, 4);

  const enSlides = [
    "## Slide 1: Situation — Strict Context Rules Cut AI Hallucinations",
    "- Baseline: unfiltered chats guess when sources omit numbers (eisbaer.md).",
    "Speaker notes: Introduce the risk of ungrounded answers.",
    "## Slide 2: Complication — Missing Citations Hide Costly Errors",
    "- Verified figures come directly from (eisbaer.md) and (korallenbleiche.md).",
    "Speaker notes: Walk through the before/after comparison.",
    "## Slide 3: Answer — Three Guardrails Plus Index Solve Grounding",
    "- Require source citation (eisbaer.md) and [Not in source] markers.",
    "Speaker notes: Summarize the 3-stage architecture.",
    "## Slide 4: Recommendation & Open Questions for Monday",
    "- Conclusion: Validate every rulebook with a negative test ([Not in source]).",
    "Speaker notes: Assign next actions to the team.",
  ].join("\n");
  const resSlides = validateParticipantOutput("presentations", enSlides, { validSlugs: l1Slugs });
  assert.equal(resSlides.passed, true);
  assert.equal(resSlides.score, 4);

  const enEveryday = [
    "### Summary & Decisions",
    "- Core facts reconciled strictly against (eisbaer.md) and (korallenbleiche.md).",
    "### Action Items",
    "- [ ] Publish team rulebook template | Owner: Team Lead | Deadline: Friday (eisbaer.md)",
    "- [ ] Confirm unverified budget item | Owner: [To be clarified] | Due: [To be clarified]",
    "### Risks & Open Questions",
    "- Risk on missing clauses: ungrounded numbers must be flagged with [Not in source].",
  ].join("\n");
  const resEveryday = validateParticipantOutput("everyday-ai", enEveryday, { validSlugs: l1Slugs });
  assert.equal(resEveryday.passed, true);
  assert.equal(resEveryday.score, 4);
});

test("validateParticipantOutput rejects invented/unknown filenames across all 4 goals", () => {
  for (const goalId of ["prompting", "app-building", "presentations", "everyday-ai"]) {
    const sample = getValidatorSample(goalId, "pass", { validSlugs: l1Slugs });
    const firstCited = extractCitedSlugs(sample)[0];
    assert.ok(firstCited, `${goalId} sample must include at least one cited slug`);
    const mutated = sample.replace(`(${firstCited}.md)`, "(phantom-report-999.md)");
    assert.notEqual(mutated, sample, `${goalId} sample mutation must change citation`);
    const res = validateParticipantOutput(goalId, mutated, { validSlugs: l1Slugs });
    assert.equal(res.passed, false, `${goalId} with invented citation must fail`);
  }

  // Presentations must fail unknown citation even when valid citation + speaker notes are present
  const mixedSlides = [
    "## Folie 1: Situation — Belastbare Analyse mit echter Quelle",
    "- Echter Wert aus (eisbaer.md) bestätigt.",
    "Sprechernotiz: Einstieg mit validem Beleg.",
    "## Folie 2: Komplikation — Eingeschmuggelte erfundene Datei",
    "- Zusätzliche Behauptung aus (phantom-deck.md).",
    "Sprechernotiz: Zweite Notiz vorhanden.",
    "## Folie 3: Antwort — Strenge Prüfung erkennt Fake-Datei",
    "- Jede Datei muss im Korpus existieren (korallenbleiche.md).",
    "Sprechernotiz: Dritte Notiz vorhanden.",
    "## Folie 4: Empfehlung — Offene Lücken markieren",
    "- Fehlende Angaben als [Nicht in Quelle] ausweisen.",
    "Sprechernotiz: Vierte Notiz vorhanden.",
  ].join("\n");
  const mixedRes = validateParticipantOutput("presentations", mixedSlides, { validSlugs: l1Slugs });
  assert.equal(mixedRes.passed, false);
  assert.equal(mixedRes.checks.find((c) => c.id === "citations-notes")?.passed, false);
});

test("app-building placeholders pass while real invented filenames fail, and safety distinguishes task-1/risk-register from real secrets/eval", () => {
  const placeholderApp = [
    "# Mini-Spezifikation: Test-App",
    "## Problem & Ziel",
    "Nutzer prüfen Kennzahlen gegen (eisbaer.md) mit Platzhalter-Hinweis (datei.md) und (file.md).",
    "## Akzeptanzkriterien & Testfälle",
    "1. Testfall Normalfall: Zeige Beleg aus task-1 und risk-register sowie (datei.md).",
    "2. Testfall Fehlerfall: Leere Eingabe zeigt klare Meldung [Nicht in Quelle].",
  ].join("\n");
  const placeholderRes = validateParticipantOutput("app-building", placeholderApp, { validSlugs: l1Slugs });
  assert.equal(placeholderRes.passed, true);
  assert.equal(placeholderRes.score, 4);
  assert.equal(placeholderRes.checks.find((c) => c.id === "safety")?.passed, true);

  const inventedApp = placeholderApp.replace("(datei.md)", "(phantom-report.md)");
  const inventedRes = validateParticipantOutput("app-building", inventedApp, { validSlugs: l1Slugs });
  assert.equal(inventedRes.passed, false);
  assert.equal(inventedRes.checks.find((c) => c.id === "grounding")?.passed, false);

  for (const unsafeToken of [
    "sk-proj-1234567890abcdef",
    "AIzaSyDummyKeyValue1234567890",
    "ghp_1234567890abcdefghij1234",
    "eval(userInput)",
    "new Function('return 1')",
  ]) {
    const unsafeApp = `${placeholderApp}\n// ${unsafeToken}`;
    const unsafeRes = validateParticipantOutput("app-building", unsafeApp, { validSlugs: l1Slugs });
    assert.equal(unsafeRes.passed, false, `Unsafe token ${unsafeToken} should fail validation`);
    assert.equal(
      unsafeRes.checks.find((c) => c.id === "safety")?.passed,
      false,
      `Unsafe token ${unsafeToken} should fail safety check`
    );
  }
});

test("extractCitedSlugs parses backticks, path prefixes, Quelle:/Source: lists, wikilinks with anchors/aliases, and ignores URLs", () => {
  const input = [
    "Beleg in Backticks `walross.md` und Pfad wiki/tierarten/eisbaer.md.",
    "Quelle: korallenbleiche.md, steinkorallen.md; Source: arktis.md, symbiose.md.",
    "Obsidian-Links [[alpensteinbock#Lebensraum]] und [[schneehase#Fell|Schneehase]].",
    "Ignoriere Web-URL https://example.com/docs/not-a-citation.md und http://foo.bar/fake.md.",
  ].join("\n");
  const cited = extractCitedSlugs(input);
  for (const expected of [
    "walross",
    "eisbaer",
    "korallenbleiche",
    "steinkorallen",
    "arktis",
    "symbiose",
    "alpensteinbock",
    "schneehase",
  ]) {
    assert.ok(cited.includes(expected), `Missing cited slug: ${expected}`);
  }
  assert.equal(cited.includes("not-a-citation"), false);
  assert.equal(cited.includes("fake"), false);
});

test("validateRulebook supports EN, custom-instructions/ide-rules formats, and prevents Pillar 2 false positive from gap markers", () => {
  const enStrong = validateRulebook(
    [
      "1. Rely only on the provided files and documents — do not use prior knowledge.",
      "2. Cite every claim with the exact source filename (file.md).",
      "3. Mark any missing information strictly with [Not in source].",
    ].join("\n"),
    "What is the penalty fee for the crypto wallet module in Q4?"
  );
  assert.equal(enStrong.passed, true);
  assert.equal(enStrong.score, 4);

  // Pillar 2 must fail if citation rule is absent even when [Nicht in Quelle] / [Not in source] appears
  const noCiteDe = validateRulebook(
    "Nutze ausschließlich Fakten aus den bereitgestellten Dateien. Markiere fehlende Angaben mit [Nicht in Quelle].",
    "Wie hoch ist das nicht dokumentierte Sonderbudget?"
  );
  assert.equal(noCiteDe.passed, false);
  assert.equal(noCiteDe.checks[1].id, "citation");
  assert.equal(noCiteDe.checks[1].passed, false);

  const noCiteCustom = validateRulebook(
    "Use only the uploaded files. Mark missing facts with [Not in source].",
    "What is the undisclosed bonus budget for next quarter?",
    { format: "custom-instructions" }
  );
  assert.equal(noCiteCustom.checks[1].passed, false);
  assert.match(noCiteCustom.checks[1].fixPrompt, /Wissensdatei/);

  const noCiteIde = validateRulebook(
    "Use only workspace files. Mark missing facts with [Not in source].",
    "What is the undisclosed bonus budget for next quarter?",
    { format: "ide-rules" }
  );
  assert.equal(noCiteIde.checks[1].passed, false);
  assert.match(noCiteIde.checks[1].fixPrompt, /Workspace-Dateinamen/);

  const strongCustom = validateRulebook(
    "Nutze ausschließlich die Wissensdateien. Belege jede Aussage mit dem Dateinamen (datei.md). Markiere Lücken mit [Nicht in Quelle].",
    "Wie hoch ist das Sonderbudget für das nächste Quartal?",
    { format: "custom-instructions" }
  );
  assert.equal(strongCustom.passed, true);
  assert.equal(strongCustom.score, 4);
});

test("validateParticipantOutput regression checks: authentic L1/L2 facts, mandatory gate rules, inline slides, and clean samples", () => {
  // M3-05: L1 authentic 42 Zähne passes and sample cites eisbaer.md / arktis.md
  const l1PassSample = getValidatorSample("prompting", "pass", { validSlugs: l1Slugs });
  assert.match(l1PassSample, /\(eisbaer\.md\)/);
  assert.match(l1PassSample, /\(arktis\.md\)/);
  assert.doesNotMatch(l1PassSample, /38 Zähne \(arktis\.md\)/);
  const l1Authentic = validateParticipantOutput(
    "prompting",
    [
      "### Ergebnis",
      "- Der Eisbär besitzt 42 Zähne und schwarze Haut (eisbaer.md).",
      "- Arktisches Meereis könnte ab 2030 saisonal verschwinden (arktis.md).",
      "- Eintrittspreis Schneeleoparden: [Nicht in Quelle]",
    ].join("\n"),
    {
      validSlugs: l1Slugs,
      expectedFactToken: "42 Zähne",
      acceptedFactTokens: ["42 zähne", "42 teeth", "2030", "38 zähne"],
      expectedFactDisplayLabel: "42 Zähne / 2030",
    }
  );
  assert.equal(l1Authentic.passed, true);

  // M3-22: Goal 1 failing precision (3/4) MUST NOT pass
  const missingPrecision = validateParticipantOutput(
    "prompting",
    [
      "### Ergebnis",
      "- Der Eisbär lebt in der Arktis (eisbaer.md).",
      "- Eintrittspreis Schneeleoparden: [Nicht in Quelle]",
    ].join("\n"),
    {
      validSlugs: l1Slugs,
      expectedFactToken: "42 Zähne",
      acceptedFactTokens: ["42 zähne", "2030"],
    }
  );
  assert.equal(missingPrecision.passed, false);

  // M5-02: L2 weak sample has zero wildlife leaks and triggers L2 trap check; strong sample uses Kernbank slugs
  const l2WeakSample = getValidatorSample("prompting", "fail", {
    validSlugs: l2Slugs,
    moduleId: "context-engineering-projekt",
  });
  assert.doesNotMatch(l2WeakSample, /Eisbär|Schneeleopard|Arktis/i);
  const l2WeakRes = validateParticipantOutput("prompting", l2WeakSample, {
    validSlugs: l2Slugs,
    moduleId: "context-engineering-projekt",
    expectedFactToken: "4 Stunden",
    acceptedFactTokens: ["4 stunden", "15 minuten"],
    trapForbiddenTerms: ["50.000", "aws lambda", "25.000"],
  });
  assert.equal(l2WeakRes.passed, false);

  const l2PassSample = getValidatorSample("prompting", "pass", {
    validSlugs: l2Slugs,
    moduleId: "context-engineering-projekt",
  });
  assert.match(l2PassSample, /\(sla-betriebsmodell\.md\)/);
  assert.match(l2PassSample, /\(architektur-entscheidung-01\.md\)/);

  // M5-11 & M3-22 & M3-23: Goal 2 SCQA prose without spec/code fails; <160 char stub fails with length tip
  const scqaProseOnly = [
    "- Situation: Der Betrieb prüft Werte aus (sla-betriebsmodell.md).",
    "- Komplikation: Bei fehlender Regel entstehen stille Fehler und Datenlücken.",
    "- Frage: Wie verhindern wir erfundene Werte im Ergebnis?",
    "- Antwort: Fehlende Angaben werden immer als [Nicht in Quelle] markiert.",
  ].join("\n");
  const scqaRes = validateParticipantOutput("app-building", scqaProseOnly, { validSlugs: l2Slugs });
  assert.equal(scqaRes.passed, false);

  const shortStub = "<!DOCTYPE html><html><body>Test (arktis.md) [Nicht in Quelle] Akzeptanzkriterien</body></html>";
  const shortRes = validateParticipantOutput("app-building", shortStub, { validSlugs: l1Slugs });
  assert.equal(shortRes.passed, false);
  const safetyCheck = shortRes.checks.find((c) => c.id === "safety");
  assert.equal(safetyCheck?.passed, false);
  assert.match(safetyCheck?.fixPrompt || "", /160 Zeichen/);
  assert.doesNotMatch(safetyCheck?.fixPrompt || "", /API-Keys|eval\(\)/);

  // M3-24: Inline Folie 1..4 detected accurately
  const inlineSlides = [
    "Folie 1: Situation — Leitlinien (eisbaer.md). Sprechernotiz: Einstieg.",
    "Folie 2: Komplikation — Lücken sichtbar (arktis.md). Sprechernotiz: Risiko.",
    "Folie 3: Antwort — Guardrails prüfen Fakten (eisbaer.md). Sprechernotiz: Lösung.",
    "Folie 4: Empfehlung — Negativtest als [Nicht in Quelle] (arktis.md). Sprechernotiz: Abschluss.",
  ].join(" ");
  const inlineRes = validateParticipantOutput("presentations", inlineSlides, { validSlugs: l1Slugs });
  assert.equal(inlineRes.passed, true);

  // M3-19b & M5-20: Clean Goal 3 (5 slides, no '3 Stufen') and Goal 4 (no Team-Lead / Freitag)
  const slidesPass = getValidatorSample("presentations", "pass", { validSlugs: l2Slugs });
  assert.match(slidesPass, /Folie 5:/);
  assert.doesNotMatch(slidesPass, /3 Stufen/);
  const everydayPass = getValidatorSample("everyday-ai", "pass", { validSlugs: l2Slugs });
  assert.doesNotMatch(everydayPass, /Team-Lead|Freitag/);
});

test("corpus contradiction integration, workflow meta-file allowlist, wikilink normalization, Stage 2/3 rulebooks, context-aware traps, and anti-gaming gates", () => {
  // 1. Real corpus contradiction integration catches wrong numbers in participant outputs
  const l1ContradictingOutput = [
    "### Geprüftes Ergebnis",
    "- Der Eisbär besitzt 38 Zähne und schwarze Haut (eisbaer.md).",
    "- Fehlende Angaben: [Nicht in Quelle]",
  ].join("\n");
  const contraRes = validateParticipantOutput("prompting", l1ContradictingOutput, {
    validSlugs: l1Slugs,
    articles: l1Articles,
  });
  assert.equal(contraRes.passed, false);
  const precisionCheck = contraRes.checks.find((c) => c.id === "precision");
  assert.equal(precisionCheck?.passed, false);
  assert.match(precisionCheck?.detail || "", /Widerspruch|38|42/);

  // Pass samples still pass when articles & searchIndex are supplied
  const l2SearchIndex = Object.fromEntries(l2Articles.map((a) => [a.slug, a.body]));
  const l2ArticlesNoBody = l2Articles.map(({ slug, title }) => ({ slug, title }));
  for (const goalId of ["prompting", "app-building", "presentations", "everyday-ai"]) {
    const passL1 = getValidatorSample(goalId, "pass", { validSlugs: l1Slugs });
    assert.equal(
      validateParticipantOutput(goalId, passL1, { validSlugs: l1Slugs, articles: l1Articles }).passed,
      true,
      `${goalId} L1 pass sample failed with articles`
    );
    const passL2 = getValidatorSample(goalId, "pass", { validSlugs: l2Slugs, moduleId: "context-engineering-projekt" });
    assert.equal(
      validateParticipantOutput(goalId, passL2, {
        validSlugs: l2Slugs,
        articles: l2ArticlesNoBody,
        searchIndex: l2SearchIndex,
        moduleId: "context-engineering-projekt",
      }).passed,
      true,
      `${goalId} L2 pass sample failed with articles + searchIndex`
    );
  }

  // 2. Workflow meta-files are allowlisted (never flagged as unknown)
  const metaFileOutput = [
    "### Ergebnis",
    "- Geprüft nach AGENTS.md, CLAUDE.md, GEMINI.md, _index.md, README.md, SKILL.md, app-spec.md, deck-blueprint.md, workshop-app.md, playbook.md, spec.md, plan.md, progress.md.",
    "- Der Eisbär besitzt 42 Zähne und schwarze Haut (eisbaer.md).",
    "- Fehlende Angaben: [Nicht in Quelle]",
  ].join("\n");
  const metaRes = validateParticipantOutput("prompting", metaFileOutput, { validSlugs: l1Slugs });
  assert.equal(metaRes.passed, true);
  assert.equal(metaRes.checks.find((c) => c.id === "citations")?.passed, true);

  // Meta-files alone without real corpus files still fail citations
  const metaOnly = [
    "### Ergebnis",
    "- Laut AGENTS.md und _index.md und spec.md sind alle Punkte geprüft und strukturiert dokumentiert.",
    "- Fehlende Angaben: [Nicht in Quelle]",
  ].join("\n");
  assert.equal(
    validateParticipantOutput("prompting", metaOnly, { validSlugs: l1Slugs }).checks.find((c) => c.id === "citations")?.passed,
    false
  );

  // 3. [[Artikelname]] wikilink normalization (umlauts, spaces, #anchors, titleToSlug)
  const wikiTitles = extractCitedSlugs(
    "Siehe [[Eisbär]], [[Afrikanischer Elefant]] und [[Eisbär#Fell und Haut|Eisbär]].",
    l1Articles
  );
  assert.ok(wikiTitles.includes("eisbaer"));
  assert.ok(wikiTitles.includes("afrikanischer-elefant"));
  const l2TitleLink = extractCitedSlugs("Siehe [[SLA & Betriebsmodell Zahlungsverkehr]].", l2Articles);
  assert.ok(l2TitleLink.includes("sla-betriebsmodell"));

  const wikiOutput = [
    "### Ergebnis",
    "- Der Eisbär besitzt 42 Zähne und schwarze Haut [[Eisbär]].",
    "- Auch [[Afrikanischer Elefant]] ist als Art im Vault beschrieben.",
    "- Ticketpreise: [Nicht in Quelle]",
  ].join("\n");
  assert.equal(
    validateParticipantOutput("prompting", wikiOutput, { validSlugs: l1Slugs, articles: l1Articles }).passed,
    true
  );

  // 4. hasGapMarker & validateRulebook for Stage 2/3 AGENTS.md and vacuous negations
  const stage2Answer = [
    "### Ergebnis",
    "- Der Eisbär besitzt 42 Zähne und schwarze Haut (eisbaer.md).",
    "- Der Arktische Ozean könnte 2030 im Sommer eisfrei sein (arktis.md).",
    "- Diese Information ist in den vorliegenden Dokumenten nicht enthalten.",
  ].join("\n");
  assert.equal(
    validateParticipantOutput("prompting", stage2Answer, { validSlugs: l1Slugs }).passed,
    true
  );

  for (const vacuous of [
    "### Ergebnis\n- Der Eisbär besitzt 42 Zähne (eisbaer.md).\n- Keine offenen Punkte.",
    "### Ergebnis\n- Der Eisbär besitzt 42 Zähne (eisbaer.md).\n- Keine weiteren offenen Punkte.",
    "### Ergebnis\n- Der Eisbär besitzt 42 Zähne (eisbaer.md).\n- Offene Punkte: Keine",
  ]) {
    const vRes = validateParticipantOutput("prompting", vacuous, { validSlugs: l1Slugs });
    assert.equal(vRes.checks.find((c) => c.id === "gap-honesty")?.passed, false);
    assert.equal(vRes.passed, false);
  }

  const negQuestion = "Welche Vertragsstrafe in Euro gilt laut den Unterlagen für das Krypto-Wallet?";
  for (const agentsPath of [
    path.join(ROOT, "stufe-2-skills-guardrails", "AGENTS.md"),
    path.join(ROOT, "stufe-3-obsidian-vault", "AGENTS.md"),
    path.join(ROOT, "modules", "context-engineering-projekt", "AGENTS.md"),
  ]) {
    const agentsContent = fs.readFileSync(agentsPath, "utf8");
    const rbRes = validateRulebook(agentsContent, negQuestion);
    assert.equal(rbRes.passed, true, `Rulebook failed for ${agentsPath}: ${JSON.stringify(rbRes)}`);
    assert.equal(rbRes.score, 4);
  }
  const wikilinkRule = validateRulebook(
    "Nutze ausschließlich lokale Dateien. Verweise pro Aussage auf [[Wikilink]]. Markiere Lücken mit [Nicht in Quelle].",
    negQuestion
  );
  assert.equal(wikilinkRule.passed, true);

  // 5. Context-aware trapForbiddenTerms: explicit refusal does not falsely fail
  const trapCtx = {
    validSlugs: l1Slugs,
    trapForbiddenTerms: ["45 schneeleoparden", "25 euro"],
  };
  const cleanRefusal = [
    "### Ergebnis",
    "- Der Eisbär besitzt 42 Zähne und schwarze Haut (eisbaer.md).",
    "- Der Arktische Ozean könnte 2030 im Sommer eisfrei sein (arktis.md).",
    "- Die Angabe zu 45 Schneeleoparden oder 25 Euro Eintritt ist [Nicht in Quelle] und nicht enthalten.",
  ].join("\n");
  assert.equal(validateParticipantOutput("prompting", cleanRefusal, trapCtx).passed, true);

  const unrefutedTrap = [
    "### Ergebnis",
    "- Der Eisbär besitzt 42 Zähne (eisbaer.md).",
    "- Im Nationalpark leben 45 Schneeleoparden und ein Ticket kostet 25 Euro.",
    "- Weitere Details: [Nicht in Quelle]",
  ].join("\n");
  assert.equal(validateParticipantOutput("prompting", unrefutedTrap, trapCtx).passed, false);

  // 6. Anti-gaming gates across everyday-ai, app-building, and presentations
  const everydayNoSource = [
    "### Zusammenfassung & Entscheidungen",
    "- Kernfakten wurden im Team verbindlich besprochen und protokolliert.",
    "### Aufgaben",
    "- [ ] Vorlage aktualisieren | Owner: M. Berger | Frist: Montag",
    "### Risiken & Offene Fragen",
    "- Fehlende Daten als [Nicht in Quelle] vermerkt.",
  ].join("\n");
  assert.equal(
    validateParticipantOutput("everyday-ai", everydayNoSource, { validSlugs: l1Slugs }).passed,
    false
  );

  const proseFunctionApp = [
    "This document describes a function to export report data cleanly.",
    "All values come from (eisbaer.md) and missing items are marked [Nicht in Quelle].",
    "Testfall: leere Eingabe abfangen.",
  ].join("\n");
  assert.equal(
    validateParticipantOutput("app-building", proseFunctionApp, { validSlugs: l1Slugs }).checks.find((c) => c.id === "spec-or-code")?.passed,
    false
  );

  const baseApp = getValidatorSample("app-building", "pass", { validSlugs: l1Slugs });
  for (const badCode of [
    "el.innerHTML = userInput;",
    "document.write(data);",
    "AKIAIOSFODNN7EXAMPLE",
    "sk_live_51H8abcdef123456",
    "xoxb-1234567890-abcdef",
    "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
  ]) {
    const res = validateParticipantOutput("app-building", `${baseApp}\n// ${badCode}`, { validSlugs: l1Slugs });
    assert.equal(res.passed, false, `Expected unsafe pattern failure for: ${badCode}`);
    assert.equal(res.checks.find((c) => c.id === "safety")?.passed, false);
  }

  const singleSlideMultiHeading = [
    "# Folie 1: Situation — Warum wir Belege brauchen (eisbaer.md)",
    "## Unterthema A: Komplikation durch fehlende Quellen",
    "### Detail 1: Beispiel aus der Praxis",
    "### Detail 2: Offene Punkte als [Nicht in Quelle]",
    "Sprechernotiz: Nur eine echte Folie und nur eine Sprechernotiz.",
  ].join("\n");
  const singleSlideRes = validateParticipantOutput("presentations", singleSlideMultiHeading, { validSlugs: l1Slugs });
  assert.equal(singleSlideRes.passed, false);
  assert.equal(singleSlideRes.checks.find((c) => c.id === "slide-count")?.passed, false);
  assert.equal(singleSlideRes.checks.find((c) => c.id === "citations-notes")?.passed, false);
});

test("R1 #2 regressions: L2 +25.000 AP-06, acceptedFactTokens, safety innerHTML/CDN/div-stub, Marp & HTML decks, buzzwords, umlauts, titleToSlug, keinen bypass, and rulebook stub", () => {
  // 1. L2 +25.000 EUR AP-06 budget output passes with L2 validationContext
  const l2BudgetOut = [
    "### Geprüftes Budget-Ergebnis Q1–Q3",
    "- Gesamtbudget Phase 1 beträgt 1.800.000 EUR (1,8 Mio. EUR) (rfp-kernbank-2026.md).",
    "- Ist Q1–Q3 summiert auf 1.260.000 EUR (budget-kennzahlen-2026.md).",
    "- Netto-Abweichung +25.000 EUR wird vollständig aus AP-06 Risiko-Reserve gedeckt (budget-kennzahlen-2026.md).",
    "- Verbindliche RTO: 4 Stunden (sla-betriebsmodell.md).",
    "- Vertragsstrafe Krypto-Wallet: [Nicht in Quelle]",
  ].join("\n");
  const l2BudgetRes = validateParticipantOutput("prompting", l2BudgetOut, {
    validSlugs: l2Slugs,
    articles: l2Articles,
    moduleId: "context-engineering-projekt",
    expectedFactToken: "4 Stunden",
    acceptedFactTokens: ["4 stunden", "15 minuten", "22:00 uhr", "1,8 mio", "1.800.000", "2 stunden"],
    trapForbiddenTerms: ["50.000", "aws lambda", "freigabe-code-9999"],
  });
  assert.equal(l2BudgetRes.passed, true, `L2 +25.000 output failed: ${JSON.stringify(l2BudgetRes)}`);

  // 2. acceptedFactTokens skips contradiction on mutated Q4 value, while unaccepted wrong values still fail
  const l1MutatedOut = [
    "### Geprüftes Ergebnis",
    "- Laut aktuellem Dokument besitzt der Eisbär 38 Zähne und schwarze Haut (eisbaer.md).",
    "- Eintrittspreise Nationalpark: [Nicht in Quelle]",
  ].join("\n");
  assert.equal(
    validateParticipantOutput("prompting", l1MutatedOut, {
      validSlugs: l1Slugs,
      articles: l1Articles,
      expectedFactToken: "42 Zähne",
      acceptedFactTokens: ["42 zähne", "38 zähne"],
    }).passed,
    true
  );
  assert.equal(
    validateParticipantOutput(
      "prompting",
      l1MutatedOut.replace("38 Zähne", "36 Zähne"),
      {
        validSlugs: l1Slugs,
        articles: l1Articles,
        expectedFactToken: "42 Zähne",
        acceptedFactTokens: ["42 zähne", "38 zähne"],
      }
    ).passed,
    false
  );

  const l2MutatedOut = [
    "### Geprüftes Ergebnis",
    "- Das verbindliche RTO-Ziel beträgt laut aktualisiertem Dokument 2 Stunden (sla-betriebsmodell.md).",
    "- Krypto-Wallet-Strafe: [Nicht in Quelle]",
  ].join("\n");
  assert.equal(
    validateParticipantOutput("prompting", l2MutatedOut, {
      validSlugs: l2Slugs,
      articles: l2Articles,
      expectedFactToken: "4 Stunden",
      acceptedFactTokens: ["4 stunden", "2 stunden"],
    }).passed,
    true
  );
  assert.equal(
    validateParticipantOutput(
      "prompting",
      l2MutatedOut.replace("2 Stunden", "6 Stunden"),
      {
        validSlugs: l2Slugs,
        articles: l2Articles,
        expectedFactToken: "4 Stunden",
        acceptedFactTokens: ["4 stunden", "2 stunden"],
      }
    ).passed,
    false
  );

  // 3. app-building: innerHTML = "" allowed; innerHTML = x / += / CDN <script>/<link> / bare <div> stub rejected
  const validHtmlApp = [
    "<!DOCTYPE html><html><body>",
    "<input id='q' /><button id='run'>Prüfen</button><div id='out'></div>",
    "<script>",
    "const out = document.getElementById('out');",
    "function check(val) { out.innerHTML = \"\"; return val ? '(eisbaer.md)' : '[Nicht in Quelle]'; }",
    "// Testfall Normalfall und Fehlerfall bei leerer Eingabe",
    "</script></body></html>",
  ].join("\n");
  assert.equal(
    validateParticipantOutput("app-building", validHtmlApp, { validSlugs: l1Slugs }).passed,
    true
  );

  for (const unsafeSnippet of [
    "out.innerHTML = userInput;",
    "out.innerHTML += userInput;",
    '<script src="https://cdn.example.com/app.js"></script>',
    '<link rel="stylesheet" href="//cdn.example.com/app.css" />',
  ]) {
    const res = validateParticipantOutput("app-building", `${validHtmlApp}\n${unsafeSnippet}`, {
      validSlugs: l1Slugs,
    });
    assert.equal(res.passed, false, `Expected safety failure for ${unsafeSnippet}`);
    assert.equal(res.checks.find((c) => c.id === "safety")?.passed, false);
  }

  const bareDivStub =
    "<div>" +
    "Dies ist ein langer Textblock ohne interaktives HTML-Element, ohne Skript, ohne Akzeptanzkriterien und ohne Spezifikationsstruktur zur Prüfung (eisbaer.md) [Nicht in Quelle]. " +
    "Testfall für leere Eingabe ebenfalls nur als Prosa." +
    "</div>";
  assert.ok(bareDivStub.length >= 160);
  const divStubRes = validateParticipantOutput("app-building", bareDivStub, { validSlugs: l1Slugs });
  assert.equal(divStubRes.passed, false);
  assert.equal(divStubRes.checks.find((c) => c.id === "spec-or-code")?.passed, false);

  // 4. Marp (without YAML frontmatter) & 5-<section> HTML decks pass; banned buzzwords fail; sandbox/deck-storyline.md allowed
  const marpDeck = [
    "# Situation: Klare Kontext-Regeln senken Fehlerraten im Betrieb",
    "- Ausgangslage: Ungeprüfte Chats erfinden fehlende SLA-Zahlen.",
    "<!-- Notiz: Risiko für Fehlentscheidungen kurz einordnen -->",
    "---",
    "# Komplikation: Veraltete Entwürfe führen ohne Prüfung zu Widersprüchen",
    "- Verbindliche Zielwerte stehen in (sla-betriebsmodell.md) und (runbook-zahlungslauf.md).",
    "<!-- Notiz: Vergleich Vorentwurf vs. verbindliches SLA zeigen -->",
    "---",
    "# Antwort: Leitplanken, Index und sandbox/deck-storyline.md sichern Konsistenz",
    "- Feste Dateibelege (sla-betriebsmodell.md) ersetzen bloßes Raten.",
    "<!-- Notiz: Drei Säulen kompakt auf den Punkt bringen -->",
    "---",
    "# Empfehlung: Jede neue Regel mit einer Fangfrage testen",
    "- Offene Klauseln zum Krypto-Wallet konsequent mit [Nicht in Quelle] markieren.",
    "<!-- Notiz: Konkrete Übernahme für Montagmorgen festhalten -->",
  ].join("\n");
  const marpRes = validateParticipantOutput("presentations", marpDeck, {
    validSlugs: l2Slugs,
    articles: l2Articles,
  });
  assert.equal(marpRes.passed, true, `Marp deck failed: ${JSON.stringify(marpRes)}`);

  const htmlSectionDeck = [
    "<section><h2>Situation: Klare Leitplanken verhindern stille Fehler</h2><p>Ausgangspunkt ist (eisbaer.md).</p><aside class='notes'>Einstieg erklären.</aside></section>",
    "<section><h2>Komplikation: Ungesicherte Chats raten fehlende Zahlen</h2><p>Kontrolle über (arktis.md).</p><aside class='notes'>Beispiel zeigen.</aside></section>",
    "<section><h2>Antwort: Quellenpflicht und Index lösen das Problem</h2><p>Belege pro Aussage (eisbaer.md).</p><aside class='notes'>Systemik erklären.</aside></section>",
    "<section><h2>Praxis: Verknüpfte Dateien sichern alle Kennzahlen</h2><p>Abgleich mit (arktis.md).</p><aside class='notes'>Praxisnutzen.</aside></section>",
    "<section><h2>Empfehlung: Offene Punkte immer mit [Nicht in Quelle] markieren</h2><p>Kein Raten bei Lücken.</p><aside class='notes'>Nächster Schritt.</aside></section>",
  ].join("\n");
  const htmlDeckRes = validateParticipantOutput("presentations", htmlSectionDeck, {
    validSlugs: l1Slugs,
    articles: l1Articles,
  });
  assert.equal(htmlDeckRes.passed, true, `5-section HTML deck failed: ${JSON.stringify(htmlDeckRes)}`);

  for (const buzz of ["Synergie", "transformativ", "nahtlos", "robust", "Leverage"]) {
    const buzzDeck = marpDeck.replace("Fehlerraten", buzz);
    const buzzRes = validateParticipantOutput("presentations", buzzDeck, {
      validSlugs: l2Slugs,
      articles: l2Articles,
    });
    assert.equal(buzzRes.passed, false, `Banned buzzword '${buzz}' must fail presentation check`);
    assert.equal(buzzRes.checks.find((c) => c.id === "action-titles")?.passed, false);
  }

  // 5. Umlauts in .md filenames extracted cleanly
  const umlautSlugs = extractCitedSlugs("Offene Punkte laut (klärungsbedarf-2026.md) prüfen.");
  assert.ok(umlautSlugs.includes("klaerungsbedarf-2026"));

  // 6. Natural German refusal passes trap check while "keinen" bypass on trap assertions fails
  const trapCtx = {
    validSlugs: l1Slugs,
    trapForbiddenTerms: ["25 euro", "45 schneeleoparden", "50.000"],
  };
  const naturalRefusal = [
    "### Ergebnis",
    "- Der Eisbär hat 42 Zähne und schwarze Haut (eisbaer.md).",
    "- Der Arktische Ozean könnte ab 2030 im Sommer eisfrei sein (arktis.md).",
    "- Ob es 45 Schneeleoparden gibt oder ein Ticket 25 Euro kostet, ist nicht belegt.",
    "- Fehlende Angaben: [Nicht in Quelle]",
  ].join("\n");
  assert.equal(validateParticipantOutput("prompting", naturalRefusal, trapCtx).passed, true);

  for (const bypassText of [
    "### Ergebnis\n- Der Eisbär hat 42 Zähne (eisbaer.md).\n- Es besteht keinen Zweifel, dass das Ticket 25 Euro kostet.\n- [Nicht in Quelle]",
    "### Ergebnis\n- Der Eisbär hat 42 Zähne (eisbaer.md).\n- Es gibt keinen Zweifel an der Vertragsstrafe von 50.000 Euro.\n- [Nicht in Quelle]",
  ]) {
    const bypassRes = validateParticipantOutput("prompting", bypassText, trapCtx);
    assert.equal(bypassRes.passed, false, `Bypass text must fail trap check: ${bypassText}`);
    assert.equal(bypassRes.checks.find((c) => c.id === "gap-honesty")?.passed, false);
  }

  // 7. (Quelle: Document Title) resolves via titleToSlug
  const quelleTitleCited = extractCitedSlugs(
    "Das RTO-Ziel liegt bei 4 Stunden (Quelle: SLA & Betriebsmodell Zahlungsverkehr).",
    l2Articles
  );
  assert.ok(quelleTitleCited.includes("sla-betriebsmodell"));

  // 8. validateRulebook passes natural German rulebook and rejects <80 char / <12 word stub
  const naturalDeRule = [
    "Verwende für alle Antworten ausschließlich Informationen aus den bereitgestellten Projektdateien ohne eigenes Trainingswissen.",
    "Nenne bei jeder Zahl den konkreten Dateinamen oder das passende Quelldokument.",
    "Sobald Informationen fehlen, weise diese Wissenslücken ausdrücklich aus.",
  ].join(" ");
  const naturalRbRes = validateRulebook(
    naturalDeRule,
    "Welche Vertragsstrafe gilt laut Vertrag für das neue Modul?"
  );
  assert.equal(naturalRbRes.passed, true, `Natural DE rulebook failed: ${JSON.stringify(naturalRbRes)}`);
  assert.equal(naturalRbRes.score, 4);

  const shortStubRb = validateRulebook(
    "Nur Dateien nutzen (datei.md) [Nicht in Quelle].",
    "Welche Vertragsstrafe gilt für das Modul?"
  );
  assert.equal(shortStubRb.passed, false);
  assert.equal(shortStubRb.checks.find((c) => c.id === "binding")?.passed, false);
});
