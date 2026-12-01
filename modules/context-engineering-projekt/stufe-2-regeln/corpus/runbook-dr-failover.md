---
title: Runbook · Rechenzentrums-Failover (RZ-Nord → RZ-Süd)
slug: runbook-dr-failover
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 19.08.2026
owner: K. Lindner
tags: [runbook, disaster-recovery, failover, rto, rpo]
related: [sla-betriebsmodell, notfalltest-protokoll-q2, systemlandschaft-ueberblick, dora-ikt-risikorahmen, runbook-datenbank-failover-wal-recovery, adr-009-multi-region-replikation, krisenkommunikationsplan-kunden-aufsicht]
summary: Schritt-für-Schritt-Anleitung für die Notfall-Umschaltung von RZ-Nord auf RZ-Süd innerhalb von 4 Stunden RTO und maximal 15 Minuten RPO.
---

# Runbook · Rechenzentrums-Failover (RZ-Nord → RZ-Süd)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-DR-03` | 2.1 | 19.08.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Verbindlicher Notfall-Ablauf bei Totalausfall des Primärrechenzentrums (**RZ-Nord**) zur Einhaltung der garantierten Wiederanlaufziele (**4 Stunden RTO**, **15 Minuten RPO**) aus [[sla-betriebsmodell]] und auf Basis von [[adr-009-multi-region-replikation]].

## 1. Auslösekriterien & Freigabe
- Ein RZ-Failover wird ausschließlich ausgelöst, wenn **RZ-Nord** voraussichtlich länger als **90 Minuten** nicht erreichbar ist oder ein kritischer Infrastruktur-Alarm vorliegt.
- **Entscheidungsbefugnis:** Gemeinsame Freigabe durch **K. Lindner** (Incident-Lead) und **M. Berger** (Projektleitung / Krisenstab) gemäß [[team-rollen-raci]] und [[krisenkommunikationsplan-kunden-aufsicht]].

## 2. Umschalt-Phasen (Geplante Ablaufzeit: unter 3 Stunden)

| ID | Umschalt-Phase | Konkrete Maßnahmen & Detail-Runbook | Zielbudget |
|---|---|---|---|
| **DR-01** | **Isolation (Fencing)** | Kappen der Replikations- und Clearing-Verbindungen zu RZ-Nord, Entzug Witness-Lock | 20 Min. |
| **DR-02** | **Datenbank-Promotion in RZ-Süd** | Hochstufen der Warm-Standby-DB via WAL-Recovery gemäß [[runbook-datenbank-failover-wal-recovery]] (**15 Min. RPO**) | 40 Min. |
| **DR-03** | **Applikations-, HSM- & Gateway-Start** | Aktivierung Buchungskern, 12 Worker, mTLS-Gateway ([[adr-03-api-gateway-mtls]]) & HSM-Verbund ([[adr-010-geheimnisverwaltung-hsm-kms]]) | 60 Min. |
| **DR-04** | **Outbox-Prüfung & Smoke-Tests** | Ausführen von `replay_outbox --dry-run` ([[runbook-zahlungslauf]]), Prüfsummen-Check & synthetischer Ping | 40 Min. |
| **DR-05** | **Verkehrsfreigabe & Melde-Routing** | Interne DNS-Umschaltung, SFTP-Ziel-Switch ([[bafin-meldewesen-schnittstelle]]) & Meldung an [[service-desk-uebergabe]] | 30 Min. |

## 3. Schutz vor Split-Brain & Datenverlust
- **Kein Doppel-Schreiben:** Vor jeder Promotion in RZ-Süd muss der Witness-Lock gegen RZ-Nord zwingend auf `REVOKED` stehen (`dr_fence_ctl --verify-primary-isolated`, [[runbook-datenbank-failover-wal-recovery]]).
- **Idempotentes Aufholen:** Offene Outbox-Events zwischen letztem Commit und Broker-Bestätigung werden erst nach `replay_outbox --dry-run` per `--execute` ([[runbook-outbox-stau]]) ohne Duplikate nachgezogen ([[adr-008-idempotenz-duplikatpruefung]]).
- **Lieferanten-Unterstützung:** Bei Problemen im SEPA-Clearing-Adapter in RZ-Süd greift sofort Tier 1/Tier 2 nach [[lieferanten-eskalationsmatrix-tier1]].

## 4. Nachweis, Krisenmeldung & Übungen
- Die Wirksamkeit dieses Runbooks wurde im [[notfalltest-protokoll-q2]] am 12.07.2026 mit **148 Minuten Umschaltdauer** und **9 Minuten Abstand** erfolgreich nachgewiesen und erfüllt die DORA-Anforderungen aus [[dora-ikt-risikorahmen]] sowie [[abnahmekriterien-phase1]] (**K-02**).
- Jeder produktive DR-Failover löst verpflichtend Stufe B/C im [[krisenkommunikationsplan-kunden-aufsicht]] sowie ein anschließendes [[runbook-incident-postmortem-prozess]] aus; alle Befehle werden **12 Monate** im WORM-Log ([[audit-trail-revisionssicherheit]]) gesichert.

## 5. Rückschwenk-Vorbedingungen (Failback RZ-Süd → RZ-Nord)

| ID | Failback-Bedingung | Prüfung / Maßnahme | Verantwortlich |
|---|---|---|---|
| **FB-01** | **Ursachenbehebung in RZ-Nord** | Infrastruktur & HSM-Cluster vollständig stabilisiert | **K. Lindner** & **S. Kramer** |
| **FB-02** | **WAL-Resynchronisation** | RZ-Nord als Standby sauber auf aktuellen Stand von RZ-Süd repliziert | [[adr-009-multi-region-replikation]] |
| **FB-03** | **Wartungsfenster-Freigabe** | Durchführung ausschließlich **Sonntags 02:00–05:00 Uhr** nach Vorankündigung | [[sla-betriebsmodell]] |

Verknüpft mit: [[sla-betriebsmodell]], [[notfalltest-protokoll-q2]], [[systemlandschaft-ueberblick]], [[runbook-zahlungslauf]], [[dora-ikt-risikorahmen]], [[runbook-datenbank-failover-wal-recovery]], [[adr-009-multi-region-replikation]].
