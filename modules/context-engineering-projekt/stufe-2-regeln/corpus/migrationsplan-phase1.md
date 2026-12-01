---
title: Migrationsplan Phase 1 (Dual-Write & Cutover)
slug: migrationsplan-phase1
category: runbook
group: Planung & Scope
status: Abnahmebereit
updated: 25.08.2026
owner: M. Berger
tags: [migration, cutover, dual-write, rollback, golive]
related: [rfp-kernbank-2026, team-rollen-raci, risikoregister-q3, datenschutz-leitlinie, sla-betriebsmodell, runbook-zahlungslauf, cutover-drehbuch-wochenende, rollback-checkliste-phase1, datenqualitaets-report-altbestaende]
summary: Vierstufiger Migrationsplan für Kernbank 2026 mit Testdaten-Abnahme an Tag -21, 14 Tagen Dual-Write ab Tag -14, Go-Live am 15.10.2026 und Rollback-Fenster bis 04:00 Uhr.
---

# Migrationsplan Phase 1 (Go-Live 15. Oktober 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `MIG-KB26-P1` | 2.0 | 25.08.2026 | Abnahmebereit | M. Berger ([[team-rollen-raci]]) |

Sicherer Übergang vom bestehenden Alt-Gateway auf das neue Phase-1-Zahlungssystem von Kernbank 2026 ohne Unterbrechung des nächtlichen SEPA-Betriebs. Scope-Basis ist [[rfp-kernbank-2026]] (Altsystem-Archivdaten vor 2020 werden nicht migriert; keine Endkunden-Apps).

## 1. Verbindliche Migrations-Meilensteine
1. **Tag -21 (24.09.2026) — Testdaten-Abnahme:** Vollständige Abnahme der synthetischen Testdatensätze durch **S. Kramer** ([[team-rollen-raci]]) gemäß [[datenschutz-leitlinie]] und Gegenmaßnahme **R-03** ([[risikoregister-q3]], [[testdaten-generator-konzept]]). Zuvor schließt am 21.09.2026 die Bestandsbereinigung in [[datenqualitaets-report-altbestaende]] ab.
2. **Tag -14 (01.10.2026) — Start Dual-Write-Phase:** Beginn der **14-tägigen Dual-Write-Phase** (Parallelvergleich aller SEPA-Buchungen zwischen Alt- und Neusystem zur Absicherung von Risiko **R-01** im [[risikoregister-q3]]). Zusätzlich erfolgt ein Vorab-Dry-Run des [[runbook-zahlungslauf]] wie im [[meeting-notiz-kickoff]] beschlossen.
3. **Tag 0 (15. Oktober 2026 / 15.10.2026) — Produktiver Cutover:** Umschaltung auf das Neusystem nach erfolgreichem Dry-Run des [[runbook-zahlungslauf]] und bestätigter Einhaltung von **4 Stunden RTO** und **15 Minuten RPO** ([[sla-betriebsmodell]]) gemäß [[cutover-drehbuch-wochenende]].
4. **Rollback-Fenster (16.10.2026, bis 04:00 Uhr):** Bis **04:00 Uhr** morgens ist bei kritischer Abweichung ein vollständiger Rückschwenk auf das Alt-Gateway ohne Datenverlust möglich ([[rollback-checkliste-phase1]]).

## 2. Go / No-Go-Abnahmekriterien vor Tag 0
- **Dual-Write-Abgleich:** 100 % Summen- und Hash-Übereinstimmung über alle **14 Parallelbetrieb-Tage** (0 ungelöste Differenzen bei Betrags-Hashwerten, verifiziert in [[sprint-review-15-dual-write]]).
- **Outbox-Stabilität:** Keine offenen Rückstaus über **5.000 Events** ([[architektur-entscheidung-01]]) in den letzten 72 Stunden vor Cutover.
- **Audit & Compliance:** Revisionssicheres **12-Monats-Audit-Protokoll** für alle Test- und Parallel-Läufe verifiziert ([[datenschutz-leitlinie]], [[audit-trail-revisionssicherheit]]).
- **Formale Kriterien-Matrix:** Vollständige Zeichnung aller sieben Kriterien **K-01 bis K-07** aus [[abnahmekriterien-phase1]] auf der Go/No-Go-Konferenz am **14.10.2026 um 16:00 Uhr** ([[lenkungsausschuss-protokoll-q3]]).
- **Rufbereitschaft:** Alle vier Schlüsselrollen (**M. Berger**, **K. Lindner**, **T. Yilmaz**, **S. Kramer**) sind in der Cutover-Nacht ab **21:30 Uhr** direkt erreichbar.

## 3. Phasen- & Kontrollübersicht

| ID | Migrationsphase | Zeitraum | Hauptverantwortlich | Exit-Kriterium |
|---|---|---|---|---|
| **MP-01** | **Datenbereinigung & Synthetik** | Bis 24.09.2026 | **S. Kramer** | `0,00 EUR` Startsalden-Differenz, PII-Check grün |
| **MP-02** | **14-Tage-Dual-Write-Betrieb** | 01.10.–14.10.2026 | **T. Yilmaz** | 100 % Hash-Abgleich Alt vs. Neu ([[sprint-review-15-dual-write]]) |
| **MP-03** | **Cutover-Nacht (Tag 0)** | 15.10.2026, ab 21:30 Uhr | **K. Lindner** | [[cutover-drehbuch-wochenende]] + EOD vor **02:30 Uhr** |
| **MP-04** | **Hypercare-Begleitung** | 15.10.–29.10.2026 | **K. Lindner** & **M. Berger** | Stabile Batch-Läufe nach [[hypercare-schichtplan-oktober-2026]] |

## 4. Ablauf bei Rollback bis 04:00 Uhr
- Überschreitet eine Störung im Cutover-Lauf die **30-Minuten-Eskalationsmarke** ohne tragfähige Dry-Run-Lösung (`replay_outbox --dry-run`), entscheidet **Incident-Lead K. Lindner** gemeinsam mit **M. Berger** spätestens um **03:15 Uhr** über den Rückschwenk, damit das Alt-Gateway gemäß [[rollback-checkliste-phase1]] vor **04:00 Uhr** stabil übernimmt.

Begriffe siehe [[glossar-fachbegriffe]], Gesamtrahmen [[rfp-kernbank-2026]], Budgetkontrolle [[budget-kennzahlen-2026]], Krisenkommunikation [[krisenkommunikationsplan-kunden-aufsicht]].
