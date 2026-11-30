---
title: Postmortem · Pilot-Störung Broker-Partition (Probelauf Q2)
slug: incident-postmortem-probe-q2
category: dokument
group: Betrieb & SLA
status: Abgeschlossen
updated: 29.06.2026
owner: K. Lindner
tags: [postmortem, incident, pilot, outbox, lessons-learned]
related: [runbook-outbox-stau, runbook-zahlungslauf, lenkungsausschuss-protokoll-q2, change-request-01-batch-puffer]
summary: Blameless Postmortem einer simulierten Broker-Partitionsstörung im Q2-Pilotlauf: Validierung des Dry-Run-Replays und abgeleitete Verbesserungen für Phase 1.
---

# Postmortem · Pilot-Störung Broker-Partition (Probelauf Q2)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `PM-Q2-01` | 1.0 | 29.06.2026 | Abgeschlossen | K. Lindner ([[team-rollen-raci]]) |

Im Rahmen des Q2-Integrationspilots (ausschließlich mit synthetischen Testdaten gemäß [[datenschutz-leitlinie]]) trat am 24.06.2026 eine simulierte Störung auf einer Broker-Partition auf. Es waren keinerlei Produktivsysteme betroffen.

## 1. Ablauf & Zeitachse
- **Schritt 1 (Batch-Start):** Start des Pilot-SEPA-Laufs mit 120.000 synthetischen Buchungen im regulären 22:00-Uhr-Fenster.
- **Schritt 2 (Störungseintritt):** Simulierte Netzwerk-Latenz auf Broker-Knoten 2 führt zu einem Anstieg offener Outbox-Events.
- **Schritt 3 (Alarmierung):** Schwellenwert-Alarm **R-02** (> **5.000 offene Events**) löst planmäßig aus ([[monitoring-alerting-schwellen]]).
- **Schritt 4 (Diagnose):** Operator führt `replay_outbox --dry-run` gemäß [[runbook-outbox-stau]] aus — Ergebnis: 0 Duplikate, Ursache eindeutig als hängender Consumer identifiziert.
- **Schritt 5 (Behebung):** Nach kontrolliertem Consumer-Neustart und `replay_outbox --execute` fällt der Rückstau auf 0 Events. Gesamtstörungsdauer: **29 Minuten** (innerhalb der **30-Minuten-Eskalationsmarke**).

## 2. Abgeleitete Maßnahmen
1. **Runbook geschärft:** Das explizite Verbot eines blinden Neustarts vor `replay_outbox --dry-run` wurde prominent in [[runbook-zahlungslauf]] verankert.
2. **Worker-Parallelisierung:** Auf Basis der gemessenen Aufholzeit wurde [[change-request-01-batch-puffer]] eingereicht und im [[lenkungsausschuss-protokoll-q2]] gebilligt.

Verknüpft mit: [[runbook-outbox-stau]], [[runbook-zahlungslauf]], [[lenkungsausschuss-protokoll-q2]], [[change-request-01-batch-puffer]], [[monitoring-alerting-schwellen]].
