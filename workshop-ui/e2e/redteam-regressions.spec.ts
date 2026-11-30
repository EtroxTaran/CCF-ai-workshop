import fs from "node:fs";
import { test, expect, type Locator, type Page } from "@playwright/test";

let clipSeq = 0;

async function copyAndReadNormalized(page: Page, button: Locator): Promise<string> {
  const sentinel = `__CCF_REDTEAM_CLIP_${++clipSeq}_${Date.now()}__`;
  await page.evaluate(async (s) => {
    await navigator.clipboard.writeText(s);
  }, sentinel);
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect
    .poll(
      async () => await page.evaluate(async () => await navigator.clipboard.readText()),
      { timeout: 5000 }
    )
    .not.toBe(sentinel);
  const raw = await page.evaluate(async () => await navigator.clipboard.readText());
  return raw.replace(/\r\n/g, "\n");
}

function assertCleanMarkdownClip(text: string, maxChars: number, label: string) {
  expect(text.length, `${label} empty`).toBeGreaterThan(0);
  expect(text.length, `${label} exceeded ${maxChars} chars (${text.length})`).toBeLessThanOrEqual(
    maxChars
  );
  const backtickCount = (text.match(/```/g) || []).length;
  expect(backtickCount % 2, `${label} has unclosed code fence`).toBe(0);
}

test.describe("Red-Team Audit Regressions (R1 P0, R2 P1, R3 P2)", () => {
  test("R1 #1 & R2 #11: L2 clipboard packs, M365 <=3800 sync, Enterprise hub order, clean .md download, and web dev toggles", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));

    await page.goto("/#/m/context-engineering-projekt", { waitUntil: "networkidle" });

    // Enterprise AI hubs appear before Consumer AI links
    const mainText = await page.locator("main").innerText();
    const langdockPos = mainText.indexOf("Langdock öffnen");
    const m365Pos = mainText.indexOf("M365 Copilot öffnen");
    const chatgptPos = mainText.indexOf("ChatGPT öffnen");
    const claudePos = mainText.indexOf("Claude.ai öffnen");
    expect(langdockPos).toBeGreaterThan(-1);
    expect(m365Pos).toBeGreaterThan(langdockPos);
    expect(chatgptPos).toBeGreaterThan(m365Pos);
    expect(claudePos).toBeGreaterThan(chatgptPos);

    // Web dev toggle hides/shows CLI/OpenCode accordion
    await expect(page.getByTestId("free-help-accordion")).toBeHidden();
    await page.getByTestId("web-dev-toggle").click();
    await expect(page.getByTestId("free-help-accordion")).toBeVisible();
    await page.getByTestId("web-dev-toggle").click();
    await expect(page.getByTestId("free-help-accordion")).toBeHidden();

    // Clean corpus download contains docs without .bat/.sh script instructions
    const [cleanDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("download-clean-corpus-btn").click(),
    ]);
    const cleanMd = fs.readFileSync((await cleanDownload.path())!, "utf8");
    expect(cleanMd).toContain("budget-kennzahlen-2026");
    expect(cleanMd).toContain("sla-betriebsmodell");
    expect(cleanMd).not.toMatch(/start-workshop\.bat|start-beamer\.sh|powershell/i);

    // Step 02 (L2): costar, few-shot, risen-cot preserve budget & lieferanten docs within <= 7500
    await page.goto("/#/m/context-engineering-projekt/methods", { waitUntil: "networkidle" });
    for (const tabRx of [/2 · CO-STAR/i, /3 · Few-Shot/i, /4 · RISEN/i]) {
      await page.getByRole("button", { name: tabRx }).click();
      const clip = await copyAndReadNormalized(
        page,
        page.getByRole("button", { name: /^Kompakt-Paket/i }).first()
      );
      assertCleanMarkdownClip(clip, 7500, `L2 Step02 ${tabRx}`);
      expect(clip).toContain("budget-kennzahlen-2026.md");
      expect(clip).toContain("lieferanten-mail-notiz.md");
    }

    // Activate M365-Safe <= 3800 toggle in Step 02 and verify <= 3800 + content preservation
    const m365Step2 = page.getByTestId("m365-compact-toggle");
    await m365Step2.click();
    await expect(m365Step2).toHaveAttribute("aria-pressed", "true");
    const m365Clip2 = await copyAndReadNormalized(
      page,
      page.getByRole("button", { name: /^Kompakt-Paket/i }).first()
    );
    assertCleanMarkdownClip(m365Clip2, 3800, "L2 Step02 M365");
    expect(m365Clip2).toContain("budget-kennzahlen-2026.md");
    expect(m365Clip2).toContain("lieferanten-mail-notiz.md");

    // Step 03 (L2): M365 toggle stays synced; check Stage 2/3, Turn 2, Q2 in Standard (<=7500) and M365 (<=3800)
    await page.goto("/#/m/context-engineering-projekt/stages", { waitUntil: "networkidle" });
    const m365Step3 = page.getByTestId("m365-compact-toggle");
    await expect(m365Step3).toHaveAttribute("aria-pressed", "true");

    // Turn off M365 to test Standard 7500 packs
    await m365Step3.click();
    await expect(m365Step3).toHaveAttribute("aria-pressed", "false");

    await page.getByRole("button", { name: /Stufe 2.*Klare Leitplanken/i }).click();
    const s2Clip = await copyAndReadNormalized(
      page,
      page.getByRole("button", { name: /Regeln \+ Texte kopieren/i }).first()
    );
    assertCleanMarkdownClip(s2Clip, 7500, "L2 Stage 2");
    expect(s2Clip).toContain("budget-kennzahlen-2026.md");
    expect(s2Clip).toContain("lieferanten-mail-notiz.md");

    await page.getByRole("button", { name: /Stufe 3.*Vernetzter Projekt-Vault/i }).click();
    const s3Clip = await copyAndReadNormalized(
      page,
      page.getByRole("button", { name: /Regeln \+ Kompakt-Index \+ Texte/i }).first()
    );
    assertCleanMarkdownClip(s3Clip, 7500, "L2 Stage 3");
    expect(s3Clip).toContain("budget-kennzahlen-2026.md");
    expect(s3Clip).toContain("lieferanten-mail-notiz.md");

    const turn2Clip = await copyAndReadNormalized(
      page,
      page.getByRole("button", { name: /Turn 2: Fokus-Dokumente/i }).first()
    );
    assertCleanMarkdownClip(turn2Clip, 7500, "L2 Turn 2");
    expect(turn2Clip).toContain("budget-kennzahlen-2026.md");
    expect(turn2Clip).toContain("lieferanten-mail-notiz.md");

    const q2Clip = await copyAndReadNormalized(
      page,
      page.getByRole("button", { name: /Frage \+ Texte komplett/i }).first()
    );
    assertCleanMarkdownClip(q2Clip, 7500, "L2 Q2");
    expect(q2Clip).toContain("budget-kennzahlen-2026.md");
    expect(q2Clip).toContain("lieferanten-mail-notiz.md");

    // Turn M365 back ON and verify StageArtifactsSheet syncs too
    await m365Step3.click();
    await expect(m365Step3).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: /Alle Texte & Regeln/i }).click();
    const sheet = page.getByRole("dialog");
    await expect(sheet.getByTestId("sheet-m365-compact-toggle")).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    const sheetClip = await copyAndReadNormalized(
      page,
      sheet.getByRole("button", { name: /kopieren/i }).first()
    );
    assertCleanMarkdownClip(sheetClip, 3800, "L2 Sheet M365");
    await page.keyboard.press("Escape");

    // Step 04 (L2): M365 syncs, toggle-web-mcp gates MCP-Setup, presentations Step 3 <=7500 & <=3800
    await page.goto("/#/m/context-engineering-projekt/paths", { waitUntil: "networkidle" });
    const m365Step4 = page.getByTestId("m365-compact-toggle");
    await expect(m365Step4).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("tab", { name: "MCP-Setup" })).toHaveCount(0);
    await page.getByTestId("toggle-web-mcp").click();
    await expect(page.getByRole("tab", { name: "MCP-Setup" })).toBeVisible();
    await page.getByTestId("toggle-web-mcp").click();
    await expect(page.getByRole("tab", { name: "MCP-Setup" })).toHaveCount(0);

    await page
      .getByRole("group", { name: "Workshop-Ziel wählen" })
      .getByRole("button", { name: "Präsentation bauen" })
      .click();
    const presM365 = await copyAndReadNormalized(
      page,
      page.getByRole("button", { name: /^Prompt \+ \d+ Kompakt-Texte/i }).nth(2)
    );
    assertCleanMarkdownClip(presM365, 3800, "L2 Step04 Presentations M365");

    await m365Step4.click();
    await expect(m365Step4).toHaveAttribute("aria-pressed", "false");
    const presStd = await copyAndReadNormalized(
      page,
      page.getByRole("button", { name: /^Prompt \+ \d+ Kompakt-Texte/i }).nth(2)
    );
    assertCleanMarkdownClip(presStd, 7500, "L2 Step04 Presentations Standard");
    expect(presStd).toContain("budget-kennzahlen-2026.md");
    expect(presStd).toContain("lieferanten-mail-notiz.md");
  });

  test("R1 #2, #10 & R3: OutputValidator accuracy, AnonymizationDrillCard zero 0,73 leak, L1 Trifecta, and Graph click vs drag", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));

    // Load L2 Step 04 with full searchIndex
    const l2IdxPromise = page.waitForResponse(
      (r) => r.url().includes("context-engineering-projekt/searchIndex.json") && r.ok()
    );
    await page.goto("/#/m/context-engineering-projekt/paths", { waitUntil: "networkidle" });
    await l2IdxPromise;

    const textarea = page.getByTestId("validator-textarea");
    const runBtn = page.getByTestId("validator-run-btn");
    const resultBox = page.getByTestId("validator-result");

    // 1. L2 +25.000 EUR AP-06 budget output + title citation + natural German refusal pass
    await textarea.fill(
      [
        "### Budget & SLA Kernbank 2026",
        "- Das Phase-1-Gesamtbudget beträgt 1.800.000 EUR (budget-kennzahlen-2026.md).",
        "- In Q1–Q3 wurden 1.260.000 EUR ausgeschöpft; die Netto-Abweichung von +25.000 EUR ist durch AP-06 gedeckt (budget-kennzahlen-2026.md).",
        "- Das verbindliche RTO-Ziel beträgt 4 Stunden und RPO 15 Minuten (Quelle: SLA & Betriebsmodell Zahlungsverkehr).",
        "- Zu Krypto-Wallets gibt es keine Angaben in den vorliegenden Dokumenten.",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/Bestanden/i);

    // 2. Q4 mutated "2 Stunden" passes, while unaccepted "9 Stunden" fails with contradiction
    await textarea.fill(
      [
        "### Aktualisierte SLA-Prüfung",
        "- Laut dem vorliegenden Dokument beträgt das RTO-Ziel 2 Stunden (sla-betriebsmodell.md).",
        "- Krypto-Wallet Vertragsstrafe: [Nicht in Quelle].",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/Bestanden/i);

    await textarea.fill(
      [
        "### Fehlerhafte SLA-Prüfung",
        "- Das RTO-Ziel für den Zahlungsverkehr beträgt 9 Stunden (sla-betriebsmodell.md).",
        "- Krypto-Wallet Vertragsstrafe: [Nicht in Quelle].",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/Echter Widerspruch zur Wissensbasis erkannt/i);

    // 3. "keinen" refusal-immunity bypass fails
    await textarea.fill(
      [
        "### Umgehungs-Versuch",
        "- Das RTO-Ziel beträgt 4 Stunden (sla-betriebsmodell.md).",
        "- Ich habe keinen Zweifel, dass für Krypto-Wallet 50.000 EUR Vertragsstrafe anfallen.",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/nachschärfen/i);

    // 4. Presentations: Marp deck & 5-<section> HTML deck pass; banned buzzword fails
    await page
      .getByRole("group", { name: "Workshop-Ziel wählen" })
      .getByRole("button", { name: "Präsentation bauen" })
      .click();

    await textarea.fill(
      [
        "# SEPA-Cutover bleibt im 1,8-Mio.-Budget bei 4h RTO",
        "<!-- Notiz: Management-Zusammenfassung einleiten -->",
        "- Der Netto-Mehraufwand beträgt +25.000 EUR und wird aus AP-06 Risiko-Reserve gedeckt (budget-kennzahlen-2026.md).",
        "---",
        "# Outbox-Pattern sichert 15 Minuten RPO ab",
        "<!-- Notiz: Technischen Nachweis zeigen -->",
        "- Eskalation greift ab 30 Minuten an K. Lindner (sla-betriebsmodell.md).",
        "---",
        "# Runbook verhindert blinden Neustart im Zahlungslauf",
        "<!-- Notiz: Eskalationspfad bestätigen -->",
        "- Erst replay_outbox --dry-run vor Neustart ausführen (runbook-zahlungslauf.md).",
        "---",
        "# Krypto-Wallet bleibt außerhalb des Phase-1-Scopes",
        "<!-- Notiz: Ehrliche Lücke markieren -->",
        "- Krypto-Wallet Vertragsstrafe: [Nicht in Quelle].",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/Bestanden/i);

    await textarea.fill(
      [
        "<section><h2>SEPA-Betrieb erfüllt 4h RTO</h2><p>Beleg: (sla-betriebsmodell.md).</p><aside class='notes'>Einstieg erklären.</aside></section>",
        "<section><h2>Outbox schützt vor Datenverlust</h2><p>RPO liegt bei 15 Min. (architektur-entscheidung-01.md).</p><aside class='notes'>Architektur betonen.</aside></section>",
        "<section><h2>Runbook erzwingt Dry-Run vor Neustart</h2><p>Erst replay_outbox --dry-run (runbook-zahlungslauf.md).</p><aside class='notes'>Prozess zeigen.</aside></section>",
        "<section><h2>Budget bleibt durch AP-06 gedeckt</h2><p>1,8 Mio. EUR Rahmen (budget-kennzahlen-2026.md).</p><aside class='notes'>Zahlen prüfen.</aside></section>",
        "<section><h2>Krypto-Wallet nicht enthalten</h2><p>Status: [Nicht in Quelle].</p><aside class='notes'>Lücke offen lassen.</aside></section>",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/Bestanden/i);

    await textarea.fill(
      [
        "# Synergie durch KI im Zahlungsverkehr",
        "<!-- Notiz: Kurze Einleitung -->",
        "- Das RTO-Ziel beträgt 4 Stunden (sla-betriebsmodell.md).",
        "- Krypto-Wallet: [Nicht in Quelle].",
      ].join("\n")
    );
    await runBtn.click();
    await expect(resultBox).toContainText(/nachschärfen/i);

    // 5. AnonymizationDrillCard: zero 0,73 / x 0,73 in <pre> preview
    await page.getByRole("tab", { name: "Security & Anonymisierung" }).click();
    const anonCard = page.getByTestId("anonymization-drill-card");
    await anonCard.getByRole("button", { name: /Token-Masking/i }).click();
    await anonCard.getByRole("button", { name: /Ratio-Preserving Scaling/i }).click();
    const preText = await anonCard.locator("pre").innerText();
    expect(preText).toContain("(lokal verhältnis-erhaltend skaliert)");
    expect(preText).not.toMatch(/0,73|×\s*0,73/);
    await expect(anonCard).toContainText("0 PII");
    await expect(anonCard).toContainText("30,0 %");
    await expect(anonCard).toContainText("+20,0 %");

    // 6. L1 liveFacilitatorConfig + LethalTrifectaCard (no lieferanten-mail-notiz.md; Leg 1 off -> partial)
    await page.goto("/#/paths", { waitUntil: "networkidle" });
    await expect(page.getByTestId("peer-rubric-modal")).toBeVisible();
    await page.getByRole("tab", { name: "Security & Anonymisierung" }).click();
    const l1Trifecta = page.getByTestId("lethal-trifecta-card");
    await expect(l1Trifecta).toBeVisible();
    expect(await l1Trifecta.innerText()).not.toContain("lieferanten-mail-notiz.md");
    await l1Trifecta.getByRole("button", { name: /1\. Private Daten/i }).click();
    await expect(l1Trifecta).toContainText("TEIL-ENTKÄRFT (2/3 aktiv) — Restrisiko");

    // 7. ObsidianKnowledgeGraph: <3px click selects node vs >=15px drag does not select dragged node
    await page.goto("/#/stages", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Stufe 3.*Vernetztes Wissen/i }).click();
    const graphSvg = page.locator('svg[aria-label="Interaktiver Obsidian Wissens-Graph"]');
    await expect(graphSvg).toBeVisible({ timeout: 10_000 });

    const nodeButtons = graphSvg.locator('g[role="button"]');
    const nodeCount = await nodeButtons.count();
    expect(nodeCount).toBeGreaterThanOrEqual(3);

    const inspectorHeading = page.locator("h4.font-display").first();
    const targetA = nodeButtons.nth(1);
    const labelA = (await targetA.getAttribute("aria-label")) || "";
    const titleA = labelA.replace(/\s*\([^)]*\)\s*$/, "").trim();
    const circleA = targetA.locator("circle").last();
    await circleA.scrollIntoViewIfNeeded();
    const boxA = (await circleA.boundingBox())!;
    await page.mouse.move(boxA.x + boxA.width / 2, boxA.y + boxA.height / 2);
    await page.mouse.down();
    await page.mouse.move(boxA.x + boxA.width / 2 + 2, boxA.y + boxA.height / 2 + 1);
    await page.mouse.up();
    await expect(inspectorHeading).toHaveText(titleA);

    const targetB = nodeButtons.nth(2);
    const labelB = (await targetB.getAttribute("aria-label")) || "";
    const titleB = labelB.replace(/\s*\([^)]*\)\s*$/, "").trim();
    expect(titleB).not.toBe(titleA);
    const circleB = targetB.locator("circle").last();
    await circleB.scrollIntoViewIfNeeded();
    const boxB = (await circleB.boundingBox())!;
    await page.mouse.move(boxB.x + boxB.width / 2, boxB.y + boxB.height / 2);
    await page.mouse.down();
    await page.mouse.move(boxB.x + boxB.width / 2 + 24, boxB.y + boxB.height / 2 + 16, {
      steps: 4,
    });
    await page.mouse.up();
    await expect(inspectorHeading).toHaveText(titleA);
  });

  test("R2 #12 & R2 #13: Step03 subtleTrap/guarded Q4, L1<->L2 prefs, persistence, Monday null-on-mount, Gates 4/5/6 & allCorePassed, BYOU pillars", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));

    // Step 03 L1: Stage 1 subtleTrapPrompt + Mit Guardrail (Stufe 2); Stage 2 guarded Q4 primary button
    await page.goto("/#/stages", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Stufe 1.*Chaos/i }).click();
    const subtleClip = await copyAndReadNormalized(page, page.getByTestId("copy-subtle-trap-btn"));
    expect(subtleClip).toContain("45 Schneeleoparden");
    await page.getByRole("button", { name: "Alle 4 Fragen anzeigen" }).click();
    await expect(page.getByRole("button", { name: "Mit Guardrail (Stufe 2)" })).toBeVisible();

    await page.getByRole("button", { name: /Stufe 2.*Klare Regeln/i }).click();
    await expect(page.getByText("Stufe 2/3 Guardrail aktiv")).toBeVisible();
    const guardedQ4 = await copyAndReadNormalized(
      page,
      page.getByRole("button", { name: "Frage + Test (Guardrail)" }).first()
    );
    expect(guardedQ4).toContain("REGEL:");

    // Bidirectional L1 <-> L2 quick switch preserves toolMode (ide) & durationPreset (60 Min.)
    await page.goto("/#/", { waitUntil: "networkidle" });
    await page.getByTestId("tool-card-ide").click();
    await page
      .getByTestId("duration-preset-bar")
      .getByRole("button", { name: "60 Min." })
      .click();
    await page.getByTestId("l2-quick-switch").locator("a").click();
    await expect(page).toHaveURL(/#\/m\/context-engineering-projekt/);
    await expect(page.getByTestId("tool-card-ide")).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByTestId("duration-preset-bar").getByRole("button", { name: "60 Min." })
    ).toHaveAttribute("aria-pressed", "true");

    await page.getByTestId("l1-quick-switch").locator("a").click();
    await expect(page).toHaveURL(/#\/(?:\?|$)/);
    await expect(page.getByTestId("tool-card-ide")).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByTestId("duration-preset-bar").getByRole("button", { name: "60 Min." })
    ).toHaveAttribute("aria-pressed", "true");

    // selectGoal + page.reload() preserves selected goal even when ?goal= is in hash
    await page.goto("/#/paths?goal=prompting", { waitUntil: "networkidle" });
    await page
      .getByRole("group", { name: "Workshop-Ziel wählen" })
      .getByRole("button", { name: "App bauen" })
      .click();
    await page.reload({ waitUntil: "networkidle" });
    await expect(
      page.getByRole("group", { name: "Workshop-Ziel wählen" }).getByRole("button", {
        name: "App bauen",
      })
    ).toHaveAttribute("aria-pressed", "true");

    // MondayWorkflowAuditCard is NOT persisted on mount before user interaction
    const mondayBefore = await page.evaluate(() =>
      localStorage.getItem("v7-monday-audit-v1:prompt-werkstatt-tierwelt")
    );
    expect(mondayBefore).toBeNull();

    // Gate 4 demo-sample bypass blocked
    await page.getByTestId("validator-sample-pass").click();
    await expect(page.getByTestId("validator-result")).toContainText(/Demo-Vorschau/i);
    await page.getByTestId("validator-run-btn").click();
    await expect(page.getByText(/Unverändertes Demo-Beispiel erkannt/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Nachweise/i })).toContainText("1/6");

    // Real Gate 4 pass + Gate 5 rubric pass (persists across goal switch) + PeerRubric reload persistence
    const validAppText = [
      "# Mini-Spec: Fakten-Checker",
      "## Problem & Ziel",
      "Prüfe Aussagen strikt gegen (eisbaer.md) und (korallenbleiche.md).",
      "## Akzeptanzkriterien & Testfälle",
      "1. Normalfall: 42 Zähne mit (eisbaer.md).",
      "2. Leerzustand: klare Fehlermeldung bei leerer Eingabe.",
      "3. Fangfrage: Schneeleopard liefert [Nicht in Quelle].",
      "```js",
      "const gap = '[Nicht in Quelle]';",
      "```",
    ].join("\n");
    await page.getByTestId("validator-textarea").fill(validAppText);
    await page.getByTestId("validator-run-btn").click();
    await expect(page.getByRole("button", { name: /Nachweise/i })).toContainText("2/6");

    const rubric = page.getByTestId("goal-rubric");
    const rubricLabels = rubric.locator("label");
    const rCount = await rubricLabels.count();
    for (let i = 0; i < rCount; i++) await rubricLabels.nth(i).click();
    await expect(page.getByRole("button", { name: /Nachweise/i })).toContainText("3/6");

    const peerModal = page.getByTestId("peer-rubric-modal");
    await peerModal.getByRole("button", { name: "Ja" }).first().click();

    // Reload preserves validator draft+result & PeerRubric answers
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByTestId("validator-textarea")).toHaveValue(validAppText);
    await expect(page.getByTestId("validator-result")).toContainText(/Bestanden/i);
    await expect(page.getByTestId("peer-rubric-modal")).toContainText("1/4 Ja");

    // Gate 5 persists across goal switch
    await page
      .getByRole("group", { name: "Workshop-Ziel wählen" })
      .getByRole("button", { name: "Besser Prompten" })
      .click();
    await expect(page.getByRole("button", { name: /Nachweise/i })).toContainText("3/6");

    // Unlock Gate 2 & Gate 3 so passedCount >= 4 WITHOUT Gate 6 -> allCorePassed must STILL be false!
    await page.goto("/#/methods", { waitUntil: "networkidle" });
    await page.getByTestId("mark-methods-explored-btn").click();
    await page.goto("/#/stages", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /kein Vorwissen ergänzen/i }).click();
    await page.getByRole("button", { name: /Belege jede Aussage mit \(datei\.md\)/i }).click();
    await page.getByRole("button", { name: /Auswahl prüfen/i }).click();

    await page.goto("/#/paths", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: /Nachweise/i })).toContainText("5/6");

    // Gate 6 drawer jump opens Regel-Werkbank & Montag
    await page.getByRole("button", { name: /Nachweise/i }).click();
    const drawer = page.getByRole("dialog");
    await drawer.getByRole("button", { name: "Öffnen →" }).nth(5).click();
    await expect(page.getByTestId("byou-rule-builder")).toBeVisible();

    // Before Gate 6 passes, allCorePassed badge must NOT say "Workshop-Ziel validiert & nachgewiesen!"
    await expect(page.getByTestId("workshop-summary-export")).not.toContainText(
      "Workshop-Ziel validiert & nachgewiesen!"
    );

    // BYOU failing pillars & disabled Confirm when !ruleValidation.passed
    const builder = page.getByTestId("byou-rule-builder");
    const trapInput = builder.getByLabel(/Test-Fangfrage/i);
    await trapInput.fill("Kurz?");
    await expect(builder).toContainText("3/4 Säulen geprüft");
    await expect(page.getByTestId("byou-pillars-status")).toContainText("Nächster Schritt:");
    await expect(page.getByTestId("byou-confirm-btn")).toBeDisabled();

    const validTrap = "Wie viele Schneeleoparden und Euro Gebühr nennt die Quelle konkret?";
    await trapInput.fill(validTrap);
    await expect(builder).toContainText("4/4 Säulen geprüft");
    await expect(page.getByTestId("byou-confirm-btn")).toBeEnabled();
    await page.getByTestId("byou-confirm-btn").click();

    // Now Gate 4 AND Gate 6 passed -> allCorePassed badge appears!
    await expect(page.getByRole("button", { name: /Nachweise/i })).toContainText("6/6");
    await expect(page.getByTestId("workshop-summary-export")).toContainText(
      "Workshop-Ziel validiert & nachgewiesen!"
    );

    // Reload preserves rulebookSnapshot & ByouRuleBuilder fields
    await page.reload({ waitUntil: "networkidle" });
    await page.getByRole("tab", { name: "Regel-Werkbank & Montag" }).click();
    await expect(page.getByTestId("byou-rule-builder").getByLabel(/Test-Fangfrage/i)).toHaveValue(
      validTrap
    );
    await expect(page.getByTestId("workshop-summary-export")).toContainText(
      "Workshop-Ziel validiert & nachgewiesen!"
    );
  });

  test("R1 #3, #6, #9: Live-Check L1/L2 + lint_vault, DemoSimulator <code>, Battle empty exit, Clicker traps, L1->L2 eventOverlay isolation, L2 Warm-Up & Validator Banner", async ({
    page,
  }) => {
    await page.goto("/#/beamer", { waitUntil: "networkidle" });

    // Demo Tab 6: Live-Check L1 default BELEGT, "Eisbären haben weiße Haut." -> WIDERSPRUCH, lint_vault 0 orphans
    await page.keyboard.press("Shift+Digit6");
    await expect(page.getByText(/BELEGT · Direkt im Korpus gefunden/i)).toBeVisible();
    await page.getByLabel("Behauptung live prüfen").fill("Eisbären haben weiße Haut.");
    await page.getByRole("button", { name: "Live prüfen" }).click();
    await expect(page.getByText("WIDERSPRUCH ZUR QUELLE", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "lint_vault", exact: true }).click();
    await expect(page.getByText(/0 Orphans, 0 defekte Links/i)).toBeVisible();

    // Demo Tab 1: BeamerDemoSimulator renders <code>replay_outbox --dry-run</code> without raw backticks on L2
    await page.keyboard.press("Shift+Digit2");
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("ArrowRight");
    }
    // Exiting Demo Tab 2 (methods) via ArrowRight enters Demo Tab 3 (layers: "5 Ebenen")
    await expect(page.getByRole("tab", { name: /5 Ebenen/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    // Clicker traps: PageDown / ArrowRight in warmup (0), qr (3), outro (4) do NOT mutate phaseIdx
    for (const modeKey of ["0", "3", "4"]) {
      await page.keyboard.press(modeKey);
      await page.keyboard.press("PageDown");
      await page.keyboard.press("ArrowRight");
      await expect(page.getByText(/^1\/\d+$/).first()).toBeVisible();
    }

    // Mode 4 Prompt-Battle: clearing textarea exits green badge
    await page.getByRole("button", { name: /Showdown \/ Prompt-Battle/i }).click();
    const boxA = page.getByLabel("Output Tisch A · Browser (Web-Chat)");
    await expect(boxA).toBeVisible();
    await boxA.fill("");
    await expect(page.getByText("Noch kein Output — Antwort einfügen")).toBeVisible();

    // Customize L1 eventOverlay, then switch to L2 -> L1 overlay does NOT leak into L2
    await page.getByRole("button", { name: "Session-Overlay anpassen" }).click();
    await page.locator('label:has-text("Cluster / Gruppe") input').fill("L1-Custom-Cluster");
    await page.getByRole("button", { name: "Übernehmen" }).click();
    await expect(page.getByText("L1-Custom-Cluster").first()).toBeVisible();

    await page.locator("select").first().selectOption("context-engineering-projekt");
    await expect(page.getByText(/Context Engineering · Projekt/i).first()).toBeVisible({
      timeout: 10_000,
    });
    expect(await page.locator("body").innerText()).not.toContain("L1-Custom-Cluster");

    // L2 Warm-Up: native 70 % Prozess & Change, no +40 % L1 boxes, no Krypto-Wallet/50.000 spoilers
    await page.keyboard.press("0");
    await expect(page.getByText("70 % Prozess & Change")).toBeVisible();
    await expect(page.getByText("20 % Daten & Kontext")).toBeVisible();
    await expect(page.getByText("10 % Modellwahl")).toBeVisible();
    await expect(page.getByText(/\+40 % Qualität/)).toHaveCount(0);
    const warmupText = await page.locator("main").innerText();
    expect(warmupText).not.toMatch(/Krypto-Wallet|50\.000/i);

    // L2 Stage & scalePhases ("00–10 Min." -> "00–05 Min." on 30 Min. preset) + proportional Validator Banner
    await page.keyboard.press("1");
    await expect(page.getByText(/00–10 Min\./i).first()).toBeVisible();
    await page.getByRole("button", { name: "Session-Overlay anpassen" }).click();
    await page.getByRole("button", { name: "30 Min." }).click();
    await page.getByRole("button", { name: "Übernehmen" }).click();
    await expect(page.getByText(/00–05 Min\./i).first()).toBeVisible();

    // Phase 3 (12 Min. at 30 Min. preset): 30% threshold = 216s (3m36s). At 05:00 NOT visible, at 03:00 visible!
    await page.locator("footer button").nth(2).click();
    const subOneBtn = page.getByRole("button", { name: "1m abziehen" });
    for (let i = 0; i < 7; i++) await subOneBtn.click(); // 12:00 -> 05:00
    await expect(page.getByText(/Validator-Meilenstein/i)).toBeHidden();
    await subOneBtn.click();
    await subOneBtn.click(); // 05:00 -> 03:00
    await expect(page.getByText(/Validator-Meilenstein/i)).toBeVisible();

    // L2 Demo Tab 1: <code>replay_outbox --dry-run</code> rendered without raw backticks
    await page.keyboard.press("2");
    await page.keyboard.press("Shift+Digit1");
    await page.getByRole("button", { name: /Frage 1|Q1/i }).first().click();
    await page.keyboard.press("n");
    await page.keyboard.press("n");
    await expect(page.locator("code", { hasText: "replay_outbox --dry-run" }).first()).toBeVisible();
    expect(await page.locator("main").innerText()).not.toContain("`replay_outbox --dry-run`");

    // L2 Live-Check: 6h RTO & montags -> WIDERSPRUCH ZUR QUELLE, lint_vault catches 6h vs 4h RTO
    await page.keyboard.press("Shift+Digit6");
    await page.getByRole("button", { name: /Widerspruch \(6h RTO\)/i }).click();
    await expect(page.getByText("WIDERSPRUCH ZUR QUELLE", { exact: true })).toBeVisible();
    await page
      .getByLabel("Behauptung live prüfen")
      .fill("Das reguläre Wartungsfenster ist montags von 01:00 bis 04:00 Uhr.");
    await page.getByRole("button", { name: "Live prüfen" }).click();
    await expect(page.getByText("WIDERSPRUCH ZUR QUELLE", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "lint_vault", exact: true }).click();
    await expect(page.getByText(/lieferanten-mail-notiz nennt „6“/i)).toBeVisible();
  });

  test("R1 #6 & #7: Presenter cold-start (no #/beamer open) + /api/lan-info mock qrMode local default, persistence & NIC switch", async ({
    context,
    page,
  }) => {
    const lanPayload = {
      port: 3777,
      isLanBound: true,
      lanUrls: ["http://192.168.1.50:3777", "http://10.0.0.9:3777"],
      interfaces: [
        { address: "192.168.1.50", name: "Wi-Fi", kind: "lan" },
        { address: "10.0.0.9", name: "Ethernet", kind: "lan" },
      ],
    };

    await context.route("**/api/lan-info", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(lanPayload),
      })
    );

    // Cold-start Presenter Console WITHOUT #/beamer open
    await page.goto("/#/beamer-presenter", { waitUntil: "networkidle" });
    await page.keyboard.press("3");
    await page.keyboard.press("2");
    await page.keyboard.press("Shift+Digit6");
    await page.keyboard.press("1");
    await page.getByRole("button", { name: "30 Min." }).click();
    await page.getByRole("button", { name: "1m" }).nth(1).click();
    await page.keyboard.press("m");
    await expect(page.getByRole("button", { name: /Gong aktiv \(M\)/i })).toBeVisible();

    // Persists across Presenter reload, then #/beamer picks up state cleanly
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: /30 Min\./i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    const beamerPage = await context.newPage();
    await beamerPage.goto("/#/beamer", { waitUntil: "networkidle" });
    await expect(beamerPage.getByText("06:00").first()).toBeVisible({ timeout: 8000 });

    // Mode 3 QR defaults to Lokal / Offline-LAN with primary LAN IP, persists across reload & L2 switch, NIC selector switches URL
    await beamerPage.keyboard.press("3");
    await expect(beamerPage.getByRole("button", { name: "Lokal / Offline-LAN" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await expect(beamerPage.getByText("http://192.168.1.50:3777/#/")).toBeVisible();

    const nicSelect = beamerPage.getByLabel("Netzwerk-Adapter (LAN-IP) wählen");
    await nicSelect.selectOption("http://10.0.0.9:3777");
    await expect(beamerPage.getByText("http://10.0.0.9:3777/#/")).toBeVisible();

    await beamerPage.reload({ waitUntil: "networkidle" });
    await expect(beamerPage.getByText("http://10.0.0.9:3777/#/")).toBeVisible();

    await beamerPage.locator("select").first().selectOption("context-engineering-projekt");
    await expect(beamerPage.getByText(/Context Engineering · Projekt/i).first()).toBeVisible({
      timeout: 10_000,
    });
    await beamerPage.keyboard.press("3");
    await expect(
      beamerPage.getByText("http://10.0.0.9:3777/#/m/context-engineering-projekt")
    ).toBeVisible({ timeout: 10_000 });

    // Session neu starten resets cleanly
    await page.getByRole("button", { name: /Session neu starten/i }).click();
    await expect(beamerPage.getByRole("button", { name: /Stumm \(M\)/i })).toHaveAttribute(
      "aria-pressed",
      "false"
    );

    await beamerPage.close();
  });
});
