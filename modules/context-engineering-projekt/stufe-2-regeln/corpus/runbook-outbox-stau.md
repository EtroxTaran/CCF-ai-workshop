---
title: Runbook · Diagnose & Abbau von Outbox-Rückstaus (> 5.000 Events)
slug: runbook-outbox-stau
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 21.08.2026
owner: K. Lindner
tags: [runbook, outbox, kafka, replay, stau]
related: [architektur-entscheidung-01, runbook-zahlungslauf, risikoregister-q3, monitoring-alerting-schwellen, adr-008-idempotenz-duplikatpruefung, event-schema-registry-outbox, incident-postmortem-probe-q2]
summary: Detail-Runbook für Alarm R-02 ab 5.000 offenen Outbox-Events mit Ursachenanalyse, verpflichtendem Dry-Run-Replay und sicherem Wiederanlauf.
---

# Runbook · Diagnose & Abbau von Outbox-Rückstaus (> 5.000 Events)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-OUTBOX-04` | 1.5 | 21.08.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Spezial-Runbook für den Schwellenwert-Alarm **R-02** aus [[risikoregister-q3]]: Sobald mehr als **5.000 offene Events** in `outbox_events` länger als 5 Minuten nicht an den Message-Broker ausgeliefert werden, löst [[monitoring-alerting-schwellen]] einen P2-Alarm aus (`outbox_pending_events`). Bereits ab > 2.500 Events erscheint eine P3-Warnung.

## 1. Sofort-Diagnose (Minuten 0–10)
1. **Broker-Gesundheit prüfen:** Sind alle Broker-Knoten erreichbar und frei von Partition-Rebalancing?
2. **Poison-Pill- & Schema-Check:** Prüfen, ob ein einzelnes fehlerhaftes Event oder eine Verletzung der [[event-schema-registry-outbox]] den Consumer blockiert (`outbox_inspect --head 10` über `/api/v1/ops/outbox/inspect` in [[api-katalog-sepa-openbanking]]).
3. **Datenbank-Locks prüfen:** Verifizieren, dass keine langlaufende Abfrage die aktuelle `outbox_events`-Monatspartition sperrt ([[adr-04-datenbank-partitionierung]]).

## 2. Verpflichtender Dry-Run vor jedem Eingriff
Kein blinder Neustart und kein direktes Leeren der Queue! Zuerst immer die Auswirkung simulieren (verankert nach [[incident-postmortem-probe-q2]]):
```bash
replay_outbox --dry-run --batch-size 500 --verify-checksums
```
Erst wenn der Dry-Run **0 Duplikat-Konflikte** ([[adr-008-idempotenz-duplikatpruefung]]) und gültige Betrags-Hashwerte (`betrag_hash` gemäß [[verschluesselungs-standard]]) meldet, darf der kontrollierte Abbau im Vier-Augen-Prinzip (`kb-ops-operator` laut [[iam-rollenkonzept-kernbank]]) gestartet werden:
```bash
replay_outbox --execute --batch-size 500 --rate-limit 200
```

## 3. Störungsbilder & Reaktions-Matrix

| ID | Diagnose-Befund im Dry-Run | Ursache | Erforderliche Maßnahme |
|---|---|---|---|
| **OX-01** | **Broker-Partition nicht erreichbar** | Consumer-Hänger / Netz-Latenz | Consumer kontrolliert neu starten, danach `--execute` mit Rate-Limit |
| **OX-02** | **Schema-Verletzung (`dlq.outbox.schema`)** | Ungültiges Feld / Poison Pill | Fehlerhaftes Event ins Dead-Letter-Topic isolieren, **T. Yilmaz** informieren |
| **OX-03** | **Bereits quittierte `event_id` offen** | Abbruch vor Relay-ACK-Commit | Idempotenz-Layer markiert `ALREADY_PROCESSED`, Status bereinigen |
| **OX-04** | **Stau > 30 Min. ungelöst** | Systematische Engpass-Störung | Sofortige Eskalation an **K. Lindner** & **T. Yilmaz** ([[sla-betriebsmodell]]) |

## 4. Eskalation, Postmortem & Revisionssicherheit
- Ist der Rückstau nach **30 Minuten** nicht erkennbar rückläufig, erfolgt die Eskalation an **K. Lindner** und **T. Yilmaz** ([[team-rollen-raci]]) zum Schutz von **4 Stunden RTO** und des **22:00-Uhr-SEPA-Laufs** ([[batch-scheduling-abhaengigkeitsgraph]]).
- Jeder Replay-Lauf schreibt Operator-ID, Freigeber, Zeitstempel und Event-Anzahl für **12 Monate** in das WORM-Audit-Protokoll ([[datenschutz-leitlinie]], [[audit-trail-revisionssicherheit]]).
- Jede Überschreitung der **5.000-Events-Schwelle** zieht verpflichtend ein [[runbook-incident-postmortem-prozess]] (`PM-02`) nach sich.

## 5. Nachkontrolle nach abgeschlossenem Abbau

| ID | Abschlussprüfung | Zielwert | Werkzeug / Referenz |
|---|---|---|---|
| **OA-01** | **Outbox-Tiefe auf `0` gesunken** | `outbox_pending_events = 0` | [[monitoring-alerting-schwellen]] |
| **OA-02** | **Keine Duplikate im Hauptbuch** | 0 doppelte `event_id` verarbeitet | [[adr-008-idempotenz-duplikatpruefung]] |
| **OA-03** | **Freigabe für Tagesabschluss (EOD)** | Übergang an `JOB-05` im Zeitplan | [[runbook-tagesabschluss]] |

Verknüpft mit: [[architektur-entscheidung-01]], [[runbook-zahlungslauf]], [[risikoregister-q3]], [[monitoring-alerting-schwellen]], [[datenschutz-leitlinie]], [[adr-008-idempotenz-duplikatpruefung]], [[event-schema-registry-outbox]].
