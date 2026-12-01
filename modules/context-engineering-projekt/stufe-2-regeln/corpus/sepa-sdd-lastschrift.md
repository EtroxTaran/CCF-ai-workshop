---
title: Fachschnittstelle · SEPA Direct Debit (SDD / pain.008)
slug: sepa-sdd-lastschrift
category: dokument
group: Betrieb & SLA
status: Verbindlich
updated: 30.07.2026
owner: T. Yilmaz
tags: [sepa, sdd, lastschrift, pain008, mandate]
related: [sepa-sct-schnittstelle, systemlandschaft-ueberblick, kernbank-hauptbuch-buchungslogik, runbook-zahlungslauf, runbook-sepa-ruecklaeufer-r-transaktionen, datenqualitaets-report-altbestaende, fachkonzept-zinsermittlung-valutierung]
summary: Spezifikation der SEPA-Lastschriftschnittstelle (Core & B2B, pain.008 / pacs.003) inklusive Mandatsprüfung, Vorlauffristen und Rücklastschriften.
---

# Fachschnittstelle · SEPA Direct Debit (SDD / pain.008)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `IF-SEPA-SDD` | 1.4 | 30.07.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Ergänzend zur Überweisungsschnittstelle ([[sepa-sct-schnittstelle]]) regelt dieses Dokument die Verarbeitung von SEPA-Basislastschriften (SDD Core) und SEPA-Firmenlastschriften (SDD B2B) im nächtlichen Batch-Lauf über `POST /api/v1/sepa/sdd/batches` ([[api-katalog-sepa-openbanking]]).

## 1. Nachrichtenformate & Mandatslogik
- **Eingangsformat:** ISO 20022 `pain.008.001.08`; Clearing-Format `pacs.003.001.08`.
- **Mandatsprüfung:** Jede Lastschrift wird gegen die Mandatsreferenz (`MndtId`), Gläubiger-ID (`CdtrSchmeId`) und den Sequenztyp (`FRST`, `RCUR`, `OOFF`, `FNAL`) geprüft. Bereits im Vorfeld der Migration wurden verwaiste Bestandsmandate im [[datenqualitaets-report-altbestaende]] bereinigt.
- **Vorlauffristen & Valuta:** Automatische Validierung der TARGET2-Bankarbeitstage (mindestens 1 Bankarbeitstag Vorlauf vor Fälligkeit `ReqdColltnDt` gemäß [[fachkonzept-zinsermittlung-valutierung]]).

## 2. Prüfregeln & R-Transaktions-Steuerung

| ID | SDD-Prüfpunkt | Regel / Standard | Verhalten bei Abweichung |
|---|---|---|---|
| **SD-01** | **Mandatsstatus & `CdtrSchmeId`** | Aktives Mandat erforderlich (Core oder B2B) | Vor-Clearing-Reject (`pain.002`) ohne Hauptbuch-Eintrag |
| **SD-02** | **Sequenztyp & Erstlastschrift** | Prüfung `FRST`/`RCUR` sowie Mandats-Signaturdatum | Abweisung ungültiger Sequenzübergänge |
| **SD-03** | **Idempotenz (`MsgId` / `EndToEndId`)** | Duplikatschutz gemäß [[adr-008-idempotenz-duplikatpruefung]] | HTTP `409` / Status `AM05` |
| **SD-04** | **Rücklastschrift (`pacs.004`)** | Verarbeitung Widerspruch / mangelnde Deckung | Gegenbuchung via [[runbook-sepa-ruecklaeufer-r-transaktionen]] |

## 3. Rücklastschriften (R-Transaktionen) & Outbox-Absicherung
- Eingehende Rückgaben (`pacs.004`, z. B. wegen 8-Wochen-Widerspruch im Core-Verfahren oder mangelnder Deckung `AM04`) werden im Hauptbuch ([[kernbank-hauptbuch-buchungslogik]]) ausschließlich als explizite Gegenbuchungen mit `reversal_of_entry_id` gemäß [[adr-02-event-sourcing-ledger]] verbucht.
- Alle SDD-Sammler durchlaufen denselben **22:00-Uhr-Lauf** (Annahmeschluss **21:30 Uhr** laut [[batch-scheduling-abhaengigkeitsgraph]]) und dieselbe Outbox-Absicherung ([[event-schema-registry-outbox]]) wie SCT-Zahlungen ([[runbook-zahlungslauf]], [[architektur-entscheidung-01]]).
- Im Rahmen von [[testdaten-generator-konzept]] sowie [[sprint-review-14-zahlungslauf]] wurden sowohl reguläre SDD-Sammler als auch R-Transaktions-Grenzfälle mit 100 % synthetischen Daten fehlerfrei abgenommen.

## 4. Betriebliche Übergabe & Revisionsnachweis
- Unklare Rücklastschriften ohne Original-Referenz (`ORPHAN_RETURN`) parkt das System auf `GL-SEPA-KLAR-02` und übergibt sie an [[service-desk-uebergabe]] und das Fachbereichs-Backoffice ([[schulungsplan-filial-ops-teams]]).
- Alle Mandatsprüfungs-Protokolle und Gegenbuchungs-Events werden für **12 Monate** revisionssicher im WORM-Speicher ([[audit-trail-revisionssicherheit]]) abgelegt.

## 5. Abgrenzung Core vs. B2B-Lastschrift im Clearing

| ID | Lastschrift-Verfahren | Vorlauffrist (TARGET2) | Widerspruchs- & Rückgaberegel |
|---|---|---|---|
| **CB-01** | **SEPA Core (`COR1` / Basis)** | Mindestens 1 Bankarbeitstag vor Fälligkeit | 8-Wochen-Erstattungsanspruch über `pacs.004` |
| **CB-02** | **SEPA B2B (Firmenlastschrift)** | Mindestens 1 Bankarbeitstag vor Fälligkeit | Mandatsprüfung vor Belastung zwingend; kein unbedingter Widerspruch |
| **CB-03** | **Barrierefreiheit Sachbearbeitung** | Interne Klärfall-Masken nach WCAG 2.1 AA | Geprüft in [[barrierefreiheit-bfsg-pruefbericht]] |

Verknüpft mit: [[sepa-sct-schnittstelle]], [[systemlandschaft-ueberblick]], [[kernbank-hauptbuch-buchungslogik]], [[adr-02-event-sourcing-ledger]], [[runbook-zahlungslauf]], [[runbook-sepa-ruecklaeufer-r-transaktionen]], [[datenqualitaets-report-altbestaende]].
