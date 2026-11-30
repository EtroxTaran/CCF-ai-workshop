---
title: Runbook · Diagnose & Abbau von Outbox-Rückstaus (> 5.000 Events)
slug: runbook-outbox-stau
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 21.08.2026
owner: K. Lindner
tags: [runbook, outbox, kafka, replay, stau]
related: [architektur-entscheidung-01, runbook-zahlungslauf, risikoregister-q3, monitoring-alerting-schwellen]
summary: Detail-Runbook für Alarm R-02 ab 5.000 offenen Outbox-Events mit Ursachenanalyse, verpflichtendem Dry-Run-Replay und sicherem Wiederanlauf.
---

# Runbook · Diagnose & Abbau von Outbox-Rückstaus (> 5.000 Events)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-OUTBOX-04` | 1.5 | 21.08.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Spezial-Runbook für den Schwellenwert-Alarm **R-02** aus [[risikoregister-q3]]: Sobald mehr als **5.000 offene Events** in `outbox_events` länger als 5 Minuten nicht an den Message-Broker ausgeliefert werden, löst [[monitoring-alerting-schwellen]] einen P2-Alarm aus.

## 1. Sofort-Diagnose (Minuten 0–10)
1. **Broker-Gesundheit prüfen:** Sind alle Broker-Knoten erreichbar und frei von Partition-Rebalancing?
2. **Poison-Pill-Check:** Prüfen, ob ein einzelnes fehlerhaftes Event den Consumer blockiert (`outbox_inspect --head 10`).
3. **Datenbank-Locks prüfen:** Verifizieren, dass keine langlaufende Abfrage die `outbox_events`-Partition sperrt ([[adr-04-datenbank-partitionierung]]).

## 2. Verpflichtender Dry-Run vor jedem Eingriff
Kein blinder Neustart und kein direktes Leeren der Queue! Zuerst immer die Auswirkung simulieren:
```bash
replay_outbox --dry-run --batch-size 500 --verify-checksums
```
Erst wenn der Dry-Run **0 Duplikat-Konflikte** und gültige Betrags-Hashwerte meldet, darf der kontrollierte Abbau gestartet werden:
```bash
replay_outbox --execute --batch-size 500 --rate-limit 200
```

## 3. Eskalation & Dokumentation
- Ist der Rückstau nach **30 Minuten** nicht erkennbar rückläufig, erfolgt die Eskalation an **K. Lindner** und **T. Yilmaz** ([[team-rollen-raci]]).
- Jeder Replay-Lauf schreibt Operator-ID, Zeitstempel und Event-Anzahl in das **12-Monats-Audit-Protokoll** ([[datenschutz-leitlinie]]).

Verknüpft mit: [[architektur-entscheidung-01]], [[runbook-zahlungslauf]], [[risikoregister-q3]], [[monitoring-alerting-schwellen]], [[datenschutz-leitlinie]].
