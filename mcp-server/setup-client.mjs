#!/usr/bin/env node
/**
 * Zero-dependency MCP client configuration helper for the virtual7 CCF KI-Workshop.
 * Generates or safely merges absolute-path MCP server entries for local stdio usage.
 *
 * Usage:
 *   node mcp-server/setup-client.mjs --client <claude|claude-desktop|opencode|gemini|antigravity|codex|vscode|cursor|windsurf|all> [--scope user|project] [--dir <path>] [--module <slug>] [--node-bin <path>] [--remove|--uninstall] [--force] [--dry-run] [--print] [--help]
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
export const ABS_SERVER_PATH = path.resolve(__dirname, "server.mjs");
export const ABS_SERVER_TOML = ABS_SERVER_PATH.replace(/\\/g, "/");

const DEFAULT_MODULE_ID = "prompt-werkstatt-tierwelt";
const SAFE_SLUG_RE = /^[a-z0-9-]+$/;
export const VALID_CLIENTS = [
  "claude",
  "claude-desktop",
  "opencode",
  "gemini",
  "antigravity",
  "codex",
  "vscode",
  "cursor",
  "windsurf",
];
export const USER_ONLY_CLIENTS = new Set(["claude-desktop", "windsurf"]);
export const VALID_SCOPES = ["user", "project"];
export const TRACKED_PROJECT_FILES = new Set([
  path.join(REPO_ROOT, ".mcp.json"),
  path.join(REPO_ROOT, "opencode.json"),
  path.join(REPO_ROOT, ".gemini", "settings.json"),
  path.join(REPO_ROOT, ".codex", "config.toml"),
  path.join(REPO_ROOT, ".vscode", "mcp.json"),
  path.join(REPO_ROOT, ".cursor", "mcp.json"),
  path.join(REPO_ROOT, "stufe-3-obsidian-vault", ".mcp.json"),
  path.join(REPO_ROOT, "stufe-3-obsidian-vault", "opencode.json"),
  path.join(REPO_ROOT, "stufe-3-obsidian-vault", ".gemini", "settings.json"),
  path.join(REPO_ROOT, "stufe-3-obsidian-vault", ".codex", "config.toml"),
  path.join(REPO_ROOT, "stufe-3-obsidian-vault", ".vscode", "mcp.json"),
  path.join(REPO_ROOT, "stufe-3-obsidian-vault", ".cursor", "mcp.json"),
  path.join(REPO_ROOT, "stufe-3-obsidian-vault", ".agents", "mcp_config.json"),
  path.join(REPO_ROOT, "modules", "context-engineering-projekt", ".mcp.json"),
  path.join(REPO_ROOT, "modules", "context-engineering-projekt", "opencode.json"),
  path.join(REPO_ROOT, "modules", "context-engineering-projekt", ".gemini", "settings.json"),
  path.join(REPO_ROOT, "modules", "context-engineering-projekt", ".codex", "config.toml"),
  path.join(REPO_ROOT, "modules", "context-engineering-projekt", ".vscode", "mcp.json"),
  path.join(REPO_ROOT, "modules", "context-engineering-projekt", ".cursor", "mcp.json"),
  path.join(REPO_ROOT, "modules", "context-engineering-projekt", ".agents", "mcp_config.json"),
]);

function normalizeTrackedPath(filePath) {
  const resolved = path.resolve(filePath);
  return process.platform === "win32" ? resolved.toLowerCase() : resolved;
}

const NORMALIZED_TRACKED_PROJECT_FILES = new Set(
  [...TRACKED_PROJECT_FILES].map((p) => normalizeTrackedPath(p))
);

export function isTrackedProjectFile(filePath) {
  return NORMALIZED_TRACKED_PROJECT_FILES.has(normalizeTrackedPath(filePath));
}

export function resolveProjectRoot(dirArg = "", cwd = process.cwd(), repoRoot = REPO_ROOT) {
  const cleanDir = String(dirArg || "").trim();
  if (cleanDir) {
    return path.resolve(cwd, cleanDir);
  }
  const resolvedCwd = path.resolve(cwd);
  const resolvedRepo = path.resolve(repoRoot);
  const rel = path.relative(resolvedRepo, resolvedCwd);
  if (rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel))) {
    return resolvedCwd;
  }
  return resolvedRepo;
}

export function serverKeyForModule(moduleSlug = "") {
  const clean = String(moduleSlug || "").trim();
  if (!clean || clean === DEFAULT_MODULE_ID) return "workshop-wildlife";
  return `workshop-${clean}`;
}

export function printHelp() {
  console.log(`
Workshop MCP Setup Helper (workshop-wildlife)
Verwendung:
  node mcp-server/setup-client.mjs --client <${VALID_CLIENTS.join("|")}|all> [Optionen]

Optionen:
  --client <name>    Ziel-Client: ${VALID_CLIENTS.join(", ")} oder all
  --scope <scope>    Konfigurations-Ebene: user (Standard – gilt global ohne Git-Änderung) oder project
                     Hinweis: claude-desktop und windsurf unterstützen nur --scope user
  --dir <path>       Optional: Zielverzeichnis für --scope project (Standard: aktuelles Verzeichnis im Repo, sonst Repo-Root)
  --module <slug>    Optional: Themen-Modul (z. B. context-engineering-projekt)
  --node-bin <path>  Optional: Node.js-Binary (Standard: node; ohne Wert oder 'execPath' nutzt aktuelles Node-Binary; empfohlen für macOS GUI-Apps)
  --remove           Entfernt den Workshop-MCP-Eintrag (oder alle workshop-*-Einträge ohne --module); Alias: --uninstall
  --uninstall        Alias für --remove
  --force            Erlaubt das Überschreiben bereits eingecheckter Projekt-Konfigurationen
  --dry-run          Zeigt Zielpfad und erzeugte/entfernte Konfiguration ohne Schreiben
  --print            Gibt nur die Konfigurationen aus (kein Dateizugriff)
  --help, -h         Zeigt diese Hilfe

Client-Hinweise:
  - Google Antigravity: --scope user -> ~/.gemini/config/mcp_config.json | --scope project -> .agents/mcp_config.json (UI: Additional Options (...) > MCP Servers)
  - Claude Desktop (Windows): erkennt automatisch MSIX/Store-Pfad (%LOCALAPPDATA%\\Packages\\Claude_*\\LocalCache\\Roaming\\Claude\\claude_desktop_config.json) und Standard-Installer (%APPDATA%\\Claude\\claude_desktop_config.json)
  - Cloud-SaaS (ChatGPT Web, Claude.ai Web, Google Gemini, M365 Copilot): kein lokales stdio-MCP; nutze Knowledge Folder / Remote MCP

Absoluter Server-Pfad:
  ${ABS_SERVER_PATH}
`);
}

export function parseArgs(argv) {
  const opts = {
    client: "",
    scope: "user",
    dir: "",
    module: "",
    nodeBin: "node",
    remove: false,
    force: false,
    dryRun: false,
    printOnly: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--remove" || arg === "--uninstall") {
      opts.remove = true;
    } else if (arg === "--force") {
      opts.force = true;
    } else if (arg === "--dry-run") {
      opts.dryRun = true;
    } else if (arg === "--print") {
      opts.printOnly = true;
    } else if (arg === "--client" && i + 1 < argv.length) {
      opts.client = argv[++i].toLowerCase();
    } else if (arg.startsWith("--client=")) {
      opts.client = arg.slice("--client=".length).toLowerCase();
    } else if (arg === "--scope" && i + 1 < argv.length) {
      opts.scope = argv[++i].toLowerCase();
    } else if (arg.startsWith("--scope=")) {
      opts.scope = arg.slice("--scope=".length).toLowerCase();
    } else if (arg === "--dir" && i + 1 < argv.length) {
      opts.dir = argv[++i];
    } else if (arg.startsWith("--dir=")) {
      opts.dir = arg.slice("--dir=".length);
    } else if (arg === "--module" && i + 1 < argv.length) {
      opts.module = argv[++i].toLowerCase();
    } else if (arg.startsWith("--module=")) {
      opts.module = arg.slice("--module=".length).toLowerCase();
    } else if (arg === "--node-bin") {
      if (i + 1 < argv.length && !argv[i + 1].startsWith("-")) {
        const val = argv[++i].trim();
        opts.nodeBin = !val || val === "execPath" ? process.execPath : val;
      } else {
        opts.nodeBin = process.execPath;
      }
    } else if (arg.startsWith("--node-bin=")) {
      const val = arg.slice("--node-bin=".length).trim();
      opts.nodeBin = !val || val === "execPath" ? process.execPath : val;
    } else {
      throw new Error(`Unbekanntes Argument: ${arg}`);
    }
  }
  return opts;
}

function resolvePathEnv(options = {}) {
  const platform = options.platform || process.platform;
  const home = options.homeDir || os.homedir();
  const env = options.env || process.env;
  const repoRoot = options.projectDir || options.repoRoot || REPO_ROOT;
  const p = platform === "win32" ? path.win32 : path.posix;
  return { platform, home, env, repoRoot, p };
}

export function getUserVscodeConfigPath(options = {}) {
  const { platform, home, env, p } = resolvePathEnv(options);
  if (platform === "win32") {
    const appData = env.APPDATA || p.join(home, "AppData", "Roaming");
    return p.join(appData, "Code", "User", "mcp.json");
  }
  if (platform === "darwin") {
    return p.join(home, "Library", "Application Support", "Code", "User", "mcp.json");
  }
  const xdg = env.XDG_CONFIG_HOME || p.join(home, ".config");
  return p.join(xdg, "Code", "User", "mcp.json");
}

export function getUserClaudeDesktopConfigPath(options = {}) {
  const { platform, home, env, p } = resolvePathEnv(options);
  const fsImpl = options.fs || fs;
  if (platform === "win32") {
    const appData = env.APPDATA || p.join(home, "AppData", "Roaming");
    const standardPath = p.join(appData, "Claude", "claude_desktop_config.json");
    const localAppData = env.LOCALAPPDATA || p.join(home, "AppData", "Local");
    const joinFs = localAppData.startsWith("/") ? path.posix : p;
    const packagesDir = joinFs.join(localAppData, "Packages");
    const msixPairs = [];
    try {
      if (fsImpl.existsSync(packagesDir)) {
        const entries = fsImpl
          .readdirSync(packagesDir, { withFileTypes: true })
          .filter((entry) => {
            const name = typeof entry === "string" ? entry : entry.name;
            const isDir = typeof entry === "string" ? true : entry.isDirectory();
            return isDir && /^Claude_/i.test(name);
          })
          .map((entry) => (typeof entry === "string" ? entry : entry.name))
          .sort();
        for (const pkgName of entries) {
          msixPairs.push({
            returnPath: p.join(
              localAppData,
              "Packages",
              pkgName,
              "LocalCache",
              "Roaming",
              "Claude",
              "claude_desktop_config.json"
            ),
            probePath: joinFs.join(
              packagesDir,
              pkgName,
              "LocalCache",
              "Roaming",
              "Claude",
              "claude_desktop_config.json"
            ),
          });
        }
      }
    } catch {
      // Ignore unreadable Packages directory and fall back cleanly
    }
    for (const pair of msixPairs) {
      try {
        if (fsImpl.existsSync(pair.probePath)) {
          return pair.returnPath;
        }
      } catch {
        // ignore
      }
    }
    const standardProbe = appData.startsWith("/")
      ? path.posix.join(appData, "Claude", "claude_desktop_config.json")
      : standardPath;
    try {
      if (fsImpl.existsSync(standardProbe)) {
        return standardPath;
      }
    } catch {
      // ignore
    }
    if (msixPairs.length > 0) {
      return msixPairs[0].returnPath;
    }
    return standardPath;
  }
  if (platform === "darwin") {
    return p.join(home, "Library", "Application Support", "Claude", "claude_desktop_config.json");
  }
  const xdg = env.XDG_CONFIG_HOME || p.join(home, ".config");
  return p.join(xdg, "Claude", "claude_desktop_config.json");
}

export function getUserAntigravityConfigPath(options = {}) {
  const { home, p } = resolvePathEnv(options);
  return p.join(home, ".gemini", "config", "mcp_config.json");
}

export function getUserWindsurfConfigPath(options = {}) {
  const { home, p } = resolvePathEnv(options);
  return p.join(home, ".codeium", "windsurf", "mcp_config.json");
}

export function getUserOpencodeConfigPath(options = {}) {
  const { platform, home, env, p } = resolvePathEnv(options);
  const baseConfig =
    (platform === "linux" || platform === "darwin") && env.XDG_CONFIG_HOME
      ? env.XDG_CONFIG_HOME
      : p.join(home, ".config");
  return p.join(baseConfig, "opencode", "opencode.json");
}

export function getTargetPath(client, scope = "user", options = {}) {
  const { home, repoRoot, p } = resolvePathEnv(options);
  if (scope === "project" && USER_ONLY_CLIENTS.has(client)) {
    throw new Error(`Client '${client}' unterstützt nur --scope user (kein Projekt-Config-Format).`);
  }
  if (client === "claude") {
    return scope === "user"
      ? p.join(home, ".claude.json")
      : p.join(repoRoot, ".mcp.json");
  }
  if (client === "claude-desktop") {
    return getUserClaudeDesktopConfigPath(options);
  }
  if (client === "opencode") {
    return scope === "user"
      ? getUserOpencodeConfigPath(options)
      : p.join(repoRoot, "opencode.json");
  }
  if (client === "gemini") {
    return scope === "user"
      ? p.join(home, ".gemini", "settings.json")
      : p.join(repoRoot, ".gemini", "settings.json");
  }
  if (client === "antigravity") {
    return scope === "user"
      ? getUserAntigravityConfigPath(options)
      : p.join(repoRoot, ".agents", "mcp_config.json");
  }
  if (client === "codex") {
    return scope === "user"
      ? p.join(home, ".codex", "config.toml")
      : p.join(repoRoot, ".codex", "config.toml");
  }
  if (client === "vscode") {
    return scope === "user"
      ? getUserVscodeConfigPath(options)
      : p.join(repoRoot, ".vscode", "mcp.json");
  }
  if (client === "cursor") {
    return scope === "user"
      ? p.join(home, ".cursor", "mcp.json")
      : p.join(repoRoot, ".cursor", "mcp.json");
  }
  if (client === "windsurf") {
    return getUserWindsurfConfigPath(options);
  }
  throw new Error(`Unbekannter Client: ${client}`);
}

export function stripJsonc(text) {
  const src = String(text || "").replace(/^\uFEFF/, "");
  let noComments = "";
  let inString = false;
  let escaped = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    const next = src[i + 1];
    if (inString) {
      noComments += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      noComments += ch;
      continue;
    }
    if (ch === "/" && next === "/") {
      i += 2;
      while (i < src.length && src[i] !== "\n" && src[i] !== "\r") {
        i++;
      }
      if (i < src.length) {
        noComments += src[i];
      }
      continue;
    }
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) {
        i++;
      }
      if (i < src.length) {
        i += 1;
      }
      continue;
    }
    noComments += ch;
  }

  let out = "";
  inString = false;
  escaped = false;
  for (let i = 0; i < noComments.length; i++) {
    const ch = noComments[i];
    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }
    if (ch === ",") {
      let j = i + 1;
      while (j < noComments.length && /\s/.test(noComments[j])) {
        j++;
      }
      if (noComments[j] === "}" || noComments[j] === "]") {
        continue;
      }
    }
    out += ch;
  }
  return out;
}

export function mergeJsonConfig(existingText, rootKey, entryKey, entryValue, extraTop = {}) {
  let obj = {};
  const cleaned = stripJsonc(existingText);
  if (cleaned.trim()) {
    obj = JSON.parse(cleaned);
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
      throw new Error("Bestehende JSON-Konfiguration ist kein JSON-Objekt.");
    }
  }
  for (const [k, v] of Object.entries(extraTop)) {
    if (obj[k] === undefined) obj[k] = v;
  }
  const existingSection =
    obj[rootKey] && typeof obj[rootKey] === "object" && !Array.isArray(obj[rootKey])
      ? obj[rootKey]
      : {};
  obj[rootKey] = {
    ...existingSection,
    [entryKey]: entryValue,
  };
  return JSON.stringify(obj, null, 2) + "\n";
}

function advanceTomlMultilineState(line, initialDelim) {
  let multilineDelim = initialDelim;
  let inSingleLine = null;

  for (let i = 0; i < line.length; i++) {
    if (multilineDelim === '"""') {
      if (line[i] === "\\") {
        i += 1;
        continue;
      }
      if (line.startsWith('"""', i)) {
        let runLen = 3;
        while (runLen < 5 && line[i + runLen] === '"') {
          runLen += 1;
        }
        multilineDelim = null;
        i += runLen - 1;
      }
      continue;
    }

    if (multilineDelim === "'''") {
      if (line.startsWith("'''", i)) {
        let runLen = 3;
        while (runLen < 5 && line[i + runLen] === "'") {
          runLen += 1;
        }
        multilineDelim = null;
        i += runLen - 1;
      }
      continue;
    }

    if (inSingleLine === '"') {
      if (line[i] === "\\") {
        i += 1;
        continue;
      }
      if (line[i] === '"') {
        inSingleLine = null;
      }
      continue;
    }

    if (inSingleLine === "'") {
      if (line[i] === "'") {
        inSingleLine = null;
      }
      continue;
    }

    if (line[i] === "#") {
      break;
    }
    if (line.startsWith('"""', i)) {
      multilineDelim = '"""';
      i += 2;
    } else if (line.startsWith("'''", i)) {
      multilineDelim = "'''";
      i += 2;
    } else if (line[i] === '"') {
      inSingleLine = '"';
    } else if (line[i] === "'") {
      inSingleLine = "'";
    }
  }

  return multilineDelim;
}

function parseTomlTablePath(rawPath) {
  const segments = [];
  let current = "";
  let quote = null;
  let escaped = false;
  for (let i = 0; i < rawPath.length; i++) {
    const ch = rawPath[i];
    if (quote === '"') {
      if (escaped) {
        current += ch;
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }
    if (quote === "'") {
      if (ch === "'") {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === ".") {
      segments.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  segments.push(current.trim());
  return segments.filter((s) => s.length > 0);
}

export function mergeCodexToml(existingText, moduleSlug = "", nodeBin = "node") {
  const srvKey = serverKeyForModule(moduleSlug);
  const argsArr =
    moduleSlug && moduleSlug !== DEFAULT_MODULE_ID
      ? [ABS_SERVER_TOML, "--module", moduleSlug]
      : [ABS_SERVER_TOML];
  const tomlArgs = `args = ${JSON.stringify(argsArr)}`;
  const sectionBlock = [
    `[mcp_servers.${srvKey}]`,
    `command = ${JSON.stringify(nodeBin || "node")}`,
    tomlArgs,
  ].join("\n");

  if (!existingText || !existingText.trim()) {
    return sectionBlock + "\n";
  }

  // Remove existing [mcp_servers.<srvKey>] (bare or quoted) and any nested subtables (.env, .timeouts, etc.)
  const lines = existingText.split(/\r?\n/);
  const kept = [];
  let skipping = false;
  let multilineDelim = null;
  for (const line of lines) {
    const startedInMultiline = multilineDelim !== null;
    if (!startedInMultiline) {
      const trimmed = line.trim();
      const headerMatch = trimmed.match(/^(\[{1,2})\s*([^\[\]]+?)\s*(\]{1,2})\s*(?:#.*)?$/);
      if (headerMatch && headerMatch[1].length === headerMatch[3].length) {
        const isArrayTable = headerMatch[1] === "[[";
        const secName = headerMatch[2].trim();
        const segs = parseTomlTablePath(secName);
        if (
          !isArrayTable &&
          segs.length >= 2 &&
          segs[0] === "mcp_servers" &&
          segs[1] === srvKey
        ) {
          skipping = true;
          multilineDelim = advanceTomlMultilineState(line, multilineDelim);
          continue;
        }
        skipping = false;
      }
    }
    if (!skipping) {
      kept.push(line);
    }
    multilineDelim = advanceTomlMultilineState(line, multilineDelim);
  }

  const base = kept.join("\n").trimEnd();
  return (base ? base + "\n\n" : "") + sectionBlock + "\n";
}

export function buildConfigForClient(client, existingText = "", moduleSlug = "", options = {}) {
  const nodeBin = (typeof options === "string" ? options : options?.nodeBin) || "node";
  const srvKey = serverKeyForModule(moduleSlug);
  const serverArgs =
    moduleSlug && moduleSlug !== DEFAULT_MODULE_ID
      ? [ABS_SERVER_PATH, "--module", moduleSlug]
      : [ABS_SERVER_PATH];
  if (client === "opencode") {
    return mergeJsonConfig(
      existingText,
      "mcp",
      srvKey,
      {
        type: "local",
        command: [nodeBin, ...serverArgs],
        enabled: true,
      },
      { $schema: "https://opencode.ai/config.json" }
    );
  }
  if (client === "vscode") {
    return mergeJsonConfig(existingText, "servers", srvKey, {
      type: "stdio",
      command: nodeBin,
      args: serverArgs,
    });
  }
  if (client === "codex") {
    return mergeCodexToml(existingText, moduleSlug, nodeBin);
  }
  // claude, claude-desktop, gemini, antigravity, cursor, windsurf share mcpServers schema
  return mergeJsonConfig(existingText, "mcpServers", srvKey, {
    command: nodeBin,
    args: serverArgs,
  });
}

export function removeFromJsonConfig(existingText, rootKey, moduleSlug = "") {
  const cleaned = stripJsonc(existingText);
  if (!cleaned.trim()) {
    return { changed: false, removedKeys: [], text: existingText };
  }
  const obj = JSON.parse(cleaned);
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    throw new Error("Bestehende JSON-Konfiguration ist kein JSON-Objekt.");
  }
  const section = obj[rootKey];
  if (!section || typeof section !== "object" || Array.isArray(section)) {
    return { changed: false, removedKeys: [], text: existingText };
  }
  const targetKey = moduleSlug ? serverKeyForModule(moduleSlug) : "";
  const shouldRemove = moduleSlug
    ? (k) => k === targetKey
    : (k) => k.startsWith("workshop-");
  const removedKeys = Object.keys(section).filter(shouldRemove);
  if (removedKeys.length === 0) {
    return { changed: false, removedKeys: [], text: existingText };
  }
  const nextSection = { ...section };
  for (const key of removedKeys) {
    delete nextSection[key];
  }
  obj[rootKey] = nextSection;
  return {
    changed: true,
    removedKeys,
    text: JSON.stringify(obj, null, 2) + "\n",
  };
}

export function removeFromCodexToml(existingText, moduleSlug = "") {
  if (!existingText || !existingText.trim()) {
    return { changed: false, removedKeys: [], text: existingText };
  }
  const targetKey = moduleSlug ? serverKeyForModule(moduleSlug) : "";
  const shouldRemove = moduleSlug
    ? (k) => k === targetKey
    : (k) => k.startsWith("workshop-");

  const lines = existingText.split(/\r?\n/);
  const kept = [];
  const removedKeys = new Set();
  let skipping = false;
  let multilineDelim = null;

  for (const line of lines) {
    const startedInMultiline = multilineDelim !== null;
    if (!startedInMultiline) {
      const trimmed = line.trim();
      const headerMatch = trimmed.match(/^(\[{1,2})\s*([^\[\]]+?)\s*(\]{1,2})\s*(?:#.*)?$/);
      if (headerMatch && headerMatch[1].length === headerMatch[3].length) {
        const isArrayTable = headerMatch[1] === "[[";
        const secName = headerMatch[2].trim();
        const segs = parseTomlTablePath(secName);
        if (
          !isArrayTable &&
          segs.length >= 2 &&
          segs[0] === "mcp_servers" &&
          shouldRemove(segs[1])
        ) {
          skipping = true;
          removedKeys.add(segs[1]);
          multilineDelim = advanceTomlMultilineState(line, multilineDelim);
          continue;
        }
        skipping = false;
      }
    }
    if (!skipping) {
      kept.push(line);
    }
    multilineDelim = advanceTomlMultilineState(line, multilineDelim);
  }

  if (removedKeys.size === 0) {
    return { changed: false, removedKeys: [], text: existingText };
  }
  const nextRaw = kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return {
    changed: true,
    removedKeys: [...removedKeys],
    text: nextRaw ? nextRaw + "\n" : "",
  };
}

export function removeConfigForClient(client, existingText = "", moduleSlug = "") {
  if (client === "opencode") {
    return removeFromJsonConfig(existingText, "mcp", moduleSlug);
  }
  if (client === "vscode") {
    return removeFromJsonConfig(existingText, "servers", moduleSlug);
  }
  if (client === "codex") {
    return removeFromCodexToml(existingText, moduleSlug);
  }
  return removeFromJsonConfig(existingText, "mcpServers", moduleSlug);
}

export function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Fehler: ${err.message}`);
    printHelp();
    process.exit(1);
  }

  if (opts.help || !opts.client) {
    printHelp();
    process.exit(opts.help ? 0 : 1);
  }

  if (!VALID_SCOPES.includes(opts.scope)) {
    console.error(`Ungültiger --scope '${opts.scope}'. Erlaubt: ${VALID_SCOPES.join(", ")}`);
    process.exit(1);
  }

  if (opts.module) {
    if (!SAFE_SLUG_RE.test(opts.module)) {
      console.error(`Ungültiger --module Slug '${opts.module}'.`);
      process.exit(1);
    }
    const modManifest = path.join(REPO_ROOT, "modules", opts.module, "module.json");
    if (!fs.existsSync(modManifest)) {
      console.error(`Modul '${opts.module}' nicht gefunden unter modules/${opts.module}/module.json.`);
      process.exit(1);
    }
  }

  const clients =
    opts.client === "all"
      ? VALID_CLIENTS
      : VALID_CLIENTS.includes(opts.client)
        ? [opts.client]
        : null;

  if (!clients) {
    console.error(`Ungültiger --client '${opts.client}'. Erlaubt: ${VALID_CLIENTS.join(", ")}, all`);
    process.exit(1);
  }

  if (opts.scope === "project" && opts.client !== "all" && USER_ONLY_CLIENTS.has(opts.client)) {
    console.error(
      `Fehler: Client '${opts.client}' unterstützt nur --scope user (kein Projekt-Config-Format).`
    );
    process.exit(1);
  }

  const projectRoot =
    opts.scope === "project" ? resolveProjectRoot(opts.dir, process.cwd(), REPO_ROOT) : REPO_ROOT;
  let hadError = false;

  for (const client of clients) {
    if (opts.scope === "project" && USER_ONLY_CLIENTS.has(client)) {
      console.log(`=== ${client.toUpperCase()} (${opts.scope}) ===`);
      console.log(
        `Status: Übersprungen — '${client}' unterstützt nur --scope user (kein Projekt-Config-Format).\n`
      );
      continue;
    }

    const targetPath = getTargetPath(client, opts.scope, { repoRoot: projectRoot });
    console.log(`=== ${client.toUpperCase()} (${opts.scope}) ===`);
    console.log(`Pfad: ${targetPath}`);
    if (client === "antigravity") {
      console.log("UI-Hinweis: Additional Options (...) > MCP Servers");
    }

    try {
      if (opts.remove) {
        if (!fs.existsSync(targetPath)) {
          console.log("Status: Übersprungen — Konfigurationsdatei existiert nicht.\n");
          continue;
        }
        const existingText = fs.readFileSync(targetPath, "utf8");
        const removal = removeConfigForClient(client, existingText, opts.module);
        if (!removal.changed) {
          console.log("Status: Übersprungen — Kein passender Workshop-Eintrag gefunden.\n");
          continue;
        }
        if (opts.dryRun || opts.printOnly) {
          console.log(`(Würde entfernen: ${removal.removedKeys.join(", ")})`);
          console.log(removal.text ? removal.text.trimEnd() : "(Datei wäre leer)");
          console.log("");
          continue;
        }
        if (
          opts.scope === "project" &&
          isTrackedProjectFile(targetPath) &&
          !opts.force
        ) {
          console.log(
            "Status: Übersprungen — Projekt-Konfiguration ist bereits im Repo getrackt. Nutze --force zum Entfernen.\n"
          );
          continue;
        }
        fs.writeFileSync(targetPath, removal.text, "utf8");
        console.log(`Status: Entfernt (${removal.removedKeys.join(", ")}).\n`);
        continue;
      }

      const existingText =
        !opts.printOnly && fs.existsSync(targetPath)
          ? fs.readFileSync(targetPath, "utf8")
          : "";
      const nextText = buildConfigForClient(client, existingText, opts.module, {
        nodeBin: opts.nodeBin,
      });

      if (opts.dryRun || opts.printOnly) {
        console.log(nextText.trimEnd());
        console.log("");
        continue;
      }

      if (
        opts.scope === "project" &&
        isTrackedProjectFile(targetPath) &&
        !opts.force
      ) {
        console.log(
          "Status: Übersprungen — Projekt-Konfiguration ist bereits im Repo vorkonfiguriert. Nutze --scope user (empfohlen) oder --force.\n"
        );
        continue;
      }

      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.writeFileSync(targetPath, nextText, "utf8");
      console.log("Status: Gespeichert (bestehende Einträge erhalten).\n");
    } catch (err) {
      hadError = true;
      console.error(`Fehler bei '${client}' (${targetPath}): ${err.message}\n`);
    }
  }

  const guiClients = new Set(["claude-desktop", "antigravity", "windsurf", "cursor", "vscode"]);
  if (
    !opts.remove &&
    !opts.printOnly &&
    opts.nodeBin === "node" &&
    clients.some((c) => guiClients.has(c))
  ) {
    console.log(
      "Hinweis (macOS / GUI-Clients): Falls eine Desktop-/IDE-App 'node' nicht im System-PATH findet, erneut mit '--node-bin execPath' ausführen."
    );
  }

  if (hadError) {
    process.exit(1);
  }
}

const isDirectRun = (() => {
  if (!process.argv[1]) return false;
  try {
    return import.meta.url === pathToFileURL(fs.realpathSync(path.resolve(process.argv[1]))).href;
  } catch {
    return import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
  }
})();

if (isDirectRun) {
  main();
}
