---
title: Fachschnittstelle · SEPA Credit Transfer (SCT / pain.001)
slug: sepa-sct-schnittstelle
category: dokument
group: Betrieb & SLA
status: Verbindlich
updated: 28.07.2026
owner: T. Yilmaz
tags: [sepa, sct, pain001, schnittstelle, zahlungsverkehr]
related: [systemlandschaft-ueberblick, sepa-sdd-lastschrift, runbook-zahlungslauf, kernbank-hauptbuch-buchungslogik, phase2-ausblick-2027, api-katalog-sepa-openbanking, adr-008-idempotenz-duplikatpruefung]
summary: Spezifikation der SEPA-Überweisungsschnittstelle (ISO 20022 pain.001 / pacs.008) für den nächtlichen 22:00-Uhr-Batch von Kernbank 2026.
---

# Fachschnittstelle · SEPA Credit Transfer (SCT / pain.001)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `IF-SEPA-SCT` | 1.5 | 28.07.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Spezifiziert die Verarbeitung von SEPA-Überweisungen (*SEPA Credit Transfer*, SCT) im nächtlichen Batch-Betrieb von **Kernbank 2026** ([[rfp-kernbank-2026]]). Echtzeit-Überweisungen (SCT Inst) sind explizit nicht Teil von Phase 1 (siehe [[phase2-ausblick-2027]]).

## 1. Nachrichtenformate & Validierung
- **Kundeneinreichung / interner Sammler:** ISO 20022 `pain.001.001.09` (UTF-8, strikte XSD-Prüfung am Gateway über `POST /api/v1/sepa/sct/batches` laut [[api-katalog-sepa-openbanking]]).
- **Interbank-Clearing-Ausgang:** ISO 20022 `pacs.008.001.08` über die bankinterne Clearing-Anbindung (CoreVendor-Adapter gemäß [[vertrag-corevendor-lizenz-haftung]]).
- **Pflichtprüfungen vor Annahme:** IBAN-Prüfziffer (Modulo 97), gültige BIC-Routing-Tabelle, doppelte `MsgId`- / `EndToEndId`-Erkennung (zweistufiger Idempotenz-Schutz laut [[adr-008-idempotenz-duplikatpruefung]]) und Deckungsprüfung gegen das Hauptbuch ([[kernbank-hauptbuch-buchungslogik]]).

## 2. Schnittstellen-Parameter & Fehlercodes

| ID | Prüfschritt / Parameter | Verbindliche Regel | Fehlerreaktion / Ziel |
|---|---|---|---|
| **SC-01** | **Annahmeschluss (Cut-off)** | **21:30 Uhr** für taggleiche Verarbeitung | Spätere Einreichungen gehen in Folgetags-Batch ([[batch-scheduling-abhaengigkeitsgraph]]) |
| **SC-02** | **Max. Sammlergröße** | 50 MB je HTTP-POST-Aufruf (5 Sek. Timeout) | Ablehnung übergröße Dateien mit HTTP `413` |
| **SC-03** | **XSD- & XXE-Härtung** | Strikte Schema-Prüfung ohne externe Entity-Auflösung | Abweisung mit `ERR-SCHEMA-422` ([[penetrationstest-bericht-q3]]) |
| **SC-04** | **Doppelte `MsgId` (`AM05`)** | Abgleich gegen `sepa_idempotency_keys` | HTTP `409` / `pain.002`-Ablehnung ohne Buchung |
| **SC-05** | **Rückläufer (`pacs.004` / `camt.056`)** | Verarbeitung eingehender Retouren & Recalls | Append-Only-Gegenbuchung gemäß [[runbook-sepa-ruecklaeufer-r-transaktionen]] |

## 3. Verarbeitungsfenster, Outbox & Valuta
- **Batch-Fenster:** Verarbeitung erfolgt im **22:00-Uhr-Batch** ([[runbook-zahlungslauf]]) mit Zielabschluss vor **01:00 Uhr** (**R-01** im [[risikoregister-q3]]).
- **Teil-Ablehnungen:** Ungültige Einzelposten erzeugen eine `pain.002`-Statusmeldung, ohne den Gesamtsammler zu blockieren.
- **Event-Weitergabe:** Jede gebuchte SCT-Transaktion schreibt ein minimiertes Event (`ledger.posting.committed.v1` mit `vorgaenge_id` + `betrag_hash`, ohne Klartext-IBAN) in die Transactional Outbox ([[architektur-entscheidung-01]], [[event-schema-registry-outbox]]).
- **Valuta-Regel:** Belastung und Gutschrift richten sich strikt nach dem TARGET2-Kalender in [[fachkonzept-zinsermittlung-valutierung]].

## 4. Sicherheit, Audit & Barrierefreiheit
- **mTLS & Schutz vor XXE:** Alle eingehenden Sammler werden über TLS 1.3 mTLS ([[adr-03-api-gateway-mtls]]) eingeliefert und im [[penetrationstest-bericht-q3]] (`PT-02`) gegen XML-Entity-Angriffe gehärtet.
- **Nachweispflicht:** Jeder Lauf wird mit Stückzahl und Gesamtsumme-Hash für **12 Monate** im WORM-Speicher ([[audit-trail-revisionssicherheit]]) protokolliert.
- **Sachbearbeitungs-Masken:** Status- und Rückläufer-Ansichten für SCT erfüllen [[barrierefreiheit-bfsg-pruefbericht]] und wurden in [[schulungsplan-fachbereich]] geschult.

Verknüpft mit: [[systemlandschaft-ueberblick]], [[sepa-sdd-lastschrift]], [[runbook-zahlungslauf]], [[kernbank-hauptbuch-buchungslogik]], [[phase2-ausblick-2027]], [[api-katalog-sepa-openbanking]], [[adr-008-idempotenz-duplikatpruefung]].
