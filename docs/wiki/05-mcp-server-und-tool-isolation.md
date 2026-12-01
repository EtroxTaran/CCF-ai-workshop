---
title: MCP-Server, Client-Setup und Stufen-Isolation
type: reference
owner: virtual7 CCF Team
last_reviewed: 2026-12-01
---

# MCP-Server, Client-Setup und Stufen-Isolation

In Stufe 3 der **virtual7 CCF Prompt-Werkstatt** nutzen integrierte Entwicklungsumgebungen (IDEs), Desktop-Clients und Terminal-Agenten für die Recherche gezielt das **Model Context Protocol (MCP)**. Aus meiner Sicht ist dabei die Isolationsgrenze besonders heikel: Ein KI-Werkzeug darf in Stufe 1 oder Stufe 2 keinesfalls stillschweigend den fertigen Vault oder die MCP-Server aus übergeordneten Ordnern erben.

## Lokaler `stdio`-MCP-Server (`mcp-server/server.mjs`)

Der mitgelieferte MCP-Server benötigt ab Node.js 18 keinerlei externe npm-Pakete. Er kommuniziert über Standard-Ein- und Ausgabe (`stdio`, JSON-RPC 2.0) und greift direkt auf `shared/corpus-engine.mjs` zu.

Standardmäßig lädt `node mcp-server/server.mjs` das Modul `prompt-werkstatt-tierwelt` (`L1`). Über `--module <slug>` (oder `WORKSHOP_MODULE=<slug>`) startet derselbe Server gezielt für ein anderes Modul, etwa `--module context-engineering-projekt` für *Kernbank 2026*. Mit `--canonical-only` oder `WORKSHOP_MCP_CANONICAL_ONLY=1` liefert `tools/list` ausschließlich die fünf kanonischen Werkzeuge (im L2-Modus ohnehin Standard). Alle Werkzeuge sind ausdrücklich als **Read-Only** annotiert (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`) und lesen niemals unbefugt außerhalb des aktiven Modul-Korpus.

| Werkzeugname | Aufgabe | Besonderheit |
|---|---|---|
| `search_vault` | Volltextsuche über alle Artikel mit Treffer-Score, Auszug und `[[Wikilinks]]` | Optionaler `category`-Filter und optionaler `module`-Parameter für modulübergreifende Abfragen |
| `verify_claim` | Prüft eine Aussage gegen die lokalen Dokumente | Meldet `belegt`, `teilweise`, `nicht_belegt` (`[Nicht in Quelle]`) oder `widerspruch` mit `mismatch_reasons` |
| `read_article` | Liest den Volltext eines Artikels oder von `_index` | Akzeptiert Slug, Titel, `[[Wikilink]]` oder relativen Pfad und schützt vor Path-Traversal |
| `list_modules` | Listet alle verfügbaren Module unter `modules/` samt Kategorien | Markiert das aktuell aktive Modul |
| `lint_vault` | Prüft Widersprüche zwischen Dokumenten, verwaiste Artikel (Orphans) und defekte `[[Wikilinks]]` | Erkennt z. B. in L2 überholte SLA-Entwürfe sauber als Konflikt |

Für Rückwärtskompatibilität in L1 bleiben die drei älteren Namen `search_wildlife_vault`, `verify_claim_against_corpus` und `read_vault_article` über `tools/call` weiterhin erreichbar und erscheinen im L1-Default-Modus in `tools/list`. Zusätzlich stellt der Server **MCP-Resources** bereit (`vault://_index.md`, `vault://wiki/<kategorie>/<slug>.md` sowie modulübergreifend `vault://<moduleId>/<rel_path>`). Instruktionsdateien (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`) filtert der Korpus-Scan defensiv heraus.

## Die neun unterstützten lokalen Clients und `setup-client.mjs`

Im Repository-Root, in `stufe-3-obsidian-vault/` sowie in `modules/context-engineering-projekt/` liegen bereits vorkonfigurierte Projektdateien für sieben lokale Clients bereit. Hinzu kommen zwei Clients, die MCP-Server ausschließlich im Benutzerprofil (`--scope user`) speichern.

Der Setup-Helfer `mcp-server/setup-client.mjs` richtet auf Wunsch alle neun Clients mit absoluten Pfaden im Benutzerprofil ein, ohne getrackte Dateien im Repository anzufassen (getestet mit `--dry-run`, sauber rückbaubar über `--remove` oder `--uninstall`).

| Client | Projekt-Konfiguration (`--scope project`) | User-Konfiguration (`--scope user`) |
|---|---|---|
| Claude Code | `.mcp.json` | Benutzer-MCP-Config |
| OpenCode | `opencode.json` | Globale OpenCode-Config |
| Gemini CLI | `.gemini/settings.json` | Globale Gemini-Settings |
| Codex CLI | `.codex/config.toml` | `~/.codex/config.toml` |
| VS Code GitHub Copilot | `.vscode/mcp.json` (`servers`) | User-MCP-Config |
| Cursor | `.cursor/mcp.json` | `~/.cursor/mcp.json` |
| Google Antigravity | `.agents/mcp_config.json` | `~/.gemini/config/mcp_config.json` |
| Claude Desktop | *(nur User-Scope)* | `%APPDATA%\Claude\claude_desktop_config.json` (plus Windows-MSIX-Pfad und macOS/Linux) |
| Windsurf | *(nur User-Scope)* | `~/.codeium/windsurf/mcp_config.json` |

Über Finder oder Dock gestartete macOS-Desktop-Apps (`Claude Desktop`, `Antigravity`, `Windsurf`, `Cursor`) erben oft nicht den Shell-`PATH` von Homebrew oder `nvm`. Der Aufruf mit `--node-bin execPath` schreibt statt `node` den exakten absoluten Pfad der aktiven Node.js-Binärdatei in die Konfiguration.

## Cloud-SaaS-Hubs gegenüber lokalem `stdio`-MCP

Plattformen wie **ChatGPT Web**, **Claude.ai Web**, **Google Gemini** und **Microsoft 365 Copilot** laufen in einer Cloud-Sandbox im Browser. Sie können technisch keinen lokalen Prozess wie `node mcp-server/server.mjs` per `stdio` auf dem Rechner der Teilnehmenden starten.

In diesen Werkzeugen ersetzt der Workshop den lokalen MCP-Server sauber durch drei andere Bausteine.
1. Die 4-Säulen-Regeln landen in **Custom Instructions**, **Project Instructions** oder **Gems**.
2. Die Quelldateien (`.md`) liegen im jeweiligen **Knowledge Folder** oder kommen über die kompakten Kopierpakete der Workshop-App in den Chat.
3. Für Faktenprüfungen, `lint_vault`-Checks und den **3-Wege-RAG-Vergleich** (`Stichwort · Vektor · Graph`) ohne lokalen Agenten steht in Schritt 04 (Kapitel `4.4`) der eingebaute **In-Browser-Faktenprüfer** bereit (während Kapitel `4.5` das lokale MCP-Setup für IDE & CLI erklärt; alternativ nutzt ein Unternehmen ein freigegebenes Remote MCP über Streamable HTTP oder Server-Sent Events).

## Stufen- und Tool-Isolation (`ISOLATION_GUIDE.md`)

Alle Stufen und Module nutzen **`AGENTS.md`** als gemeinsame Regelquelle (`CLAUDE.md` und `GEMINI.md` verlinken via `@AGENTS.md`, und `.github/copilot-instructions.md` spiegelt denselben Text für VS Code Copilot). Trotzdem gibt es ein praktisches Problem vieler Agenten: **Google Antigravity**, **Claude Code**, **Codex CLI** und **Gemini CLI** laufen beim Start in einem Unterordner per **Git-Root-Upward-Walk** nach oben bis zum Repository-Root und könnten dort Root-Anweisungen oder Root-MCP-Dateien mitlesen.

Das Repository begegnet diesem Effekt mit vier Schutzschichten:
1. **`Scope-Override`-Header:** Alle Stufen- und Modul-Anweisungen weisen das Modell ausdrücklich an, übergeordnete Root-Dateien zu ignorieren.
2. **Stufe-2-Quarantäne:** Weder `stufe-2-skills-guardrails/` noch `modules/context-engineering-projekt/stufe-2-regeln/` enthalten eine `_index.md` oder irgendeine MCP-Konfigurationsdatei.
3. **Deaktivierte Root-Defaults:** In der Root-Konfiguration ist der MCP-Server bei Codex (`enabled = false`) und Gemini CLI (`mcp.excluded`) standardmäßig gesperrt und erst in Stufe 3 freigeschaltet.
4. **Außen-Rezept für hartes Stufe-1-Chaos:** Wer den ungeschützten Zustand von Stufe 1 mit einem Agenten ohne jeden Root-Einfluss testen möchte, kopiert `stufe-1-chaos/docs` (oder `modules/context-engineering-projekt/corpus`) in einen temporären Ordner außerhalb des Git-Repositories (etwa `/tmp/ccf-stufe1` oder `$env:TEMP\ccf-stufe1`) und startet dort. Bei global konfiguriertem MCP in Antigravity oder Windsurf empfiehlt sich zudem, den globalen MCP-Eintrag während Stufe 1 und Stufe 2 kurz abzuschalten.
