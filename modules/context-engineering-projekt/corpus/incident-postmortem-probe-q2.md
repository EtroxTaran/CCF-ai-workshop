---
title: Postmortem · Pilot-Störung Broker-Partition (Probelauf Q2)
slug: incident-postmortem-probe-q2
category: dokument
group: Betrieb & SLA
status: Abgeschlossen
updated: 29.06.2026
owner: K. Lindner
tags: [postmortem, incident, pilot, outbox, lessons-learned]
related: [runbook-outbox-stau, runbook-zahlungslauf, lenkungsausschuss-protokoll-q2, change-request-01-batch-puffer, runbook-incident-postmortem-prozess, monitoring-alerting-schwellen]
summary: Blameless Postmortem einer simulierten Broker-Partitionsstörung im Q2-Pilotlauf: Validierung des Dry-Run-Replays und abgeleitete Verbesserungen für Phase 1.
---

# Postmortem · Pilot-Störung Broker-Partition (Probelauf Q2)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `PM-Q2-01` | 1.0 | 29.06.2026 | Abgeschlossen | K. Lindner ([[team-rollen-raci]]) |

Im Rahmen des Q2-Integrationspilots (ausschließlich mit synthetischen Testdaten gemäß [[datenschutz-leitlinie]] und [[testdaten-generator-konzept]]) trat am 24.06.2026 eine simulierte Störung auf einer Broker-Partition auf. Es waren keinerlei Produktivsysteme betroffen. Dieses Dokument dient zugleich als Referenzbeispiel für das [[runbook-incident-postmortem-prozess]].

## 1. Ablauf & Zeitachse

| ID | Phase | Ereignis & Beobachtung | Ausführende / System |
|---|---|---|---|
| **PMQ-01** | **Batch-Start** | Start des Pilot-SEPA-Laufs mit 120.000 synthetischen Buchungen im regulären **22:00-Uhr-Fenster** | `sepa_batch_runner` ([[runbook-zahlungslauf]]) |
| **PMQ-02** | **Störungseintritt** | Simulierte Netzwerk-Latenz auf Broker-Knoten 2 führt zu Rückstau in `outbox_events` | Pilot-Broker / Chaos-Injection |
| **PMQ-03** | **Alarmierung** | Schwellenwert-Alarm **R-02** (**> 5.000 offene Events**) löst planmäßig nach 5 Minuten aus | [[monitoring-alerting-schwellen]] |
| **PMQ-04** | **Diagnose (Dry-Run)** | Operator führt `replay_outbox --dry-run` gemäß [[runbook-outbox-stau]] aus — Ergebnis: 0 Duplikate | `kb-ops-operator` (Vier-Augen) |
| **PMQ-05** | **Behebung & Recovery** | Nach Consumer-Neustart und `replay_outbox --execute` fällt Rückstau auf 0 Events (Dauer: **29 Min.**) | Betrieb & **K. Lindner** |

## 2. Bewertung gegen SLA & DORA-Resilienz
- **Einhaltung der Eskalationsmarke:** Die Gesamtstörungsdauer von 29 Minuten blieb knapp unterhalb der verbindlichen **30-Minuten-Eskalationsmarke** aus [[sla-betriebsmodell]] und weit unter **4 Stunden RTO**.
- **Idempotenz-Bestätigung:** Alle 120.000 Buchungen wurden ohne jede Doppelbuchung verarbeitet (bestätigt [[adr-008-idempotenz-duplikatpruefung]]).
- **Trace-Korrelation:** Durch die `trace_id` aus [[adr-05-observability-telemetry]] ließ sich der hängende Consumer binnen 6 Minuten eindeutig isolieren.
- **DORA-Nachweis:** Die Übung zählt neben [[notfalltest-protokoll-q2]] als Resilienz-Testnachweis nach DORA Art. 24–25 ([[dora-ikt-risikorahmen]]).

## 3. Abgeleitete Maßnahmen (CAPA)

| ID | Maßnahme | Zielwirkung | Umgesetzt in |
|---|---|---|---|
| **CA-01** | **Runbook-Schärfung** | Explizites Verbot eines blinden Neustarts vor `replay_outbox --dry-run` verankert | [[runbook-zahlungslauf]], [[runbook-outbox-stau]] |
| **CA-02** | **Worker-Parallelisierung (8 → 12)** | Verkürzung der Batch- & Aufholzeit für 2×-Ultimo-Lastspitzen (**R-01**) | [[change-request-01-batch-puffer]], [[lenkungsausschuss-protokoll-q2]] |
| **CA-03** | **Standardisierung Postmortem** | Überführung des Berichtsformats in ein verbindliches Betriebs-Runbook | [[runbook-incident-postmortem-prozess]] |
| **CA-04** | **Service-Desk-Drill** | Integration des Dry-Run-Szenarios in Schulungsmodul M-02 & M-03 | [[schulungsplan-fachbereich]], [[schulungsplan-filial-ops-teams]] |

## 4. Revisionssicherheit & Wiederholungsplan
- Das vollständige Simulationsprotokoll inklusive `replay_outbox --dry-run` Output, `trace_id`-Auswertung und Freigabevermerk von **K. Lindner** ist gemäß [[datenschutz-leitlinie]] für **12 Monate** im WORM-Speicher ([[audit-trail-revisionssicherheit]]) abgelegt.
- Während der [[hypercare-schichtplan-oktober-2026]]-Phase überprüft das Betriebsteam täglich die Outbox-Warteschlange gegen die Warnschwelle aus [[monitoring-alerting-schwellen]].

Verknüpft mit: [[runbook-outbox-stau]], [[runbook-zahlungslauf]], [[lenkungsausschuss-protokoll-q2]], [[change-request-01-batch-puffer]], [[monitoring-alerting-schwellen]], [[runbook-incident-postmortem-prozess]], [[adr-008-idempotenz-duplikatpruefung]].
