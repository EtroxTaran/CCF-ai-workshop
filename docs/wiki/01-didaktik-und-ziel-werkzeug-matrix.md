---
title: Didaktik und Ziel-Werkzeug-Matrix
type: explanation
owner: virtual7 CCF Team
last_reviewed: 2026-12-01
---

# Didaktik und Ziel-Werkzeug-Matrix

Viele KI-Schulungen scheitern an zwei Extremen. Entweder bleiben sie bei allgemeinen Chat-Tricks ohne Qualitätsprüfung stehen, oder sie spalten Teilnehmende zu früh in technische und fachliche Gruppen auf. Die **virtual7 CCF Prompt-Werkstatt** löst diesen Konflikt durch einen gemeinsamen Kern für alle Rollen, gefolgt von einer freien Wahl aus Ziel und eigenem Arbeitswerkzeug.

## Empirischer Rahmen und Leitideen

Den inhaltlichen Aufhänger liefert die häufig zitierte Feldstudie der Boston Consulting Group (BCG) mit 758 Beraterinnen und Beratern zur sogenannten **Jagged Frontier** (gezackte Leistungs-Grenze). Innerhalb der Aufgaben, die ein Sprachmodell zuverlässig beherrscht, stieg die Ergebnisqualität um rund **40 Prozent**. Außerhalb dieser Grenze schnitten Gruppen mit KI-Einsatz jedoch um **19 Prozentpunkte schlechter** ab als ohne KI, weil sie selbstbewusst vorgetragene Fehler ungeprüft übernahmen. Der Workshop macht genau diese gezackte Grenze am konkreten Beispiel sichtbar.

Zwei weitere Grundgedanken prägen den Ablauf.
- **Hour 1 of 10:** Verlässliche Routine im KI-Alltag entsteht erfahrungsgemäß erst über etwa zehn Praxisstunden. Der Workshop liefert Stunde eins mit einem geprüften Starter-Paket für den nächsten Arbeitstag.
- **Deterministische Prüfung statt Bauchgefühl:** Ob eine Antwort hält, entscheidet ein fester Prüfmechanismus auf echte Dateinamen, markierte Wissenslücken und Zahlenkonflikte (statt eines flüchtigen Eindrucks beim Überfliegen).

## Zweiphasiger Aufbau (15 Min. Aha-Kern und 30 Min. Praxis-Pfad)

Im Standardformat für den Customer-Cluster-Finance-Tag dauert die Session **60 Minuten** (in der Trainer-Bühne proportional skalierbar auf 30, 45, 60 oder 90 Minuten). Unabhängig vom Zeitbudget bleibt die didaktische Reihenfolge gleich:

1. **Aha-Kern für den gesamten Raum (Schritte 02 und 03, ca. 15 Minuten):** Alle Teilnehmenden bearbeiten gemeinsam denselben Fall. So erleben Vertrieb, Projektleitung, Business Analyse, Betrieb und Entwicklung gleichzeitig, warum ein ungeschützter Roh-Prompt halluziniert und wie Regeln sowie verknüpfte Quellen diesen Fehler abfangen. Neben dem direkten Methodenvergleich lösen alle das *Faded Guardrail Template* (zwei fehlende Schutzregeln in einer defekten Anweisung ergänzen) und halten eine erste *Compound Rule* (aus einem erlebten Modellfehler eine dauerhafte einzeilige Regel ableiten) fest. Optional lässt sich auch die spielerische *Hallucination Bounty* zuschalten.
2. **Praxis-Pfad und Transfer-Brücke (Schritt 04, ca. 30 Minuten):** Erst nach dem gemeinsamen Kern wechselt jede Person in ihr eigenes **Ziel-Labor** und wählt dort das Werkzeug ihres Arbeitsalltags. Die fünf Kapitel **`4.1` bis `4.5`** (`4.1` Praxis-Übung & Check, `4.2` Sicherheit & Anonymisierung, `4.3` Hausregel & Spickzettel, `4.4` Faktenprüfer-Labor inkl. 3-Wege-RAG-Vergleich, `4.5` MCP-Setup) sind jeweils exakt auf das gewählte Ziel (`GoalId`) zugeschnitten — ohne verwirrenden Zielwechsel mitten in Schritt 04. Auf der Raumebene arbeiten Browser-Nutzer und IDE-/Agent-Nutzer entspannt nebeneinander, während die Qualitätskriterien für alle identisch bleiben.

## Prompt-Methoden, Steuerungsebenen und Reifestufen

In Schritt 02 und 03 der Workshop-App greifen drei Konzepte ineinander:

### Vier Prompt-Methoden
- **Zero-Shot (Baseline):** Eine kurze Frage ohne Vorlage oder Formatvorgabe. Gut als Kontrastbild, weil sie oft vage Antworten ohne Quellen liefert.
- **CO-STAR:** Sechsteilige Struktur aus Context, Objective, Style, Tone, Audience und Response. Besonders stark für Management-Memos, Briefings und E-Mails.
- **Few-Shot:** Zwei kurze Input-Output-Muster im Prompt erzwingen exakt das gewünschte Tabellen-, Listen- oder JSON-Schema.
- **RISEN mit Chain-of-Thought:** Role, Instructions, Steps, End Goal und Narrowing. Eignet sich für mehrstufige Prüfaufgaben, bei denen Schritt 1 Fakten sammelt, Schritt 2 vergleicht und Schritt 3 Lücken meldet.

### Fünf Steuerungsebenen und drei Reifestufen
Ein verlässliches KI-System stützt sich nicht allein auf den einzelnen User-Prompt. Die App zeigt fünf Ebenen von innen nach außen: **Prompt** (akuter Auftrag), **Priming** (Grundrolle zu Gesprächsbeginn), **System- und Projekt-Kontext** (`AGENTS.md` oder Assistant Instructions), **Skills und Guardrails** (wiederverwendbare Prüf-Workflows und Verbote) sowie **Wissens-Vault mit MCP** (`_index.md`, `[[Wikilinks]]` und Werkzeug-Anbindung über das Model Context Protocol).

Praktisch erfahrbar wird diese Schichtung über drei Reifestufen.
- **Stufe 1 (Chaos):** Ein einzelner, flacher Dokumentenordner ohne Regeln. Bei einer Fangfrage neigt das Modell dazu, fehlende Fakten aus allgemeinem Trainingswissen zu raten.
- **Stufe 2 (Guardrails und Skills):** Eine verbindliche `AGENTS.md` (mit Quellenpflicht und explizitem Vorwissen-Verbot) plus spezialisierte Skills erzwingen bei Wissenslücken die Ausgabe **`[Nicht in Quelle]`** und übernehmen geänderte Testwerte treu aus der lokalen Datei.
- **Stufe 3 (Wissens-Vault und MCP):** Ein strukturiertes Inhaltsverzeichnis (`_index.md`), Querverweise über `[[Wikilinks]]` und optionale Read-Only-MCP-Werkzeuge erlauben *Progressive Disclosure*. Die KI lädt gezielt nur die relevanten Dateien statt das Kontext-Fenster unnötig zu füllen.

## Die 5×4-Matrix: 5 Ziele mal 4 Werkzeuge

In Schritt 01 der Workshop-App kombiniert jede teilnehmende Person eines von fünf Arbeitszielen mit einem von vier Werkzeugen. Die didaktischen Anforderungen bleiben in allen 20 Zellen gleich. Die **Werkzeug-Hilfe** übersetzt lediglich die Handgriffe auf die jeweilige Arbeitsumgebung.

| Ziel | Kerntechniken im Ziel-Labor (Schritte 02–04) | Typisches Ergebnis |
|---|---|---|
| **Besser Prompten** | Reverse Prompting (zuerst 5 Rückfragen erzwingen), Fresh-Context Skeptical Critic (neuer Chat bricht Schmeichelei / Sycophancy), Compound Rule und 4-Item Binary Eval | Gehärteter Prompt plus dauerhafte Hausregel |
| **App bauen** | `/grill-me`-Interview zur 1-Seiten-Spezifikation, Single-File Pure HTML/JS ohne externe CDNs und ohne `eval()`/`innerHTML =`, Break-It-Test mit leeren/fiesen Eingaben | Laufendes Micro-Tool mit sichtbaren Quellenbelegen |
| **Präsentation bauen** | Storyline-First SCQA Ghost Deck (Situation, Complication, Question, Answer), Anti-Slop-Verbotsliste gegen generische Überschriften, 4-Punkte-Vorlese-Titeltest | Belegtes 5-Folien-Grundgerüst mit Lücken-Folie |
| **KI im Alltag** | 3-Minuten-Data-Room-Anonymisierung (`[BANK_A]`, lokaler geheimer Skalierungsfaktor wie `× 0,73`), Satz-für-Satz-Redlining, Code-/Python-Regel für Tabellen statt LLM-Kopfrechnen | Geprüftes Memo und wiederverwendbares Playbook |
| **RAG & Wissensbasis** | **3-Wege-RAG-Vergleich** (`Stichwort · Vektor · Graph` inkl. Hybrid-RAG & Fangfragen-Test) ab Schritt 02, Erkundung der **Obsidian-Workbench (`#/vault`)**, Strukturierung über `_index.md`, `[[Wikilinks]]`, konsequente Zitatpflicht und `lint_vault` | Sauberer RAG-Entwurf, gepflegtes `_index.md` und geprüfte Quellenkette |

Die vier unterstützten Werkzeuge bilden die reale Tool-Landschaft im Projektgeschäft ab.
1. **Web-Chat:** ChatGPT, Claude.ai, M365 Copilot und Google Gemini im Browser. Arbeitet über die kompakten Kopierpakete der App (maximal 7.500 Zeichen) oder einzelne `.md`-Uploads.
2. **Desktop & Ordner:** Claude Desktop und Cowork, ChatGPT oder Claude Projects sowie Gemini Gems. Nutzt heruntergeladene Übungsordner (`.zip`) sowie Knowledge Folder und Custom Instructions.
3. **IDE & Editor:** Google Antigravity, Cursor, Windsurf und VS Code mit GitHub Copilot. Arbeitet direkt auf Workspace-Dateien mit `AGENTS.md` und lokalen Skills.
4. **Code-Agent:** Claude Code, Codex CLI, Gemini CLI und OpenCode (inklusive OpenRouter-Free-Tier-Brücke für Teilnehmende ohne eigenes Abo). Steuert Dateien und den lokalen 5-Tool-MCP-Server im Terminal.

## Ergebnis-Validierung und Montagmorgen-Transfer

Nach dem letzten Prompt folgt in Schritt 04 (aufgeteilt in die zielspezifischen Kapitel `4.1` bis `4.5`) direkt die messbare Abnahme des eigenen Ergebnisses (je nach Raumzeit, soweit die Gruppe noch Puffer hat):

- **Deterministischer Ergebnis-Validator (`OutputValidator`):** Prüft eingefügte KI-Antworten offline im Browser auf echte Dateinamen `(datei.md)` und `[[Artikelname]]`-Verweise, erkennt erfundene Dateinamen, kontrolliert auf `[Nicht in Quelle]` bei Lücken und gleicht Zahlen- sowie Negationsaussagen über `verifyClaim` gegen den Korpus ab.
- **Definition of Done und 6 Qualitäts-Nachweise:** Zielspezifische Checklisten und ein durchgängiger Statuszähler (`OutcomeGatesDrawer`) zeigen auf einen Blick, welche Nachweise bereits erfüllt sind.
- **4-Säulen-Regelwerk-Werkbank:** Mit dem `ByouRuleBuilder` entsteht eine eigene `AGENTS.md` über die vier Säulen *Rolle & Scope*, *Quellen & Belege*, *Nicht-Wissen* und *Format*, die gegen vier binäre Checks (unter anderem eine eigene Fangfrage mit mindestens 20 Zeichen und Fragezeichen) geprüft wird.
- **`2×2`-Montagmorgen-Plan und Export:** Zum Abschluss ordnen Teilnehmende mindestens eine eigene Aufgabe in das `2×2`-Raster aus *Häufigkeit* und *Fehler-Risiko* ein, halten ein 72-Stunden-Commitment fest und laden ihr komplettes Paket als Markdown (`.md`) oder JSON (`.json`) herunter.
