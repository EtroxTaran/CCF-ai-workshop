---
title: RFP Kernbank 2026 (Ausschreibung)
slug: rfp-kernbank-2026
category: dokument
group: Planung & Scope
status: Verabschiedet
updated: 10.04.2026
owner: M. Berger
tags: [rfp, budget, meilensteine, kernbank, dora]
related: [meeting-notiz-kickoff, budget-kennzahlen-2026, architektur-entscheidung-01, risikoregister-q3, sla-betriebsmodell, migrationsplan-phase1, datenschutz-leitlinie, vertrag-corevendor-lizenz-haftung]
summary: Ausschreibungsrahmen der Nordstern Bank AG für Kernbank 2026 mit 1,8 Mio. EUR Budget, Go-Live 15.10.2026 und klaren Nicht-Zielen.
---

# RFP Kernbank 2026 (Synthetisches Beispielprojekt)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RFP-KB26-01` | 2.1 | 10.04.2026 | Verabschiedet | M. Berger ([[team-rollen-raci]]) |

Die fiktive **Nordstern Bank AG** schreibt unter dem Projektnamen **Kernbank 2026** die Modernisierung ihres nächtlichen SEPA-Zahlungsverkehrs (Phase 1: Batch-Gateway und ereignisgestützte Buchungsweitergabe) aus. Dieses Dokument bildet den verbindlichen Scope- und Budgetrahmen gegenüber [[meeting-notiz-kickoff]], [[budget-kennzahlen-2026]] und [[vertrag-corevendor-lizenz-haftung]].

## 1. Rahmenbedingungen, Budget & Meilensteine
- **Maximalbudget Phase 1:** **1,8 Mio. EUR** (`1.800.000 EUR`) inklusive Testautomatisierung, Sicherheitsnachweisen und Betriebshandbuch (Detailverteilung über 6 Arbeitspakete `AP-01` bis `AP-06` siehe [[budget-kennzahlen-2026]]).
- **Geplanter Go-Live Phase 1:** **15. Oktober 2026** (`15.10.2026`) nach **14-tägiger Dual-Write-Phase** gemäß [[migrationsplan-phase1]].
- **Zwingende Compliance & Regulatorik:** Strikte Einhaltung der [[datenschutz-leitlinie]] (null Produktivdaten in Tests), der Betriebsziele im [[sla-betriebsmodell]] sowie der internen IKT-Risikoanforderungen angelehnt an DORA (EU 2022/2554, Art. 11 IKT-Geschäftsfortführung, [[dora-ikt-risikorahmen]]) und BaFin MaRisk AT 7.2 ([[bafin-pruefungsleitfaden-marisk]]).
- **Verbindliches Architektur-Muster:** Asynchrone, nachvollziehbare Event-Ausleitung über das Transactional Outbox Pattern laut [[architektur-entscheidung-01]] sowie Betrieb in den bankeigenen Rechenzentren **RZ-Nord** und **RZ-Süd** ([[systemlandschaft-ueberblick]]).

## 2. Abgegrenzter Scope (Explizite Nicht-Ziele Phase 1)
Um Termin- und Kostenrisiken vor dem **15.10.2026** zu begrenzen, sind folgende Punkte ausdrücklich **nicht** Bestandteil von Phase 1:
- **Altsystem-Archivdaten vor 2020:** Historische Buchungsbestände vor dem 01.01.2020 verbleiben im schreibgeschützten Alt-Archiv und werden nicht migriert ([[datenqualitaets-report-altbestaende]], [[adr-04-datenbank-partitionierung]]).
- **Neue Endkunden-Apps:** Mobile Banking oder neue **Endkunden-Apps** sowie Endkunden-Portale sind explizit **nicht** Bestandteil von Phase 1 ([[barrierefreiheit-bfsg-pruefbericht]]).
- **SEPA Instant Payment (SCT Inst):** Echtzeit-Einzelzahlungen unter 10 Sekunden werden erst für Phase 2 (2027) gesondert ausgeschrieben ([[phase2-ausblick-2027]]); Phase 1 deckt ausschließlich den nächtlichen SEPA-Batch um **22:00 Uhr** ab ([[runbook-zahlungslauf]]).
- **Wertpapier- & Devisenabwicklung:** Bleibt auf dem unveränderten Bestandsmodul.

## 3. Pflicht-Leistungsbereiche & Abnahmekriterien

| ID | Leistungsbereich | Verbindliche Zielvorgabe | Maßgebliche Referenz |
|---|---|---|---|
| **RF-01** | **SEPA-Batch-Verarbeitung** | Annahme `pain.001` / `pain.008`, Laufzeit < 120 Min. vor **01:00 Uhr** | [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]], [[kapazitaetsplanung-2026]] |
| **RF-02** | **Verfügbarkeit & Wiederanlauf** | **4 Stunden RTO**, **15 Minuten RPO**, **30 Minuten Eskalation** | [[sla-betriebsmodell]], [[notfalltest-protokoll-q2]] |
| **RF-03** | **Wartung & Betriebsort** | **Sonntags 02:00–05:00 Uhr**; Betrieb ausschließlich RZ-Nord/RZ-Süd | [[sla-betriebsmodell]], [[adr-009-multi-region-replikation]] |
| **RF-04** | **Sicherheit & Revision** | **12-Monats-Audit-Protokoll**, TLS 1.3 mTLS, HSM-KMS | [[audit-trail-revisionssicherheit]], [[verschluesselungs-standard]] |

1. Nachweis eines erfolgreichen Lasttests für das 22:00-Uhr-Fenster vor 01:00 Uhr (Risiko **R-01** im [[risikoregister-q3]]).
2. Vollständige Erfüllung von **RTO 4 Stunden** und **RPO 15 Minuten** laut [[sla-betriebsmodell]] (überholte Entwurfsannahmen aus [[lieferanten-mail-notiz]] gelten ausdrücklich nicht).
3. Revisionssichere **12-Monats-Protokollierung** jedes Betriebslaufs nach [[datenschutz-leitlinie]] und Zeichnung aller Kriterien in [[abnahmekriterien-phase1]].

Verknüpft mit: [[meeting-notiz-kickoff]], [[budget-kennzahlen-2026]], [[architektur-entscheidung-01]], [[risikoregister-q3]], [[sla-betriebsmodell]], [[migrationsplan-phase1]], [[abnahmekriterien-phase1]].
