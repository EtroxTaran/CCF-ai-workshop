---
title: ADR-005 · Einheitliche Observability & OpenTelemetry-Standard
slug: adr-05-observability-telemetry
category: entscheidung
group: Architektur & Governance
status: Akzeptiert
updated: 03.07.2026
owner: T. Yilmaz
tags: [adr, observability, telemetry, logging, monitoring]
related: [monitoring-alerting-schwellen, datenschutz-leitlinie, audit-trail-revisionssicherheit, systemlandschaft-ueberblick, gdpr-loeschkonzept-datenaufbewahrung, runbook-incident-postmortem-prozess]
summary: Akzeptierter ADR-005: Standardisierte strukturierte Logs, Metriken und Traces per OpenTelemetry mit strikter PII-Maskierung für Kernbank 2026.
---

# ADR-005 · Einheitliche Observability & OpenTelemetry-Standard

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-005` | 1.1 | 03.07.2026 | Akzeptiert | T. Yilmaz ([[team-rollen-raci]]) |

## 1. Zielsetzung
Für eine schnelle Ursachenanalyse im Störfall — deutlich unterhalb der Eskalationsgrenze von **30 Minuten** aus [[sla-betriebsmodell]] — benötigen Betrieb und Entwicklung eine durchgängige Korrelation über alle Dienste der [[systemlandschaft-ueberblick]]. Gleichzeitig darf Observability niemals zu einem Datenschutz- oder Mitbestimmungsrisiko werden ([[datenschutz-leitlinie]], [[betriebsrat-mitbestimmung-ki-einsatz]]).

## 2. Entscheidung
Alle Phase-1-Komponenten exportieren Telemetrie über das **OpenTelemetry-Protokoll (OTLP)** an die interne Beobachtungsplattform:
- **Korrelations-ID:** Jeder SEPA-Sammelauftrag und jede Einzelbuchung erhält eine eindeutige `trace_id` (`X-Correlation-Id` aus [[api-katalog-sepa-openbanking]]) und `batch_run_id`, die vom Gateway-Eingang über die Outbox bis zum Hauptbuch mitgeführt wird.
- **Drei Signaltypen:** Strukturierte JSON-Logs, Prometheus-kompatible Metriken (u. a. `outbox_pending_events`, `sepa_batch_duration_min`, `db_snapshot_age_min`, `api_gateway_5xx_rate`) und verteilte Traces.
- **PII-Filterung am Collector:** Gemäß [[datenschutz-leitlinie]] und [[penetrationstest-bericht-q3]] entfernt der zentrale OTLP-Collector sämtliche potenziellen Klartext-IBANs oder Namen per Regex-Drop-Regel, bevor Logs gespeichert werden.

## 3. Signal-Katalog & Aufbewahrungs-Abgrenzung

| ID | Signaltyp | Beispiele / Zweck | Vorhaltung | Zugriff & Governance |
|---|---|---|---|---|
| **OB-01** | **Operative JSON-Logs** | Fehlerdiagnose bei Batch- und Adapter-Problemen | **90 Tage** (automatisches Roll-Off) | `kb-ops-viewer` / `kb-ops-operator` ([[iam-rollenkonzept-kernbank]]) |
| **OB-02** | **System-Metriken** | Schwellenwert-Auslösung P1/P2/P3 ([[monitoring-alerting-schwellen]]) | 180 Tage aggregiert | Betrieb & Kapazitätsplanung ([[kapazitaetsplanung-2026]]) |
| **OB-03** | **Verteilte Traces (`trace_id`)** | Latenzanalyse Gateway → Hauptbuch → Outbox | 30 Tage Detail-Traces | Ursachenanalyse im [[runbook-incident-postmortem-prozess]] |
| **OB-04** | **Revisionssicheres Audit-Log** | Gesondert geführter WORM-Nachweis für SEPA & Replays | **12 Monate** unveränderlich | Ausschließlich `kb-audit-reader` ([[audit-trail-revisionssicherheit]]) |

## 4. Datenschutz, Betriebsrat & Postmortem-Nutzung
- **Keine Leistungsüberwachung:** Gemäß [[betriebsrat-mitbestimmung-ki-einsatz]] werten OTLP-Dashboards ausschließlich technische Systemkennzahlen aus, niemals individuelle Bearbeitungszeiten von Sachbearbeitenden.
- **Barrierefreie Alarm-Darstellung:** Alle Dashboards erfüllen die Vorgaben aus [[barrierefreiheit-bfsg-pruefbericht]] (Text-Präfixe zusätzlich zu Statusfarben).
- **Postmortem-Evidenz:** Bei Störungen mit > **30 Minuten** Dauer oder **> 5.000 offenen Events** (**R-02**) bildet der OTLP-Export die faktische Zeitachse für das [[runbook-incident-postmortem-prozess]].

## 5. Pflicht-Attribute im strukturierten JSON-Log

| ID | Pflichtfeld im JSON-Log | Datentyp / Inhalt | PII-Filterung & Zweck |
|---|---|---|---|
| **LG-01** | `trace_id` & `batch_run_id` | UUIDv4 / Batch-Kennung | Durchgängige End-to-End-Korrelation Gateway → Hauptbuch |
| **LG-02** | `service_name` & `rz_zone` | Z. B. `sepa-gateway`, `rz-nord` | Schnelle Eingrenzung bei Multi-RZ-Störungen ([[adr-009-multi-region-replikation]]) |
| **LG-03** | `vorgaenge_id` & `error_code` | Interne ID / RFC-7807-Code | Keine IBANs oder Kundennamen; Regex-Drop aktiv |

Verknüpft mit: [[monitoring-alerting-schwellen]], [[datenschutz-leitlinie]], [[audit-trail-revisionssicherheit]], [[systemlandschaft-ueberblick]], [[sla-betriebsmodell]], [[gdpr-loeschkonzept-datenaufbewahrung]], [[runbook-incident-postmortem-prozess]].
