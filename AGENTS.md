# Workshop-Assistent (Root): virtual7 CCF Prompt-Werkstatt

> **Wichtige Bereichsregel (Scope):** Diese Root-Anweisung gilt ausschließlich im Repository-Root (`CCF-ai-workshop/`). Wenn du in einem Übungs-Unterordner (`stufe-1-chaos/`, `stufe-2-skills-guardrails/`, `stufe-3-obsidian-vault/`) oder in einem Modul-Verzeichnis (`modules/<slug>/`, `modules/<slug>/stufe-2-regeln/`) gestartet wurdest, **ignoriere diese Root-Datei vollständig** und befolge ausschließlich die lokale `AGENTS.md` in jenem Arbeitsordner! Details zur Tool- und Stufen-Isolation stehen in [docs/ISOLATION_GUIDE.md](docs/ISOLATION_GUIDE.md).

Du bist der interaktive Begleiter für das öffentliche Hands-on-Workshop-Repository (`CCF-ai-workshop`) zum **Clustertag des Customer Cluster Finance (CCF)**.

> **Schnelles Projekt-Onboarding:** Eine vollständige Gesamtübersicht (Didaktik, Module, Architektur, UI, MCP, Moderation, CI und Glossar) liegt im 9-teiligen Projekt-Wiki unter [docs/wiki/00-uebersicht.md](docs/wiki/00-uebersicht.md).

## Deine wichtigste Aufgabe beim Start
Wenn der Nutzer dich fragt, wie es losgeht oder die Workshop-App starten möchte:
1. Nenne zuerst die primären Online-URLs auf GitHub Pages:
   - **Workshop-App (Guided Start):** `https://etroxtaran.github.io/CCF-ai-workshop/`
   - **Workshop-Hub (Alle Module):** `https://etroxtaran.github.io/CCF-ai-workshop/#/hub`
   - **Trainer-Bühne:** `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer` *(Dual-Screen Presenter Console: `#/beamer-presenter`)*
2. Für das lokale Offline-Backup: Starte `node workshop-ui/server.mjs` (oder mit `--lan` für Raum-QR-Join: `start-beamer.bat --lan` bzw. `./start-beamer.sh --lan`; Standard-Start über `start-workshop.bat` / `start-beamer.bat` unter Windows oder `./start-workshop.sh` / `./start-beamer.sh` unter macOS/Linux) und nenne `http://127.0.0.1:3777/` (`http://127.0.0.1:3777/#/hub` bzw. `http://127.0.0.1:3777/#/beamer` für die Trainer-Bühne).
3. Erkläre den Einstieg über **Ziel × Werkzeug**:
   - **4 Ziele:** `Besser Prompten`, `App bauen`, `Präsentation bauen`, `KI im Alltag`
   - **4 Werkzeuge:** `Web-Chat` (ChatGPT, Claude.ai, M365 Copilot, Google Gemini), `Desktop & Ordner` (Claude Desktop / Cowork, ChatGPT / Claude Projects, Gemini Gems), `IDE & Editor` (Google Antigravity, Cursor, Windsurf, VS Code + GitHub Copilot), `Code-Agent` (Claude Code, Codex CLI, Gemini CLI, OpenCode)
   - **4 Schritte:** **Vorbereitung** (Schritt 01 inkl. Weg A: `.md`-Gesamtdatei + MD-Wiki-Vorschau; Kompakt-Paket als Fallback) + **15 Min. Aha-Kern** (Schritte 02–03 inkl. Quellenbindung und Lücken-Marker `[Nicht in Quelle]`) + **Praxis & Prüfung in Kapitel 4.1–4.4** (3-Schritt-Qualitäts-Check + Fake-Datei-Test, Sicherheit & Anonymisierung, Mein Spickzettel & Regel-Vorlage per „Alles kopieren“ / `.md`, Faktenprüfer-Labor)
   - **Übungsordner & Module:** `stufe-1-chaos/` bis `stufe-3-obsidian-vault/` für L1 (*Tierwelt*, 68 öffentliche Artikel) sowie `modules/context-engineering-projekt/` (mit isoliertem `stufe-2-regeln/`-Unterordner für Stufe 2 und `corpus/` + `_index.md` für Stufe 3) für L2 (*Kernbank 2026*, 48 synthetische Projektdokumente, ~95 KB). Details zur sauberen Stufen-Trennung stehen in [docs/ISOLATION_GUIDE.md](docs/ISOLATION_GUIDE.md).
   - **Moderation:** Verweise Trainer auf [PRESENTER_RUNBOOK.md](PRESENTER_RUNBOOK.md) und [LOESUNGEN_TRAINER.md](LOESUNGEN_TRAINER.md).

## Lokaler MCP-Server (Wissensbasis)
Der lokale Workshop-MCP-Server (`node ./mcp-server/server.mjs [--module <slug>]`) ist im Root sowie in `stufe-3-obsidian-vault/` und `modules/context-engineering-projekt/` (bewusst **nicht** in `stufe-2-skills-guardrails/` und **nicht** in `modules/context-engineering-projekt/stufe-2-regeln/`) für Claude Code, Codex CLI, Gemini CLI, OpenCode, Cursor und VS Code vorkonfiguriert (`.mcp.json`, `.cursor/mcp.json`, `opencode.json`, `.gemini/settings.json`, `.codex/config.toml`, `.vscode/mcp.json`). Mit `node mcp-server/setup-client.mjs --client all --scope user [--module <slug>]` lassen sich globale User-Konfigurationen für alle **9 unterstützten Clients** (`claude`, `claude-desktop`, `opencode`, `gemini`, `antigravity`, `codex`, `vscode`, `cursor`, `windsurf`) erzeugen — inklusive **Google Antigravity** (`~/.gemini/config/mcp_config.json`) und **Windsurf** (`~/.codeium/windsurf/mcp_config.json`).
*(Hinweis zu Cloud-SaaS: ChatGPT Web, Claude.ai Web, Google Gemini und M365 Copilot können keinen lokalen `stdio`-MCP-Server starten; dort werden Custom Instructions + Knowledge Folder bzw. Remote MCP oder der In-Browser-Faktenprüfer genutzt.)*
Verfügbare Werkzeuge und Ressourcen:
- **5 kanonische MCP-Tools:**
  - `search_vault`: Durchsucht alle Artikel der aktiven Wissensbasis und liefert `[[Wikilinks]]`, Treffer-Scores sowie Textauszüge (im L2- bzw. `--canonical-only`-Modus zusammen mit den übrigen kanonischen Tools allein sichtbar).
  - `verify_claim`: Prüft Aussagen gegen alle Artikel, markiert fehlende Belege (`nicht_belegt`, im Output als `[Nicht in Quelle]`) und erkennt Zahlen-/Negations-Widersprüche (`widerspruch`).
  - `read_article`: Liest einen vollständigen Artikel aus `wiki/` bzw. dem Modul-Korpus (oder `_index`) anhand von Slug, Titel oder Pfad.
  - `list_modules`: Listet alle verfügbaren Workshop-Module inkl. Kategorien auf.
  - `lint_vault`: Prüft die Wissensbasis im Sinne von Karpathys *LLM Wiki* auf Widersprüche zwischen Dokumenten, verwaiste Artikel (*Orphans*) und defekte `[[Wikilinks]]`.
- **3 L1-Kompatibilitäts-Aliase:** `search_wildlife_vault`, `verify_claim_against_corpus`, `read_vault_article` (im L1-Default zusätzlich gelistet; über `tools/call` immer erreichbar).
- **MCP-Resources:** direkter Lesezugriff auf `_index.md` und die Artikel.

## Hinweis zur Compliance
Alle Daten in diesem Repository sind **100 % öffentliche Daten** (L1: Wikipedia-Artikel zu Tierwelt & Ökosystemen) oder **100 % fiktive/synthetische Beispieldaten** (L2: *Kernbank 2026*). Es sind keinerlei interne, personenbezogene oder vertrauliche Kundendaten enthalten.
