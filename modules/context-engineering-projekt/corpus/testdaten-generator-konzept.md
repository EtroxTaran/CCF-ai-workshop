---
title: Konzept · Synthetischer Testdaten-Generator (Gegenmaßnahme R-03)
slug: testdaten-generator-konzept
category: dokument
group: Architektur & Governance
status: Abgenommen
updated: 24.09.2026
owner: S. Kramer
tags: [testdaten, synthetik, datenschutz, r-03, generator]
related: [datenschutz-leitlinie, risikoregister-q3, migrationsplan-phase1, datenmodell-kontokorrent, kapazitaetsplanung-2026, datenqualitaets-report-altbestaende, gdpr-loeschkonzept-datenaufbewahrung]
summary: Deterministischer Generator für 100 % synthetische SEPA-Testdaten ohne Echtdatenbezug — abgenommen an Tag -21 (24.09.2026) zur Entschärfung von Risiko R-03.
---

# Konzept · Synthetischer Testdaten-Generator (Gegenmaßnahme R-03)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `QA-SYNTH-01` | 1.3 | 24.09.2026 | Abgenommen | S. Kramer ([[team-rollen-raci]]) |

Zur strikten Einhaltung von [[datenschutz-leitlinie]] (**0 Echtdaten** in Tests) und zur Entschärfung von Risiko **R-03** im [[risikoregister-q3]] wurde ein deterministischer Testdaten-Generator entwickelt und pünktlich an **Tag -21 (24.09.2026)** durch **S. Kramer** abgenommen ([[migrationsplan-phase1]]).

## 1. Funktionsweise & Datenhygiene
- **Seed-basiert & reproduzierbar:** Über einen festen Startwert (`--seed 20261015`) erzeugt das Skript beliebig große, reproduzierbare SEPA-Testpakete (von 1.000 bis 330.000 Buchungen für den Lasttest aus [[kapazitaetsplanung-2026]] und [[performance-benchmark-lasttest-100k]]).
- **Künstliche IBANs:** Verwendet ausschließlich synthetische Test-IBANs mit reservierter fiktiver Bankleitzahl (`DE00 9999 9999 ...`) und gültiger Modulo-97-Prüfziffer — keinerlei Überschneidung mit realen Konten.
- **Randfall-Abdeckung:** Generiert gezielt Sonderzeichen im Verwendungszweck (inkl. Injection-Schutztest aus [[penetrationstest-bericht-q3]]), R-Transaktionen für [[sepa-sdd-lastschrift]] und [[runbook-sepa-ruecklaeufer-r-transaktionen]], doppelte `MsgId`-Fälle ([[adr-008-idempotenz-duplikatpruefung]]) sowie Cent-Rundungs- und TARGET2-Feiertagsfälle ([[fachkonzept-zinsermittlung-valutierung]]).

## 2. Generierte Test-Profile (Phase 1)

| ID | Testpaket-Profil | Volumen | Einsatzort | Ziel-Prüfung |
|---|---|---|---|---|
| **TD-01** | **Funktional & Randfälle** | 5.000 Posten | Integration & [[schulungsplan-fachbereich]] | XSD, `AM05`-Duplikate, R-Transaktionen, Valuta |
| **TD-02** | **CR-02 Melde-Regression** | 25.000 Posten | [[change-request-02-reporting-export]] | `<LedgerChainHash>` & XML-Abnahme |
| **TD-03** | **2×-Ultimo-Stresstest** | 330.000 Posten | [[sprint-review-14-zahlungslauf]], [[performance-benchmark-lasttest-100k]] | Laufzeit < 120 Min. (**R-01**) |
| **TD-04** | **DR-Failover & Schulung** | 12.000 Posten | [[notfalltest-protokoll-q2]], [[schulungsplan-filial-ops-teams]] | Smoke-Ping & Sachbearbeitung |

## 3. Automatisierter PII-Check, Mitbestimmung & Bereinigung
- Vor dem Einspielen in Staging, Schulungsumgebungen oder Dual-Write-Vorläufe prüft ein automatischer PII-Scanner, dass keine realen Kunden-IDs oder Produktions-Hashes im Testpaket vorkommen (`0` Treffer).
- Erkenntnisse aus der Bereinigung realer Altbestände ([[datenqualitaets-report-altbestaende]]) flossen ausschließlich als abstrakte Strukturregeln in den Generator ein.
- Der Generator arbeitet vollständig deterministisch ohne generative KI-Modelle im Einklang mit [[betriebsrat-mitbestimmung-ki-einsatz]].
- Die Bereinigung temporärer Testpakete nach Abschluss eines Testzyklus richtet sich nach [[gdpr-loeschkonzept-datenaufbewahrung]] und wird im [[audit-trail-revisionssicherheit]] dokumentiert.
- Für die Abnahme durch **S. Kramer** im [[abnahmekriterien-phase1]] (**K-04**) sowie im [[bafin-pruefungsleitfaden-marisk]] liegt der signierte Prüfbericht `QA-SYNTH-01` vor.

## 4. Qualitäts- & Reproduzierbarkeitsregeln

| ID | Qualitätstor vor Test-Einspielung | Prüfkriterium | Freigabe |
|---|---|---|---|
| **QG-01** | **Seed-Reproduzierbarkeit** | Identischer `--seed` liefert bitgleichen Datensatz | QA-Automatisierung |
| **QG-02** | **Modulo-97- & XSD-Validität** | Alle Test-IBANs & XML-Sammler schemavalide (außer gezielter Negativ-Fälle) | **T. Yilmaz** |
| **QG-03** | **Null-Echtdaten-Scanner** | Keine Überschneidung mit produktiven Hashes | **S. Kramer** |

Verknüpft mit: [[datenschutz-leitlinie]], [[risikoregister-q3]], [[migrationsplan-phase1]], [[datenmodell-kontokorrent]], [[kapazitaetsplanung-2026]], [[datenqualitaets-report-altbestaende]], [[gdpr-loeschkonzept-datenaufbewahrung]].
