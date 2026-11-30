---
title: Change Request CR-02 · Erweiterte Prüfsummen im Meldewesen-Export
slug: change-request-02-reporting-export
category: entscheidung
group: Planung & Scope
status: Genehmigt
updated: 14.08.2026
owner: M. Berger
tags: [change-request, cr-02, meldewesen, reporting, budget]
related: [bafin-meldewesen-schnittstelle, budget-kennzahlen-2026, lenkungsausschuss-protokoll-q3, testdaten-generator-konzept]
summary: Genehmigter Change Request CR-02: Erweiterung des XML-Meldewesen-Exports um SHA-256-Hashwerte und zusätzliche synthetische Testfälle (+15.000 EUR auf AP-03).
---

# Change Request CR-02 · Erweiterte Prüfsummen im Meldewesen-Export

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `CR-KB26-02` | 1.0 | 14.08.2026 | Genehmigt | M. Berger ([[team-rollen-raci]]) |

## 1. Änderungsanlass
Die interne Revision wünschte eine direkte maschinenlesbare Verknüpfung zwischen der täglichen Hauptbuch-Prüfsumme ([[adr-02-event-sourcing-ledger]]) und dem XML-Kopf des täglichen Meldewesen-Exports ([[bafin-meldewesen-schnittstelle]]).

## 2. Umsetzung & Kostenwirkung
- **Fachliche Änderung:** Erweiterung des Schemas `melde-eod-v2.xsd` um das Pflichtfeld `<LedgerChainHash>` sowie zugehörige automatisierte Regressionstests im [[testdaten-generator-konzept]].
- **Kostenwirkung:** **+15.000 EUR** in Arbeitspaket `AP-03 · Testautomatisierung & Synthetik`. Zusammen mit CR-01 und der Einsparung von -5.000 EUR in AP-04 entspricht dies der Netto-Abweichung von **+25.000 EUR** in [[budget-kennzahlen-2026]], die über `AP-06` ausgeglichen wird.
- **Terminwirkung:** Vollständig in Sprint 15 integriert; kein Einfluss auf den Go-Live am **15.10.2026**.

## 3. Abnahme
- Fachlich geprüft durch **S. Kramer** und im [[lenkungsausschuss-protokoll-q3]] als abgeschlossen vermerkt.

Verknüpft mit: [[bafin-meldewesen-schnittstelle]], [[budget-kennzahlen-2026]], [[lenkungsausschuss-protokoll-q3]], [[testdaten-generator-konzept]], [[adr-02-event-sourcing-ledger]].
