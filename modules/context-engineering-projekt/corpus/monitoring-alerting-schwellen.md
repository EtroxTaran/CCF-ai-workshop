---
title: Monitoring- & Alerting-Schwellenwerte (Phase 1)
slug: monitoring-alerting-schwellen
category: dokument
group: Betrieb & SLA
status: Verbindlich
updated: 22.08.2026
owner: K. Lindner
tags: [monitoring, alerting, schwellenwerte, sla, metriken]
related: [adr-05-observability-telemetry, sla-betriebsmodell, runbook-outbox-stau, risikoregister-q3, service-desk-uebergabe, batch-scheduling-abhaengigkeitsgraph, runbook-zertifikatsrotation-mtls]
summary: Verbindliche Warn- und Alarmschwellen für SEPA-Batch-Laufzeit, Outbox-Tiefe, Datenbank-Snapshots, mTLS-Zertifikate und Eskalationszeiten.
---

# Monitoring- & Alerting-Schwellenwerte (Phase 1)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `OPS-MON-01` | 1.6 | 22.08.2026 | Verbindlich | K. Lindner ([[team-rollen-raci]]) |

Alle produktiven Dienste von **Kernbank 2026** senden Metriken über den OpenTelemetry-Standard ([[adr-05-observability-telemetry]]). Die folgende Matrix definiert die verbindlichen Warn- (Warning) und Alarmgrenzen (Critical) zum Schutz von **4 Stunden RTO** und **15 Minuten RPO** ([[sla-betriebsmodell]]).

## 1. Verbindliche Schwellenwert-Matrix

| ID | Metrik | Warnung (P3) | Kritisch (P1/P2) | Ziel-Runbook / Referenz |
|---|---|---|---|---|
| **MN-01** | `outbox_pending_events` | > 2.500 Events (5 Min.) | **> 5.000 Events** (5 Min.) | [[runbook-outbox-stau]] (**R-02** in [[risikoregister-q3]]) |
| **MN-02** | `sepa_batch_duration_min` | > 100 Min. | **> 120 Min.** | [[runbook-zahlungslauf]] (**R-01** in [[risikoregister-q3]]) |
| **MN-03** | `db_snapshot_age_min` | > 10 Min. | **> 14 Min.** | Schutz des **15 Minuten RPO** ([[sla-betriebsmodell]], [[adr-009-multi-region-replikation]]) |
| **MN-04** | `mtls_cert_days_remaining` | < 21 Tage | < 7 Tage | [[runbook-zertifikatswechsel]], [[runbook-zertifikatsrotation-mtls]] |
| **MN-05** | `api_gateway_5xx_rate` | > 0,5 % (5 Min.) | > 2,0 % (2 Min.) | [[adr-03-api-gateway-mtls]], [[api-katalog-sepa-openbanking]] |
| **MN-06** | `disk_usage_nvme_pct` | > 75 % | > 88 % | [[kapazitaetsplanung-2026]], [[adr-04-datenbank-partitionierung]] |
| **MN-07** | `melde_export_ack_delay_min` | > 20 Min. nach Export | > 30 Min. nach **02:30 Uhr** | [[bafin-meldewesen-schnittstelle]], [[runbook-tagesabschluss]] |
| **MN-08** | `hsm_kms_health_status` | 1 RZ degradiert | Beide RZ nicht erreichbar | [[adr-010-geheimnisverwaltung-hsm-kms]] |

## 2. Alarmierung, Eskalation & Triage-Wege
- **P3 (Warnung):** Automatische Ticket-Erstellung im Betriebs-Queue des [[service-desk-uebergabe]], Bearbeitung am nächsten Werktag.
- **P1/P2 (Kritisch):** Sofortige Rufbereitschafts-Benachrichtigung; bleibt ein P1-Alarm über **30 Minuten** ungelöst, eskaliert das System automatisch an **Incident-Lead K. Lindner** ([[sla-betriebsmodell]]) sowie bei Bedarf an CoreVendor Tier 2 ([[lieferanten-eskalationsmatrix-tier1]]).
- **Wartungs-Unterdrückung:** Während angekündigter Wartungen im Fenster **Sonntags 02:00–05:00 Uhr** dürfen ausschließlich geplante Wartungsalarme mit Change-Ticket stummgeschaltet werden; P1-Datenbank- und WORM-Alarme bleiben stets aktiv.

## 3. Barrierefreiheit, Datenschutz & Postmortem-Anbindung
- **Visuelle Zugänglichkeit:** Alle Alarm-Dashboards folgen [[barrierefreiheit-bfsg-pruefbericht]] (eindeutige Textkürzel `[P1]`, `[P2]`, `[P3]` zusätzlich zur Farbkodierung).
- **Datenschutz:** Alarm-Payloads enthalten ausschließlich Metrikwerte, `batch_run_id` und Komponenten-IDs — niemals Kundendaten ([[datenschutz-leitlinie]]).
- **Nachbereitung:** Jeder P1/P2-Alarm führt nach Behebung automatisch zu einer Auswertung im [[runbook-incident-postmortem-prozess]].
- **Schwellenwert-Review in Hypercare:** Während der [[hypercare-schichtplan-oktober-2026]] prüft das Betriebsteam im täglichen Standup, ob Fehlalarme (*False Positives*) auftreten und ob die Vorwarnzeiten für den **22:00-Uhr-SEPA-Batch** sowie den [[runbook-tagesabschluss]] ausreichend Reserve lassen.
- **Verfügbarkeit der Alarmierung:** Das Alerting-System läuft redundant über **RZ-Nord** und **RZ-Süd** ([[adr-009-multi-region-replikation]]), sodass Benachrichtigungen auch bei einem Standort-Ausfall ohne Verzögerung ausgelöst werden.

Verknüpft mit: [[adr-05-observability-telemetry]], [[sla-betriebsmodell]], [[runbook-outbox-stau]], [[risikoregister-q3]], [[service-desk-uebergabe]], [[batch-scheduling-abhaengigkeitsgraph]], [[runbook-zertifikatsrotation-mtls]].
