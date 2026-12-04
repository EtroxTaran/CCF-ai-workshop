---
title: Verbindliches Projekt-Glossar
type: reference
owner: virtual7 CCF Team
last_reviewed: 2026-12-01
---

# Verbindliches Projekt-Glossar

Dieses Glossar fasst die verbindlichen Fachbegriffe und Eigennamen der **virtual7 CCF Prompt-Werkstatt** zusammen. Die Bezeichnungen decken sich mit [CONTEXT.md](../../CONTEXT.md) sowie der In-App-Hilfe (`workshop-ui/src/data/glossary.ts`) und dienen als einheitliche Sprachbasis für Team, Moderation, KI-Agenten und NotebookLM-Abfragen.

## Workshop-Aufbau und Oberflächen

| Begriff | Bedeutung im Projekt |
|---|---|
| **CCF** | Customer Cluster Finance bei virtual7, die Zielgruppe des Clustertag-Workshops (Sales, Projektleitung, Business Analyse, Betrieb, Entwicklung). |
| **Workshop-App** | Die Teilnehmer-Weboberfläche unter `#/` (bzw. `#/m/<moduleId>`), nutzbar ohne Installation auf GitHub Pages oder lokal unter `http://127.0.0.1:3777/`. |
| **Workshop-Hub** | Modul-Übersicht unter `#/hub` mit allen verfügbaren Live-Modulen (`L1`, `L2`), Filteroptionen und dem Themen-Backlog. |
| **Obsidian-Workbench** | 3-Spalten-Reader unter `#/vault` (bzw. `#/m/<moduleId>/vault`) mit Datei-Explorer, Quick-Switcher (`Taste /` / `Alt+K`), Light/Dark-Theme-Umschalter, Zurück/Vor-Verlauf, lokalem Ego-Graph und Full-Canvas-Graph, Backlinks/Outgoing-Snippets (`Links`) und Gliederung (`Inhalt`). |
| **Trainer-Bühne** | Projektionsansicht unter `#/beamer` im kontrastreichen Tageslicht-Theme mit Timer, 5 Modi (`Warm-Up`, `Stage`, `Demo`, `QR Join` inkl. Tab `Intro: Überblick, Bedienung & Obsidian`, `Outro`) und Live-Faktencheck. |
| **Dual-Screen Presenter Console** | Zweitbildschirm-Steuerung unter `#/beamer-presenter` für Moderator:innen mit Sprechernotizen, privatem `Moderations- & Begleit-Kompass`, nächstem Cue, Timer-Korrekturen und Test-Gong. |
| **Aha-Kern** | Gemeinsamer 15-Minuten-Pflichtteil für alle im Raum (Schritte 02 und 03 der App) zu Prompt-Methoden, 3 Reifestufen und Fangfrage (optional mit *Hallucination Bounty*; im Ziel `RAG & Wissensbasis` inkl. **3-Wege-RAG-Vergleich**). |
| **Praxis-Pfad / Ziel-Labor** | Der 30-minütige Vertiefungsteil in Schritt 04 (`4.1–4.5`), in dem jede Person anhand ihres eigenen Ziels (`Besser Prompten`, `App bauen`, `Präsentation bauen`, `KI im Alltag`, `RAG & Wissensbasis`) und Werkzeugs an konkreten Arbeitsaufgaben übt. |
| **Live Focus Lanes (optional)** | Optionale Trennung während des Praxis-Sprints zwischen Browser-Nutzern und IDE-/Code-Agent-Nutzern bei identischen Prüfkriterien. |
| **Werkzeug-Hilfe** | Umschaltbare Übersetzung von Prompts und Bedienhinweisen auf die vier Arbeitsumgebungen `Web-Chat`, `Desktop & Ordner`, `IDE & Editor` und `Code-Agent`. |
| **Transfer-Brücke** | Schritt vom Workshop in den Arbeitsalltag über eigene `AGENTS.md`-Regeln, das `2×2`-Montagmorgen-Raster und das 72-Stunden-Commitment (*Hour 1 of 10*). |

## Prompting, Methoden und Schutzregeln

| Begriff | Bedeutung im Projekt |
|---|---|
| **Zero-Shot** | Kurzer Prompt ohne Beispiele, Rolle oder Formatvorgabe. Dient im Workshop als unsichere Baseline. |
| **CO-STAR** | Sechsteilige Prompt-Struktur aus Context, Objective, Style, Tone, Audience und Response für klare Business-Texte. |
| **Few-Shot** | Vorgabe von zwei kurzen Eingabe-Ausgabe-Beispielen im Prompt, damit das Modell exakt das gewünschte Schema trifft. |
| **RISEN mit Chain-of-Thought** | Struktur aus Role, Instructions, Steps, End Goal und Narrowing für schrittweise Prüf- und Vergleichsaufgaben. |
| **SCQA und Action-Title** | Storyline-Struktur (Situation, Complication, Question, Answer) für Präsentationen. Jeder Folientitel nennt als vollständige Aussage (max. 15 Wörter) das zentrale Ergebnis statt eines bloßen Themenworts. |
| **Reverse Prompting** | Methode, bei der die KI vor dem ersten Entwurf gezwungen wird, zuerst fünf klärende Rückfragen zu Zielgruppe, Quellen und Ausschlüssen zu stellen. |
| **Adversarial Critique (Skeptischer Prüfer)** | Gegenprüfung eines eigenen Entwurfs in einem komplett frischen Chat aus Sicht eines skeptischen CFOs oder Revisors, um Schmeichelei (Sycophancy) zu brechen. |
| **Compound Rule / Compound Engineering** | Prinzip, jeden erlebten KI-Fehler direkt in eine dauerhafte einzeilige Regel oder einen Test umzuwandeln (*1 Fehler = 1 Regel*). |
| **Definition of Done (DoD)** | Vorab definierte, binär (Ja/Nein) prüfbare Abnahmekriterien pro Arbeitsziel im Ziel-Labor. |
| **Guardrail (Leitplanke)** | Feste Verbots- oder Prüfregel im System-Kontext, die Raten, Erfinden und unbelegte Behauptungen stoppt. |
| **Halluzination und `[Nicht in Quelle]`** | Erfinden plausibel klingender Fakten bei fehlender Datengrundlage. Verbindlicher Marker für ehrliches Nicht-Wissen im Workshop ist `[Nicht in Quelle]`. |
| **Jagged Frontier** | Befund aus der BCG-Studie mit 758 Consultants (+40 Prozent Qualität innerhalb der KI-Kompetenz, minus 19 Prozentpunkte außerhalb bei unkritischem Vertrauen). |
| **Lethal Trifecta** | Gefährlicher Dreiklang bei KI-Agenten aus Zugriff auf private Daten, Kontakt zu ungeprüften fremden Inhalten (Prompt Injection) und Möglichkeit zur Außenwirkung. |
| **Context Rot und Smart Zone** | Qualitätsverlust bei überladenem Chatverlauf (*Context Rot*). In einem frischen Chat mit kompaktem Kontext (*Smart Zone*) arbeitet das Modell präziser. |
| **Progressive Disclosure** | Stufenweises Nachladen über ein schlankes Inhaltsverzeichnis (`_index.md`) und kurze Regeln, statt alle Dateien gleichzeitig in den Prompt zu kippen. |
| **Redlining** | Satz-für-Satz-Abgleich eines Textentwurfs gegen Originaldokumente mit den Markern `[Belegt]`, `[Widerspruch]` und `[Nicht in Quelle]`. |
| **PII und Data-Room-Anonymisierung** | Ersetzen personenbezogener oder vertraulicher Daten durch konsistente Platzhalter (wie `[BANK_A]`) plus einen rein lokal gehaltenen Skalierungsfaktor (im Drill z. B. `× 0,73`), der niemals in den KI-Prompt gelangt. |
| **Vibe-Coding vs. Agentic Engineering** | Planloses Probieren bis es zufällig läuft gegenüber Spezifikation zuerst (`/grill-me`), Nicht-Zielen, kleinen Einzelschritten und echten Break-It-Tests. |
| **Stop-Hook** | Automatisierte Prüfroutine vor Abschluss einer Agenten-Aufgabe (etwa Typecheck, Link-Check oder `verify_workshop.py`). |

## Architektur, Wissensbasis und Werkzeuge

| Begriff | Bedeutung im Projekt |
|---|---|
| **Wissensbasis (Korpus / Vault)** | Kuratierte Sammlung von Quelldokumenten eines Moduls (80 öffentliche Artikel in L1, `~475 KB`, über `1.350` `[[Wikilinks]]`; 72 synthetische Projektdokumente in L2, `~318 KB`, `~2.000` `[[Wikilinks]]`). |
| **3-Wege-RAG-Vergleich** | Interaktiver Browser-Vergleich (`Stichwort · Vektor · Graph`) in Pfad `RAG & Wissensbasis` (Schritt 02) und Labor `4.4` für Stichwortsuche, semantische Vektorsuche, `[[Wikilink]]`-Graph-Traversierung und Hybrid-RAG inkl. Fangfragen-Test. |
| **`_index.md` und `[[Wikilink]]`** | Zentrale Übersichtskarte von Stufe 3 und doppelte eckige Klammern als anklickbare Querverweise zwischen Artikeln. |
| **YAML-Frontmatter** | Strukturierter Kopfbereich zwischen `---` am Anfang einer Markdown-Datei mit Feldern wie `title`, `category`, `tags` und `source_file`. |
| **`AGENTS.md` und Skills** | Einheitlicher Projekt-Standard für Arbeitsanweisungen (`CLAUDE.md` und `GEMINI.md` verlinken per `@AGENTS.md`), ergänzt um wiederverwendbare Aufgabenpakete (`SKILL.md`). |
| **Cartridge (Modul)** | Eigenständiges Themenpaket unter `modules/<slug>/` mit `module.json`, `corpus/`, `audio-scripts.json` und optionalen Skills. |
| **MCP (lokales `stdio` vs. Remote MCP)** | Offener Standard zur Tool-Anbindung. Läuft im Workshop lokal als `stdio`-Prozess für 9 IDEs, Desktop- und CLI-Clients. Cloud-SaaS-Hubs im Browser nutzen stattdessen Instructions, Knowledge Folder oder ein freigegebenes Remote MCP (Streamable HTTP/SSE). |
| **`lint_vault`** | MCP-Tool und Browser-Check auf dokumentübergreifende Widersprüche, verwaiste Artikel und defekte `[[Wikilinks]]`. |
| **`OutputValidator`** | Deterministische Prüfengine in `shared/output-validator.mjs` für Quellenbelege, `[Nicht in Quelle]` und Zahlen-/Negationskonflikte. |
| **`Scope-Override` und Git-Root-Upward-Walk** | Ausdrückliche Überschreibungsregel in Unterordnern gegen Werkzeuge, die beim Start automatisch bis zum Git-Root nach übergeordneten Anweisungen und MCP-Configs suchen. |
| **OpenCode und OpenRouter** | Freies Terminal-Werkzeug (`opencode-ai`), das über kostenlose Free-Tier-Modelle bei OpenRouter als Brücke für Teilnehmende ohne eigenes KI-Abo dient. |
