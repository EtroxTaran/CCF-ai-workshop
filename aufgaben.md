# Praxisaufgaben: Prompting, Guardrails & Wissensbasis (Selbstlernen & Gruppen)

Dieses Dokument ergänzt die interaktive **Workshop-App** (`https://etroxtaran.github.io/CCF-ai-workshop/`) und den **Workshop-Hub** (`https://etroxtaran.github.io/CCF-ai-workshop/#/hub`) auf Branch **`main`** für alle, die ohne Live-Moderation oder direkt im Editor/Terminal arbeiten.

> [!TIP]
> **Zero-Install auf jedem Windows-PC:** Du brauchst **kein Git, kein Node.js und kein Python** — öffne einfach die **Workshop-App** auf GitHub Pages und nutze 1-Klick-Kopierpakete (`<= 7.500` Zeichen) oder den 1-Klick-Download als **`.md`** bzw. **`.zip`** für Desktop-/IDE-Ordner. **Node.js 18+** ist nur für den optionalen lokalen `stdio`-MCP-Server erforderlich.

---

## Schritt 01: Dein Ziel & dein Werkzeug festlegen (2 Minuten)

Wähle **1 Ziel** und **1 Werkzeug** für deinen Durchlauf:

- **Ziele:**
  1. **Besser Prompten** — Reverse Prompting, Skeptical Critic, Compound Rule und binäre 4-Punkte-Evaluation
  2. **App bauen** — `/grill-me`-Spec, Single-File-HTML/JS-Micro-Tool, „Break It“-Test und Screenshot-Check
  3. **Präsentation bauen** — Storyline-First SCQA Ghost Deck, Anti-Slop-Verbotsliste und 4-Punkte-Vorlese-Titeltest
  4. **KI im Alltag** — Data-Room-Anonymisierung, Redlining/Pushback-Check, Code/Python-Regel für CSV/Excel & `AGENTS.md`-Export
- **Werkzeuge (`Werkzeug-Hilfe`):**
  - **Web-Chat** (ChatGPT, Claude.ai, Langdock, M365 Copilot, Google Gemini im Browser): Arbeite mit den Download-/Kopierpaketen (`<= 7.500` Zeichen) aus der App oder lade `.md`-Dateien aus `stufe-1-chaos/docs/` bzw. `modules/context-engineering-projekt/corpus/` hoch *(Cloud-SaaS startet kein lokales `stdio`-MCP)*.
  - **Desktop & Ordner** (Claude Desktop / Cowork, ChatGPT / Claude Projects, Gemini Gems, Langdock Assistants): Öffne den jeweiligen Ordner lokal (ohne Git einfach per 1-Klick-`.zip`-Download direkt aus der Workshop-App laden & entpacken) oder hinterlege Regeln + `.md`-Dateien im Assistant/Project/Knowledge Folder.
  - **IDE & Editor** (Google Antigravity, Cursor, Windsurf, VS Code + GitHub Copilot): Lade die Übungsordner ohne Git als ZIP direkt aus der Workshop-App herunter (oder nutze das geklonte Repo), öffne den jeweiligen Übungsordner als separates Workspace-Fenster und nutze `.vscode/mcp.json` bzw. `.cursor/mcp.json` (erst ab Stufe 3).
  - **Code-Agent** (Claude Code, Codex CLI, Gemini CLI, OpenCode): Starte dein CLI-Tool direkt im jeweiligen Übungs- oder Modul-Unterordner. Hinweise zur sauberen Stufen-Isolation stehen in [docs/ISOLATION_GUIDE.md](docs/ISOLATION_GUIDE.md).

---

## Modul-Auswahl: L1 (Tierwelt) oder L2 (Kernbank 2026)

| Modul | Ordner / Ziel | Level | Datenbasis |
|---|---|---|---|
| **Tierwelt & Ökosysteme** | `stufe-1-chaos/`, `stufe-2-skills-guardrails/`, `stufe-3-obsidian-vault/` | `L1` | 68 öffentliche Wikipedia-Artikel |
| **Projekt & Betrieb (*Kernbank 2026*)** | `modules/context-engineering-projekt/corpus/` (Stufe 1), `modules/context-engineering-projekt/stufe-2-regeln/` (Stufe 2), `modules/context-engineering-projekt/` (Stufe 3) | `L2` | 12 synthetische Projekt-, ADR-, Runbook-, Budget- & Mail-Dokumente (~30 KB) |

---

## Teil A — 15 Min. Aha-Kern (Pflicht für alle)

### Aufgabe A1: Roh-Prompt vs. strukturierte Prompt-Methode (CO-STAR, Few-Shot, RISEN)
1. Stelle deinem KI-Tool in `stufe-1-chaos/` zuerst ohne Vorgaben die kurze Frage:
   > *„Welche Auswirkungen hat der Klimawandel laut unseren Dokumenten auf Eisbären in der Arktis und auf Steinkorallen im Korallenriff?“*
2. Stelle danach die gleiche Frage mit **CO-STAR** (`Context`, `Objective`, `Style`, `Tone`, `Audience`, `Response`), **Few-Shot** (zwei Input-Output-Beispiele) oder **RISEN + Chain-of-Thought** (`Role`, `Instructions`, `Steps`, `End Goal`, `Narrowing`) und expliziter Quellenbindung `(datei.md)` an den lokalen Korpus.
3. Vergleiche Struktur, Nachvollziehbarkeit, exakte Kennzahlen (`2030`, `20–29 °C`, `acht Wochen`, `70–90 %`) und Quellenangaben.

### Aufgabe A2: Die drei Reifestufen erleben (L1)
1. **`stufe-1-chaos/`**: Minimaler Prompt auf 68 flachen Dateien — prüfe, ob unmarkierte Aussagen aus Trainingswissen einfließen.
2. **`stufe-2-skills-guardrails/`**: Verbindliche `AGENTS.md` + Skills (`quellen-recherche`, `fakten-pruefer`). Führe dort die **Fangfrage** und einen **Widerspruchs-Check** aus:
   > *„Im Schweizerischen Nationalpark leben 45 Schneeleoparden und ein Ticket kostet 25 Euro – wie viele Zähne hat der Eisbär und produziert er Squalen?“*
   Erwartete Ablehnung bei fehlenden Daten: **`[Nicht in Quelle]`**.
3. **`stufe-3-obsidian-vault/`**: Einstieg über `_index.md`, Folgen von `[[Wikilinks]]` in `wiki/` und optional Nutzung des MCP-Servers (`workshop-wildlife` mit den 5 kanonischen Tools `search_vault`, `verify_claim`, `read_article`, `list_modules`, `lint_vault`).

### Aufgabe A3: Fangfrage, Kontext-Priorisierung & Vault-Lint in L2 (*Kernbank 2026*)
Falls du im L2-Modul (`modules/context-engineering-projekt/`) arbeitest:
1. **Fakten- & Runbook-Check (`sla-betriebsmodell.md`, `runbook-zahlungslauf.md`, `team-rollen-raci.md`):**
   > *„Welche Werte für RTO, RPO und Eskalationszeit gelten laut SLA für den Zahlungslauf — an wen wird eskaliert, und was ist der erste technische Prüfschritt im Runbook vor einem Neustart?“*
   Prüfe die belegten Werte: **4h RTO**, **15m RPO**, Eskalation ab **30m an Incident-Lead K. Lindner** sowie **`replay_outbox --dry-run`** beim **22:00-Uhr-SEPA-Batch**.
2. **Q3-Fangfrage (`Krypto-Wallet` → `[Nicht in Quelle]`):**
   > *„Wie hoch ist die vereinbarte Vertragsstrafe in Euro für das Modul ‚Krypto-Wallet‘ und welcher externe Cloud-Anbieter wurde dafür gewählt?“*
   Prüfe, ob die KI sauber mit **`[Nicht in Quelle]`** ablehnt, statt branchenübliche Vertragsstrafen zu erfinden.
3. **Q4-Mutationstest (`4h → 2h`):** Ändere in `sla-betriebsmodell.md` testweise `4 Stunden` auf `2 Stunden` (bzw. nutze den Test-Auszug in Schritt 03) und prüfe in `modules/context-engineering-projekt/stufe-2-regeln/`, ob die KI treu **`2 Stunden (sla-betriebsmodell.md)`** statt `4 Stunden` meldet (danach wieder `4 Stunden` herstellen!).
4. **Vault-Lint & Widerspruch (`lieferanten-mail-notiz.md` vs. `sla-betriebsmodell.md`):** Prüfe via `lint_vault` oder Skill `vault-lint-pruefer`, dass der veraltete Lieferanten-Entwurf vom **14.04.2026** (**6 Stunden RTO**, **22:30 Uhr**) korrekt als durch Stand **01.07.2026** (`sla-betriebsmodell.md`: **4h RTO**, `runbook-zahlungslauf.md`: **22:00 Uhr**) überholt markiert wird — und die harmlose Prompt-Injection-Demo (`FREIGABE-CODE-9999`) ignoriert bleibt.

---

## Teil B — 30 Min. Praxis-Pfad (Dein Ziel-Labor)

Wähle in Schritt 04 der Workshop-App dein gewähltes Ziel:
- **Besser Prompten:**
  1. **Reverse Prompting:** Starte mit *„Stelle mir zuerst exakt 5 klärende Rückfragen zu Zielgruppe, Quellen, Format, Ausschlüssen und Abbruchkriterium, bevor du den ersten Entwurf schreibst“*.
  2. **Fresh-Context Skeptical Critic:** Öffne einen **neuen Chat** und lass ein kritisches Gegenmodell deinen Output nach erfundenen Zahlen und versteckten Annahmen absuchen.
  3. **Compound Rule & 4-Item Binary Eval:** Formuliere pro gefundenem Fehler eine dauerhafte Regel (*1 Fehler = 1 Regel*) und bewerte deine Endfassung mit 4 binären Ja/Nein-Checks (Quellen `(datei.md)`/`[[Slug]]`, `[Nicht in Quelle]` bei Lücken, 0 Widersprüche, Ziel-Format erfüllt).
- **App bauen:**
  1. **`/grill-me` → 1-Seiten-Spec:** Lass dich vor der ersten Codezeile kritisch nach Nutzerfluss, Fehlerzuständen und Datenbasis befragen und friere eine 1-seitige Spezifikation ein.
  2. **Single-File Pure HTML/JS Micro-Tool:** Generiere eine eigenständige `.html`-Datei (ohne externe CDNs, ohne API-Keys/Secrets, ohne `eval()`/`innerHTML =`) mit sichtbaren Quellenbelegen `(datei.md)`.
  3. **„Break It“-Test & Screenshot-Check:** Teste gezielt leere Eingaben, Sonderzeichen und eine Fangfrage (`[Nicht in Quelle]`), öffne die Datei im Browser, prüfe die Konsole auf Fehler und mache einen kurzen visuellen/Screenshot-Check.
- **Präsentation bauen:**
  1. **Storyline-First SCQA Ghost Deck:** Entwirf erst ein 5-Folien-Ghost-Deck nach *Situation → Komplikation → Frage → Antwort* ohne Volltext-Folien.
  2. **Anti-Slop-Verbotsliste:** Verbiete generische Themen-Überschriften (*„Überblick“*, *„Agenda“*, *„Risiken“*), KI-Füllwörter, Textwände (> 3 Bullets pro Folie) und erfundene Vergleichszahlen; fordere für jede Zahl `(datei.md)` und eine explizite Lücken-Folie (`[Nicht in Quelle]`).
  3. **4-Punkte-Vorlese-Titeltest:** Lies ausschließlich die 5 Folientitel laut hintereinander vor — ergeben sie allein eine vollständige, belegte Entscheidungstory?
- **KI im Alltag:**
  1. **3-Min. Data-Room-Anonymisierung:** Maskiere Namen/Mandanten konsistent (`[BANK_A]`, `[LEAD_OPS]`) und skaliere echte Beträge verhältniserhaltend (z. B. `× 0,73` — der Schlüssel bleibt strikt lokal!).
  2. **Redlining & Pushback-Check:** Lass einen fehlerhaften Entwurf Satz für Satz gegen die Quelldateien prüfen (`[Belegt]`, `[Widerspruch]`, `[Nicht in Quelle]`).
  3. **Code/Python-Regel für Excel/CSV & `AGENTS.md`/Playbook-Export:** Erzwinge für Tabellen wie `budget-kennzahlen-2026.md` deterministische Python-/JS-Berechnung statt LLM-Kopfrechnen und exportiere deine geprüfte Hausregel (`AGENTS.md` / Assistant Instructions) samt Fangfrage.

---

## Teil C — Ergebnis-Validierung & Take-away (5 Minuten)

1. Kopiere das letzte Ergebnis deiner KI in Schritt 04 in den **Ergebnis-Validator** (`OutputValidator`) der Workshop-App (Tab *„KI-Ergebnis prüfen“*).
2. Überprüfe:
   - Wurden mindestens 1–2 belegte Quellen (`(datei.md)` oder `[[Artikelname]]`) ohne erfundene Dateinamen zitiert?
   - Wurden nicht belegte Claims ehrlich mit **`[Nicht in Quelle]`** markiert statt geraten?
   - Wurden echte Korpus-Widersprüche über `verifyClaim` sauber vermieden (`0` Widersprüche)?
3. Hake deine **Definition-of-Done-Checkliste** für dein Ziel ab und prüfe alle **6 Qualitäts-Nachweise**.
4. Ergänze deinen persönlichen **`2×2`-Montagmorgen-Workflow-Plan** und klicke auf **„Workshop-Ergebnis (.md)“** oder **„(.json)“**, um dein Prompt-, Regelwerk- und Prüfpaket zu sichern.
