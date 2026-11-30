---
title: Schulungs- & Enablement-Plan (Fachbereich & IT-Betrieb)
slug: schulungsplan-fachbereich
category: dokument
group: Planung & Scope
status: Abgeschlossen
updated: 22.09.2026
owner: M. Berger
tags: [schulung, enablement, fachbereich, betrieb, change]
related: [service-desk-uebergabe, abnahmekriterien-phase1, runbook-zahlungslauf, sprint-review-15-dual-write]
summary: Strukturiertes Trainingsprogramm für Zahlungsverkehrs-Sachbearbeitung, IT-Betrieb und Service-Desk vor dem Go-Live am 15.10.2026.
---

# Schulungs- & Enablement-Plan (Fachbereich & IT-Betrieb)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `TRN-KB26-01` | 1.1 | 22.09.2026 | Abgeschlossen | M. Berger ([[team-rollen-raci]]) |

Damit der Übergang am **15.10.2026** reibungslos gelingt, wurden alle operativen Teams anhand synthetischer Schulungsumgebungen ([[testdaten-generator-konzept]]) geschult.

## 1. Schulungsmodule & Zielgruppen

| Modul | Zielgruppe | Inhalte & Referenz-Dokumente | Abschlussquote |
|---|---|---|---|
| **M-01 · Zahlungsverkehr & Storno** | Fachbereich Zahlungsverkehr (18 Personen) | SEPA-SCT/SDD-Abläufe ([[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]]), Append-Only-Stornos ([[adr-02-event-sourcing-ledger]]) | 100 % (18/18) |
| **M-02 · Nachtbetrieb & Replay** | IT-Betrieb & Rufbereitschaft (8 Personen) | [[runbook-zahlungslauf]], [[runbook-outbox-stau]] (`replay_outbox --dry-run`), [[runbook-tagesabschluss]] | 100 % (8/8) |
| **M-03 · Störungsannahme & Triage** | 1st-Level Service-Desk (12 Personen) | Eskalationskette an **K. Lindner** ab **30 Minuten**, [[service-desk-uebergabe]] | 100 % (12/12) |
| **M-04 · Datenschutz & KI-Hygiene** | Alle Projekt- & Betriebsteams (38 Personen) | Verbot von Echtdaten in Tests/Prompts gemäß [[datenschutz-leitlinie]] | 100 % (38/38) |

## 2. Nachbetreuung (Hypercare)
- In den ersten zwei Wochen nach Go-Live (15.10.–29.10.2026) finden tägliche 15-minütige Sprechstunden zwischen Fachbereich, Betrieb und Architektur statt.

Verknüpft mit: [[service-desk-uebergabe]], [[abnahmekriterien-phase1]], [[runbook-zahlungslauf]], [[sprint-review-15-dual-write]], [[datenschutz-leitlinie]].
