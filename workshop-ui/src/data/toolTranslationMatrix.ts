import type { ToolMode } from "@/types/workshop";

export interface ToolTranslationRow {
  id: string;
  toolName: string;
  groupLabel: string;
  toolMode: ToolMode;
  systemRole: string;
  rulesGuardrails: string;
  knowledgeContext: string;
  toolsMcp: string;
  verification: string;
}

export type ToolTranslationEntry = ToolTranslationRow;

export function buildToolTranslationMatrix(stageFolders?: {
  stufe1?: string;
  stufe2?: string;
  stufe3?: string;
}): ToolTranslationRow[] {
  const stage2 = stageFolders?.stufe2 || "stufe-2-skills-guardrails";
  const stage3 = stageFolders?.stufe3 || "stufe-3-obsidian-vault";
  const isUnifiedModule = Boolean(
    stageFolders?.stufe2 && stageFolders.stufe2 === stageFolders.stufe3
  );

  const coworkKnowledge = isUnifiedModule
    ? `Lokaler Modul-Ordner (${stage3}/) direkt in Claude Desktop / Cowork`
    : stageFolders?.stufe2 || stageFolders?.stufe3
      ? `Lokaler Stufen-Ordner (z. B. ${stage2}/ oder ${stage3}/) in Cowork`
      : "Lokaler Stufen-Ordner (z. B. stufe-2/ oder stufe-3/) in Cowork";

  const antigravityGuardrails = isUnifiedModule
    ? "AGENTS.md + .agents/skills/ + Scope-Override pro Modul-Workspace"
    : "AGENTS.md + .agents/skills/ + Scope-Override pro Stufen-Workspace";

  const claudeCodeKnowledge = `cd ${stage3} + Progressive Disclosure über _index.md`;

  const codexGuardrails = isUnifiedModule
    ? "AGENTS.md + .agents/skills/ + Scope-Override pro Modul-Workspace"
    : "AGENTS.md + .agents/skills/ + Scope-Override pro Stufen-Ordner";

  const opencodeGuardrails = isUnifiedModule
    ? "AGENTS.md + .agents/skills/ + Guardrails im Modul-Ordner"
    : "AGENTS.md + .agents/skills/ + Guardrails im Stufen-Ordner";

  return [
    // Gruppe 1: Web-Chats & Enterprise-Hubs (5 Zeilen)
    {
      id: "chatgpt-web",
      toolName: "ChatGPT (Web)",
      groupLabel: "Web-Chats & Enterprise-Hubs",
      toolMode: "web",
      systemRole: "Custom Instructions oder Priming-Absatz am Chat-Start",
      rulesGuardrails: "Verbindliche Chat-Regeln + „[Nicht in Quelle]“ am Chat-Start",
      knowledgeContext: "Kompakt-Paket (<= 7.500 Z.) oder .md-Datei per „+“ hochladen",
      toolsMcp: "Canvas & Web-Suche (Cloud SaaS — kein lokales stdio-MCP)",
      verification: "Fangfrage + Output-Validator in Schritt 04",
    },
    {
      id: "claude-web",
      toolName: "Claude.ai (Web)",
      groupLabel: "Web-Chats & Enterprise-Hubs",
      toolMode: "web",
      systemRole: "Stil-Vorgabe oder System-Briefing in Nachricht 1",
      rulesGuardrails: "Quellenpflicht (datei.md) + Lücken-Verbot am Chat-Start",
      knowledgeContext: "Kompakt-Paket (<= 7.500 Z.) oder .md-Upload",
      toolsMcp: "Artifacts & Remote Connectors (Cloud SaaS — kein lokales stdio-MCP)",
      verification: "Fangfrage + Output-Validator in Schritt 04",
    },
    {
      id: "langdock-web",
      toolName: "Langdock (EU/Frankfurt)",
      groupLabel: "Web-Chats & Enterprise-Hubs",
      toolMode: "web",
      systemRole: "System-Prompt + Modellauswahl (EU/Frankfurt-Hosting im Firmen-Chat)",
      rulesGuardrails: "Strikte Quellenbindung + „[Nicht in Quelle]“ in Chat-Regeln",
      knowledgeContext: "Kompakt-Paket einfügen oder .md-Dateien im sicheren Chat anhängen",
      toolsMcp: "Langdock Integrations & Remote MCP (Cloud SaaS — kein lokales stdio-MCP)",
      verification: "Fangfrage + Output-Validator in Schritt 04",
    },
    {
      id: "m365-copilot",
      toolName: "M365 Copilot",
      groupLabel: "Web-Chats & Enterprise-Hubs",
      toolMode: "web",
      systemRole: "Rolle & Ziel im Prompt-Header (Enterprise Data Protection aktiv)",
      rulesGuardrails: "SharePoint-Oversharing-Check + explizite Quellenpflicht",
      knowledgeContext: "Hochgeladene .md-Dateien oder gezielt freigegebene M365-Dokumente",
      toolsMcp: "Graph Connectors / Copilot Studio (Cloud SaaS — kein lokales stdio-MCP)",
      verification: "Manuelle Belegprüfung + Output-Validator",
    },
    {
      id: "gemini-web",
      toolName: "Google Gemini",
      groupLabel: "Web-Chats & Enterprise-Hubs",
      toolMode: "web",
      systemRole: "Rollen- & Format-Briefing zu Gesprächsbeginn",
      rulesGuardrails: "Anti-Raten-Regeln + „[Nicht in Quelle]“ am Chat-Start",
      knowledgeContext: "Kompakt-Paket oder .md-Datei über „+“ hochladen",
      toolsMcp: "Canvas & Google Extensions (Cloud SaaS — kein lokales stdio-MCP)",
      verification: "Fangfrage + Output-Validator in Schritt 04",
    },

    // Gruppe 2: Desktop (lokal) & Cloud-Projects (4 Zeilen)
    {
      id: "claude-desktop-cowork",
      toolName: "Claude Desktop / Cowork (lokal)",
      groupLabel: "Desktop (lokal) & Cloud-Projects",
      toolMode: "desktop",
      systemRole: "Lokale Ordner-Anweisung + globale Desktop-Instruktion",
      rulesGuardrails: "AGENTS.md / CLAUDE.md + Skills direkt aus dem lokalen Ordner",
      knowledgeContext: coworkKnowledge,
      toolsMcp: "Optionaler lokaler stdio-MCP über claude_desktop_config.json",
      verification: "verify_claim + Fangfrage direkt im lokalen Ordner-Chat",
    },
    {
      id: "projects-chatgpt-claude",
      toolName: "ChatGPT / Claude Projects (Cloud SaaS)",
      groupLabel: "Desktop (lokal) & Cloud-Projects",
      toolMode: "desktop",
      systemRole: "Dauerhafte Project Instructions (System-Prompt im Browser)",
      rulesGuardrails: "Quellenpflicht & Lückenmarker fest in Instructions",
      knowledgeContext: "Project Knowledge (.md-Gesamtpaket einmal hochladen)",
      toolsMcp: "Canvas / Artifacts & Remote Connectors (Cloud SaaS — kein lokales stdio-MCP)",
      verification: "Fangfrage gegen Knowledge-Files + Output-Validator",
    },
    {
      id: "gemini-gems",
      toolName: "Gemini Gems (Cloud SaaS)",
      groupLabel: "Desktop (lokal) & Cloud-Projects",
      toolMode: "desktop",
      systemRole: "Gem-Systemanweisung als dauerhafte Rolle im Browser",
      rulesGuardrails: "Quellenpflicht & „[Nicht in Quelle]“ in Gem-Regeln",
      knowledgeContext: "Hochgeladene .md-Dateien im Gem-Wissensbereich",
      toolsMcp: "Canvas & Workspace-Tools (Cloud SaaS — kein lokales stdio-MCP)",
      verification: "Fangfrage + Output-Validator in Schritt 04",
    },
    {
      id: "langdock-assistants",
      toolName: "Langdock Assistants (EU/Frankfurt SaaS)",
      groupLabel: "Desktop (lokal) & Cloud-Projects",
      toolMode: "desktop",
      systemRole: "Assistant Instructions + Modellauswahl (EU-Compliance)",
      rulesGuardrails: "Verbindliche Leitplanken fest im Assistant gespeichert",
      knowledgeContext: "Langdock Knowledge Folder mit kuratiertem .md-Korpus",
      toolsMcp: "Langdock Actions & Remote MCP (Cloud SaaS — kein lokales stdio-MCP)",
      verification: "Fangfrage gegen Knowledge Folder + Output-Validator",
    },

    // Gruppe 3: Agentic IDEs & Editoren — AGENTS.md Standard (4 Zeilen)
    {
      id: "google-antigravity",
      toolName: "Google Antigravity",
      groupLabel: "Agentic IDEs & Editoren",
      toolMode: "ide",
      systemRole: "AGENTS.md (Standard) / GEMINI.md + Plan-/Execute-Modus",
      rulesGuardrails: antigravityGuardrails,
      knowledgeContext: "@-Dateireferenz, _index.md & [[Wikilinks]]",
      toolsMcp:
        "Lokaler stdio-MCP (~/.gemini/config/mcp_config.json / Additional Options > MCP Servers)",
      verification: "Built-in Preview, verify_claim & Output-Validator",
    },
    {
      id: "cursor",
      toolName: "Cursor",
      groupLabel: "Agentic IDEs & Editoren",
      toolMode: "ide",
      systemRole: "AGENTS.md (Standard) + .cursor/rules/",
      rulesGuardrails: "AGENTS.md-Workspace-Guardrails + .agents/skills/ im Projektordner",
      knowledgeContext: "@-Dateireferenz (@AGENTS.md, @_index.md)",
      toolsMcp: "Lokaler stdio-MCP über .cursor/mcp.json",
      verification: "verify_claim, Terminal-Tests & Output-Validator",
    },
    {
      id: "windsurf",
      toolName: "Windsurf",
      groupLabel: "Agentic IDEs & Editoren",
      toolMode: "ide",
      systemRole: "AGENTS.md (Standard) + .windsurf/rules/",
      rulesGuardrails: "AGENTS.md-Leitplanken & Workflows pro Ordner",
      knowledgeContext: "@-Dateireferenz + _index.md im Workspace",
      toolsMcp: "Lokaler stdio-MCP (~/.codeium/windsurf/mcp_config.json)",
      verification: "Cascade-Prüfung, verify_claim & Output-Validator",
    },
    {
      id: "vscode-copilot",
      toolName: "VS Code + GitHub Copilot",
      groupLabel: "Agentic IDEs & Editoren",
      toolMode: "ide",
      systemRole: "AGENTS.md (Standard) + .github/copilot-instructions.md",
      rulesGuardrails: "Instruktionen im Workspace + .agents/skills/",
      knowledgeContext: "Gezielte Dateireferenz (#file:AGENTS.md, #file:_index.md)",
      toolsMcp: "Lokaler stdio-MCP über .vscode/mcp.json",
      verification: "Live Preview, verify_claim & Output-Validator",
    },

    // Gruppe 4: CLI Code-Agents — AGENTS.md Standard (4 Zeilen)
    {
      id: "claude-code",
      toolName: "Claude Code",
      groupLabel: "CLI Code-Agents",
      toolMode: "agent",
      systemRole: "CLAUDE.md / AGENTS.md im aktuellen Arbeitsordner",
      rulesGuardrails: ".claude/skills/ + .agents/skills/ + Scope-Override",
      knowledgeContext: claudeCodeKnowledge,
      toolsMcp: "Lokaler stdio-MCP über .mcp.json (search_vault, verify_claim)",
      verification: "verify_claim + automatisierte Test-Suites",
    },
    {
      id: "codex-cli",
      toolName: "Codex CLI",
      groupLabel: "CLI Code-Agents",
      toolMode: "agent",
      systemRole: "AGENTS.md (Standard) im Workspace-Verzeichnis",
      rulesGuardrails: codexGuardrails,
      knowledgeContext: "Gezieltes Lesen über _index.md & [[Wikilinks]]",
      toolsMcp: "Lokaler stdio-MCP über .codex/config.toml",
      verification: "verify_claim + Shell-Checks",
    },
    {
      id: "opencode",
      toolName: "OpenCode",
      groupLabel: "CLI Code-Agents",
      toolMode: "agent",
      systemRole: "AGENTS.md (Standard) + Modellwahl via /connect (z. B. OpenRouter)",
      rulesGuardrails: opencodeGuardrails,
      knowledgeContext: "Ordner-Kontext + _index.md-Navigation",
      toolsMcp: "Lokaler stdio-MCP über opencode.json",
      verification: "verify_claim + Node-/Python-Prüfskripte",
    },
    {
      id: "gemini-cli",
      toolName: "Gemini CLI",
      groupLabel: "CLI Code-Agents",
      toolMode: "agent",
      systemRole: "GEMINI.md / AGENTS.md im Arbeitsverzeichnis",
      rulesGuardrails: ".agents/skills/ + Scope-Override im Ordner",
      knowledgeContext: "_index.md & [[Wikilinks]] gezielt verfolgen",
      toolsMcp: "Lokaler stdio-MCP über .gemini/settings.json",
      verification: "verify_claim + Output-Validator",
    },
  ];
}

export const TOOL_TRANSLATION_MATRIX: ToolTranslationRow[] = buildToolTranslationMatrix();
export const TOOL_TRANSLATION_ROW_COUNT = TOOL_TRANSLATION_MATRIX.length;
