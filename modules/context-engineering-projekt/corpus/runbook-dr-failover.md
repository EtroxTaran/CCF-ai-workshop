---
title: Runbook · Rechenzentrums-Failover (RZ-Nord → RZ-Süd)
slug: runbook-dr-failover
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 19.08.2026
owner: K. Lindner
tags: [runbook, disaster-recovery, failover, rto, rpo]
related: [sla-betriebsmodell, notfalltest-protokoll-q2, systemlandschaft-ueberblick, dora-ikt-risikorahmen]
summary: Schritt-für-Schritt-Anleitung für die Notfall-Umschaltung von RZ-Nord auf RZ-Süd innerhalb von 4 Stunden RTO und maximal 15 Minuten RPO.
---

# Runbook · Rechenzentrums-Failover (RZ-Nord → RZ-Süd)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-DR-03` | 2.1 | 19.08.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Verbindlicher Notfall-Ablauf bei Totalausfall des Primärrechenzentrums (**RZ-Nord**) zur Einhaltung der garantierten Wiederanlaufziele (**4 Stunden RTO**, **15 Minuten RPO**) aus [[sla-betriebsmodell]].

## 1. Auslösekriterien & Freigabe
- Ein RZ-Failover wird ausschließlich ausgelöst, wenn RZ-Nord voraussichtlich länger als 90 Minuten nicht erreichbar ist oder ein kritischer Infrastruktur-Alarm vorliegt.
- **Entscheidungsbefugnis:** Gemeinsame Freigabe durch **K. Lindner** (Incident-Lead) und **M. Berger** (Projektleitung / Krisenstab) gemäß [[team-rollen-raci]].

## 2. Umschalt-Phasen (Geplante Ablaufzeit: unter 3 Stunden)
1. **Phase 1 — Isolation (Fencing):** Kappen der Replikations- und Clearing-Verbindungen zu RZ-Nord, um Split-Brain-Buchungen auszuschließen.
2. **Phase 2 — Datenbank-Promotion in RZ-Süd:** Hochstufen der Warm-Standby-Datenbank auf den letzten konsistenten Snapshot (Einhaltung **15 Minuten RPO**).
3. **Phase 3 — Applikations- & Gateway-Start:** Hochfahren von Buchungskern, API-Gateway (mTLS laut [[adr-03-api-gateway-mtls]]) und Message-Broker in RZ-Süd.
4. **Phase 4 — Outbox-Prüfung & Smoke-Tests:** Ausführen von `replay_outbox --dry-run` ([[runbook-zahlungslauf]]), Verifikation der letzten Buchungs-Prüfsumme und Funktionsprobe mit synthetischem Test-Ping.
5. **Phase 5 — Verkehrsfreigabe:** Umschalten der internen DNS- und Netzwerk-Routen sowie Meldung an den [[service-desk-uebergabe]].

## 3. Nachweis & Übungen
- Die Wirksamkeit dieses Runbooks wurde im [[notfalltest-protokoll-q2]] erfolgreich nachgewiesen und erfüllt die DORA-Anforderungen aus [[dora-ikt-risikorahmen]].

Verknüpft mit: [[sla-betriebsmodell]], [[notfalltest-protokoll-q2]], [[systemlandschaft-ueberblick]], [[runbook-zahlungslauf]], [[dora-ikt-risikorahmen]].
