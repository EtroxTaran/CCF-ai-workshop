# Projekt-Kontext: virtual7 CCF Prompt-Werkstatt

Dieses Dokument dient als verbindlicher semantischer Rahmen („Source of Truth“) für alle Texte, Oberflächen, Präsentationen und Aufgaben in diesem Repository.

## Architektur & Rollen
1. **Workshop-App** (`https://etroxtaran.github.io/CCF-ai-workshop/`, offline `http://127.0.0.1:3777/`): Geführter Einstieg mit **Ziel × Werkzeug**-Auswahl und interaktivem Labor.
2. **Workshop-Hub** (`#/hub`): Modul-Auswahl über alle Live-Themen (`prompt-werkstatt-tierwelt` L1 und `context-engineering-projekt` L2) hinweg.
3. **Trainer-Bühne** (`https://etroxtaran.github.io/CCF-ai-workshop/#/beamer`, offline `http://127.0.0.1:3777/#/beamer`): Projektions-Ansicht im Tageslicht-Theme mit **5 Modi** (`0: Warm-Up` mit *Two Truths & an AI Lie* + BCG *Jagged Frontier*-Befund, `1: Stage`, `2: Demo`, `3: QR Join`, `4: Outro`), **Live-Demo** (startet auf `q3`, wechselt `q3 -> q4 -> q2 -> q1` mit Reset auf `0` beim Fragenwechsel sowie Demo-Tab 6 `Live-Check` für spontane Publikums-Claims & `lint_vault`), **Dual-Screen Presenter Console** (`#/beamer-presenter`), **Blank Screen (`B`)**, **Clicker-Tasten (`PageUp`/`PageDown`)**, **`-1m`/`+1m`**, **Test-Gong (`M`)**, **Moderatoren-Notizen (`P`)**, **Shortcut-Übersicht (`?`)**, **Dauer-Presets** (`30`/`45`/`60`/`90` Min.) und **Offline-`--lan`-Modus** (`start-beamer.bat --lan` / `./start-beamer.sh --lan` mit LAN-IP-QR-Join). Das detaillierte Regie-Dokument liegt in [PRESENTER_RUNBOOK.md](PRESENTER_RUNBOOK.md).

## Didaktischer Kern (Didactic Core)
- **Zwei Phasen im 60-Min.-Standard (30/45/60/90 Min. skalierbar):**
  - **15 Min. Aha-Kern** (Schritte 02–03): Zero-Shot vs. strukturierte Prompt-Methoden, 5 Steuerungsebenen (Prompt, Priming, System-/Projekt-Kontext `AGENTS.md`, Skills/Guardrails, Wissens-Vault + MCP), 3 Reife-Stufen (Chaos -> Guardrails -> Wissens-Vault), *Hallucination Bounty*, *Faded Guardrail Template*, *Compound Rule* sowie die Anti-Halluzinations-Fangfrage (`[Nicht in Quelle]`).
  - **30 Min. Praxis-Pfad** (Schritt 04): **Ziel-Labor** (konkretes Arbeitsziel + Werkzeug-Setup inkl. Live Focus Lanes Browser vs. IDE/Agent), vertiefter Aufbau/Check der eigenen **Wissensbasis** & **Transfer-Brücke** in den CCF-Projektalltag.
- **Ergebnis-Validierung (`OutputValidator` in `shared/output-validator.mjs`):**
  - Deterministische Prüfung generierter KI-Antworten auf **echte Quellen-Zitate** (inkl. `(datei.md)` und `[[Artikelname]]`-Auflösung gegen die Wissensbasis), **ehrliche Lücken-Markierung (`[Nicht in Quelle]`)** ohne Fangfragen-Raten sowie **echte Korpus-Widersprüche über `verifyClaim`** (Zahlen- und Negations-Abgleich gegen die Originaltexte).
  - Ergänzt durch zielspezifische Definition-of-Done-Rubriken, **6 Qualitäts-Nachweise**, **4-Säulen-Regelwerk-Check** (`AGENTS.md`), **`2×2`-Montagmorgen-Workflow-Plan** und 1-Klick-Export (`.md`/`.json`).

## Ziel × Werkzeug (Keine Spaltung)
Die **Werkzeug-Hilfe** passt Kopiervorlagen, Hinweise und Schritt-für-Schritt-Aufgaben an **4 Arbeitsumgebungen** an — ohne getrennte Lerninhalte:
- **Web-Chat** (Browser-Chats ohne lokalen Ordnerzugriff, z. B. ChatGPT, Claude.ai, Langdock, M365 Copilot, Google Gemini)
- **Desktop & Ordner** (Claude Desktop / Cowork, ChatGPT / Claude Projects, Gemini Gems, Langdock Assistants, lokale Dateiablage / Explorer)
- **IDE & Editor** (Google Antigravity, Cursor, Windsurf, VS Code + GitHub Copilot mit Workspace-Kontext)
- **Code-Agent** (Claude Code, Codex CLI, Gemini CLI, OpenCode — Terminal & **5 kanonische MCP-Tools**: `search_vault`, `verify_claim`, `read_article`, `list_modules`, `lint_vault`)

Kombiniert mit **4 Zielen** im **Ziel-Labor**:
- `Besser Prompten` · `App bauen` · `Präsentation bauen` · `KI im Alltag`

## Daten- & Compliance-Garantie
- **L1 (`prompt-werkstatt-tierwelt`):** 68 **100 % öffentliche** Wikipedia-Artikel (Tierwelt & Ökosysteme).
- **L2 (`context-engineering-projekt`):** 12 **100 % synthetische** Projektdokumente (~30 KB, *Kernbank 2026*, inkl. `budget-kennzahlen-2026.md` für deterministisches Rechnen und `lieferanten-mail-notiz.md` für `lint_vault` & *Lethal Trifecta*) sowie isolierter Stage-2-Unterordner `modules/context-engineering-projekt/stufe-2-regeln/`.
- Keinerlei interne, personenbezogene oder vertrauliche Kundendaten.
