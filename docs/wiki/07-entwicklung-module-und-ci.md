---
title: Entwicklung, Modul-Erstellung und CI-Verifikation
type: how-to
owner: virtual7 CCF Team
last_reviewed: 2026-12-01
---

# Entwicklung, Modul-Erstellung und CI-Verifikation

Wer die **virtual7 CCF Prompt-Werkstatt** um neue Themen-Module erweitert oder an UI, Engines und Skripten arbeitet, sollte den Build- und Prüfkreislauf kennen. Alle Tests und Builds laufen vollständig offline ohne Internetzugang und ohne Sprachmodell-API.

## Neues Themen-Modul anlegen

Die Schritt-für-Schritt-Vorlage steht in [CONTRIBUTING_MODULE.md](../../CONTRIBUTING_MODULE.md). Der Generator legt das Grundgerüst unter `modules/<slug>/` automatisch an:

```bash
node scripts/new_topic.mjs --slug mein-thema --title "Mein Themen-Modul" --level L2
```

Anschließend liegen eigene Markdown-Dokumente unter `modules/mein-thema/corpus/` (mit YAML-Frontmatter aus `title`, `category`, `group`, `tags` und sauberen `[[Wikilinks]]`, ausschließlich öffentliche oder synthetische Daten). In `module.json` müssen alle vier Werkzeuge unter `praxisPaths` (`web`, `desktop`, `ide`, `agent`), reale Slugs in `ragWalkSteps` und `stagePackSpecs`, mindestens eine Fangfrage (`expectedStatus: "nicht_belegt"`) und nach Möglichkeit konkrete Widersprüche (`contradictionClaims`) hinterlegt sein. Kopierbare Prompt-Felder dürfen niemals `#file:`-Tokens enthalten.

Nach jeder Bearbeitung übersetzt `scripts/build_modules.mjs` alle Module in die statischen Auslieferungspakete unter `workshop-ui/public/modules/<slug>/` sowie `catalog.json` und erzeugt synchron die `_index.md`-Dateien. Gemeinsam prüfen `scripts/build_modules.mjs`, `node scripts/lint_workshop_rules.mjs`, `node scripts/validate_modules.mjs` und `scripts/verify_workshop.py` die **80/72**-Parität über beide Wissensbasen hinweg (80 L1-Artikel über `corpus_manifest.json` sowie `stufe-1` bis `stufe-3`; 72 L2-Dokumente in `corpus/` und `stufe-2-regeln/corpus/`).

## Skript-Inventar (`scripts/`)

| Skript | Laufzeit | Aufgabe |
|---|---|---|
| `scripts/new_topic.mjs` | Node.js | Legt ein neues Modul-Gerüst mit Korpus-Beispielen, Skill-Vorlage und `module.json` an |
| `scripts/build_modules.mjs` | Node.js | Kompiliert alle Module nach `workshop-ui/public/modules/` und aktualisiert `_index.md` (`--check` für Drift-Prüfung) |
| `scripts/lint_workshop_rules.mjs` | Node.js | Erzwingt UI-, Didaktik- und Dokumentations-Guardrails (`FB-001` bis `FB-039`, inkl. 80-Artikel-Parität über `stufe-1` bis `stufe-3` und `corpus_manifest.json`) |
| `scripts/validate_modules.mjs` | Node.js | Prüft Modul-Schemas, `[[Wikilinks]]`, positive Belege, Fangfragen, `contradictionClaims` und L1-Leakage-Freiheit |
| `scripts/check_links_and_scripts.mjs` | Node.js | Prüft relative Markdown-Links in Root und `docs/`, Launcher-Zeilenenden (`.sh` LF, `.bat` CRLF ohne `%ERRORLEVEL%`-Falle) und `Scope-Override`-Header |
| `scripts/build_presentation.py` | Python (`python-pptx`) | Erzeugt die 6-seitige Backup-PowerPoint `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx` im Tageslicht-Design |
| `scripts/export_ui_data.py` | Python | Exportiert die Legacy-L1-Basisdaten nach `scripts/legacy-export/` |
| `scripts/fetch_corpus.py` | Python | Ruft die 80 öffentlichen Wikipedia-Artikel für L1 gemäß `scripts/corpus_manifest.json` ab |
| `scripts/build_vault.py` | Python | Baut aus `raw/` den vernetzten L1-Obsidian-Vault (`wiki/`, `_index.md`) |
| `scripts/generate_voice_guides.py` | Python | Optionales Hilfsskript auf Basis der modularen `audio-scripts.json` |
| `scripts/verify_workshop.py` | Python | Vollständige End-to-End-Repository-Prüfung über Multi-CLI-Spiegelungen, **80/72-Korpus-Parität** (`80` L1-Artikel / `72` L2-Dokumente), PPTX-Inhalt, Chunk-Größen und Altbegriffe |

## Die fünfstufige Verifikations-Pyramide (`L0` bis `L4`)

Vor jedem Commit oder Pull Request sichern fünf Prüfebenen die Konsistenz:

```bash
# L0: Links, Launcher (.bat/.sh) und Scope-Header prüfen
node scripts/check_links_and_scripts.mjs

# L1: Modul-Build-Sync, Workshop-Guardrails und Modul-Verträge prüfen
node scripts/build_modules.mjs --check
node scripts/lint_workshop_rules.mjs
node scripts/validate_modules.mjs

# L2: TypeScript, Vite-Production-Build und dist/-Sync
cd workshop-ui && npx tsc -b --noEmit && npm run build && cd ..

# L3: Gesamt-Repository-Check (optional --skip-pptx) sowie Unit- & Integrationstests
python scripts/verify_workshop.py
node --test tests/unit/*.test.mjs tests/integration/*.test.mjs

# L4: Browser-E2E- und Barrierefreiheitstests (Playwright + axe-core)
cd workshop-ui && npm run test:e2e && cd ..
```

Die Unit- und Integrationstests unter `tests/` testen `corpus-engine.mjs`, `output-validator.mjs`, `setup-client.mjs`, die Startskripte/Workflows, den `stdio`-MCP-Server (`mcp-server.test.mjs`), den Modulvertrag (`module-contract.test.mjs`) sowie den Offline-Server (`offline-server.test.mjs`). Die Playwright-Suite unter `workshop-ui/e2e/` verifiziert alle 5 Ziel-Pfade (`inkl. RAG & Wissensbasis`), den **3-Wege-RAG-Vergleich**, die **Obsidian-Workbench (`#/vault`)**, das Beamer-Intro inkl. `Moderations- & Begleit-Kompass`, Trainer-Generalprobe, Regressionstests und Subpath-Auslieferung unter `/CCF-ai-workshop/` inklusive `axe-core`-Barrierefreiheit.

## GitHub-Actions-Workflows (`.github/workflows/`)

Drei Workflows automatisieren Qualitätssicherung und Auslieferung auf Branch `main`:
- **`ci.yml`:** Führt im Ubuntu-Job den kompletten Durchlauf aus (`export_ui_data.py`, `build_modules.mjs --check`, `lint_workshop_rules.mjs`, `validate_modules.mjs`, `check_links_and_scripts.mjs`, Byte-Paritätsprüfung der PPTX gegen ein frisch gebautes Exemplar, `git diff --exit-code` auf `workshop-ui/public/modules/` und `workshop-ui/dist/`, `verify_workshop.py`, `node --test` und Playwright). Ein zweiter Job `verify-windows` prüft Module, Tests und die `.bat`-Launcher im echten `cmd /c` unter Windows.
- **`deploy-pages.yml`:** Baut bei jedem Push auf `main`, lässt die Tests inklusive Playwright laufen, prüft dass `workshop-ui/dist/404.html` erhalten bleibt und nicht mit `index.html` überschrieben wurde, und veröffentlicht nach GitHub Pages.
- **`release-offline.yml`:** Erzeugt auf Tags (`v*`) oder manuell drei eigenständige ZIP-Pakete: `workshop-offline-bundle.zip` (komplette statische UI samt Backup-Server, Launchern und Runbook), `tierwelt-stufe-ordner.zip` und `module-<slug>-exercises.zip`. Im selben Workflow werden die entpackten Archive direkt per `server.mjs`-Start und `mcp-server/server.mjs`-JSON-RPC-Aufruf rauchgetestet.

## Typische Stolperfallen für Entwickler und KI-Agenten

Aus den strengen CI-Gates ergeben sich vier Punkte, an denen lokale Änderungen oft hängen bleiben:
1. **Eingecheckte Build-Artefakte vergessen:** `workshop-ui/dist/`, `workshop-ui/public/modules/` und `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx` liegen versioniert im Repository. Wer `workshop-ui/src/`, `modules/` oder `scripts/build_presentation.py` anpasst, muss die zugehörigen Build-Befehle ausführen und das Resultat mit einchecken.
2. **Skill- und Korpus-Spiegelungen verletzt:** `verify_workshop.py` erzwingt exakte Textparität zwischen `.agents/skills/` und `.claude/skills/` (in L2 zusätzlich `.windsurf/skills/`) sowie zwischen `modules/context-engineering-projekt/corpus/` und `stufe-2-regeln/corpus/`. Ebenso müssen `CLAUDE.md` und `GEMINI.md` in jedem Übungsordner exakt `@AGENTS.md` enthalten.
3. **Batch- und Shell-Zeilenenden:** `.sh`-Dateien müssen LF verwenden (`bash -n` muss fehlerfrei durchlaufen), `.bat`-Dateien verlangen CRLF. Innerhalb geklammerter `if (...)`-Blöcke in `.bat`-Dateien ist `%ERRORLEVEL%` wegen der Parse-Time-Expansion in `cmd.exe` verboten. Dort greift `if errorlevel 1` oder `setlocal EnableDelayedExpansion` mit `!ERRORLEVEL!`.
4. **Harte Link- und Hygiene-Regeln:** `check_links_and_scripts.mjs` scannt alle `.md`-Dateien im Root und unter `docs/` (einschließlich `docs/wiki/`) auf kaputte relative Links, falsche GitHub-Pages-Pfade ohne `#/beamer` und defekte Launcher-Namen. Root-`AGENTS.md` und `.github/copilot-instructions.md` müssen spoilerfrei bleiben, Python-Skripte dürfen keine persönlichen Benutzerpfade enthalten.

Weitere Ideen für künftige Module stehen in [TOPICS_BACKLOG.md](../../TOPICS_BACKLOG.md) (Detail-Ausarbeitung noch offen).
