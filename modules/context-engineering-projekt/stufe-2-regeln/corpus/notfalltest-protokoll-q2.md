---
title: Notfalltest-Protokoll Q2 2026 (DR-Übung RZ-Nord → RZ-Süd)
slug: notfalltest-protokoll-q2
category: dokument
group: Architektur & Governance
status: Abgenommen
updated: 15.07.2026
owner: K. Lindner
tags: [notfalltest, dr-uebung, rto, rpo, dora, protokoll]
related: [runbook-dr-failover, sla-betriebsmodell, dora-ikt-risikorahmen, abnahmekriterien-phase1]
summary: Ergebnisprotokoll der Katastrophenfall-Übung vom 12.07.2026: Failover nach RZ-Süd in 148 Minuten Umschaltdauer und 9 Minuten Replikationsabstand bestanden.
---

# Notfalltest-Protokoll Q2 2026 (DR-Übung RZ-Nord → RZ-Süd)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `DR-TEST-Q2` | 1.0 | 15.07.2026 | Abgenommen | K. Lindner ([[team-rollen-raci]]) |

Am **Sonntag, 12.07.2026** (im regulären Wartungsfenster **02:00 bis 05:00 Uhr** laut [[sla-betriebsmodell]]) wurde die geplante Katastrophenfall-Übung nach [[runbook-dr-failover]] mit synthetischen Testdaten durchgeführt.

## 1. Gemessene Übungsergebnisse
- **Gemessene Umschaltdauer:** **148 Minuten** vom Auslösen bis zur vollständigen Verkehrsfreigabe in RZ-Süd. Das verbindliche Ziel von **4 Stunden RTO** ([[sla-betriebsmodell]]) wurde mit großem Spielraum eingehalten.
- **Gemessener Replikationsabstand:** **9 Minuten** zwischen letztem gesicherten Stand in RZ-Nord und Promotion in RZ-Süd. Das verbindliche Ziel von **15 Minuten RPO** ([[sla-betriebsmodell]]) wurde klar unterschritten.
- **Outbox-Konsistenz:** 0 doppelte oder verlorene Buchungsevents nach Dry-Run-Prüfung.
- **mTLS-Verbindungen in RZ-Süd:** 100 % fehlerfreie Handshakes nach Umschaltung.

## 2. Beobachtungen & Restpunkte
- Die Datenbank-Promotion in RZ-Süd dauerte 34 Minuten und blieb klar unter dem Planwert von 40 Minuten.
- Ein kleiner Nachbesserungsbedarf beim automatischen Umschalten des Meldewesen-SFTP-Ziels ([[bafin-meldewesen-schnittstelle]]) wurde noch am 14.07.2026 behoben und nachgetestet.
- Dieses Protokoll dient als verbindlicher Resilienz-Nachweis für [[dora-ikt-risikorahmen]] und [[abnahmekriterien-phase1]].

Verknüpft mit: [[runbook-dr-failover]], [[sla-betriebsmodell]], [[dora-ikt-risikorahmen]], [[abnahmekriterien-phase1]], [[bafin-meldewesen-schnittstelle]].
