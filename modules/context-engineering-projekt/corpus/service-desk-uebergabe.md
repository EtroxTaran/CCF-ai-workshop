---
title: Runbook · Service-Desk-Übergabe & 1st-Level-Triage
slug: service-desk-uebergabe
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 23.09.2026
owner: K. Lindner
tags: [runbook, service-desk, support, triage, eskalation]
related: [sla-betriebsmodell, team-rollen-raci, monitoring-alerting-schwellen, schulungsplan-fachbereich, cutover-drehbuch-wochenende, lieferanten-eskalationsmatrix-tier1, hypercare-schichtplan-oktober-2026, schulungsplan-filial-ops-teams]
summary: Übergabe-Leitfaden für den Service-Desk mit Ticket-Klassifizierung, direkter 30-Minuten-Eskalationsregel an K. Lindner und Hypercare-Plan.
---

# Runbook · Service-Desk-Übergabe & 1st-Level-Triage

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-SD-08` | 1.1 | 23.09.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Regelt die Störungsannahme, Erstklassifizierung und Übergabe zwischen dem Service-Desk und dem 2nd-Level-Betriebsteam ab dem Go-Live am **15.10.2026** ([[cutover-drehbuch-wochenende]], [[hypercare-schichtplan-oktober-2026]]).

## 1. Triage-Matrix für den Service-Desk

| ID | Störungsbild | Priorität | Sofort-Maßnahme | Ziel-Team / Eskalation |
|---|---|---|---|---|
| **SDT-01** | SEPA-Batch-Abbruch oder Laufzeit > 120 Min. | **P1 (Kritisch)** | Sofort-Anruf 2nd-Level-Rufbereitschaft (`replay_outbox --dry-run` prüfen) | Nach **30 Min.** an **K. Lindner** ([[sla-betriebsmodell]]) |
| **SDT-02** | Outbox-Alarm > **5.000 offene Events** | **P2 (Hoch)** | Verweis auf [[runbook-outbox-stau]] | 2nd-Level Betrieb + **T. Yilmaz** |
| **SDT-03** | Überfällige SFTP-Empfangsquittung (Meldewesen) | **P2 (Hoch)** | Prüfung SFTP-Status ([[bafin-meldewesen-schnittstelle]]) | 2nd-Level Betrieb + **S. Kramer** |
| **SDT-04** | CoreVendor-Adapterfehler im Clearing-Ausgang | **P1/P2** | Ticket nach Tier-1–3-Leitfaden öffnen ([[lieferanten-eskalationsmatrix-tier1]]) | **K. Lindner** + CoreVendor Tier 1/2 |
| **SDT-05** | Unklarer SEPA-Rückläufer (`ORPHAN_RETURN`) / Valuta-Frage | **P3 (Normal)** | Weiterleitung an Fachbereich Zahlungsverkehr | [[runbook-sepa-ruecklaeufer-r-transaktionen]] |

## 2. Pflichtdaten & Sicherheitsregeln bei Ticket-Anlage
- **Keine Klartext-PII in Tickets:** Gemäß [[datenschutz-leitlinie]] dürfen Störungstickets und Partner-Anfragen ([[lieferanten-eskalationsmatrix-tier1]]) niemals reale IBANs oder Kundennamen enthalten — erlaubt sind ausschließlich `batch_run_id`, `vorgaenge_id`, `trace_id` ([[adr-05-observability-telemetry]]) und Fehlercodes.
- **Schutz vor Blind-Aktionen:** Der Service-Desk gibt niemals Anweisungen für einen ungestützten Batch-Neustart; jeder Eingriff beginnt mit `replay_outbox --dry-run` ([[runbook-zahlungslauf]]).
- **Krisen-Eskalation:** Droht eine Verletzung der **4 Stunden RTO** oder ein DORA-Vorfall, übergibt der Service-Desk umgehend an die Kette im [[krisenkommunikationsplan-kunden-aufsicht]].

## 3. Betriebsübergabe, Schulung & Berechtigungen
- Alle Mitarbeitenden des Service-Desk haben Modul **M-03** aus [[schulungsplan-fachbereich]] sowie den Praxis-Drill Track C in [[schulungsplan-filial-ops-teams]] erfolgreich abgeschlossen.
- Berechtigungen im Ticket- und Monitoring-System entsprechen der Lese-Rolle `kb-ops-viewer` ([[iam-rollenkonzept-kernbank]]), deren Oberflächen im [[barrierefreiheit-bfsg-pruefbericht]] abgenommen wurden.
- Alle P1/P2-Tickets fließen nach Abschluss verpflichtend in das [[runbook-incident-postmortem-prozess]] und das **12-Monats-Audit-Protokoll** ([[audit-trail-revisionssicherheit]]) ein.

## 4. Rufbereitschafts- & Schicht-Schnittstelle

| ID | Tageszeit / Fenster | Primärer Ansprechpartner (2nd-Level) | Verbindliches Referenz-Runbook |
|---|---|---|---|
| **SD-01** | **21:30–01:30 Uhr (SEPA-Batch)** | **K. Lindner** (Incident-Lead) & **T. Yilmaz** | [[runbook-zahlungslauf]], [[hypercare-schichtplan-oktober-2026]] |
| **SD-02** | **01:30–03:00 Uhr (EOD & Meldewesen)** | Bereitschaft Betrieb + **S. Kramer** (Abruf) | [[runbook-tagesabschluss]], [[bafin-meldewesen-schnittstelle]] |
| **SD-03** | **Sonntags 02:00–05:00 Uhr (Wartung)** | Change-Durchführende (`kb-ops-operator`) | [[runbook-zertifikatswechsel]], [[sla-betriebsmodell]] |

Verknüpft mit: [[sla-betriebsmodell]], [[team-rollen-raci]], [[monitoring-alerting-schwellen]], [[schulungsplan-fachbereich]], [[iam-rollenkonzept-kernbank]], [[lieferanten-eskalationsmatrix-tier1]], [[hypercare-schichtplan-oktober-2026]].
