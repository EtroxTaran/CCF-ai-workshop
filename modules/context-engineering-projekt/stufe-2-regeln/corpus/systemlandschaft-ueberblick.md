---
title: Systemlandschaft & Komponenten-Überblick (Kernbank 2026)
slug: systemlandschaft-ueberblick
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 10.07.2026
owner: T. Yilmaz
tags: [architektur, komponenten, systemlandschaft, schnittstellen]
related: [architektur-entscheidung-01, adr-03-api-gateway-mtls, sepa-sct-schnittstelle, sepa-sdd-lastschrift, kernbank-hauptbuch-buchungslogik]
summary: Gesamtübersicht aller Phase-1-Systemkomponenten, Rechenzentrums-Zonen und Schnittstellen von Kernbank 2026 bei der Nordstern Bank AG.
---

# Systemlandschaft & Komponenten-Überblick (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ARCH-SYS-01` | 2.0 | 10.07.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Dieses Dokument beschreibt die Ziel-Systemlandschaft für Phase 1 von **Kernbank 2026** ([[rfp-kernbank-2026]]) im internen Zwei-Rechenzentren-Betrieb (RZ-Nord als Primärstandort, RZ-Süd als Warm-Standby gemäß [[runbook-dr-failover]]).

## 1. Kernkomponenten (Phase 1)

| Komponente | Aufgabe | Protokoll / Muster | Detaildokument |
|---|---|---|---|
| **SEPA-Batch-Gateway** | Annahme, Schema-Prüfung & Versand von SCT/SDD-Sammlern | mTLS ([[adr-03-api-gateway-mtls]]) | [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]] |
| **Buchungskern & Hauptbuch** | Kontokorrent-Buchungen, Append-Only-Journal & Tagesabschluss | ACID + Event-Sourcing | [[kernbank-hauptbuch-buchungslogik]], [[adr-02-event-sourcing-ledger]] |
| **Transactional Outbox & Broker** | Asynchrone, idempotente Verteilung von Buchungs-Events | Outbox Pattern | [[architektur-entscheidung-01]] |
| **Dual-Write-Abgleichsmodul** | Temporärer 14-Tage-Parallelvergleich Alt- vs. Neusystem | Hash-Abgleich | [[migrationsplan-phase1]] |
| **Meldewesen-Adapter** | Automatisierte Bereitstellung regulatorischer Tagesextrakte | SFTP + Signatur | [[bafin-meldewesen-schnittstelle]] |

## 2. Netzwerk- & Zonentrennung
- Alle Komponenten laufen im bankeigenen Rechenzentrumsverbund ohne öffentliche Internet-Exposition.
- Interne Kommunikation erfolgt strikt verschlüsselt über mTLS ([[adr-03-api-gateway-mtls]]) und unterliegt den Kontrollen aus [[verschluesselungs-standard]] sowie [[iam-rollenkonzept-kernbank]].
- Die beobachtbaren Kennzahlen fließen zentral in das OpenTelemetry-Stack ([[adr-05-observability-telemetry]]).

Verknüpft mit: [[architektur-entscheidung-01]], [[adr-03-api-gateway-mtls]], [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]], [[runbook-dr-failover]].
