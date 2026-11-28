---
title: Architektur-Entscheidung 01 (Event-Outbox vs. Direct Push)
category: entscheidung
group: Architektur & Governance
tags: [adr, outbox, kafka, retry, idempotenz]
summary: Akzeptierter ADR-001 für Kernbank 2026: Transactional Outbox Pattern mit idempotenter Zustellung zur Einhaltung von 15 Minuten RPO und sicherem Replay.
---

# Architektur-Entscheidung 01 (Event-Outbox)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-001` | 1.3 | 22.05.2026 | Akzeptiert (gilt ab 15.10.2026) | T. Yilmaz ([[team-rollen-raci]]) |

## 1. Kontext & Treiber
- Die Ausschreibung [[rfp-kernbank-2026]] fordert lückenlos nachvollziehbare SEPA-Buchungsevents bei maximal **15 Minuten RPO** und **4 Stunden RTO** laut [[sla-betriebsmodell]].
- Im [[meeting-notiz-kickoff]] wurde vereinbart, die Architekturfrage zur Entkopplung von Datenbank-Commit und Broker-Versand bis KW 22 verbindlich zu entscheiden.

## 2. Entscheidung
Wir verwenden das **Transactional Outbox Pattern** mit idempotenter Zustellung an den Message-Broker statt direkter synchroner RPC-Aufrufe oder verteilter 2-Phase-Commit-Transaktionen.
- Jede SEPA-Buchung schreibt Fachdatensatz und Outbox-Event atomar in derselben Datenbanktransaktion.
- Ein entkoppelter Relay-Worker überträgt die Events asynchron an den Broker und markiert sie nach Quittierung als versandt.
- Jeder Event-Datensatz enthält `event_id` (UUID), `vorgaenge_id`, `betrag_hash` und `created_at` — ausdrücklich **ohne Klartext-IBAN oder Kundennamen** ([[datenschutz-leitlinie]]).

## 3. Verworfene Alternativen
- **Direkter synchroner RPC-Aufruf:** Verworfen, weil bei kurzem Broker- oder Netz-Ausfall Buchungsbestätigungen verloren gehen oder doppelte Ausführungen drohen.
- **Verteiltes 2-Phase-Commit (XA):** Verworfen wegen hoher Latenz im 22:00-Uhr-Batch-Fenster (würde Risiko **R-01** im [[risikoregister-q3]] verschärfen).

## 4. Konsequenzen & Betriebspflichten
- **Vorteil:** Keine verlorenen Zahlungsnachrichten bei kurzzeitigem Broker-Ausfall; deterministische Replay-Fähigkeit im [[runbook-zahlungslauf]] mittels `replay_outbox --dry-run`.
- **Risiko & Monitoring:** Zusätzlicher Überwachungsaufwand für die Outbox-Warteschlange. Ab **5.000 offenen Events** greift ein automatischer Schwellenwert-Alarm (**R-02** im [[risikoregister-q3]]) mit Meldung an **T. Yilmaz** und den Bereitschaftsdienst.
- **Datenschutz & Audit:** Event-Payloads entsprechen [[datenschutz-leitlinie]]; alle Relay- und Replay-Läufe werden **12 Monate** revisionssicher protokolliert.

Verknüpft mit: [[rfp-kernbank-2026]], [[sla-betriebsmodell]], [[runbook-zahlungslauf]], [[risikoregister-q3]], [[datenschutz-leitlinie]].
