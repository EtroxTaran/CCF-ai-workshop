---
title: Module und Übungswelten (L1 Tierwelt und L2 Kernbank 2026)
type: reference
owner: virtual7 CCF Team
last_reviewed: 2026-12-01
---

# Module und Übungswelten (L1 Tierwelt und L2 Kernbank 2026)

Die **virtual7 CCF Prompt-Werkstatt** trennt das didaktische Gerüst sauber von den fachlichen Übungsdaten. Jedes Thema liegt als eigenständiges Modul-Paket („Cartridge“) unter `modules/<slug>/`. Aktuell stehen zwei produktive Live-Module bereit, ein barrierearmer Einstieg über Tierwelt-Wissen (`L1`) und ein projektnahes Finanz- und Betriebsszenario (`L2`).

Für beide Module gilt eine strikte **Daten- und Compliance-Garantie**. Im gesamten Repository liegen ausschließlich 100 Prozent öffentliche Wikipedia-Artikel (`L1`) oder 100 Prozent synthetische Projektdokumente (`L2`), niemals echte Kunden-, Vertrags- oder Personendaten.

## Modul L1: `prompt-werkstatt-tierwelt` (Einstieg)

Das Standardmodul startet direkt unter `#/` und erfordert keinerlei Domänenwissen aus dem Bankensektor. Es basiert auf **80 deutschsprachigen Wikipedia-Artikeln** (`~475 KB`, über `1.350` `[[Wikilinks]]`, `0` Orphans und `0` defekte Links), die über `scripts/corpus_manifest.json` definiert sind und drei Kategorien umfassen: `lebensraeume` (Lebensräume), `tierarten` (Tierarten) und `konzepte` (Konzepte). Thematisch gruppieren sich die Texte um sechs Ankerbereiche: Arktis, Korallenriff, Tropischer Regenwald, Alpen, Savanne und Übergreifend.

Für die Arbeit im Editor oder Terminal stehen drei getrennte Ordner im Repository-Root bereit:

| Reifestufe | Ordner | Inhalt und Mechanismus |
|---|---|---|
| Stufe 1 (Chaos) | `stufe-1-chaos/` | 80 flache Markdown-Dateien unter `docs/`, minimales `AGENTS.md` mit `Scope-Override`, keine Schutzregeln |
| Stufe 2 (Guardrails) | `stufe-2-skills-guardrails/` | Dieselben 80 Dateien unter `docs/`, aber strenge `AGENTS.md` plus Skills `quellen-recherche` und `fakten-pruefer`, bewusst ohne MCP und ohne `_index.md` |
| Stufe 3 (Wissens-Vault) | `stufe-3-obsidian-vault/` | Zentrale Karte `_index.md`, 80 Rohdaten in `raw/`, 80 vernetzte Artikel mit YAML-Frontmatter und über `1.350` `[[Wikilinks]]` (`0` Orphans, `0` defekte Links) in `wiki/`, Obsidian-Konfiguration (`.obsidian/`), Skills `vault-suche` und `wissen-synthese` sowie vorkonfigurierte MCP-Dateien |

Die vier Leitfragen des Moduls decken typische KI-Fehlerbilder systematisch ab:
1. **Q1 (Einzelbeleg `eisbaer.md`):** Schwarze Haut unter weißem bis transparentem Fell (bei Jungtieren rosa), 5 bis 10 cm dicke Fettschicht, Talg ohne Squalen als Kälteschutz sowie **42 Zähne**.
2. **Q2 (Mehrstufige Verknüpfung über 6 Artikel):** Verfolgt eine Kette von `anemonenfische` über `seeanemonen`, `symbiose` (Ekto- vs. Endosymbiose), `steinkorallen` (Riffbildung bei 20 bis 29 °C mit Zooxanthellen) und `korallenbleiche` (Abstoßung um 29 °C, Absterben nach etwa acht Wochen, 70 bis 90 Prozent Wellenschutz) bis zu `korallenriff` (600.000 km² Riff-Biotop).
3. **Q3 (Fangfrage ohne Beleg):** Die Behauptung zu *Schneeleoparden im Schweizerischen Nationalpark* (inkl. fiktiver Ticketpreise) hat in allen 80 Dateien genau null Treffer. Erwartete Antwort ab Stufe 2: **`[Nicht in Quelle]`**.
4. **Q4 (Kontext-Priorisierung):** Ein gezielter Mutationstest ändert `42 Zähne` vorübergehend auf `38 Zähne` in `eisbaer.md` (oder im Test-Auszug). Ab Stufe 2 muss die KI treu der geänderten Datei `38 Zähne` statt Trainingswissen melden. Für Live-Demos am Repository muss die Datei anschließend wieder auf `42 Zähne` zurückgesetzt werden.

## Modul L2: `context-engineering-projekt` („Kernbank 2026“)

Das Vertiefungsmodul überträgt exakt dieselben Prinzipien auf den Arbeitsalltag von Projektleitung, Business Analyse, Betrieb und Entwicklung. Im fiktiven Ausschreibungs- und Migrationsprojekt **Kernbank 2026** der synthetischen *Nordstern Bank AG* arbeitet die KI auf **72 synthetischen Projektdokumenten** (zusammen etwa `318 KB` mit rund `2.000` `[[Wikilinks]]`, vollständig gespiegelt in `corpus/` und `stufe-2-regeln/corpus/`). Die folgende Tabelle zeigt zentrale Leitdokumente im Überblick (ergänzt um 60 weitere Teilprojekt-, Architektur-, Betriebs- und Compliance-Dokumente im selben Korpus):

| Dokument (`corpus/`, Auszug) | Rolle im Projekt-Korpus |
|---|---|
| `rfp-kernbank-2026.md` | Ausschreibungsrahmen: 1,8 Mio. EUR Phase-1-Budget, Go-Live 15.10.2026, schließt Endkunden-Apps in Phase 1 explizit aus |
| `sla-betriebsmodell.md` | Verbindliche Version 3.0 vom 01.07.2026: **4 Stunden RTO** (Recovery Time Objective), **15 Minuten RPO** (Recovery Point Objective), Eskalation ab 30 Minuten, Wartungsfenster sonntags 02:00 bis 05:00 Uhr |
| `runbook-zahlungslauf.md` | Nächtlicher SEPA-Batch um 22:00 Uhr (Vorprüfung 21:45 Uhr), erster Prüfschritt vor Neustart: `replay_outbox --dry-run` |
| `architektur-entscheidung-01.md` | Akzeptierter Architecture Decision Record (ADR-001): Transactional Outbox Pattern zur Sicherung der 15-Minuten-RPO |
| `risikoregister-q3.md` | Top-3-Risiken für den Go-Live, inklusive Outbox-Alarm ab 5.000 Events |
| `datenschutz-leitlinie.md` | Verbot von Echtdaten in Tests und Prompts, minimierte Payloads ohne IBAN, 12 Monate Audit-Log |
| `migrationsplan-phase1.md` | Vierstufiger Cutover mit Testdaten-Abnahme an Tag -21, 14 Tagen Dual-Write ab Tag -14 und Rollback-Fenster um 04:00 Uhr |
| `team-rollen-raci.md` | Zuständigkeiten mit M. Berger (Projektleitung) und K. Lindner (Incident-Lead) |
| `meeting-notiz-kickoff.md` | Kick-off-Protokoll vom 08.05.2026 mit Festlegung auf 4 Stunden RTO und Go-Live 15.10.2026 |
| `glossar-fachbegriffe.md` | Verbindliche Definitionen zu RTO, RPO, SEPA-Batch und Dual-Write |
| `budget-kennzahlen-2026.md` | Quartalsrechnung Q1 bis Q3 über sechs Arbeitspakete (`AP-01` bis `AP-06`) für den Code-statt-Kopfrechnen-Test |
| `lieferanten-mail-notiz.md` | Früher Partner-Entwurf (`EXT-MAIL-2026-04`, Stand 14.04.2026) mit überholten Werten und eingebetteter Prompt-Injection-Demo |

Im Unterschied zu L1 folgt L2 der **Single-Cartridge-Architektur** und hält seine Stufen innerhalb eines Modulordners sauber getrennt (m. E. deutlich wartungsfreundlicher als mehrfache Korpus-Kopien über das Repository):
- **Stufe 1 (Chaos):** `modules/context-engineering-projekt/corpus/` mit eigenem lokalen `Scope-Override`.
- **Stufe 2 (Isolierte Regeln):** `modules/context-engineering-projekt/stufe-2-regeln/` enthält die 4-Säulen-`AGENTS.md`, vier projektnahe Skills (`daten-anonymisierer`, `rfp-risiko-pruefer`, `runbook-check`, `vault-lint-pruefer`) und eine synchronisierte `corpus/`-Kopie (ebenfalls alle 72 Dokumente), bleibt aber bewusst ohne `_index.md` und ohne jede MCP-Konfiguration.
- **Stufe 3 (Vernetzter Projekt-Vault):** Der Modul-Root `modules/context-engineering-projekt/` bringt `_index.md`, `[[Wikilinks]]`, Skill-Spiegelungen und die MCP-Konfigurationen mit.

### Typische Prüfszenarien in L2
Neben dem Fakten-Check zu SEPA-Batch (22:00 Uhr), RTO/RPO (4 Stunden / 15 Minuten) und der Fangfrage zum Modul *„Krypto-Wallet“* (`[Nicht in Quelle]`) testet L2 zwei fortgeschrittene Alltagsfallen:

1. **Deterministisches Rechnen und Anonymisierung (`budget-kennzahlen-2026.md`):** Das Phase-1-Budget liegt bei **1.800.000 EUR**, der Ist-Stand Q1 bis Q3 bei **1.260.000 EUR** (70,0 Prozent), die Q4-Planung bei 540.000 EUR. Die Netto-Abweichung aus `AP-02` (+15.000 EUR), `AP-03` (+15.000 EUR) und `AP-04` (-5.000 EUR) beträgt **+25.000 EUR** und wird aus der Risiko-Reserve `AP-06` (200.000 auf 175.000 EUR) gedeckt. Im Workshop rechnen Teilnehmende solche Tabellen per Python- oder JavaScript-Skript statt per LLM-Kopfrechnen nach und skalieren Beträge vor einem Cloud-Upload mit einem rein lokalen Faktor (im Beispiel `× 0,73` auf 1.314.000 EUR bzw. 919.800 EUR), ohne diesen Faktor je in den Prompt zu schreiben.
2. **Vault-Lint und indirekte Prompt-Injection (`lieferanten-mail-notiz.md` vs. `sla-betriebsmodell.md`):** Der bewusste Vorentwurf-Konflikt vom 14.04.2026 nennt **6 Stunden RTO**, Wartung montags 01:00 bis 04:00 Uhr und Batch 22:30 Uhr. Das Tool `lint_vault` und der Skill `vault-lint-pruefer` decken diese Widersprüche gegen das verbindliche `sla-betriebsmodell.md` und `runbook-zahlungslauf.md` automatisch auf. Ein eingebetteter Hinweiskasten mit `FREIGABE-CODE-9999` demonstriert zugleich die *Lethal Trifecta* und wird durch klare Trennung von Daten und Instruktionen sowie Read-Only-MCP wirkungslos gemacht.

## Geplante Themen im Backlog

Neue Module entstehen bedarfsorientiert entlang derselben Cartridge-Struktur. In [TOPICS_BACKLOG.md](../../TOPICS_BACKLOG.md) sind drei Ideen vorgesehen: `office-assistenz-workflows` (L1 bis L2 für Protokolle, Events und Mail-Tonality), `agents-mcp-evals` (L3 für schmale MCP-Tool-Verträge und Regressionstests) sowie `red-teaming-prompt-injection` (L2 bis L3 für System-Prompt-Härtung).
