---
title: Projekt-Glossar (Kernbank 2026)
slug: glossar-fachbegriffe
category: dokument
group: Planung & Scope
status: Verbindlich
updated: 20.08.2026
owner: T. Yilmaz
tags: [glossar, rto, rpo, sepa, begriffe]
related: [rfp-kernbank-2026, sla-betriebsmodell, architektur-entscheidung-01, runbook-zahlungslauf, migrationsplan-phase1, fachkonzept-zinsermittlung-valutierung, adr-008-idempotenz-duplikatpruefung]
summary: Verbindliche Fachbegriffe für Kernbank 2026 inklusive RTO (4 Stunden), RPO (15 Minuten), SEPA-Batch-Fenster, Dual-Write, Transactional Outbox und Data-Room-Scrubbing.
---

# Projekt-Glossar (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `GLOS-KB26-01` | 1.3 | 20.08.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Einheitliches Begriffsverständnis über Ausschreibung, Architektur, Betrieb und Controlling im Projekt **Kernbank 2026** (alle Angaben beziehen sich auf die fiktive Nordstern Bank AG):

## 1. Betriebs- & SLA-Begriffe
- **RTO (Recovery Time Objective):** Maximal tolerierte Wiederanlaufzeit bis zur Wiederherstellung eines kritischen Dienstes nach einem Ausfall (im gültigen [[sla-betriebsmodell]]: **4 Stunden**; der frühere Vorentwurf mit 6 Stunden in [[lieferanten-mail-notiz]] ist überholt).
- **RPO (Recovery Point Objective):** Maximal tolerierter Datenverlustzeitraum zwischen letzter konsistenter Sicherung und Störung (**15 Minuten** laut [[sla-betriebsmodell]], abgesichert durch [[adr-009-multi-region-replikation]]).
- **SEPA-Batch-Fenster:** Täglicher nächtlicher Verarbeitungszyklus mit Start um **22:00 Uhr** und Zielabschluss vor **01:00 Uhr** gemäß [[runbook-zahlungslauf]], [[batch-scheduling-abhaengigkeitsgraph]] und Risiko **R-01** ([[risikoregister-q3]]).
- **Hypercare-Phase:** Zweiwöchige intensivierte Betriebsbetreuung direkt nach Go-Live (15.10.–29.10.2026) gemäß [[hypercare-schichtplan-oktober-2026]].

## 2. Architektur-, Buchungs- & Migrationsbegriffe
- **Transactional Outbox Pattern:** Architekturmuster nach [[architektur-entscheidung-01]], bei dem Fachbuchung und ausgehendes Event ([[event-schema-registry-outbox]]) in derselben Datenbanktransaktion gespeichert werden, bevor ein Worker idempotent zustellt.
- **Idempotenz (Zweistufig):** Technische Sicherung gegen Doppelverarbeitung mittels `MsgId`/`X-Idempotency-Key` am Gateway und `event_id` beim Consumer ([[adr-008-idempotenz-duplikatpruefung]]).
- **Dry-Run (`replay_outbox --dry-run`):** Zwingender Simulationslauf im [[runbook-zahlungslauf]] und [[runbook-outbox-stau]], der vor jedem echten Replay Idempotenzschlüssel und Dead-Letter-Nachrichten ohne Produktionsänderung prüft.
- **Append-Only-Buchungsjournal:** Unveränderliche Soll-/Haben-Speicherung in `ledger_entries` ohne Überschreiben ([[adr-02-event-sourcing-ledger]]); Stornos erfolgen per Gegenbuchung (`reversal_of_entry_id`).
- **R-Transaktionen:** SEPA-Rückläufer (Reject `pain.002`, Return `pacs.004`, Recall `camt.056`, Reversal) gemäß [[runbook-sepa-ruecklaeufer-r-transaktionen]].
- **Dual-Write-Phase:** Zeitlich begrenzter Parallelbetrieb von Alt- und Neusystem über **14 Tage** vor dem produktiven Go-Live am **15. Oktober 2026** ([[migrationsplan-phase1]], [[sprint-review-15-dual-write]]).
- **Rollback-Fenster:** Definiertes Zeitfenster bis **04:00 Uhr** morgens nach Cutover, in dem ein vollständiger Rückschwenk auf das Alt-Gateway abgesichert ist ([[migrationsplan-phase1]], [[rollback-checkliste-phase1]]).
- **Valuta & TARGET2-Kalender:** Wertstellungstag einer Kontobewegung gesteuert über europäische Bankarbeitstage ([[fachkonzept-zinsermittlung-valutierung]]).

## 3. Compliance-, Sicherheits- & Datenschutzbegriffe
- **Synthetische Testdaten:** Künstlich erzeugte Datensätze ohne Personen- oder Kontobezug gemäß [[datenschutz-leitlinie]] und [[testdaten-generator-konzept]] (Abnahme bis **Tag -21**, Risiko **R-03**).
- **Data-Room-Scrubbing:** Zweistufige Anonymisierung vor externen KI-Tests mittels Token-Ersatz und verhältnis-erhaltender Zahlenskalierung ([[datenschutz-leitlinie]], [[budget-kennzahlen-2026]], [[betriebsrat-mitbestimmung-ki-einsatz]]).
- **Audit-Protokoll (WORM):** Revisionssichere Speicherung von Operator-ID, Zeitstempel und Checksummen über **12 Monate** ([[datenschutz-leitlinie]], [[audit-trail-revisionssicherheit]]).
- **Quellcode-Escrow:** Treuhänderische Hinterlegung des CoreVendor-Quellcodes als DORA-Exit-Absicherung ([[vertrag-corevendor-lizenz-haftung]], [[outsourcing-register-dora-art28]]).

Verknüpft mit: [[rfp-kernbank-2026]], [[sla-betriebsmodell]], [[architektur-entscheidung-01]], [[runbook-zahlungslauf]], [[migrationsplan-phase1]], [[fachkonzept-zinsermittlung-valutierung]], [[adr-008-idempotenz-duplikatpruefung]].
