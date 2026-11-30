---
title: Monitoring- & Alerting-Schwellenwerte (Phase 1)
slug: monitoring-alerting-schwellen
category: dokument
group: Betrieb & SLA
status: Verbindlich
updated: 22.08.2026
owner: K. Lindner
tags: [monitoring, alerting, schwellenwerte, sla, metriken]
related: [adr-05-observability-telemetry, sla-betriebsmodell, runbook-outbox-stau, risikoregister-q3, service-desk-uebergabe]
summary: Verbindliche Warn- und Alarmschwellen für SEPA-Batch-Laufzeit, Outbox-Tiefe, Datenbank-Snapshots, mTLS-Zertifikate und Eskalationszeiten.
---

# Monitoring- & Alerting-Schwellenwerte (Phase 1)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `OPS-MON-01` | 1.6 | 22.08.2026 | Verbindlich | K. Lindner ([[team-rollen-raci]]) |

Alle produktiven Dienste von **Kernbank 2026** senden Metriken über den OpenTelemetry-Standard ([[adr-05-observability-telemetry]]). Die folgende Tabelle definiert die verbindlichen Warn- (Warning) und Alarmgrenzen (Critical).

## 1. Verbindliche Schwellenwert-Matrix

| Metrik | Warnung (P3) | Kritisch (P1/P2) | Ziel-Runbook / Referenz |
|---|---|---|---|
| `outbox_pending_events` | > 2.500 Events (5 Min.) | **> 5.000 Events** (5 Min.) | [[runbook-outbox-stau]] (**R-02** in [[risikoregister-q3]]) |
| `sepa_batch_duration_min` | > 100 Min. | **> 120 Min.** | [[runbook-zahlungslauf]] (**R-01** in [[risikoregister-q3]]) |
| `db_snapshot_age_min` | > 10 Min. | **> 14 Min.** | Schutz des **15 Minuten RPO** ([[sla-betriebsmodell]]) |
| `mtls_cert_days_remaining` | < 21 Tage | < 7 Tage | [[runbook-zertifikatswechsel]] |
| `api_gateway_5xx_rate` | > 0,5 % (5 Min.) | > 2,0 % (2 Min.) | [[adr-03-api-gateway-mtls]], [[service-desk-uebergabe]] |
| `disk_usage_nvme_pct` | > 75 % | > 88 % | [[kapazitaetsplanung-2026]] |

## 2. Alarmierung & Eskalation
- **P3 (Warnung):** Ticket-Erstellung im Betriebs-Queue des [[service-desk-uebergabe]], Bearbeitung am nächsten Werktag.
- **P1/P2 (Kritisch):** Sofortige Rufbereitschafts-Benachrichtigung; bleibt ein P1-Alarm über **30 Minuten** ungelöst, eskaliert das System automatisch an **Incident-Lead K. Lindner** ([[sla-betriebsmodell]]).

Verknüpft mit: [[adr-05-observability-telemetry]], [[sla-betriebsmodell]], [[runbook-outbox-stau]], [[risikoregister-q3]], [[service-desk-uebergabe]].
