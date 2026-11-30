import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

test("R1 #4: macOS Bash 3.2 safety and LF endings for start-workshop.sh & start-beamer.sh", () => {
  for (const name of ["start-workshop.sh", "start-beamer.sh"]) {
    const filePath = path.join(ROOT, name);
    const raw = fs.readFileSync(filePath, "utf8");

    // Must use LF line endings only
    assert.equal(raw.includes("\r\n"), false, `${name} must use LF line endings (no CRLF)`);
    assert.match(raw, /^#!\/usr\/bin\/env bash\nset -euo pipefail/m);

    // Must initialize NODE_ARGS non-empty before "${NODE_ARGS[@]}" for Bash 3.2 + set -u
    assert.match(raw, /NODE_ARGS=\("workshop-ui\/server\.mjs"\)/);
    assert.match(raw, /exec node "\$\{NODE_ARGS\[@\]\}"/);
    assert.match(raw, /LAN_MODE=0/);
    assert.match(raw, /LAN_HINT=""/);

    // Must NOT contain Bash 4+ constructs
    for (const bash4Pattern of [
      /\bdeclare\s+-A\b/,
      /\bmapfile\b/,
      /\breadarray\b/,
      /\$\{[a-zA-Z_][a-zA-Z0-9_]*[,^]{2}/,
    ]) {
      assert.equal(
        bash4Pattern.test(raw),
        false,
        `${name} contains Bash 4+ syntax matching ${bash4Pattern}`
      );
    }

    // Conditional live bash -n & no-dist dry-run when bash is available
    const syntaxCheck = spawnSync("bash", ["-n", name], { cwd: ROOT, encoding: "utf8" });
    if (!syntaxCheck.error || syntaxCheck.error.code !== "ENOENT") {
      // Ignore WSL without bash script support if status null, otherwise require 0
      if (syntaxCheck.status !== null) {
        assert.equal(
          syntaxCheck.status,
          0,
          `${name} failed 'bash -n': ${syntaxCheck.stderr || syntaxCheck.stdout}`
        );
      }
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ccf-sh-dry-"));
      try {
        fs.copyFileSync(filePath, path.join(tmpDir, name));
        const dryRun = spawnSync("bash", [`./${name}`], { cwd: tmpDir, encoding: "utf8" });
        if (!dryRun.error && dryRun.status !== null) {
          assert.equal(dryRun.status, 1, `${name} without dist should exit 1`);
          assert.match(dryRun.stdout + dryRun.stderr, /workshop-ui\/dist\/index\.html fehlt/);
          assert.doesNotMatch(dryRun.stdout, /LAN-Modus\s*: aktiv/);
        }
      } finally {
        try {
          fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
        } catch {
          // Ignore transient Windows/WSL handle lock on temp dir cleanup
        }
      }
    }
  }
});

test("R1 #7: Windows .bat launchers enforce CRLF, py -3 priority, port bind check, and dry-run behavior", () => {
  for (const name of ["start-workshop.bat", "start-beamer.bat"]) {
    const filePath = path.join(ROOT, name);
    const raw = fs.readFileSync(filePath, "utf8");

    assert.equal(raw.includes("\r\n"), true, `${name} must use CRLF line endings`);
    assert.equal(/(?<!\r)\n/.test(raw), false, `${name} must not have lone LF line endings`);

    const py3Idx = raw.indexOf("py -3");
    const pythonIdx = raw.indexOf("call python ");
    const python3Idx = raw.indexOf("call python3 ");
    assert.ok(py3Idx > 0 && pythonIdx > py3Idx && python3Idx > pythonIdx, `${name} must check py -3 before python and python3`);

    assert.match(raw, /127\.0\.0\.1/);
    assert.match(raw, /exclusive:\s*true/);
    assert.match(raw, /SO_EXCLUSIVEADDRUSE/);

    if (process.platform === "win32") {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ccf-bat-dry-"));
      try {
        fs.copyFileSync(filePath, path.join(tmpDir, name));
        const withoutLan = spawnSync("cmd.exe", ["/c", `${name} < nul`], {
          cwd: tmpDir,
          encoding: "utf8",
        });
        assert.equal(withoutLan.status, 1);
        assert.match(withoutLan.stdout, /\[FEHLER\] workshop-ui\\dist\\index\.html fehlt/);
        assert.doesNotMatch(withoutLan.stdout, /LAN-Modus\s*: aktiv/);

        const withLan = spawnSync("cmd.exe", ["/c", `${name} --lan < nul`], {
          cwd: tmpDir,
          encoding: "utf8",
        });
        assert.equal(withLan.status, 1);
        assert.match(withLan.stdout, /LAN-Modus\s*: aktiv/);
      } finally {
        try {
          fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
        } catch {
          // Ignore transient Windows/WSL handle lock on temp dir cleanup
        }
      }
    }
  }
});

test("R1 #8: GitHub workflows preserve 404.html, include ISOLATION_GUIDE.md, and verify PPTX after npm ci", () => {
  const deployPages = fs.readFileSync(path.join(ROOT, ".github", "workflows", "deploy-pages.yml"), "utf8");
  assert.match(deployPages, /404\.html/);
  assert.equal(/cp\s+workshop-ui\/dist\/index\.html\s+workshop-ui\/dist\/404\.html/.test(deployPages), false);
  assert.match(deployPages, /test -f workshop-ui\/dist\/404\.html/);
  assert.match(deployPages, /cmp -s workshop-ui\/dist\/index\.html workshop-ui\/dist\/404\.html/);

  const releaseOffline = fs.readFileSync(path.join(ROOT, ".github", "workflows", "release-offline.yml"), "utf8");
  assert.match(releaseOffline, /cp\s+docs\/ISOLATION_GUIDE\.md\s+offline-staging\/docs\/ISOLATION_GUIDE\.md/);
  assert.match(releaseOffline, /test -f "\$SMOKE_DIR\/docs\/ISOLATION_GUIDE\.md"/);
  assert.match(releaseOffline, /\/beamer\//);
  assert.match(releaseOffline, /build_presentation\.py --out/);
  assert.match(releaseOffline, /zipfile\.ZipFile/);

  const ciYml = fs.readFileSync(path.join(ROOT, ".github", "workflows", "ci.yml"), "utf8");
  const npmCiIdx = ciYml.indexOf("npm ci");
  const pptxBuildIdx = ciYml.indexOf("build_presentation.py --out");
  assert.ok(npmCiIdx > 0 && pptxBuildIdx > npmCiIdx, "ci.yml must run npm ci before PPTX freshness verification");
  assert.match(ciYml, /zipfile\.ZipFile/);
  assert.match(ciYml, /git diff --exit-code scripts\/legacy-export\/ workshop-ui\/public\/modules\//);
});

test("R1 #8: workshop-ui/public/sw.js handles passthrough, /api/lan-info offline JSON, cache-first /assets/*, and 503 non-undefined misses", async () => {
  const swPath = path.join(ROOT, "workshop-ui", "public", "sw.js");
  const swSrc = fs.readFileSync(swPath, "utf8");

  assert.match(swSrc, /\.\/modules\/context-engineering-projekt\/data\.json/);
  assert.match(swSrc, /\.\/modules\/context-engineering-projekt\/searchIndex\.json/);
  assert.doesNotMatch(swSrc, /["']\/(?!\/|\*)/); // no root-absolute asset strings

  const listeners = new Map();
  const store = new Map();
  const makeCache = () => ({
    add: async (u) => {
      store.set(u, new MockResponse(`cached:${u}`, { status: 200 }));
    },
    put: async (req, res) => {
      const k = typeof req === "string" ? req : req.url;
      store.set(k, res);
    },
  });
  class MockResponse {
    constructor(body, init = {}) {
      this.body = body;
      this.status = init.status ?? 200;
      this.ok = this.status >= 200 && this.status < 300;
      this.type = "basic";
      this.headers = init.headers || {};
    }
    clone() {
      return new MockResponse(this.body, { status: this.status, headers: this.headers });
    }
  }

  let fetchBehavior = async () => {
    throw new Error("offline");
  };

  const sandbox = {
    URL,
    Response: MockResponse,
    fetch: (req) => fetchBehavior(req),
    caches: {
      open: async () => makeCache(),
      keys: async () => ["old-cache", "v7-workshop-hub-shell-v5"],
      delete: async () => true,
      match: async (req) => {
        const key = typeof req === "string" ? req : req.url;
        if (store.has(key)) return store.get(key);
        const u = new URL(key, "https://example.test/CCF-ai-workshop/");
        if (u.pathname.endsWith("/index.html")) return store.get("./index.html");
        if (u.pathname.endsWith("/")) return store.get("./");
        return undefined;
      },
    },
    self: {
      location: { origin: "https://example.test" },
      skipWaiting: () => {},
      clients: { claim: async () => {} },
      addEventListener: (ev, fn) => listeners.set(ev, fn),
    },
  };

  vm.runInNewContext(swSrc, sandbox);

  // Trigger install so shell assets are cached
  const installPromises = [];
  listeners.get("install")({ waitUntil: (p) => installPromises.push(p) });
  await Promise.all(installPromises);
  assert.ok(store.has("./index.html"));

  const dispatchFetch = async (url, mode = "cors") => {
    let respondedPromise = null;
    listeners.get("fetch")({
      request: { method: "GET", url, mode },
      respondWith: (p) => {
        respondedPromise = p;
      },
    });
    return respondedPromise ? await respondedPromise : null;
  };

  // 1. /sw.js is not intercepted
  assert.equal(await dispatchFetch("https://example.test/CCF-ai-workshop/sw.js"), null);

  // 2. /api/lan-info offline returns 503 JSON and is NOT cached
  const apiRes = await dispatchFetch("https://example.test/api/lan-info");
  assert.equal(apiRes.status, 503);
  assert.equal(JSON.parse(apiRes.body).error, "offline");
  assert.equal(store.has("https://example.test/api/lan-info"), false);

  // 3. /assets/* offline miss returns 503 Response (never undefined)
  const missingAssetRes = await dispatchFetch("https://example.test/CCF-ai-workshop/assets/missing.js");
  assert.ok(missingAssetRes instanceof MockResponse);
  assert.equal(missingAssetRes.status, 503);

  // 4. /assets/* online hit caches and subsequent offline hit returns cached asset
  fetchBehavior = async () => new MockResponse("console.log(1)", { status: 200 });
  const liveAssetRes = await dispatchFetch("https://example.test/CCF-ai-workshop/assets/app-abc.js");
  assert.equal(liveAssetRes.status, 200);
  fetchBehavior = async () => {
    throw new Error("offline");
  };
  const cachedAssetRes = await dispatchFetch("https://example.test/CCF-ai-workshop/assets/app-abc.js");
  assert.equal(cachedAssetRes.status, 200);
  assert.equal(cachedAssetRes.body, "console.log(1)");

  // 5. navigate offline falls back to cached index.html
  const navRes = await dispatchFetch("https://example.test/CCF-ai-workshop/beamer", "navigate");
  assert.equal(navRes.status, 200);
  assert.equal(navRes.body, "cached:./index.html");

  // 6. non-navigate miss offline returns 503 Response (never undefined)
  const jsonMiss = await dispatchFetch("https://example.test/CCF-ai-workshop/modules/unknown/data.json");
  assert.ok(jsonMiss instanceof MockResponse);
  assert.equal(jsonMiss.status, 503);
});

test("R1 #8: workshop-ui/public/404.html redirects subpath, root, and fallback routes without ./assets/ refs", () => {
  const html404 = fs.readFileSync(path.join(ROOT, "workshop-ui", "public", "404.html"), "utf8");
  assert.doesNotMatch(html404, /\.\/assets\//);
  const scriptMatch = html404.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, "404.html must contain inline redirect script");

  const run404 = (pathname, search = "", hash = "") => {
    let replaced = null;
    const loc = {
      origin: "https://etroxtaran.github.io",
      pathname,
      search,
      hash,
      href: `https://etroxtaran.github.io${pathname}${search}${hash}`,
      replace: (target) => {
        replaced = target;
      },
    };
    vm.runInNewContext(scriptMatch[1], { window: { location: loc } });
    return replaced;
  };

  assert.equal(run404("/CCF-ai-workshop/beamer/"), "/CCF-ai-workshop/#/beamer");
  assert.equal(
    run404("/CCF-ai-workshop/m/context-engineering-projekt/beamer/", "?x=1"),
    "/CCF-ai-workshop/#/m/context-engineering-projekt/beamer?x=1"
  );
  assert.equal(run404("/beamer/"), "/#/beamer");
  assert.equal(run404("/CCF-ai-workshop/unknown"), "/CCF-ai-workshop/#/");
});
