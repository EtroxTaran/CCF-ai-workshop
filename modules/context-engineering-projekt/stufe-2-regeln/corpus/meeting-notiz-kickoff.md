---
title: Kick-off Meeting-Notiz (08.05.2026)
slug: meeting-notiz-kickoff
category: dokument
group: Planung & Scope
status: Abgestimmt
updated: 08.05.2026
owner: M. Berger
tags: [meeting, beschluss, scope, kickoff]
related: [rfp-kernbank-2026, sla-betriebsmodell, migrationsplan-phase1, lieferanten-mail-notiz, budget-kennzahlen-2026, vertrag-corevendor-lizenz-haftung, lenkungsausschuss-protokoll-q2]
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
3. **Verwerfung des Lieferanten-Vorentwurfs:** Das frühe Richtangebot in [[lieferanten-mail-notiz]] (Stand 14.04.2026) mit **6 Stunden RTO** und Montags-Wartung wird ausdrücklich abgelehnt. Das verbindliche [[sla-betriebsmodell]] setzt stattdessen **4 Stunden RTO**, **15 Minuten RPO** und Sonntags **02:00–05:00 Uhr** fest (vertraglich abgesichert über [[vertrag-corevendor-lizenz-haftung]]).
4. **Architektur-Klärung bis KW 22:** Ob der Batch-Import parallel oder sequentiell startet und wie die Entkopplung erfolgt, dokumentiert **T. Yilmaz** bis KW 22 verbindlich in [[architektur-entscheidung-01]].
5. **Synthetische Testdaten:** Alle Test- und Abnahmedaten werden laut [[datenschutz-leitlinie]] vollständig synthetisch ohne IBAN- oder Kundendaten erzeugt (**S. Kramer**).
6. **Budget-Leitplanke:** Das Maximalbudget von **1,8 Mio. EUR** aus [[rfp-kernbank-2026]] ist inklusive Risiko-Reserve bindend; das laufende Controlling folgt [[budget-kennzahlen-2026]].

## 2. Aktions- & Arbeitsaufträge nach dem Kick-off

| ID | Aktionspunkt | Aufgabe & Lieferobjekt | Fälligkeit / Status | Verantwortlich |
|---|---|---|---|---|
| **KO-01** | **AP-K1 · Lasttest-Konzept (R-01)** | Lasttest-Planung für **22:00-Uhr-Fenster** vor **01:00 Uhr** ([[risikoregister-q3]]) | Erledigt in [[kapazitaetsplanung-2026]] & [[performance-benchmark-lasttest-100k]] | **K. Lindner** |
| **KO-02** | **AP-K2 · Testdaten-Generator (R-03)** | Deterministischer Generator bis **Tag -21** ([[migrationsplan-phase1]]) | Abgenommen am 24.09.2026 ([[testdaten-generator-konzept]]) | **S. Kramer** |
| **KO-03** | **AP-K3 · Scope-Abgrenzung** | Endkunden-Apps und Alt-Archiv vor 2020 bleiben außerhalb Phase 1 | Bestätigt in [[lenkungsausschuss-protokoll-q2]], [[datenqualitaets-report-altbestaende]] | **M. Berger** |
| **KO-04** | **AP-K4 · Vertrag & DORA-Register** | Verbindliche SLA-Bindung CoreVendor inkl. Escrow & Tier-1-Brücke | Abgeschlossen in [[vertrag-corevendor-lizenz-haftung]], [[outsourcing-register-dora-art28]] | **M. Berger** |
| **KO-05** | **AP-K5 · Security- & KI-Leitplanken** | Mitbestimmungsregelung & Kryptografie-Standards | Abgeschlossen in [[betriebsrat-mitbestimmung-ki-einsatz]], [[verschluesselungs-standard]] | **S. Kramer** |

## 3. Kommunikations- & Eskalationsregeln seit Kick-off
- Alle Architektur-Entscheidungen werden fortlaufend als ADRs (`ADR-001` bis `ADR-010`) im Projekt-Vault gepflegt (u. a. [[adr-02-event-sourcing-ledger]], [[adr-008-idempotenz-duplikatpruefung]], [[adr-009-multi-region-replikation]], [[adr-010-geheimnisverwaltung-hsm-kms]]).
- Quartalsweise Überprüfung der Meilensteine erfolgt im Lenkungsausschuss ([[lenkungsausschuss-protokoll-q2]], [[lenkungsausschuss-protokoll-q3]]).
- Für Störfälle ab **30 Minuten** gilt durchgängig die direkte Eskalation an **K. Lindner** ([[team-rollen-raci]]).

Verknüpft mit: [[rfp-kernbank-2026]], [[sla-betriebsmodell]], [[migrationsplan-phase1]], [[lieferanten-mail-notiz]], [[budget-kennzahlen-2026]], [[vertrag-corevendor-lizenz-haftung]], [[lenkungsausschuss-protokoll-q2]].
