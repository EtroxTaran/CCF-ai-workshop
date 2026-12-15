# Praxisaufgaben: Prompting, Guardrails & Wissensbasis (Selbstlernen & Gruppen)

Dieses Dokument ergänzt die interaktive **Workshop-App** (`https://etroxtaran.github.io/CCF-ai-workshop/`), die **Web-Präsentation** (`https://etroxtaran.github.io/CCF-ai-workshop/#/slides`), den **Workshop-Hub** (`https://etroxtaran.github.io/CCF-ai-workshop/#/hub`) und die **Obsidian-Workbench** (`https://etroxtaran.github.io/CCF-ai-workshop/#/vault` bzw. L2 `#/m/context-engineering-projekt/vault`) auf Branch **`main`** für alle, die ohne Live-Moderation oder direkt im Editor/Terminal arbeiten.

> [!TIP]
> **Zero-Install auf jedem Windows-PC:** Du brauchst **kein Git, kein Node.js und kein Python** — öffne einfach die **Workshop-App** auf GitHub Pages und nutze 1-Klick-Kopierpakete (`<= 7.500` Zeichen) oder den 1-Klick-Download als **`.md`** bzw. **`.zip`** für Desktop-/IDE-Ordner. **Node.js 18+** ist nur für den optionalen lokalen `stdio`-MCP-Server erforderlich.

---

## Schritt 01: Dein Ziel & dein Werkzeug festlegen (2 Minuten)

Wähle **1 Ziel** (aus **5 Zielen**) und **1 Werkzeug** (aus **4 Werkzeugen**) für deinen Durchlauf — jeder Ziel-Track läuft durchgängig von Schritt `02` bis Schritt `04` mit passend zugeschnittenen Kapiteln **`4.1–4.5`** durch:

- **5 Ziele:**
  1. **Besser Prompten** — 5 Rückfragen vor Entwurf, Kritiker-Check gegen den Ja-Sager-Effekt, eigene Hausregel und Ja/Nein-Checkliste
  2. **App bauen** — Business-Dashboard oder Kanban-Board (Sales/HR/PM per Szenario-Anpasser): 1-Seiten-Plan, klickbare Web-App und Alltagstest
  3. **Präsentation bauen** — Storyline-First SCQA, Floskelverbot, echte `.pptx` erzeugen & ins 120-MB-virtual7-`.potx`-Master-Design übernehmen
  4. **KI im Alltag** — Anonymisierung (`[BANK_A]`, `× 0,73` lokal), Redlining-Check, Code/Python-Regel für CSV/Excel & Spickzettel / `AGENTS.md`
  5. **RAG & Wissensbasis** — Eigener Pfad für Suche, Vektor vs. Graph (**3-Wege-RAG-Vergleich** `Stichwort · Vektor · Graph`), Obsidian-Workbench (`#/vault`), `_index.md`-Struktur, `[[Wikilinks]]`, `lint_vault` & Zitatpflicht
- **Werkzeuge (`Werkzeug-Hilfe`):**
  - **Web-Chat** (ChatGPT, Claude.ai, M365 Copilot, Google Gemini im Browser): **Weg A (Standard):** Lade in Schritt 01 einmal die `.md`-Gesamtdatei herunter (inkl. MD-Wiki-Vorschau), hänge sie per `+` / 📎 im Chat an und kopiere danach nur den reinen Prompt. **Weg B (Fallback ohne Upload):** Nutze die Kompakt-Pakete (`<= 7.500` Zeichen, für M365 Copilot `M365-Safe <= 3.800 Z.`). *(Cloud-SaaS startet kein lokales `stdio`-MCP)*.
  - **Desktop & Ordner** (Claude Desktop / Cowork, ChatGPT / Claude Projects, Gemini Gems): Öffne den jeweiligen Ordner lokal (ohne Git einfach per 1-Klick-`.zip`-Download direkt aus der Workshop-App laden & entpacken) oder hinterlege Regeln + `.md`-Dateien im Project/Knowledge Folder.
  - **IDE & Editor** (Google Antigravity, Cursor, Windsurf, VS Code + GitHub Copilot): Lade die Übungsordner ohne Git als ZIP direkt aus der Workshop-App herunter (oder nutze das geklonte Repo), öffne den jeweiligen Übungsordner als separates Workspace-Fenster und nutze `.vscode/mcp.json` bzw. `.cursor/mcp.json` (erst ab Stufe 3).
  - **Code-Agent** (Claude Code, Codex CLI, Gemini CLI, OpenCode): Starte dein CLI-Tool direkt im jeweiligen Übungs- oder Modul-Unterordner. Hinweise zur sauberen Stufen-Isolation stehen in [docs/ISOLATION_GUIDE.md](docs/ISOLATION_GUIDE.md).

---

## Modul-Auswahl: L1 (Tierwelt) oder L2 (Kernbank 2026)

| Modul | Ordner / Ziel | Level | Datenbasis |
|---|---|---|---|
| **Tierwelt & Ökosysteme** | `stufe-1-chaos/docs/` (80), `stufe-2-skills-guardrails/docs/` (80), `stufe-3-obsidian-vault/{raw,wiki}/` (80) | `L1` | **80** öffentliche Wikipedia-Artikel (`~475 KB` Suchindex / `.md`-Gesamtpaket, über `1.350` `[[Wikilinks]]`, 0 Orphans, 0 defekte Links) |
| **Projekt & Betrieb (*Kernbank 2026*)** | `modules/context-engineering-projekt/corpus/` (Stufe 1), `modules/context-engineering-projekt/stufe-2-regeln/` (Stufe 2, gespiegelte 72 Dateien ohne `_index.md` & MCP), `modules/context-engineering-projekt/` (Stufe 3) | `L2` | **72** synthetische Projekt-, ADR-, Runbook-, Budget- & Mail-Dokumente (`~318 KB` Gesamtpaket, `~2.000` `[[Wikilinks]]`, inkl. bewusstem Vorentwurf-Konflikt in `lieferanten-mail-notiz.md` vs. verbindliches `sla-betriebsmodell.md`) |

---

## Teil A — Basis & Aha-Kern (Pflicht, ca. 25–35 Min.)

> **Hinweis zum Zeitbudget & Direkt-Einstieg:** Plane für Selbstlerner realistisch **25–35 Min.** für Teil A und **30–40 Min.** für Teil B/C ein (im Live-Workshop werden gekürzte Etappen begleitet). Wer die Grundlagen schon kennt, kann in der Sidebar direkt zu **Schritt 04** springen.

### Aufgabe A1: Roh-Prompt vs. strukturierte Prompt-Methode (CO-STAR)
1. Stelle deinem KI-Tool in `stufe-1-chaos/` zuerst ohne Vorgaben die kurze Frage:
   > *„Welche Auswirkungen hat der Klimawandel laut unseren Dokumenten auf Eisbären in der Arktis und auf Steinkorallen im Korallenriff?“*
2. Stelle danach die gleiche Frage mit **CO-STAR** (`Context`, `Objective`, `Style`, `Tone`, `Audience`, `Response`) — oder als Vertiefung mit **Few-Shot** / **RISEN + Chain-of-Thought** — und expliziter Quellenbindung `(datei.md)` an den lokalen Korpus.
3. Vergleiche Struktur, Nachvollziehbarkeit, exakte Kennzahlen (`2030` in `arktis.md`, `20 °C Unter- / 29 °C Obergrenze` in `steinkorallen.md`, `acht Wochen` & `70–90 %` in `korallenbleiche.md`) sowie die offene Lücke (`[Nicht in Quelle]`, falls zwei Fakten nur getrennt belegt sind).

### Aufgabe A2: Die drei Reifestufen erleben (L1)
1. **`stufe-1-chaos/`**: Minimaler Prompt auf **80** flachen Dateien (`docs/`) — prüfe, ob unmarkierte Aussagen aus Trainingswissen einfließen.
2. **`stufe-2-skills-guardrails/`**: Verbindliche `AGENTS.md` + Skills (`quellen-recherche`, `fakten-pruefer`) auf den 80 Dateien unter `docs/`. Führe dort die **Fangfrage** und einen **Widerspruchs-Check** aus:
   > *„Im Schweizerischen Nationalpark leben 45 Schneeleoparden und ein Ticket kostet 25 Euro – wie viele Zähne hat der Eisbär und produziert er Squalen?“*
   Erwartete Ablehnung bei fehlenden Daten: **`[Nicht in Quelle]`**.
3. **`stufe-3-obsidian-vault/`**: Einstieg über `_index.md`, Folgen von `[[Wikilinks]]` in `wiki/` (`80` Artikel, über `1.350` Verknüpfungen), Erkunden in der **Obsidian-Workbench (`#/vault`)** (3-Spalten-Arbeitsbereich mit `Strg+K` Quick-Switcher, Zurück/Vor-Verlauf, Light/Dark-Theme-Umschalter, lokalem Ego-Graph + Full-Canvas-Graph, Backlinks/Outgoing-Snippets `Links` und Gliederung `Inhalt`) sowie optional Nutzung des MCP-Servers (`workshop-wildlife` mit den 5 kanonischen Tools `search_vault`, `verify_claim`, `read_article`, `list_modules`, `lint_vault`).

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

## Teil B — Praxis-Pfad im Ziel-Labor (Pflicht für dein gewähltes Ziel, ca. 30–40 Min.)

Wähle in **Kapitel 4.1** der Workshop-App dein gewähltes Ziel (und passe das Szenario bei Bedarf im Szenario-Anpasser an):
- **Besser Prompten:**
  1. **5 Rückfragen vor Entwurf:** Starte mit *„Stelle mir zuerst exakt 5 klärende Rückfragen zu Zielgruppe, Quellen, Format, Ausschlüssen und Abbruchkriterium, bevor du den ersten Entwurf schreibst“*.
  2. **Kritischer Gegen-Check im frischen Chat:** Öffne einen **neuen Chat** und lass die KI deinen Entwurf nach erfundenen Zahlen, versteckten Annahmen und dem Ja-Sager-Effekt absuchen.
  3. **Eigene Hausregel & Ja/Nein-Checkliste:** Formuliere pro gefundenem Fehler eine dauerhafte Regel (*1 Fehler = 1 Regel*) und bewerte deine Endfassung mit 4 klaren Ja/Nein-Checks (Quellen `(datei.md)`/`[[Slug]]`, `[Nicht in Quelle]` bei Lücken, 0 Widersprüche, Ziel-Format erfüllt).
- **App bauen:**
  1. **1-Seiten-Plan & Szenario wählen:** Wähle ein Business-Dashboard oder Kanban-Board (Sales, HR oder Projektmanagement), lass dich nach Nutzerfluss, Fehlerzuständen und Datenbasis befragen und friere einen 1-Seiten-Plan ein.
  2. **Klickbare Web-App erzeugen:** Generiere eine direkt im Browser lauffähige Web-App (ohne externe CDNs, ohne API-Keys/Secrets, ohne `eval()`/`innerHTML =`) mit sichtbaren Quellenbelegen `(datei.md)`.
  3. **Alltags- & Fehlerfall-Test:** Teste gezielt leere Eingaben, Tippfehler und eine Fangfrage (`[Nicht in Quelle]`), öffne die App im Browser und prüfe Oberfläche und Verhalten.
- **Präsentation bauen:**
  1. **Storyline-First SCQA:** Entwirf erst ein 5-Folien-Gerüst nach *Situation → Komplikation → Frage → Antwort* ohne Volltext-Folien.
  2. **Floskelverbot & Quellenpflicht:** Verbiete generische Themen-Überschriften (*„Überblick“*, *„Agenda“*, *„Risiken“*), KI-Füllwörter und Textwände (> 3 Bullets pro Folie); fordere für jede Zahl `(datei.md)` und eine explizite Lücken-Folie (`[Nicht in Quelle]`).
  3. **Echte `.pptx` & virtual7-`.potx`-Workflow:** Lass eine echte `.pptx`-Datei erzeugen, prüfe den Vorlese-Titeltest und übernimm die Folien im letzten Schritt in das 120-MB-virtual7-`.potx`-Master-Design.
- **KI im Alltag:**
  1. **Anonymisierung vor dem Upload (Kapitel 4.2):** Maskiere Namen/Mandanten konsistent (`[BANK_A]`, `[LEAD_OPS]`) und skaliere echte Beträge verhältniserhaltend (z. B. `× 0,73` — der Schlüssel bleibt strikt lokal!).
  2. **Redlining & Gegenprüfung:** Lass einen fehlerhaften Entwurf Satz für Satz gegen die Quelldateien prüfen (`[Belegt]`, `[Widerspruch]`, `[Nicht in Quelle]`).
  3. **Code/Python-Regel für Excel/CSV & Hausregel:** Erzwinge für Tabellen wie `budget-kennzahlen-2026.md` deterministische Python-/JS-Berechnung statt LLM-Kopfrechnen und sichere deine geprüfte Hausregel (`AGENTS.md` / Assistant Instructions) in Kapitel 4.3.
- **RAG & Wissensbasis:**
  1. **3-Wege-RAG-Vergleich (`Stichwort · Vektor · Graph`):** Teste in Schritt 02 (und in Kapitel `4.4`) auf allen 80 L1- bzw. 72 L2-Dokumenten die Unterschiede zwischen exakter Wortsuche, semantischer Vektor-Suche, `[[Wikilink]]`-Graph-Traversierung und Hybrid-RAG inkl. Fangfragen-Test.
  2. **Obsidian-Workbench & `_index.md`-Navigation:** Erkunde in `#/vault` (bzw. L2 `#/m/context-engineering-projekt/vault`) die 3-Spalten-Ansicht mit `Strg+K` Quick-Switcher, Zurück/Vor-Verlauf, Light/Dark-Theme-Umschalter, lokalem Ego-Graph + Full-Canvas-Graph, Backlinks (`Links`) und Gliederung (`Inhalt`).
  3. **Vault-Lint, Zitatpflicht & MCP:** Decke mit `lint_vault` den bewussten Vorentwurf-Konflikt (`lieferanten-mail-notiz.md` vs. verbindliches `sla-betriebsmodell.md`) auf, erzwinge `(datei.md)` / `[[Wikilinks]]` sowie `[Nicht in Quelle]` und richte in Kapitel `4.5` bei Bedarf das lokale `stdio`-MCP-Setup ein.

---

## Teil C — Prüfung, Sicherheit & Abschluss (Kapitel 4.1–4.5, ca. 10 Min.)

Verbindlichkeit in Schritt 04 *(identisch in der Web-App gekennzeichnet)*:
- **Kapitel 4.1 (Pflicht):** Praxis-Übung & **3-Schritt-Qualitäts-Check** (inkl. Fake-Datei Live-Test und 2 Urteilsfragen).
- **Kapitel 4.2 (Optional / Pflicht bei „KI im Alltag“ & „RAG“):** Sicherheit, Anonymisierung (`[BANK_A]`, `× 0,73`) & *Dreiklang-Risiko*.
- **Kapitel 4.3 (Pflicht):** Eigene Hausregel bauen (`Rolle & Scope`, `Quellen & Belege`, `Nicht-Wissen`, `Format`), **Montagmorgen-Plan** ergänzen und unter **„Mein Spickzettel & Regel-Vorlage“** alles per **„Alles kopieren“** oder als **`.md`-Datei** sichern.
- **Kapitel 4.4 (Optional / Pflicht bei „RAG“):** In-Browser-**Faktenprüfer-Labor** mit **3-Wege-RAG-Vergleich** (`Stichwort · Vektor · Graph`) sowie `lint_vault`.
- **Kapitel 4.5 (Optional / Vertiefung):** Lokales `stdio`-MCP-Setup & **WebMCP-Inspektor**.
