---
title: Change Request CR-02 · Erweiterte Prüfsummen im Meldewesen-Export
slug: change-request-02-reporting-export
category: entscheidung
group: Planung & Scope
status: Genehmigt
updated: 14.08.2026
owner: M. Berger
tags: [change-request, cr-02, meldewesen, reporting, budget]
related: [bafin-meldewesen-schnittstelle, budget-kennzahlen-2026, lenkungsausschuss-protokoll-q3, testdaten-generator-konzept, adr-02-event-sourcing-ledger, bafin-pruefungsleitfaden-marisk]
summary: Genehmigter Change Request CR-02: Erweiterung des XML-Meldewesen-Exports um SHA-256-Hashwerte und zusätzliche synthetische Testfälle (+15.000 EUR auf AP-03).
---

# Change Request CR-02 · Erweiterte Prüfsummen im Meldewesen-Export

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `CR-KB26-02` | 1.0 | 14.08.2026 | Genehmigt | M. Berger ([[team-rollen-raci]]) |

## 1. Änderungsanlass
Die interne Revision wünschte im Rahmen der Vorprüfung zu [[bafin-pruefungsleitfaden-marisk]] eine direkte maschinenlesbare Verknüpfung zwischen der täglichen Hauptbuch-Prüfsumme ([[adr-02-event-sourcing-ledger]]) und dem XML-Kopf des täglichen Meldewesen-Exports ([[bafin-meldewesen-schnittstelle]]). Ziel war die vollautomatische End-to-End-Prüfung ohne manuelle Excel-Abstimmung.

## 2. Technische & Fachliche Umsetzung

| ID | Arbeitspaket / Modul | Konkrete Anpassung | Qualitätsnachweis |
|---|---|---|---|
| **CB-01** | **XML-Schema `melde-eod-v2.xsd`** | Ergänzung des Pflichtelements `<LedgerChainHash>` (SHA-256 gemäß [[verschluesselungs-standard]]) | Schemavalidierung im [[runbook-tagesabschluss]] |
| **CB-02** | **Outbox-Event `eod.day.sealed.v1`** | Übernahme des Feldwerts `chain_sha256` gemäß [[event-schema-registry-outbox]] | Schema-Kompatibilitätsprüfung (`v1`) |
| **CB-03** | **Synthetische Regressionstests** | Erweiterung des [[testdaten-generator-konzept]] um fehlerhafte Hash-Ketten-Fälle | 0 PII-Treffer nach [[datenschutz-leitlinie]] |
| **CB-04** | **WORM-Archiv-Verifikation** | Verknüpfung von `<AuditReference>` mit dem **12-Monats-Audit-Protokoll** | [[audit-trail-revisionssicherheit]] |

## 3. Kosten-, Termin- & Risikoauswirkung
- **Kostenwirkung:** **+15.000 EUR** in Arbeitspaket `AP-03 · Testautomatisierung & Synthetik`. Zusammen mit [[change-request-01-batch-puffer]] (`+15.000 EUR` in AP-02) und der Einsparung von `-5.000 EUR` in AP-04 entspricht dies der Netto-Abweichung von **+25.000 EUR** in [[budget-kennzahlen-2026]], die vollständig über `AP-06` (Restreserve **175.000 EUR**) gedeckt wird.
- **Budget-Integrität:** Das Phase-1-Maximalbudget von **1,8 Mio. EUR** ([[rfp-kernbank-2026]]) bleibt unverändert gewahrt.
- **Terminwirkung:** Vollständig in Sprint 15 ([[sprint-review-15-dual-write]]) integriert; kein Einfluss auf den Go-Live am **15.10.2026** und keine Verzögerung der Meldefrist bis **02:30 Uhr** ([[batch-scheduling-abhaengigkeitsgraph]]).
- **Datenschutz:** Das neue Prüfsummenfeld referenziert ausschließlich aggregierte Tageshashes — keinerlei Kontonummern oder Kundennamen ([[gdpr-loeschkonzept-datenaufbewahrung]]).

## 4. Abnahme, Betriebsübergabe & Gremienbeschluss
- Fachlich geprüft durch **S. Kramer** ([[team-rollen-raci]]), im [[lenkungsausschuss-protokoll-q3]] als abgeschlossen vermerkt und als Nachweis in [[abnahmekriterien-phase1]] (**K-05**) überführt.
- Im Störfall überwacht der [[service-desk-uebergabe]] gemeinsam mit [[monitoring-alerting-schwellen]] die zeitnahe `.ack`-Rückmeldung des Meldewesen-Systems.
- Künftige Intraday-Erweiterungen des Meldewesens bleiben [[phase2-ausblick-2027]] vorbehalten und werden gesondert beauftragt.

| ID | Prüfschritt vor Go-Live | Prüfergebnis | Verantwortlich |
|---|---|---|---|
| **CR-T1** | **XSD-Validierung `melde-eod-v2.xsd`** | Fehlerfrei gegen synthetische Tagesabschlüsse | **T. Yilmaz** |
| **CR-T2** | **End-to-End-SFTP-Transfer mit HSM-Signatur** | Quittung `.ack` innerhalb von 5 Minuten erhalten | **S. Kramer** |
| **CR-T3** | **Audit-Nachweis im WORM-Speicher** | Revisionssichere Ablage für **12 Monate** bestätigt | **S. Kramer** |

Verknüpft mit: [[bafin-meldewesen-schnittstelle]], [[budget-kennzahlen-2026]], [[lenkungsausschuss-protokoll-q3]], [[testdaten-generator-konzept]], [[adr-02-event-sourcing-ledger]], [[bafin-pruefungsleitfaden-marisk]].
