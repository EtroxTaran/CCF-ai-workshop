import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  TRACKED_PROJECT_FILES,
  USER_ONLY_CLIENTS,
  VALID_CLIENTS,
  buildConfigForClient,
  getTargetPath,
  getUserAntigravityConfigPath,
  getUserClaudeDesktopConfigPath,
  getUserOpencodeConfigPath,
  getUserVscodeConfigPath,
  getUserWindsurfConfigPath,
  isTrackedProjectFile,
  mergeCodexToml,
  mergeJsonConfig,
  removeConfigForClient,
  removeFromCodexToml,
  removeFromJsonConfig,
  resolveProjectRoot,
  stripJsonc,
} from "../../mcp-server/setup-client.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SETUP_SCRIPT = path.join(ROOT, "mcp-server", "setup-client.mjs");

test("setup-client --dry-run supports all 9 clients for default L1 and explicit --module L2", () => {
  assert.deepEqual(VALID_CLIENTS, [
    "claude",
    "claude-desktop",
    "opencode",
    "gemini",
    "antigravity",
    "codex",
    "vscode",
    "cursor",
    "windsurf",
  ]);

  const outL1 = execFileSync(
    process.execPath,
    [SETUP_SCRIPT, "--client", "all", "--scope", "user", "--dry-run"],
    { cwd: ROOT, encoding: "utf8" }
  );
  assert.match(outL1, /workshop-wildlife/);
  for (const clientHeader of [
    "=== CLAUDE (user) ===",
    "=== CLAUDE-DESKTOP (user) ===",
    "=== OPENCODE (user) ===",
    "=== GEMINI (user) ===",
    "=== ANTIGRAVITY (user) ===",
    "=== CODEX (user) ===",
    "=== VSCODE (user) ===",
    "=== CURSOR (user) ===",
    "=== WINDSURF (user) ===",
  ]) {
    assert.ok(outL1.includes(clientHeader), `Missing dry-run section: ${clientHeader}`);
  }
  assert.match(outL1, /Additional Options \(\.\.\.\) > MCP Servers/);
  assert.match(outL1, /mcp_config\.json/);
  assert.match(outL1, /claude_desktop_config\.json/);
  assert.match(outL1, /windsurf[/\\]mcp_config\.json/);

  const outL2 = execFileSync(
    process.execPath,
    [
      SETUP_SCRIPT,
      "--client",
      "all",
      "--module",
      "context-engineering-projekt",
      "--scope",
      "user",
      "--dry-run",
    ],
    { cwd: ROOT, encoding: "utf8" }
  );
  assert.match(outL2, /workshop-context-engineering-projekt/);
  assert.match(outL2, /"--module"/);
  assert.match(outL2, /"context-engineering-projekt"/);
});

test("setup-client OS path helpers resolve win32 (APPDATA), darwin, and linux (XDG_CONFIG_HOME & fallback)", () => {
  const winOpts = {
    platform: "win32",
    homeDir: "C:\\Users\\demo",
    env: { APPDATA: "C:\\Users\\demo\\AppData\\Roaming" },
    repoRoot: "C:\\repo",
  };
  assert.equal(
    getUserAntigravityConfigPath(winOpts),
    "C:\\Users\\demo\\.gemini\\config\\mcp_config.json"
  );
  assert.equal(
    getUserClaudeDesktopConfigPath(winOpts),
    "C:\\Users\\demo\\AppData\\Roaming\\Claude\\claude_desktop_config.json"
  );
  assert.equal(
    getUserWindsurfConfigPath(winOpts),
    "C:\\Users\\demo\\.codeium\\windsurf\\mcp_config.json"
  );
  assert.equal(
    getUserVscodeConfigPath(winOpts),
    "C:\\Users\\demo\\AppData\\Roaming\\Code\\User\\mcp.json"
  );
  assert.equal(
    getTargetPath("antigravity", "user", winOpts),
    "C:\\Users\\demo\\.gemini\\config\\mcp_config.json"
  );

  const macOpts = {
    platform: "darwin",
    homeDir: "/Users/demo",
    env: {},
    repoRoot: "/repo",
  };
  assert.equal(
    getUserClaudeDesktopConfigPath(macOpts),
    "/Users/demo/Library/Application Support/Claude/claude_desktop_config.json"
  );
  assert.equal(
    getUserVscodeConfigPath(macOpts),
    "/Users/demo/Library/Application Support/Code/User/mcp.json"
  );
  assert.equal(
    getUserAntigravityConfigPath(macOpts),
    "/Users/demo/.gemini/config/mcp_config.json"
  );

  const linuxXdgOpts = {
    platform: "linux",
    homeDir: "/home/demo",
    env: { XDG_CONFIG_HOME: "/home/demo/.xdg" },
    repoRoot: "/repo",
  };
  assert.equal(
    getUserClaudeDesktopConfigPath(linuxXdgOpts),
    "/home/demo/.xdg/Claude/claude_desktop_config.json"
  );
  assert.equal(
    getUserOpencodeConfigPath(linuxXdgOpts),
    "/home/demo/.xdg/opencode/opencode.json"
  );
  assert.equal(
    getUserVscodeConfigPath(linuxXdgOpts),
    "/home/demo/.xdg/Code/User/mcp.json"
  );

  const linuxDefaultOpts = {
    platform: "linux",
    homeDir: "/home/demo",
    env: {},
    repoRoot: "/repo",
  };
  assert.equal(
    getUserClaudeDesktopConfigPath(linuxDefaultOpts),
    "/home/demo/.config/Claude/claude_desktop_config.json"
  );
  assert.equal(
    getUserOpencodeConfigPath(linuxDefaultOpts),
    "/home/demo/.config/opencode/opencode.json"
  );

  // macOS must also respect XDG_CONFIG_HOME for OpenCode
  const macXdgOpts = {
    platform: "darwin",
    homeDir: "/Users/demo",
    env: { XDG_CONFIG_HOME: "/Users/demo/.xdg" },
    repoRoot: "/repo",
  };
  assert.equal(
    getUserOpencodeConfigPath(macXdgOpts),
    "/Users/demo/.xdg/opencode/opencode.json"
  );
  assert.equal(
    getUserOpencodeConfigPath(macOpts),
    "/Users/demo/.config/opencode/opencode.json"
  );
});

test("setup-client performs idempotent JSON and TOML merging in isolated temp dir and supports --node-bin", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ccf-setup-client-"));
  try {
    // JSON merge idempotency preserving existing unrelated server
    const jsonPath = path.join(tmpDir, "mcp_config.json");
    const initialJson = JSON.stringify(
      { mcpServers: { "existing-tool": { command: "python", args: ["tool.py"] } } },
      null,
      2
    );
    fs.writeFileSync(jsonPath, initialJson, "utf8");

    const pass1 = buildConfigForClient("antigravity", fs.readFileSync(jsonPath, "utf8"), "", {
      nodeBin: "/opt/node/bin/node",
    });
    fs.writeFileSync(jsonPath, pass1, "utf8");
    const pass2 = buildConfigForClient("antigravity", fs.readFileSync(jsonPath, "utf8"), "", {
      nodeBin: "/opt/node/bin/node",
    });
    assert.equal(pass2, pass1, "Repeated JSON merge must be idempotent");
    const parsedJson = JSON.parse(pass2);
    assert.deepEqual(parsedJson.mcpServers["existing-tool"], {
      command: "python",
      args: ["tool.py"],
    });
    assert.equal(parsedJson.mcpServers["workshop-wildlife"].command, "/opt/node/bin/node");

    // TOML merge idempotency preserving existing unrelated sections
    const tomlPath = path.join(tmpDir, "config.toml");
    const initialToml = [
      'model = "gpt-5"',
      "",
      "[mcp_servers.other_tool]",
      'command = "uvx"',
      'args = ["other"]',
      "",
    ].join("\n");
    fs.writeFileSync(tomlPath, initialToml, "utf8");

    const tomlPass1 = mergeCodexToml(fs.readFileSync(tomlPath, "utf8"), "", "/opt/node/bin/node");
    fs.writeFileSync(tomlPath, tomlPass1, "utf8");
    const tomlPass2 = mergeCodexToml(fs.readFileSync(tomlPath, "utf8"), "", "/opt/node/bin/node");
    assert.equal(tomlPass2, tomlPass1, "Repeated TOML merge must be idempotent");
    assert.match(tomlPass2, /\[mcp_servers\.other_tool\]/);
    assert.match(tomlPass2, /\[mcp_servers\.workshop-wildlife\]/);
    assert.equal((tomlPass2.match(/\[mcp_servers\.workshop-wildlife\]/g) || []).length, 1);

    // mergeJsonConfig extraTop preserves existing top-level keys
    const mergedOpenCode = mergeJsonConfig('{"theme":"dark"}', "mcp", "workshop-wildlife", { type: "local" }, {
      $schema: "https://opencode.ai/config.json",
    });
    const parsedOC = JSON.parse(mergedOpenCode);
    assert.equal(parsedOC.theme, "dark");
    assert.equal(parsedOC.$schema, "https://opencode.ai/config.json");

    // CLI --node-bin override (custom path & execPath)
    const customBinOut = execFileSync(
      process.execPath,
      [SETUP_SCRIPT, "--client", "antigravity", "--scope", "user", "--node-bin", "/custom/node", "--dry-run"],
      { cwd: ROOT, encoding: "utf8" }
    );
    assert.match(customBinOut, /"command": "\/custom\/node"/);

    const execPathOut = execFileSync(
      process.execPath,
      [SETUP_SCRIPT, "--client", "antigravity", "--scope", "user", "--node-bin=execPath", "--dry-run"],
      { cwd: ROOT, encoding: "utf8" }
    );
    assert.ok(execPathOut.includes(JSON.stringify(process.execPath)));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("setup-client USER_ONLY_CLIENTS skip cleanly under --client all --scope project and fail singly under --scope project", () => {
  assert.deepEqual([...USER_ONLY_CLIENTS].sort(), ["claude-desktop", "windsurf"]);

  // --client all --scope project --dry-run skips user-only clients cleanly with exit 0
  const allProject = spawnSync(
    process.execPath,
    [SETUP_SCRIPT, "--client", "all", "--scope", "project", "--dry-run"],
    { cwd: ROOT, encoding: "utf8" }
  );
  assert.equal(allProject.status, 0);
  for (const userOnly of USER_ONLY_CLIENTS) {
    assert.match(
      allProject.stdout,
      new RegExp(`Übersprungen — '${userOnly}' unterstützt nur --scope user`)
    );
  }

  // Single user-only client with --scope project exits with 1
  for (const userOnly of USER_ONLY_CLIENTS) {
    const single = spawnSync(
      process.execPath,
      [SETUP_SCRIPT, "--client", userOnly, "--scope", "project"],
      { cwd: ROOT, encoding: "utf8" }
    );
    assert.equal(single.status, 1, `${userOnly} --scope project must exit 1`);
    assert.match(single.stderr, /nur --scope user/);
  }
});

test("setup-client rejects invalid module slugs and safely skips tracked vault config", () => {
  const badMod = spawnSync(
    process.execPath,
    [SETUP_SCRIPT, "--client", "claude", "--module", "../evil", "--scope", "user", "--dry-run"],
    { cwd: ROOT, encoding: "utf8" }
  );
  assert.notEqual(badMod.status, 0);

  const vaultMcpPath = path.join(ROOT, "stufe-3-obsidian-vault", ".mcp.json");
  const before = fs.readFileSync(vaultMcpPath, "utf8");
  const trackedGuard = spawnSync(
    process.execPath,
    [SETUP_SCRIPT, "--client", "claude", "--scope", "project"],
    { cwd: path.join(ROOT, "stufe-3-obsidian-vault"), encoding: "utf8" }
  );
  assert.equal(trackedGuard.status, 0);
  assert.match(trackedGuard.stdout, /Übersprungen/);
  assert.equal(fs.readFileSync(vaultMcpPath, "utf8"), before);
});

test("setup-client handles JSONC comments/trailing commas and isolates broken client JSON under --client all", () => {
  const jsoncInput = [
    "{",
    "  // Line comment with URL https://example.com/a//b",
    '  "servers": {',
    '    "existing-http": {',
    '      "url": "https://example.com/*not-a-comment*/", // inline comment',
    "    },",
    "  },",
    "  /* Block comment",
    "     spanning lines */",
    "}",
  ].join("\n");

  const stripped = stripJsonc(jsoncInput);
  const parsedStripped = JSON.parse(stripped);
  assert.equal(
    parsedStripped.servers["existing-http"].url,
    "https://example.com/*not-a-comment*/"
  );

  const mergedVscode = buildConfigForClient("vscode", jsoncInput, "", {
    nodeBin: "/opt/node/bin/node",
  });
  const parsedVscode = JSON.parse(mergedVscode);
  assert.equal(
    parsedVscode.servers["existing-http"].url,
    "https://example.com/*not-a-comment*/"
  );
  assert.equal(parsedVscode.servers["workshop-wildlife"].command, "/opt/node/bin/node");

  // Error isolation across --client all
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), "ccf-setup-isolation-"));
  try {
    const appDataDir = path.join(tmpHome, "AppData", "Roaming");
    const brokenVscodePath =
      process.platform === "win32"
        ? path.join(appDataDir, "Code", "User", "mcp.json")
        : process.platform === "darwin"
          ? path.join(tmpHome, "Library", "Application Support", "Code", "User", "mcp.json")
          : path.join(tmpHome, ".config", "Code", "User", "mcp.json");
    fs.mkdirSync(path.dirname(brokenVscodePath), { recursive: true });
    fs.writeFileSync(brokenVscodePath, "{ broken json !!!", "utf8");

    const env = {
      ...process.env,
      HOME: tmpHome,
      USERPROFILE: tmpHome,
      APPDATA: appDataDir,
      XDG_CONFIG_HOME: path.join(tmpHome, ".config"),
    };
    const res = spawnSync(process.execPath, [SETUP_SCRIPT, "--client", "all", "--scope", "user"], {
      cwd: ROOT,
      env,
      encoding: "utf8",
    });
    assert.equal(res.status, 1, "Broken JSON in one client must exit 1 after reporting error");
    assert.match(res.stderr, /Fehler bei 'vscode'/);
    // Other clients must still be written cleanly!
    const antigravityCfg = path.join(tmpHome, ".gemini", "config", "mcp_config.json");
    assert.ok(fs.existsSync(antigravityCfg), "Antigravity config should still be written");
    const parsedAnti = JSON.parse(fs.readFileSync(antigravityCfg, "utf8"));
    assert.ok(parsedAnti.mcpServers["workshop-wildlife"]);
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }
});

test("setup-client mergeCodexToml removes quoted headers and nested subtables without orphans", () => {
  const existingToml = [
    'model = "gpt-5"',
    "",
    '[mcp_servers."workshop-wildlife"]',
    'command = "old-node"',
    'args = ["old.mjs"]',
    "",
    '[mcp_servers."workshop-wildlife".env]',
    'FOO = "bar"',
    "",
    "[mcp_servers.workshop-wildlife.timeouts]",
    "tool_timeout_sec = 30",
    "",
    '[mcp_servers."workshop-wildlife-2"]',
    'command = "keep-me"',
    "",
    "[mcp_servers.other_tool]",
    'command = "uvx"',
    "",
  ].join("\n");

  const merged = mergeCodexToml(existingToml, "", "/new/node");
  assert.doesNotMatch(merged, /old-node/);
  assert.doesNotMatch(merged, /FOO = "bar"/);
  assert.doesNotMatch(merged, /tool_timeout_sec/);
  assert.doesNotMatch(merged, /\[mcp_servers\."workshop-wildlife"\]/);
  assert.match(merged, /\[mcp_servers\."workshop-wildlife-2"\]/);
  assert.match(merged, /\[mcp_servers\.other_tool\]/);
  assert.equal((merged.match(/\[mcp_servers\.workshop-wildlife\]/g) || []).length, 1);
});

test("setup-client --scope project honors cwd/--dir and protects L2 module tracked files", () => {
  const l2Dir = path.join(ROOT, "modules", "context-engineering-projekt");
  for (const rel of [
    ".mcp.json",
    "opencode.json",
    path.join(".gemini", "settings.json"),
    path.join(".codex", "config.toml"),
    path.join(".vscode", "mcp.json"),
    path.join(".cursor", "mcp.json"),
  ]) {
    const full = path.join(l2Dir, rel);
    assert.ok(TRACKED_PROJECT_FILES.has(full), `Missing in TRACKED_PROJECT_FILES: ${full}`);
    assert.ok(isTrackedProjectFile(full), `isTrackedProjectFile should match ${full}`);
  }

  // Running inside L2 directory with --scope project must skip tracked file without --force
  const l2McpPath = path.join(l2Dir, ".mcp.json");
  const l2Before = fs.readFileSync(l2McpPath, "utf8");
  const l2Guard = spawnSync(
    process.execPath,
    [SETUP_SCRIPT, "--client", "claude", "--scope", "project"],
    { cwd: l2Dir, encoding: "utf8" }
  );
  assert.equal(l2Guard.status, 0);
  assert.match(l2Guard.stdout, /Übersprungen/);
  assert.equal(fs.readFileSync(l2McpPath, "utf8"), l2Before);

  // resolveProjectRoot falls back to ROOT outside repo and honors cwd inside repo
  assert.equal(resolveProjectRoot("", l2Dir, ROOT), l2Dir);
  assert.equal(resolveProjectRoot("", os.tmpdir(), ROOT), ROOT);

  // --dir overrides target project directory cleanly
  const tmpProj = fs.mkdtempSync(path.join(os.tmpdir(), "ccf-setup-proj-"));
  try {
    const res = spawnSync(
      process.execPath,
      [SETUP_SCRIPT, "--client", "claude", "--scope", "project", "--dir", tmpProj],
      { cwd: ROOT, encoding: "utf8" }
    );
    assert.equal(res.status, 0);
    const created = path.join(tmpProj, ".mcp.json");
    assert.ok(fs.existsSync(created));
    const parsed = JSON.parse(fs.readFileSync(created, "utf8"));
    assert.ok(parsed.mcpServers["workshop-wildlife"]);
  } finally {
    fs.rmSync(tmpProj, { recursive: true, force: true });
  }
});

test("setup-client detects Windows MSIX/Store Claude Desktop paths with proper precedence", () => {
  const tmpWin = fs.mkdtempSync(path.join(os.tmpdir(), "ccf-msix-win-"));
  try {
    const appData = path.join(tmpWin, "AppData", "Roaming");
    const localAppData = path.join(tmpWin, "AppData", "Local");
    const pkgDir = path.join(localAppData, "Packages", "Claude_pzs8sxrjxfjjc");
    const msixCfg = path.join(pkgDir, "LocalCache", "Roaming", "Claude", "claude_desktop_config.json");
    const stdCfg = path.join(appData, "Claude", "claude_desktop_config.json");

    const winOpts = {
      platform: "win32",
      homeDir: tmpWin,
      env: { APPDATA: appData, LOCALAPPDATA: localAppData },
      repoRoot: "C:\\repo",
    };

    // 1. Neither exists and no Packages/Claude_* dir -> standard path
    assert.equal(getUserClaudeDesktopConfigPath(winOpts), path.win32.normalize(stdCfg));

    // 2. MSIX package dir exists (fresh Store install, no config file yet) -> MSIX path
    fs.mkdirSync(pkgDir, { recursive: true });
    assert.equal(getUserClaudeDesktopConfigPath(winOpts), path.win32.normalize(msixCfg));

    // 3. Standard config exists on disk while MSIX config does not -> standard config preferred
    fs.mkdirSync(path.dirname(stdCfg), { recursive: true });
    fs.writeFileSync(stdCfg, "{}", "utf8");
    assert.equal(getUserClaudeDesktopConfigPath(winOpts), path.win32.normalize(stdCfg));

    // 4. Both exist -> existing MSIX config preferred
    fs.mkdirSync(path.dirname(msixCfg), { recursive: true });
    fs.writeFileSync(msixCfg, "{}", "utf8");
    assert.equal(getUserClaudeDesktopConfigPath(winOpts), path.win32.normalize(msixCfg));
  } finally {
    fs.rmSync(tmpWin, { recursive: true, force: true });
  }
});

test("setup-client supports Antigravity --scope project (.agents/mcp_config.json) and protects Stage-3 config", () => {
  const s3Antigravity = path.join(ROOT, "stufe-3-obsidian-vault", ".agents", "mcp_config.json");
  const l2Antigravity = path.join(
    ROOT,
    "modules",
    "context-engineering-projekt",
    ".agents",
    "mcp_config.json"
  );
  assert.ok(TRACKED_PROJECT_FILES.has(s3Antigravity));
  assert.ok(TRACKED_PROJECT_FILES.has(l2Antigravity));
  assert.ok(isTrackedProjectFile(s3Antigravity));

  const tmpProj = fs.mkdtempSync(path.join(os.tmpdir(), "ccf-antigravity-proj-"));
  try {
    assert.equal(
      getTargetPath("antigravity", "project", { repoRoot: tmpProj }),
      path.join(tmpProj, ".agents", "mcp_config.json")
    );
    const res = spawnSync(
      process.execPath,
      [SETUP_SCRIPT, "--client", "antigravity", "--scope", "project", "--dir", tmpProj],
      { cwd: ROOT, encoding: "utf8" }
    );
    assert.equal(res.status, 0);
    const cfgPath = path.join(tmpProj, ".agents", "mcp_config.json");
    assert.ok(fs.existsSync(cfgPath));
    const parsed = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
    assert.ok(parsed.mcpServers["workshop-wildlife"]);
  } finally {
    fs.rmSync(tmpProj, { recursive: true, force: true });
  }
});

test("setup-client --remove and --uninstall cleanly strip workshop entries from JSON and TOML", () => {
  // Unit-level JSON removal (preserves unrelated servers and supports targeted --module)
  const jsonInput = JSON.stringify(
    {
      mcpServers: {
        "existing-tool": { command: "uvx", args: ["other"] },
        "workshop-wildlife": { command: "node", args: ["server.mjs"] },
        "workshop-context-engineering-projekt": {
          command: "node",
          args: ["server.mjs", "--module", "context-engineering-projekt"],
        },
      },
    },
    null,
    2
  );
  const onlyL2 = removeFromJsonConfig(jsonInput, "mcpServers", "context-engineering-projekt");
  assert.equal(onlyL2.changed, true);
  assert.deepEqual(onlyL2.removedKeys, ["workshop-context-engineering-projekt"]);
  const parsedOnlyL2 = JSON.parse(onlyL2.text);
  assert.ok(parsedOnlyL2.mcpServers["existing-tool"]);
  assert.ok(parsedOnlyL2.mcpServers["workshop-wildlife"]);
  assert.equal(parsedOnlyL2.mcpServers["workshop-context-engineering-projekt"], undefined);

  const allJson = removeFromJsonConfig(jsonInput, "mcpServers");
  assert.equal(allJson.changed, true);
  assert.deepEqual(allJson.removedKeys, [
    "workshop-wildlife",
    "workshop-context-engineering-projekt",
  ]);
  const parsedAllJson = JSON.parse(allJson.text);
  assert.deepEqual(parsedAllJson.mcpServers, {
    "existing-tool": { command: "uvx", args: ["other"] },
  });

  // Unit-level TOML removal (strips quoted headers & subtables, preserves unrelated tables)
  const tomlInput = [
    'model = "gpt-5"',
    "",
    '[mcp_servers."workshop-wildlife"]',
    'command = "node"',
    'args = ["server.mjs"]',
    "",
    "[mcp_servers.workshop-wildlife.env]",
    'FOO = "bar"',
    "",
    "[mcp_servers.other_tool]",
    'command = "uvx"',
    "",
  ].join("\n");
  const removedToml = removeFromCodexToml(tomlInput);
  assert.equal(removedToml.changed, true);
  assert.deepEqual(removedToml.removedKeys, ["workshop-wildlife"]);
  assert.doesNotMatch(removedToml.text, /workshop-wildlife/);
  assert.doesNotMatch(removedToml.text, /FOO = "bar"/);
  assert.match(removedToml.text, /\[mcp_servers\.other_tool\]/);
  assert.match(removedToml.text, /model = "gpt-5"/);

  // OpenCode & VS Code schema removal
  const ocRemoved = removeConfigForClient(
    "opencode",
    JSON.stringify({ mcp: { "workshop-wildlife": { type: "local" }, keep: { type: "local" } } })
  );
  assert.equal(ocRemoved.changed, true);
  assert.deepEqual(JSON.parse(ocRemoved.text).mcp, { keep: { type: "local" } });

  const vsRemoved = removeConfigForClient(
    "vscode",
    JSON.stringify({ servers: { "workshop-wildlife": { type: "stdio" }, keep: { type: "stdio" } } })
  );
  assert.equal(vsRemoved.changed, true);
  assert.deepEqual(JSON.parse(vsRemoved.text).servers, { keep: { type: "stdio" } });

  // End-to-end CLI --remove / --uninstall / --dry-run / missing file
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), "ccf-setup-remove-"));
  try {
    const appDataDir = path.join(tmpHome, "AppData", "Roaming");
    const env = {
      ...process.env,
      HOME: tmpHome,
      USERPROFILE: tmpHome,
      APPDATA: appDataDir,
      LOCALAPPDATA: path.join(tmpHome, "AppData", "Local"),
      XDG_CONFIG_HOME: path.join(tmpHome, ".config"),
    };

    // Missing file skips gracefully with exit 0
    const missingRes = spawnSync(
      process.execPath,
      [SETUP_SCRIPT, "--client", "antigravity", "--scope", "user", "--remove"],
      { cwd: ROOT, env, encoding: "utf8" }
    );
    assert.equal(missingRes.status, 0);
    assert.match(missingRes.stdout, /existiert nicht/);

    // Write config with unrelated server + workshop-wildlife
    const antiPath = path.join(tmpHome, ".gemini", "config", "mcp_config.json");
    fs.mkdirSync(path.dirname(antiPath), { recursive: true });
    fs.writeFileSync(antiPath, jsonInput, "utf8");

    // --dry-run --remove must NOT modify the file
    const dryRes = spawnSync(
      process.execPath,
      [SETUP_SCRIPT, "--client", "antigravity", "--scope", "user", "--remove", "--dry-run"],
      { cwd: ROOT, env, encoding: "utf8" }
    );
    assert.equal(dryRes.status, 0);
    assert.match(dryRes.stdout, /Würde entfernen/);
    assert.equal(fs.readFileSync(antiPath, "utf8"), jsonInput);

    // --uninstall actually removes all workshop-* entries while preserving existing-tool
    const uninstRes = spawnSync(
      process.execPath,
      [SETUP_SCRIPT, "--client", "antigravity", "--scope", "user", "--uninstall"],
      { cwd: ROOT, env, encoding: "utf8" }
    );
    assert.equal(uninstRes.status, 0);
    assert.match(uninstRes.stdout, /Entfernt/);
    const afterJson = JSON.parse(fs.readFileSync(antiPath, "utf8"));
    assert.deepEqual(afterJson.mcpServers, {
      "existing-tool": { command: "uvx", args: ["other"] },
    });
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }
});
