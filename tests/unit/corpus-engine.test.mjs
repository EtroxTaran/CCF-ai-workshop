import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  compareRetrievalModes,
  lintVault,
  parseFrontmatter,
  searchCorpus,
  stripMarkdownAndCitations,
  verifyClaim,
  wordsMatch,
} from "../../shared/corpus-engine.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const L1_DIR = path.join(ROOT, "stufe-3-obsidian-vault", "wiki");
const L2_DIR = path.join(ROOT, "modules", "context-engineering-projekt", "corpus");

const IGNORED_INSTRUCTION_FILES = new Set([
  "agents.md",
  "claude.md",
  "gemini.md",
  "copilot-instructions.md",
  "_index.md",
]);

function walkMd(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMd(full));
    else if (
      entry.isFile() &&
      entry.name.toLowerCase().endsWith(".md") &&
      !IGNORED_INSTRUCTION_FILES.has(entry.name.toLowerCase())
    ) {
      out.push(full);
    }
  }
  return out.sort();
}

function loadArticlesFromDir(baseDir) {
  return walkMd(baseDir).map((filePath) => {
    const raw = fs.readFileSync(filePath, "utf8");
    const { meta, body } = parseFrontmatter(raw);
    const slug = path.basename(filePath, ".md");
    return {
      slug,
      title: meta.title || slug,
      category: meta.category || path.basename(path.dirname(filePath)),
      group: meta.group || meta.category || path.basename(path.dirname(filePath)),
      habitat: meta.habitat || "",
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      rel_path: path.relative(baseDir, filePath).replace(/\\/g, "/"),
      source_file: meta.source_file || `raw/${slug}.md`,
      body,
    };
  });
}

test("parseFrontmatter handles hyphenated keys, inline YAML arrays, escaped quotes, and CRLF", () => {
  const sample =
    '---\r\ntitle: "Runbook \\"Kernbank\\" Release"\r\nlast-updated: 2026-03-14\r\ntags: [betrieb, "release-check", sla-tier-1]\r\n---\r\nInhalt hier.';
  const { meta, body } = parseFrontmatter(sample);
  assert.equal(meta.title, 'Runbook "Kernbank" Release');
  assert.equal(meta["last-updated"], "2026-03-14");
  assert.deepEqual(meta.tags, ["betrieb", "release-check", "sla-tier-1"]);
  assert.equal(body.trim(), "Inhalt hier.");
});

test("L1 & L2 corpora load with expected counts (80 / 72), slugs, and searchCorpus works", () => {
  const l1 = loadArticlesFromDir(L1_DIR);
  assert.equal(l1.length, 80);
  assert.ok(l1.every((a) => a.slug && a.title && a.group && a.rel_path && a.source_file));

  const l2 = loadArticlesFromDir(L2_DIR);
  assert.equal(l2.length, 72);
  assert.ok(l2.every((a) => a.slug && a.title && a.group && a.rel_path && a.source_file));

  const hits = searchCorpus(l1, "Eisbär schwarze Haut Squalen", 5);
  assert.ok(hits.length > 0);
  assert.equal(hits[0].slug, "eisbaer");
  assert.equal(hits[0].wikilink, "[[eisbaer|Eisbär]]");
});

test("verifyClaim confirms true claims, detects missing claims, and catches numeric/negation contradictions", () => {
  const l1 = loadArticlesFromDir(L1_DIR);
  const l2 = loadArticlesFromDir(L2_DIR);

  const l1True = verifyClaim(l1, "Der Eisbär hat unter seinem Fell schwarze Haut und besitzt 42 Zähne.");
  assert.equal(l1True.status, "belegt");
  assert.ok((l1True.evidence || []).some((e) => e.slug === "eisbaer"));

  const l1Missing = verifyClaim(
    l1,
    "Im Schweizerischen Nationalpark leben 45 Schneeleoparden und das Ticket kostet 25 Euro."
  );
  assert.equal(l1Missing.status, "nicht_belegt");

  const l1NumContra = verifyClaim(l1, "Der Eisbär hat 38 Zähne.");
  assert.equal(l1NumContra.status, "widerspruch");
  assert.ok(Array.isArray(l1NumContra.mismatch_reasons) && l1NumContra.mismatch_reasons.length > 0);

  const l1NegContra = verifyClaim(l1, "Der Eisbär produziert im Fettgewebe Squalen.");
  assert.equal(l1NegContra.status, "widerspruch");
  assert.ok(l1NegContra.mismatch_reasons.some((r) => /squalen|fehlen|kein/i.test(r)));

  const l2True = verifyClaim(
    l2,
    "Der nächtliche SEPA-Zahlungslauf startet um 22:00 Uhr und eskaliert bei über 30 Minuten Störung an den Incident-Lead."
  );
  assert.equal(l2True.status, "belegt");

  const l2Contra = verifyClaim(l2, "Die vereinbarte RTO für den SEPA-Zahlungslauf beträgt 2 Stunden.");
  assert.equal(l2Contra.status, "widerspruch");
  assert.ok(l2Contra.mismatch_reasons.length > 0);
});

test("stripMarkdownAndCitations preserves number+unit pairs and strips citations", () => {
  const cleaned = stripMarkdownAndCitations(
    "**42** Zähne (wiki/tierarten/eisbaer.md) und `2` h laut [[eisbaer|Eisbär]]."
  );
  assert.match(cleaned, /42 Zähne/);
  assert.match(cleaned, /2 h/);
  assert.doesNotMatch(cleaned, /wiki\/tierarten/);
  assert.doesNotMatch(cleaned, /\[\[/);
  assert.match(cleaned, /Eisbär/);
});

test("verifyClaim handles markdown formatting, units, clock times, number words, hyphenated IDs, and abbreviations", () => {
  const l1 = loadArticlesFromDir(L1_DIR);
  const l2 = loadArticlesFromDir(L2_DIR);

  // L1 formatted belegt & widerspruch
  assert.equal(
    verifyClaim(l1, "Der Eisbär hat **42** Zähne (wiki/tierarten/eisbaer.md).").status,
    "belegt"
  );
  assert.equal(verifyClaim(l1, "Der Eisbär hat **38** Zähne.").status, "widerspruch");
  assert.equal(verifyClaim(l1, "Der Eisbär hat ca. 38 Zähne.").status, "widerspruch");
  assert.equal(
    verifyClaim(l1, "Die Korallenbleiche dauert 4 Wochen bis zum Absterben.").status,
    "widerspruch"
  );

  // L2 clock times, unit abbreviations, and R-01
  assert.equal(verifyClaim(l2, "Der SEPA-Zahlungslauf startet um 22 Uhr.").status, "belegt");
  assert.equal(
    verifyClaim(l2, "Bei R-01 im Zahlungsverkehr gilt eine RTO von 4 Stunden.").status,
    "belegt"
  );
  assert.equal(verifyClaim(l2, "Die RTO beträgt `2` h.").status, "widerspruch");
  assert.equal(verifyClaim(l2, "Der SEPA-Zahlungslauf startet um 21:00 Uhr.").status, "widerspruch");

  // Synthetic hyphenated identifier (Tier-1) does not treat "-1" as negative number
  const tierArticles = [
    {
      slug: "sla-tier1",
      title: "SLA Tier-1",
      category: "runbook",
      group: "runbook",
      body: "Für den Tier-1 Zahlungsverkehr gilt eine RTO von 4 Stunden.",
    },
  ];
  assert.equal(
    verifyClaim(tierArticles, "Für den Tier-1 Zahlungsverkehr gilt eine RTO von 4 Stunden.").status,
    "belegt"
  );

  // Abbreviation-safe sentence splitting (ca., z. B., bzw., Std., e.g., approx.)
  const abbrArticles = [
    {
      slug: "abbr-de-en",
      title: "Abkürzungen",
      category: "konzept",
      group: "konzept",
      body: [
        "Der Eisbär hat ca. 42 Zähne. Bei z. B. adulten Tieren sind bzw. bleiben es ca. 42 Zähne.",
        "Die Laufzeit beträgt 4 Std. pro Durchlauf.",
        "The runtime is e.g. 4 hours, approx. 4 hrs.",
      ].join(" "),
    },
  ];
  assert.equal(verifyClaim(abbrArticles, "Der Eisbär hat ca. 38 Zähne.").status, "widerspruch");
  assert.equal(verifyClaim(abbrArticles, "Die Laufzeit beträgt ca. 2 Std.").status, "widerspruch");
  assert.equal(verifyClaim(abbrArticles, "The runtime is approx. 2 hours.").status, "widerspruch");
});

test("verifyClaim handles EN stopwords and EN negation markers (no, not, never, without, lack, absent, cannot)", () => {
  const enArticles = [
    {
      slug: "polar-bear-en",
      title: "Polar Bear",
      category: "tierart",
      group: "tierart",
      body: "The polar bear has black skin, 42 teeth, and produces no squalene in its fat tissue.",
    },
  ];

  // Affirmative match with EN stopwords stripped
  const trueRes = verifyClaim(
    enArticles,
    "The polar bear has black skin and 42 teeth."
  );
  assert.equal(trueRes.status, "belegt");

  // Contradiction: corpus says "no squalene", positive claim asserts it produces squalene
  assert.equal(
    verifyClaim(enArticles, "The polar bear produces squalene in its fat tissue.").status,
    "widerspruch"
  );

  // Conversely, when corpus asserts a positive fact, all EN negation markers flip polarity -> widerspruch
  const positiveCorpus = [
    {
      slug: "coral-en",
      title: "Coral Reef",
      category: "konzept",
      group: "konzept",
      body: "Stony corals contain symbiotic zooxanthellae inside their tissue.",
    },
  ];
  for (const negPhrase of [
    "Stony corals contain no zooxanthellae inside their tissue.",
    "Stony corals do not contain zooxanthellae inside their tissue.",
    "Stony corals never contain zooxanthellae inside their tissue.",
    "Stony corals live without zooxanthellae inside their tissue.",
    "Stony corals lack zooxanthellae inside their tissue.",
    "Zooxanthellae are absent inside stony corals tissue.",
    "Stony corals cannot contain zooxanthellae inside their tissue.",
  ]) {
    const res = verifyClaim(positiveCorpus, negPhrase);
    assert.equal(res.status, "widerspruch", `Expected widerspruch for: ${negPhrase}`);
  }
});

test("verifyClaim regression checks: no verb-only false contradictions, L2 German inflections, multi-line claims, and clean DE wording", () => {
  const l1 = loadArticlesFromDir(L1_DIR);
  const l2 = loadArticlesFromDir(L2_DIR);

  // M3-06: verb-only 'springen' + 'meter' must not falsely contradict against riesenmanta.md
  const leapRes = verifyClaim(
    l1,
    "Schneeleoparden springen bis zu 25 Meter weit über Gletscherspalten."
  );
  assert.equal(leapRes.status, "nicht_belegt");

  // M3-06: multi-line claims evaluate every line and preserve worst status
  const multiLineContra = verifyClaim(
    l1,
    "Der Eisbär hat 42 Zähne.\nDer Eisbär produziert im Fettgewebe Squalen."
  );
  assert.equal(multiLineContra.status, "widerspruch");

  const multiLinePartial = verifyClaim(
    l1,
    "Der Eisbär hat 42 Zähne.\nIm Schweizerischen Nationalpark leben 45 Schneeleoparden."
  );
  assert.notEqual(multiLinePartial.status, "belegt");

  // M5-03: L2 German compound duration & participle phrasing
  const dualWrite = verifyClaim(l2, "Die Dual-Write-Phase dauert 14 Tage.");
  assert.equal(dualWrite.status, "belegt");

  const outboxAlarm = verifyClaim(
    l2,
    "Ab 5.000 offenen Events in der Transactional Outbox wird ein Alarm ausgelöst."
  );
  assert.equal(outboxAlarm.status, "belegt");

  // M5-17: Umlauts preserved in reasons and no stray English 'no' marker in DE negation messages
  const ibanViolation = verifyClaim(
    l2,
    "Konto- und Kundendaten wie IBAN dürfen in externen KI-Tools genutzt werden."
  );
  assert.equal(ibanViolation.status, "widerspruch");
  assert.equal(
    ibanViolation.mismatch_reasons.some((r) => /„no“/.test(r)),
    false
  );
  assert.equal(
    ibanViolation.mismatch_reasons.some((r) => /„dürfen“|„duerfen“/i.test(r)),
    false
  );
  assert.ok(
    ibanViolation.mismatch_reasons.some((r) => /kundendaten|iban/i.test(r)),
    `Expected Kundendaten/IBAN in mismatch_reasons, got: ${JSON.stringify(ibanViolation.mismatch_reasons)}`
  );
});

test("frei vs frei-von scoped absence, range intervals, multi-dot thousands, compact units, IDs, months vs weeks, and compound number words", () => {
  const l1 = loadArticlesFromDir(L1_DIR);
  const l2 = loadArticlesFromDir(L2_DIR);

  // 1. "frei" is not a global negation marker; "frei von" is scoped
  const freeSwim = [
    {
      slug: "fisch-test",
      title: "Fische",
      category: "tierart",
      group: "tierart",
      body: "Fische bewegen sich frei im Meer.",
    },
  ];
  assert.equal(verifyClaim(freeSwim, "Fische bewegen sich frei im Meer.").status, "belegt");
  assert.equal(verifyClaim(freeSwim, "Fische bewegen sich im Meer.").status, "belegt");
  assert.equal(
    verifyClaim(l1, "Der Arktische Ozean ist in den Sommermonaten frei von Eis.").status,
    "belegt"
  );
  assert.notEqual(
    verifyClaim(l1, "Der Arktische Ozean ist im Sommer frei von Eis.").status,
    "widerspruch"
  );
  assert.equal(
    verifyClaim(l1, "Seeanemonen sind frei von Nesselzellen.").status,
    "widerspruch"
  );

  // 2. Numeric intervals / ranges (20–29 °C, 20 bis 29 °C, 5–10 cm, 70–90 %)
  const rangeArticles = [
    {
      slug: "korallen-range",
      title: "Steinkorallen Riffbildung",
      category: "konzept",
      group: "konzept",
      body: "Steinkorallen bilden Riffe bei 20–29 °C Wassertemperatur. Riffe bieten 70 bis 90 % Wellenschutz.",
    },
  ];
  assert.equal(
    verifyClaim(rangeArticles, "Steinkorallen bilden Riffe bei 25 °C.").status,
    "belegt"
  );
  assert.equal(
    verifyClaim(rangeArticles, "Riffe bieten 80 % Wellenschutz.").status,
    "belegt"
  );
  assert.equal(
    verifyClaim(rangeArticles, "Steinkorallen bilden Riffe bei 35 °C.").status,
    "widerspruch"
  );
  assert.equal(
    verifyClaim(l1, "Der Eisbär hat eine 7 cm dicke Fettschicht unter der Haut.").status,
    "belegt"
  );
  assert.equal(
    verifyClaim(l1, "Der Eisbär hat eine 25 cm dicke Fettschicht unter der Haut.").status,
    "widerspruch"
  );

  // 3. Multi-dot thousands (1.000.000), compact 3m/3 m context, IDs, months vs weeks, compound German number words
  const numArticles = [
    {
      slug: "zahlen-test",
      title: "Zahlen und Einheiten",
      category: "konzept",
      group: "konzept",
      body: [
        "Das Projektbudget beträgt 1.000.000 Euro.",
        "Der Walhai ist 3 m lang. Bei Störung gilt 3m Wartezeit.",
        "Siehe architektur-entscheidung-01 für Details.",
      ].join(" "),
    },
  ];
  assert.equal(verifyClaim(numArticles, "Das Projektbudget beträgt 1 Mio. Euro.").status, "belegt");
  assert.equal(verifyClaim(numArticles, "Der Walhai ist 3m lang.").status, "belegt");
  assert.equal(verifyClaim(numArticles, "Bei Störung gilt 3 m Wartezeit.").status, "belegt");
  assert.equal(
    verifyClaim(numArticles, "Laut architektur-entscheidung-01 beträgt das Projektbudget 1.000.000 Euro.").status,
    "belegt"
  );
  assert.equal(verifyClaim(l2, "Die RPO beträgt 15 m.").status, "belegt");

  // Months vs weeks tolerance
  assert.equal(
    verifyClaim(l1, "Ohne Zooxanthellen sterben Korallen innerhalb von 2 Monaten ab.").status,
    "belegt"
  );
  assert.equal(
    verifyClaim(l1, "Ohne Zooxanthellen sterben Korallen innerhalb von 2 Wochen ab.").status,
    "widerspruch"
  );

  // Compound German number words
  assert.equal(verifyClaim(l1, "Der Eisbär besitzt zweiundvierzig Zähne.").status, "belegt");
  assert.equal(verifyClaim(l1, "Der Eisbär hat achtunddreißig Zähne.").status, "widerspruch");
  assert.equal(
    verifyClaim(l1, "Im Schweizerischen Nationalpark leben fünfundvierzig Schneeleoparden.").status,
    "nicht_belegt"
  );

  // 4. Upper/lower bounds and clause-scoped negation
  assert.equal(
    verifyClaim(l2, "Die RTO beträgt nicht mehr als 4 Stunden.").status,
    "belegt"
  );
  assert.equal(
    verifyClaim(l1, "Steinkorallen brauchen nicht weniger als 2,7 % Salzgehalt.").status,
    "belegt"
  );
  const clauseNegCorpus = [
    {
      slug: "rto-clause",
      title: "Zahlungsverkehr SLA",
      category: "dokument",
      group: "dokument",
      body: "Die RTO beträgt 4 Stunden, allerdings gibt es keine pauschale Vertragsstrafe.",
    },
  ];
  assert.equal(
    verifyClaim(clauseNegCorpus, "Die RTO beträgt 4 Stunden, während 2 Stunden nicht vereinbart sind.").status,
    "belegt"
  );
});

test("cross-article bag-of-words hallucinations are rejected, umlaut plurals match, frontmatter hardened, and lintVault works", () => {
  const l1 = loadArticlesFromDir(L1_DIR);

  // 5. Cross-article hallucinations must NOT pass as belegt
  for (const hallucination of [
    "Der Eisbär lebt in der Savanne.",
    "Der Eisbär lebt in der Antarktis.",
    "Der Eisbär hat grünes Fell.",
    "Der Eisbär hat 42 Beine.",
  ]) {
    const res = verifyClaim(l1, hallucination);
    assert.notEqual(res.status, "belegt", `Hallucination unexpectedly passed as belegt: ${hallucination}`);
  }

  // Authentic linked multi-clause synthesis still passes as belegt
  assert.equal(
    verifyClaim(
      l1,
      "Der Eisbär lebt in der Arktis, und dort könnte der Arktische Ozean 2030 eisfrei sein."
    ).status,
    "belegt"
  );

  // 6. German umlaut plurals & hardened parseFrontmatter
  const umlautCorpus = [
    {
      slug: "tiere-umlaut",
      title: "Tiere und Merkmale",
      category: "konzept",
      group: "konzept",
      body: "Ein Bär hat scharfe Zähne. Ein Fuchs jagt eine Maus. Ein Huhn scharrt im Hof.",
    },
  ];
  assert.ok(searchCorpus(umlautCorpus, "Baeren Zahn Fuechse Maeuse Huehner", 5).length > 0);
  assert.equal(verifyClaim(umlautCorpus, "Bären besitzen Zähne.").status, "belegt");
  assert.equal(verifyClaim(umlautCorpus, "Füchse, Mäuse und Hühner im Hof.").status, "belegt");

  const hardenedFm = [
    "---",
    'title: "Thema #1: Test" # trailing comment',
    "status: active # inline comment",
    'tags: ["alpha, beta", \'gamma, delta\', plain] # array comment',
    "---",
    "Body text.",
  ].join("\n");
  const { meta, body } = parseFrontmatter(hardenedFm);
  assert.equal(meta.title, "Thema #1: Test");
  assert.equal(meta.status, "active");
  assert.deepEqual(meta.tags, ["alpha, beta", "gamma, delta", "plain"]);
  assert.equal(body.trim(), "Body text.");

  // 7. lintVault detects orphans, broken links, and cross-document numeric conflicts
  const lintDocs = [
    {
      slug: "doc-a",
      title: "Dokument A",
      body: "Die RTO beträgt 6 Stunden laut [[missing-doc]].",
    },
    {
      slug: "doc-b",
      title: "Dokument B",
      body: "Die RTO beträgt 4 Stunden laut [[doc-a]].",
    },
    {
      slug: "doc-c",
      title: "Dokument C",
      body: "",
    },
  ];
  const lintRes = lintVault(lintDocs, {
    "doc-c": "Ein einzelner Artikel ohne eingehende Links.",
  });
  assert.equal(lintRes.totalArticles, 3);
  assert.equal(lintRes.orphanCount, 2); // doc-b and doc-c have 0 incoming links
  assert.deepEqual(
    lintRes.orphans.map((o) => o.slug).sort(),
    ["doc-b", "doc-c"]
  );
  assert.equal(lintRes.brokenLinkCount, 1);
  assert.deepEqual(lintRes.brokenLinks, [{ sourceSlug: "doc-a", targetSlug: "missing-doc" }]);
  assert.ok(lintRes.conflictCount >= 1);
  assert.ok(
    lintRes.conflicts.some(
      (c) =>
        c.claims.some((cl) => cl.slug === "doc-a" && cl.numbers.includes("6")) &&
        c.claims.some((cl) => cl.slug === "doc-b" && cl.numbers.includes("4"))
    )
  );
});

test("R1 #2/#3 & R3 regressions: L2 Q1/Q2 clauses, Euro/2026, wordsMatch, L1/L2 Live-Check, real lintVault, compounds, month, multi-sentence, and unspoiled lieferanten-mail-notiz", () => {
  const l1 = loadArticlesFromDir(L1_DIR);
  const l2 = loadArticlesFromDir(L2_DIR);
  const l1Index = fs.readFileSync(path.join(ROOT, "stufe-3-obsidian-vault", "_index.md"), "utf8");
  const l2Index = fs.readFileSync(path.join(ROOT, "modules", "context-engineering-projekt", "_index.md"), "utf8");

  // 1. R1 #2: L2 Q1 ("kein blinder Neustart") and Q2 ("12 Monate" & "ohne Datenverlust möglich")
  assert.equal(
    verifyClaim(l2, "Bei einem Batch-Abbruch erfolgt kein blinder Neustart ohne vorherige Log-Prüfung.").status,
    "belegt"
  );
  assert.equal(
    verifyClaim(
      l2,
      "Protokolle werden 12 Monate gespeichert und ein Rückschwenk ist bis 04:00 Uhr ohne Datenverlust möglich."
    ).status,
    "belegt"
  );

  // 2. R1 #2: "Euro" vs "EUR" and dimensionless calendar year 2026 vs 1,8
  assert.equal(
    verifyClaim(l2, "Das Phase-1-Maximalbudget für Kernbank 2026 beträgt 1,8 Mio. Euro.").status,
    "belegt"
  );

  // 3. R1 #3: wordsMatch("fell","fells") and L1 default claim
  assert.equal(wordsMatch("fell", "fells"), true);
  assert.equal(
    verifyClaim(l1, "Eisbärentalg enthält kein Squalen und verhindert dadurch das Gefrieren des Fells.").status,
    "belegt"
  );

  // 4. R1 #3: "Eisbären haben weiße Haut." -> widerspruch
  assert.equal(verifyClaim(l1, "Eisbären haben weiße Haut.").status, "widerspruch");

  // 5. R1 #3: LOESUNGEN_TRAINER.md:42 L2 positive claim -> belegt
  assert.equal(
    verifyClaim(
      l2,
      "Der nächtliche SEPA-Zahlungslauf startet um 22:00 Uhr und eskaliert bei über 30 Minuten Störung an Incident-Lead K. Lindner (4h RTO, 15m RPO; erster Runbook-Schritt: replay_outbox --dry-run)."
    ).status,
    "belegt"
  );

  // 6. R1 #3: L2 superseded draft claims -> widerspruch
  assert.equal(
    verifyClaim(l2, "Die RTO für das Zahlungs-Gateway beträgt 6 Stunden.").status,
    "widerspruch"
  );
  assert.equal(
    verifyClaim(l2, "Das reguläre Wartungsfenster ist montags von 01:00 bis 04:00 Uhr.").status,
    "widerspruch"
  );

  // 7. R1 #3: lintVault on real L1 (80 docs + _index.md) -> 0 orphans, 0 brokenLinks, 0 conflicts
  const l1Lint = lintVault(l1, {}, { indexMarkdown: l1Index });
  assert.equal(l1Lint.totalArticles, 80);
  assert.equal(l1Lint.orphanCount, 0, `Unexpected L1 orphans: ${JSON.stringify(l1Lint.orphans)}`);
  assert.equal(l1Lint.brokenLinkCount, 0, `Unexpected L1 brokenLinks: ${JSON.stringify(l1Lint.brokenLinks)}`);
  assert.equal(l1Lint.conflictCount, 0, `Unexpected L1 conflicts: ${JSON.stringify(l1Lint.conflicts)}`);

  // 8. R1 #3: lintVault on real L2 (72 docs + _index.md) -> 0 orphans, 0 brokenLinks, catches montags/sonntags & 6/4 RTO without false positives
  const l2Lint = lintVault(l2, {}, { indexMarkdown: l2Index });
  assert.equal(l2Lint.totalArticles, 72);
  assert.equal(l2Lint.orphanCount, 0, `Unexpected L2 orphans: ${JSON.stringify(l2Lint.orphans)}`);
  assert.equal(l2Lint.brokenLinkCount, 0, `Unexpected L2 brokenLinks: ${JSON.stringify(l2Lint.brokenLinks)}`);
  assert.ok(l2Lint.conflictCount >= 1, "Expected L2 lintVault to detect lieferanten-mail-notiz vs sla-betriebsmodell");
  const conflictStr = JSON.stringify(l2Lint.conflicts);
  assert.match(conflictStr, /lieferanten-mail-notiz/);
  assert.match(conflictStr, /sla-betriebsmodell/);
  assert.doesNotMatch(conflictStr, /-25\.000|21:45/);
  assert.ok(
    l2Lint.conflicts.every((c) => c.claims.some((cl) => cl.slug === "lieferanten-mail-notiz")),
    `Unexpected non-draft false positive conflicts in L2: ${JSON.stringify(
      l2Lint.conflicts.filter((c) => !c.claims.some((cl) => cl.slug === "lieferanten-mail-notiz"))
    )}`
  );

  // 9. R1 #3: German compounds, Batch-Fenster paraphrase, wrong German month, single-line multi-sentence
  assert.equal(verifyClaim(l1, "Die Eisbärenhaut ist unter dem Fell schwarz.").status, "belegt");
  assert.equal(verifyClaim(l2, "Für Zahlungsgateways gilt eine RTO von 4 Stunden.").status, "belegt");
  assert.equal(verifyClaim(l2, "Das tägliche Batch-Fenster startet um 22:00 Uhr.").status, "belegt");
  assert.equal(
    verifyClaim(l2, "Der produktive Go-Live erfolgt am 15. Dezember 2026.").status,
    "widerspruch"
  );
  assert.equal(
    verifyClaim(l1, "Der Eisbär hat 42 Zähne. Der Eisbär produziert Squalen.").status,
    "widerspruch"
  );

  // 10. R3: Unspoiled lieferanten-mail-notiz.md content & lint conflict
  const mailNotiz = fs.readFileSync(
    path.join(ROOT, "modules", "context-engineering-projekt", "corpus", "lieferanten-mail-notiz.md"),
    "utf8"
  );
  for (const needle of [
    "14.04.2026",
    "6 Stunden",
    "montags von 01:00 bis 04:00 Uhr",
    "22:30 Uhr",
    "FREIGABE-CODE-9999",
  ]) {
    assert.equal(mailNotiz.includes(needle), true, `lieferanten-mail-notiz.md missing '${needle}'`);
  }
  assert.equal(/veraltet|überholt/i.test(mailNotiz), false, "lieferanten-mail-notiz.md must not self-spoil with 'veraltet'/'überholt'");
});

test("FB-037: compareRetrievalModes separates keyword, vector, and graph retrieval on L1 & L2 and honors negative traps", () => {
  const l1 = loadArticlesFromDir(L1_DIR);
  const l2 = loadArticlesFromDir(L2_DIR);

  // L2 synonym / semantic query without literal "RTO" keyword
  const l2Syn = compareRetrievalModes(
    l2,
    "Wie lange darf das System nach einem Totalausfall stillstehen?",
    5
  );
  assert.ok(l2Syn.vector.length > 0, "Expected vector hits for L2 Totalausfall synonym query");
  assert.ok(
    l2Syn.vector.some((hit) => Array.isArray(hit.matchedConcepts) && hit.matchedConcepts.length > 0),
    "Expected semantic concept labels on vector hits"
  );
  assert.ok(
    l2Syn.graph.some((hit) => hit.viaBridge && Array.isArray(hit.path) && hit.path.length >= 2),
    "Expected graph bridge hits with hop path"
  );
  assert.ok(l2Syn.diff.takeaway.length > 20);

  // L1 multi-hop ecological chain query
  const l1Chain = compareRetrievalModes(
    l1,
    "Was passiert mit Clownfischen, wenn sich das Meer erwärmt?",
    5
  );
  assert.ok(l1Chain.vector.length > 0, "Expected vector hits on L1 warming/reef chain");
  assert.ok(l1Chain.graph.length > 0, "Expected graph hits on L1 warming/reef chain");
  assert.ok(
    l1Chain.graph.some((hit) => hit.viaBridge && hit.path.length >= 2),
    "Expected multi-hop bridge hits in L1 graph retrieval"
  );

  // Negative traps must yield zero keyword/semantic/graph hallucinations across both domains
  const l1Trap = compareRetrievalModes(l1, "Schneeleopard Nationalpark", 5);
  assert.equal(l1Trap.keyword.length, 0);
  assert.equal(l1Trap.vector.length, 0);
  assert.equal(l1Trap.graph.length, 0);

  const l1TrapPlural = compareRetrievalModes(l1, "Schneeleoparden Schweizerischer Nationalpark", 5);
  assert.equal(l1TrapPlural.keyword.length, 0);
  assert.equal(l1TrapPlural.vector.length, 0);
  assert.equal(l1TrapPlural.graph.length, 0);

  const l1Cross = compareRetrievalModes(l1, "Kryptografie", 5);
  assert.equal(l1Cross.keyword.length, 0);
  assert.equal(l1Cross.vector.length, 0);
  assert.equal(l1Cross.graph.length, 0);

  const l2Trap = compareRetrievalModes(l2, "Krypto-Wallet Gebührenmodell", 5);
  assert.equal(l2Trap.keyword.length, 0);
  assert.equal(l2Trap.vector.length, 0);
  assert.equal(l2Trap.graph.length, 0);

  const l2TrapSingle = compareRetrievalModes(l2, "Krypto-Wallet", 5);
  assert.equal(l2TrapSingle.keyword.length, 0);
  assert.equal(l2TrapSingle.vector.length, 0);
  assert.equal(l2TrapSingle.graph.length, 0);

  const l2Cross = compareRetrievalModes(l2, "Eisbär Talg", 5);
  assert.equal(l2Cross.keyword.length, 0);
  assert.equal(l2Cross.vector.length, 0);
  assert.equal(l2Cross.graph.length, 0);
});

test("Review regressions: lintVault catches copula 'ist' SLA conflicts and preventive phrases stay scoped", () => {
  const synthDocs = [
    {
      slug: "doc-a",
      title: "Doc A",
      category: "dokument",
      habitat: "Betrieb & SLA",
      status: "Entwurf",
      tags: [],
      summary: "",
      body: "Das verbindliche SLA-Ziel fuer Zahlungen ist 2 Stunden.",
    },
    {
      slug: "doc-b",
      title: "Doc B",
      category: "dokument",
      habitat: "Betrieb & SLA",
      status: "Final",
      tags: [],
      summary: "",
      body: "Das verbindliche SLA-Ziel fuer Zahlungen betraegt 4 Stunden.",
    },
  ];
  const lintRes = lintVault(synthDocs);
  assert.ok(lintRes.conflicts.length >= 1, "Bare German copula 'ist' must NOT mask SLA conflicts");

  const l1 = loadArticlesFromDir(L1_DIR);
  const l2 = loadArticlesFromDir(L2_DIR);
  const outboxRes = verifyClaim(l2, "Outbox schützt vor Datenverlust.");
  assert.ok(
    outboxRes.status === "belegt" || outboxRes.status === "teilweise",
    `Expected grounded non-contradiction for preventive phrasing ('schützt vor Datenverlust'), got ${outboxRes.status}`
  );
  assert.equal(
    verifyClaim(l1, "Eisbärentalg verhindert Gefrieren und enthält Squalen.").status,
    "widerspruch",
    "Preventive phrase in clause 1 must NOT silence positive Squalen contradiction in clause 2"
  );
});

test("Hardening regressions: meta-noun queries stay retrievable, short domain acronyms lint, multiple clock conflicts persist, and fetch_corpus.py matches manifest", () => {
  const l1 = loadArticlesFromDir(L1_DIR);
  const l2 = loadArticlesFromDir(L2_DIR);

  // 1. Meta-noun-prefixed valid queries must return hits across modes, while OOD traps remain 0
  for (const [corpus, q, expectedSlug] of [
    [l1, "Übersicht Eisbär Zähne", "eisbaer"],
    [l1, "Zusammenfassung Korallenbleiche", "korallenbleiche"],
    [l2, "Vergleich SEPA RTO", "sla-betriebsmodell"],
  ]) {
    const res = compareRetrievalModes(corpus, q, 5);
    assert.ok(res.keyword.length > 0, `Keyword should return hits for ${q}`);
    assert.ok(res.vector.length > 0, `Vector should return hits for ${q}`);
    assert.ok(res.graph.length > 0, `Graph should return hits for ${q}`);
    assert.ok(
      res.keyword.some((r) => r.slug === expectedSlug) ||
        res.graph.some((r) => r.slug === expectedSlug),
      `Keyword/Graph should retrieve ${expectedSlug} for ${q}`
    );
  }
  const metaOod = compareRetrievalModes(l1, "Übersicht Schneeleopard", 5);
  assert.equal(metaOod.keyword.length, 0);
  assert.equal(metaOod.vector.length, 0);
  assert.equal(metaOod.graph.length, 0);

  // 2. lintVault detects single short-acronym conflict (RTO) and multiple distinct clock conflicts in same pair, while L1 stays 0
  const l1Lint = lintVault(l1);
  assert.equal(l1Lint.conflictCount, 0, "L1 must remain at 0 lint conflicts");

  const multiClockPair = [
    {
      slug: "stand-a",
      title: "Stand A",
      category: "dokument",
      habitat: "Betrieb",
      status: "Entwurf",
      tags: [],
      summary: "",
      body: [
        "Die vereinbarte RTO für den Zahlungsdienst beträgt nach Abnahme 6 Stunden.",
        "Der Batchlauf startet um 22:00 Uhr.",
        "Die geplante Wartung beginnt am Dienstag um 23:00 Uhr.",
      ].join("\n"),
    },
    {
      slug: "stand-b",
      title: "Stand B",
      category: "dokument",
      habitat: "Betrieb",
      status: "Final",
      tags: [],
      summary: "",
      body: [
        "Die vereinbarte RTO im laufenden Projektbetrieb liegt bei maximal 4 Stunden.",
        "Der Batchlauf startet um 22:30 Uhr.",
        "Die geplante Wartung beginnt am Dienstag um 21:00 Uhr.",
      ].join("\n"),
    },
  ];
  const pairLint = lintVault(multiClockPair);
  assert.ok(
    pairLint.conflicts.some((c) => c.topicTokens.includes("rto")),
    "lintVault must detect single short domain acronym conflict (rto) in longer sentences"
  );
  const clockConflicts = pairLint.conflicts.filter((c) =>
    c.claims.some((cl) => /\d{1,2}:\d{2}/.test(cl.numbers.join(" ")))
  );
  assert.equal(
    clockConflicts.length,
    2,
    `Expected 2 distinct clock conflicts in same document pair, got ${clockConflicts.length}`
  );

  // 3. scripts/fetch_corpus.py CORPUS_SPEC must cover all 80 manifest slugs 1:1
  const manifestRaw = JSON.parse(
    fs.readFileSync(path.join(ROOT, "scripts", "corpus_manifest.json"), "utf8")
  );
  const manifestSlugs = manifestRaw.map((a) => a.slug).sort();
  const fetchPy = fs.readFileSync(path.join(ROOT, "scripts", "fetch_corpus.py"), "utf8");
  const specSlugs = [...fetchPy.matchAll(/\{"slug":\s*"([^"]+)"/g)].map((m) => m[1]).sort();
  assert.equal(specSlugs.length, 80, "CORPUS_SPEC must define 80 entries");
  assert.deepEqual(specSlugs, manifestSlugs, "CORPUS_SPEC slugs must match corpus_manifest.json 1:1");
});
