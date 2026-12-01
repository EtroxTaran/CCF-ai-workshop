---
title: Lenkungsausschuss-Protokoll Q3 2026 (Cutover-Freigabe)
slug: lenkungsausschuss-protokoll-q3
category: entscheidung
group: Planung & Scope
status: Verabschiedet
updated: 01.10.2026
owner: M. Berger
tags: [lenkungsausschuss, protokoll, q3, cutover, budget]
related: [lenkungsausschuss-protokoll-q2, budget-kennzahlen-2026, abnahmekriterien-phase1, migrationsplan-phase1, cutover-drehbuch-wochenende, hypercare-schichtplan-oktober-2026, penetrationstest-bericht-q3]
summary: Beschlussprotokoll des Q3-Lenkungsausschusses: Freigabe der 14-tägigen Dual-Write-Phase, Abnahme des Q3-Budgetberichts und Bestätigung des Cutover-Drehbuchs.
---

# Lenkungsausschuss-Protokoll Q3 2026 (Cutover-Freigabe)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `LA-KB26-Q3` | 1.0 | 01.10.2026 | Verabschiedet | M. Berger ([[team-rollen-raci]]) |

Abschließende Gremiensitzung vor dem Start der **14-tägigen Dual-Write-Phase** am **01.10.2026** (Tag -14 laut [[migrationsplan-phase1]]) als direkte Fortsetzung von [[lenkungsausschuss-protokoll-q2]].

## 1. Gefasste Beschlüsse
1. **Budgetstand Q3 abgenommen:** Der Controlling-Bericht [[budget-kennzahlen-2026]] mit **1.260.000 EUR** Ist-Ausgaben (70,0 % von **1,8 Mio. EUR**), **+25.000 EUR** Netto-Abweichung aus AP-02/AP-03/AP-04 sowie **175.000 EUR** verbleibender Reserve in `AP-06` wird ohne Auflagen genehmigt.
2. **Start Dual-Write freigegeben:** Nach erfolgreicher Datenbereinigung ([[datenqualitaets-report-altbestaende]]), Testdaten-Abnahme an Tag -21 (24.09.2026 durch **S. Kramer**, [[testdaten-generator-konzept]]) und positivem [[sprint-review-15-dual-write]] startet der 14-tägige Parallelbetrieb planmäßig.
3. **Cutover-Drehbuch & Rollback bestätigt:** Das detaillierte [[cutover-drehbuch-wochenende]], die [[rollback-checkliste-phase1]] (Rollback-Entscheidung bis **03:15 Uhr**, Abschluss bis **04:00 Uhr**) sowie der [[hypercare-schichtplan-oktober-2026]] (15.10.–29.10.2026) werden verbindlich freigegeben.
4. **CR-02 abgeschlossen:** Die Umsetzung von [[change-request-02-reporting-export]] wurde im Q3-Budgetrahmen abgenommen.

## 2. Prüfung der Vorab-Nachweise per 01.10.2026

| ID | Nachweisfeld | Vorliegendes Ergebnis | Geprüft von | Status |
|---|---|---|---|---|
| **Q3-01** | **Last- & Performance-Nachweis (R-01)** | 330.000 Buchungen in **104 Minuten** (< 120 Min.), Outbox-Peak 1.420 | **K. Lindner** ([[performance-benchmark-lasttest-100k]]) | Erfüllt |
| **Q3-02** | **DR-Notfalltest (RTO/RPO)** | 148 Min. Umschaltung (< **4 Std. RTO**), 9 Min. Abstand (< **15 Min. RPO**) | **K. Lindner** ([[notfalltest-protokoll-q2]]) | Erfüllt |
| **Q3-03** | **Penetrationstest & Security** | 0 kritische/hohe Befunde, 3 niedrige Hinweise geschlossen | **S. Kramer** ([[penetrationstest-bericht-q3]]) | Erfüllt |
| **Q3-04** | **Schulung & Barrierefreiheit** | 100 % Teilnahmequote in allen Teams inkl. Filial-Multiplikatoren | **M. Berger** ([[schulungsplan-fachbereich]], [[barrierefreiheit-bfsg-pruefbericht]]) | Erfüllt |
| **Q3-05** | **DORA Art. 28 & Eskalation** | Register vollständig, Tier-1–3-Brücke für Cutover gebucht | **M. Berger** ([[outsourcing-register-dora-art28]], [[lieferanten-eskalationsmatrix-tier1]]) | Erfüllt |

## 3. Nächster Meilenstein & Eskalationsregeln bis Tag 0
- Finale Go/No-Go-Konferenz am **14.10.2026 um 16:00 Uhr** anhand aller Prüfpunkte **K-01 bis K-07** aus [[abnahmekriterien-phase1]] sowie Bestätigung der Krisenbereitschaft ([[krisenkommunikationsplan-kunden-aufsicht]]).
- Während der **14-tägigen Dual-Write-Phase** (01.10.–14.10.2026) berichten **T. Yilmaz** und **K. Lindner** im morgendlichen Standup-Termin (08:30 Uhr laut [[hypercare-schichtplan-oktober-2026]]) über Hash-Abgleich-Ergebnisse und Outbox-Stabilität; bei Abweichungen gilt sofortige Eskalation an **M. Berger**.
- Jede Nutzung von KI-Werkzeugen zur Statusbericht-Erstellung unterliegt verbindlich dem zweistufigen Data-Room-Scrubbing ([[datenschutz-leitlinie]], [[betriebsrat-mitbestimmung-ki-einsatz]]).

| ID | Go/No-Go-Freigabepunkt am 14.10.2026 | Entscheidungskriterium | Zeichnende Rolle |
|---|---|---|---|
| **GN-01** | **14-Tage-Dual-Write-Abschluss** | 100 % Hash-Treue ohne offene Differenz | **T. Yilmaz** |
| **GN-02** | **Betriebs- & Rollback-Bereitschaft** | Cutover-Brücke besetzt, Rollback bis **04:00 Uhr** bereit | **K. Lindner** |
| **GN-03** | **Audit-, Datenschutz- & DORA-Freigabe** | **12-Monats-Audit-Log** aktiv, 0 Echtdaten | **S. Kramer** |

Verknüpft mit: [[lenkungsausschuss-protokoll-q2]], [[budget-kennzahlen-2026]], [[abnahmekriterien-phase1]], [[migrationsplan-phase1]], [[cutover-drehbuch-wochenende]], [[hypercare-schichtplan-oktober-2026]], [[penetrationstest-bericht-q3]].
