# virtual7 CCF Prompt-Werkstatt — Modularer KI-Workshop-Hub

**Woran arbeiten wir hier?** In 30 Sekunden vom Einstieg zur verlässlichen KI-Nutzung: Jede teilnehmende Person wählt **eigenes Ziel** *(Besser Prompten · App bauen · Präsentation bauen · KI im Alltag)* **und eigenes Werkzeug** *(Web-Chat · Desktop & Ordner · IDE & Editor · Code-Agent)* — und prüft das Ergebnis objektiv anhand von **Definition-of-Done-Kriterien** und **Ergebnis-Validierung**.

- **Workshop-App (Guided Start):** https://etroxtaran.github.io/CCF-ai-workshop/
- **Workshop-Hub (Alle Themen-Module):** https://etroxtaran.github.io/CCF-ai-workshop/#/hub
- **Trainer-Bühne (Tageslicht-Stage):** https://etroxtaran.github.io/CCF-ai-workshop/#/beamer *(Dual-Screen Presenter Console: `#/beamer-presenter`)*

> [!TIP]
> **Kein Setup nötig — läuft auf jedem Windows-PC mit Browser + KI (Zero-Install):**
> - **Repository nicht auschecken nötig:** Du brauchst **kein Node.js, kein Python, kein Git und keine Admin-Rechte**. Öffne einfach https://etroxtaran.github.io/CCF-ai-workshop/ im Browser neben deinem KI-Tool (ChatGPT, Claude.ai, M365 Copilot oder Gemini) — oder nutze ohne KI-Abo den eingebauten Faktenprüfer & Ergebnis-Validator direkt im Browser.
> - **Desktop & Ordner / IDE ohne Git:** Lade die Übungs-Dateien per 1-Klick-Download als **`.md`** oder **`.zip`** direkt in der Workshop-App herunter (Windows: Rechtsklick → *Alle extrahieren…*) und öffne den gewünschten Ordner.
> - **Node.js 18+ wird NUR benötigt**, falls du optional den lokalen `stdio`-MCP-Server (`mcp-server/server.mjs` mit den 5 kanonischen Tools `search_vault`, `verify_claim`, `read_article`, `list_modules`, `lint_vault`) in einer CLI/IDE starten oder das Offline-Backup (`start-workshop.bat` / `start-beamer.bat`, inkl. `--lan`-Option für Raum-WLAN) lokal hosten möchtest.

---

## 10-Sekunden-Einstieg nach Rolle

| Rolle | Direktlink / Einstieg | Wofür gedacht? |
|---|---|---|
| **Teilnehmende (Live-Workshop)** | [Workshop-App starten](https://etroxtaran.github.io/CCF-ai-workshop/) | Ziel × Werkzeug wählen, Aha-Kern durchlaufen, im 3-Schritt-Qualitäts-Check prüfen & Spickzettel kopieren / als `.md` mitnehmen |
| **Trainer / Moderation** | [Trainer-Bühne (`#/beamer`)](https://etroxtaran.github.io/CCF-ai-workshop/#/beamer) · [PRESENTER_RUNBOOK.md](PRESENTER_RUNBOOK.md) | 60-Min.-Runbook 2.0 (30/45/60/90 Min. skalierbar), `0: Warm-Up`, `Live-Check` + `lint_vault`, Dual-Screen `#/beamer-presenter`, `--lan` QR-Join |
| **Selbstlernende / Gruppen** | [aufgaben.md](aufgaben.md) · [Workshop-Hub (`#/hub`)](https://etroxtaran.github.io/CCF-ai-workshop/#/hub) | Eigenständiger Durchlauf mit L1 (*Tierwelt*, 100 % öffentlich) oder L2 (*Kernbank 2026*, 100 % synthetisch) |
| **Modul-Autor:innen & Devs** | [CONTRIBUTING_MODULE.md](CONTRIBUTING_MODULE.md) · [TOPICS_BACKLOG.md](TOPICS_BACKLOG.md) | Neues Modul anlegen, `build_modules.mjs` ausführen und gesamte Testpyramide lokal prüfen |

---

## 4 Ziele × 4 Werkzeuge im Überblick

| | Web-Chat (ChatGPT, Claude.ai, M365 Copilot, Gemini) | Desktop & Ordner (Claude Desktop / Cowork, Projects, Gems) | IDE & Editor (Google Antigravity, Cursor, Windsurf, VS Code Copilot) | Code-Agent (Claude Code, Codex CLI, Gemini CLI, OpenCode) |
|---|---|---|---|---|
| **Besser Prompten** | 5 Rückfragen vor Entwurf + Kritiker-Check gegen den Ja-Sager-Effekt + `[Nicht in Quelle]` | Vergleich `stufe-1-chaos/` vs. `stufe-2-skills-guardrails/` bzw. Project-/Gem-Regeln | Editor-Chat mit `@`/Workspace-Dateien, eigene Regel & Ja/Nein-Checkliste | CLI-Prompt + `AGENTS.md` + Ja/Nein-Checkliste |
| **App bauen** | Business-Dashboard / Kanban (Sales/HR/PM per Szenario-Anpasser): 1-Seiten-Plan → klickbare Web-App → Alltagstest | Spezifikation + Abnahmekriterien im Projektordner + Browser-Check | Interaktives Business-Dashboard / Kanban direkt im Editor mit Repo-Regeln | End-to-End-Build, Fehlerfall-Tests & Browser-Check |
| **Präsentation bauen** | Storyline-First SCQA + Floskelverbot + echte `.pptx` erzeugen & ins 120-MB-virtual7-`.potx`-Master-Design übernehmen | Folien-Briefing gegen lokale Faktenbasis prüfen & als `.pptx` exportieren | Deck-Struktur / Marp / `.pptx`-Skript + Vorlese-Titeltest im Editor | Generator-Skripte & Fakten-/Quellen-Checks über Vault & MCP |
| **KI im Alltag** | Kapitel 4.2 Anonymisierung (`[BANK_A]`, `× 0,73` lokal) + Redlining & Meeting-Protokoll | Knowledge Folder + Code/Python-Regel für CSV/Excel statt Kopfrechnen | Workspace-Snippets, Redlining-Check & `AGENTS.md`/Spickzettel | Wiederkehrende Workflows + 5-Tool-MCP (`search_vault`, `lint_vault`, …) |

In jedem Werkzeug steht in der App die **Kurztext-Hilfe** bereit (optional erweiterbar durch modulbezogene Audiodateien unter `public/audio/<modulId>/<clipId>.mp3`). Hinweise zur sauberen Trennung der Übungsstufen über alle IDEs, CLIs und Cloud-Hubs findest du im [Isolations-Leitfaden (`docs/ISOLATION_GUIDE.md`)](docs/ISOLATION_GUIDE.md).

---

## Live-Module im Hub (`#/hub`)

| Modul-ID | Level | Datenbasis | Fokus |
|---|---|---|---|
| `prompt-werkstatt-tierwelt` | `L1` | 68 **100 % öffentliche** Wikipedia-Artikel (Tierwelt & Ökosysteme) | Einstieg ohne Vorkenntnisse: Zero-Shot → CO-STAR, Few-Shot & RISEN, 3 Stufen, Fangfragen (`[Nicht in Quelle]`), Obsidian-Vault |
| `context-engineering-projekt` | `L2` | 12 **100 % synthetische** Projektdokumente (~30 KB, *Kernbank 2026*, null Echtdaten) | Projektalltag für PL, BA, Betrieb & Dev: SLAs, Runbooks, ADRs, isolierte Stufe 2 (`stufe-2-regeln/`), `budget-kennzahlen-2026.md` (Code statt Kopfrechnen), `lieferanten-mail-notiz.md` (`lint_vault`-Widerspruch & *Dreiklang-Risiko*) |

*(Weitere Themenideen pflegen wir in [TOPICS_BACKLOG.md](TOPICS_BACKLOG.md).)*

---

## Ergebnis-Validierung & Spickzettel (Kapitel 4.1–4.4)

Jeder Durchlauf endet nicht mit „fertig geklickt“, sondern mit nachprüfbarer Qualität in **4 klaren Kapiteln**:
1. **Kapitel 4.1 · Praxis-Übung & 3-Schritt-Qualitäts-Check:** Eigene Szenarien per `GoalScenarioCustomizer` anpassen, KI-Antwort einfügen und deterministisch prüfen auf echte Quellen-Zitate (`(datei.md)` / `[[Artikelname]]`), ehrliches **`[Nicht in Quelle]`**, echte Korpus-Widersprüche via `verifyClaim` — inklusive **Fake-Datei Live-Test** und **2 Urteilsfragen**.
2. **Kapitel 4.2 · Sicherheit & Anonymisierung:** Praxis-Drill zu Platzhaltern (`[BANK_A]`), lokaler Skalierung (`× 0,73`) und Abwehr des *Dreiklang-Risikos*.
3. **Kapitel 4.3 · Mein Spickzettel & Regel-Vorlage:** Eigenes `AGENTS.md` / Projekt-Regelwerk mit Live-Qualitätsscore bauen (`Rolle & Scope`, `Quellen & Belege`, `Nicht-Wissen`, `Format`), Montagmorgen-Plan ergänzen und per **„Alles kopieren“** oder als Markdown (`.md`) lokal sichern — zero Tracking, 100 % im Browser.
4. **Kapitel 4.4 · Faktenprüfer-Labor & MCP:** Optionaler In-Browser-Faktenprüfer (`verify_claim`, `lint_vault`) sowie fertige MCP-Konfigurationen für lokale Clients.

---

## Lokaler Start (Offline-Backup)

> **Hinweis:** Dieser Abschnitt ist **nur** als Offline-Notfallbackup (z. B. für den Trainer-Laptop, falls das Raum-WLAN GitHub Pages blockiert) oder für lokale Builds/MCP-Entwicklung gedacht — Teilnehmende nutzen einfach direkt die GitHub-Pages-URL oben ohne Installation.

Das Git-Repository verwendet den Branch **`main`**. Alle statischen Assets für den Workshop sind vorkompiliert:

```bash
# Windows (Workshop-App bzw. Trainer-Bühne; optional --lan für Raum-QR-Join)
start-workshop.bat
start-beamer.bat
start-beamer.bat --lan

# macOS / Linux
./start-workshop.sh
./start-beamer.sh
./start-beamer.sh --lan
```

Direkt über Node.js (Port `3777`):

```bash
node workshop-ui/server.mjs [--lan]
# Workshop-App     : http://127.0.0.1:3777/
# Workshop-Hub     : http://127.0.0.1:3777/#/hub
# Trainer-Bühne    : http://127.0.0.1:3777/#/beamer
# Presenter Console: http://127.0.0.1:3777/#/beamer-presenter
```

---

## Ordnerstruktur im Repository

- `workshop-ui/` — React/Vite Workshop-App, Hub (`#/hub`), Trainer-Bühne (`#/beamer`), Presenter Console (`#/beamer-presenter`) & statischer Backup-Server
- `modules/` — Deklarative Modul-Pakete (`prompt-werkstatt-tierwelt/`, `context-engineering-projekt/` inkl. isoliertem `stufe-2-regeln/`-Ordner)
- `shared/` — Abhängigkeitsfreie Korpus- & Ergebnis-Validierungs-Engines (`corpus-engine.mjs`, `output-validator.mjs`)
- `mcp-server/` — Abhängigkeitsfreier stdio-MCP-Server (`--module <slug>`, 5 kanonische Tools inkl. `lint_vault`) & Multi-CLI-Setup-Helfer (`setup-client.mjs`)
- `stufe-1-chaos/`, `stufe-2-skills-guardrails/`, `stufe-3-obsidian-vault/` — Drei aufeinander aufbauende L1-Übungsumgebungen
- `presentation/` — PowerPoint-Offline-Backup (`CCF_HandsOn_Prompt_Werkstatt.pptx`)
- `scripts/`, `tests/` — Export-, Build-, Link-, Python-, Unit-, Integration- & Playwright-E2E-Verifikation
- `docs/ISOLATION_GUIDE.md` — 8-Tool-Isolations-Matrix (inkl. Google Antigravity Git-Root-Upward-Walk), 1-Zeilen-Rezept für Stufe 1 & Cloud-SaaS vs. lokales `stdio`-MCP
- `docs/notebooklm/` — Zwei schlanke Briefings für NotebookLM & schnelle Einarbeitung: [Moderator-Leitfaden](docs/notebooklm/01-moderator-leitfaden.md) und [Teilnehmer-Ablauf](docs/notebooklm/02-teilnehmer-ablauf.md)
- `docs/wiki/` — 9-teiliges technisches Projekt-Wiki ([Einstieg](docs/wiki/00-uebersicht.md)) für Agenten-Onboarding und Gesamtarchitektur
- `docs/adr/` — Architecture Decision Records (`0001` bis `0006`)

---

## Build & Verifikation

```bash
# 1. Legacy-Daten exportieren, Module bauen & UI kompilieren
python scripts/export_ui_data.py
node scripts/build_modules.mjs
cd workshop-ui && npx tsc -b --noEmit && npm run build && cd ..

# 2. Modul-Verträge, Links, Launcher & Gesamtrepository prüfen
node scripts/build_modules.mjs --check
node scripts/validate_modules.mjs
node scripts/check_links_and_scripts.mjs
python scripts/verify_workshop.py

# 3. Unit- & Integration-Tests (node:test)
node --test tests/unit/*.test.mjs tests/integration/*.test.mjs

# 4. E2E- & Barrierefreiheitstests (Playwright + axe-core)
cd workshop-ui && npm run test:e2e && cd ..
```

---

## Lizenz & Datenschutz-Hinweis

Dieses Repository enthält **ausschließlich 100 % öffentliche Daten** (öffentliche Wikipedia-Artikel in L1) sowie **100 % fiktive/synthetische Beispieldaten** (*Kernbank 2026* in L2). Es enthält **keinerlei interne, personenbezogene oder vertrauliche Daten**.
