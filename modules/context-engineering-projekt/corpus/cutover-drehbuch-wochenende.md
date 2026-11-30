---
title: Runbook · Cutover-Drehbuch Go-Live (15./16. Oktober 2026)
slug: cutover-drehbuch-wochenende
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 02.10.2026
owner: K. Lindner
tags: [runbook, cutover, golive, drehbuch, migration]
related: [migrationsplan-phase1, rollback-checkliste-phase1, lenkungsausschuss-protokoll-q3, runbook-zahlungslauf, team-rollen-raci]
summary: Minutengenaues Cutover-Drehbuch für die Go-Live-Nacht am 15./16.10.2026 von 21:30 Uhr Rufbereitschaft bis zur finalen Rollback-Grenze um 04:00 Uhr.
---

# Runbook · Cutover-Drehbuch Go-Live (15./16. Oktober 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-CUTOVER-06` | 1.4 | 02.10.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Operatives Schritt-für-Schritt-Drehbuch für die produktive Umschaltung von **Kernbank 2026** auf Basis von [[migrationsplan-phase1]] und Beschluss [[lenkungsausschuss-protokoll-q3]].

## 1. Zeitplan der Cutover-Nacht (15.10. → 16.10.2026)

| Uhrzeit | Schritt | Verantwortlich | Prüfkriterium |
|---|---|---|---|
| **21:30 Uhr** | Öffnung Cutover-Brücke & Vollzähligkeit | M. Berger, K. Lindner, T. Yilmaz, S. Kramer | Alle 4 RACI-Rollen aktiv ([[team-rollen-raci]]) |
| **21:45 Uhr** | Vorprüfung Outbox, Snapshot & Dual-Write-Ende | K. Lindner | 0 offene Events, 14 Tage Dual-Write 100 % grün |
| **22:00 Uhr** | Start erster produktiver SEPA-Batch im Neusystem | K. Lindner | Lauf gemäß [[runbook-zahlungslauf]] |
| **23:45 Uhr** | Prüfung Durchlauf & Nullsummen-Abgleich | T. Yilmaz | 0 Buchungsdifferenzen, Outbox leer |
| **01:00 Uhr** | Start produktiver Tagesabschluss (EOD) | K. Lindner | Ablauf gemäß [[runbook-tagesabschluss]] |
| **02:30 Uhr** | Verifikation Meldewesen-Export & Audit-Log | S. Kramer | Signierter Export ([[bafin-meldewesen-schnittstelle]]) |
| **03:15 Uhr** | **Letzter Go/Rollback-Entscheidungspunkt** | K. Lindner & M. Berger | Bei Störung Start [[rollback-checkliste-phase1]] |
| **04:00 Uhr** | Ende Rollback-Fenster / Übergabe Regelbetrieb | M. Berger | Meldung an [[service-desk-uebergabe]] |

## 2. Kommunikationsregel
- Status-Updates erfolgen alle 30 Minuten im zentralen Cutover-Protokoll; jede Abweichung über **30 Minuten** löst unmittelbar die Eskalationsbewertung aus.

Verknüpft mit: [[migrationsplan-phase1]], [[rollback-checkliste-phase1]], [[lenkungsausschuss-protokoll-q3]], [[runbook-zahlungslauf]], [[runbook-tagesabschluss]].
