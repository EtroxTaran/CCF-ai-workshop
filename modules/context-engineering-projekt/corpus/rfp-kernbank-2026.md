---
title: RFP Kernbank 2026 (Ausschreibung)
category: dokument
group: Planung & Scope
tags: [rfp, budget, meilensteine, kernbank, dora]
summary: Ausschreibungsrahmen der Nordstern Bank AG für Kernbank 2026 mit 1,8 Mio. EUR Budget, Go-Live 15.10.2026 und klaren Nicht-Zielen.
---

# RFP Kernbank 2026 (Synthetisches Beispielprojekt)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RFP-KB26-01` | 2.1 | 10.04.2026 | Verabschiedet | M. Berger ([[team-rollen-raci]]) |

Die fiktive **Nordstern Bank AG** schreibt unter dem Projektnamen **Kernbank 2026** die Modernisierung ihres nächtlichen SEPA-Zahlungsverkehrs (Phase 1: Batch-Gateway und ereignisgestützte Buchungsweitergabe) aus. Dieses Dokument bildet den verbindlichen Scope- und Budgetrahmen gegenüber [[meeting-notiz-kickoff]] und [[budget-kennzahlen-2026]].

## 1. Rahmenbedingungen, Budget & Meilensteine
- **Maximalbudget Phase 1:** **1,8 Mio. EUR** (`1.800.000 EUR`) inklusive Testautomatisierung, Sicherheitsnachweisen und Betriebshandbuch (Detailverteilung siehe [[budget-kennzahlen-2026]]).
- **Geplanter Go-Live Phase 1:** **15. Oktober 2026** (`15.10.2026`) nach 14-tägiger Parallelphase gemäß [[migrationsplan-phase1]].
- **Zwingende Compliance & Regulatorik:** Strikte Einhaltung der [[datenschutz-leitlinie]] (null Produktivdaten in Tests), der Betriebsziele im [[sla-betriebsmodell]] sowie der internen IKT-Risikoanforderungen angelehnt an DORA (EU 2022/2554, Art. 11 IKT-Geschäftsfortführung) und BaFin MaRisk AT 7.2 (technisch-organisatorische Ausstattung).
- **Verbindliches Architektur-Muster:** Asynchrone, nachvollziehbare Event-Ausleitung über das Transactional Outbox Pattern laut [[architektur-entscheidung-01]].

## 2. Abgegrenzter Scope (Explizite Nicht-Ziele Phase 1)
Um Termin- und Kostenrisiken vor dem **15.10.2026** zu begrenzen, sind folgende Punkte ausdrücklich **nicht** Bestandteil von Phase 1:
- **Altsystem-Archivdaten vor 2020:** Historische Buchungsbestände vor dem 01.01.2020 verbleiben im schreibgeschützten Alt-Archiv und werden nicht migriert.
- **Neue Endkunden-Apps:** Mobile Banking oder neue **Endkunden-Apps** sowie Endkunden-Portale sind explizit **nicht** Bestandteil von Phase 1.
- **SEPA Instant Payment (SCT Inst):** Echtzeit-Einzelzahlungen unter 10 Sekunden werden erst für Phase 2 (2027) gesondert ausgeschrieben; Phase 1 deckt ausschließlich den nächtlichen SEPA-Batch um **22:00 Uhr** ab ([[runbook-zahlungslauf]]).
- **Wertpapier- & Devisenabwicklung:** Bleibt auf dem unveränderten Bestandsmodul.

## 3. Abnahmekriterien & Verweis auf frühere Entwürfe
1. Nachweis eines erfolgreichen Lasttests für das 22:00-Uhr-Fenster vor 01:00 Uhr (Risiko **R-01** im [[risikoregister-q3]]).
2. Vollständige Erfüllung von **RTO 4 Stunden** und **RPO 15 Minuten** laut [[sla-betriebsmodell]] (überholte Entwurfsannahmen aus [[lieferanten-mail-notiz]] gelten ausdrücklich nicht).
3. Revisionssichere 12-Monats-Protokollierung jedes Betriebslaufs nach [[datenschutz-leitlinie]].

Verknüpft mit: [[meeting-notiz-kickoff]], [[budget-kennzahlen-2026]], [[architektur-entscheidung-01]], [[risikoregister-q3]].
