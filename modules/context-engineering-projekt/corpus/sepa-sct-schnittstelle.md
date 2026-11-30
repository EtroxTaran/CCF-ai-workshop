---
title: Fachschnittstelle · SEPA Credit Transfer (SCT / pain.001)
slug: sepa-sct-schnittstelle
category: dokument
group: Betrieb & SLA
status: Verbindlich
updated: 28.07.2026
owner: T. Yilmaz
tags: [sepa, sct, pain001, schnittstelle, zahlungsverkehr]
related: [systemlandschaft-ueberblick, sepa-sdd-lastschrift, runbook-zahlungslauf, kernbank-hauptbuch-buchungslogik]
summary: Spezifikation der SEPA-Überweisungsschnittstelle (ISO 20022 pain.001 / pacs.008) für den nächtlichen 22:00-Uhr-Batch von Kernbank 2026.
---

# Fachschnittstelle · SEPA Credit Transfer (SCT / pain.001)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `IF-SEPA-SCT` | 1.5 | 28.07.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Spezifiziert die Verarbeitung von SEPA-Überweisungen (*SEPA Credit Transfer*, SCT) im nächtlichen Batch-Betrieb von **Kernbank 2026** ([[rfp-kernbank-2026]]). Echtzeit-Überweisungen (SCT Inst) sind explizit nicht Teil von Phase 1 (siehe [[phase2-ausblick-2027]]).

## 1. Nachrichtenformate & Validierung
- **Kundeneinreichung / interner Sammler:** ISO 20022 `pain.001.001.09` (UTF-8, strikte XSD-Prüfung am Gateway).
- **Interbank-Clearing-Ausgang:** ISO 20022 `pacs.008.001.08` über die bankinterne Clearing-Anbindung.
- **Pflichtprüfungen vor Annahme:** IBAN-Prüfziffer (Modulo 97), gültige BIC-Routing-Tabelle, doppelte `MsgId`-Erkennung (Idempotenz-Schutz) und Deckungsprüfung gegen das Hauptbuch ([[kernbank-hauptbuch-buchungslogik]]).

## 2. Verarbeitungsfenster & Fehlerbehandlung
- **Annahmeschluss (Cut-off):** 21:30 Uhr für taggleiche Berücksichtigung im **22:00-Uhr-Batch** ([[runbook-zahlungslauf]]).
- **Teil-Ablehnungen:** Ungültige Einzelposten erzeugen eine `pain.002`-Statusmeldung, ohne den Gesamtsammler zu blockieren.
- **Event-Weitergabe:** Jede gebuchte SCT-Transaktion schreibt ein minimiertes Event (Vorgangs-ID + Betrags-Hashwert) in die Transactional Outbox ([[architektur-entscheidung-01]]).

Verknüpft mit: [[systemlandschaft-ueberblick]], [[sepa-sdd-lastschrift]], [[runbook-zahlungslauf]], [[kernbank-hauptbuch-buchungslogik]], [[phase2-ausblick-2027]].
