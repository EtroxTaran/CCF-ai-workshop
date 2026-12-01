---
title: Datenqualitäts-Report · Altbestände & Migrationsbereinigung (Phase 1)
slug: datenqualitaets-report-altbestaende
category: dokument
group: Planung & Scope
status: Abgenommen
updated: 21.09.2026
owner: S. Kramer
tags: [datenqualitaet, migration, altbestaende, bereinigung, dual-write]
summary: Analyse- und Bereinigungsbericht für aktive Kontobestände seit 01.01.2020 vor Start der 14-tägigen Dual-Write-Phase — unter explizitem Ausschluss von Alt-Archivdaten vor 2020.
---

# Datenqualitäts-Report · Altbestände & Migrationsbereinigung (Phase 1)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `DATA-DQ-02` | 1.2 | 21.09.2026 | Abgenommen | S. Kramer ([[team-rollen-raci]]) |

Vor dem Start der **14-tägigen Dual-Write-Phase** am 01.10.2026 ([[migrationsplan-phase1]]) prüfte das Daten-Qualitätsteam alle in Phase 1 zu übernehmenden aktiven Kontoreferenzen, Salden-Startwerte und SEPA-Mandatsstammdaten aus dem Alt-Gateway.

## 1. Scope-Abgrenzung des Datenbestands
- **Im Migrations-Scope:** Alle aktiven Kontokorrent-Referenzen (`accounts_core`), gültigen SEPA-Lastschriftmandate sowie Buchungshistorien ab dem **01.01.2020** ([[datenmodell-kontokorrent]]).
- **Ausdrücklich nicht im Scope:** Gemäß [[rfp-kernbank-2026]] und [[adr-04-datenbank-partitionierung]] verbleiben historische **Altsystem-Archivdaten vor dem 01.01.2020** unverändert im schreibgeschützten Alt-Archiv und werden nicht in den Phase-1-Buchungskern überführt.

## 2. Prüfergebnisse & Bereinigungsstatus (Stand 21.09.2026)

| ID | Prüffeld | Geprüfter Bestand | Festgestellte Auffälligkeiten | Bereinigungsstatus |
|---|---|---|---|---|
| **DQ-01** | **IBAN-Prüfziffer (Modulo 97)** | 412.000 aktive Kontoreferenzen | 19 veraltete Altsystem-Sonderkonten ohne gültige IBAN | In Sonderkonten-Mapping bereinigt |
| **DQ-02** | **Währungs- & Cent-Genauigkeit** | 412.000 Saldenüberträge | 0 Abweichungen gegen `BIGINT amount_minor_units` | 100 % konsistent ([[datenmodell-kontokorrent]]) |
| **DQ-03** | **SEPA-Mandatsreferenzen (`MndtId`)** | 185.000 aktive Lastschriftmandate | 142 verwaiste Mandate ohne gültige `CdtrSchmeId` | Bereinigt bzw. auf `INACTIVE` gesetzt |
| **DQ-04** | **Referenzielle Pseudonymisierung** | 412.000 Zuordnungen `account_ref_id` | 0 Klartext-Namen oder Adressen im Buchungskern-Extrakt | Vollständig konform zu [[datenschutz-leitlinie]] |
| **DQ-05** | **Startsalden-Abstimmung (Soll/Haben)** | Gesamtbuchungsbestand ab 2020 | `0,00 EUR` Gesamtdifferenz zwischen Alt- und Ziel-Snapshot | Gezeichnet durch Fachbereich & S. Kramer |

## 3. Verknüpfung mit Testdaten & Dual-Write-Freigabe
- **Keine Echtdaten in Tests:** Die identifizierten Fehlerbilder (z. B. fehlende `CdtrSchmeId` oder Sonderzeichen) wurden abstrahiert als Testregeln in den [[testdaten-generator-konzept]] übernommen — Produktivdaten wurden zu keinem Zeitpunkt kopiert ([[datenschutz-leitlinie]]).
- **Übergang in Dual-Write:** Durch die abgeschlossene Bereinigung bis 21.09.2026 ist sichergestellt, dass der 14-tägige Parallelvergleich ([[sprint-review-15-dual-write]]) keine falsch-positiven Hash-Abweichungen durch Altsystem-Datenmüll meldet.
- **Datenschutz- & Löschbezug:** Aufbewahrung und Bereinigung der bereinigten Altdaten-Tabellen folgen den Fristen aus [[gdpr-loeschkonzept-datenaufbewahrung]] sowie den Valuta-Regeln in [[fachkonzept-zinsermittlung-valutierung]].
- **Rollback-Sicherheit:** Sollte während des Cutovers am **15.10.2026** ein Rückschwenk vor **04:00 Uhr** nötig werden ([[rollback-checkliste-phase1]]), bleibt die Datenbasis im Alt-Gateway vollständig synchron.

## 4. Freigabe-Checkliste vor Dual-Write-Start (Tag -14)

| ID | Prüfschritt vor Parallelbetrieb | Nachweis | Zeichnung |
|---|---|---|---|
| **DC-01** | Abgleich Kontenzahl Alt-Gateway vs. `accounts_core` (Bestand ab 2020) | 100 % Mengengleichheit | **S. Kramer** |
| **DC-02** | Stichprobe `account_balance_snapshots` auf Cent-Genauigkeit (`BIGINT`) | `0,00 EUR` Gesamtdifferenz | **T. Yilmaz** |
| **DC-03** | Bestätigung Ausschluss historischer Bestände vor 01.01.2020 | Schreibgeschütztes Alt-Archiv unverändert | **M. Berger** |

Verknüpft mit: [[rfp-kernbank-2026]], [[migrationsplan-phase1]], [[datenmodell-kontokorrent]], [[datenschutz-leitlinie]], [[testdaten-generator-konzept]], [[gdpr-loeschkonzept-datenaufbewahrung]].
