---
title: Team-Rollen & RACI-Matrix
category: runbook
group: Betrieb & SLA
tags: [raci, rollen, verantwortung, eskalation]
summary: Verbindliche RACI-Zuständigkeiten für Kernbank 2026 mit M. Berger (Projektleitung), K. Lindner (Incident-Lead), T. Yilmaz (Architektur) und S. Kramer (Datenschutz).
---

# Team-Rollen & RACI-Matrix (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RACI-KB26-01` | 1.2 | 18.06.2026 | Verbindlich | M. Berger |

Klare Zuständigkeiten für Projektsteuerung, Abnahme und nächtlichen Störungsbetrieb von Kernbank 2026:

## 1. Schlüsselrollen (Synthetisches Projektteam)
- **Projektleitung (M. Berger):** Gesamtverantwortlich für Budget (**1,8 Mio. EUR**), Meilensteine und Scope-Abgrenzung laut [[rfp-kernbank-2026]], [[budget-kennzahlen-2026]] und [[meeting-notiz-kickoff]].
- **Incident-Lead Betrieb (K. Lindner):** Erstkontakt bei Eskalationen nach **30 Minuten** im [[runbook-zahlungslauf]]; überwacht die Einhaltung von **4 Stunden RTO** und **15 Minuten RPO** aus [[sla-betriebsmodell]] sowie die Cutover-Rollback-Entscheidung bis **04:00 Uhr**.
- **Lead-Architektur (T. Yilmaz):** Pflegt [[architektur-entscheidung-01]] (Transactional Outbox Pattern), prüft Outbox-Alarme ab **5.000 offenen Events** ([[risikoregister-q3]]) und verantwortet das [[glossar-fachbegriffe]].
- **Datenschutz-Koordination (S. Kramer):** Gibt synthetische Testdatensätze bis **Tag -21** nach [[datenschutz-leitlinie]] vor dem Cutover in [[migrationsplan-phase1]] frei und überwacht das **12-Monats-Audit-Protokoll**.

## 2. RACI-Matrix nach Kernaktivität

| Aktivität | M. Berger | K. Lindner | T. Yilmaz | S. Kramer |
|---|---|---|---|---|
| **Budget & Scope-Freigabe (1,8 Mio. EUR)** | **A / R** | C | C | I |
| **SLA & 22:00-Uhr-SEPA-Runbook-Betrieb** | I | **A / R** | C | I |
| **Eskalation ab 30 Min. / Rollback bis 04:00 Uhr** | C | **A / R** | C | I |
| **Outbox-Architektur & 5.000-Event-Alarm (R-02)** | I | C | **A / R** | C |
| **Synthetische Testdaten (Tag -21, R-03)** | I | C | C | **A / R** |
| **14-Tage-Dual-Write & Go-Live 15.10.2026** | **A** | **R** | **R** | C |

*(Legende: **R** = Responsible / Durchführend, **A** = Accountable / Gesamtverantwortlich, **C** = Consulted / Einbezogen, **I** = Informed / Informiert)*

## 3. Vertretungs- & Erreichbarkeitsregel
- Während des SEPA-Batch-Fensters (**22:00 bis 01:00 Uhr**) hält der Bereitschaftsdienst nach **30 Minuten** Störungsdauer verpflichtend Rücksprache mit **K. Lindner** (primär) bzw. **T. Yilmaz** (bei Outbox-/Broker-Ursachen).

Verknüpft mit: [[rfp-kernbank-2026]], [[sla-betriebsmodell]], [[runbook-zahlungslauf]], [[migrationsplan-phase1]], [[budget-kennzahlen-2026]].
