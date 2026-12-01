---
title: Fachkonzept · Zinsermittlung, Valutierung & TARGET2-Kalender
slug: fachkonzept-zinsermittlung-valutierung
category: dokument
group: Planung & Scope
status: Verbindlich
updated: 06.08.2026
owner: T. Yilmaz
tags: [valuta, zinsen, target2, kontokorrent, fachkonzept, cent]
summary: Verbindliche fachliche Regeln für Wertstellung (Valuta), TARGET2-Bankarbeitstage, Cent-genaue Staffelvorbereitung und R-Transaktions-Valutierung in Kernbank 2026.
---

# Fachkonzept · Zinsermittlung, Valutierung & TARGET2-Kalender

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `FACH-VAL-02` | 1.3 | 06.08.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Dieses Fachkonzept ergänzt [[kernbank-hauptbuch-buchungslogik]] um die detaillierten Wertstellungs- (Valuta-) und Zinsstaffelregeln für das Kontokorrent-Modul (`accounts_core` und `account_balance_snapshots` in [[datenmodell-kontokorrent]]).

## 1. Grundregeln für Wertstellung (Valuta)

| ID | Zahlungstyp | Annahme-Fenster | Valuta-Regel (Buchungstag = D) | Quelle / Schnittstelle |
|---|---|---|---|---|
| **VZ-01** | **SEPA Credit Transfer (Ausgang)** | Vor **21:30 Uhr** im 22:00-Uhr-Batch | Belastung Valuta `D` (aktueller TARGET2-Tag) | [[sepa-sct-schnittstelle]] |
| **VZ-02** | **SEPA Credit Transfer (Eingang)** | Clearing-Eingang im Nachtfenster | Gutschrift Valuta `D` bzw. nächster Bankarbeitstag | [[sepa-sct-schnittstelle]] |
| **VZ-03** | **SEPA Direct Debit (Core/B2B)** | Fälligkeitstag `ReqdColltnDt` | Wertstellung exakt am gültigen TARGET2-Fälligkeitstag | [[sepa-sdd-lastschrift]] |
| **VZ-04** | **Rückläufer (`pacs.004` Return)** | Verarbeitung im Nachtlauf | Rückvalutierung auf Ursprungsvaluta bzw. Clearing-Tag | [[runbook-sepa-ruecklaeufer-r-transaktionen]] |

## 2. TARGET2-Kalender & Cent-genaue Staffelbasis
- **Kalender-Steuerung:** Wochenenden sowie bundeseinheitliche TARGET2-Schließtage (z. B. Karfreitag, Ostermontag, 1. Mai, 25./26. Dezember) verschieben berechnete Fälligkeiten automatisch auf den nächsten gültigen Bankarbeitstag.
- **Exakte Ganzzahl-Arithmetik:** Alle Beträge werden in `ledger_entries` und `account_balance_snapshots` als ganzzahlige Cent-Einheiten (`BIGINT amount_minor_units`) geführt. Zinsabgrenzungen werden auf Basis der taggenauen Valuta-Salden (`value_date`) mit kaufmännischer Halbrundung am Periodenende ermittelt — ohne Fließkomma-Rundungsfehler.
- **Nullsummen-Prüfung:** Auch bei rückvalutierten Stornos oder R-Transaktionen bleibt die Soll-/Haben-Kontrollsumme pro `posting_group_id` im [[runbook-tagesabschluss]] exakt `0,00 EUR`.

## 3. Abgrenzung zu Altsystem-Daten, Testdaten & Phase 2
- **Keine Rückrechnung vor 2020:** Gemäß [[rfp-kernbank-2026]] und [[datenqualitaets-report-altbestaende]] werden Zins- und Valutakorrekturen für Zeiträume vor dem **01.01.2020** nicht im neuen Buchungskern nachgerechnet.
- **Testfall-Abdeckung:** Rundungs- und Feiertags-Grenzfälle sind fester Bestandteil des [[testdaten-generator-konzept]] und werden im [[schulungsplan-filial-ops-teams]] geschult.
- **Intraday-Verzinsung / Instant:** Da Echtzeit-Einzelzahlungen erst in [[phase2-ausblick-2027]] betrachtet werden, erfolgt in Phase 1 genau ein täglicher Valuta-Abschluss im [[runbook-tagesabschluss]].

## 4. Kontrollmatrix für Sonder- & Feiertagsfälle

| ID | Sonderfall | Systemregel im Buchungskern | Nachweis / Verifikation |
|---|---|---|---|
| **KF-01** | **Einreichung am TARGET2-Feiertag** | Valuta rückt auf nächsten gültigen Bankarbeitstag (`D + 1` Arbeitstag) | [[kernbank-hauptbuch-buchungslogik]] |
| **KF-02** | **Einreichung nach 21:30 Uhr Cut-off** | Übernahme in den nächstfolgenden nächtlichen SEPA-Batch | [[batch-scheduling-abhaengigkeitsgraph]] |
| **KF-03** | **Cent-Rundung bei Zinsstaffel-Export** | Kaufmännische Halbrundung erst nach Summierung der `BIGINT`-Tageswerte | [[datenmodell-kontokorrent]] |
| **KF-04** | **Rücklastschrift mit Widerspruch (`pacs.004`)** | Rückvalutierung ohne Überschreiben des Original-Journal-Eintrags | [[adr-02-event-sourcing-ledger]] |

Verknüpft mit: [[kernbank-hauptbuch-buchungslogik]], [[datenmodell-kontokorrent]], [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]], [[runbook-sepa-ruecklaeufer-r-transaktionen]], [[runbook-tagesabschluss]].
