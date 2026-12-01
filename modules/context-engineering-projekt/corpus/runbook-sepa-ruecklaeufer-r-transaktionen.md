---
title: Runbook · SEPA-Rückläufer & R-Transaktionen (pacs.004 / camt.056)
slug: runbook-sepa-ruecklaeufer-r-transaktionen
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 26.08.2026
owner: K. Lindner
tags: [runbook, sepa, r-transaktionen, ruecklastschrift, pacs004, storno]
summary: Betriebshandbuch für die Verarbeitung von SEPA-Rückläufern (Return, Reject, Recall, Reversal) über Append-Only-Gegenbuchungen und Idempotenz-Schutz.
---

# Runbook · SEPA-Rückläufer & R-Transaktionen (pacs.004 / camt.056)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-SEPA-R09` | 1.3 | 26.08.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Dieses Runbook regelt die fachliche und technische Behandlung von SEPA-R-Transaktionen (Returns, Rejects, Recalls und Rücklastschriften im Format `pacs.004`) für [[sepa-sct-schnittstelle]] und [[sepa-sdd-lastschrift]] im nächtlichen Betrieb von **Kernbank 2026**.

## 1. Klassifizierung der R-Transaktionstypen

| ID | R-Typ | Auslöser / ISO-Nachricht | Ursache (Beispiele) | Buchungslogik & Referenz |
|---|---|---|---|---|
| **RT-01** | **Reject (`pain.002`)** | Vor-Clearing-Prüfung am Gateway | Ungültige IBAN, fehlendes Mandat, `AM05` Duplikat | Keine Hauptbuchbewegung; Statusmeldung an Einreicher |
| **RT-02** | **Return (`pacs.004`)** | Rückgabe nach Clearing durch Empfängerbank | `AC04` Konto geschlossen, `AM04` mangelnde Deckung | Append-Only-Gegenbuchung mit `reversal_of_entry_id` |
| **RT-03** | **Reversal / Widerspruch** | SDD-Lastschrift-Rückgabe durch Zahlungspflichtigen | 8-Wochen-Widerspruch (Core) / unautorisierte Lastschrift | Gegenbuchung gegen `GL-SEPA-CLR-01` ([[kernbank-hauptbuch-buchungslogik]]) |
| **RT-04** | **Recall (`camt.056`)** | Rückruf durch einreichendes Institut | Doppelte Einreichung, technischer Fehler beim Auftraggeber | Manuelle Vier-Augen-Prüfung vor Gegenbuchung |

## 2. Operativer Ablauf im Nacht- & Tagesbetrieb
1. **Automatische Annahme im Nachtlauf:** Eingehende `pacs.004`-Clearing-Nachrichten werden vom SEPA-Gateway zusammen mit regulären Sammlern im **22:00-Uhr-SEPA-Batch** verarbeitet ([[runbook-zahlungslauf]]).
2. **Referenz-Matching:** Das System sucht über `EndToEndId` und `transaction_ref_id` die ursprüngliche Buchung in `ledger_entries` ([[datenmodell-kontokorrent]]).
3. **Append-Only-Gegenbuchung:** Gemäß [[adr-02-event-sourcing-ledger]] wird der Originaleintrag **niemals** überschrieben; stattdessen erzeugt der Kern eine neue Buchungsgruppe über `/api/v1/ledger/reversals` ([[api-katalog-sepa-openbanking]]) mit Pflichtfeld `reversal_of_entry_id` und Event `sepa.return.booked.v1` ([[event-schema-registry-outbox]]).
4. **Valuta-Korrektur:** Die Wertstellung der Gegenbuchung folgt [[fachkonzept-zinsermittlung-valutierung]] nach TARGET2-Kalender.

## 3. Ausnahmebehandlung (Unklare Zuordnung / Klärfall)
- **Kein Original-Treffer (`ORPHAN_RETURN`):** Die Rückgabe wird automatisch auf das interne Klärungskonto (`GL-SEPA-KLAR-02`) geparkt und als P3-Ticket an den [[service-desk-uebergabe]] sowie den Fachbereich Zahlungsverkehr übergeben.
- **Doppelte Rückläufer-Meldung:** Der zweistufige Idempotenz-Schutz aus [[adr-008-idempotenz-duplikatpruefung]] verhindert automatisch eine zweite Gegenbuchung.
- **Outbox-Stau während Rückläufer-Welle:** Bei Überschreiten von **5.000 offenen Events** gilt strikt [[runbook-outbox-stau]] inklusive `replay_outbox --dry-run` vor jedem Eingriff.

## 4. Prüf-, Barrierefreiheits- & Revisionspflichten
- Alle Rückläufer-Buchungen und manuelle Recall-Freigaben werden über das **12-Monats-Audit-Protokoll** ([[audit-trail-revisionssicherheit]]) und gemäß [[datenschutz-leitlinie]] ohne Klartext-PII in Events nachgewiesen.
- Die interne Sachbearbeitungs-Maske für Klärfälle erfüllt die Barrierefreiheitsvorgaben aus [[barrierefreiheit-bfsg-pruefbericht]] und wurde im Rahmen von [[schulungsplan-filial-ops-teams]] trainiert.
- Am Ende jedes Nachtlaufs prüft der [[runbook-tagesabschluss]] im Rahmen der Nullsummen-Kontrolle (`0,00 EUR` Differenz), dass auch alle R-Transaktions-Gegenbuchungen ausgeglichen gegen `GL-SEPA-CLR-01` verbucht wurden.

Verknüpft mit: [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]], [[adr-02-event-sourcing-ledger]], [[kernbank-hauptbuch-buchungslogik]], [[fachkonzept-zinsermittlung-valutierung]], [[runbook-zahlungslauf]].
