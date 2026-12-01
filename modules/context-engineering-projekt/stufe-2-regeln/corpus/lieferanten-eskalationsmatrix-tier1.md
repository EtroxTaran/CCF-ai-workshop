---
title: Runbook · Lieferanten-Eskalationsmatrix (Tier 1–3 · CoreVendor)
slug: lieferanten-eskalationsmatrix-tier1
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 29.08.2026
owner: M. Berger
tags: [runbook, lieferant, eskalation, tier-1, corevendor, sla]
summary: Verbindliche Eskalationsmatrix gegenüber CoreVendor Finanzsysteme GmbH für Phase 1 mit Reaktionszeiten unterhalb der 30-Minuten-Eskalation und des 4-Stunden-RTO.
---

# Runbook · Lieferanten-Eskalationsmatrix (Tier 1–3 · CoreVendor)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-VEND-ESC` | 1.2 | 29.08.2026 | Freigegeben | M. Berger ([[team-rollen-raci]]) |

Dieses Runbook regelt die operative Störungseskalation an den Software-Lieferanten **CoreVendor Finanzsysteme GmbH** (SEPA-Clearing-Adapter, `TP-01` im [[outsourcing-register-dora-art28]]) auf Basis des verbindlichen Vertrags [[vertrag-corevendor-lizenz-haftung]] und des [[sla-betriebsmodell]].

## 1. Verbindliche Eskalationsstufen & Reaktionszeiten

| ID | Eskalationsstufe | Auslöser | Meldeweg & Ansprechstelle | Verbindliche Reaktionszeit | Interne Verantwortung |
|---|---|---|---|---|---|
| **LE-01** | **Tier 1 · Service-Hotline (24/7)** | Störung im SEPA-Clearing-Adapter, Batch-Abbruch (P1) | Verschlüsseltes Partner-Portal + 24/7-Notfallnummer | **<= 15 Minuten** Rückruf an Bereitschaft | Betrieb / [[service-desk-uebergabe]] |
| **LE-02** | **Tier 2 · Produkt-Engineering** | Ungelöste P1-Störung ab **30 Minuten** oder `replay_outbox --dry-run` Fehler | Direkte Zuschaltung in Incident-Brücke | **<= 30 Minuten** nach Eskalation | **K. Lindner** & **T. Yilmaz** |
| **LE-03** | **Tier 3 · Vendor-Management & Architektur** | Drohende Verletzung **4 Stunden RTO** oder wiederholter P1/P2-Ausfall | Management-Konferenz mit CoreVendor-Lieferleitung | **<= 60 Minuten** | **M. Berger** & **S. Kramer** |

## 2. Technische Regeln bei Lieferanten-Unterstützung
- **Kein ungeprüfter Fernzugriff:** Da CoreVendor-Software ausschließlich in **RZ-Nord** und **RZ-Süd** läuft ([[systemlandschaft-ueberblick]]), erhält der Lieferant keinerlei dauerhaften Remote-Zugang. Im Störfall erfolgen Diagnose-Sitzungen ausschließlich begleitet nach [[iam-rollenkonzept-kernbank]] im Vier-Augen-Prinzip.
- **Keine Produktivdaten in Support-Tickets:** Log-Auszüge für CoreVendor durchlaufen vor dem Versand die Maskierungsregeln aus [[datenschutz-leitlinie]] (nur `batch_run_id`, `vorgaenge_id` und Fehlercodes, null IBANs).
- **Einhaltung des Runbook-Vorrangs:** Auch bei eingeschaltetem Tier-2-Support führt das interne Betriebsteam vor jedem Eingriff verpflichtend `replay_outbox --dry-run` aus ([[runbook-zahlungslauf]]).
- **Nachbereitung:** Jede Tier-2/Tier-3-Einschaltung fließt anschließend als Nachweis in das [[runbook-incident-postmortem-prozess]] und das **12-Monats-Audit-Protokoll** ([[audit-trail-revisionssicherheit]]).

## 3. Abgrenzung zu historischen Vorab-Notizen & Übergabe-Checkliste
- Diese Matrix ersetzt endgültig die informellen Kontakt- und Zeitannahmen aus der frühen E-Mail-Notiz [[lieferanten-mail-notiz]] (Stand 14.04.2026).
- In der zweiwöchigen [[hypercare-schichtplan-oktober-2026]] (15.10.–29.10.2026) stellt CoreVendor zusätzlich einen dedizierten Bereitschafts-Ingenieur für das nächtliche **22:00-Uhr-Fenster** ab.

| ID | Pflichtangabe bei Ticket-Eröffnung | Beispiel / Format | Zweck |
|---|---|---|---|
| **TI-01** | **`batch_run_id` & Zeitstempel (UTC)** | `batch_20261015_2200` | Eindeutige Korrelation mit [[adr-05-observability-telemetry]] |
| **TI-02** | **Ergebnis `replay_outbox --dry-run`** | `0 Duplikate, 5.420 pending` | Nachweis der bisherigen Eigen-Diagnose ([[runbook-outbox-stau]]) |
| **TI-03** | **Verbleibendes RTO-Restbudget** | Referenz auf **4 Stunden RTO** ([[sla-betriebsmodell]]) | Priorisierung bei Tier-2/Tier-3-Zuschaltung |
| **TI-04** | **PII-Freigabe-Prüfung** | Bestätigung: keine Klartext-IBANs enthalten | Einhaltung [[datenschutz-leitlinie]] & [[outsourcing-register-dora-art28]] |

Verknüpft mit: [[vertrag-corevendor-lizenz-haftung]], [[lieferanten-bewertung-corevendor]], [[outsourcing-register-dora-art28]], [[sla-betriebsmodell]], [[hypercare-schichtplan-oktober-2026]], [[krisenkommunikationsplan-kunden-aufsicht]].
