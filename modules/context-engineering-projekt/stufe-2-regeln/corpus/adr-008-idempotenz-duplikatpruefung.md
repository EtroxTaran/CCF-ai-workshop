---
title: ADR-008 · Zweistufige Idempotenz- & Duplikatprüfung
slug: adr-008-idempotenz-duplikatpruefung
category: entscheidung
group: Architektur & Governance
status: Akzeptiert
updated: 06.07.2026
owner: T. Yilmaz
tags: [adr, idempotenz, duplikat, outbox, replay, sepa]
summary: Akzeptierter ADR-008: Zweistufige Idempotenzsicherung über SEPA-MsgId/X-Idempotency-Key am Gateway und event_id-Deduplizierung bei Outbox-Replays.
---

# ADR-008 · Zweistufige Idempotenz- & Duplikatprüfung

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-008` | 1.1 | 06.07.2026 | Akzeptiert | T. Yilmaz ([[team-rollen-raci]]) |

## 1. Kontext & Problemstellung
Im nächtlichen SEPA-Batch-Betrieb ([[runbook-zahlungslauf]]) sowie bei Störungsbehebungen via `replay_outbox --dry-run` und `--execute` ([[runbook-outbox-stau]]) können Netzwerk-Timeouts, Consumer-Neustarts oder erneute Dateieinreichungen dazu führen, dass identische Aufträge oder Events mehrfach eintreffen. Im Zahlungsverkehr muss jede Doppelbuchung technisch ausgeschlossen sein.

## 2. Architekturentscheidung
**Kernbank 2026** implementiert eine verbindliche **zweistufige Idempotenz- und Duplikatprüfung**:

| ID | Prüfungsebene | Prüfschlüssel | Speicherort & Vorhaltung | Verhalten bei Duplikat |
|---|---|---|---|---|
| **ID-01** | **SEPA-Eingang (Gateway)** | `MsgId` + `EndToEndId` + `X-Idempotency-Key` | `sepa_idempotency_keys` (90 Tage Retention) | Abweisung mit `ERR-IDEMP-409` / `pain.002`-Status (`AM05`) |
| **ID-02** | **Outbox-Zustellung (Consumer)** | `event_id` (UUIDv4) aus `outbox_events` | `processed_event_log` (Monatspartitioniert) | Stille Quittierung (`ACK`) ohne erneute Buchung |

1. **Atomare Speicherung:** In Ebene 2 prüft und speichert der Consumer die `event_id` innerhalb derselben lokalen Datenbanktransaktion wie die Folgebuchung.
2. **Sicheres Replay:** Dadurch kann `replay_outbox --execute` (nach vorherigem `replay_outbox --dry-run`) beliebig oft auf halb-verarbeitete Batches angewandt werden, ohne jemals doppelte Kontobewegungen zu erzeugen.
3. **Datenschutz-Konformität:** Die Tabelle `sepa_idempotency_keys` speichert ausschließlich kryptografische SHA-256-Prüfsummen der Einreichungs-IDs (`betrag_hash` + `MsgId`-Hash) — keine Klartext-IBANs ([[datenschutz-leitlinie]]).

## 3. Verworfene Alternativen
- **Reine In-Memory-Deduplizierung im Broker:** Verworfen, da bei einem Broker-Neustart oder beim RZ-Failover nach RZ-Süd ([[runbook-dr-failover]]) der Zustand verloren ginge.
- **Unbefristete globale Lock-Tabelle ohne Partitionierung:** Verworfen wegen Index-Wachstum; stattdessen nutzt `processed_event_log` dieselbe monatliche Partitionierung wie [[adr-04-datenbank-partitionierung]].

## 4. Konsequenzen, Testnachweis & Betrieb
- Im Q2-Pilotpostmortem ([[incident-postmortem-probe-q2]]) und im 2×-Ultimo-Lasttest ([[performance-benchmark-lasttest-100k]]) wurden unter Wiederholungs-Simulation **0 Doppelbuchungen** nachgewiesen.
- Auch bei Rückläufern und Gegenbuchungen ([[runbook-sepa-ruecklaeufer-r-transaktionen]]) schützt `X-Idempotency-Key` jede manuelle Nachbearbeitung über [[api-katalog-sepa-openbanking]] vor versehentlicher Mehrfachausführung.
- Alle abgelehnten Duplikate (`AM05` / `ERR-IDEMP-409`) werden mit `trace_id` im Telemetrie-Stack ([[adr-05-observability-telemetry]]) protokolliert.

## 5. Randfälle & Prüfcheckliste für Entwickler und Betrieb

| ID | Randfall / Fehlerszenario | Erwartetes Systemverhalten | Verantwortliche Prüfung |
|---|---|---|---|
| **IP-01** | Identische `pain.001`-Datei zweimal vor **21:30 Uhr** eingereicht | Gateway weist zweite Einreichung mit `ERR-IDEMP-409` und `pain.002` (`AM05`) ab | [[sepa-sct-schnittstelle]] |
| **IP-02** | Abbruch des Relay-Workers mitten im Outbox-Batch | `replay_outbox --dry-run` markiert bereits quittierte `event_id` als `ALREADY_PROCESSED` | [[runbook-outbox-stau]] |
| **IP-03** | Teilweise doppelte Einzeltransaktion innerhalb neuer Sammeldatei | Bekannte `EndToEndId` wird abgewiesen, gültige übrige Posten laufen regulär durch | [[sepa-sdd-lastschrift]] |
| **IP-04** | DB-Failover nach RZ-Süd während aktivem Replay | WAL-Replication überträgt `processed_event_log` konsistent innerhalb **15 Minuten RPO** | [[adr-009-multi-region-replikation]] |

Verknüpft mit: [[architektur-entscheidung-01]], [[event-schema-registry-outbox]], [[runbook-outbox-stau]], [[runbook-zahlungslauf]], [[api-katalog-sepa-openbanking]], [[adr-04-datenbank-partitionierung]].
