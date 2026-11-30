---
title: Logisches Datenmodell · Kontokorrent & Outbox
slug: datenmodell-kontokorrent
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 14.07.2026
owner: T. Yilmaz
tags: [datenmodell, kontokorrent, schema, outbox, datenbank]
related: [adr-02-event-sourcing-ledger, adr-04-datenbank-partitionierung, kernbank-hauptbuch-buchungslogik, testdaten-generator-konzept]
summary: Spezifikation der Kerntabellen für Kontokorrent, Append-Only-Buchungsjournal, Outbox-Ereignisse und Tagesend-Salden in Kernbank 2026.
---

# Logisches Datenmodell · Kontokorrent & Outbox

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `DATA-KK-01` | 1.4 | 14.07.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Das logische Datenmodell trennt strikt zwischen personenbezogenen Stammdaten (separates Kundenregister) und dem technischen Buchungskern von **Kernbank 2026**, um die Datenminimierung aus [[datenschutz-leitlinie]] strukturell zu erzwingen.

## 1. Kerntabellen im Buchungskern

| Tabelle | Primärschlüssel | Partitionierung | Zweck |
|---|---|---|---|
| `accounts_core` | `account_ref_id` (UUID) | Keine | Technische Kontoreferenz, Währung (`EUR`), Status, Kontoprodukt |
| `ledger_entries` | `entry_id` (UUID) | Monatlich ([[adr-04-datenbank-partitionierung]]) | Unveränderliche Soll-/Haben-Buchungszeilen ([[adr-02-event-sourcing-ledger]]) |
| `account_balance_snapshots` | `(account_ref_id, value_date)` | Monatlich | Materialisierte Tagesend-Salden für [[runbook-tagesabschluss]] |
| `outbox_events` | `event_id` (UUID) | Monatlich | Zu versendende Buchungsevents ([[architektur-entscheidung-01]]) |
| `sepa_batch_runs` | `batch_run_id` (UUID) | Keine | Status, Stückzahl, Prüfsumme und Laufzeit jedes 22:00-Uhr-Laufs |

## 2. Datenschutz- & Integritätsregeln
- **Keine Klartext-PII im Buchungskern:** `ledger_entries` und `outbox_events` enthalten ausschließlich `account_ref_id`, `transaction_ref_id` und einen Betrags-Hashwert — keine Klarnamen oder Kundenadressen ([[datenschutz-leitlinie]]).
- **Währungsgenauigkeit:** Alle Geldbeträge werden als ganzzahlige Cent-Werte (`BIGINT amount_minor_units`) gespeichert, um Rundungsfehler vollständig auszuschließen.
- **Testdaten-Kompatibilität:** Der [[testdaten-generator-konzept]] erzeugt ausschließlich synthetische UUIDs und künstliche Prüfziffern-IBANs im reservierten Testbereich.

Verknüpft mit: [[adr-02-event-sourcing-ledger]], [[adr-04-datenbank-partitionierung]], [[kernbank-hauptbuch-buchungslogik]], [[testdaten-generator-konzept]], [[datenschutz-leitlinie]].
