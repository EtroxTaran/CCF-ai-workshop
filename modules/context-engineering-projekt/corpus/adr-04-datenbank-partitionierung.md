---
title: ADR-004 · Datenbank-Partitionierung & Archivstrategie
slug: adr-04-datenbank-partitionierung
category: entscheidung
group: Architektur & Governance
status: Akzeptiert
updated: 24.06.2026
owner: T. Yilmaz
tags: [adr, datenbank, partitionierung, kapazitaet, archiv]
related: [adr-02-event-sourcing-ledger, datenmodell-kontokorrent, kapazitaetsplanung-2026, rfp-kernbank-2026]
summary: Akzeptierter ADR-004: Monatliche Range-Partitionierung für Buchungsjournal und Outbox-Tabellen sowie klare Abgrenzung zum Alt-Archiv vor 2020.
---

# ADR-004 · Datenbank-Partitionierung & Archivstrategie

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-004` | 1.0 | 24.06.2026 | Akzeptiert | T. Yilmaz ([[team-rollen-raci]]) |

## 1. Ausgangslage
Durch das Append-Only-Buchungsjournal ([[adr-02-event-sourcing-ledger]]) und die Outbox-Tabelle ([[architektur-entscheidung-01]]) entstehen laut [[kapazitaetsplanung-2026]] rund 18 Millionen neue Datensätze pro Jahr. Ohne Partitionierung würden Index-Rebuilds und nächtliche Backups das Wartungsfenster gefährden.

## 2. Entscheidung
Die Kerntabellen `ledger_entries`, `outbox_events` und `sepa_batch_items` erhalten eine deklarative **Range-Partitionierung nach Buchungsmonat** (`booking_month`):
- **Aktive Partitionen:** Die letzten 18 Monate bleiben auf schnellem NVMe-Primärspeicher für schnelle Abfragen im Tagesbetrieb und Meldewesen ([[bafin-meldewesen-schnittstelle]]).
- **Kalt-Partitionen (Read-Only):** Partitionen älter als 18 Monate werden komprimiert und revisionssicher auf den sekundären Archiv-Tablespace verschoben.
- **Abgrenzung Alt-Archiv:** Gemäß [[rfp-kernbank-2026]] werden Altsystem-Archivdaten vor dem 01.01.2020 ausdrücklich **nicht** in diese Tabellenstruktur migriert.

## 3. Backup- & RPO-Einfluss
- Durch partielle Snapshot-Sicherungen auf die aktive Monatspartition bleiben die Datenbank-Snapshots schlank und sichern das **15 Minuten RPO** aus [[sla-betriebsmodell]] dauerhaft ab.
- Das Anlegen neuer Monatspartitionen erfolgt automatisiert jeweils am 20. des Vormonats und wird im [[monitoring-alerting-schwellen]] überwacht.

Verknüpft mit: [[adr-02-event-sourcing-ledger]], [[datenmodell-kontokorrent]], [[kapazitaetsplanung-2026]], [[architektur-entscheidung-01]], [[sla-betriebsmodell]].
