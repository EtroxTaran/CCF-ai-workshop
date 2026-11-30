---
title: Fachkonzept · Hauptbuch-Buchungslogik & Valutierung
slug: kernbank-hauptbuch-buchungslogik
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 04.08.2026
owner: T. Yilmaz
tags: [hauptbuch, buchungslogik, valuta, kontokorrent, fachkonzept]
related: [adr-02-event-sourcing-ledger, datenmodell-kontokorrent, runbook-tagesabschluss, sepa-sct-schnittstelle, sepa-sdd-lastschrift]
summary: Verbindliche Buchungsregeln für doppelte Buchführung, Valuta-Berechnung, Storno-Ketten und Tagesend-Abstimmung im Phase-1-Buchungskern.
---

# Fachkonzept · Hauptbuch-Buchungslogik & Valutierung

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `FACH-HB-01` | 1.6 | 04.08.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Beschreibt die fachlichen Buchungsregeln des neuen Phase-1-Buchungskerns auf Basis des Datenmodells [[datenmodell-kontokorrent]] und des Append-Only-Journals [[adr-02-event-sourcing-ledger]].

## 1. Grundsätze der doppelten Buchführung
- **Nullsummen-Invariante:** Jede Buchungsgruppe (`posting_group_id`) besteht aus mindestens einer Soll- und einer Haben-Zeile, deren Summe exakt `0` Cent ergibt. Eine unausgeglichene Transaktion wird bereits auf Datenbankebene abgewiesen.
- **Verrechnungskonten:** Eingehende und ausgehende SEPA-Sammler ([[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]]) werden gegen das interne Clearing-Verrechnungskonto (`GL-SEPA-CLR-01`) gebucht und im [[runbook-tagesabschluss]] abgestimmt.
- **Wertstellung (Valuta):** Die Valuta richtet sich strikt nach dem TARGET2-Kalender; Wochenenden und bundeseinheitliche Bankfeiertage verschieben die Wertstellung automatisch auf den nächsten Bankarbeitstag.

## 2. Storno- & Korrekturverfahren
- Stornierungen erfolgen ausschließlich über eine neue Buchungsgruppe mit negativem Gegenposten und Pflichtverweis auf die ursprüngliche `entry_id` ([[adr-02-event-sourcing-ledger]]).
- Jeder abgeschlossene Buchungstag wird kryptografisch versiegelt und für das Meldewesen ([[bafin-meldewesen-schnittstelle]]) bereitgestellt.

Verknüpft mit: [[adr-02-event-sourcing-ledger]], [[datenmodell-kontokorrent]], [[runbook-tagesabschluss]], [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]].
