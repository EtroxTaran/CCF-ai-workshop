---
title: Projekt-Wiki Übersicht · virtual7 CCF Prompt-Werkstatt
type: reference
owner: virtual7 CCF Team
last_reviewed: 2026-12-01
---

# Projekt-Wiki: virtual7 CCF Prompt-Werkstatt

Die **virtual7 CCF Prompt-Werkstatt** (`CCF-ai-workshop`) ist ein öffentliches Hands-on-Workshop-Repository für den Clustertag des **Customer Cluster Finance (CCF)** bei virtual7. Es hilft gemischten Teams aus Vertrieb, Projektleitung, Business Analyse, Betrieb und Entwicklung dabei, von freien Ad-hoc-Prompts zu nachvollziehbaren, quellenbelegten KI-Ergebnissen zu kommen. Teilnehmende brauchen auf ihrem Arbeitsrechner keine lokale Installation, weil die interaktive Web-App statisch auf GitHub Pages läuft. Lokale Übungsordner, ein Offline-Backup-Server und ein Model-Context-Protocol-(MCP-)Server stehen optional für Desktop-Apps, integrierte Entwicklungsumgebungen (IDEs) und Terminal-Agenten bereit.

Dieses Verzeichnis `docs/wiki/` bündelt das gesamte Projektwissen in neun in sich geschlossenen Markdown-Dateien. Ein neuer KI-Agent findet hier innerhalb einer Minute die Architektur, die Modul-Verträge und alle Sicherheitsregeln. Gleichzeitig ist das Paket so geschnitten, dass Sie alle neun Dateien gemeinsam in **Google NotebookLM** hochladen können.

## Online-Einstieg und lokales Backup

| Oberfläche | Online-URL (GitHub Pages) | Lokales Offline-Backup (`server.mjs`) | Zweck |
|---|---|---|---|
| Workshop-App (Guided Start) | `https://etroxtaran.github.io/CCF-ai-workshop/` | `http://127.0.0.1:3777/` | Geführter Einstieg mit 5×4-Auswahl (5 Ziele × 4 Werkzeuge) und Schritt-04-Labor (`4.1–4.5`) |
| Workshop-Hub | `https://etroxtaran.github.io/CCF-ai-workshop/#/hub` | `http://127.0.0.1:3777/#/hub` | Übersicht über alle Live-Module und den Themen-Backlog |
| Obsidian-Workbench | `https://etroxtaran.github.io/CCF-ai-workshop/#/vault` | `http://127.0.0.1:3777/#/vault` | 3-Spalten-Reader mit Quick-Switcher (`Taste /` / `Alt+K`), Ego-/Full-Canvas-Graph und Backlinks |
| Trainer-Bühne | `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer` | `http://127.0.0.1:3777/#/beamer` | Tageslicht-Projektion mit Timer, Intro-Tab, Live-Demo, QR-Join und Outro |
| Presenter Console | `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer-presenter` | `http://127.0.0.1:3777/#/beamer-presenter` | Zweitbildschirm für Moderator:innen mit Notizen, Moderations-Kompass und Gong |

Das Offline-Backup startet unter Windows per Doppelklick auf `start-workshop.bat` oder `start-beamer.bat`, unter macOS und Linux über `./start-workshop.sh` oder `./start-beamer.sh` (jeweils auf Branch `main`). Mit der Option `--lan` bindet `workshop-ui/server.mjs` an `0.0.0.0:3777` und priorisiert für den Raum-QR-Code physische LAN- oder WLAN-Schnittstellen vor VPN-Adaptern.

## Navigation im Projekt-Wiki

| Datei | Schwerpunkt | Besonders relevant für |
|---|---|---|
| [00-uebersicht.md](00-uebersicht.md) | Einstieg, URLs, Agenten-Invarianten, NotebookLM-Workflow, Repo-Landkarte | Alle Leser:innen und KI-Agenten |
| [01-didaktik-und-ziel-werkzeug-matrix.md](01-didaktik-und-ziel-werkzeug-matrix.md) | 15-Min.-Aha-Kern, 30-Min.-Praxis-Pfad, 5×4-Matrix (5 Ziele × 4 Werkzeuge), Ergebnis-Validierung | Teilnehmende, Trainer:innen, Didaktik-Reviews |
| [02-module-und-uebungswelten.md](02-module-und-uebungswelten.md) | L1 (*Tierwelt*, 80 Artikel), L2 (*Kernbank 2026*, 72 Dokumente), Fangfragen, Backlog | Modul-Autor:innen, Teilnehmende, Trainer:innen |
| [03-systemarchitektur-und-adrs.md](03-systemarchitektur-und-adrs.md) | Datenfluss, `shared/`-Engines, Lazy-Loading, alle 6 ADRs (`0001` bis `0006`) | Entwickler:innen, Architekt:innen, KI-Agenten |
| [04-workshop-ui-und-trainer-buehne.md](04-workshop-ui-und-trainer-buehne.md) | React/Vite-App, Routing, Obsidian-Workbench, 3-Wege-RAG, Bühnen-Shortcuts, Offline-Server, PPTX | Frontend-Entwickler:innen, Moderator:innen |
| [05-mcp-server-und-tool-isolation.md](05-mcp-server-und-tool-isolation.md) | 5 kanonische MCP-Tools, 9 lokale Clients, Cloud-SaaS-Grenzen, Stufen-Isolation | IDE-/CLI-Nutzer:innen, KI-Agenten, Trainer:innen |
| [06-moderation-und-durchfuehrung.md](06-moderation-und-durchfuehrung.md) | 30/45/60/90-Min.-Formate, Pre-Flight, Raum-Mechaniken, Störungs-Playbook | Moderator:innen und Co-Trainer:innen |
| [07-entwicklung-module-und-ci.md](07-entwicklung-module-und-ci.md) | Neues Modul anlegen, Skript-Inventar, L0 bis L4 Tests, CI/CD & Stolperfallen | Entwickler:innen, Maintainer, KI-Agenten |
| [08-glossar-und-begriffe.md](08-glossar-und-begriffe.md) | Verbindliche Fachbegriffe zu Didaktik, Prompting, Schutzregeln und Technik | Alle (ideal als Begriffskern für NotebookLM) |

## Schnellstart für KI-Agenten (Verbindliche Invarianten)

Wer als KI-Agent in diesem Repository arbeitet, sollte sechs Regeln beachten, bevor auch nur eine Zeile Code oder Doku geändert wird:

1. **Bereichs- und Stufen-Isolation wahren:** Root-`AGENTS.md` gilt nur im Repository-Root. In Übungsordnern (`stufe-1-chaos/`, `stufe-2-skills-guardrails/`, `stufe-3-obsidian-vault/`, `modules/context-engineering-projekt/`, `modules/context-engineering-projekt/stufe-2-regeln/`) greift jeweils ein `Scope-Override`. Beide Stufe-2-Ordner müssen frei von MCP-Konfigurationen und ohne `_index.md` bleiben.
2. **Single Source of Truth einhalten:** Such-, Widerspruchs- und Validierungslogik lebt ausschließlich in `shared/corpus-engine.mjs` und `shared/output-validator.mjs`. Sie wird identisch von der Browser-App, dem MCP-Server und den Tests importiert und darf in `shared/` keine `node:*`-Module laden.
3. **Deklarative Module synchron bauen:** Änderungen an `modules/<slug>/` erfordern `node scripts/build_modules.mjs` und `node scripts/validate_modules.mjs`. Die generierten Dateien in `workshop-ui/public/modules/` sowie `workshop-ui/dist/` und `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx` werden in der CI gegen Stale-Drift geprüft.
4. **Daten-Compliance ohne Ausnahme:** Modul L1 nutzt ausschließlich 80 öffentliche Wikipedia-Artikel (`~475 KB`), Modul L2 ausschließlich 72 synthetische Projektdokumente (`~318 KB`) rund um die fiktive *Nordstern Bank AG* (*Kernbank 2026*). Echte Kunden-, Mitarbeiter- oder Personendaten gehören nicht in dieses Repository.
5. **Root-Anweisungen spoilerfrei halten:** `AGENTS.md` und `.github/copilot-instructions.md` im Root dürfen die konkreten Fangfragen-Themen der Übungsmodule nicht verraten (`scripts/check_links_and_scripts.mjs` und `scripts/verify_workshop.py` brechen sonst ab).
6. **Vor Abschluss verifizieren:** Link-, Launcher-, Modul- und Repository-Prüfungen laufen komplett offline über Node.js und Python (siehe [07-entwicklung-module-und-ci.md](07-entwicklung-module-und-ci.md)).

## Arbeitspaket für Google NotebookLM

Für zwei schlanke, direkt einsetzbare Podcast- oder Lese-Briefings ohne Technik-Ballast liegen unter `docs/notebooklm/` zwei eigene Dokumente bereit: [01-moderator-leitfaden.md](../notebooklm/01-moderator-leitfaden.md) für die 60-Minuten-Moderation im Modul L1 und [02-teilnehmer-ablauf.md](../notebooklm/02-teilnehmer-ablauf.md) aus Sicht der Teilnehmenden.

Wenn Sie stattdessen das gesamte technische Projekt inklusive Architektur, Modulen, MCP-Tools und CI abdecken möchten, laden Sie alle neun `.md`-Dateien aus `docs/wiki/` gemeinsam in ein NotebookLM-Projekt hoch.

Für die ersten Abfragen über das Gesamt-Wiki eignen sich vier Ausgaben besonders gut:
- **Audio-Übersicht oder Briefing-Dokument:** Fasst Didaktik, L1/L2-Beispiele und technische Architektur für neue Kolleg:innen in fünf Minuten zusammen.
- **Mindmap oder Konzeptkarte:** Macht sichtbar, wie die 5 Ziele, 4 Werkzeuge, 3 Reifestufen, 5 MCP-Tools und 6 Qualitäts-Nachweise ineinandergreifen.
- **Teilnehmer-FAQ:** Nutzt `01-didaktik-und-ziel-werkzeug-matrix.md`, `05-mcp-server-und-tool-isolation.md` und `08-glossar-und-begriffe.md` für Fragen zu M365 Copilot, ChatGPT, Zero-Install und Browser-Faktenprüfer.
- **Moderations-Spickzettel:** Kombiniert `02-module-und-uebungswelten.md` mit `06-moderation-und-durchfuehrung.md` zu Zeitplan, Lösungen und Störungsreaktionen.

Zur Abgrenzung liegt im Ordner `stufe-3-obsidian-vault/wiki/` das Übungsmaterial mit 80 Tierwelt-Artikeln. Diese Übungsartikel gehören nicht zum Projekt-Wiki und sollten beim Hochladen nach NotebookLM getrennt bleiben, sofern Sie gezielt eine Übersicht über das Workshop-Projekt selbst erstellen wollen.

## Repository-Landkarte

| Pfad im Repository | Inhalt und Rolle | Einstiegsdokument |
|---|---|---|
| `README.md`, `CONTEXT.md`, `AGENTS.md` | Einstieg, verbindlicher Begriffsrahmen („Source of Truth“) und Root-Agentenregeln | [README.md](../../README.md) · [CONTEXT.md](../../CONTEXT.md) |
| `aufgaben.md`, `PRESENTER_RUNBOOK.md`, `LOESUNGEN_TRAINER.md` | Selbstlern-Aufgaben, 60-Minuten-Regiebuch 2.0 und vollständige Trainer-Lösungen | [PRESENTER_RUNBOOK.md](../../PRESENTER_RUNBOOK.md) · [LOESUNGEN_TRAINER.md](../../LOESUNGEN_TRAINER.md) |
| `CONTRIBUTING_MODULE.md`, `TOPICS_BACKLOG.md` | Leitfaden für neue Themen-Module und gepflegtes Themen-Backlog | [CONTRIBUTING_MODULE.md](../../CONTRIBUTING_MODULE.md) · [TOPICS_BACKLOG.md](../../TOPICS_BACKLOG.md) |
| `docs/` | Architektur-Entscheidungen (`adr/`), Blind-Reviews (`review/`), Isolation und dieses Projekt-Wiki (`wiki/`) | [ISOLATION_GUIDE.md](../ISOLATION_GUIDE.md) |
| `modules/` | Deklarative Modul-Cartridges (`prompt-werkstatt-tierwelt/` und `context-engineering-projekt/`) | [02-module-und-uebungswelten.md](02-module-und-uebungswelten.md) |
| `stufe-1-chaos/`, `stufe-2-skills-guardrails/`, `stufe-3-obsidian-vault/` | Drei getrennte Reifegrad-Arbeitsordner für Modul L1 | [02-module-und-uebungswelten.md](02-module-und-uebungswelten.md) |
| `shared/` | Abhängigkeitsfreie ESM-Engines (`corpus-engine.mjs`, `output-validator.mjs`) | [03-systemarchitektur-und-adrs.md](03-systemarchitektur-und-adrs.md) |
| `workshop-ui/` | React/Vite-Weboberfläche, statischer Offline-Server (`server.mjs`) und Playwright-E2E-Tests | [04-workshop-ui-und-trainer-buehne.md](04-workshop-ui-und-trainer-buehne.md) |
| `mcp-server/` | Lokaler JSON-RPC-`stdio`-MCP-Server (`server.mjs`) und Client-Installer (`setup-client.mjs`) | [mcp-server/README.md](../../mcp-server/README.md) |
| `scripts/`, `tests/`, `presentation/` | Build-, Validierungs- und PPTX-Skripte, Unit-/Integrations-Tests und 6-Folien-Offline-Backup | [07-entwicklung-module-und-ci.md](07-entwicklung-module-und-ci.md) |
