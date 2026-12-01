---
title: Formale Abnahmekriterien & Go/No-Go-Matrix (Phase 1)
slug: abnahmekriterien-phase1
category: entscheidung
group: Planung & Scope
status: Verbindlich
updated: 25.09.2026
owner: M. Berger
tags: [abnahme, go-nogo, qualitaet, golive, kriterien, governance]
related: [rfp-kernbank-2026, migrationsplan-phase1, notfalltest-protokoll-q2, dora-ikt-risikorahmen, lenkungsausschuss-protokoll-q3, bafin-pruefungsleitfaden-marisk, penetrationstest-bericht-q3]
summary: Verbindlicher Katalog aller sieben Go/No-Go-Abnahmekriterien für den produktiven Go-Live am 15.10.2026 inklusive Nachweis-Checkliste, Eskalation und RACI-Zeichnungsrechten.
---

# Formale Abnahmekriterien & Go/No-Go-Matrix (Phase 1)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ACC-KB26-P1` | 1.2 | 25.09.2026 | Verbindlich | M. Berger ([[team-rollen-raci]]) |

Diese Matrix konkretisiert die verbindlichen Abnahmebedingungen aus [[rfp-kernbank-2026]] und [[migrationsplan-phase1]] für die finale Go/No-Go-Konferenz am **14.10.2026 um 16:00 Uhr** ([[lenkungsausschuss-protokoll-q3]]) vor dem produktiven Go-Live am **15. Oktober 2026**.

## 1. Verbindliche Go/No-Go-Kriterien (K-01 bis K-07)

| ID | Kriterium | Nachweisquelle | Zeichnung (RACI) |
|---|---|---|---|
| **K-01** | 2×-Ultimo-Lasttest < 120 Min. (vor **01:00 Uhr**) | [[sprint-review-14-zahlungslauf]], [[kapazitaetsplanung-2026]], [[performance-benchmark-lasttest-100k]] | K. Lindner |
| **K-02** | DR-Failover <= **4 Stunden RTO** & <= **15 Minuten RPO** | [[notfalltest-protokoll-q2]], [[runbook-dr-failover]], [[runbook-datenbank-failover-wal-recovery]] | K. Lindner |
| **K-03** | **14 Tage Dual-Write** mit 100 % Hash-Übereinstimmung | [[migrationsplan-phase1]], [[sprint-review-15-dual-write]], [[datenqualitaets-report-altbestaende]] | T. Yilmaz |
| **K-04** | **0 Echtdaten** in Tests & **12-Monats-Audit-Log** aktiv | [[datenschutz-leitlinie]], [[audit-trail-revisionssicherheit]], [[gdpr-loeschkonzept-datenaufbewahrung]] | S. Kramer |
| **K-05** | Alle DORA-, MaRisk- & Security-Kontrollfelder gezeichnet | [[dora-ikt-risikorahmen]], [[bafin-pruefungsleitfaden-marisk]], [[penetrationstest-bericht-q3]] | S. Kramer |
| **K-06** | Budget <= **1,8 Mio. EUR** inkl. Reserve-Deckung (`AP-06`) | [[budget-kennzahlen-2026]], [[vertrag-corevendor-lizenz-haftung]] | M. Berger |
| **K-07** | Betrieb, Fachbereich & Barrierefreiheit vollständig abgenommen | [[schulungsplan-fachbereich]], [[schulungsplan-filial-ops-teams]], [[barrierefreiheit-bfsg-pruefbericht]] | M. Berger |

## 2. Entscheidungsregel & Showstopper-Mechanik
- Jedes Kriterium **K-01 bis K-07** ist ein zwingendes Showstopper-Kriterium; bei einem einzelnen „Nicht erfüllt“ verschiebt sich der Cutover automatisch um **14 Tage**.
- Eine bedingte Freigabe (*Conditional Go*) ist nur bei geringfügigen Dokumentations-Hinweisen (`FD-03` gemäß [[bafin-pruefungsleitfaden-marisk]]) zulässig, sofern alle technischen Kennzahlen (RTO, RPO, Outbox-Stabilität, 0 PII-Treffer) vollständig grün sind.
- Veraltete Vorab-Annahmen aus [[lieferanten-mail-notiz]] (6h RTO, Montags-Wartung, 22:30 Uhr) sind für die Abnahme ausdrücklich ungültig.

## 3. Operativer Prüfungs-Workflow vor Tag 0

| ID | Prüfschritt | Zeitpunkt | Beteiligte Rollen | Ziel-Dokument |
|---|---|---|---|---|
| **AP-01** | Vorprüfung Datenqualität & Ausschluss Alt-Archiv vor 2020 | Tag -24 (21.09.2026) | S. Kramer & Fachbereich | [[datenqualitaets-report-altbestaende]] |
| **AP-02** | Abnahme synthetischer Testdatengenerator (Risiko **R-03**) | Tag -21 (24.09.2026) | S. Kramer | [[testdaten-generator-konzept]] |
| **AP-03** | Start **14-tägige Dual-Write-Phase** & Dry-Run Zahlungslauf | Tag -14 (01.10.2026) | T. Yilmaz & K. Lindner | [[migrationsplan-phase1]] |
| **AP-04** | Verifikation Cutover-Drehbuch, Rollback bis **04:00 Uhr** & Hypercare | Tag -1 (14.10.2026) | Alle 4 RACI-Rollen | [[cutover-drehbuch-wochenende]], [[hypercare-schichtplan-oktober-2026]] |

## 4. Zeichnungs- & Eskalationsregeln nach Freigabe
- Nach positiver Unterzeichnung durch alle vier RACI-Verantwortlichen wird das [[cutover-drehbuch-wochenende]] für die Nacht vom 15. auf den 16. Oktober 2026 verbindlich aktiviert.
- Tritt während der Cutover-Nacht eine Störung über **30 Minuten** auf, greift ohne erneute Gremiensitzung die [[rollback-checkliste-phase1]] durch **K. Lindner** und **M. Berger** bis spätestens **03:15 Uhr** (Abschluss vor **04:00 Uhr**).
- Das signierte Abnahmeprotokoll wird gemäß [[audit-trail-revisionssicherheit]] für mindestens **12 Monate** revisionssicher im WORM-Speicher archiviert.

Verknüpft mit: [[rfp-kernbank-2026]], [[migrationsplan-phase1]], [[notfalltest-protokoll-q2]], [[dora-ikt-risikorahmen]], [[lenkungsausschuss-protokoll-q3]], [[bafin-pruefungsleitfaden-marisk]], [[penetrationstest-bericht-q3]], [[performance-benchmark-lasttest-100k]].
