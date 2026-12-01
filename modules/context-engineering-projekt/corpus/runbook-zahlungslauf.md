---
title: Runbook · Nächtlicher SEPA-Zahlungslauf (22:00 Uhr)
slug: runbook-zahlungslauf
category: runbook
group: Betrieb & SLA
status: Freigegeben für Pilot
updated: 15.08.2026
owner: K. Lindner
tags: [runbook, incident, replay, rollback, batch, sepa]
related: [sla-betriebsmodell, architektur-entscheidung-01, risikoregister-q3, team-rollen-raci, datenschutz-leitlinie, migrationsplan-phase1, runbook-outbox-stau, batch-scheduling-abhaengigkeitsgraph]
summary: Standard-Ablauf für den täglichen SEPA-Batch um 22:00 Uhr mit 21:45-Uhr-Vorprüfung, 5.000-Event-Schwelle, replay_outbox --dry-run und Eskalation ab 30 Minuten an K. Lindner.
---

# Runbook · Nächtlicher SEPA-Zahlungslauf

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-SEPA-01` | 2.4 | 15.08.2026 | Freigegeben für Pilot | K. Lindner ([[team-rollen-raci]]) |

Standard-Ablauf für den täglichen produktiven SEPA-Zahlungslauf um **22:00 Uhr** unter strikter Einhaltung von [[sla-betriebsmodell]] (**4 Stunden RTO**, **15 Minuten RPO**) und des Job-Graphen [[batch-scheduling-abhaengigkeitsgraph]].

## 1. Vorprüfung (21:45 Uhr — 15 Minuten vor Batch-Start)
1. **Outbox-Tiefe prüfen:** Offene Ereignisse in der Transactional Outbox müssen unter **5.000 offenen Events** liegen (Alarm-Grenze **R-02** laut [[risikoregister-q3]] und [[architektur-entscheidung-01]]).
2. **Datenbank-Snapshot bestätigen:** Prüfen, ob der automatische Sicherungspunkt maximal **15 Minuten** alt ist (**15 Minuten RPO** aus [[sla-betriebsmodell]] und [[adr-009-multi-region-replikation]]).
3. **Broker- & Gegenstellen-Status:** Erreichbarkeit des Message-Brokers (mTLS laut [[adr-03-api-gateway-mtls]]) und der SEPA-Clearing-Anbindung verifizieren; bei aktiver Dual-Write-Phase vor dem **15.10.2026** zusätzlich Abgleichs-Job laut [[migrationsplan-phase1]] aktivieren.

## 2. Regulärer Ablauf (22:00 Uhr bis 01:00 Uhr)
- **22:00 Uhr:** Automatischer Start des SEPA-Batches (`sepa_batch_runner --window=2200` mit 12 Workern gemäß [[change-request-01-batch-puffer]] für SCT, SDD und R-Transaktionen laut [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]], [[runbook-sepa-ruecklaeufer-r-transaktionen]]).
- **22:45 Uhr:** Zwischenkontrolle der Outbox-Zustellrate und der Idempotenz-Quittungen ([[adr-008-idempotenz-duplikatpruefung]]).
- **Bis 01:00 Uhr:** Regulärer Abschluss des Clearing-Fensters gemäß [[risikoregister-q3]] (**R-01**) mit anschließendem [[runbook-tagesabschluss]]. Alle Vorgänge protokollieren gemäß [[datenschutz-leitlinie]] ausschließlich interne Vorgangs-IDs und Betrags-Hashwerte.

## 3. Störfall, Replay & Eskalation
- **Erster Pflichtschritt bei Batch-Abbruch:** Schlägt der Batch fehl oder stockt die Event-Zustellung, zunächst **`replay_outbox --dry-run`** ausführen — **kein blinder Neustart ohne vorherige Log-Prüfung!**
- **Auswertung Dry-Run:** Prüft doppelt anstehende Idempotenzschlüssel und blockierte Dead-Letter-Einträge ([[runbook-outbox-stau]]). Erst nach sauberem Dry-Run-Protokoll darf ein gezielter Replay-Lauf (`--execute`) im Vier-Augen-Prinzip ([[iam-rollenkonzept-kernbank]]) gestartet werden.
- **Eskalation nach 30 Minuten:** Dauert die Störung länger als **30 Minuten**, sofort den **Incident-Lead (K. Lindner)** und die Betriebsleitung laut [[team-rollen-raci]] eskalieren, um das verbindliche **4-Stunden-RTO** einzuhalten. Bei Adapter-Fehlern greift parallel die [[lieferanten-eskalationsmatrix-tier1]].
- **Cutover-Sonderregel:** Im Go-Live-Fenster am **15. Oktober 2026** steht bei unbehebbarem Fehler bis **04:00 Uhr** morgens das vollständige Rollback-Fenster bereit ([[migrationsplan-phase1]], [[rollback-checkliste-phase1]]).

## 4. Checkliste für Operator-Entscheidungen im Störfall

| ID | Symptom | Erster Pflichtbefehl | Eskalation / Folge-Runbook |
|---|---|---|---|
| **ZL-01** | **Batch-Prozess abgebrochen** | `replay_outbox --dry-run --verify-checksums` | Nach **30 Min.** an **K. Lindner** |
| **ZL-02** | **Outbox > 5.000 Events** | `outbox_inspect --head 10` | [[runbook-outbox-stau]] + **T. Yilmaz** |
| **ZL-03** | **Laufzeit > 120 Minuten** | Prüfung Worker- & DB-Locks | [[krisenkommunikationsplan-kunden-aufsicht]] bei Verzug > 01:00 Uhr |
| **ZL-04** | **Ausfall RZ-Nord** | Witness-Prüfung (Fencing) | [[runbook-dr-failover]] & [[runbook-datenbank-failover-wal-recovery]] |

## 5. Protokollierung & Nachbereitung
- Jede manuelle Aktion, der Dry-Run-Output, Operator-ID, Zeitstempel und Checksummen werden revisionssicher für **12 Monate** gespeichert ([[datenschutz-leitlinie]], [[audit-trail-revisionssicherheit]]).
- Bei Überschreitung der **5.000-Event-Schwelle** ist zusätzlich **Lead-Architektur (T. Yilmaz)** am nächsten Werktag zur Ursachenanalyse ([[runbook-incident-postmortem-prozess]]) hinzuzuziehen.

Verknüpft mit: [[sla-betriebsmodell]], [[architektur-entscheidung-01]], [[risikoregister-q3]], [[team-rollen-raci]], [[datenschutz-leitlinie]], [[migrationsplan-phase1]], [[runbook-outbox-stau]], [[batch-scheduling-abhaengigkeitsgraph]].
