---
title: Change Request CR-01 · Erhöhung der SEPA-Batch-Parallelität
slug: change-request-01-batch-puffer
category: entscheidung
group: Planung & Scope
status: Genehmigt
updated: 30.06.2026
owner: M. Berger
tags: [change-request, cr-01, batch, budget, ap-02]
related: [budget-kennzahlen-2026, lenkungsausschuss-protokoll-q2, kapazitaetsplanung-2026, incident-postmortem-probe-q2, performance-benchmark-lasttest-100k, sprint-review-14-zahlungslauf]
summary: Genehmigter Change Request CR-01: Ausbau der SEPA-Worker von 8 auf 12 Instanzen mit +15.000 EUR auf AP-02 (budgetneutral über AP-06).
---

# Change Request CR-01 · Erhöhung der SEPA-Batch-Parallelität

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `CR-KB26-01` | 1.0 | 30.06.2026 | Genehmigt | M. Berger ([[team-rollen-raci]]) |

## 1. Änderungsanlass
Aus dem [[incident-postmortem-probe-q2]] (simulierte Broker-Störung am 24.06.2026) und der [[kapazitaetsplanung-2026]] ergab sich der Bedarf, die parallele Verarbeitungskapazität des SEPA-Batch-Gateways von 8 auf 12 Worker zu erhöhen, um auch bei 2×-Monatsultimo-Lastspitzen (Risiko **R-01** im [[risikoregister-q3]]) sicher unter 120 Minuten Laufzeit im **22:00-Uhr-Fenster** zu bleiben.

## 2. Technische Änderungen im Überblick

| ID | Komponente | Vorher (Baseline) | Nach CR-01 (Zielstand) | Verifikation |
|---|---|---|---|---|
| **CA-01** | **SEPA-Batch-Worker (`sepa_batch_runner`)** | 8 parallele Instanzen | **12 parallele Instanzen** | [[performance-benchmark-lasttest-100k]] |
| **CA-02** | **DB-Connection-Pool pro RZ** | 64 Verbindungen | 96 dynamische KMS-Leases ([[adr-010-geheimnisverwaltung-hsm-kms]]) | [[adr-04-datenbank-partitionierung]] |
| **CA-03** | **Outbox-Relay-Durchsatz** | 120 Events/s | 200 Events/s (`rate-limit` skalierbar) | [[runbook-outbox-stau]] |
| **CA-04** | **Batch-Scheduling-Integration** | Standard-Job `JOB-03` | Unveränderter Ablauf vor **01:00 Uhr** | [[batch-scheduling-abhaengigkeitsgraph]] |

## 3. Auswirkung auf Budget, Termin & Architektur
- **Kostenwirkung:** **+15.000 EUR** Mehraufwand in Arbeitspaket `AP-02 · Dual-Write & Cutover` (erfasst in [[budget-kennzahlen-2026]]).
- **Finanzierung:** Vollständige Deckung aus der zweckgebundenen Risiko-Reserve `AP-06`; das Gesamtbudget Phase 1 bleibt unverändert bei **1,8 Mio. EUR**.
- **Terminwirkung:** Keine Verschiebung des Go-Live am **15.10.2026** ([[migrationsplan-phase1]]).
- **Idempotenz-Schutz:** Durch die Erhöhung auf 12 parallele Worker steigen die gleichzeitigen DB-Transaktionen; das zweistufige Idempotenz-Verfahren aus [[adr-008-idempotenz-duplikatpruefung]] verhindert hierbei zuverlässig Race-Conditions bei doppelten `MsgId`- oder `event_id`-Einträgen.
- **Erfolgsnachweis:** Im [[sprint-review-14-zahlungslauf]] sowie im Detailbericht [[performance-benchmark-lasttest-100k]] wurde der 2×-Ultimo-Lasttest mit **104 Minuten** Laufzeit bei 330.000 Buchungen erfolgreich bestätigt; die Queue blieb dabei jederzeit unterhalb der Alarmschwelle aus [[risikoregister-q3]].

## 4. Gremienfreigabe, Revision & Compliance
- Genehmigt im [[lenkungsausschuss-protokoll-q2]] am 30.06.2026 durch **M. Berger** und die Bereichsleitung.
- Die Änderungsdokumentation erfüllt die Anforderungen an kontrollierte Änderungsprozesse nach MaRisk AT 8.2 ([[bafin-pruefungsleitfaden-marisk]]) und wird inklusive Abnahmetest im [[audit-trail-revisionssicherheit]] für **12 Monate** nachgewiesen.
- Für den produktiven Betrieb ab Go-Live überwacht [[monitoring-alerting-schwellen]] die Worker-Laufzeit und die Ressourcennutzung in beiden Rechenzentren (**RZ-Nord** und **RZ-Süd**, [[adr-009-multi-region-replikation]]).

## 5. Abnahmekriterien für den Rollout in Produktion

| ID | Prüfkriterium vor Produktivsetzung | Zielwert / Nachweis | Verantwortlich |
|---|---|---|---|
| **CB-01** | **Worker-Konfiguration in RZ-Nord & RZ-Süd** | Symmetrische 12-Instanzen-Bereitstellung | **K. Lindner** |
| **CB-02** | **Dual-Write-Kompatibilität** | 100 % Hash-Abgleich über **14 Tage** Parallelbetrieb | **T. Yilmaz** ([[sprint-review-15-dual-write]]) |
| **CB-03** | **Monitoring-Dashboard** | Aktualisierte Laufzeit-Metriken in [[adr-05-observability-telemetry]] | **K. Lindner** |

Verknüpft mit: [[budget-kennzahlen-2026]], [[lenkungsausschuss-protokoll-q2]], [[kapazitaetsplanung-2026]], [[incident-postmortem-probe-q2]], [[sprint-review-14-zahlungslauf]], [[performance-benchmark-lasttest-100k]], [[adr-008-idempotenz-duplikatpruefung]].
