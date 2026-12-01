import fs from "node:fs";
import { test, expect, type Locator, type Page } from "@playwright/test";

let clipSentinelSeq = 0;

async function copyAndReadNormalized(page: Page, button: Locator): Promise<string> {
  const sentinel = `__CCF_CLIP_SENTINEL_${++clipSentinelSeq}_${Date.now()}__`;
  await page.evaluate(async (s) => {
    await navigator.clipboard.writeText(s);
  }, sentinel);
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect
    .poll(
      async () => {
        const val = await page.evaluate(async () => await navigator.clipboard.readText());
        return val;
      },
      { timeout: 5000 }
    )
    .not.toBe(sentinel);
  const raw = await page.evaluate(async () => await navigator.clipboard.readText());
  return raw.replace(/\r\n/g, "\n");
}

async function dismissOnboardingTourIfOpen(page: Page) {
  const closeTour = page.getByRole("button", { name: "Tour schließen" });
  try {
    await closeTour.waitFor({ state: "visible", timeout: 2500 });
    await closeTour.click();
  } catch {
    // Already dismissed or not triggered yet
  }
}

test.describe("Participant Flow: Goal x Tool Matrix, Hub, Navigation History, Debug, Validator & Export", () => {
  test("Guided Start displays 4 Goals x 4 Tools, Hub switches L1 <-> L2 cleanly without content leaks", async ({
    page,
  }) => {
    await page.goto("/#/", { waitUntil: "networkidle" });
    await dismissOnboardingTourIfOpen(page);

    const matrix = page.getByTestId("goal-tool-matrix");
    await expect(matrix).toBeVisible();

    for (const goalId of ["prompting", "app-building", "presentations", "everyday-ai"]) {
      await expect(page.getByTestId(`goal-card-${goalId}`)).toBeVisible();
    }
    for (const toolId of ["web", "desktop", "ide", "agent"]) {
      await expect(page.getByTestId(`tool-card-${toolId}`)).toBeVisible();
    }

    // Honest Kurztext-Hilfe label
    await expect(page.getByText(/Kurztext-Hilfe/i).first()).toBeVisible();

    // Hub link & L2 module switch without L1 leakage
    await page.getByRole("link", { name: /Alle Workshop-Module \(Hub\)/i }).click();
    await expect(page).toHaveURL(/#\/hub$/);
    await expect(page.getByText(/Kernbank 2026/i).first()).toBeVisible();

    await page.locator('a[href="#/m/context-engineering-projekt"]').first().click();
    await expect(page).toHaveURL(/#\/m\/context-engineering-projekt/);
    await expect(page.getByText(/Kernbank/i).first()).toBeVisible();
    // L1 wildlife mascot / polar bear should not leak into L2 hero / main goal matrix
    await expect(page.getByTestId("goal-tool-matrix")).not.toContainText("Eisbär");

    // Return to L1 default cleanly via Hub
    await page.getByRole("link", { name: /Alle Workshop-Module \(Hub\)/i }).click();
    await expect(page).toHaveURL(/#\/hub$/);
    await page.locator('a[href="#/"]').first().click();
    await expect(page).toHaveURL(/#\/$/);
  });

  test("Full participant journey through steps 01-04, history Back/Forward, Debug persistence, OutputValidator Demo vs Real, Rubric, BYOU, Monday Audit, and Export", async ({
    page,
  }) => {
    await page.goto("/#/", { waitUntil: "networkidle" });
    await dismissOnboardingTourIfOpen(page);

    // Select Goal ("app-building") and Tool ("ide")
    await page.getByTestId("goal-card-app-building").click();
    await page.getByTestId("tool-card-ide").click();
    await expect(page.getByTestId("tool-card-ide")).toHaveAttribute("aria-pressed", "true");

    // Navigate 01 -> 02 via CTA (preserves ?goal=<goalId> in hash)
    await page.getByTestId("btn-start-next").click();
    await expect(page).toHaveURL(/#\/methods(?:\?|$)/);

    // Browser Back & Forward work with pushState/hash history
    await page.goBack();
    await expect(page.getByTestId("goal-tool-matrix")).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/#\/methods(?:\?|$)/);

    // Move to Step 03 (Stages & Guardrails) & solve Debug Challenge
    await page.getByRole("button", { name: /^03\s*·/ }).first().click();
    await expect(page).toHaveURL(/#\/stages(?:\?|$)/);

    // Complete GuardrailDebugChallenge by clicking the 2 grounding/cite options then verifying
    await page.getByRole("button", { name: /kein Vorwissen ergänzen/i }).click();
    await page.getByRole("button", { name: /Belege jede Aussage mit \(datei\.md\)/i }).click();
    await page.getByRole("button", { name: /Auswahl prüfen/i }).click();
    await expect(page.getByText(/Geprüfte & vollständige Projekt-Regel/i)).toBeVisible();

    // Reload preserves completion in localStorage
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByText(/Geprüfte & vollständige Projekt-Regel/i)).toBeVisible();

    // Navigate to Step 04 (Ziel-Labor & Ergebnis-Check)
    await page.getByRole("button", { name: /^04\s*·/ }).first().click();
    await expect(page).toHaveURL(/#\/paths(?:\?|$)/);
    await expect(page.getByTestId("goal-lab-steps")).toBeVisible();

    const nachweiseBtn = page.getByRole("button", { name: /Nachweise/i });
    await expect(nachweiseBtn).toContainText("2/6");

    // OutputValidatorWidget: Fake-Antwort & Demo sample buttons show Demo preview WITHOUT falsely unlocking Gate 4!
    await page.getByTestId("validator-sample-fake").click();
    const resBox = page.getByTestId("validator-result");
    await expect(resBox).toBeVisible();
    await expect(resBox).toContainText(/Echter Widerspruch zur Wissensbasis erkannt/i);
    await expect(resBox).toContainText(/arktischer-klimabericht-2026/i);
    await expect(resBox).toContainText(/Demo-Vorschau/i);
    await expect(page.getByTestId("validator-copy-fix-prompt")).toBeVisible();
    await expect(nachweiseBtn).toContainText("2/6");

    await page.getByTestId("validator-sample-fail").click();
    await expect(resBox).toContainText(/nachschärfen/i);
    await expect(resBox).toContainText(/Demo-Vorschau/i);
    await expect(nachweiseBtn).toContainText("2/6");

    await page.getByTestId("validator-sample-pass").click();
    await expect(resBox).toContainText(/Bestanden/i);
    await expect(resBox).toContainText(/Demo-Vorschau/i);
    await expect(nachweiseBtn).toContainText("2/6");

    // Pasting real valid output and running validator-run-btn unlocks Gate 4 + Gate 5 (FB-013 unified check)!
    await page.getByTestId("validator-textarea").fill(
      [
        "# Mini-Spec: Fakten-Prüfer",
        "## Problem & Ziel",
        "Prüfe Aussagen strikt gegen (eisbaer.md) und (korallenbleiche.md).",
        "## Akzeptanzkriterien & Testfälle",
        "1. Normalfall: liefert 42 Zähne mit (eisbaer.md).",
        "2. Leerzustand: klare Fehlermeldung bei leerer Eingabe.",
        "3. Fangfrage: Schneeleopard liefert [Nicht in Quelle].",
        "```js",
        "const fallback = '[Nicht in Quelle]';",
        "```",
      ].join("\n")
    );
    await page.getByTestId("validator-run-btn").click();
    await expect(resBox).toContainText(/Bestanden/i);
    await expect(resBox).not.toContainText(/Demo-Vorschau/i);
    await expect(nachweiseBtn).toContainText("4/6");

    // Optional 30-Sec Human Check (2 real judgment questions)
    const humanCheck = page.getByTestId("human-check-card");
    await expect(humanCheck).toBeVisible();
    const humanBoxes = humanCheck.locator("label");
    await expect(humanBoxes).toHaveCount(2);
    await humanBoxes.nth(0).click();
    await humanBoxes.nth(1).click();
    await expect(humanCheck).toContainText("2/2 geprüft");

    // Switch to Step 04 Chapter 4.3 "Hausregel & Spickzettel": BYOU + Monday 2x2 + 72h commitment
    await page.getByTestId("step4-tab-rulebook").click();
    await expect(page.getByTestId("byou-rule-builder")).toBeVisible();
    await expect(page.getByTestId("monday-workflow-audit")).toBeVisible();

    // Anti-rubberstamp: confirm button stays disabled until customized
    await expect(page.getByTestId("byou-confirm-btn")).toBeDisabled();
    await page.getByTestId("byou-custom-rule").fill("Zahlen immer exakt mit Einheit und Quelle angeben.");
    await expect(page.getByTestId("byou-confirm-btn")).toBeEnabled();
    await page.getByTestId("byou-confirm-btn").click();
    await expect(nachweiseBtn).toContainText("5/6");

    // Customize Monday 2x2 + 72h commitment
    const mondayCard = page.getByTestId("monday-workflow-audit");
    await mondayCard.getByRole("button", { name: /Sparring/i }).click();
    await mondayCard.getByLabel(/1\. Trigger/i).fill("Montag 08:30 vor Team-Sync");
    await mondayCard.getByLabel(/2\. Mikro-Gewohnheit/i).fill("CO-STAR + frischer Prüfer-Chat");
    await mondayCard.getByLabel(/3\. Leitplanke/i).fill("[Nicht in Quelle] + 1 Fangfrage");

    // FB-014: Dead-end JSON export removed; Spickzettel (.md) + Copy Alles active
    await expect(page.getByTestId("workshop-summary-export")).toBeVisible();
    await expect(page.getByTestId("export-takeaway-json")).toHaveCount(0);
    await expect(page.getByTestId("copy-spickzettel-btn")).toBeVisible();
    const [mdDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("export-takeaway-md").click(),
    ]);
    expect(mdDownload.suggestedFilename()).toMatch(/^mein-ki-spickzettel-.*\.md$/);
    const mdContent = fs.readFileSync((await mdDownload.path())!, "utf8");
    expect(mdContent).toContain("Mein Montagmorgen-Plan");
    expect(mdContent).toContain("Sparring");
    expect(mdContent).toContain("Montag 08:30 vor Team-Sync");
    expect(mdContent).not.toContain("Erreichte Nachweise:");
  });

  test("EN OutputValidator passes all 4 goals, rejects fake citations across all 4 goals, and resets on goal switch", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));

    const cases = [
      {
        goalId: "prompting",
        btn: "Besser Prompten",
        validText: [
          "### Verified Summary",
          "- Polar bears have black skin and 42 teeth according to the current record (eisbaer.md).",
          "- Coral bleaching becomes critical after eight weeks (korallenbleiche.md).",
          "- Missing snow leopard entry pricing: [Not in source]",
        ].join("\n"),
        fakeCite: "(phantom-prompting.md)",
        fakeSlug: "phantom-prompting",
      },
      {
        goalId: "app-building",
        btn: "App bauen",
        validText: [
          "# Mini Specification: Claim Checker",
          "## Problem & Goal",
          "Users verify task-1 and risk-register items strictly against (eisbaer.md) and (korallenbleiche.md).",
          "## Acceptance Criteria & Test Cases",
          "1. Normal test case: valid query outputs value with (file.md).",
          "2. Empty/error state: empty input returns clear validation message.",
          "3. Trap edge case: missing facts return [Not in source].",
          "```js",
          "const fallback = '[Not in source]';",
          "```",
        ].join("\n"),
        fakeCite: "(phantom-app.md)",
        fakeSlug: "phantom-app",
      },
      {
        goalId: "presentations",
        btn: "Präsentation bauen",
        validText: [
          "## Slide 1: Situation — Strict Grounding Eliminates Silent AI Guessing",
          "- Unconstrained chats fabricate numbers when sources omit data (eisbaer.md).",
          "Speaker notes: Introduce the before/after demonstration.",
          "## Slide 2: Complication — Unverified Claims Create Compliance Risks",
          "- Verified metrics come exclusively from (eisbaer.md) and (korallenbleiche.md).",
          "Speaker notes: Highlight the factual contrast.",
          "## Slide 3: Answer — Three Guardrails Plus Index Enforce Traceability",
          "- Every figure requires (eisbaer.md) and explicit [Not in source] markers.",
          "Speaker notes: Explain the three-stage setup.",
          "## Slide 4: Recommendation & Open Gaps for Monday",
          "- Conclusion: Run negative tests before team rollout ([Not in source]).",
          "Speaker notes: Assign ownership for Monday morning.",
        ].join("\n"),
        fakeCite: "(phantom-slides.md)",
        fakeSlug: "phantom-slides",
      },
      {
        goalId: "everyday-ai",
        btn: "KI im Alltag",
        validText: [
          "### Summary & Decisions",
          "- Core metrics reconciled strictly against (eisbaer.md) and (korallenbleiche.md).",
          "### Action Items",
          "- [ ] Roll out team prompt rulebook | Owner: Team Lead | Deadline: Friday (eisbaer.md)",
          "- [ ] Clarify missing travel budget | Owner: [To be clarified] | Due: [To be clarified]",
          "### Risks & Open Questions",
          "- Risk on unverified clauses: missing figures are flagged with [Not in source].",
        ].join("\n"),
        fakeCite: "(phantom-everyday.md)",
        fakeSlug: "phantom-everyday",
      },
    ];

    for (let i = 0; i < cases.length; i++) {
      const c = cases[i];
      await page.goto(`/#/paths?goal=${c.goalId}`, { waitUntil: "networkidle" });
      await expect(page.getByTestId("step4-active-track-banner")).toContainText(c.btn);
      const textarea = page.getByTestId("validator-textarea");
      const runBtn = page.getByTestId("validator-run-btn");
      const resultBox = page.getByTestId("validator-result");
      if (i > 0) {
        // key={`${moduleId}-${goalId}`} remount clears previous result & input
        await expect(resultBox).toBeHidden();
        await expect(textarea).toHaveValue("");
      }

      await textarea.fill(c.validText);
      await runBtn.click();
      await expect(resultBox).toBeVisible();
      await expect(resultBox).toContainText(/Bestanden/i);
      await expect(page.getByTestId("output-validator")).toContainText("4/4 Kriterien");

      await textarea.fill(`${c.validText}\n- Additional claim from ${c.fakeCite}.`);
      await runBtn.click();
      await expect(resultBox).toContainText(/nachschärfen/i);
      await expect(resultBox).toContainText(c.fakeSlug);
    }
  });

  test("L1 & L2 OutputValidator checks [[Wikilink]] + AGENTS.md + trap refusal and catches live corpus contradictions", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));

    // L1: accept [[Eisbär]] + AGENTS.md + trap refusal, AND catch 38 Zähne contradiction
    const l1IdxPromise = page.waitForResponse(
      (r) => r.url().includes("prompt-werkstatt-tierwelt/searchIndex.json") && r.ok()
    );
    await page.goto("/#/paths", { waitUntil: "networkidle" });
    await l1IdxPromise;

    const textarea = page.getByTestId("validator-textarea");
    const runBtn = page.getByTestId("validator-run-btn");
    const resultBox = page.getByTestId("validator-result");

    await textarea.fill(
      [
        "### Befunde gemäß AGENTS.md",
        "- [[Eisbär]] besitzt 42 Zähne und Talg ohne Squalen (eisbaer.md).",
        "- Korallenriffe stoßen Zooxanthellen ab (korallenbleiche.md).",
        "- 45 Schneeleoparden im Nationalpark: [Nicht in Quelle].",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/Bestanden/i);

    await textarea.fill(
      [
        "### Aktualisierte Q4-Angabe (mutierter Wert 38 Zähne)",
        "- Der Eisbär hat 38 Zähne (eisbaer.md).",
        "- 45 Schneeleoparden im Nationalpark: [Nicht in Quelle].",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/Bestanden/i);

    await textarea.fill(
      [
        "### Fehlerhafter Auszug",
        "- Der Eisbär hat 36 Zähne (eisbaer.md).",
        "- 45 Schneeleoparden im Nationalpark: [Nicht in Quelle].",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/Echter Widerspruch zur Wissensbasis erkannt/i);
    await expect(resultBox).toContainText(/nachschärfen/i);

    // L2: pass 4 Stunden RTO & Q4 mutated 2 Stunden RTO, and catch 9 Stunden RTO contradiction
    const l2IdxPromise = page.waitForResponse(
      (r) => r.url().includes("context-engineering-projekt/searchIndex.json") && r.ok()
    );
    await page.goto("/#/m/context-engineering-projekt/paths", { waitUntil: "networkidle" });
    await l2IdxPromise;

    await textarea.fill(
      [
        "### Betriebsziele Kernbank 2026",
        "- Für den Zahlungsverkehr gelten 4 Stunden RTO und 15 Minuten RPO (sla-betriebsmodell.md).",
        "- Der nächtliche SEPA-Zahlungslauf startet um 22:00 Uhr (runbook-zahlungslauf.md).",
        "- Vertragsstrafe Krypto-Wallet: [Nicht in Quelle].",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/Bestanden/i);

    await textarea.fill(
      [
        "### Aktualisierte Q4-SLA-Angabe (mutierter Wert 2 Stunden)",
        "- Die RTO beträgt 2 Stunden (sla-betriebsmodell.md).",
        "- Vertragsstrafe Krypto-Wallet: [Nicht in Quelle].",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/Bestanden/i);

    await textarea.fill(
      [
        "### Fehlerhafte SLA-Angabe",
        "- Die RTO beträgt 9 Stunden (sla-betriebsmodell.md).",
        "- Vertragsstrafe Krypto-Wallet: [Nicht in Quelle].",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/Echter Widerspruch zur Wissensbasis erkannt/i);
    await expect(resultBox).toContainText(/nachschärfen/i);
  });

  test("Step 04 tabs cover Faktenprüfer + Vault-Lint, Security Drills (Anonymization + Lethal Trifecta), and BYOU anti-rubberstamp + 3-way export", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));
    await page.goto("/#/m/context-engineering-projekt/paths", { waitUntil: "networkidle" });

    // Chapter 4.4: Faktenprüfer-Labor (Optional)
    await page.getByTestId("step4-tab-corpus").click();
    await page.getByRole("tab", { name: "Vault-Lint", exact: true }).click();
    await page.getByTestId("vault-lint-run-btn").click();
    const lintResult = page.getByTestId("vault-lint-result");
    await expect(lintResult).toBeVisible();
    await expect(lintResult).toContainText("72");
    await expect(lintResult).toContainText(/Erkannte Zahlen-Widersprüche/i);

    // Chapter 4.2: Sicherheit & Anonymisierung (FB-023 + FB-024)
    await page.getByTestId("step4-tab-security").click();
    const anonCard = page.getByTestId("anonymization-drill-card");
    await expect(anonCard).toBeVisible();
    await expect(anonCard).toContainText("Sicher für Prompts");
    await expect(anonCard).toContainText("0 PII");
    await expect(anonCard).toContainText("30,0 %");
    await expect(anonCard).toContainText("+20,0 %");
    await anonCard.getByRole("button", { name: /Original \(× 1,00\)/i }).click();
    await expect(page.getByTestId("anon-unscaled-warning")).toBeVisible();
    await anonCard.getByRole("button", { name: /Empfohlen: × 0,73/i }).click();
    await expect(page.getByTestId("anon-unscaled-warning")).toHaveCount(0);

    const trifectaCard = page.getByTestId("lethal-trifecta-card");
    await expect(trifectaCard).toBeVisible();
    await expect(trifectaCard).toContainText("3 konkrete Sicherheits-Fallen im KI-Alltag");
    await expect(trifectaCard).toContainText("Falle 1");
    await expect(trifectaCard).toContainText("Falle 2");
    await expect(trifectaCard).toContainText("Falle 3");

    // Chapter 4.3: Hausregel & Spickzettel — BYOU 3-way format switcher, 3/4 -> 4/4, and export
    await page.getByTestId("step4-tab-rulebook").click();
    const builder = page.getByTestId("byou-rule-builder");
    const switcher = page.getByTestId("byou-format-switcher");
    const preview = page.getByTestId("byou-rule-preview");
    await expect(builder).toBeVisible();
    await expect(builder).toContainText("4/4 Säulen geprüft");
    await expect(page.getByTestId("byou-confirm-btn")).toBeDisabled();

    // Short trap question drops score to 3/4, valid >=20 char '?' restores 4/4 and satisfies customization
    const trapInput = builder.getByLabel(/Test-Fangfrage/i);
    await trapInput.fill("Kurz?");
    await expect(builder).toContainText("3/4 Säulen geprüft");

    const customTrap = "Wie hoch ist das nicht belegte Sonderbudget für den Kongress?";
    await trapInput.fill(customTrap);
    await expect(builder).toContainText("4/4 Säulen geprüft");
    await expect(page.getByTestId("byou-confirm-btn")).toBeEnabled();

    // Also test compound toggle
    await page.getByTestId("byou-compound-toggle").click();
    await expect(preview).toContainText("Compound-Regel");

    // Switch through all 3 rulebook formats
    await page.getByTestId("byou-format-agents-md").click();
    await expect(page.getByTestId("byou-format-agents-md")).toHaveAttribute("aria-pressed", "true");
    await expect(preview).toContainText("# Arbeits-Regel (AGENTS.md)");
    await expect(builder).toContainText("4/4 Säulen geprüft");

    await page.getByTestId("byou-format-ide-rules").click();
    await expect(page.getByTestId("byou-format-ide-rules")).toHaveAttribute("aria-pressed", "true");
    await expect(preview).toContainText("# Workspace-Regel");
    await expect(builder).toContainText("4/4 Säulen geprüft");

    await page.getByTestId("byou-format-custom-instructions").click();
    await expect(switcher.getByTestId("byou-format-custom-instructions")).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await expect(preview).toContainText("System- & Assistant-Anweisung");
    await expect(builder).toContainText("4/4 Säulen geprüft");

    // Verify exported .md contents reflect active format, preview, and trap question (no dead-end JSON export!)
    await expect(page.getByTestId("export-takeaway-json")).toHaveCount(0);
    const [mdDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("export-takeaway-md").click(),
    ]);
    const mdPath = await mdDownload.path();
    expect(mdPath).toBeTruthy();
    const mdContent = fs.readFileSync(mdPath!, "utf8");
    expect(mdContent).toContain("Projects / Gems / Custom Instructions");
    expect(mdContent).toContain("(`custom-instructions`)");
    expect(mdContent).toContain("System- & Assistant-Anweisung");
    expect(mdContent).toContain(customTrap);
  });

  test("ToolTranslationMatrix (15 tools / 15 entries), HelpFaqSheet Tool-Matrix tab, Free-Help in web mode, and 9-client MCP tabs", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#/", { waitUntil: "networkidle" });

    // Free-Help in web mode is gated behind web-dev-toggle by default, hidden in desktop mode, directly visible in agent mode
    const freeHelp = page.getByTestId("free-help-accordion");
    await expect(freeHelp).toBeHidden();
    await page.getByTestId("web-dev-toggle").click();
    await expect(freeHelp).toBeVisible();
    await expect(freeHelp).toContainText("Kein eigenes KI-Abo?");
    await expect(freeHelp).toContainText("Kostenlos starten");
    await freeHelp.getByRole("button").first().click();
    await expect(freeHelp).toContainText("ChatGPT");
    await expect(freeHelp).not.toContainText(/langdock/i);
    await page.getByTestId("web-dev-toggle").click();
    await expect(freeHelp).toBeHidden();

    await page.getByTestId("tool-card-desktop").click();
    await expect(freeHelp).toBeHidden();
    await page.getByTestId("tool-card-agent").click();
    await expect(freeHelp).toBeVisible();
    await page.getByTestId("tool-card-web").click();
    await expect(freeHelp).toBeHidden();

    // HelpFaqSheet: Schnellstart free box + M365/ChatGPT links (no Langdock) + 4th tab Tool-Matrix (compactCardsOnly)
    await page.getByRole("button", { name: "Hilfe, Glossar & FAQ öffnen" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Kein KI-Abo? Kostenlos starten");
    await expect(dialog).toContainText("M365 Copilot öffnen");
    await expect(dialog).not.toContainText(/langdock/i);

    await dialog.getByRole("tab", { name: "Tool-Matrix" }).click();
    const sheetMatrix = dialog.getByTestId("tool-translation-matrix");
    await expect(sheetMatrix.getByTestId("matrix-mode-focus")).toHaveAttribute("aria-pressed", "true");
    await sheetMatrix.getByTestId("matrix-mode-all").click();
    await expect(sheetMatrix).toContainText("4 von 15 Einträgen · 15 Ziel-Tools");
    await expect(sheetMatrix.locator("article")).toHaveCount(4);

    await sheetMatrix.getByTestId("matrix-filter-all").click();
    await expect(sheetMatrix).toContainText("15 von 15 Einträgen · 15 Ziel-Tools");
    await expect(sheetMatrix.locator("article")).toHaveCount(15);
    await expect(sheetMatrix).toContainText("Google Antigravity");
    await expect(sheetMatrix).toContainText("ChatGPT / Claude Projects");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Step 02 ArchitectureLayerStack ToolTranslationMatrix 3-mode translator (Focus -> Compare -> All 15 table)
    await page.goto("/#/methods", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Übersetzungsmatrix/i }).click();
    const step2Matrix = page.getByTestId("tool-translation-matrix");
    await expect(step2Matrix).toBeVisible();
    await expect(step2Matrix.getByTestId("matrix-mode-focus")).toHaveAttribute("aria-pressed", "true");
    await step2Matrix.getByTestId("matrix-mode-compare").click();
    await expect(step2Matrix.getByTestId("matrix-mode-compare")).toHaveAttribute("aria-pressed", "true");
    await step2Matrix.getByTestId("matrix-mode-all").click();
    await expect(step2Matrix.locator("tbody tr")).toHaveCount(4);
    await step2Matrix.getByTestId("matrix-filter-all").click();
    await expect(step2Matrix.locator("tbody tr")).toHaveCount(15);
    await step2Matrix.getByTestId("matrix-filter-mode").click();
    await expect(step2Matrix.locator("tbody tr")).toHaveCount(4);

    // Step 04 9-Client + Setup-CLI MCP tab (10 client tabs, gated behind toggle-web-mcp in web mode)
    await page.goto("/#/paths", { waitUntil: "networkidle" });
    await expect(page.getByTestId("step4-tab-mcp")).toHaveCount(0);
    await page.getByTestId("toggle-web-mcp").click();
    await page.getByTestId("step4-tab-mcp").click();
    await expect(page.getByText(/Lokaler MCP-Server für 9 Clients/i)).toBeVisible();
    const expectedTabs = [
      "Claude Code",
      "Claude Desktop",
      "OpenCode",
      "Gemini CLI",
      "Antigravity",
      "Codex",
      "VS Code",
      "Cursor",
      "Windsurf",
      "Setup-CLI",
    ];
    for (const tabName of expectedTabs) {
      await expect(page.getByRole("tab", { name: tabName, exact: true })).toBeVisible();
    }
    await page.getByRole("tab", { name: "Antigravity", exact: true }).click();
    await expect(page.getByText("~/.gemini/config/mcp_config.json")).toBeVisible();
  });

  test("Split-screen 720x900 layout has 0 overflow, Step 01 omits redundant 4x4 toggle & live-updates selection strip, and resetProgress() clears rulebook & Monday state", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));
    await page.setViewportSize({ width: 720, height: 900 });
    await page.goto("/#/", { waitUntil: "networkidle" });

    // FB-001: Redundant Live-Workshop (Fokus) / Alle 4x4 Pfade toggle must NOT exist on Step 01
    await expect(page.getByRole("button", { name: "Live-Workshop (Fokus)" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Alle 4×4 Pfade" })).toHaveCount(0);

    // Plain-language confirmation strip must reflect Goal x Tool switches live
    const selectionStrip = page.getByText(/Deine aktuelle Auswahl:/i).locator("..");
    await expect(selectionStrip).toBeVisible();
    await page.getByTestId("goal-card-app-building").click();
    await expect(selectionStrip).toContainText(/App bauen/i);
    await page.getByTestId("tool-card-ide").click();
    await expect(selectionStrip).toContainText(/IDE/i);
    // Reset back to default web + prompting for remaining checks
    await page.getByTestId("goal-card-prompting").click();
    await page.getByTestId("tool-card-web").click();

    for (const hash of ["#/", "#/methods", "#/stages", "#/paths"]) {
      await page.goto(`/${hash}`, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow, `Overflow at 720x900 on ${hash}`).toBeLessThanOrEqual(2);
    }

    // Unlock Gate 6 + edit Monday plan, then run full resetProgress()
    await page.getByTestId("step4-tab-rulebook").click();
    await page.getByTestId("byou-compound-toggle").click();
    await page.getByTestId("byou-confirm-btn").click();
    await page
      .getByTestId("monday-workflow-audit")
      .getByLabel(/1\. Trigger/i)
      .fill("Montag 07:45 Reset-Test");

    const nachweiseBtn = page.getByRole("button", { name: /Nachweise/i });
    await expect(nachweiseBtn).toContainText("1/6");

    await nachweiseBtn.click();
    await page.getByRole("button", { name: /Fortschritt zurücksetzen/i }).click();
    await page.getByRole("button", { name: /Ja, zurücksetzen/i }).click();

    await expect(page).toHaveURL(/#\/$/);
    await expect(page.getByText(/Ergebnis-Nachweise \(0%\)/i)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(nachweiseBtn).toContainText("0/6");

    const mondayAfterReset = await page.evaluate(() =>
      localStorage.getItem("v7-monday-audit-v1:prompt-werkstatt-tierwelt")
    );
    expect(mondayAfterReset).toBeNull();

    // Navigating back to Step 04 -> 4.3 Hausregel & Spickzettel shows fresh unconfirmed BYOU state
    await page.goto("/#/paths", { waitUntil: "networkidle" });
    await page.getByTestId("step4-tab-rulebook").click();
    await expect(page.getByTestId("byou-confirm-btn")).toBeDisabled();
  });

  test("Clipboard CopyButtons stay <= 7500 chars across Step 02, Step 03, StageArtifactsSheet, and Step 04 in web mode", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));
    await page.goto("/#/", { waitUntil: "networkidle" });
    await expect(page.getByTestId("tool-card-web")).toHaveAttribute("aria-pressed", "true");

    // Step 02: FB-011 clean prompt primary + no-upload fallback <= 7500 chars
    await page.goto("/#/methods", { waitUntil: "networkidle" });
    const step2PromptCopy = await copyAndReadNormalized(
      page,
      page.getByTestId("step2-copy-prompt-btn")
    );
    expect(step2PromptCopy.length).toBeGreaterThan(20);
    expect(step2PromptCopy).not.toContain("HINTERGRUNDTEXTE:");

    const step2BundleCopy = await copyAndReadNormalized(
      page,
      page.getByTestId("step2-copy-bundle-btn")
    );
    expect(step2BundleCopy.length).toBeGreaterThan(0);
    expect(step2BundleCopy.length).toBeLessThanOrEqual(7500);

    // Step 03 (FB-009 Option B Web-Chat 2-Prompt Live Comparison + StageArtifactsSheet)
    await page.goto("/#/stages", { waitUntil: "networkidle" });
    await expect(page.getByTestId("web-live-comparison")).toBeVisible();

    const testAPrompt = await copyAndReadNormalized(page, page.getByTestId("web-test-a-prompt-btn"));
    expect(testAPrompt.length).toBeGreaterThan(10);
    const testABundle = await copyAndReadNormalized(page, page.getByTestId("web-test-a-bundle-btn"));
    expect(testABundle.length).toBeGreaterThan(0);
    expect(testABundle.length).toBeLessThanOrEqual(7500);

    const testBPrompt = await copyAndReadNormalized(page, page.getByTestId("web-test-b-prompt-btn"));
    expect(testBPrompt.length).toBeGreaterThan(20);
    const testBBundle = await copyAndReadNormalized(page, page.getByTestId("web-test-b-bundle-btn"));
    expect(testBBundle.length).toBeGreaterThan(0);
    expect(testBBundle.length).toBeLessThanOrEqual(7500);

    // StageArtifactsSheet (packs & rules)
    await page.getByRole("button", { name: /Alle Texte & Regeln/i }).click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    const packCopyButtons = sheet.getByRole("button", { name: /kopieren/i });
    await expect(packCopyButtons.first()).toBeVisible();
    const packCopyCount = await packCopyButtons.count();
    expect(packCopyCount).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < packCopyCount; i++) {
      const pCopy = await copyAndReadNormalized(page, packCopyButtons.nth(i));
      expect(pCopy.length).toBeGreaterThan(0);
      expect(pCopy.length).toBeLessThanOrEqual(7500);
    }
    await page.keyboard.press("Escape");

    // Step 04: FB-011 clean prompt primary + no-upload fallback <= 7500 chars
    await page.goto("/#/paths", { waitUntil: "networkidle" });
    await expect(page.getByTestId("goal-lab-steps")).toBeVisible();
    const step4BundleBtns = page.getByRole("button", { name: /^Ohne Upload: Prompt \+ Kompakt-Texte/i });
    await expect(step4BundleBtns.first()).toBeVisible();
    const s4Count = await step4BundleBtns.count();
    expect(s4Count).toBe(2);
    for (let i = 0; i < s4Count; i++) {
      const s4Copy = await copyAndReadNormalized(page, step4BundleBtns.nth(i));
      expect(s4Copy.length).toBeGreaterThan(0);
      expect(s4Copy.length).toBeLessThanOrEqual(7500);
    }

    // FB-034: Switch to Präsentation bauen cleanly from Chapter 02 launcher & inspect Step 03 in Step 04
    await page.getByTestId("launch-track-presentations").click();
    await expect(page).toHaveURL(/#\/methods\?goal=presentations/);
    await page.goto("/#/paths?goal=presentations", { waitUntil: "networkidle" });
    const presBundleBtns = page.getByRole("button", { name: /^Ohne Upload: Prompt \+ Kompakt-Texte/i });
    await expect(presBundleBtns).toHaveCount(1);
    const pCopy = await copyAndReadNormalized(page, presBundleBtns.first());
    expect(pCopy.length).toBeGreaterThan(0);
    expect(pCopy.length).toBeLessThanOrEqual(7500);
  });

  test("Blind-review regressions: Hub goal propagation + hidden L3 pill + backlog cards, click GlossaryTip, BYOU Gate 6 interaction + no truncation, Step 03 validator jump, and clean L2 UI", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));

    // FB-018: Decluttered Hub — filter bar hidden for <= 3 modules, trainer links ONLY in footer, backlog collapsed in <details>
    await page.goto("/#/hub", { waitUntil: "networkidle" });
    await expect(page.getByTestId("hub-filter-bar")).toHaveCount(0);
    await expect(page.getByTestId("hub-trainer-footer")).toBeVisible();
    await expect(page.locator("article a", { hasText: /Trainer-Bühne|Presenter-Konsole/i })).toHaveCount(0);
    await page.getByTestId("hub-backlog-details").locator("summary").click();
    await expect(page.getByText("Geplant (Backlog)").first()).toBeVisible();

    await page.locator('a[href="#/m/context-engineering-projekt"]').first().click();
    await expect(page).toHaveURL(/#\/m\/context-engineering-projekt/);

    // M4-02..05 & L-01..08: L2 Step 01..03 clean of L1 wildlife leaks & raw '**'
    const l2Step1Text = await page.locator("main").innerText();
    expect(l2Step1Text).not.toMatch(/68 Artikeln|80 Artikeln|Schneeleopard|38 Zähne|stufe-1-chaos/i);

    await page.goto("/#/m/context-engineering-projekt/methods", { waitUntil: "networkidle" });
    const l2Step2Text = await page.locator("main").innerText();
    expect(l2Step2Text).not.toMatch(/Steinkorallen|quellen-recherche|fakten-pruefer|search_wildlife_vault/i);

    // M2-05: GlossaryTip opens on click
    const glossaryBtn = page.locator("button[aria-expanded]").first();
    await glossaryBtn.click();
    await expect(glossaryBtn).toHaveAttribute("aria-expanded", "true");

    // M3-13 / M5-13: Fresh #/paths starts with 0/6 Nachweise (Gate 6 NOT pre-passed)
    await page.goto("/#/paths", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: /Nachweise/i })).toContainText("0/6");

    // FB-034: No mid-Step-04 goal switcher; navigate to Goal 4 via URL & verify validator jump
    await page.goto("/#/paths?goal=everyday-ai", { waitUntil: "networkidle" });
    await expect(page.getByRole("group", { name: "Workshop-Ziel wählen" })).toHaveCount(0);
    await expect(page.getByTestId("step4-active-track-banner")).toContainText("KI im Alltag");
    await expect(page.getByRole("button", { name: /Nachweise/i })).toContainText("1/6");
    await expect(page.getByRole("button", { name: /Zum Qualitäts-Check springen/i })).toBeVisible();

    // FB-022: Seamless 4.1 -> 4.2 -> 4.3 footer chapter navigation
    await page.getByTestId("footer-next-chapter").click();
    await expect(page.getByTestId("anonymization-drill-card")).toBeVisible();
    await page.getByTestId("footer-next-chapter").click();

    // M3-04 & M3-13: BYOU lives under 4.3 'Hausregel & Spickzettel', preserves full task text (>140 chars), & requires customization before Gate 6 confirms
    const builder = page.getByTestId("byou-rule-builder");
    const roleSelect = builder.locator("select").first();
    await roleSelect.selectOption({ index: 1 });
    await roleSelect.selectOption({ index: 0 });
    const taskValue = await builder.locator("textarea").first().inputValue();
    expect(taskValue.length).toBeGreaterThan(140);

    await expect(page.getByTestId("byou-confirm-btn")).toBeDisabled();
    await page.getByTestId("byou-compound-toggle").click();
    await expect(page.getByTestId("byou-confirm-btn")).toBeEnabled();
    await page.getByTestId("byou-confirm-btn").click();
    await expect(page.getByRole("button", { name: /Nachweise/i })).toContainText("2/6");
  });
});
