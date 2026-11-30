---
title: ADR-005 · Einheitliche Observability & OpenTelemetry-Standard
slug: adr-05-observability-telemetry
category: entscheidung
group: Architektur & Governance
status: Akzeptiert
updated: 03.07.2026
owner: T. Yilmaz
tags: [adr, observability, telemetry, logging, monitoring]
related: [monitoring-alerting-schwellen, datenschutz-leitlinie, audit-trail-revisionssicherheit, systemlandschaft-ueberblick]
summary: Akzeptierter ADR-005: Standardisierte strukturierte Logs, Metriken und Traces per OpenTelemetry mit strikter PII-Maskierung für Kernbank 2026.
---

# ADR-005 · Einheitliche Observability & OpenTelemetry-Standard

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-005` | 1.1 | 03.07.2026 | Akzeptiert | T. Yilmaz ([[team-rollen-raci]]) |

## 1. Zielsetzung
Für eine schnelle Ursachenanalyse im Störfall — deutlich unterhalb der Eskalationsgrenze von **30 Minuten** aus [[sla-betriebsmodell]] — benötigen Betrieb und Entwicklung eine durchgängige Korrelation über alle Dienste der [[systemlandschaft-ueberblick]].

## 2. Entscheidung
Alle Phase-1-Komponenten exportieren Telemetrie über das **OpenTelemetry-Protokoll (OTLP)** an die interne Beobachtungsplattform:
- **Korrelations-ID:** Jeder SEPA-Sammelauftrag und jede Einzelbuchung erhält eine eindeutige `trace_id` und `batch_run_id`, die vom Eingang bis zum Hauptbuch mitgeführt wird.
- **Drei Signaltypen:** Strukturierte JSON-Logs, Prometheus-kompatible Metriken (u. a. `outbox_pending_events`, `sepa_batch_duration_seconds`) und verteilte Traces.
- **PII-Filterung am Collector:** Gemäß [[datenschutz-leitlinie]] entfernt der zentrale OTLP-Collector sämtliche potenziellen Klartext-IBANs oder Namen per Regex-Drop-Regel, bevor Logs gespeichert werden.

## 3. Abgrenzung zu Audit-Logs
- Operative Anwendungs-Logs werden 90 Tage vorgehalten und dienen der Fehlerdiagnose ([[monitoring-alerting-schwellen]]).
- Revisionssichere Betriebs- und Buchungsnachweise unterliegen gesondert der **12-Monats-Aufbewahrung** gemäß [[audit-trail-revisionssicherheit]] und [[datenschutz-leitlinie]].

Verknüpft mit: [[monitoring-alerting-schwellen]], [[datenschutz-leitlinie]], [[audit-trail-revisionssicherheit]], [[systemlandschaft-ueberblick]], [[sla-betriebsmodell]].
