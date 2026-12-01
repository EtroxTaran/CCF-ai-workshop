---
title: Batch-Scheduling & Abhängigkeitsgraph (Nachtbetrieb Kernbank 2026)
slug: batch-scheduling-abhaengigkeitsgraph
category: dokument
group: Betrieb & SLA
status: Verbindlich
updated: 23.08.2026
owner: K. Lindner
tags: [batch, scheduling, dag, nachtbetrieb, eod, wartungsfenster]
summary: Vollständiger Ablauf- und Abhängigkeitsgraph aller nächtlichen Jobs vom abendlichen Annahmeschluss über den nächtlichen SEPA-Batch bis zum EOD-Tagesabschluss.
---

# Batch-Scheduling & Abhängigkeitsgraph (Nachtbetrieb Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `OPS-DAG-01` | 1.3 | 23.08.2026 | Verbindlich | K. Lindner ([[team-rollen-raci]]) |

Dieses Betriebsdokument beschreibt den verbindlichen gerichteten Abhängigkeitsgraphen (DAG) aller automatisierten Nacht-Jobs von **Kernbank 2026**. Jeder Schritt baut auf expliziten Vorbedingungen auf und schützt die Ziele aus [[sla-betriebsmodell]] (**4 Stunden RTO**, **15 Minuten RPO**, **30 Minuten Eskalation**).

## 1. Nächtliche Job-Kette (Bankarbeitstage & Wartungszyklus)

| ID | Job-Bezeichnung & Zeitfenster | Vorbedingung (Upstream) | Aktion & Ziel-Runbook | Spätest-Ende / Eskalation |
|---|---|---|---|---|
| **JOB-01** | **Annahmeschluss (21:30 Uhr)** | Sammler-Eingang über API-Gateway | Cut-off für `pain.001` / `pain.008` ([[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]]) | 21:40 Uhr |
| **JOB-02** | **Vorprüfung (21:45 Uhr)** | `JOB-01` abgeschlossen | Outbox < **5.000 Events**, Snapshot <= 15 Min., Broker-Check ([[runbook-zahlungslauf]]) | 21:58 Uhr |
| **JOB-03** | **SEPA-Batch (22:00 Uhr)** | `JOB-02` vollständig grün | `sepa_batch_runner --window=2200` mit 12 Workern ([[change-request-01-batch-puffer]]) | Vor **01:00 Uhr** (Alarm > 120 Min.) |
| **JOB-04** | **Zwischenkontrolle (22:45 Uhr)** | `JOB-03` läuft planmäßig | Prüfung Outbox-Zustellrate & Idempotenz-Quittungen ([[runbook-zahlungslauf]]) | 23:00 Uhr |
| **JOB-05** | **EOD-Tagesabschluss (01:00 Uhr)** | `JOB-03` `COMPLETED` & Outbox = 0 | `eod_ctl --freeze-day`, Snapshots & SHA-256-Kette ([[runbook-tagesabschluss]]) | 02:00 Uhr |
| **JOB-06** | **Meldewesen-Export (bis 02:30 Uhr)** | Nullsummen-Check = `0,00 EUR` | Signiertes XML `melde-eod-v2.xsd` via SFTP ([[bafin-meldewesen-schnittstelle]]) | Spätestens **02:30 Uhr** |
| **JOB-07** | **Wartungsfenster (Sonntag 02:00–05:00 Uhr)** | Kein produktiver Werktags-Batch | Geplante Patches & Rotationen nach 5 Werktagen Vorankündigung ([[sla-betriebsmodell]]) | **05:00 Uhr** |

## 2. Abhängigkeitsregeln & Blockierungs-Schutz

```text
[21:30 Cut-off] -> [21:45 Vorpruefung] -> [22:00 SEPA-Batch] -> [01:00 EOD] -> [02:30 Meldewesen]
                          |                      |
                    (Outbox-Stau)          (Eskalation 30 Min.)
                          v                      v
                 [runbook-outbox-stau]   [replay_outbox --dry-run + Incident-Lead K. Lindner]
```

- **Kein automatischer Start bei verletzter Vorbedingung:** Startet die Vorprüfung mit mehr als **5.000 offenen Events** in `outbox_events`, blockiert der Scheduler den Batch-Lauf automatisch und öffnet einen P2-Alarm gemäß [[runbook-outbox-stau]].
- **Verbot des blinden Neustarts:** Bei Fehlschlag des **22:00-Uhr-SEPA-Batches** erzwingt der Scheduler eine manuelle Freigabe nach Auswertung von `replay_outbox --dry-run` ([[runbook-zahlungslauf]]).
- **Wochenend- & Feiertagslogik:** An TARGET2-Feiertagen verschiebt sich die Valuta-Setzung gemäß [[fachkonzept-zinsermittlung-valutierung]]; das reguläre Wartungsfenster bleibt strikt **Sonntags 02:00 bis 05:00 Uhr** gemäß [[sla-betriebsmodell]].

## 3. Sonder-Ablauf in der Dual-Write- & Cutover-Phase
- Während der **14-tägigen Dual-Write-Phase** (01.10.–14.10.2026, [[migrationsplan-phase1]]) läuft unmittelbar nach Abschluss des nächtlichen Batches das Hash-Abgleichsmodul aus [[sprint-review-15-dual-write]].
- In der Cutover-Nacht am **15.10.2026** ergänzt das [[cutover-drehbuch-wochenende]] den Zeitplan um den verbindlichen Entscheidungszeitpunkt **03:15 Uhr** und das Rollback-Ende **04:00 Uhr** ([[rollback-checkliste-phase1]]).
- Während der [[hypercare-schichtplan-oktober-2026]]-Phase überwachen zwei Ops-Operators jede Nachtstufe aktiv mit.

Verknüpft mit: [[runbook-zahlungslauf]], [[runbook-tagesabschluss]], [[runbook-outbox-stau]], [[sla-betriebsmodell]], [[bafin-meldewesen-schnittstelle]], [[cutover-drehbuch-wochenende]].
