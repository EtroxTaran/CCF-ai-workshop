---
title: Runbook · Datenbank-Failover & WAL-Recovery (RZ-Nord → RZ-Süd)
slug: runbook-datenbank-failover-wal-recovery
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 20.08.2026
owner: K. Lindner
tags: [runbook, datenbank, failover, wal, recovery, rpo, rto]
summary: Technisches Detail-Runbook für die Standby-Promotion in RZ-Süd via WAL-Recovery, Split-Brain-Fencing und Konsistenzprüfung von ledger_entries und outbox_events.
---

# Runbook · Datenbank-Failover & WAL-Recovery (RZ-Nord → RZ-Süd)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-DB-WAL-10` | 1.2 | 20.08.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Dieses technische Runbook konkretisiert Phase 2 (Datenbank-Promotion) des übergeordneten [[runbook-dr-failover]] auf Basis der Replikationsarchitektur [[adr-009-multi-region-replikation]]. Ziel ist die sichere Datenbank-Wiederherstellung in **RZ-Süd** innerhalb von **4 Stunden RTO** und maximal **15 Minuten RPO** gemäß [[sla-betriebsmodell]].

## 1. Vorbedingungen & Freigabe
- Vorliegen einer gemeinsamen Failover-Freigabe durch **K. Lindner** und **M. Berger** nach der **30-Minuten-Eskalation** ([[team-rollen-raci]]).
- Bestätigung des Netzwerk-Fencings gegen RZ-Nord, sodass kein gleichzeitiger Schreibzugriff (Split-Brain) auf `ledger_entries` oder `outbox_events` möglich ist.

## 2. Schritt-für-Schritt-Recovery in RZ-Süd

| ID | Schritt | Aktion / Kommando | Prüfziel & Schwellenwert | Zeitbudget |
|---|---|---|---|---|
| **WR-01** | **Fencing bestätigen** | `dr_fence_ctl --verify-primary-isolated` | Witness-Lock für RZ-Nord auf `REVOKED` | 5 Min. |
| **WR-02** | **WAL-Lag prüfen** | `db_replica_status --target rz-sued` | Letzter angewandter WAL-Zeitstempel <= **15 Minuten** alt (RPO) | 5 Min. |
| **WR-03** | **WAL-Replay abschließen** | `pg_wal_drain --wait-clean` | Alle übertragenen WAL-Segmente sauber in Partitionen eingespielt | 10 Min. |
| **WR-04** | **Standby promoten** | `db_cluster_ctl --promote rz-sued --read-write` | Cluster-Rolle wechselt von `STANDBY` auf `PRIMARY` | 5 Min. |
| **WR-05** | **Hash- & Nullsummen-Check** | `ledger_verify --check-chain --last-days 2` | SHA-256-Kette ([[adr-02-event-sourcing-ledger]]) und `0,00 EUR` Saldo intakt | 10 Min. |
| **WR-06** | **Outbox-Trockenlauf** | `replay_outbox --dry-run --verify-checksums` | Offene Events & Duplikatschutz prüfen vor Broker-Freigabe | 5 Min. |

## 3. Verhalten bei unvollständigem WAL-Stand
- Liegt der letzte in RZ-Süd replizierte WAL-Stand innerhalb der **15 Minuten RPO**, wird exakt auf diesen konsistenten Transaktionspunkt promoviert.
- Fehlen zwischen Commit in RZ-Nord und Ausfallzeitpunkt einzelne Event-Zustellungen, stellt Schritt WR-06 mittels `replay_outbox --dry-run` und anschließend `--execute` ([[runbook-outbox-stau]]) die lückenlose Weitergabe ohne Duplikate sicher ([[adr-008-idempotenz-duplikatpruefung]]).
- **Krypto-Schlüssel-Verfügbarkeit:** Vor dem Hochfahren der Applikations-Worker prüft das Team die Erreichbarkeit des gespiegelten HSM-Clusters in RZ-Süd ([[adr-010-geheimnisverwaltung-hsm-kms]]).

## 4. Verifikation, Partitionen & Nachbereitung
- Das Verfahren erreichte im [[notfalltest-protokoll-q2]] eine DB-Promotionszeit von **34 Minuten** (unter dem Planwert von 40 Minuten) bei einem gemessenen Replikationsabstand von **9 Minuten** — deutlich unterhalb von **4 Stunden RTO** und **15 Minuten RPO**.
- Nach erfolgreicher Promotion prüft das Team mittels `partition_ctl --verify-next-month` die aktive Monatspartition gemäß [[adr-04-datenbank-partitionierung]].
- Jeder produktive oder geübte Recovery-Schritt wird mit Operator-ID und Checksummen für **12 Monate** im WORM-Speicher ([[audit-trail-revisionssicherheit]]) abgelegt.

## 5. Rollback- & Fehler-Szenarien während WAL-Recovery

| ID | Abweichung während Recovery | Sofortmaßnahme | Eskalation |
|---|---|---|---|
| **WF-01** | **Witness-Lock für RZ-Nord noch aktiv** | Kein `promote` ausführen; manuelle Netzwerk-Isolation prüfen | **K. Lindner** ([[runbook-dr-failover]]) |
| **WF-02** | **HSM-Cluster in RZ-Süd nicht erreichbar** | Dual-Domain-Status prüfen ([[adr-010-geheimnisverwaltung-hsm-kms]]) | **S. Kramer** + Security-Ops |
| **WF-03** | **Fehlgeschlagener `ledger_verify`-Check** | Datenbank im Read-Only-Modus belassen, Krisenstab aktivieren | [[krisenkommunikationsplan-kunden-aufsicht]] |

Verknüpft mit: [[runbook-dr-failover]], [[adr-009-multi-region-replikation]], [[sla-betriebsmodell]], [[notfalltest-protokoll-q2]], [[adr-010-geheimnisverwaltung-hsm-kms]], [[runbook-outbox-stau]].
