import type { ToolMode } from "@/types/workshop";

export type LayerKey =
  | "systemRole"
  | "rulesGuardrails"
  | "knowledgeContext"
  | "toolsMcp"
  | "verification";

export type LayerSupport = "native" | "manual" | "cloud-only";

export type LayerColor = "sky" | "emerald" | "violet" | "amber" | "lime";

export interface LayerDefinition {
  key: LayerKey;
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  conceptSubtitle: string;
  color: LayerColor;
  iconName: "UserCog" | "ShieldCheck" | "BookOpen" | "Wrench" | "CheckCircle2";
}

export const LAYER_DEFINITIONS: LayerDefinition[] = [
  {
    key: "systemRole",
    number: 1,
    title: "System / Rolle",
    conceptSubtitle: "Dauerhafte Rolle, Stil & Zielrichtung",
    color: "sky",
    iconName: "UserCog",
  },
  {
    key: "rulesGuardrails",
    number: 2,
    title: "Regeln / Guardrails",
    conceptSubtitle: "Quellenpflicht (datei.md) & [Nicht in Quelle]",
    color: "emerald",
    iconName: "ShieldCheck",
  },
  {
    key: "knowledgeContext",
    number: 3,
    title: "Wissen / Kontext",
    conceptSubtitle: "Dokumente gezielt statt unstrukturierter Textwand",
    color: "violet",
    iconName: "BookOpen",
  },
  {
    key: "toolsMcp",
    number: 4,
    title: "Werkzeuge / MCP",
    conceptSubtitle: "Suche, Faktenprüfung & lokale Schnittstellen",
    color: "amber",
    iconName: "Wrench",
  },
  {
    key: "verification",
    number: 5,
    title: "Verifikation / Prüfung",
    conceptSubtitle: "Fangfrage, Widersprüche & Output-Validator",
    color: "lime",
    iconName: "CheckCircle2",
  },
];

export interface ToolLayerMapping {
  text: string;
  support: LayerSupport;
  actionHint: string;
}

export interface ToolTranslationRow {
  id: string;
  toolName: string;
  groupLabel: string;
  toolMode: ToolMode;
  tagline: string;
  systemRole: string;
  rulesGuardrails: string;
  knowledgeContext: string;
  toolsMcp: string;
  verification: string;
  layers: Record<LayerKey, ToolLayerMapping>;
}

export type ToolTranslationEntry = ToolTranslationRow;

function makeRow(input: {
  id: string;
  toolName: string;
  groupLabel: string;
  toolMode: ToolMode;
  tagline: string;
  layers: Record<LayerKey, ToolLayerMapping>;
}): ToolTranslationRow {
  return {
    ...input,
    systemRole: input.layers.systemRole.text,
    rulesGuardrails: input.layers.rulesGuardrails.text,
    knowledgeContext: input.layers.knowledgeContext.text,
    toolsMcp: input.layers.toolsMcp.text,
    verification: input.layers.verification.text,
  };
}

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
    // Gruppe 1: Web-Chats & Enterprise-Hubs (4 Tools)
    makeRow({
      id: "chatgpt-web",
      toolName: "ChatGPT (Web)",
      groupLabel: "Web-Chats & Enterprise-Hubs",
      toolMode: "web",
      tagline: "Sofort im Browser startklar — .md-Datei per + anhängen, dann reinen Prompt senden.",
      layers: {
        systemRole: {
          text: "Custom Instructions oder Priming-Absatz am Chat-Start",
          support: "manual",
          actionHint: "Profilbild → Personalisierung → Custom Instructions oder Nachricht 1",
        },
        rulesGuardrails: {
          text: "Verbindliche Chat-Regeln + „[Nicht in Quelle]“ am Chat-Start",
          support: "manual",
          actionHint: "Regel-Block einmal in Nachricht 1 einfügen",
        },
        knowledgeContext: {
          text: ".md-Datei einmal per „+“ hochladen (Weg A) · Fallback ohne Upload: Kompakt-Paket",
          support: "native",
          actionHint: "Eingabefeld → „+“ → Dateien vom Computer hochladen (.md)",
        },
        toolsMcp: {
          text: "Canvas & Web-Suche (Cloud SaaS — kein lokales stdio-MCP)",
          support: "cloud-only",
          actionHint: "„+“ → Canvas aktivieren; für Faktenprüfung unseren Browser-Faktenprüfer nutzen",
        },
        verification: {
          text: "Fangfrage + Output-Validator in Schritt 04",
          support: "manual",
          actionHint: "Antwort kopieren → Schritt 04 → Output-Validator prüfen",
        },
      },
    }),
    makeRow({
      id: "claude-web",
      toolName: "Claude.ai (Web)",
      groupLabel: "Web-Chats & Enterprise-Hubs",
      toolMode: "web",
      tagline: "Stark bei langen .md-Uploads & interaktiven Artifacts direkt im Browser.",
      layers: {
        systemRole: {
          text: "Stil-Vorgabe oder System-Briefing in Nachricht 1",
          support: "manual",
          actionHint: "Einstellungen → Stil oder Rollen-Absatz am Chat-Start",
        },
        rulesGuardrails: {
          text: "Quellenpflicht (datei.md) + Lücken-Verbot am Chat-Start",
          support: "manual",
          actionHint: "Leitplanken direkt in Nachricht 1 senden",
        },
        knowledgeContext: {
          text: ".md-Datei einmal per „+“ / 📎 hochladen (Weg A) · Fallback ohne Upload: Kompakt-Paket",
          support: "native",
          actionHint: "Eingabefeld → „+“ / Büroklammer (📎) → .md-Datei anhängen",
        },
        toolsMcp: {
          text: "Artifacts & Remote Connectors (Cloud SaaS — kein lokales stdio-MCP)",
          support: "cloud-only",
          actionHint: "Artifacts für Apps/Decks nutzen; lokale Dateien brauchen Desktop/IDE",
        },
        verification: {
          text: "Fangfrage + Output-Validator in Schritt 04",
          support: "manual",
          actionHint: "Antwort mit Fangfrage testen → Schritt 04 Output-Validator",
        },
      },
    }),
    makeRow({
      id: "m365-copilot",
      toolName: "M365 Copilot",
      groupLabel: "Web-Chats & Enterprise-Hubs",
      toolMode: "web",
      tagline: "Enterprise-geschützter Firmen-Chat mit ~4.000-Zeichen-Paste-Limit (M365-Safe).",
      layers: {
        systemRole: {
          text: "Rolle & Ziel im Prompt-Header (Enterprise Data Protection aktiv)",
          support: "manual",
          actionHint: "Kurzen Rollen-Header an den Anfang des Prompts setzen",
        },
        rulesGuardrails: {
          text: "SharePoint-Oversharing-Check + explizite Quellenpflicht",
          support: "manual",
          actionHint: "Quellenpflicht & [Nicht in Quelle] im Prompt explizit fordern",
        },
        knowledgeContext: {
          text: ".md-Datei per „+“ / 📎 hochladen (Weg A) · Fallback ohne Upload: M365-Safe Kompakt-Paket (≤ 3.800 Z.)",
          support: "native",
          actionHint: "Eingabefeld → „+“ / Datei anhängen (.md) oder M365-Safe aktivieren",
        },
        toolsMcp: {
          text: "Graph Connectors / Copilot Studio (Cloud SaaS — kein lokales stdio-MCP)",
          support: "cloud-only",
          actionHint: "IT-freigegebene Connectors oder Browser-Faktenprüfer in Schritt 04 nutzen",
        },
        verification: {
          text: "Manuelle Belegprüfung + Output-Validator",
          support: "manual",
          actionHint: "Antwort in Schritt 04 im Output-Validator gegen Quellen prüfen",
        },
      },
    }),
    makeRow({
      id: "gemini-web",
      toolName: "Google Gemini",
      groupLabel: "Web-Chats & Enterprise-Hubs",
      toolMode: "web",
      tagline: "Großes Kontextfenster im Browser mit Canvas für Dokumente & Code.",
      layers: {
        systemRole: {
          text: "Rollen- & Format-Briefing zu Gesprächsbeginn",
          support: "manual",
          actionHint: "CO-STAR/RISEN-Kopf in Nachricht 1 senden",
        },
        rulesGuardrails: {
          text: "Anti-Raten-Regeln + „[Nicht in Quelle]“ am Chat-Start",
          support: "manual",
          actionHint: "Chat-Regeln in Nachricht 1 oder dauerhaft in einem Gem hinterlegen",
        },
        knowledgeContext: {
          text: ".md-Datei einmal über „+“ hochladen (Weg A) · Fallback ohne Upload: Kompakt-Paket",
          support: "native",
          actionHint: "Eingabefeld → „+“ → Dateien hochladen (.md)",
        },
        toolsMcp: {
          text: "Canvas & Google Extensions (Cloud SaaS — kein lokales stdio-MCP)",
          support: "cloud-only",
          actionHint: "Canvas-Button im Eingabefeld nutzen; lokale Tools über Gemini CLI",
        },
        verification: {
          text: "Fangfrage + Output-Validator in Schritt 04",
          support: "manual",
          actionHint: "Fangfrage stellen & Antwort im Output-Validator prüfen",
        },
      },
    }),

    // Gruppe 2: Desktop (lokal) & Cloud-Projects (3 Tools)
    makeRow({
      id: "claude-desktop-cowork",
      toolName: "Claude Desktop / Cowork (lokal)",
      groupLabel: "Desktop (lokal) & Cloud-Projects",
      toolMode: "desktop",
      tagline: "Liest lokale Projekt-Ordner samt AGENTS.md & optionalem lokalem MCP-Server.",
      layers: {
        systemRole: {
          text: "Lokale Ordner-Anweisung + globale Desktop-Instruktion",
          support: "native",
          actionHint: "Ordner in Claude Desktop / Cowork auswählen",
        },
        rulesGuardrails: {
          text: "AGENTS.md / CLAUDE.md + Skills direkt aus dem lokalen Ordner",
          support: "native",
          actionHint: `Ordner ${stage2}/ oder ${stage3}/ öffnen — Regeln laden automatisch`,
        },
        knowledgeContext: {
          text: coworkKnowledge,
          support: "native",
          actionHint: "ZIP entpacken → lokalen Stufen-Ordner direkt anbinden",
        },
        toolsMcp: {
          text: "Optionaler lokaler stdio-MCP über claude_desktop_config.json",
          support: "native",
          actionHint: "node mcp-server/setup-client.mjs --client claude-desktop --scope user",
        },
        verification: {
          text: "verify_claim + Fangfrage direkt im lokalen Ordner-Chat",
          support: "native",
          actionHint: "MCP-Tool verify_claim aufrufen oder Output-Validator nutzen",
        },
      },
    }),
    makeRow({
      id: "projects-chatgpt-claude",
      toolName: "ChatGPT / Claude Projects (Cloud SaaS)",
      groupLabel: "Desktop (lokal) & Cloud-Projects",
      toolMode: "desktop",
      tagline: "Dauerhafte Project Instructions + Knowledge Folder ohne Terminal-Setup.",
      layers: {
        systemRole: {
          text: "Dauerhafte Project Instructions (System-Prompt im Browser)",
          support: "native",
          actionHint: "Projekt anlegen → Project Instructions einmal speichern",
        },
        rulesGuardrails: {
          text: "Quellenpflicht & Lückenmarker fest in Instructions",
          support: "native",
          actionHint: "AGENTS.md-Regeln in die Projekt-Anweisungen kopieren",
        },
        knowledgeContext: {
          text: "Project Knowledge (.md-Gesamtpaket einmal hochladen)",
          support: "native",
          actionHint: "Reines Wissens-Paket (.md) im Bereich „Project Knowledge“ ablegen",
        },
        toolsMcp: {
          text: "Canvas / Artifacts & Remote Connectors (Cloud SaaS — kein lokales stdio-MCP)",
          support: "cloud-only",
          actionHint: "Remote Connectors oder Browser-Faktenprüfer in Schritt 04 verwenden",
        },
        verification: {
          text: "Fangfrage gegen Knowledge-Files + Output-Validator",
          support: "manual",
          actionHint: "Neuen Projekt-Chat öffnen → Fangfrage testen → Output-Validator",
        },
      },
    }),
    makeRow({
      id: "gemini-gems",
      toolName: "Gemini Gems (Cloud SaaS)",
      groupLabel: "Desktop (lokal) & Cloud-Projects",
      toolMode: "desktop",
      tagline: "Wiederverwendbarer Experten-Assistent mit festen Regeln & Wissensdateien.",
      layers: {
        systemRole: {
          text: "Gem-Systemanweisung als dauerhafte Rolle im Browser",
          support: "native",
          actionHint: "Gem-Manager → Neues Gem → Systemanweisung speichern",
        },
        rulesGuardrails: {
          text: "Quellenpflicht & „[Nicht in Quelle]“ in Gem-Regeln",
          support: "native",
          actionHint: "4-Säulen-Regelwerk direkt in den Gem-Regeln verankern",
        },
        knowledgeContext: {
          text: "Hochgeladene .md-Dateien im Gem-Wissensbereich",
          support: "native",
          actionHint: "Gem bearbeiten → Wissen → .md-Paket hochladen",
        },
        toolsMcp: {
          text: "Canvas & Workspace-Tools (Cloud SaaS — kein lokales stdio-MCP)",
          support: "cloud-only",
          actionHint: "Canvas / Google Workspace nutzen; lokales MCP via Gemini CLI",
        },
        verification: {
          text: "Fangfrage + Output-Validator in Schritt 04",
          support: "manual",
          actionHint: "Gem-Antwort testen & in Schritt 04 validieren",
        },
      },
    }),

    // Gruppe 3: Agentic IDEs & Editoren (4 Tools)
    makeRow({
      id: "google-antigravity",
      toolName: "Google Antigravity",
      groupLabel: "Agentic IDEs & Editoren",
      toolMode: "ide",
      tagline: "Agentic IDE mit AGENTS.md, Plan-/Execute-Modus, Built-in Preview & lokalem MCP.",
      layers: {
        systemRole: {
          text: "AGENTS.md (Standard) / GEMINI.md + Plan-/Execute-Modus",
          support: "native",
          actionHint: `Ordner ${stage3}/ als eigenen Workspace öffnen`,
        },
        rulesGuardrails: {
          text: antigravityGuardrails,
          support: "native",
          actionHint: "AGENTS.md & .agents/skills/ greifen automatisch im Workspace",
        },
        knowledgeContext: {
          text: "@-Dateireferenz, _index.md & [[Wikilinks]]",
          support: "native",
          actionHint: "Im Agent-Chat gezielt @AGENTS.md oder @_index.md referenzieren",
        },
        toolsMcp: {
          text: "Lokaler stdio-MCP (~/.gemini/config/mcp_config.json / Additional Options > MCP Servers)",
          support: "native",
          actionHint: "node mcp-server/setup-client.mjs --client antigravity --scope user",
        },
        verification: {
          text: "Built-in Preview, verify_claim & Output-Validator",
          support: "native",
          actionHint: "verify_claim über MCP + Built-in Preview im Editor prüfen",
        },
      },
    }),
    makeRow({
      id: "cursor",
      toolName: "Cursor",
      groupLabel: "Agentic IDEs & Editoren",
      toolMode: "ide",
      tagline: "KI-Editor mit .cursor/rules/, @-Dateireferenzen und vorkonfiguriertem .cursor/mcp.json.",
      layers: {
        systemRole: {
          text: "AGENTS.md (Standard) + .cursor/rules/",
          support: "native",
          actionHint: `Workspace ${stage3}/ in Cursor öffnen`,
        },
        rulesGuardrails: {
          text: "AGENTS.md-Workspace-Guardrails + .agents/skills/ im Projektordner",
          support: "native",
          actionHint: "Lokale AGENTS.md gilt automatisch für alle Agent-Sessions",
        },
        knowledgeContext: {
          text: "@-Dateireferenz (@AGENTS.md, @_index.md)",
          support: "native",
          actionHint: "Im Composer/Chat per @ gezielt Dateien in den Kontext holen",
        },
        toolsMcp: {
          text: "Lokaler stdio-MCP über .cursor/mcp.json",
          support: "native",
          actionHint: "Settings → MCP → vorkonfigurierten Workshop-Server aktivieren",
        },
        verification: {
          text: "verify_claim, Terminal-Tests & Output-Validator",
          support: "native",
          actionHint: "MCP verify_claim + integriertes Terminal für Prüfskripte",
        },
      },
    }),
    makeRow({
      id: "windsurf",
      toolName: "Windsurf",
      groupLabel: "Agentic IDEs & Editoren",
      toolMode: "ide",
      tagline: "Cascade-Workflows mit AGENTS.md-Leitplanken und lokalem MCP-Server.",
      layers: {
        systemRole: {
          text: "AGENTS.md (Standard) + .windsurf/rules/",
          support: "native",
          actionHint: `Ordner ${stage3}/ als Workspace in Windsurf öffnen`,
        },
        rulesGuardrails: {
          text: "AGENTS.md-Leitplanken & Workflows pro Ordner",
          support: "native",
          actionHint: "Lokale Regeln steuern Cascade ohne Kopieraufwand",
        },
        knowledgeContext: {
          text: "@-Dateireferenz + _index.md im Workspace",
          support: "native",
          actionHint: "In Cascade per @ auf _index.md oder einzelne Quellen zeigen",
        },
        toolsMcp: {
          text: "Lokaler stdio-MCP (~/.codeium/windsurf/mcp_config.json)",
          support: "native",
          actionHint: "node mcp-server/setup-client.mjs --client windsurf --scope user",
        },
        verification: {
          text: "Cascade-Prüfung, verify_claim & Output-Validator",
          support: "native",
          actionHint: "verify_claim direkt in Cascade auslösen",
        },
      },
    }),
    makeRow({
      id: "vscode-copilot",
      toolName: "VS Code + GitHub Copilot",
      groupLabel: "Agentic IDEs & Editoren",
      toolMode: "ide",
      tagline: "Vertrauter Editor mit copilot-instructions.md, #file:-Referenzen & .vscode/mcp.json.",
      layers: {
        systemRole: {
          text: "AGENTS.md (Standard) + .github/copilot-instructions.md",
          support: "native",
          actionHint: `code ${stage3} — Instruktionen werden pro Workspace geladen`,
        },
        rulesGuardrails: {
          text: "Instruktionen im Workspace + .agents/skills/",
          support: "native",
          actionHint: "Copilot Chat im Agent-Modus nutzen, damit Workspace-Regeln greifen",
        },
        knowledgeContext: {
          text: "Gezielte Dateireferenz (#file:AGENTS.md, #file:_index.md)",
          support: "native",
          actionHint: "Im Copilot-Chat #file: tippen und gezielt Dateien anhängen",
        },
        toolsMcp: {
          text: "Lokaler stdio-MCP über .vscode/mcp.json",
          support: "native",
          actionHint: "Agent-Modus → Werkzeuge (🔧) → workshop-vault-Server starten",
        },
        verification: {
          text: "Live Preview, verify_claim & Output-Validator",
          support: "native",
          actionHint: "verify_claim über MCP oder Terminal-Check ausführen",
        },
      },
    }),

    // Gruppe 4: CLI Code-Agents (4 Tools)
    makeRow({
      id: "claude-code",
      toolName: "Claude Code",
      groupLabel: "CLI Code-Agents",
      toolMode: "agent",
      tagline: "Autonomer Terminal-Agent mit CLAUDE.md/AGENTS.md, Skills & nativem .mcp.json.",
      layers: {
        systemRole: {
          text: "CLAUDE.md / AGENTS.md im aktuellen Arbeitsordner",
          support: "native",
          actionHint: `Im Terminal: cd ${stage3} && claude`,
        },
        rulesGuardrails: {
          text: ".claude/skills/ + .agents/skills/ + Scope-Override",
          support: "native",
          actionHint: "Regeln & Skills greifen automatisch im gestarteten Ordner",
        },
        knowledgeContext: {
          text: claudeCodeKnowledge,
          support: "native",
          actionHint: "Agent liest _index.md zuerst und folgt gezielt [[Wikilinks]]",
        },
        toolsMcp: {
          text: "Lokaler stdio-MCP über .mcp.json (search_vault, verify_claim)",
          support: "native",
          actionHint: "Im Terminal /mcp prüfen — alle 5 Tools sofort aktiv",
        },
        verification: {
          text: "verify_claim + automatisierte Test-Suites",
          support: "native",
          actionHint: "verify_claim & lint_vault direkt als Tool-Call anfordern",
        },
      },
    }),
    makeRow({
      id: "codex-cli",
      toolName: "Codex CLI",
      groupLabel: "CLI Code-Agents",
      toolMode: "agent",
      tagline: "OpenAI Terminal-Agent mit nativem AGENTS.md-Support und .codex/config.toml.",
      layers: {
        systemRole: {
          text: "AGENTS.md (Standard) im Workspace-Verzeichnis",
          support: "native",
          actionHint: `Im Terminal: cd ${stage3} && codex`,
        },
        rulesGuardrails: {
          text: codexGuardrails,
          support: "native",
          actionHint: "Lokale AGENTS.md überschreibt Root-Regeln sauber",
        },
        knowledgeContext: {
          text: "Gezieltes Lesen über _index.md & [[Wikilinks]]",
          support: "native",
          actionHint: "Frage direkt im Stufen-Ordner stellen — kein Copy-Paste nötig",
        },
        toolsMcp: {
          text: "Lokaler stdio-MCP über .codex/config.toml",
          support: "native",
          actionHint: "Vorkonfiguriert im Ordner oder global via setup-client.mjs",
        },
        verification: {
          text: "verify_claim + Shell-Checks",
          support: "native",
          actionHint: "MCP verify_claim & lokale Prüfskripte direkt ausführen",
        },
      },
    }),
    makeRow({
      id: "opencode",
      toolName: "OpenCode",
      groupLabel: "CLI Code-Agents",
      toolMode: "agent",
      tagline: "Open-Source CLI-Agent mit freier Modellwahl (/connect, z. B. OpenRouter) & opencode.json.",
      layers: {
        systemRole: {
          text: "AGENTS.md (Standard) + Modellwahl via /connect (z. B. OpenRouter)",
          support: "native",
          actionHint: `cd ${stage3} && opencode → /connect`,
        },
        rulesGuardrails: {
          text: opencodeGuardrails,
          support: "native",
          actionHint: "AGENTS.md & .agents/skills/ laden direkt aus dem Ordner",
        },
        knowledgeContext: {
          text: "Ordner-Kontext + _index.md-Navigation",
          support: "native",
          actionHint: "Gezielte Dateisuche über _index.md statt Volltext-Paste",
        },
        toolsMcp: {
          text: "Lokaler stdio-MCP über opencode.json",
          support: "native",
          actionHint: "opencode.json im Modul-Ordner bindet den MCP-Server sofort an",
        },
        verification: {
          text: "verify_claim + Node-/Python-Prüfskripte",
          support: "native",
          actionHint: "MCP verify_claim + deterministische Skripte im Terminal",
        },
      },
    }),
    makeRow({
      id: "gemini-cli",
      toolName: "Gemini CLI",
      groupLabel: "CLI Code-Agents",
      toolMode: "agent",
      tagline: "Google Terminal-Agent mit GEMINI.md/AGENTS.md und .gemini/settings.json.",
      layers: {
        systemRole: {
          text: "GEMINI.md / AGENTS.md im Arbeitsverzeichnis",
          support: "native",
          actionHint: `Im Terminal: cd ${stage3} && gemini`,
        },
        rulesGuardrails: {
          text: ".agents/skills/ + Scope-Override im Ordner",
          support: "native",
          actionHint: "GEMINI.md bindet lokale AGENTS.md per @-Import sauber ein",
        },
        knowledgeContext: {
          text: "_index.md & [[Wikilinks]] gezielt verfolgen",
          support: "native",
          actionHint: "Agent navigiert direkt durch _index.md und Quell-Dateien",
        },
        toolsMcp: {
          text: "Lokaler stdio-MCP über .gemini/settings.json",
          support: "native",
          actionHint: "Im Terminal /mcp prüfen — search_vault & verify_claim aktiv",
        },
        verification: {
          text: "verify_claim + Output-Validator",
          support: "native",
          actionHint: "MCP verify_claim / lint_vault direkt im Terminal aufrufen",
        },
      },
    }),
  ];
}

export const TOOL_TRANSLATION_MATRIX: ToolTranslationRow[] = buildToolTranslationMatrix();
export const TOOL_TRANSLATION_ROW_COUNT = TOOL_TRANSLATION_MATRIX.length;
