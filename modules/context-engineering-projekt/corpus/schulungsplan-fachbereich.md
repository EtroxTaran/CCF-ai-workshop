---
title: Schulungs- & Enablement-Plan (Fachbereich & IT-Betrieb)
slug: schulungsplan-fachbereich
category: dokument
group: Planung & Scope
status: Abgeschlossen
updated: 22.09.2026
owner: M. Berger
tags: [schulung, enablement, fachbereich, betrieb, change]
related: [service-desk-uebergabe, abnahmekriterien-phase1, runbook-zahlungslauf, sprint-review-15-dual-write, datenschutz-leitlinie, schulungsplan-filial-ops-teams, hypercare-schichtplan-oktober-2026, barrierefreiheit-bfsg-pruefbericht]
summary: Strukturiertes Trainingsprogramm für Zahlungsverkehrs-Sachbearbeitung, IT-Betrieb und Service-Desk vor dem Go-Live am 15.10.2026.
---

# Schulungs- & Enablement-Plan (Fachbereich & IT-Betrieb)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `TRN-KB26-01` | 1.1 | 22.09.2026 | Abgeschlossen | M. Berger ([[team-rollen-raci]]) |

Damit der Übergang am **15.10.2026** reibungslos gelingt, wurden alle operativen Teams anhand synthetischer Schulungsumgebungen ([[testdaten-generator-konzept]]) geschult. Ergänzende Praxis-Drills für dezentrale Filial-Multiplikatoren dokumentiert [[schulungsplan-filial-ops-teams]].

## 1. Schulungsmodule & Zielgruppen

| ID | Modul | Zielgruppe | Inhalte & Referenz-Dokumente | Abschlussquote |
|---|---|---|---|---|
| **M-01** | **Zahlungsverkehr & Storno** | Fachbereich Zahlungsverkehr (18 Personen) | SEPA-SCT/SDD-Abläufe ([[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]]), R-Transaktionen ([[runbook-sepa-ruecklaeufer-r-transaktionen]]), Append-Only-Stornos ([[adr-02-event-sourcing-ledger]]) | 100 % (18/18) |
| **M-02** | **Nachtbetrieb & Replay** | IT-Betrieb & Rufbereitschaft (8 Personen) | [[runbook-zahlungslauf]], [[runbook-outbox-stau]] (`replay_outbox --dry-run`), [[runbook-tagesabschluss]] | 100 % (8/8) |
| **M-03** | **Störungsannahme & Triage** | 1st-Level Service-Desk (12 Personen) | Eskalationskette an **K. Lindner** ab **30 Minuten**, [[service-desk-uebergabe]], [[krisenkommunikationsplan-kunden-aufsicht]] | 100 % (12/12) |
| **M-04** | **Datenschutz & KI-Hygiene** | Alle Projekt- & Betriebsteams (38 Personen) | Verbot von Echtdaten in Tests/Prompts gemäß [[datenschutz-leitlinie]] & [[betriebsrat-mitbestimmung-ki-einsatz]] | 100 % (38/38) |

## 2. Praxis-Standards & Barrierefreiheit
- **Keine Echtdaten im Training:** Alle Übungsfälle nutzen ausschließlich Test-IBANs im reservierten Bereich `DE00 9999 9999 ...` ([[testdaten-generator-konzept]]).
- **Barrierefreie Oberflächen:** Die geschulten Sachbearbeitungs-Masken und Monitoring-Ansichten wurden im [[barrierefreiheit-bfsg-pruefbericht]] nach WCAG 2.1 AA abgenommen.
- **Budget-Effizienz:** Durch gebündelte Online-Sessions und wiederverwendbare Runbook-Karten entstand in Arbeitspaket `AP-04` eine Einsparung von `-5.000 EUR` ([[budget-kennzahlen-2026]]).

## 3. Nachbetreuung (Hypercare) & Abnahme
- In den ersten zwei Wochen nach Go-Live (**15.10.–29.10.2026**) finden tägliche 15-minütige Sprechstunden zwischen Fachbereich, Betrieb und Architektur im Rahmen des [[hypercare-schichtplan-oktober-2026]] statt (`HC-03` Daily Standup um 08:30 Uhr).
- Mit Abschluss aller vier Module sowie der ergänzenden Multiplikatoren-Tracks ([[schulungsplan-filial-ops-teams]]) ist Abnahmekriterium **K-07** ([[abnahmekriterien-phase1]]) vollständig erfüllt.

## 4. Wissens- & Kompetenznachweise nach Rolle

| ID | Zielgruppe | Pflicht-Kompetenz im Regelbetrieb | Verknüpftes Handbuch |
|---|---|---|---|
| **SK-01** | **Fachbereich Zahlungsverkehr** | Buchungslogik `reversal_of_entry_id`, TARGET2-Valuta & Rückläufer | [[kernbank-hauptbuch-buchungslogik]], [[fachkonzept-zinsermittlung-valutierung]] |
| **SK-02** | **IT-Betrieb & Rufbereitschaft** | Pflichtlauf `replay_outbox --dry-run`, 30-Min.-Eskalation & Rollback | [[runbook-zahlungslauf]], [[rollback-checkliste-phase1]] |
| **SK-03** | **Service-Desk** | P1–P3-Triage, Verbot von Klartext-PII in Tickets | [[service-desk-uebergabe]], [[datenschutz-leitlinie]] |
| **SK-04** | **Gesamtteam (KI & Compliance)** | Data-Room-Scrubbing & Abwehr von Prompt-Injection | [[betriebsrat-mitbestimmung-ki-einsatz]], [[lieferanten-mail-notiz]] |

Verknüpft mit: [[service-desk-uebergabe]], [[abnahmekriterien-phase1]], [[runbook-zahlungslauf]], [[sprint-review-15-dual-write]], [[datenschutz-leitlinie]], [[schulungsplan-filial-ops-teams]], [[hypercare-schichtplan-oktober-2026]].
