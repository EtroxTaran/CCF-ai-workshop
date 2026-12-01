---
title: Team-Rollen & RACI-Matrix
slug: team-rollen-raci
category: runbook
group: Betrieb & SLA
status: Verbindlich
updated: 18.06.2026
owner: M. Berger
tags: [raci, rollen, verantwortung, eskalation]
related: [rfp-kernbank-2026, sla-betriebsmodell, runbook-zahlungslauf, migrationsplan-phase1, budget-kennzahlen-2026, lieferanten-eskalationsmatrix-tier1, krisenkommunikationsplan-kunden-aufsicht, hypercare-schichtplan-oktober-2026]
summary: Verbindliche RACI-Zuständigkeiten für Kernbank 2026 mit M. Berger (Projektleitung), K. Lindner (Incident-Lead), T. Yilmaz (Architektur) und S. Kramer (Datenschutz).
---

# Team-Rollen & RACI-Matrix (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RACI-KB26-01` | 1.2 | 18.06.2026 | Verbindlich | M. Berger |

Klare Zuständigkeiten für Projektsteuerung, Abnahme und nächtlichen Störungsbetrieb von Kernbank 2026:

## 1. Schlüsselrollen (Synthetisches Projektteam)
- **Projektleitung (M. Berger):** Gesamtverantwortlich für Budget (**1,8 Mio. EUR**), Meilensteine, Lieferanten-Steuerung und Scope-Abgrenzung laut [[rfp-kernbank-2026]], [[budget-kennzahlen-2026]], [[vertrag-corevendor-lizenz-haftung]] und [[meeting-notiz-kickoff]].
- **Incident-Lead Betrieb (K. Lindner):** Erstkontakt bei Eskalationen nach **30 Minuten** im [[runbook-zahlungslauf]]; überwacht die Einhaltung von **4 Stunden RTO** und **15 Minuten RPO** aus [[sla-betriebsmodell]] sowie die Cutover-Rollback-Entscheidung bis **03:15 Uhr** / Abschluss vor **04:00 Uhr** ([[rollback-checkliste-phase1]]).
- **Lead-Architektur (T. Yilmaz):** Pflegt [[architektur-entscheidung-01]] (Transactional Outbox Pattern), prüft Outbox-Alarme ab **5.000 offenen Events** ([[risikoregister-q3]]), verantwortet das [[glossar-fachbegriffe]] sowie den [[api-katalog-sepa-openbanking]].
- **Datenschutz-Koordination (S. Kramer):** Gibt synthetische Testdatensätze bis **Tag -21** nach [[datenschutz-leitlinie]] vor dem Cutover in [[migrationsplan-phase1]] frei, leitet DORA-/MaRisk-Audits ([[dora-ikt-risikorahmen]], [[bafin-pruefungsleitfaden-marisk]]) und überwacht das **12-Monats-Audit-Protokoll**.

## 2. RACI-Matrix nach Kernaktivität

| Aktivität | M. Berger | K. Lindner | T. Yilmaz | S. Kramer |
|---|---|---|---|---|
| **Budget & Scope-Freigabe (1,8 Mio. EUR)** | **A / R** | C | C | I |
| **SLA & 22:00-Uhr-SEPA-Runbook-Betrieb** | I | **A / R** | C | I |
| **Eskalation ab 30 Min. / Rollback bis 04:00 Uhr** | C | **A / R** | C | I |
| **Outbox-Architektur & 5.000-Event-Alarm (R-02)** | I | C | **A / R** | C |
| **Synthetische Testdaten (Tag -21, R-03)** | I | C | C | **A / R** |
| **14-Tage-Dual-Write & Go-Live 15.10.2026** | **A** | **R** | **R** | C |
| **DORA Art. 28 Register & CoreVendor-Vertrag** | **A / R** | C | C | **R** |
| **Krisenkommunikation & BaFin-Meldeworkflow** | **A** | **R** | I | **R** |

*(Legende: **R** = Responsible / Durchführend, **A** = Accountable / Gesamtverantwortlich, **C** = Consulted / Einbezogen, **I** = Informed / Informiert)*

## 3. Vertretungs-, Hypercare- & Erreichbarkeitsregel
- Während des SEPA-Batch-Fensters (**22:00 bis 01:00 Uhr**) hält der Bereitschaftsdienst nach **30 Minuten** Störungsdauer verpflichtend Rücksprache mit **K. Lindner** (primär) bzw. **T. Yilmaz** (bei Outbox-/Broker-Ursachen).
- Für die zweiwöchige [[hypercare-schichtplan-oktober-2026]] (15.10.–29.10.2026) gelten feste Nacht- und Standup-Schichten; bei externen Störungen unterstützt CoreVendor gemäß [[lieferanten-eskalationsmatrix-tier1]].
- Die rollenbasierten Systemberechtigungen sind in [[iam-rollenkonzept-kernbank]] geregelt; jede Notfall-Freigabe wird im [[runbook-incident-postmortem-prozess]] nachbereitet.

## 4. Stellvertretungs- & Übergabematrix im Urlaubs- oder Krankheitsfall

| ID | Primäre Schlüsselrolle | Benannte Vertretung (Fachlich/Technisch) | Zwingende Voraussetzung |
|---|---|---|---|
| **VR-01** | **M. Berger** (Projektleitung) | Stellv. PMO-Leitung Zahlungsverkehr | Zeichnungsbefugnis im Lenkungsausschuss |
| **VR-02** | **K. Lindner** (Incident-Lead) | Benannter 2nd-Level-Schichtleiter Betrieb | Aktive Rolle `kb-incident-lead` ([[iam-rollenkonzept-kernbank]]) |
| **VR-03** | **T. Yilmaz** (Lead-Architektur) | Senior Solution Architect Buchungskern | Vollständige Kenntnis `ADR-001` bis `ADR-010` |
| **VR-04** | **S. Kramer** (Datenschutz/DORA) | Stellv. Informationssicherheits-Beauftragte | Zugang `kb-audit-reader` & HSM-Quorum-Rechte |

Verknüpft mit: [[rfp-kernbank-2026]], [[sla-betriebsmodell]], [[runbook-zahlungslauf]], [[migrationsplan-phase1]], [[budget-kennzahlen-2026]], [[lieferanten-eskalationsmatrix-tier1]], [[krisenkommunikationsplan-kunden-aufsicht]].
