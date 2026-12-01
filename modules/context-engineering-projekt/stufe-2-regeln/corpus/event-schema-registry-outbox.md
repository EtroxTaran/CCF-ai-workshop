---
title: Event-Schema-Registry · Transactional Outbox Verträge
slug: event-schema-registry-outbox
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 29.07.2026
owner: T. Yilmaz
tags: [outbox, schema, events, kafka, datenschutz, vertrag]
summary: Verbindliche Event-Verträge, Pflichtfelder, Versionierungsregeln und PII-Sperrlisten für die Transactional Outbox (outbox_events) in Kernbank 2026.
---

# Event-Schema-Registry · Transactional Outbox Verträge

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ARCH-EVT-02` | 1.3 | 29.07.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Gemäß [[architektur-entscheidung-01]] kommuniziert der Buchungskern von **Kernbank 2026** asynchron über das Transactional Outbox Pattern mit nachgelagerten Systemen (Meldewesen-Adapter, Dual-Write-Abgleichsmodul, Audit-Archiv). Diese Schema-Registry legt die verbindliche Struktur und Kompatibilitätsregeln aller Outbox-Ereignisse fest.

## 1. Kanonische Event-Typen (Phase 1)

| ID | Event-Typ | Version | Auslöser | Pflichtfelder (minimiert) | Konsumenten |
|---|---|---|---|---|---|
| **EV-01** | `sepa.batch.started.v1` | `1.0` | Start des 22:00-Uhr-Laufs | `event_id`, `batch_run_id`, `window_date`, `created_at` | [[monitoring-alerting-schwellen]], [[audit-trail-revisionssicherheit]] |
| **EV-02** | `ledger.posting.committed.v1` | `1.1` | ACID-Commit in `ledger_entries` | `event_id`, `vorgaenge_id`, `betrag_hash`, `posting_group_id`, `created_at` | Dual-Write-Abgleich, [[bafin-meldewesen-schnittstelle]] |
| **EV-03** | `sepa.return.booked.v1` | `1.0` | Gegenbuchung einer R-Transaktion | `event_id`, `vorgaenge_id`, `reversal_of_entry_id`, `betrag_hash`, `created_at` | [[runbook-sepa-ruecklaeufer-r-transaktionen]] |
| **EV-04** | `eod.day.sealed.v1` | `1.0` | Schritt 3 im [[runbook-tagesabschluss]] | `event_id`, `value_date`, `chain_sha256`, `created_at` | [[bafin-meldewesen-schnittstelle]], WORM-Archiv |

## 2. Verbindliche Payload- & Datenschutzregeln

Um [[datenschutz-leitlinie]] strukturell im Broker durchzusetzen, prüft der Relay-Worker jedes Event gegen ein striktes JSON-Schema vor dem Versand:
- **Pflicht-Metadaten:** Jedes Event enthält eine eindeutige `event_id` (UUIDv4 für [[adr-008-idempotenz-duplikatpruefung]]), `vorgaenge_id`, `betrag_hash` (SHA-256 nach [[verschluesselungs-standard]]) und `created_at` (UTC ISO-8601).
- **Verbotene Felder (Hard-Reject):** Felder wie `iban`, `bic`, `account_holder_name`, `address` oder `purpose_text` sind im Event-Schema gesperrt. Erkennt der Relay-Worker eines dieser Felder, wird das Event blockiert und ein P2-Ereignis im [[adr-05-observability-telemetry]] erzeugt.
- **Integritätsprüfung beim Replay:** Während `replay_outbox --dry-run` ([[runbook-zahlungslauf]], [[runbook-outbox-stau]]) validiert das Werkzeug automatisch die Schema-Version und die `betrag_hash`-Signatur jedes offenen Datensatzes in `outbox_events`.

## 3. Versionierungs- & Evolutionsregeln
- **Rückwärtskompatibilität (BACKWARD_TRANSITIVE):** Neue optionale Felder dürfen innerhalb einer Major-Version (`v1`) ergänzt werden; bestehende Pflichtfelder dürfen weder umbenannt noch entfernt werden.
- **Breaking Changes:** Strukturelle Änderungen erfordern eine neue Topic-/Version-Kennung (`v2`) mit mindestens **14 Tagen** Parallelbetrieb der Schema-Consumer vor Abschaltung der Vorgängerversion.
- **Dead-Letter-Handling:** Schemawidrige Nachrichten (Poison Pills) landen im isolierten Dead-Letter-Topic `dlq.outbox.schema` und lösen die Analyse nach [[runbook-outbox-stau]] aus.

## 4. Speicher- & Kapazitätsbezug
- Im regulären Betrieb bewegt sich der Durchsatz deutlich unterhalb der in [[kapazitaetsplanung-2026]] und [[performance-benchmark-lasttest-100k]] nachgewiesenen Spitzen-Reserven.
- Überschreitet die Warteschlange in `outbox_events` die Alarmschwelle von **5.000 offenen Events** (**R-02** im [[risikoregister-q3]]), greift sofort [[runbook-outbox-stau]] unter Einbindung von **T. Yilmaz**.

Verknüpft mit: [[architektur-entscheidung-01]], [[datenschutz-leitlinie]], [[datenmodell-kontokorrent]], [[adr-008-idempotenz-duplikatpruefung]], [[runbook-outbox-stau]], [[adr-05-observability-telemetry]].
