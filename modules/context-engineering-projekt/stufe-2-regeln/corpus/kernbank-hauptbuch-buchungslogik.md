---
title: Fachkonzept · Hauptbuch-Buchungslogik & Valutierung
slug: kernbank-hauptbuch-buchungslogik
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 04.08.2026
owner: T. Yilmaz
tags: [hauptbuch, buchungslogik, valuta, kontokorrent, fachkonzept]
related: [adr-02-event-sourcing-ledger, datenmodell-kontokorrent, runbook-tagesabschluss, sepa-sct-schnittstelle, sepa-sdd-lastschrift, fachkonzept-zinsermittlung-valutierung, runbook-sepa-ruecklaeufer-r-transaktionen]
summary: Verbindliche Buchungsregeln für doppelte Buchführung, Valuta-Berechnung, Storno-Ketten und Tagesend-Abstimmung im Phase-1-Buchungskern.
---

# Fachkonzept · Hauptbuch-Buchungslogik & Valutierung

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `FACH-HB-01` | 1.6 | 04.08.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Beschreibt die fachlichen Buchungsregeln des neuen Phase-1-Buchungskerns auf Basis des Datenmodells [[datenmodell-kontokorrent]] und des Append-Only-Journals [[adr-02-event-sourcing-ledger]]. Die Detailregeln zu Zinsabgrenzung und Feiertags-Verschiebungen ergänzt [[fachkonzept-zinsermittlung-valutierung]].

## 1. Grundsätze der doppelten Buchführung
- **Nullsummen-Invariante:** Jede Buchungsgruppe (`posting_group_id`) besteht aus mindestens einer Soll- und einer Haben-Zeile, deren Summe exakt `0` Cent ergibt (`BIGINT amount_minor_units`). Eine unausgeglichene Transaktion wird bereits auf Datenbankebene abgewiesen.
- **Verrechnungskonten:** Eingehende und ausgehende SEPA-Sammler ([[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]]) werden gegen das interne Clearing-Verrechnungskonto (`GL-SEPA-CLR-01`) gebucht und im [[runbook-tagesabschluss]] abgestimmt; unklare Rückläufer laufen temporär über `GL-SEPA-KLAR-02` ([[runbook-sepa-ruecklaeufer-r-transaktionen]]).
- **Wertstellung (Valuta):** Die Valuta richtet sich strikt nach dem TARGET2-Kalender; Wochenenden und bundeseinheitliche Bankfeiertage verschieben die Wertstellung automatisch auf den nächsten Bankarbeitstag ([[fachkonzept-zinsermittlung-valutierung]]).

## 2. Buchungstypen & Event-Kopplung

| ID | Geschäftsvorfall | Soll- / Haben-Logik | Outbox-Event ([[event-schema-registry-outbox]]) |
|---|---|---|---|
| **HB-01** | **SEPA Credit Transfer (Ausgang)** | Soll: Kundenkonto (`account_ref_id`) / Haben: `GL-SEPA-CLR-01` | `ledger.posting.committed.v1` |
| **HB-02** | **SEPA Direct Debit (Einzug)** | Soll: `GL-SEPA-CLR-01` / Haben: Einreicher-Konto | `ledger.posting.committed.v1` |
| **HB-03** | **R-Transaktion (`pacs.004` / Storno)** | Neue Buchungsgruppe mit `reversal_of_entry_id` | `sepa.return.booked.v1` |
| **HB-04** | **Tagesabschluss-Versiegelung (EOD)** | Snapshot in `account_balance_snapshots` + SHA-256-Kette | `eod.day.sealed.v1` |

## 3. Storno- & Korrekturverfahren
- Stornierungen erfolgen ausschließlich über eine neue Buchungsgruppe mit negativem Gegenposten und Pflichtverweis auf die ursprüngliche `entry_id` ([[adr-02-event-sourcing-ledger]]) — ausgelöst über `/api/v1/ledger/reversals` ([[api-katalog-sepa-openbanking]]) mit Vier-Augen-Freigabe bei manuellen Recalls (`camt.056`).
- Der zweistufige Idempotenz-Schutz ([[adr-008-idempotenz-duplikatpruefung]]) garantiert, dass weder wiederholte Einreichungen noch Outbox-Replays jemals eine Doppelbuchung erzeugen.
- Jeder abgeschlossene Buchungstag wird kryptografisch versiegelt ([[verschluesselungs-standard]]) und für das Meldewesen ([[bafin-meldewesen-schnittstelle]]) bereitgestellt sowie für **12 Monate** im Audit-Trail ([[audit-trail-revisionssicherheit]]) belegt.

## 4. Scope-Abgrenzung & Fachliche Kontrollpunkte
- Gemäß [[rfp-kernbank-2026]] und [[datenqualitaets-report-altbestaende]] werden Altbestände vor dem 01.01.2020 nicht nachgebucht; Wertpapier- und Devisenbuchungen verbleiben auf dem unveränderten Bestandsmodul.

| ID | Kontrollpunkt im Buchungskern | Technische Durchsetzung | Referenz |
|---|---|---|---|
| **HK-01** | **Nullsummen-Invariante** | Atomare Prüfung `SUM(amount_minor_units) = 0` pro `posting_group_id` | [[runbook-tagesabschluss]] |
| **HK-02** | **Kein Überschreiben (`UPDATE`)** | DB-Trigger erzwingt Append-Only-Stornos über `reversal_of_entry_id` | [[adr-02-event-sourcing-ledger]] |
| **HK-03** | **Null-PII in Journal & Events** | Nur `account_ref_id` und `betrag_hash` gespeichert | [[datenschutz-leitlinie]] |

Verknüpft mit: [[adr-02-event-sourcing-ledger]], [[datenmodell-kontokorrent]], [[runbook-tagesabschluss]], [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]], [[fachkonzept-zinsermittlung-valutierung]], [[runbook-sepa-ruecklaeufer-r-transaktionen]].
