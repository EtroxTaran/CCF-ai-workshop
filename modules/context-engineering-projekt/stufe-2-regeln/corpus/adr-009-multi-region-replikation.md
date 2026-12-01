---
title: ADR-009 · Multi-RZ-Replikation & Split-Brain-Schutz (RZ-Nord ↔ RZ-Süd)
slug: adr-009-multi-region-replikation
category: entscheidung
group: Architektur & Governance
status: Akzeptiert
updated: 09.07.2026
owner: T. Yilmaz
tags: [adr, replikation, multi-rz, failover, rto, rpo]
summary: Akzeptierter ADR-009: Aktiv-Passiv-Replikation mit WAL-Streaming und Quorum-Fencing zwischen RZ-Nord und RZ-Süd zur Einhaltung von 15 Minuten RPO und 4 Stunden RTO.
---

# ADR-009 · Multi-RZ-Replikation & Split-Brain-Schutz (RZ-Nord ↔ RZ-Süd)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-009` | 1.2 | 09.07.2026 | Akzeptiert | T. Yilmaz ([[team-rollen-raci]]) |

## 1. Kontext & Anforderungen
Die [[systemlandschaft-ueberblick]] von **Kernbank 2026** verteilt den Betrieb auf zwei bankeigene Rechenzentren (**RZ-Nord** und **RZ-Süd**). Das verbindliche [[sla-betriebsmodell]] fordert maximal **15 Minuten RPO** und **4 Stunden RTO** bei vollständigem Ausfall des Primärstandorts. Gleichzeitig darf bei einer Netzunterbrechung zwischen den Standorten niemals ein Split-Brain-Zustand mit parallelen Schreibzugriffen auf das Hauptbuch ([[adr-02-event-sourcing-ledger]]) entstehen.

## 2. Architekturentscheidung
Wir betreiben eine **Aktiv-Passiv-Topologie** mit asynchronem WAL-Streaming (*Write-Ahead Logging*) und deterministischem STONITH-Fencing:

| ID | Komponente | Modus in RZ-Nord (Primär) | Modus in RZ-Süd (Warm-Standby) | Replikations- & RPO-Absicherung |
|---|---|---|---|---|
| **RZ-01** | **Buchungskern-DB (`ledger_entries`)** | Aktiv (Read/Write) | Warm-Standby (Read-Only Replay) | Kontinuierliches WAL-Streaming + regelmäßige Snapshot-Verifikation |
| **RZ-02** | **Transactional Outbox (`outbox_events`)** | Aktiv im selben DB-Cluster | Synchron mit WAL-Stream repliziert | Kein separater Queue-Drift bei Promotion |
| **RZ-03** | **Message-Broker** | Aktiv (3 Knoten) | Gespiegelter Passiv-Cluster | Offset-Sync alle 60 Sekunden; Prüfung via `replay_outbox --dry-run` |
| **RZ-04** | **API-Gateway (mTLS)** | Aktiv | Bereitgeschaltet (DNS-Ziel umgeschaltet im DR-Fall) | Identische Truststores aus [[adr-010-geheimnisverwaltung-hsm-kms]] |

## 3. Verworfene Alternativen
- **Aktiv-Aktiv-Datenbank (Multi-Master über beide RZ):** Verworfen wegen hoher Commit-Latenz im 22:00-Uhr-SEPA-Batch (Risiko **R-01**) und komplexer Konfliktauflösung bei Append-Only-Hashketten.
- **Kalt-Backup-Wiederherstellung vom Bandarchiv:** Verworfen, da die Wiederherstellungszeit das **4-Stunden-RTO** deutlich überschreiten würde.

## 4. Split-Brain-Schutz & Verifikation
- **Explizites Fencing:** Vor jeder Promotion von RZ-Süd gemäß [[runbook-dr-failover]] und [[runbook-datenbank-failover-wal-recovery]] werden die Netzwerk- und Clearing-Verbindungen zu RZ-Nord hart getrennt und der Primär-Lock im unabhängigen Witness-Knoten entzogen.
- **Alerting-Schutz:** Die Schwellenwert-Überwachung von `db_snapshot_age_min` folgt verbindlich [[monitoring-alerting-schwellen]] (P3-Hinweis bei Überschreitung von 10 Min., kritischer Alarm vor Erreichen der **15 Minuten RPO**).
- **Praxisnachweis:** Im [[notfalltest-protokoll-q2]] wurde das Verfahren mit **148 Minuten Umschaltdauer** (unter **4 Stunden RTO**) und **9 Minuten Replikationsabstand** (unter **15 Minuten RPO**) erfolgreich verifiziert.
- **Netzwerk-Latenz im Normalbetrieb:** Zwischen RZ-Nord und RZ-Süd liegt die synchrone Leitungslatenz im einstelligen Millisekundenbereich, sodass der WAL-Stream im Lasttest ([[performance-benchmark-lasttest-100k]]) stabil arbeitet.

## 5. Replikations-Kontrollmatrix & Rückschwenk-Regel

| ID | Betriebszustand | Erlaubte Schreibzugriffe | Erforderliche Maßnahme vor Wiederaufnahme |
|---|---|---|---|
| **RP-01** | **Normalbetrieb (RZ-Nord aktiv)** | Nur RZ-Nord Read/Write; RZ-Süd strikt Read-Only | Laufende Überwachung von WAL-Lag und Snapshot-Alter |
| **RP-02** | **Katastrophenfall (Promotion RZ-Süd)** | Erst nach Witness-Fencing gegen RZ-Nord | Schrittfolge gemäß [[runbook-datenbank-failover-wal-recovery]] |
| **RP-03** | **Wiederanlauf RZ-Nord (Failback)** | RZ-Nord wird zunächst als neuer Standby neu synchronisiert | Geplanter Rückschwenk ausschließlich im Wartungsfenster (**Sonntags 02:00–05:00 Uhr**) |

Verknüpft mit: [[systemlandschaft-ueberblick]], [[sla-betriebsmodell]], [[runbook-dr-failover]], [[runbook-datenbank-failover-wal-recovery]], [[notfalltest-protokoll-q2]], [[monitoring-alerting-schwellen]].
