---
title: Sprint-Review 15 · Dual-Write-Abgleich & Betriebsbereitschaft
slug: sprint-review-15-dual-write
category: dokument
group: Planung & Scope
status: Abgenommen
updated: 18.09.2026
owner: M. Berger
tags: [sprint-review, dual-write, cutover, schulung, abnahme]
related: [sprint-review-14-zahlungslauf, migrationsplan-phase1, rollback-checkliste-phase1, schulungsplan-fachbereich, service-desk-uebergabe, datenqualitaets-report-altbestaende, penetrationstest-bericht-q3]
summary: Ergebnisse aus Sprint 15: Abnahme des automatischen Dual-Write-Hash-Abgleichs, erfolgreiche Generalprobe des Rollbacks und Übergabe an den Service-Desk.
---

# Sprint-Review 15 · Dual-Write-Abgleich & Betriebsbereitschaft

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `SR-KB26-15` | 1.0 | 18.09.2026 | Abgenommen | M. Berger ([[team-rollen-raci]]) |

Abschließendes Entwicklungs-Review vor der Testdaten-Abnahme (**Tag -21**, 24.09.2026) und dem Start der **14-tägigen Dual-Write-Phase** am 01.10.2026 gemäß [[migrationsplan-phase1]] und [[lenkungsausschuss-protokoll-q3]].

## 1. Abgenommene Ergebnisse
1. **Dual-Write-Abgleichsmodul:** Der automatisierte Vergleich von Betrags-Hashwerten (`betrag_hash`) und Stückzahlen zwischen Alt-Gateway und Neusystem lief über 3 komplette Probeläufe mit **100 % Übereinstimmung** (0 ungelöste Differenzen). Die Vorbedingungen aus [[datenqualitaets-report-altbestaende]] wurden eingehalten.
2. **Rollback-Generalprobe:** Die [[rollback-checkliste-phase1]] wurde in der Staging-Umgebung durchgespielt; der komplette Rückschwenk war nach **32 Minuten** abgeschlossen (klar innerhalb des Zeitfensters bis **04:00 Uhr** nach Entscheidung um **03:15 Uhr**).
3. **Betriebsübergabe & Schulung:** Die Erstschulung für den [[service-desk-uebergabe]], die Fachbereichs-Workshops gemäß [[schulungsplan-fachbereich]] sowie die Vorbereitungen für [[schulungsplan-filial-ops-teams]] wurden abgeschlossen.
4. **CR-02 & Sicherheit:** Die Erweiterung `<LedgerChainHash>` aus [[change-request-02-reporting-export]] sowie die Härtungshinweise aus [[penetrationstest-bericht-q3]] wurden vollständig integriert und nachgetestet.

## 2. Abnahme-Nachweise Sprint 15

| ID | Liefergegenstand | Nachweis / Ergebnis | Verantwortlich |
|---|---|---|---|
| **SB-01** | **Hash-Abgleichsmodul (`svc-dual-write-cmp`)** | 100 % Summen- und Hash-Treue (0 Differenzen) | **T. Yilmaz** |
| **SB-02** | **Rollback-Generalprobe** | Rückschwenk auf Alt-Gateway in **32 Minuten** | **K. Lindner** |
| **SB-03** | **Melde-Export `melde-eod-v2.xsd` (CR-02)** | Schemavalidierung & SFTP-`.ack` grün | **S. Kramer** |
| **SB-04** | **Barrierefreiheits- & Masken-Check** | WCAG 2.1 AA bestanden ([[barrierefreiheit-bfsg-pruefbericht]]) | **M. Berger** |
| **SB-05** | **Schulungs- & Multiplikatoren-Rollout** | 100 % Teilnahmequote in allen Teams ([[schulungsplan-filial-ops-teams]]) | **M. Berger** |

## 3. Übergabe-Checkliste für Tag -14 bis Go-Live (15.10.2026)

| ID | Meilenstein vor Cutover | Vorbedingung | Referenz |
|---|---|---|---|
| **UG-01** | **Tag -21 (24.09.2026) Testdaten-Freigabe** | Automatisierter PII-Check `0` Treffer durch **S. Kramer** | [[testdaten-generator-konzept]] |
| **UG-02** | **Tag -14 (01.10.2026) Start 14-Tage-Dual-Write** | Bereinigte Bestände ab 2020 & Vorab-Dry-Run Zahlungslauf | [[migrationsplan-phase1]], [[datenqualitaets-report-altbestaende]] |
| **UG-03** | **Tag -1 (14.10.2026) Go/No-Go-Konferenz** | Vollständige Zeichnung **K-01 bis K-07** im Lenkungsausschuss | [[abnahmekriterien-phase1]], [[lenkungsausschuss-protokoll-q3]] |
| **UG-04** | **Tag 0 bis Tag +14 Hypercare-Betrieb** | Schichtbesetzung & CoreVendor Tier-1–3 aktiviert | [[hypercare-schichtplan-oktober-2026]], [[lieferanten-eskalationsmatrix-tier1]] |

## 4. Freigabeempfehlung
- Das Projektteam empfiehlt dem Lenkungsausschuss ([[lenkungsausschuss-protokoll-q3]]) die uneingeschränkte Freigabe für **Tag -14** (01.10.2026) zum Start des **14-tägigen Parallelbetriebs** vor dem Go-Live am **15.10.2026**.
- Sämtliche Probeläufe wurden ohne Echtdaten durchgeführt ([[datenschutz-leitlinie]]) und revisionssicher im **12-Monats-Audit-Log** ([[audit-trail-revisionssicherheit]]) dokumentiert.

Verknüpft mit: [[sprint-review-14-zahlungslauf]], [[migrationsplan-phase1]], [[rollback-checkliste-phase1]], [[schulungsplan-fachbereich]], [[service-desk-uebergabe]], [[datenqualitaets-report-altbestaende]], [[penetrationstest-bericht-q3]].
