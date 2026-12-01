---
title: Rollout- & Schulungsplan · Filial-Schnittstellen & Ops-Multiplikatoren
slug: schulungsplan-filial-ops-teams
category: dokument
group: Planung & Scope
status: Abgeschlossen
updated: 23.09.2026
owner: M. Berger
tags: [schulung, rollout, filialen, ops, enablement, change]
summary: Ergänzender Praxis-Schulungsplan für Multiplikatoren in Filial-Support, Zahlungsverkehrs-Backoffice und Nacht-Operations vor dem Go-Live am 15.10.2026.
---

# Rollout- & Schulungsplan · Filial-Schnittstellen & Ops-Multiplikatoren

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `TRN-OPS-02` | 1.1 | 23.09.2026 | Abgeschlossen | M. Berger ([[team-rollen-raci]]) |

Ergänzend zum zentralen [[schulungsplan-fachbereich]] (Module M-01 bis M-04) bereitet dieses Programm die dezentralen Schnittstellen-Ansprechpersonen (Filial-Backoffice-Multiplikatoren) sowie die erweiterte Rufbereitschaft der Betriebs-Teams auf den Regelbetrieb ab **15. Oktober 2026** vor. Dabei bleibt klar abgegrenzt, dass Phase 1 gemäß [[rfp-kernbank-2026]] **keine Endkunden-Apps** einführt, sondern interne Zahlungsverkehrs-Prozesse modernisiert.

## 1. Praxis-Tracks & Übungsszenarien (100 % synthetische Daten)

| ID | Praxis-Track | Teilnehmende | Praxisschwerpunkt & Unterlagen | Nachweis / Drill |
|---|---|---|---|---|
| **TR-01** | **Track A · Filial-Rückfragen & R-Transaktionen** | 14 Multiplikatoren Filial-Backoffice | Einordnung von Valuta-Verschiebungen (TARGET2), SDD-Rücklastschriften (`pacs.004`) und Klärfällen | Bearbeitung synthetischer `pacs.004`-Fälle ([[runbook-sepa-ruecklaeufer-r-transaktionen]]) |
| **TR-02** | **Track B · Nacht-Ops & Dry-Run-Drills** | 8 Ops-Techniker & Vertreter | Simulation von **> 5.000 offenen Events** (**R-02**), Pflichtlauf `replay_outbox --dry-run` vor Neustart | Live-Drill auf Staging-Cluster ([[runbook-outbox-stau]]) |
| **TR-03** | **Track C · Krisen- & Triage-Brücke** | Service-Desk-Agents & Teamleads (Modul M-03) | Anwendung der Triage-Matrix, **30-Minuten-Eskalation** an **K. Lindner**, Schutz von **4h RTO** | Trockenübung mit [[service-desk-uebergabe]] und [[krisenkommunikationsplan-kunden-aufsicht]] |
| **TR-04** | **Track D · Barrierefreiheit & Masken-Nutzung** | Alle Sachbearbeitungs-Multiplikatoren | Tastaturbedienung, Kontrast-Modi und Fehlermeldungen in den Storno-Masken | Feedback-Abnahme nach [[barrierefreiheit-bfsg-pruefbericht]] |

## 2. Lern-Materialien & Datenschutz-Check
- Sämtliche Schulungsbeispiele stammen aus dem [[testdaten-generator-konzept]] mit reservierten Test-IBANs (`DE00 9999 9999 ...`) — null Produktivdaten ([[datenschutz-leitlinie]]).
- Jeder Teilnehmende erhielt die kompakte „Nachtbetrieb- & Eskalationskarte“ mit den exakten Rufnummern der Rufbereitschaft und dem Hinweis, niemals externe KI-Chats mit unabgesicherten Daten zu füttern ([[betriebsrat-mitbestimmung-ki-einsatz]]).
- Alle Fachbereichs-Multiplikatoren bestätigten zudem den Umgang mit Cent-genauen Valutakorrekturen gemäß [[fachkonzept-zinsermittlung-valutierung]].

## 3. Übergang in Abnahme, Nachbetreuung & Qualitäts-Check
- Mit Abschluss aller vier Praxis-Tracks am 23.09.2026 ist das Abnahmekriterium **K-07** ([[abnahmekriterien-phase1]]) vollständig erfüllt.
- Die anschließende Begleitung über die ersten zwei Betriebswochen regelt der [[hypercare-schichtplan-oktober-2026]].

| ID | Abschluss-Nachweis | Abnahme-Kriterium | Zeichnung |
|---|---|---|---|
| **SN-01** | Teilnahmequote Track A–D | 100 % der eingeteilten Multiplikatoren & Ops-Bereitschaft | **M. Berger** |
| **SN-02** | Live-Drill `replay_outbox --dry-run` | Fehlerfreie Simulation ohne blinden Neustart ([[runbook-zahlungslauf]]) | **K. Lindner** |
| **SN-03** | PII- & KI-Hygiene-Bestätigung | Nachweis über Einhaltung der [[datenschutz-leitlinie]] | **S. Kramer** |

Verknüpft mit: [[schulungsplan-fachbereich]], [[abnahmekriterien-phase1]], [[service-desk-uebergabe]], [[runbook-sepa-ruecklaeufer-r-transaktionen]], [[hypercare-schichtplan-oktober-2026]], [[barrierefreiheit-bfsg-pruefbericht]].
