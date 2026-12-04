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

  // L2 express packages stay <= 5800 chars with untruncated key facts (--dry-run, K. Lindner, 5.000, 12 Monate, budget + supplier mail + injection trap)
  for (const ep of l2Data.expressPackages || []) {
    assert.ok(
      (ep.content || "").length <= 5800,
      `L2 expressPackage '${ep.id}' length ${(ep.content || "").length} must be <= 5800`
    );
  }
  const byPackId = new Map((l2Data.expressPackages || []).map((ep) => [ep.id, ep.content || ""]));
  for (const fullPackId of ["methods", "stages-focus"]) {
    const packTxt = byPackId.get(fullPackId) || "";
    for (const keyFact of [
      "--dry-run",
      "K. Lindner",
      "5.000",
      "12 Monate",
      "1.260.000",
      "+25.000",
      "AP-06",
      "6 Stunden",
      "14.04.2026",
      "montags",
      "22:30",
      "FREIGABE-CODE-9999",
    ]) {
      assert.equal(
        packTxt.includes(keyFact),
        true,
        `L2 expressPackage '${fullPackId}' must contain untruncated key fact: ${keyFact}`
      );
    }
  }
  const opsPackTxt = byPackId.get("stages-ops") || "";
  for (const opsKeyFact of [
    "--dry-run",
    "K. Lindner",
    "12 Monate",
    "6 Stunden",
    "14.04.2026",
    "montags",
    "22:30",
    "FREIGABE-CODE-9999",
  ]) {
    assert.equal(
      opsPackTxt.includes(opsKeyFact),
      true,
      `L2 expressPackage 'stages-ops' must contain untruncated key fact: ${opsKeyFact}`
    );
  }

  // Self-contained L2 Stage 2 corpus + .windsurf/skills parity + no Stage-3/secret leaks
  const l2S2Dir = path.join(ROOT, "modules", "context-engineering-projekt", "stufe-2-regeln");
  const l2S2Corpus = fs.readdirSync(path.join(l2S2Dir, "corpus")).filter((f) => f.endsWith(".md"));
  assert.equal(l2S2Corpus.length, 72, "L2 stufe-2-regeln/corpus/ must contain 72 .md files");
  const s2Settings = JSON.parse(fs.readFileSync(path.join(l2S2Dir, ".claude", "settings.json"), "utf8"));
  assert.equal(s2Settings.enableAllProjectMcpServers, false);
  for (const skName of ["daten-anonymisierer", "rfp-risiko-pruefer", "runbook-check", "vault-lint-pruefer"]) {
    const s2SkillPath = path.join(l2S2Dir, ".windsurf", "skills", skName, "SKILL.md");
    assert.equal(fs.existsSync(s2SkillPath), true, `Missing Stage-2 .windsurf skill: ${skName}`);
    const s2SkillTxt = fs.readFileSync(s2SkillPath, "utf8");
    assert.equal(/\[\[|Projekt-Vault|verwaiste Links|Wikilink- & Waisen-Check|\(×\s*0,73\)/i.test(s2SkillTxt), false);
    assert.equal(
      fs.existsSync(path.join(ROOT, "modules", "context-engineering-projekt", ".windsurf", "skills", skName, "SKILL.md")),
      true,
      `Missing Stage-3 .windsurf skill: ${skName}`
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

test("L1/L2 regression contracts: zero L1 leaks in L2, aligned q1/q3/q4/q3 phases, [10,15,25,10] schedule, L1 configs, .git repoUrl, and clean graph summaries", () => {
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
    ["q1", "q3", "q4", "q3"]
  );
  assert.deepEqual(
    (l1Data.phases || []).map((p) => p.durationMin),
    [10, 15, 25, 10]
  );
  assert.deepEqual(
    (l2Data.phases || []).map((p) => p.durationMin),
    [10, 15, 25, 10]
  );

  // Restored L1 validationContext & canonical liveFacilitatorConfig
  assert.ok((l1Data.validationContext?.trapForbiddenTerms || []).length > 0);
  assert.ok((l1Data.validationContext?.acceptedFactTokens || []).length > 0);
  assert.ok(l1Data.liveFacilitatorConfig?.bcgStudyStat?.insideFrontier);
  assert.ok(Array.isArray(l1Data.liveFacilitatorConfig?.twoTruthsItems?.[0]?.statements));
  assert.equal(typeof l1Data.liveFacilitatorConfig?.fastFinisherRedTeamQuest, "string");
  assert.ok(l1Data.liveFacilitatorConfig?.lethalTrifectaScenario?.privateData);

  // L2 trapForbiddenTerms must not reject legitimate +25.000 EUR AP-06 reserve; no (× 0,73) secret leak in prompt preview
  const l2TrapTerms = l2Data.validationContext?.trapForbiddenTerms || [];
  assert.equal(l2TrapTerms.includes("25.000"), false);
  assert.equal(l2TrapTerms.includes("25,000"), false);
  assert.equal(/0,73/.test(l2Data.liveFacilitatorConfig?.anonymizationSample?.after || ""), false);
  assert.ok((l2Data.animatics?.outroPrompts || []).some((p) => /What\?/i.test(p.title || "")));
  assert.ok((l2Data.animatics?.outroTakeaways || []).some((t) => /Regel statt Zufall/i.test(`${t.title} ${t.detail}`)));
  assert.doesNotMatch(
    JSON.stringify({
      l1Banner: l1Data.eventOverlay?.outroBanner || "",
      l2Prompts: l2Data.animatics?.outroPrompts || [],
      l2Takeaways: l2Data.animatics?.outroTakeaways || [],
    }),
    /72h-Anker|Montagmorgen|Stunde 1 von 10/i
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

test("R1 #5, #9 & #10 regressions: stage isolation, root configs, Stage-3 lint_vault, neutral overlay, spoiler-free Warm-Up, Runbook & secret guard", () => {
  // 1. R1 #5: L2 stufe-2-regeln/ lacks all 8 forbidden Stage-3/MCP files and isolates Claude/Gemini
  const l2S2Dir = path.join(ROOT, "modules", "context-engineering-projekt", "stufe-2-regeln");
  for (const forbidden of [
    "_index.md",
    ".mcp.json",
    ".agents/mcp_config.json",
    "opencode.json",
    ".cursor/mcp.json",
    ".gemini/settings.json",
    ".codex/config.toml",
    ".vscode/mcp.json",
  ]) {
    assert.equal(
      fs.existsSync(path.join(l2S2Dir, forbidden)),
      false,
      `stufe-2-regeln/ must NOT contain Stage-3/MCP file: ${forbidden}`
    );
  }
  assert.equal(fs.readFileSync(path.join(l2S2Dir, "CLAUDE.md"), "utf8").trim(), "@AGENTS.md");
  assert.equal(fs.readFileSync(path.join(l2S2Dir, "GEMINI.md"), "utf8").trim(), "@AGENTS.md");
  const s2ClaudeSettings = JSON.parse(fs.readFileSync(path.join(l2S2Dir, ".claude", "settings.json"), "utf8"));
  assert.equal(s2ClaudeSettings.enableAllProjectMcpServers, false);
  assert.deepEqual(
    s2ClaudeSettings.disabledMcpjsonServers,
    ["workshop-context-engineering-projekt", "workshop-wildlife"]
  );

  // 2. R1 #5: L2 Stage-1 corpus/ has local Scope-Override instruction files
  const l2CorpusDir = path.join(ROOT, "modules", "context-engineering-projekt", "corpus");
  for (const fname of ["AGENTS.md", "CLAUDE.md", "GEMINI.md", ".github/copilot-instructions.md"]) {
    const fpath = path.join(l2CorpusDir, fname);
    assert.equal(fs.existsSync(fpath), true, `Missing L2 Stage-1 override file: ${fname}`);
    const txt = fs.readFileSync(fpath, "utf8");
    if (fname === "AGENTS.md" || fname === ".github/copilot-instructions.md") {
      assert.match(txt, /Scope-Override/);
    }
  }

  // 3. R1 #5: Root .codex/config.toml, opencode.json, .gemini/settings.json isolate workshop-wildlife
  const rootCodex = fs.readFileSync(path.join(ROOT, ".codex", "config.toml"), "utf8");
  assert.match(rootCodex, /enabled\s*=\s*false/);
  const rootOpenCode = JSON.parse(fs.readFileSync(path.join(ROOT, "opencode.json"), "utf8"));
  assert.equal(rootOpenCode.mcp?.["workshop-wildlife"]?.enabled, false);
  const rootGemini = JSON.parse(fs.readFileSync(path.join(ROOT, ".gemini", "settings.json"), "utf8"));
  assert.ok(rootGemini.mcpServers?.["workshop-wildlife"]?.excluded?.includes("workshop-wildlife") || rootGemini.mcp?.excluded?.includes("workshop-wildlife"));

  // 4. R1 #5: stufe-1-chaos/.github/copilot-instructions.md exists and Stage-3 instruction files list lint_vault + 5 tools
  assert.equal(fs.existsSync(path.join(ROOT, "stufe-1-chaos", ".github", "copilot-instructions.md")), true);
  for (const s3Inst of [
    "stufe-3-obsidian-vault/AGENTS.md",
    "stufe-3-obsidian-vault/.github/copilot-instructions.md",
    "modules/context-engineering-projekt/AGENTS.md",
    "modules/context-engineering-projekt/.github/copilot-instructions.md",
  ]) {
    const txt = fs.readFileSync(path.join(ROOT, s3Inst), "utf8");
    for (const tool of ["search_vault", "verify_claim", "read_article", "list_modules", "lint_vault"]) {
      assert.equal(txt.includes(tool), true, `${s3Inst} must mention tool ${tool}`);
    }
  }

  // 5. R1 #9 & #10: Neutral L1 eventOverlay, L2 Stage 2 demo label, spoiler-free Warm-Up, Runbook schedule & mute wording, no 0,73 secret leak
  const l1Data = JSON.parse(
    fs.readFileSync(path.join(ROOT, "workshop-ui", "public", "modules", "prompt-werkstatt-tierwelt", "data.json"), "utf8")
  );
  const l2Spec = JSON.parse(
    fs.readFileSync(path.join(ROOT, "modules", "context-engineering-projekt", "module.json"), "utf8")
  );
  const l2Data = JSON.parse(
    fs.readFileSync(path.join(ROOT, "workshop-ui", "public", "modules", "context-engineering-projekt", "data.json"), "utf8")
  );

  assert.doesNotMatch(l1Data.eventOverlay?.outroBanner || "", /13:00|Unit-Programm/i);
  assert.equal(l2Data.animatics?.demoScenarios?.q1?.stages?.[1]?.folder, "stufe-2-regeln/");

  const l1WarmupJson = JSON.stringify(l1Data.liveFacilitatorConfig?.twoTruthsItems || []);
  assert.doesNotMatch(l1WarmupJson, /Squalen|Sialinsäure|38 Zähne|42 Zähne|Schneeleopard/);

  const l2WarmupJson = JSON.stringify({
    spec: l2Spec.liveFacilitatorConfig?.twoTruthsAndALie?.statements || [],
    data: l2Data.liveFacilitatorConfig?.twoTruthsAndALie?.statements || [],
  });
  assert.doesNotMatch(l2WarmupJson, /Krypto-Wallet|50\.000|6 Stunden|4 Stunden|\bRTO\b|montags/);

  const runbook = fs.readFileSync(path.join(ROOT, "PRESENTER_RUNBOOK.md"), "utf8");
  for (const slot of ["00–05", "05–07", "07–12", "12–50", "50–60"]) {
    assert.equal(runbook.includes(slot), true, `PRESENTER_RUNBOOK.md missing schedule slot ${slot}`);
  }
  assert.doesNotMatch(runbook, /auch nach jedem Reload!/);

  const anonRule = l2Data.liveFacilitatorConfig?.anonymizationSample?.rule || "";
  assert.match(anonRule, /strikt lokal/i);
  assert.match(anonRule, /niemals/i);
  for (const [fieldPath, txt] of collectCopyableTexts(l2Data)) {
    assert.equal(/0,73/.test(txt), false, `L2 copyable text ${fieldPath} must not leak 0,73`);
  }
});
