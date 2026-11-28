import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { validateRulebook } from "../../shared/output-validator.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const EXPECTED_PRESETS = [30, 45, 60, 90];
const REQUIRED_MCP_CONFIG_KEYS = [
  "claudeCode",
  "claudeDesktop",
  "openCode",
  "geminiCli",
  "antigravity",
  "codex",
  "vscode",
  "cursor",
  "windsurf",
  "setupCommand",
  "applyUserCommand",
];

function collectCopyableTexts(data) {
  const texts = [];
  for (const m of data.promptMethods || []) {
    if (m.prompt) texts.push(["promptMethods", m.prompt]);
  }
  for (const pp of data.praxisPaths || []) {
    for (const [mode, val] of Object.entries(pp.promptsByMode || {})) {
      if (val?.prompt) texts.push([`praxisPaths.${pp.id}.${mode}.prompt`, val.prompt]);
      if (val?.label) texts.push([`praxisPaths.${pp.id}.${mode}.label`, val.label]);
    }
  }
  for (const tb of data.transferBridge || []) {
    if (tb.starterPrompt) texts.push([`transferBridge.${tb.role}.starterPrompt`, tb.starterPrompt]);
  }
  for (const tq of data.testQuestions || []) {
    if (tq.webChatPrompt) texts.push([`testQuestions.${tq.id}.webChatPrompt`, tq.webChatPrompt]);
  }
  for (const ep of data.expressPackages || []) {
    if (ep.content) texts.push([`expressPackages.${ep.id}.content`, ep.content]);
  }
  if (data.chatRulesTemplate) {
    texts.push(["chatRulesTemplate", data.chatRulesTemplate]);
  }
  return texts;
}

test("build_modules --check and validate_modules pass cleanly", () => {
  const buildCheck = execFileSync(process.execPath, ["scripts/build_modules.mjs", "--check"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  assert.match(buildCheck, /MODULES_UP_TO_DATE/);

  const valOut = execFileSync(process.execPath, ["scripts/validate_modules.mjs"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  assert.match(valOut, /ALL MODULES VALIDATED CLEANLY/);
});

test("live modules, built data.json, catalog.json, and stage/module instructions satisfy T1/T2/T6/T10 & rulebook contracts", () => {
  const catalog = JSON.parse(
    fs.readFileSync(path.join(ROOT, "workshop-ui", "public", "modules", "catalog.json"), "utf8")
  );

  for (const slug of ["prompt-werkstatt-tierwelt", "context-engineering-projekt"]) {
    const spec = JSON.parse(
      fs.readFileSync(path.join(ROOT, "modules", slug, "module.json"), "utf8")
    );
    const data = JSON.parse(
      fs.readFileSync(path.join(ROOT, "workshop-ui", "public", "modules", slug, "data.json"), "utf8")
    );
    const catEntry = (catalog.modules || []).find((m) => m.id === slug);

    assert.equal(catEntry?.checklistTotal, 6, `catalog ${slug} checklistTotal must be 6`);
    assert.deepEqual(spec.durationPresets, EXPECTED_PRESETS, `${slug}/module.json durationPresets`);
    assert.deepEqual(data.durationPresets, EXPECTED_PRESETS, `${slug}/data.json durationPresets`);
    assert.deepEqual(catEntry?.durationPresets, EXPECTED_PRESETS, `catalog ${slug} durationPresets`);

    // All 11 mcpConfigs keys present in built data.json
    for (const key of REQUIRED_MCP_CONFIG_KEYS) {
      assert.ok(
        typeof data.mcpConfigs?.[key] === "string" && data.mcpConfigs[key].trim().length > 0,
        `${slug}/data.json missing mcpConfigs.${key}`
      );
    }

    // Zero #file: in copyable prompt/label fields (excluding toolModes/modeCues/modeNotes)
    for (const [fieldPath, txt] of collectCopyableTexts(data)) {
      assert.equal(
        /#file:/i.test(txt),
        false,
        `${slug}/data.json ${fieldPath} must not contain #file:`
      );
    }
  }

  // L2 stages[1] -> stufe-2-regeln, stages[2] -> module root
  const l2Spec = JSON.parse(
    fs.readFileSync(path.join(ROOT, "modules", "context-engineering-projekt", "module.json"), "utf8")
  );
  const l2Data = JSON.parse(
    fs.readFileSync(
      path.join(ROOT, "workshop-ui", "public", "modules", "context-engineering-projekt", "data.json"),
      "utf8"
    )
  );
  assert.equal(l2Spec.stages?.[1]?.folder, "modules/context-engineering-projekt/stufe-2-regeln");
  assert.equal(l2Data.stages?.[1]?.folder, "modules/context-engineering-projekt/stufe-2-regeln");
  assert.equal(l2Spec.stages?.[2]?.folder, "modules/context-engineering-projekt");
  assert.equal(l2Data.stages?.[2]?.folder, "modules/context-engineering-projekt");

  // Scope-Override headers on stage 2, stage 3, and L2 AGENTS.md & .github/copilot-instructions.md
  for (const relPath of [
    "stufe-2-skills-guardrails/AGENTS.md",
    "stufe-2-skills-guardrails/.github/copilot-instructions.md",
    "stufe-3-obsidian-vault/AGENTS.md",
    "stufe-3-obsidian-vault/.github/copilot-instructions.md",
    "modules/context-engineering-projekt/stufe-2-regeln/AGENTS.md",
    "modules/context-engineering-projekt/stufe-2-regeln/.github/copilot-instructions.md",
    "modules/context-engineering-projekt/AGENTS.md",
    "modules/context-engineering-projekt/.github/copilot-instructions.md",
  ]) {
    const content = fs.readFileSync(path.join(ROOT, relPath), "utf8");
    assert.match(content, /Scope-Override/, `${relPath} missing Scope-Override header`);
  }

  // All stage & module AGENTS.md pass validateRulebook() 4/4
  const sampleTrap = "Welche Vertragsstrafe gilt laut aktuellem Dokument für Krypto-Wallet?";
  for (const agentsRel of [
    "stufe-2-skills-guardrails/AGENTS.md",
    "stufe-3-obsidian-vault/AGENTS.md",
    "modules/context-engineering-projekt/stufe-2-regeln/AGENTS.md",
    "modules/context-engineering-projekt/AGENTS.md",
  ]) {
    const txt = fs.readFileSync(path.join(ROOT, agentsRel), "utf8");
    const rb = validateRulebook(txt, sampleTrap);
    assert.equal(
      rb.passed && rb.score === 4,
      true,
      `${agentsRel} must pass validateRulebook() 4/4 (got ${rb.score}/4)`
    );
  }

  // L2 express packages contain full untruncated key facts (--dry-run, K. Lindner, 5.000, 12 Monate)
  const l2ExpressAll = (l2Data.expressPackages || []).map((ep) => ep.content || "").join("\n");
  for (const keyFact of ["--dry-run", "K. Lindner", "5.000", "12 Monate"]) {
    assert.equal(
      l2ExpressAll.includes(keyFact),
      true,
      `L2 expressPackages must contain untruncated key fact: ${keyFact}`
    );
  }
});

test("new_topic.mjs scaffolds a module that passes build_modules.mjs + validate_modules.mjs in an isolated temp workspace", () => {
  const tmpSandbox = fs.mkdtempSync(path.join(os.tmpdir(), "ccf-new-topic-e2e-"));
  try {
    // Mirror minimal build+validate harness in isolated temp root
    fs.mkdirSync(path.join(tmpSandbox, "scripts"), { recursive: true });
    fs.mkdirSync(path.join(tmpSandbox, "modules"), { recursive: true });
    fs.mkdirSync(path.join(tmpSandbox, "workshop-ui", "public", "modules"), { recursive: true });

    for (const scriptName of ["build_modules.mjs", "validate_modules.mjs", "new_topic.mjs"]) {
      fs.copyFileSync(
        path.join(ROOT, "scripts", scriptName),
        path.join(tmpSandbox, "scripts", scriptName)
      );
    }
    fs.cpSync(
      path.join(ROOT, "scripts", "legacy-export"),
      path.join(tmpSandbox, "scripts", "legacy-export"),
      { recursive: true }
    );
    fs.cpSync(path.join(ROOT, "shared"), path.join(tmpSandbox, "shared"), { recursive: true });
    fs.cpSync(
      path.join(ROOT, "modules", "prompt-werkstatt-tierwelt"),
      path.join(tmpSandbox, "modules", "prompt-werkstatt-tierwelt"),
      { recursive: true }
    );

    execFileSync(
      process.execPath,
      [
        "scripts/new_topic.mjs",
        "--slug",
        "smoke-thema",
        "--title",
        "Smoke-Test Thema",
        "--level",
        "L2",
      ],
      { cwd: tmpSandbox, encoding: "utf8" }
    );

    const modJsonPath = path.join(tmpSandbox, "modules", "smoke-thema", "module.json");
    assert.equal(fs.existsSync(modJsonPath), true);
    const modJsonRaw = fs.readFileSync(modJsonPath, "utf8");
    assert.equal(/#file:/i.test(modJsonRaw), false, "new_topic.mjs scaffold must not contain #file:");
    const modJson = JSON.parse(modJsonRaw);
    assert.equal(modJson.id, "smoke-thema");
    assert.deepEqual(modJson.durationPresets, EXPECTED_PRESETS);
    assert.equal(modJson.stages?.[2]?.folder, "modules/smoke-thema");
    assert.equal(
      fs.existsSync(path.join(tmpSandbox, "modules", "smoke-thema", "corpus", "einstieg-ueberblick.md")),
      true
    );

    // Build and validate the scaffolded module inside the isolated temp root
    const buildOut = execFileSync(process.execPath, ["scripts/build_modules.mjs"], {
      cwd: tmpSandbox,
      encoding: "utf8",
    });
    assert.match(buildOut, /smoke-thema \(3 docs\)/);

    const valOut = execFileSync(process.execPath, ["scripts/validate_modules.mjs"], {
      cwd: tmpSandbox,
      encoding: "utf8",
    });
    assert.match(valOut, /ALL MODULES VALIDATED CLEANLY/);
    assert.match(valOut, /smoke-thema \[L2\]: 3 articles, 0 broken wikilinks/);

    const builtData = JSON.parse(
      fs.readFileSync(
        path.join(tmpSandbox, "workshop-ui", "public", "modules", "smoke-thema", "data.json"),
        "utf8"
      )
    );
    assert.equal(builtData.vaultArticles?.length, 3);
    assert.equal(
      fs.existsSync(path.join(tmpSandbox, "modules", "smoke-thema", "_index.md")),
      true
    );
    assert.equal(
      fs.existsSync(path.join(tmpSandbox, "modules", "smoke-thema", "stufe-2-regeln", "AGENTS.md")),
      true
    );
  } finally {
    fs.rmSync(tmpSandbox, { recursive: true, force: true });
  }
});

test("L1/L2 regression contracts: zero L1 leaks in L2, sequential q1..q4 phases, .git repoUrl, and clean graph summaries", () => {
  const l1Data = JSON.parse(
    fs.readFileSync(path.join(ROOT, "workshop-ui", "public", "modules", "prompt-werkstatt-tierwelt", "data.json"), "utf8")
  );
  const l2Data = JSON.parse(
    fs.readFileSync(path.join(ROOT, "workshop-ui", "public", "modules", "context-engineering-projekt", "data.json"), "utf8")
  );

  // Phase-aligned Stage questions (Phase 1->q1, Phase 2->q3 Fangfrage, Phase 3->q4 Mutation, Phase 4->q3 Debrief)
  assert.deepEqual(
    (l1Data.phases || []).map((p) => p.activeQuestionId),
    ["q1", "q3", "q4", "q3"]
  );
  assert.deepEqual(
    (l2Data.phases || []).map((p) => p.activeQuestionId),
    ["q1", "q2", "q3", "q4"]
  );

  // M1-BEAMER-09: repoUrl ends with .git
  assert.match(l2Data.meta?.repoUrl || "", /\.git$/);

  // M4-04: Zero raw ** in L2 vaultArticle summaries
  for (const art of l2Data.vaultArticles || []) {
    assert.equal(/\*\*/.test(art.summary || ""), false, `L2 summary for ${art.slug} contains raw '**'`);
  }

  // M4-01/02/03: Zero L1 leakage terms in serialized L2 data.json
  const l2Raw = JSON.stringify(l2Data).toLowerCase();
  for (const term of [
    "steinkorallen",
    "korallenbleiche",
    "schneeleopard",
    "eisbär",
    "38 zähne",
    "stufe-1-chaos",
    "stufe-2-skills-guardrails",
    "stufe-3-obsidian-vault",
    "68 artikel",
    "68 dateien",
    "search_wildlife_vault",
    "verify_claim_against_corpus",
    "read_vault_article",
    "quellen-recherche",
    "fakten-pruefer",
  ]) {
    assert.equal(l2Raw.includes(term), false, `L2 data.json must not leak L1 term: ${term}`);
  }
});
