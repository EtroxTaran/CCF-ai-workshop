import fs from "node:fs";
import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "splitscreen", width: 720, height: 900 },
  { name: "laptop", width: 1280, height: 720 },
  { name: "beamer", width: 1920, height: 1080 },
];

const ROUTES = [
  { name: "app", hash: "#/" },
  { name: "hub", hash: "#/hub" },
  { name: "beamer", hash: "#/beamer" },
  { name: "beamer-presenter", hash: "#/beamer-presenter" },
  { name: "methods", hash: "#/methods" },
  { name: "stages", hash: "#/stages" },
  { name: "paths", hash: "#/paths" },
  { name: "module-l2", hash: "#/m/context-engineering-projekt" },
];

async function waitForRouteReady(page: Page, url: string) {
  await page.goto(url, { waitUntil: "networkidle" });
  await expect(page.locator("#root")).not.toBeEmpty();
  await expect(page.locator("#root")).not.toContainText(/wird geladen/i, { timeout: 10_000 });
  await page.locator("main, header").first().waitFor({ state: "visible", timeout: 8000 });
}

test.describe("Subpath (/CCF-ai-workshop/), responsive layouts, zero console/network errors, and axe-core a11y", () => {
  test("loads /CCF-ai-workshop/ routes cleanly with zero runtime/network errors", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedResponses: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("response", (res) => {
      if (res.status() >= 400) failedResponses.push(`${res.status()} ${res.url()}`);
    });

    for (const r of ROUTES) {
      await waitForRouteReady(page, `/CCF-ai-workshop/${r.hash}`);
    }

    expect(consoleErrors, `Console errors: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(pageErrors, `Page errors: ${pageErrors.join(" | ")}`).toEqual([]);
    expect(failedResponses, `Failed HTTP responses: ${failedResponses.join(" | ")}`).toEqual([]);
  });

  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow at ${vp.name} (${vp.width}x${vp.height}) across all ${ROUTES.length} routes`, async ({
      page,
    }) => {
      await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const r of ROUTES) {
        await waitForRouteReady(page, `/${r.hash}`);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        expect(
          overflow,
          `Horizontal overflow on ${r.hash} @ ${vp.width}x${vp.height}: ${overflow}px`
        ).toBeLessThanOrEqual(2);
      }

      if (vp.name === "mobile") {
        // M1-HUB-13 & M1-HUB-02: Hub progressbar has numeric aria-valuenow & mobile header fits cleanly
        await waitForRouteReady(page, "/#/hub");
        const firstBar = page.getByRole("progressbar").first();
        await expect(firstBar).toHaveAttribute("aria-valuenow", /^\d+$/);
        const headerOverflow = await page.evaluate(() => {
          const h = document.querySelector("header");
          return h ? h.scrollHeight - h.clientHeight : 0;
        });
        expect(headerOverflow).toBeLessThanOrEqual(2);
      }
    });
  }

  for (const r of ROUTES) {
    test(`axe-core accessibility check on ${r.hash} reports zero critical or serious violations`, async ({
      page,
    }) => {
      await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));
      await waitForRouteReady(page, `/${r.hash}`);
      const results = await new AxeBuilder({ page }).analyze();
      const blockers = results.violations.filter((v) =>
        ["critical", "serious"].includes(v.impact || "")
      );
      expect(
        blockers.map(
          (v) =>
            `${v.impact}: ${v.id} (${v.help}) [${v.nodes.map((n) => n.html.slice(0, 120)).join(" ; ")}]`
        ),
        `A11y violations on ${r.hash}`
      ).toEqual([]);
    });
  }

  test("1280x720 Beamer modes (1..5), Demo Reveal 3/3, and L2 Warm-Up have zero vertical or horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/#/beamer", { waitUntil: "networkidle" });
    await expect(page.getByTestId("beamer-room-badge")).toContainText(/ANKOMMEN/i);

    for (const key of ["1", "2", "3", "4", "5"]) {
      await page.keyboard.press(key);
      if (key === "3") {
        await page.keyboard.press("n");
        await page.keyboard.press("n");
        await page.keyboard.press("n");
      }
      await page.waitForTimeout(150);
      const dims = await page.evaluate(() => ({
        hOverflow: document.documentElement.scrollWidth - window.innerWidth,
        vOverflow: document.documentElement.scrollHeight - window.innerHeight,
      }));
      expect(dims.hOverflow, `Beamer mode ${key} horizontal overflow @ 1280x720`).toBeLessThanOrEqual(2);
      expect(dims.vOverflow, `Beamer mode ${key} vertical overflow @ 1280x720`).toBeLessThanOrEqual(2);
    }

    // L2 Warm-Up 3-card quiz layout at 1280x720
    await page.goto("/#/m/context-engineering-projekt/beamer", { waitUntil: "networkidle" });
    await expect(page.getByTestId("beamer-room-badge")).toContainText(/ANKOMMEN/i);
    await page.keyboard.press("2");
    await expect(page.getByRole("button", { name: /Alle 3 auflösen/i })).toBeVisible();
    const l2Dims = await page.evaluate(() => ({
      hOverflow: document.documentElement.scrollWidth - window.innerWidth,
      vOverflow: document.documentElement.scrollHeight - window.innerHeight,
    }));
    expect(l2Dims.hOverflow, "L2 Warm-Up horizontal overflow @ 1280x720").toBeLessThanOrEqual(2);
    expect(l2Dims.vOverflow, "L2 Warm-Up vertical overflow @ 1280x720").toBeLessThanOrEqual(2);
  });

  test("Malformed hash URLs recover cleanly without pageerror and GitHub Pages 404.html redirects /CCF-ai-workshop/beamer/", async ({
    browser,
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.addInitScript(() => localStorage.setItem("v7-ccf-tour-seen-v1", "1"));
    for (const badHash of ["/#/%E0%A4%A", "/#/m/%E0%A4%A"]) {
      await page.goto(badHash, { waitUntil: "networkidle" });
      await expect(page.locator("#root")).not.toBeEmpty();
      await expect(page.locator("main, header").first()).toBeVisible();
    }
    expect(pageErrors, `Unexpected pageerrors: ${pageErrors.join(" | ")}`).toEqual([]);

    // Simulate a first-time GitHub Pages visitor (no SW installed yet) hitting dist/404.html on /CCF-ai-workshop/beamer/
    const freshCtx = await browser.newContext({ serviceWorkers: "block" });
    const freshPage = await freshCtx.newPage();
    const failedAssetResponses: string[] = [];
    freshPage.on("response", (res) => {
      if (res.status() >= 400 && /\/assets\//.test(res.url())) {
        failedAssetResponses.push(`${res.status()} ${res.url()}`);
      }
    });
    const html404 = fs.readFileSync(path.resolve(process.cwd(), "dist", "404.html"), "utf8");
    await freshPage.route("**/CCF-ai-workshop/beamer/", (route) =>
      route.fulfill({ status: 404, contentType: "text/html; charset=utf-8", body: html404 })
    );
    await freshPage.goto("/CCF-ai-workshop/beamer/", { waitUntil: "networkidle" });
    await freshPage.unroute("**/CCF-ai-workshop/beamer/");

    await expect(freshPage).toHaveURL(/\/CCF-ai-workshop\/#\/beamer$/);
    await expect(freshPage.getByTestId("beamer-room-badge")).toBeVisible();
    expect(failedAssetResponses).toEqual([]);
    await freshCtx.close();
  });
});
