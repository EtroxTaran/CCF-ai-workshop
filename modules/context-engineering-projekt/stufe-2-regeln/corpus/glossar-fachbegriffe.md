---
title: Projekt-Glossar (Kernbank 2026)
category: dokument
group: Planung & Scope
tags: [glossar, rto, rpo, sepa, begriffe]
summary: Verbindliche Fachbegriffe für Kernbank 2026 inklusive RTO (4 Stunden), RPO (15 Minuten), SEPA-Batch-Fenster, Dual-Write, Transactional Outbox und Data-Room-Scrubbing.
---

# Projekt-Glossar (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `GLOS-KB26-01` | 1.3 | 20.08.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Einheitliches Begriffsverständnis über Ausschreibung, Architektur, Betrieb und Controlling im Projekt **Kernbank 2026**:

- **RTO (Recovery Time Objective):** Maximal tolerierte Wiederanlaufzeit bis zur Wiederherstellung eines kritischen Dienstes nach einem Ausfall (im gültigen [[sla-betriebsmodell]]: **4 Stunden**; der frühere Vorentwurf mit 6 Stunden in [[lieferanten-mail-notiz]] ist überholt).
- **RPO (Recovery Point Objective):** Maximal tolerierter Datenverlustzeitraum zwischen letzter konsistenter Sicherung und Störung (**15 Minuten** laut [[sla-betriebsmodell]]).
- **SEPA-Batch-Fenster:** Täglicher nächtlicher Verarbeitungszyklus mit Start um **22:00 Uhr** und Zielabschluss vor **01:00 Uhr** gemäß [[runbook-zahlungslauf]] und Risiko **R-01** ([[risikoregister-q3]]).
- **Transactional Outbox Pattern:** Architekturmuster nach [[architektur-entscheidung-01]], bei dem Fachbuchung und ausgehendes Event in derselben Datenbanktransaktion gespeichert werden, bevor ein Worker idempotent zustellt.
- **Dry-Run (`replay_outbox --dry-run`):** Zwingender Simulationslauf im [[runbook-zahlungslauf]], der vor jedem echten Replay Idempotenzschlüssel und Dead-Letter-Nachrichten ohne Produktionsänderung prüft.
- **Dual-Write-Phase:** Zeitlich begrenzter Parallelbetrieb von Alt- und Neusystem über **14 Tage** vor dem produktiven Go-Live am **15. Oktober 2026** ([[migrationsplan-phase1]]).
- **Rollback-Fenster:** Definiertes Zeitfenster bis **04:00 Uhr** morgens nach Cutover, in dem ein vollständiger Rückschwenk auf das Alt-Gateway abgesichert ist ([[migrationsplan-phase1]]).
- **Synthetische Testdaten:** Künstlich erzeugte Datensätze ohne Personen- oder Kontobezug gemäß [[datenschutz-leitlinie]] (Abnahme bis **Tag -21**, Risiko **R-03**).
- **Data-Room-Scrubbing:** Zweistufige Anonymisierung vor externen KI-Tests mittels Token-Ersatz und verhältnis-erhaltender Zahlenskalierung ([[datenschutz-leitlinie]], [[budget-kennzahlen-2026]]).
- **Audit-Protokoll:** Revisionssichere Speicherung von Operator-ID, Zeitstempel und Checksummen über **12 Monate** ([[datenschutz-leitlinie]]).

Verknüpft mit: [[rfp-kernbank-2026]], [[sla-betriebsmodell]], [[architektur-entscheidung-01]], [[runbook-zahlungslauf]], [[migrationsplan-phase1]].
