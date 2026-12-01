---
title: Logisches Datenmodell · Kontokorrent & Outbox
slug: datenmodell-kontokorrent
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 14.07.2026
owner: T. Yilmaz
tags: [datenmodell, kontokorrent, schema, outbox, datenbank]
related: [adr-02-event-sourcing-ledger, adr-04-datenbank-partitionierung, kernbank-hauptbuch-buchungslogik, testdaten-generator-konzept, datenschutz-leitlinie, gdpr-loeschkonzept-datenaufbewahrung, event-schema-registry-outbox]
summary: Spezifikation der Kerntabellen für Kontokorrent, Append-Only-Buchungsjournal, Outbox-Ereignisse, Idempotenz-Register und Tagesend-Salden in Kernbank 2026.
---

# Logisches Datenmodell · Kontokorrent & Outbox

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `DATA-KK-01` | 1.4 | 14.07.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Das logische Datenmodell trennt strikt zwischen personenbezogenen Stammdaten (separates Kundenregister) und dem technischen Buchungskern von **Kernbank 2026**, um die Datenminimierung aus [[datenschutz-leitlinie]] und das Löschkonzept [[gdpr-loeschkonzept-datenaufbewahrung]] strukturell zu erzwingen.

## 1. Kerntabellen im Buchungskern

| ID | Tabelle | Primärschlüssel | Partitionierung | Zweck |
|---|---|---|---|---|
| **DT-01** | `accounts_core` | `account_ref_id` (UUID) | Keine | Technische Kontoreferenz, Währung (`EUR`), Status, Kontoprodukt |
| **DT-02** | `ledger_entries` | `entry_id` (UUID) | Monatlich ([[adr-04-datenbank-partitionierung]]) | Unveränderliche Soll-/Haben-Buchungszeilen ([[adr-02-event-sourcing-ledger]]) |
| **DT-03** | `account_balance_snapshots` | `(account_ref_id, value_date)` | Monatlich | Materialisierte Tagesend-Salden für [[runbook-tagesabschluss]] |
| **DT-04** | `outbox_events` | `event_id` (UUID) | Monatlich | Zu versendende Buchungsevents ([[architektur-entscheidung-01]], [[event-schema-registry-outbox]]) |
| **DT-05** | `sepa_batch_runs` | `batch_run_id` (UUID) | Keine | Status, Stückzahl, Prüfsumme und Laufzeit jedes **22:00-Uhr-Laufs** |
| **DT-06** | `sepa_idempotency_keys` | `(msg_id_hash, end_to_end_hash)` | Rollierend | Duplikatschutz am Gateway ([[adr-008-idempotenz-duplikatpruefung]]) |
| **DT-07** | `processed_event_log` | `event_id` (UUID) | Monatlich | Deduplizierung der Outbox-Consumer bei Replay |

## 2. Datenschutz-, Währungs- & Integritätsregeln
- **Keine Klartext-PII im Buchungskern:** `ledger_entries` und `outbox_events` enthalten ausschließlich `account_ref_id`, `transaction_ref_id`, `vorgaenge_id` und einen SHA-256-Betrags-Hashwert (`betrag_hash`) — keine Klarnamen, Adressen oder Klartext-IBANs ([[datenschutz-leitlinie]]).
- **Währungsgenauigkeit:** Alle Geldbeträge werden als ganzzahlige Cent-Werte (`BIGINT amount_minor_units`) gespeichert, um Rundungsfehler bei der Buchung und Valuta-Ermittlung ([[fachkonzept-zinsermittlung-valutierung]]) vollständig auszuschließen.
- **Unveränderlichkeit & Storno-Referenz:** Ein Datenbank-Trigger unterbindet `UPDATE` und `DELETE` auf `ledger_entries`; Korrekturen erfolgen ausschließlich über neue Gegenbuchungen mit `reversal_of_entry_id` ([[runbook-sepa-ruecklaeufer-r-transaktionen]]).
- **Verschlüsselung At-Rest:** Sämtliche Tablespaces, WAL-Logs und Snapshots werden gemäß [[verschluesselungs-standard]] und [[adr-010-geheimnisverwaltung-hsm-kms]] mit AES-256-GCM verschlüsselt.

## 3. Abgrenzung zu Altbeständen & Testdaten
- **Alt-Archiv vor 2020:** Gemäß [[rfp-kernbank-2026]] und [[datenqualitaets-report-altbestaende]] werden Bestände vor dem **01.01.2020** nicht in diese Tabellen überführt.
- **Testdaten-Kompatibilität:** Der [[testdaten-generator-konzept]] erzeugt ausschließlich synthetische UUIDs und künstliche Prüfziffern-IBANs im reservierten Testbereich (`DE00 9999 9999 ...`).

## 4. Schema-Evolution & Index-Design

| ID | Design-Regel im Datenbank-Schema | Technischer Zweck | Referenz |
|---|---|---|---|
| **DM-01** | **Keine Fremdschlüssel auf externes Kundenregister** | Strukturelle Entkopplung für DSGVO-Krypto-Shredding | [[gdpr-loeschkonzept-datenaufbewahrung]] |
| **DM-02** | **Zusammengesetzter Partitions-Index `(booking_month, account_ref_id)`** | Konstante Abfrage-Latenzen im Tagesabschluss (< 120 ms) | [[adr-04-datenbank-partitionierung]] |
| **DM-03** | **DB-Check-Constraint auf `amount_minor_units != 0`** | Verhindert wirkungslose Null-Buchungszeilen im Journal | [[kernbank-hauptbuch-buchungslogik]] |

Verknüpft mit: [[adr-02-event-sourcing-ledger]], [[adr-04-datenbank-partitionierung]], [[kernbank-hauptbuch-buchungslogik]], [[testdaten-generator-konzept]], [[datenschutz-leitlinie]], [[gdpr-loeschkonzept-datenaufbewahrung]], [[adr-008-idempotenz-duplikatpruefung]].
