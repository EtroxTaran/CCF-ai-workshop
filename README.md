# virtual7 Prompt-Werkstatt — Modularer KI-Workshop-Hub

**Woran arbeiten wir hier?** Vom schnellen 1-Screen-Start zur verlässlichen KI-Nutzung: Die Standard-Empfehlung (**Besser Prompten · Web-Chat**) steht sofort bereit (weitere **5 Ziele × 4 Werkzeuge** sind mit einem Klick aufklappbar) — und endet objektiv geprüft über **3-Schritt-Qualitäts-Check** und **Spickzettel (`4.3`)**.

- **Workshop-App (Guided Start):** https://etroxtaran.github.io/CCF-ai-workshop/
- **Web-Präsentation (virtual7 Master-Deck):** https://etroxtaran.github.io/CCF-ai-workshop/#/slides *(39 Folien, 3 Formate `Kompakt · Standard · Halbtag`, Dual-Screen Sync mit `#/beamer-presenter`)*
- **Workshop-Hub (Alle Themen-Module):** https://etroxtaran.github.io/CCF-ai-workshop/#/hub
- **Obsidian-Workbench:** https://etroxtaran.github.io/CCF-ai-workshop/#/vault *(L2-Projekt-Vault: `#/m/context-engineering-projekt/vault`)*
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
| **Trainer / Moderation** | [Trainer-Bühne (`#/beamer`)](https://etroxtaran.github.io/CCF-ai-workshop/#/beamer) · [PRESENTER_RUNBOOK.md](PRESENTER_RUNBOOK.md) | 60-Min.-Runbook 2.0 (30/45/60/90 Min. skalierbar), `0: Warm-Up`, Intro-Tab unter `3: QR Join` (`Intro: Überblick, Bedienung & Obsidian`), `Live-Check` + `lint_vault`, Dual-Screen `#/beamer-presenter` inkl. privatem `Moderations- & Begleit-Kompass`, `--lan` QR-Join |
| **Selbstlernende / Gruppen** | [aufgaben.md](aufgaben.md) · [Workshop-Hub (`#/hub`)](https://etroxtaran.github.io/CCF-ai-workshop/#/hub) | Eigenständiger Durchlauf mit L1 (*Tierwelt*, 80 öffentliche Artikel) oder L2 (*Kernbank 2026*, 72 synthetische Dokumente) |
| **Modul-Autor:innen & Devs** | [CONTRIBUTING_MODULE.md](CONTRIBUTING_MODULE.md) · [TOPICS_BACKLOG.md](TOPICS_BACKLOG.md) | Neues Modul anlegen, `build_modules.mjs` ausführen und gesamte Testpyramide lokal prüfen |

---

## 5 Ziele × 4 Werkzeuge im Überblick

| | Web-Chat (ChatGPT, Claude.ai, M365 Copilot, Gemini) | Desktop & Ordner (Claude Desktop / Cowork, Projects, Gems) | IDE & Editor (Google Antigravity, Cursor, Windsurf, VS Code Copilot) | Code-Agent (Claude Code, Codex CLI, Gemini CLI, OpenCode) |
|---|---|---|---|---|
| **Besser Prompten** | 5 Rückfragen vor Entwurf + Kritiker-Check gegen den Ja-Sager-Effekt + `[Nicht in Quelle]` | Vergleich `stufe-1-chaos/` vs. `stufe-2-skills-guardrails/` bzw. Project-/Gem-Regeln | Editor-Chat mit `@`/Workspace-Dateien, eigene Regel & Ja/Nein-Checkliste | CLI-Prompt + `AGENTS.md` + Ja/Nein-Checkliste |
| **App bauen** | Business-Dashboard / Kanban (Sales/HR/PM per Szenario-Anpasser): 1-Seiten-Plan → klickbare Web-App → Alltagstest | Spezifikation + Abnahmekriterien im Projektordner + Browser-Check | Interaktives Business-Dashboard / Kanban direkt im Editor mit Repo-Regeln | End-to-End-Build, Fehlerfall-Tests & Browser-Check |
| **Präsentation bauen** | Storyline-First SCQA + Floskelverbot + echte `.pptx` erzeugen & ins 120-MB-virtual7-`.potx`-Master-Design übernehmen | Folien-Briefing gegen lokale Faktenbasis prüfen & als `.pptx` exportieren | Deck-Struktur / Marp / `.pptx`-Skript + Vorlese-Titeltest im Editor | Generator-Skripte & Fakten-/Quellen-Checks über Vault & MCP |
| **KI im Alltag** | Kapitel 4.2 Anonymisierung (`[BANK_A]`, `× 0,73` lokal) + Redlining & Meeting-Protokoll | Knowledge Folder + Code/Python-Regel für CSV/Excel statt Kopfrechnen | Workspace-Snippets, Redlining-Check & `AGENTS.md`/Spickzettel | Wiederkehrende Workflows + 5-Tool-MCP (`search_vault`, `lint_vault`, …) |
| **RAG & Wissensbasis** | Kontext-Struktur statt Dateihaufen: `_index.md`, `[[Wikilinks]]`, `3-Wege-RAG-Vergleich` (`Stichwort · Vektor · Graph`) & Zitatpflicht | Knowledge Folder mit `_index.md` & `[[Wikilinks]]`, `verbindlich > Entwurf` & `Vault-Lint` | Obsidian-Workbench (`#/vault`), `_index.md`-Navigation & 5-Tool-MCP (`search_vault`, `verify_claim`, `lint_vault`) | CLI-Suche über `_index.md` & `[[Wikilinks]]` + 5-Tool-MCP (`search_vault`, `verify_claim`, `read_article`, `list_modules`, `lint_vault`) |

Jeder Ziel-Track (`GoalId`) läuft durchgängig von Schritt 02 bis Schritt 04 mit passend zugeschnittenen Kapiteln **`4.1–4.5`** durch (ohne verwirrenden Ziel-Umschalter mitten in Schritt 04). In jedem Werkzeug steht in der App die **Kurztext-Hilfe** bereit (optional erweiterbar durch modulbezogene Audiodateien unter `public/audio/<modulId>/<clipId>.mp3`). Hinweise zur sauberen Trennung der Übungsstufen über alle IDEs, CLIs und Cloud-Hubs findest du im [Isolations-Leitfaden (`docs/ISOLATION_GUIDE.md`)](docs/ISOLATION_GUIDE.md).

### Obsidian-Workbench & 3-Wege-RAG-Vergleich
- **Obsidian-Workbench (`#/vault` & `#/m/context-engineering-projekt/vault`):** 3-Spalten-Arbeitsbereich mit Quick-Switcher (`Taste /` / `Alt+K`), Zurück/Vor-Verlauf, Light/Dark-Theme-Umschalter, lokalem Ego-Graph + Full-Canvas-Graph, Backlinks/Outgoing-Snippets (`Links`) und Gliederung (`Inhalt`).
- **3-Wege-RAG-Vergleich (`Stichwort · Vektor · Graph`):** Sowohl im Pfad **RAG & Wissensbasis** (Schritt 02) als auch im **Faktenprüfer-Labor** (Kapitel `4.4`) zeigt der Live-Vergleich auf allen **80** L1- bzw. **72** L2-Dokumenten die Unterschiede zwischen exakter Wortsuche, semantischer Vektor-Suche, `[[Wikilink]]`-Graph-Traversierung sowie Hybrid-RAG inkl. Fangfragen-Test.

---

## Live-Module im Hub (`#/hub`)

| Modul-ID | Level | Datenbasis | Fokus |
|---|---|---|---|
| `prompt-werkstatt-tierwelt` | `L1` | **80** **100 % öffentliche** Wikipedia-Artikel (*Tierwelt & Ökosysteme*, `~475 KB` Suchindex / `.md`-Gesamtpaket, über `1.350` `[[Wikilinks]]`, 0 Orphans, 0 defekte Links; in `stufe-1-chaos/docs/`, `stufe-2-skills-guardrails/docs/` und `stufe-3-obsidian-vault/{raw,wiki}/`) | Einstieg ohne Vorkenntnisse: Zero-Shot → CO-STAR, Few-Shot & RISEN, 3 Stufen, Fangfragen (`[Nicht in Quelle]`), Obsidian-Workbench (`#/vault`) |
| `context-engineering-projekt` | `L2` | **72** **100 % synthetische** Projektdokumente (`~318 KB` Gesamtpaket, `~2.000` `[[Wikilinks]]`, *Kernbank 2026*, null Echtdaten) | Projektalltag für PL, BA, Betrieb & Dev: SLAs, Runbooks, ADRs, isolierte Stufe 2 (`stufe-2-regeln/` mit gespiegelten 72 Dateien, bewusst ohne `_index.md` und ohne MCP), Stufe 3 im Modul-Root (`_index.md` + `corpus/` + MCP), `budget-kennzahlen-2026.md` (Code statt Kopfrechnen), bewusster Vorentwurf-Konflikt in `lieferanten-mail-notiz.md` vs. verbindliches `sla-betriebsmodell.md` (`lint_vault` & *Dreiklang-Risiko*) |

*(Weitere Themenideen pflegen wir in [TOPICS_BACKLOG.md](TOPICS_BACKLOG.md).)*

---

## Ergebnis-Validierung & Spickzettel (Kapitel 4.1–4.5)

Jeder Ziel-Track endet durchgängig und ohne Track-Wechsel-Bruch in passend zugeschnittenen **5 Kapiteln (`4.1–4.5`)**:
1. **Kapitel 4.1 · Praxis-Übung & 3-Schritt-Qualitäts-Check *(Pflicht)*:** Eigene Szenarien per `GoalScenarioCustomizer` anpassen, KI-Antwort einfügen und deterministisch prüfen auf echte Quellen-Zitate (`(datei.md)` / `[[Artikelname]]`), ehrliches **`[Nicht in Quelle]`**, echte Korpus-Widersprüche via `verifyClaim` — inklusive **Fake-Datei Live-Test** und **2 Urteilsfragen**.
2. **Kapitel 4.2 · Sicherheit & Anonymisierung *(Optional; Pflicht bei KI im Alltag & RAG)*:** Praxis-Drill zu Platzhaltern (`[BANK_A]`), lokaler Skalierung (`× 0,73`) und Abwehr des *Dreiklang-Risikos*.
3. **Kapitel 4.3 · Mein Spickzettel & Regel-Vorlage *(Pflicht)*:** Eigenes `AGENTS.md` / Projekt-Regelwerk mit Live-Qualitätsscore bauen (`Rolle & Scope`, `Quellen & Belege`, `Nicht-Wissen`, `Format`) und per **„Alles kopieren“** oder als Markdown (`.md`) lokal sichern — zero Tracking, 100 % im Browser.
4. **Kapitel 4.4 · Faktenprüfer-Labor & 3-Wege-RAG *(Optional; Pflicht bei RAG)*:** In-Browser-Faktenprüfer (`verify_claim`, `lint_vault`) sowie der Live-**3-Wege-RAG-Vergleich** (`Stichwort · Vektor · Graph`, Hybrid-RAG & Fangfragen-Test) auf allen 80 L1- bzw. 72 L2-Dokumenten.
5. **Kapitel 4.5 · MCP-Setup & WebMCP-Inspektor *(Optional / Vertiefung)*:** Rollenspezifische `stdio`-MCP-Konfiguration für lokale Clients sowie der integrierte Browser-**WebMCP-Inspektor** (`navigator`/`document.modelContext`).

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
# Workshop-App       : http://127.0.0.1:3777/
# Web-Präsentation   : http://127.0.0.1:3777/#/slides
# Workshop-Hub       : http://127.0.0.1:3777/#/hub
# Trainer-Bühne      : http://127.0.0.1:3777/#/beamer
# Presenter Console  : http://127.0.0.1:3777/#/beamer-presenter
```

---

## Ordnerstruktur im Repository

- `workshop-ui/` — React/Vite Workshop-App, Web-Präsentation (`#/slides`), Hub (`#/hub`), Obsidian-Workbench (`#/vault` & `#/m/context-engineering-projekt/vault`), Trainer-Bühne (`#/beamer`), Presenter Console (`#/beamer-presenter`), WebMCP-Registry & statischer Backup-Server
- `modules/` — Deklarative Modul-Pakete (`prompt-werkstatt-tierwelt/`, `context-engineering-projekt/` inkl. isoliertem `stufe-2-regeln/`-Ordner mit gespiegelten 72 Dateien)
- `shared/` — Abhängigkeitsfreie Korpus- & Ergebnis-Validierungs-Engines (`corpus-engine.mjs`, `output-validator.mjs`)
- `mcp-server/` — Abhängigkeitsfreier stdio-MCP-Server (`--module <slug>`, 5 kanonische Tools inkl. `lint_vault`) & Multi-CLI-Setup-Helfer (`setup-client.mjs`)
- `stufe-1-chaos/`, `stufe-2-skills-guardrails/`, `stufe-3-obsidian-vault/` — Drei aufeinander aufbauende L1-Übungsumgebungen
- `presentation/` — PowerPoint-Offline-Backup (`CCF_HandsOn_Prompt_Werkstatt.pptx`) sowie das dauerhafte, cluster-neutrale Master-Präsentationskonzept ([KONZEPT_V7_WORKSHOP_DECK.md](presentation/KONZEPT_V7_WORKSHOP_DECK.md)) für virtual7-Teams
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
