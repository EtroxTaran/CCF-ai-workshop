---
title: Risikoregister Q3 2026
slug: risikoregister-q3
category: entscheidung
group: Architektur & Governance
status: Aktiv überwacht
updated: 20.08.2026
owner: M. Berger
tags: [risiko, engpass, batch, rollback, dora]
related: [rfp-kernbank-2026, runbook-zahlungslauf, architektur-entscheidung-01, datenschutz-leitlinie, migrationsplan-phase1, budget-kennzahlen-2026, performance-benchmark-lasttest-100k, runbook-outbox-stau, testdaten-generator-konzept]
summary: Top-3-Projektrisiken R-01 bis R-03 für den Go-Live am 15.10.2026 mit SEPA-Lastspitzen, 5.000-Event-Outbox-Alarm und synthetischen Testdaten.
---

# Risikoregister Q3 2026

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RISK-KB26-Q3` | 1.5 | 20.08.2026 | Aktiv überwacht | M. Berger ([[team-rollen-raci]]) |

Aktuelle Top-3-Projektrisiken und Steuerungsmaßnahmen für den produktiven Go-Live von Kernbank 2026 am **15. Oktober 2026** ([[rfp-kernbank-2026]]). Alle Bewertungen orientieren sich an MaRisk AT 7.2 ([[bafin-pruefungsleitfaden-marisk]]) und den Kontrollzielen im [[dora-ikt-risikorahmen]].

## 1. Risikomatrix (R-01 bis R-03)

| ID | Risiko & Auswirkung | Schwere / Eintritt | Frühwarn-Trigger | Gegenmaßnahme & Quelle |
|---|---|---|---|---|
| **R-01** | Abendlicher **SEPA-Batch um 22:00 Uhr** überschreitet bei Monatsultimo-Lastspitzen das Zeitfenster vor **01:00 Uhr** | **Hoch** / Mittel | Laufzeit > 120 Min. im Pilot | Verpflichtender Lasttest vor Tag -14 + Vorab-Checkliste in [[runbook-zahlungslauf]] & [[migrationsplan-phase1]] (Owner: K. Lindner) |
| **R-02** | Rückstau in der **Transactional Outbox** verzögert Buchungsbestätigungen an Folgesysteme | **Mittel** / Mittel | **5.000 offene Events** | Schwellenwert-Alarm ab **5.000 offenen Events** + `replay_outbox --dry-run` laut [[architektur-entscheidung-01]] (Owner: T. Yilmaz) |
| **R-03** | Fehlende oder verspätete **synthetische Testdaten** verzögern die fachliche Abnahme vor Cutover | **Mittel** / Gering | Verzug vor **Tag -21** | Automatisiertes Generierungsskript 3 Wochen vor Abnahme gemäß [[datenschutz-leitlinie]] & [[team-rollen-raci]] (Owner: S. Kramer) |

## 2. Detailbewertung & Abhängigkeiten
- **Zu R-01 (SEPA-Batch-Laufzeit):** Wenn der 22:00-Uhr-Lauf das Clearing-Fenster vor 01:00 Uhr verfehlt, drohen verspätete Tagesabschlüsse ([[runbook-tagesabschluss]], [[bafin-meldewesen-schnittstelle]]). Daher prüft die **14-tägige Dual-Write-Phase** ([[migrationsplan-phase1]]) das Alt- und Neusystem parallel unter realitätsnahen Volumina. Durch [[change-request-01-batch-puffer]] (12 Worker) sank die 2×-Ultimo-Laufzeit im [[performance-benchmark-lasttest-100k]] auf **104 Minuten**. Im Störfall greift nach **30 Minuten** die Eskalation an **K. Lindner** zum Schutz des **4-Stunden-RTO** ([[sla-betriebsmodell]]).
- **Zu R-02 (Outbox-Rückstau):** Ein Stau über **5.000 offenen Events** weist meist auf ein Broker-Problem oder eine blockierte Partition hin. Vor jedem Eingriff schreibt [[runbook-zahlungslauf]] und [[runbook-outbox-stau]] zwingend `replay_outbox --dry-run` vor; der zweistufige Duplikatschutz ([[adr-008-idempotenz-duplikatpruefung]]) verhindert Mehrfachbuchungen.
- **Zu R-03 (Synthetische Testdaten):** Da [[datenschutz-leitlinie]] jede Nutzung von Echtdaten (IBAN, Namen, Adressen) strikt untersagt, muss das Testdatenskript spätestens am **Tag -21** (24.09.2026) durch **S. Kramer** abgenommen werden (umgesetzt in [[testdaten-generator-konzept]] und [[datenqualitaets-report-altbestaende]]).

## 3. Ergänzende Betriebs- & Drittparteien-Überwachung

| ID | Beobachtetes Sekundärrisiko | Schutz- & Kontrollmechanismus | Zuständige Rolle |
|---|---|---|---|
| **R-04** | **Split-Brain bei RZ-Umschaltung** | Witness-Fencing & WAL-Check gemäß [[adr-009-multi-region-replikation]] | **K. Lindner** ([[runbook-datenbank-failover-wal-recovery]]) |
| **R-05** | **Prompt-Injection über externe Mails** | Strikte Trennung Daten vs. Instruktionen ([[lieferanten-mail-notiz]]) | **S. Kramer** ([[betriebsrat-mitbestimmung-ki-einsatz]]) |
| **R-06** | **Lieferanten-Ausfall CoreVendor** | Quellcode-Escrow (6 Mon. Eigenbetrieb) & Tier-1–3-Matrix | **M. Berger** ([[outsourcing-register-dora-art28]], [[lieferanten-eskalationsmatrix-tier1]]) |

## 4. Budget- & Governance-Bezug
- Zur Abfederung von Projekt-Abweichungen stehen im Gesamtbudget (**1,8 Mio. EUR**) nach Verrechnung der Netto-Abweichung (`+25.000 EUR`) noch **175.000 EUR** in der zweckgebundenen Risiko-Reserve `AP-06` bereit ([[budget-kennzahlen-2026]]).
- Abweichende Annahmen aus dem frühen Lieferanten-Vorentwurf ([[lieferanten-mail-notiz]]) sind durch das finale SLA ([[sla-betriebsmodell]]) gegenstandslos.

Verknüpft mit: [[rfp-kernbank-2026]], [[runbook-zahlungslauf]], [[architektur-entscheidung-01]], [[datenschutz-leitlinie]], [[migrationsplan-phase1]], [[budget-kennzahlen-2026]], [[performance-benchmark-lasttest-100k]], [[runbook-outbox-stau]].
