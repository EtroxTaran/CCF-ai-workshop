---
title: ADR-004 · Datenbank-Partitionierung & Archivstrategie
slug: adr-04-datenbank-partitionierung
category: entscheidung
group: Architektur & Governance
status: Akzeptiert
updated: 24.06.2026
owner: T. Yilmaz
tags: [adr, datenbank, partitionierung, kapazitaet, archiv]
related: [adr-02-event-sourcing-ledger, datenmodell-kontokorrent, kapazitaetsplanung-2026, rfp-kernbank-2026, gdpr-loeschkonzept-datenaufbewahrung, performance-benchmark-lasttest-100k]
summary: Akzeptierter ADR-004: Monatliche Range-Partitionierung für Buchungsjournal, Salden-Snapshots und Outbox-Tabellen sowie klare Abgrenzung zum Alt-Archiv vor 2020.
---

# ADR-004 · Datenbank-Partitionierung & Archivstrategie

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-004` | 1.0 | 24.06.2026 | Akzeptiert | T. Yilmaz ([[team-rollen-raci]]) |

## 1. Ausgangslage
Durch das Append-Only-Buchungsjournal ([[adr-02-event-sourcing-ledger]]) und die Outbox-Tabelle ([[architektur-entscheidung-01]]) entstehen laut [[kapazitaetsplanung-2026]] rund 18 Millionen neue Datensätze pro Jahr (~42 GB inkl. Indizes). Ohne strukturelle Partitionierung würden Index-Rebuilds und nächtliche Backups die Einhaltung von **15 Minuten RPO** und des Wartungsfensters (**Sonntags 02:00–05:00 Uhr**) gefährden.

## 2. Entscheidung
Die Kerntabellen `ledger_entries`, `outbox_events`, `account_balance_snapshots`, `processed_event_log` und `sepa_batch_items` erhalten eine deklarative **Range-Partitionierung nach Buchungsmonat** (`booking_month`):
- **Aktive Partitionen:** Die letzten **18 Monate** bleiben auf schnellem NVMe-Primärspeicher für konstante Antwortzeiten im Tagesbetrieb, Lasttest ([[performance-benchmark-lasttest-100k]]) und Meldewesen ([[bafin-meldewesen-schnittstelle]]).
- **Kalt-Partitionen (Read-Only):** Partitionen älter als 18 Monate werden komprimiert und revisionssicher in den sekundären Archiv-Tablespace verschoben, um gesetzliche Aufbewahrungsfristen ([[gdpr-loeschkonzept-datenaufbewahrung]]) ohne Belastung des Produktiv-I/O zu erfüllen.
- **Abgrenzung Alt-Archiv:** Gemäß [[rfp-kernbank-2026]] und [[datenqualitaets-report-altbestaende]] werden Altsystem-Archivdaten vor dem **01.01.2020** ausdrücklich **nicht** in diese Tabellenstruktur migriert.

## 3. Partitions-Lebenszyklus & Speicher-Governance

| ID | Lebenszyklus-Phase | Speicher-Tier | Automatisierte Maßnahme | Überwachung / Referenz |
|---|---|---|---|---|
| **PT-01** | **Vorausschau-Anlage** | NVMe-Primär | Automatische Anlage neuer Monatspartitionen am 20. des Vormonats | [[monitoring-alerting-schwellen]] |
| **PT-02** | **Aktiver Schreib-/Lesezugriff** | NVMe-Primär (18 Mon.) | Kompakte B-Tree-Indizes (< 12 ms Commit p95 im Benchmark) | [[performance-benchmark-lasttest-100k]] |
| **PT-03** | **Kalt-Archivierung** | Sekundärer Tablespace (10 J.) | Detach + Komprimierung im Wartungsfenster **Sonntags 02:00–05:00 Uhr** | [[gdpr-loeschkonzept-datenaufbewahrung]] |
| **PT-04** | **DR-Replikation** | RZ-Nord → RZ-Süd | Partitions-DDL über WAL-Stream synchron nach RZ-Süd repliziert | [[adr-009-multi-region-replikation]], [[runbook-datenbank-failover-wal-recovery]] |

## 4. Backup-, RPO- & Lock-Schutz
- Durch partielle Snapshot-Sicherungen auf die aktive Monatspartition bleiben die Datenbank-Snapshots schlank und sichern das **15 Minuten RPO** aus [[sla-betriebsmodell]] dauerhaft ab.
- Im Störfall (`outbox_pending_events > 5.000`, [[runbook-outbox-stau]]) verhindert die kleine aktive Monatspartition langlaufende Full-Table-Locks während `replay_outbox --dry-run` und `--execute`.
- Die Speicherauslastung (`disk_usage_nvme_pct`) wird kontinuierlich anhand der Warn- und Alarmschwellen aus [[monitoring-alerting-schwellen]] überwacht.

## 5. Verifikations-Checkliste für Partitions-Wartung

| ID | Wartungsschritt | Zeitfenster / Trigger | Verantwortliche Prüfung |
|---|---|---|---|
| **PW-01** | Prüfung Neuanlage Folgemonats-Partition | Automatisch am 20. des Monats | Betrieb via [[monitoring-alerting-schwellen]] |
| **PW-02** | Verschiebung Kalt-Partition (> 18 Monate) | Im Wartungsfenster **Sonntags 02:00–05:00 Uhr** | `kb-ops-operator` nach [[gdpr-loeschkonzept-datenaufbewahrung]] |
| **PW-03** | Kontrolle WAL-Sync der DDL-Änderung in RZ-Süd | Direkt nach Partitions-Anlage | [[adr-009-multi-region-replikation]] |

Verknüpft mit: [[adr-02-event-sourcing-ledger]], [[datenmodell-kontokorrent]], [[kapazitaetsplanung-2026]], [[architektur-entscheidung-01]], [[sla-betriebsmodell]], [[gdpr-loeschkonzept-datenaufbewahrung]], [[performance-benchmark-lasttest-100k]].
