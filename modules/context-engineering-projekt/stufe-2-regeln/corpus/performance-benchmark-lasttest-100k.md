---
title: Performance-Benchmark & Lasttestbericht (Synthetische Volumina)
slug: performance-benchmark-lasttest-100k
category: dokument
group: Betrieb & SLA
status: Abgenommen
updated: 27.08.2026
owner: K. Lindner
tags: [benchmark, lasttest, performance, kapazitaet, sepa, outbox]
summary: Detaillierte Messergebnisse der synthetischen Lastläufe bis zur doppelten Monatsultimo-Last (330.000 Posten) mit 12 Workern, Outbox-Stabilität und niedrigen DB-Latenzen.
---

# Performance-Benchmark & Lasttestbericht (Synthetische Volumina)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `QA-PERF-100K` | 1.1 | 27.08.2026 | Abgenommen | K. Lindner ([[team-rollen-raci]]) |

Dieser Bericht liefert die technischen Messdaten für die Abnahme in [[sprint-review-14-zahlungslauf]] sowie den Nachweis gegen Risiko **R-01** im [[risikoregister-q3]] und Abnahmekriterium **K-01** in [[abnahmekriterien-phase1]]. Alle Lastläufe erfolgten in der produktionsnahen Staging-Umgebung mit 100 % synthetischen Datensätzen aus dem [[testdaten-generator-konzept]].

## 1. Testprofile & Gesamtdurchsatz (12 Worker gemäß CR-01)

Nach Umsetzung von [[change-request-01-batch-puffer]] (Erhöhung von 8 auf 12 parallele SEPA-Worker) wurden vier Lastprofile gegen die Zielvorgaben der [[kapazitaetsplanung-2026]] gemessen:

| ID | Lastprofil | Buchungsvolumen | Gemessene Laufzeit | Zielvorgabe | Spitzen-Durchsatz | Max. Outbox-Tiefe |
|---|---|---|---|---|---|---|
| **BM-01** | **Normaltag-Benchmark** | 45.000 Posten | 34 Minuten | <= 38 Minuten | 31 Buchungen/s | 310 Events |
| **BM-02** | **100k-Referenzlauf** | 100.000 Posten | 56 Minuten | <= 75 Minuten | 52 Buchungen/s | 640 Events |
| **BM-03** | **Monatsultimo** | 165.000 Posten | 76 Minuten | <= 92 Minuten | 64 Buchungen/s | 980 Events |
| **BM-04** | **2×-Ultimo-Stresstest** | **330.000 Posten** | **104 Minuten** | **< 120 Minuten** | **84 Buchungen/s** | **1.420 Events** |

## 2. Latenz- & Ressourcenmetriken unter 2×-Ultimo-Last (BM-04)

| ID | Komponente / Messgröße | p50 (Median) | p95 | p99 | Schwellenwert / Bewertung |
|---|---|---|---|---|---|
| **LM-01** | **DB-Commit (`ledger_entries` + `outbox_events`)** | 4,2 ms | 11,8 ms | 24,5 ms | Monatliche Partitionierung hält B-Tree-Index stabil ([[adr-04-datenbank-partitionierung]]) |
| **LM-02** | **Saldenabfrage (`account_balance_snapshots`)** | 18 ms | 46 ms | 89 ms | Klar unter 120-ms-Ziel aus [[adr-02-event-sourcing-ledger]] |
| **LM-03** | **Outbox-Relay-Verzögerung (Commit → Broker)** | 35 ms | 110 ms | 290 ms | Spitze 1.420 Events weit unter **5.000-Events-Alarm** (**R-02**) |
| **LM-04** | **NVMe-Speicherauslastung (RZ-Nord)** | 54 % | 58 % | 61 % | Deutlich unter 75-%-Warnschwelle ([[monitoring-alerting-schwellen]]) |
| **LM-05** | **WAL-Streaming-Latenz nach RZ-Süd** | 1,2 Sek. | 3,8 Sek. | 7,4 Sek. | Stabiler Puffer für **15-Min.-RPO** ([[adr-009-multi-region-replikation]]) |

## 3. Verifikation des Störungs- & Replay-Verhaltens
- Im Anschluss an das Referenz-Szenario wurde ein künstlicher Broker-Stopp ausgelöst, um das Überschreiten von **5.000 offenen Events** und die Ausführung von `replay_outbox --dry-run` und `replay_outbox --execute` ([[runbook-outbox-stau]]) zu testen.
- Die anschließende Broker-Aufholverarbeitung erreichte nach wenigen Minuten wieder eine leere Warteschlange bei **0 Duplikaten** (bestätigt durch [[adr-008-idempotenz-duplikatpruefung]]).

## 4. Schlussfolgerung & Hardware-Reserven für Go-Live (15.10.2026)
- Selbst unter doppelter Monatsultimo-Last schließt der **22:00-Uhr-SEPA-Batch** deutlich vor dem Clearing-Ziel **01:00 Uhr** und vor Start des [[runbook-tagesabschluss]] ab (Messwert siehe Zeile `BM-04`).
- Risiko **R-01** im [[risikoregister-q3]] wird damit als wirksam mitigiert eingestuft und bildet die Basis für die Abnahme durch **K. Lindner** im [[abnahmekriterien-phase1]].
- Die beobachtete CPU- und Arbeitsspeicherreserve ermöglicht zudem den reibungslosen Parallelbetrieb des Dual-Write-Abgleichsmoduls ([[migrationsplan-phase1]], [[sprint-review-15-dual-write]]) ohne Beeinträchtigung des nächtlichen Fensters.

Verknüpft mit: [[kapazitaetsplanung-2026]], [[sprint-review-14-zahlungslauf]], [[change-request-01-batch-puffer]], [[risikoregister-q3]], [[adr-008-idempotenz-duplikatpruefung]], [[monitoring-alerting-schwellen]].
