---
title: Runbook · Service-Desk-Übergabe & 1st-Level-Triage
slug: service-desk-uebergabe
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 23.09.2026
owner: K. Lindner
tags: [runbook, service-desk, support, triage, eskalation]
related: [sla-betriebsmodell, team-rollen-raci, monitoring-alerting-schwellen, schulungsplan-fachbereich, cutover-drehbuch-wochenende]
summary: Übergabe-Leitfaden für den 1st-Level Service-Desk mit Ticket-Klassifizierung, direkter 30-Minuten-Eskalationsregel an K. Lindner und Hypercare-Plan.
---

# Runbook · Service-Desk-Übergabe & 1st-Level-Triage

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-SD-08` | 1.1 | 23.09.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Regelt die Störungsannahme, Erstklassifizierung und Übergabe zwischen dem 1st-Level Service-Desk und dem 2nd-Level-Betriebsteam ab dem Go-Live am **15.10.2026** ([[cutover-drehbuch-wochenende]]).

## 1. Triage-Matrix für den 1st-Level Service-Desk

| Störungsbild | Priorität | Sofort-Maßnahme | Ziel-Team / Eskalation |
|---|---|---|---|
| SEPA-Batch-Abbruch oder Laufzeit > 120 Min. | **P1 (Kritisch)** | Sofort-Anruf 2nd-Level-Rufbereitschaft | Nach **30 Min.** an **K. Lindner** ([[sla-betriebsmodell]]) |
| Outbox-Alarm > **5.000 offene Events** | **P2 (Hoch)** | Verweis auf [[runbook-outbox-stau]] | 2nd-Level Betrieb + **T. Yilmaz** |
| Überfällige SFTP-Empfangsquittung (Meldewesen) | **P2 (Hoch)** | Prüfung SFTP-Status ([[bafin-meldewesen-schnittstelle]]) | 2nd-Level Betrieb + **S. Kramer** |
| Allgemeine Fachfrage zu Storno / Valuta | **P3 (Normal)** | Ticket an Fachbereich Zahlungsverkehr | Regelbearbeitung nächster Werktag |

## 2. Betriebsübergabe & Bereitschaft
- Alle 12 Mitarbeiter des Service-Desk haben Modul M-03 aus [[schulungsplan-fachbereich]] erfolgreich abgeschlossen.
- Berechtigungen im Ticket- und Monitoring-System entsprechen der Rolle `kb-ops-viewer` ([[iam-rollenkonzept-kernbank]]).

Verknüpft mit: [[sla-betriebsmodell]], [[team-rollen-raci]], [[monitoring-alerting-schwellen]], [[schulungsplan-fachbereich]], [[iam-rollenkonzept-kernbank]].
