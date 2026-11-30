---
title: Fachschnittstelle · SEPA Direct Debit (SDD / pain.008)
slug: sepa-sdd-lastschrift
category: dokument
group: Betrieb & SLA
status: Verbindlich
updated: 30.07.2026
owner: T. Yilmaz
tags: [sepa, sdd, lastschrift, pain008, mandate]
related: [sepa-sct-schnittstelle, systemlandschaft-ueberblick, kernbank-hauptbuch-buchungslogik, runbook-zahlungslauf]
summary: Spezifikation der SEPA-Lastschriftschnittstelle (Core & B2B, pain.008 / pacs.003) inklusive Mandatsprüfung, Vorlauffristen und Rücklastschriften.
---

# Fachschnittstelle · SEPA Direct Debit (SDD / pain.008)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `IF-SEPA-SDD` | 1.4 | 30.07.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Ergänzend zur Überweisungsschnittstelle ([[sepa-sct-schnittstelle]]) regelt dieses Dokument die Verarbeitung von SEPA-Basislastschriften (SDD Core) und SEPA-Firmenlastschriften (SDD B2B) im nächtlichen Batch-Lauf.

## 1. Nachrichtenformate & Mandatslogik
- **Eingangsformat:** ISO 20022 `pain.008.001.08`; Clearing-Format `pacs.003.001.08`.
- **Mandatsprüfung:** Jede Lastschrift wird gegen die Mandatsreferenz (`MndtId`), Gläubiger-ID (`CdtrSchmeId`) und den Sequenztyp (`FRST`, `RCUR`, `OOFF`, `FNAL`) geprüft.
- **Vorlauffristen:** Automatische Validierung der TARGET2-Bankarbeitstage (mindestens 1 Bankarbeitstag Vorlauf vor Fälligkeit).

## 2. Rücklastschriften (R-Transaktionen)
- Eingehende Rückgaben (`pacs.004`, z. B. wegen Widerspruch oder mangelnder Deckung) werden im Hauptbuch ([[kernbank-hauptbuch-buchungslogik]]) ausschließlich als explizite Gegenbuchungen gemäß [[adr-02-event-sourcing-ledger]] verbucht.
- Alle SDD-Sammler durchlaufen denselben **22:00-Uhr-Lauf** und dieselbe Outbox-Absicherung wie SCT-Zahlungen ([[runbook-zahlungslauf]], [[architektur-entscheidung-01]]).

Verknüpft mit: [[sepa-sct-schnittstelle]], [[systemlandschaft-ueberblick]], [[kernbank-hauptbuch-buchungslogik]], [[adr-02-event-sourcing-ledger]], [[runbook-zahlungslauf]].
