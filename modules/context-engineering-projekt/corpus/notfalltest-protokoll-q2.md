---
title: Notfalltest-Protokoll Q2 2026 (DR-Übung RZ-Nord → RZ-Süd)
slug: notfalltest-protokoll-q2
category: dokument
group: Architektur & Governance
status: Abgenommen
updated: 15.07.2026
owner: K. Lindner
tags: [notfalltest, dr-uebung, rto, rpo, dora, protokoll]
related: [runbook-dr-failover, sla-betriebsmodell, dora-ikt-risikorahmen, abnahmekriterien-phase1, runbook-datenbank-failover-wal-recovery, adr-009-multi-region-replikation]
summary: Ergebnisprotokoll der Katastrophenfall-Übung vom 12.07.2026: Failover nach RZ-Süd in 148 Minuten Umschaltdauer und 9 Minuten Replikationsabstand bestanden.
---

# Notfalltest-Protokoll Q2 2026 (DR-Übung RZ-Nord → RZ-Süd)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `DR-TEST-Q2` | 1.0 | 15.07.2026 | Abgenommen | K. Lindner ([[team-rollen-raci]]) |

Am **Sonntag, 12.07.2026** (im regulären Wartungsfenster **02:00 bis 05:00 Uhr** laut [[sla-betriebsmodell]]) wurde die geplante Katastrophenfall-Übung nach [[runbook-dr-failover]] und [[runbook-datenbank-failover-wal-recovery]] mit synthetischen Testdaten ([[testdaten-generator-konzept]]) durchgeführt.

## 1. Gemessene Übungsergebnisse
- **Gemessene Umschaltdauer:** **148 Minuten** vom Auslösen bis zur vollständigen Verkehrsfreigabe in RZ-Süd. Das verbindliche Ziel von **4 Stunden RTO** ([[sla-betriebsmodell]]) wurde mit großem Spielraum eingehalten.
- **Gemessener Replikationsabstand:** **9 Minuten** zwischen letztem gesicherten Stand in RZ-Nord und Promotion in RZ-Süd. Das verbindliche Ziel von **15 Minuten RPO** ([[sla-betriebsmodell]]) wurde klar unterschritten.
- **Outbox-Konsistenz:** 0 doppelte oder verlorene Buchungsevents nach Dry-Run-Prüfung (`replay_outbox --dry-run` gemäß [[adr-008-idempotenz-duplikatpruefung]]).
- **mTLS-Verbindungen & HSM in RZ-Süd:** **100 %** fehlerfreie Handshakes nach Umschaltung ([[adr-03-api-gateway-mtls]]) und sofortige Verfügbarkeit aller Schlüssel über den gespiegelten HSM-Verbund ([[adr-010-geheimnisverwaltung-hsm-kms]]).

## 2. Zeitlicher Ablauf der DR-Übung (Einzelphasen)

| ID | Übungsphase | Gemessene Dauer | Geplantes Limit | Ergebnis |
|---|---|---|---|---|
| **NT-01** | **Phase 1 · Isolation & Fencing RZ-Nord** | 14 Minuten | 20 Minuten | Witness-Lock sauber entzogen ([[adr-009-multi-region-replikation]]) |
| **NT-02** | **Phase 2 · DB-Promotion & WAL-Recovery** | 34 Minuten | 40 Minuten | SHA-256-Kette & `0,00 EUR` Nullsumme bestätigt |
| **NT-03** | **Phase 3 · Applikation, Gateway & HSM** | 46 Minuten | 60 Minuten | 12 Worker & KMS-Leases aktiv |
| **NT-04** | **Phase 4 · Outbox-Dry-Run & Smoke-Tests** | 32 Minuten | 40 Minuten | Synthetischer SEPA-Testlauf ohne Fehler |
| **NT-05** | **Phase 5 · Verkehrsfreigabe & Melde-Check** | 22 Minuten | 30 Minuten | Übergabe an [[service-desk-uebergabe]] erfolgreich |

## 3. Beobachtungen, Nachbesserung & Regulatorische Verwertung
- Ein kleiner Nachbesserungsbedarf beim automatischen Umschalten des Meldewesen-SFTP-Ziels ([[bafin-meldewesen-schnittstelle]]) wurde noch am 14.07.2026 behoben und erfolgreich nachgetestet.
- Dieses Protokoll dient als verbindlicher Resilienz-Nachweis nach DORA Art. 24–25 ([[dora-ikt-risikorahmen]]), MaRisk AT 7.2 ([[bafin-pruefungsleitfaden-marisk]]) sowie für Abnahmekriterium **K-02** ([[abnahmekriterien-phase1]]).
- Die gesamte Übung wurde ohne Produktivdaten durchgeführt und im **12-Monats-Audit-Protokoll** ([[audit-trail-revisionssicherheit]]) abgelegt.

## 4. Checkliste für halbjährliche Folge-Übungen (DORA Art. 24)

| ID | Prüfschritt in Folge-Übungen | Zielwert / Anforderung | Verantwortlich |
|---|---|---|---|
| **NF-01** | **Vorab-Ankündigung Wartungsfenster** | Mindestens 5 Werktage vor **Sonntag 02:00–05:00 Uhr** ([[sla-betriebsmodell]]) | **K. Lindner** |
| **NF-02** | **Split-Brain-Fencing-Nachweis** | Witness-Lock für RZ-Nord vor Promotion auf `REVOKED` | **T. Yilmaz** |
| **NF-03** | **Failback-Test zurück auf RZ-Nord** | Kontrollierter Rückschwenk ohne Datenverlust im Wartungsfenster | **K. Lindner** |
| **NF-04** | **DORA-Berichtsvorlage prüfen** | Abgleich der Meldewege aus [[krisenkommunikationsplan-kunden-aufsicht]] | **S. Kramer** |

Verknüpft mit: [[runbook-dr-failover]], [[sla-betriebsmodell]], [[dora-ikt-risikorahmen]], [[abnahmekriterien-phase1]], [[bafin-meldewesen-schnittstelle]], [[runbook-datenbank-failover-wal-recovery]], [[adr-009-multi-region-replikation]].
