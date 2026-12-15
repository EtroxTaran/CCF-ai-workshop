import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Integrated virtual7 Master Web-Presentation (#/slides & #/beamer-presenter)", () => {
  test("All 39 slides across formats, Block-02 interactive visuals, R3 spoiler shield, Session Overlay & zero critical a11y defects", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#/slides", { waitUntil: "networkidle" });

    // Slide 01 starts neutral (virtual7, no CCF branding) in Standard format (24 slides)
    await expect(page.getByTestId("slide-card-01")).toBeVisible();
    await expect(page.getByTestId("slides-counter")).toContainText("Folie 01 · 1 / 24");

    // Format switches: Kompakt (10) -> Halbtag (32 incl. World Cafe & C1) -> Standard (24)
    await page.getByTestId("slides-format-kompakt").click();
    await expect(page.getByTestId("slides-counter")).toContainText("/ 10");

    await page.getByTestId("slides-format-halbtag").click();
    await expect(page.getByTestId("slides-counter")).toContainText("/ 32");

    await page.getByTestId("slides-format-standard").click();
    await expect(page.getByTestId("slides-counter")).toContainText("/ 24");

    // Session Overlay edits Slide 01 live and persists across reload
    await page.getByTestId("slides-open-overlay").click();
    await expect(page.getByTestId("slides-overlay-dialog")).toBeVisible();
    await page.getByTestId("overlay-input-team").fill("virtual7 Plattform-Team");
    await page.getByTestId("overlay-input-date").fill("15.12.2026");
    await page.getByTestId("overlay-save-btn").click();
    await expect(page.getByTestId("slide-card-01")).toContainText("virtual7 Plattform-Team");
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByTestId("slide-card-01")).toContainText("virtual7 Plattform-Team");

    // Navigate via Grid Overview to Block 02 interactive visuals (Slides 09, 10, 13, 15)
    for (const [slideId, visualTestId] of [
      ["09", "visual-tokens"],
      ["10", "visual-hallucination"],
      ["13", "visual-rag"],
      ["15", "visual-agent-calc"],
    ] as const) {
      await page.getByTestId("slides-toggle-grid").click();
      await page.getByTestId("slides-overview-grid").getByText(`Folie ${slideId}`).click();
      await expect(page.getByTestId(`slide-card-${slideId}`)).toBeVisible();
      await expect(page.getByTestId(visualTestId)).toBeVisible();
    }

    // Reserve toggle adds R1-R7; R3 starts shielded behind Spoiler-Schutz and unlocks cleanly
    await page.getByTestId("slides-toggle-reserve").click();
    await page.getByTestId("slides-toggle-grid").click();
    await page.getByTestId("slides-overview-grid").getByText("Folie R3").click();
    await expect(page.getByTestId("slide-card-R3")).toBeVisible();
    await expect(page.getByTestId("slides-r3-shield")).toBeVisible();
    await page.getByTestId("slides-r3-unlock").click();
    await expect(page.getByTestId("slides-r3-shield")).toHaveCount(0);
    await expect(page.getByTestId("slide-card-R3")).toContainText("42 Zähne");

    // Axe-core critical/serious a11y audit on #/slides
    const a11yResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    const severe = a11yResults.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );
    expect(severe, JSON.stringify(severe, null, 2)).toHaveLength(0);
  });

  test("BeamerPresenterPage Folien & Notizen tab renders synced slide deck & notes", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/#/beamer-presenter", { waitUntil: "networkidle" });

    await page.getByTestId("presenter-tab-slides").click();
    await expect(page.getByTestId("presenter-panel-slides")).toBeVisible();
    await expect(page.getByTestId("presenter-slide-item-01")).toBeVisible();

    await page.getByTestId("presenter-slide-item-10").click();
    await expect(page.getByTestId("presenter-panel-slides")).toContainText("[Nicht in Quelle]");
  });
});
