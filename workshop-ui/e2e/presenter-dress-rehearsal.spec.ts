import { test, expect } from "@playwright/test";

test.describe("Presenter Dress Rehearsal (#/beamer & #/beamer-presenter)", () => {
  test("supports chronological 1->5 flow, Daylight/Dark toggle, Gong M muted invariant, Speaker Notes (P), Cheat-Sheet (?), Overlay timeSlot + Duration scaling, Warm-Up, Demo q3->q4 reveal, Live-Check, QR Loopback warning + custom LAN URL, and inline module switch", async ({
    page,
  }) => {
    await page.goto("/#/beamer", { waitUntil: "networkidle" });

    // Chronological default on load: 1 Ankommen (QR-Code & Beitritt)
    await expect(page.getByTestId("beamer-room-badge")).toContainText(/ANKOMMEN/i);
    await expect(page.getByText(/https:\/\/etroxtaran\.github\.io\/CCF-ai-workshop\//)).toBeVisible();

    // Gong muted by default & Theme toggle (M / T inside settings popover + global hotkeys)
    const toolsBtn = page.getByRole("button", { name: "Einstellungen und Werkzeuge" });
    await toolsBtn.click();
    const muteBtn = page.getByRole("button", { name: /Stumm \(M\)|Gong aktiv \(M\)/i });
    await expect(muteBtn).toHaveAttribute("aria-pressed", "false");
    const themeBtn = page.getByRole("button", { name: /(Tageslicht|Dunkel)-Modus \(T\)/i });
    const initialAria = await themeBtn.getAttribute("aria-label");
    await toolsBtn.click(); // close popover before hotkey checks

    await page.keyboard.press("m");
    await toolsBtn.click();
    await expect(page.getByRole("button", { name: /Stumm \(M\)|Gong aktiv \(M\)/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await toolsBtn.click();
    await page.keyboard.press("m");

    await page.keyboard.press("t");
    await toolsBtn.click();
    expect(
      await page.getByRole("button", { name: /(Tageslicht|Dunkel)-Modus \(T\)/i }).getAttribute("aria-label")
    ).not.toBe(initialAria);
    await toolsBtn.click();
    await page.keyboard.press("t");

    // Speaker Notes toggle (P)
    await page.keyboard.press("p");
    await expect(page.getByTestId("beamer-speaker-notes")).toBeVisible();
    await page.keyboard.press("p");
    await expect(page.getByTestId("beamer-speaker-notes")).toBeHidden();

    // Shortcut Cheat-Sheet (?)
    await page.keyboard.press("?");
    await expect(page.getByTestId("beamer-shortcuts-dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("beamer-shortcuts-dialog")).toBeHidden();

    // 2: Warm-Up mode (key "2" or alias "0") renders 1 spoiler-free round
    await page.keyboard.press("2");
    await expect(page.getByTestId("beamer-room-badge")).toContainText(/WARM-UP/i);
    await expect(page.getByText(/BCG-Studie/i).first()).toBeVisible();
    await expect(page.getByText(/\+40 % Qualität/i).first()).toBeVisible();
    await expect(page.getByText(/−19 pp Risiko/i).first()).toBeVisible();
    await expect(page.getByText(/Two Truths & an AI Lie/i).first()).toBeVisible();
    await page.getByRole("button", { name: /Alle 3 auflösen/i }).click();
    await expect(page.getByText(/KI-Lüge \/ Halluzination/i).first()).toBeVisible();
    await expect(page.getByText(/Wahr · Belegt/i).first()).toBeVisible();

    // Step 4: Hands-On Sprint (Etappen-Timer + 5 Ziele)
    await page.keyboard.press("4");
    await expect(page.getByTestId("beamer-room-badge")).toContainText(/SELBST MACHEN/i);
    await expect(page.getByText(/Etappen-Timer/i)).toBeVisible();

    // Session Overlay inside Settings Popover: update timeSlot and apply 30 Min. preset scaling
    await toolsBtn.click();
    await page.getByRole("button", { name: "Session-Overlay anpassen" }).click();
    const timeSlotInput = page.locator('label:has-text("Zeitfenster") input');
    await timeSlotInput.fill("14:30–15:15");
    await page.getByRole("button", { name: "30 Min." }).click();
    await expect(page.getByRole("button", { name: "30 Min." })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Übernehmen" }).click();
    await expect(page.getByText("14:30–15:15").first()).toBeVisible();

    // M1-BEAMER-12: Wall-clock uses standard colon format (HH:MM Uhr), not HH.MM Uhr
    const footerClockText = await page.locator("footer").innerText();
    expect(footerClockText).toMatch(/\d{2}:\d{2}\s+Uhr/);
    expect(footerClockText).not.toMatch(/\d{2}\.\d{2}\s+Uhr/);

    // Phase navigation in Sprint (ArrowRight -> 2/3) & Step 3 Demo Subtab hotkey (Shift+Digit2 -> "4 Prompt-Methoden")
    await page.keyboard.press("ArrowRight");
    await expect(page.getByText(/2\/\d+/).first()).toBeVisible();
    await page.keyboard.press("Shift+Digit2");
    await expect(page.getByTestId("beamer-room-badge")).toContainText(/ZUSCHAUEN/i);
    await page.getByRole("button", { name: /Zusatz-Demos/i }).click();
    await expect(page.getByRole("tab", { name: /4 Prompt-Methoden/i })).toHaveAttribute("aria-selected", "true");
    await page.getByRole("button", { name: /Zusatz-Demos/i }).click();

    // Switch back to Demo Subtab 1 ("Kern-Demo: Stufe 1 → 2 → 3"):
    // Default Demo opens on q3 (Fangfrage) at Reveal 0/3; stepping past Reveal 3 advances to q4 at Reveal 0/3
    await page.keyboard.press("Shift+Digit1");
    await expect(page.getByText(/Frage 3 · Fangfrage/i).first()).toBeVisible();
    await expect(page.getByText("Reveal: 0/3")).toBeVisible();

    await page.keyboard.press("n");
    await page.keyboard.press("n");
    await page.keyboard.press("n");
    await expect(page.getByText("Reveal: 3/3")).toBeVisible();

    // Stepping past reveal 3 advances cleanly to q4 at revealStep = 0
    await page.keyboard.press("n");
    await expect(page.getByText(/Frage 4 · Steuerungs-/i).first()).toBeVisible();
    await expect(page.getByText("Reveal: 0/3")).toBeVisible();
    await expect(page.getByText(/Ignoriert lokalen Kontext/i)).toBeHidden();

    // Reveal q4 twice -> reveals 38 Zähne
    await page.keyboard.press("n");
    await page.keyboard.press("n");
    await expect(page.getByText(/38 Zähne/i).first()).toBeVisible();

    // Demo Tab 6 (Live-Check via Shift+Digit6) runs live verifyClaim and lintVault
    await page.keyboard.press("Shift+Digit6");
    await page.getByRole("button", { name: /Fangfrage \(0 Treffer\)/i }).click();
    await expect(page.getByText(/\[Nicht in Quelle\] · 0 Belege/i)).toBeVisible();
    await page.getByRole("button", { name: /Widerspruch \(38 Zähne\)/i }).click();
    await expect(page.getByText("WIDERSPRUCH ZUR QUELLE", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "lint_vault", exact: true }).click();
    await expect(page.getByText(/Zahlen-Widersprüche/i)).toBeVisible();
    await expect(page.getByText(/Verwaiste Artikel \(Orphans\)/i)).toBeVisible();
    await expect(page.getByText(/Defekte \[\[Wikilinks\]\]/i)).toBeVisible();

    // Inline module switch to L2 Kernbank -> wait for L2 mount, open Demo tab, select Q4 -> 2 Stunden <-> 4 Stunden
    const modSelect = page.locator("select").first();
    if (await modSelect.isVisible()) {
      await modSelect.selectOption("context-engineering-projekt");
      await expect(page.getByText(/Context Engineering · Projekt/i).first()).toBeVisible({ timeout: 10_000 });
      await page.getByRole("button", { name: /3\s*Demo/i }).click();
      await page.keyboard.press("Shift+Digit1");
      await page.getByRole("button", { name: /Frage 4|Q4/i }).first().click();
      await page.keyboard.press("n");
      await page.keyboard.press("n");
      await expect(page.getByText(/2 Stunden|4 Stunden/i).first()).toBeVisible({ timeout: 10_000 });

      // M1-BEAMER-02: L2 Phase 2 Stage cues must have zero L1 wildlife leakage
      await page.getByRole("button", { name: /4\s*Sprint/i }).click();
      await page.keyboard.press("ArrowRight");
      const l2Phase2Text = await page.locator("main").innerText();
      expect(l2Phase2Text).not.toMatch(/stufe-1-chaos|Schneeleopard|38 Zähne/i);

      // M1-BEAMER-08: MCP-Fluss 'Paket senden' displays visible response output
      await page.getByRole("button", { name: /3\s*Demo/i }).click();
      await page.keyboard.press("Shift+Digit5");
      await page.getByRole("button", { name: /Paket senden/i }).click();
      await expect(page.getByTestId("mcp-packet-response")).toBeVisible();
    }

    // Switch back to Step 1 (1 Ankommen) -> verify single hash URL, Loopback warning on 127.0.0.1, and custom LAN URL override
    await page.getByRole("button", { name: /1\s*Ankommen/i }).click();
    await expect(page.getByText(/https:\/\/etroxtaran\.github\.io\/CCF-ai-workshop\//)).toBeVisible();
    const bodyText = await page.locator("main").innerText();
    expect(bodyText).not.toMatch(/\/#\/.*#\/?/);

    await page.getByRole("button", { name: "Lokal / Offline-LAN" }).click();
    await expect(page.getByText(/http:\/\/127\.0\.0\.1:\d+|http:\/\/localhost/i)).toBeVisible();
    await expect(page.getByText(/Loopback-Adresse aktiv:/i)).toBeVisible();

    const customLanInput = page.getByLabel(/Benutzerdefinierte LAN-URL/i);
    await customLanInput.fill("http://192.168.178.42:3777/#/");
    await expect(page.getByText("http://192.168.178.42:3777/#/")).toBeVisible();
    await expect(page.getByText(/Loopback-Adresse aktiv:/i)).toBeHidden();
  });

  test("Dual-screen BroadcastChannel sync updates #/beamer live from #/beamer-presenter", async ({
    context,
    page,
  }) => {
    await page.goto("/#/beamer", { waitUntil: "networkidle" });
    await expect(page.getByTestId("beamer-room-badge")).toContainText(/ANKOMMEN/i);

    const presenterPage = await context.newPage();
    await presenterPage.goto("/#/beamer-presenter", { waitUntil: "networkidle" });

    // Presenter Console receives STATE_SNAPSHOT from #/beamer over BroadcastChannel
    await expect(presenterPage.getByText(/Live mit Beamer gekoppelt/i)).toBeVisible({
      timeout: 8000,
    });

    // QR view toggle (SET_QR_VIEW) from Presenter Console shows Intro Overview on #/beamer
    await presenterPage.getByRole("button", { name: /Kurz-Überblick & Obsidian/i }).click();
    await expect(page.getByTestId("beamer-intro-overview")).toBeVisible();
    await presenterPage.getByRole("button", { name: /QR-Code & Beitritt/i }).click();

    // Blank screen (B) command from Presenter Console toggles Blank Screen dialog on #/beamer
    await presenterPage.getByRole("button", { name: /Blank \(B\)/i }).first().click();
    await expect(page.getByRole("dialog", { name: /Fokus-Pause/i })).toBeVisible();
    await presenterPage.getByRole("button", { name: /Blank \(B\)/i }).first().click();
    await expect(page.getByRole("dialog", { name: /Fokus-Pause/i })).toBeHidden();

    // Mode switch to 4 · Sprint + Timer +1m command updates #/beamer timer live (10:00 -> 11:00)
    await presenterPage.getByRole("button", { name: /4\s*·?\s*Sprint/i }).click();
    await expect(page.getByText(/Etappen-Timer/i)).toBeVisible();
    await presenterPage.getByRole("button", { name: "1m hinzufügen" }).click();
    await expect(page.getByText("11:00").first()).toBeVisible();

    // Mode switch command from Presenter Console switches #/beamer to 5 · Abschluss live
    await presenterPage.getByRole("button", { name: /5\s*·?\s*Abschluss/i }).click();
    await expect(page.getByText(/Was nehmt ihr in den Montagmorgen mit\?/i)).toBeVisible();

    await presenterPage.close();
  });
});
