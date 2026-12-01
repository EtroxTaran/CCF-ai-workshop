# Leitfaden: Stufen- & Tool-Isolation (`ISOLATION_GUIDE.md`)

> **Warum Isolation?** Im Workshop durchlaufen Teilnehmende bewusst getrennte Reifegrade (**Stufe 1 Chaos** → **Stufe 2 Guardrails & Skills** → **Stufe 3 Wissens-Vault + 5-Tool-MCP**). Wenn ein KI-Tool beim Start aus einem Unterordner durch einen **Git-Root-Upward-Walk** automatisch Regeln oder MCP-Konfigurationen aus dem Repository-Root nachlädt, verwischt der Lerneffekt zwischen den Stufen.

---

## 1. Isolations-Matrix über alle 8 IDE- & CLI-Tools

| Tool | Workspace-Scoping vs. Git-Root-Upward-Walk | Gelesene Regel-/Skill-/MCP-Dateien | Verhalten in Stufe 1 / Stufe 2 / Stufe 3 & L2 |
|---|---|---|---|
| **VS Code + GitHub Copilot** | Lädt `.github/copilot-instructions.md` des **geöffneten Workspace-Ordners**; löst `@AGENTS.md`-Verweise nicht automatisch auf | `.github/copilot-instructions.md`, `.vscode/mcp.json` | Immer **Ziel-Unterordner** (`stufe-1-chaos/`, `stufe-2-skills-guardrails/`, `stufe-3-obsidian-vault/`, `modules/context-engineering-projekt/stufe-2-regeln/`, `modules/context-engineering-projekt/`) als eigenes Fenster öffnen. Beide Stufe-2-Ordner enthalten bewusst **keine** `.vscode/mcp.json` |
| **Cursor** | Bevorzugt Workspace-Root; sucht bei geöffnetem Repo-Root nach Root-Regeln & `.cursor/mcp.json` | `AGENTS.md`, `.cursor/mcp.json` *(einheitlicher Cross-Tool-Standard über `AGENTS.md`)* | Unterordner als separates Workspace-Fenster öffnen; `.cursor/mcp.json` liegt nur im Root, in `stufe-3-obsidian-vault/` und in `modules/context-engineering-projekt/` (**nicht** in Stufe 2) |
| **Google Antigravity** | **Git-Root-Upward-Walk!** Läuft vom geöffneten Ordner bis zum Git-Root aufwärts und kann übergeordnete `AGENTS.md`/`GEMINI.md`- sowie Root-MCP-Konfigurationen miterfassen; globale MCPs liegen im User-Profil | `AGENTS.md`, `GEMINI.md` (`@AGENTS.md`), `.agents/skills/`, `~/.gemini/config/mcp_config.json` | Für Stufe 2/3 Ziel-Unterordner öffnen (`Scope-Override` greift dort gegen Root-Hinweise) und globales MCP für Stufe 1/2 deaktivieren (`Additional Options (...) > MCP Servers`). **Für strikte Stufe-1-Isolation zwingend das Außen-Rezept in Abschnitt 2 verwenden**, weil der Git-Root-Upward-Walk sonst Root-Kontext erben kann |
| **Windsurf** | Workspace-Regeln auf geöffnetem Ordner (aufwärts bis Git-Root je nach Kontext); MCP ist global user-scoped | `AGENTS.md` *(einheitlicher Standard)*, `~/.codeium/windsurf/mcp_config.json` | Unterordner als separates Workspace-Fenster öffnen; globales User-MCP während Stufe 1 & 2 deaktiviert lassen; für strikte Stufe 1 außerhalb des Git-Repos testen |
| **Claude Code** | **Git-Root-Upward-Walk!** Lädt `CLAUDE.md` & `.mcp.json` vom Git-Root aufwärts bis ins aktuelle `cwd` | `CLAUDE.md` (`@AGENTS.md`), `.claude/skills/`, `.mcp.json` | Immer im Ziel-Unterordner starten (`cd stufe-2-skills-guardrails`) und frische Session beginnen. Stufe 2 enthält bewusst keine `.mcp.json`; bei hartem Stufe-1-Test Rezept in Abschnitt 2 nutzen |
| **Codex CLI** | **Git-Root-Upward-Walk** für `AGENTS.md` bis `cwd` (höchste Spezifität gewinnt); `.codex/config.toml` pro vertrauenswürdigem Projekt oder User-Config | `AGENTS.md`, `.agents/skills/`, `.codex/config.toml` | Im Stufen-Ordner starten (`cd stufe-2-skills-guardrails`); `Scope-Override` überschreibt Root-Regeln. Für Stufe 1 außerhalb des Repos testen, falls Root-`AGENTS.md` oder Root-MCP mitgeladen wird |
| **Gemini CLI** | **Git-Root-Upward-Walk** für `GEMINI.md`; lädt `.gemini/settings.json` im `cwd` und User-Config | `GEMINI.md` (`@AGENTS.md`), `.agents/skills/`, `.gemini/settings.json` | Im Stufen-Ordner starten; Stufe 2 hat keine `.gemini/settings.json`. User-MCP ggf. erst ab Stufe 3 aktivieren; für hartes Stufe 1 Abschnitt 2 nutzen |
| **OpenCode** | Lädt `AGENTS.md` und `opencode.json` primär aus aktuellem Projekt-/Arbeitsverzeichnis (ggf. bis Git-Root) | `AGENTS.md`, `.agents/skills/`, `opencode.json` | Per `cd stufe-1-chaos` → `cd ../stufe-2-skills-guardrails` → `cd ../stufe-3-obsidian-vault` mit frischem Start (`/exit`) wechseln; bei Root-Vererbung Abschnitt 2 nutzen |

### Root-MCP-Upward-Walk & einheitlicher `AGENTS.md`-Standard
- **Einheitlicher Regelstandard:** Alle Stufen und Module nutzen **`AGENTS.md`** als gemeinsame Source of Truth (`CLAUDE.md` und `GEMINI.md` verlinken per `@AGENTS.md`, `.github/copilot-instructions.md` spiegelt für VS Code Copilot). Es gibt **keine** separaten Tool-Sonderdateien.
- **Warum Root-MCP-Dateien in Stufe 1/2 stören können:** Im Repository-Root liegen Komfort-Konfigurationen (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `.gemini/settings.json`, `.codex/config.toml`, `opencode.json`) für alle **5 kanonischen MCP-Tools** (`search_vault`, `verify_claim`, `read_article`, `list_modules`, `lint_vault`). Wenn ein Tool (wie Claude Code, Codex CLI, Gemini CLI oder Google Antigravity) aus einem Unterordner per **Git-Root-Upward-Walk** nach oben sucht — oder wenn globale User-MCPs aktiv sind —, kann Stufe 1/2 unerwünscht Zugriff auf den Stufe-3-Vault erhalten.
- **Sauberer `Scope-Override`:** `stufe-1-chaos/AGENTS.md` trägt bereits einen expliziten **`Scope-Override`** (*„Ignoriere übergeordnete Root-Anweisungen … arbeite hier ohne MCP-Server und ohne zusätzliche Schutzregeln“*), ebenso alle Stufe-2-, Stufe-3- und L2-Anweisungen. Trotzdem ist für striktes Stufe-1-Chaos in Tools mit Git-Root-Upward-Walk der Weg über Abschnitt 2 (oder ein frischer Web-Chat) der absolut wasserdichte Test.

### Besonderheit L2 (`modules/context-engineering-projekt/`)
- L2 umfasst **72 synthetische Projektdokumente** (`~318 KB` Gesamtpaket, `~2.000` `[[Wikilinks]]`, inkl. bewusstem Vorentwurf-Konflikt in `lieferanten-mail-notiz.md` vs. verbindliches `sla-betriebsmodell.md`) gemäß [ADR-0005](adr/0005-modular-topic-hub.md).
- **Stufe 1 (Chaos):** Arbeitet direkt auf `modules/context-engineering-projekt/corpus/` (72 Dokumente ohne Guardrails/Skills — für harte Isolation außerhalb des Git-Repos kopieren oder als Kompakt-Paket im Web-Chat testen).
- **Stufe 2 (Saubere Isolation):** Arbeitet im eigenen Unterordner **`modules/context-engineering-projekt/stufe-2-regeln/`**. Dieser enthält die 4-Säulen-`AGENTS.md`, `.github/copilot-instructions.md`, `CLAUDE.md`, `GEMINI.md` (`@AGENTS.md`), die **4 Projekt-Skills** (`rfp-risiko-pruefer`, `runbook-check`, `daten-anonymisierer`, `vault-lint-pruefer`) unter `.agents/skills/` und `.claude/skills/` sowie die **gespiegelten 72 Dateien unter lokalem `corpus/`** — **bewusst ohne `_index.md` und ohne jede MCP-Konfiguration**, damit keine Root- oder Stufe-3-Vererbung auftritt.
- **Stufe 3 (Vernetzter Projekt-Vault + MCP):** Arbeitet im Modul-Root **`modules/context-engineering-projekt/`** mit `_index.md`, `[[Wikilinks]]`, `corpus/` (72 Dokumente), Obsidian-Workbench (`#/m/context-engineering-projekt/vault`) und Read-Only-MCP (`--module context-engineering-projekt` inkl. `lint_vault`).

---

## 2. 1-Zeilen-Rezept für harte Stufe-1-Isolation (außerhalb des Git-Repos)

Wenn ein CLI- oder IDE-Agent (z. B. **Google Antigravity**, **Claude Code**, **Codex CLI**, **Gemini CLI**) wegen eines **Git-Root-Upward-Walks** in `stufe-1-chaos/` dennoch Regeln oder MCP-Konfigurationen aus dem Repo-Root erbt, hilft ein sauberer Ordner **außerhalb des Git-Repositories** (oder direkt ein frischer **Web-Chat**):

```bash
# macOS / Linux (L1 Stufe 1 komplett isoliert außerhalb des Git-Repos)
rm -rf /tmp/ccf-stufe1 && cp -r stufe-1-chaos/docs /tmp/ccf-stufe1 && cd /tmp/ccf-stufe1
```

```powershell
# Windows PowerShell (L1 Stufe 1 komplett isoliert außerhalb des Git-Repos)
Remove-Item -Recurse -Force "$env:TEMP\ccf-stufe1" -ErrorAction SilentlyContinue; Copy-Item -Recurse .\stufe-1-chaos\docs "$env:TEMP\ccf-stufe1"; Set-Location "$env:TEMP\ccf-stufe1"
```

*(Für L2 Stufe 1 analog `modules/context-engineering-projekt/corpus` statt `stufe-1-chaos/docs` nach `/tmp/ccf-l2-stufe1` bzw. `$env:TEMP\ccf-l2-stufe1` kopieren — oder in einem neutralen Web-Chat nur die heruntergeladenen Kompakt-Texte ohne System-Regeln einfügen.)*

---

## 3. Cloud-SaaS (ChatGPT Web, Claude.ai Web, Google Gemini, M365 Copilot) vs. lokales `stdio`-MCP

- **Kein lokales `stdio`-MCP im Browser:** Cloud-SaaS-Plattformen wie **ChatGPT Web**, **Claude.ai Web**, **Google Gemini** und **M365 Copilot** laufen in der Cloud und können keinen lokalen Prozess (`node mcp-server/server.mjs`) per `stdio` auf dem Teilnehmenden-Laptop starten.
- **Saubere Stufen-Isolation in Cloud-Hubs:**
  - **Stufe 1:** Frischer Standard-Chat, nur die Kompakt-Texte einfügen (keine System-Instructions).
  - **Stufe 2:** Neuer Chat oder **Project / Gem** mit den 4-Säulen-Regeln im **System-Prompt / Custom Instructions** und hochgeladenen `.md`-Dateien im **Knowledge Folder** (bei M365 Copilot vorher SharePoint-/OneDrive-Berechtigungen gegen Oversharing prüfen).
  - **Stufe 3:** `_index.md` + `wiki/`-Paket bzw. alle **80 L1- oder 72 L2-Dateien** in den **Knowledge Folder** legen — oder (falls organisatorisch freigeschaltet) ein **Remote MCP (Streamable HTTP / SSE)** bzw. den eingebauten **In-Browser-Faktenprüfer & 3-Wege-RAG-Vergleich** in Kapitel `4.4` der Workshop-App nutzen.

---

Siehe auch: [README.md](../README.md) · [AGENTS.md](../AGENTS.md) · [PRESENTER_RUNBOOK.md](../PRESENTER_RUNBOOK.md)
