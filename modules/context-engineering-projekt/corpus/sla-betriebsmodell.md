---
title: SLA & Betriebsmodell Zahlungsverkehr
slug: sla-betriebsmodell
category: dokument
group: Betrieb & SLA
status: Final & Verbindlich
updated: 01.07.2026
owner: K. Lindner
tags: [sla, rto, rpo, zahlungslauf, eskalation, dora]
related: [runbook-zahlungslauf, team-rollen-raci, risikoregister-q3, glossar-fachbegriffe, lieferanten-mail-notiz, vertrag-corevendor-lizenz-haftung, adr-009-multi-region-replikation, krisenkommunikationsplan-kunden-aufsicht]
summary: Verbindliche Betriebsvereinbarung für den SEPA-Zahlungsverkehr mit 4 Stunden RTO, 15 Minuten RPO, Wartungsfenster Sonntags 02:00–05:00 Uhr und 30-Minuten-Eskalation.
---

# SLA & Betriebsmodell Zahlungsverkehr

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `SLA-KB26-01` | 3.0 | 01.07.2026 | Final & Verbindlich | K. Lindner ([[team-rollen-raci]]) |

Verbindliche Betriebsvereinbarung für den produktiven SEPA-Zahlungsverkehr von Kernbank 2026. Diese finale Fassung ersetzt alle früheren Entwurfsnotizen aus [[lieferanten-mail-notiz]] und bildet die operative Basis für [[runbook-zahlungslauf]] sowie den Vertrag [[vertrag-corevendor-lizenz-haftung]].

## 1. Wiederanlauf- & Verfügbarkeitsziele (RTO / RPO)
- **RTO (Recovery Time Objective):** **4 Stunden** maximaler Wiederanlaufzeit bei Ausfall des Zahlungs-Gateways.
- **RPO (Recovery Point Objective):** **15 Minuten** maximaler Datenverlust im Fehlerfall, abgesichert über regelmäßige Datenbank-Snapshots, WAL-Streaming ([[adr-009-multi-region-replikation]]) und die Event-Outbox ([[architektur-entscheidung-01]]).
- **Wartungsfenster:** Sonntags **02:00 bis 05:00 Uhr** nach mindestens 5 Werktagen Vorankündigung.
- **Batch-Verfügbarkeit:** Im täglichen Verarbeitungsfenster von **22:00 Uhr bis 01:00 Uhr** gilt eine Zielverfügbarkeit von **99,9 %** pro Kalendermonat ([[glossar-fachbegriffe]], [[batch-scheduling-abhaengigkeitsgraph]]).

## 2. Eskalationspfad bei Störung & DORA-Meldevorlauf
- Ab **30 Minuten** ungelöster Störung erfolgt automatisch eine Meldung an die Betriebsleitung und den **Incident-Lead (K. Lindner)** gemäß [[runbook-zahlungslauf]] und [[team-rollen-raci]].
- **Erste Diagnose (0–30 Minuten):** Operator prüft Outbox-Tiefe (Alarm-Schwelle **5.000 offene Events** laut [[risikoregister-q3]]) und führt `replay_outbox --dry-run` aus ([[runbook-outbox-stau]]).
- **Kritische Eskalation (ab 30 Minuten):** Incident-Lead übernimmt die Störungskoordination, bewertet das **4-Stunden-RTO-Budget**, bindet bei Adapter-Ursachen CoreVendor gemäß [[lieferanten-eskalationsmatrix-tier1]] ein und initiiert bei Bedarf den Vorlauf für die interne IKT-Vorfallsklassifizierung nach DORA Art. 17–19 ([[dora-ikt-risikorahmen]], [[krisenkommunikationsplan-kunden-aufsicht]]) / MaRisk AT 7.2 ([[bafin-pruefungsleitfaden-marisk]]).
- **Protokollpflicht:** Jede Störungsmaßnahme und jeder Replay-Aufruf wird nach [[datenschutz-leitlinie]] und [[audit-trail-revisionssicherheit]] für **12 Monate** revisionssicher im WORM-Speicher protokolliert.

## 3. SLA-Kennzahlen & Betriebs-Verantwortung im Überblick

| ID | Service-Level-Parameter | Verbindlicher Zielwert (v3.0) | Messung / Nachweis |
|---|---|---|---|
| **SL-01** | **RTO (Zahlungs-Gateway)** | **4 Stunden** | DR-Übung (148 Min. im [[notfalltest-protokoll-q2]]) |
| **SL-02** | **RPO (Datenverlustgrenze)** | **15 Minuten** | `db_snapshot_age_min` & WAL-Lag ([[runbook-datenbank-failover-wal-recovery]]) |
| **SL-03** | **Eskalationsfrist** | **30 Minuten** | Ticket- & Rufbereitschafts-Trigger an **K. Lindner** |
| **SL-04** | **Wartungsfenster** | **Sonntags 02:00–05:00 Uhr** | Vorankündigung >= 5 Werktage; außerhalb Nacht-Batch |
| **SL-05** | **Nacht-Batch-Fenster** | **22:00 Uhr bis 01:00 Uhr** | 99,9 % Monatsverfügbarkeit; Vorprüfung **21:45 Uhr** |

## 4. Explizite SLA-Grenzen & Abgrenzungen
- **Gültigkeitsbereich:** Gilt ausschließlich für das Phase-1-SEPA-Batch-Gateway ([[rfp-kernbank-2026]]); **Endkunden-Apps** und Echtzeit-Einzelzahlungen sind in Phase 1 nicht enthalten und unterliegen keinem SLA ([[phase2-ausblick-2027]]).
- **Abgrenzung zu früheren Entwürfen:** Die in [[lieferanten-mail-notiz]] (Stand 14.04.2026) genannte frühere Entwurfsannahme von 6 Stunden RTO sowie ein Montags-Wartungsfenster wurden im Kick-off ([[meeting-notiz-kickoff]]) ausdrücklich verworfen.
- **Wiederanlauf-Tests:** Ein vollständiger Disaster-Recovery-Test gegen das **4-Stunden-RTO** erfolgte verpflichtend vor dem Go-Live am **15. Oktober 2026** ([[migrationsplan-phase1]], [[notfalltest-protokoll-q2]]).

Verknüpft mit: [[runbook-zahlungslauf]], [[team-rollen-raci]], [[risikoregister-q3]], [[glossar-fachbegriffe]], [[lieferanten-mail-notiz]], [[vertrag-corevendor-lizenz-haftung]], [[adr-009-multi-region-replikation]].
