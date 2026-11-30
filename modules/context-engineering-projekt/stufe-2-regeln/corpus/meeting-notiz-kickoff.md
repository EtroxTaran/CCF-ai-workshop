---
title: Kick-off Meeting-Notiz (08.05.2026)
category: dokument
group: Planung & Scope
tags: [meeting, beschluss, scope, kickoff]
summary: Beschlussprotokoll vom Kick-off am 08.05.2026 mit Fixierung auf Go-Live 15.10.2026, 22:00-Uhr-Batch, 4h RTO (Ablehnung des 6h-Vorentwurfs) und synthetischen Testdaten.
---

# Kick-off Meeting-Notiz (08.05.2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `MIN-2026-05-08` | 1.1 | 08.05.2026 | Abgestimmt | M. Berger ([[team-rollen-raci]]) |

**Teilnehmende:** Projektleitung (**M. Berger**), Betrieb (**K. Lindner**), Architektur (**T. Yilmaz**), Fachbereich/Datenschutz (**S. Kramer**).

## 1. Festgehaltene Beschlüsse
1. **Go-Live-Termin fixiert:** Der produktive Go-Live von Phase 1 bleibt verbindlich auf den **15. Oktober 2026** (`15.10.2026`) gelegt ([[migrationsplan-phase1]]).
2. **Betriebsfenster & Dry-Run:** Für den abendlichen SEPA-Batch um **22:00 Uhr** gilt das [[runbook-zahlungslauf]] inklusive Vorab-Dry-Run 14 Tage vor Umschaltung während der **14-tägigen Dual-Write-Phase**.
3. **Verwerfung des Lieferanten-Vorentwurfs:** Das frühe Richtangebot in [[lieferanten-mail-notiz]] (Stand 14.04.2026) mit **6 Stunden RTO** und Montags-Wartung wird ausdrücklich abgelehnt. Das verbindliche [[sla-betriebsmodell]] setzt stattdessen **4 Stunden RTO**, **15 Minuten RPO** und Sonntags **02:00–05:00 Uhr** fest.
4. **Architektur-Klärung bis KW 22:** Ob der Batch-Import parallel oder sequentiell startet und wie die Entkopplung erfolgt, dokumentiert **T. Yilmaz** bis KW 22 verbindlich in [[architektur-entscheidung-01]].
5. **Synthetische Testdaten:** Alle Test- und Abnahmedaten werden laut [[datenschutz-leitlinie]] vollständig synthetisch ohne IBAN- oder Kundendaten erzeugt (**S. Kramer**).
6. **Budget-Leitplanke:** Das Maximalbudget von **1,8 Mio. EUR** aus [[rfp-kernbank-2026]] ist inklusive Risiko-Reserve bindend; das laufende Controlling folgt [[budget-kennzahlen-2026]].

## 2. Offene Aktionspunkte aus dem Kick-off
- **AP-K1:** Lasttest-Konzept für Risiko **R-01** (`22:00 Uhr` vor `01:00 Uhr`) durch **K. Lindner** bis 30.06.2026 ([[risikoregister-q3]]).
- **AP-K2:** Generierungsskript für synthetische Testdaten (Risiko **R-03**) bis **Tag -21** durch **S. Kramer** ([[migrationsplan-phase1]]).
- **AP-K3:** Endkunden-Apps bleiben wie im RFP festgehalten vollständig außerhalb Phase 1.

Verknüpft mit: [[rfp-kernbank-2026]], [[sla-betriebsmodell]], [[migrationsplan-phase1]], [[lieferanten-mail-notiz]], [[budget-kennzahlen-2026]].
