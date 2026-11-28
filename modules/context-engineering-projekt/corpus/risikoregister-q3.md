---
title: Risikoregister Q3 2026
category: entscheidung
group: Architektur & Governance
tags: [risiko, engpass, batch, rollback, dora]
summary: Top-3-Projektrisiken R-01 bis R-03 für den Go-Live am 15.10.2026 mit SEPA-Lastspitzen, 5.000-Event-Outbox-Alarm und synthetischen Testdaten.
---

# Risikoregister Q3 2026

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RISK-KB26-Q3` | 1.5 | 20.08.2026 | Aktiv überwacht | M. Berger ([[team-rollen-raci]]) |

Aktuelle Top-3-Projektrisiken und Steuerungsmaßnahmen für den produktiven Go-Live von Kernbank 2026 am **15. Oktober 2026** ([[rfp-kernbank-2026]]). Alle Bewertungen orientieren sich an MaRisk AT 7.2 und den DORA-IKT-Kontrollzielen.

## 1. Risikomatrix (R-01 bis R-03)

| ID | Risiko & Auswirkung | Schwere / Eintritt | Frühwarn-Trigger | Gegenmaßnahme & Quelle |
|---|---|---|---|---|
| **R-01** | Abendlicher **SEPA-Batch um 22:00 Uhr** überschreitet bei Monatsultimo-Lastspitzen das Zeitfenster vor **01:00 Uhr** | **Hoch** / Mittel | Laufzeit > 120 Min. im Pilot | Verpflichtender Lasttest vor Tag -14 + Vorab-Checkliste in [[runbook-zahlungslauf]] & [[migrationsplan-phase1]] (Owner: K. Lindner) |
| **R-02** | Rückstau in der **Transactional Outbox** verzögert Buchungsbestätigungen an Folgesysteme | **Mittel** / Mittel | **5.000 offene Events** | Schwellenwert-Alarm ab **5.000 offenen Events** + `replay_outbox --dry-run` laut [[architektur-entscheidung-01]] (Owner: T. Yilmaz) |
| **R-03** | Fehlende oder verspätete **synthetische Testdaten** verzögern die fachliche Abnahme vor Cutover | **Mittel** / Gering | Verzug vor **Tag -21** | Automatisiertes Generierungsskript 3 Wochen vor Abnahme gemäß [[datenschutz-leitlinie]] & [[team-rollen-raci]] (Owner: S. Kramer) |

## 2. Detailbewertung & Abhängigkeiten
- **Zu R-01 (SEPA-Batch-Laufzeit):** Wenn der 22:00-Uhr-Lauf das Clearing-Fenster vor 01:00 Uhr verfehlt, drohen verspätete Tagesabschlüsse. Daher prüft die **14-tägige Dual-Write-Phase** ([[migrationsplan-phase1]]) das Alt- und Neusystem parallel unter realitätsnahen Volumina. Im Störfall greift nach **30 Minuten** die Eskalation an K. Lindner zum Schutz des **4-Stunden-RTO** ([[sla-betriebsmodell]]).
- **Zu R-02 (Outbox-Rückstau):** Ein Stau über **5.000 offenen Events** weist meist auf ein Broker-Problem oder eine blockierte Partition hin. Vor jedem Eingriff schreibt [[runbook-zahlungslauf]] zwingend `replay_outbox --dry-run` vor.
- **Zu R-03 (Synthetische Testdaten):** Da [[datenschutz-leitlinie]] jede Nutzung von Echtdaten (IBAN, Namen, Adressen) strikt untersagt, muss das Testdatenskript spätestens am **Tag -21** durch **S. Kramer** abgenommen werden.

## 3. Budget- & Governance-Bezug
- Zur Abfederung von Mehraufwänden aus **R-01 bis R-03** stehen im Gesamtbudget (**1,8 Mio. EUR**) noch **175.000 EUR** in der zweckgebundenen Risiko-Reserve `AP-06` bereit ([[budget-kennzahlen-2026]]).
- Abweichende Annahmen aus dem frühen Lieferanten-Vorentwurf ([[lieferanten-mail-notiz]]) sind durch das finale SLA ([[sla-betriebsmodell]]) gegenstandslos.

Verknüpft mit: [[rfp-kernbank-2026]], [[runbook-zahlungslauf]], [[architektur-entscheidung-01]], [[datenschutz-leitlinie]], [[migrationsplan-phase1]], [[budget-kennzahlen-2026]].
