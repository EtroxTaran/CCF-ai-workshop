---
title: Lenkungsausschuss-Protokoll Q2 2026 (Meilenstein-Review)
slug: lenkungsausschuss-protokoll-q2
category: entscheidung
group: Planung & Scope
status: Verabschiedet
updated: 30.06.2026
owner: M. Berger
tags: [lenkungsausschuss, protokoll, q2, beschluss, steuerung]
related: [meeting-notiz-kickoff, change-request-01-batch-puffer, incident-postmortem-probe-q2, sla-betriebsmodell, vertrag-corevendor-lizenz-haftung, lenkungsausschuss-protokoll-q3]
summary: Beschlussprotokoll des Q2-Lenkungsausschusses: Verabschiedung des finalen SLA v3.0 (4 Stunden RTO), Freigabe CR-01 und Bestätigung Go-Live 15.10.2026.
---

# Lenkungsausschuss-Protokoll Q2 2026 (Meilenstein-Review)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `LA-KB26-Q2` | 1.0 | 30.06.2026 | Verabschiedet | M. Berger ([[team-rollen-raci]]) |

Reguläre Quartalssitzung des Lenkungsausschusses für **Kernbank 2026** als Fortschreibung von [[meeting-notiz-kickoff]]. Teilnehmer: **M. Berger**, **K. Lindner**, **T. Yilmaz**, **S. Kramer** sowie die fiktive Bereichsleitung Zahlungsverkehr der Nordstern Bank AG.

## 1. Gefasste Beschlüsse
1. **Finales SLA v3.0 bestätigt:** Das Betriebsmodell mit **4 Stunden RTO**, **15 Minuten RPO** und Wartungsfenster **Sonntags 02:00–05:00 Uhr** ([[sla-betriebsmodell]]) wird zum 01.07.2026 verbindlich in Kraft gesetzt; frühere Lieferanten-Entwürfe ([[lieferanten-mail-notiz]]) gelten ausdrücklich als überholt.
2. **Freigabe CR-01 (Batch-Puffer):** Nach Vorstellung des [[incident-postmortem-probe-q2]] genehmigt das Gremium [[change-request-01-batch-puffer]] (+15.000 EUR auf AP-02). Die Finanzierung erfolgt budgetneutral aus `AP-06` ([[budget-kennzahlen-2026]]).
3. **Scope-Disziplin Phase 1:** Der Ausschuss bekräftigt, dass neue **Endkunden-Apps** sowie SEPA Instant Payment ([[phase2-ausblick-2027]]) unverändert außerhalb von Phase 1 bleiben ([[rfp-kernbank-2026]]).
4. **Vertrags- & KI-Leitplanken:** Der Abschluss des verbindlichen Lizenzvertrags mit CoreVendor ([[vertrag-corevendor-lizenz-haftung]]) sowie die arbeitnehmerseitige Rahmenregelung [[betriebsrat-mitbestimmung-ki-einsatz]] werden zustimmend zur Kenntnis genommen.

## 2. Ampelstatus & Kennzahlen per Ende Q2

| ID | Steuerungsdimension | Status Q2 | Begründung / Kernwert | Nächster Meilenstein |
|---|---|---|---|---|
| **Q2-01** | **Terminplan** | Grün | Go-Live **15.10.2026** planmäßig ([[migrationsplan-phase1]]) | Q2-DR-Übung am 12.07.2026 ([[notfalltest-protokoll-q2]]) |
| **Q2-02** | **Budget** | Grün | Gesamtbudget **1,8 Mio. EUR** inkl. CR-01 eingehalten | Q3-Controlling-Abschluss ([[budget-kennzahlen-2026]]) |
| **Q2-03** | **Risiken (R-01..R-03)** | Gelb | Fokus auf Lasttest **R-01** und Testdaten-Generator **R-03** | Abnahme Sprint 14 & Tag -21 ([[risikoregister-q3]]) |
| **Q2-04** | **Compliance & DORA** | Grün | DORA-Kontrollmatrix & WORM-Konzept freigegeben | Vorab-Audit nach [[bafin-pruefungsleitfaden-marisk]] |

## 3. Arbeitsaufträge für Q3 2026 & Risikosteuerung
- **K. Lindner:** Durchführung der Katastrophenfall-Übung RZ-Nord → RZ-Süd im Wartungsfenster (**Sonntags 02:00–05:00 Uhr**, [[runbook-dr-failover]]) sowie Nachweis des 2×-Ultimo-Lasttests ([[performance-benchmark-lasttest-100k]]).
- **S. Kramer:** Erstellung des DORA Art. 28 Drittparteien-Registers ([[outsourcing-register-dora-art28]]), Finalisierung des DSGVO-Löschkonzepts ([[gdpr-loeschkonzept-datenaufbewahrung]]) und Beauftragung des externen Q3-Penetrationstests ([[penetrationstest-bericht-q3]]).
- **T. Yilmaz:** Finalisierung der ADRs für Idempotenz, Multi-RZ-Replikation und HSM/KMS ([[adr-008-idempotenz-duplikatpruefung]], [[adr-009-multi-region-replikation]], [[adr-010-geheimnisverwaltung-hsm-kms]]).
- **M. Berger:** Vorbereitung der Go/No-Go-Matrix ([[abnahmekriterien-phase1]]) sowie Koordination von CR-02 ([[change-request-02-reporting-export]]) für das Q3-Review im [[lenkungsausschuss-protokoll-q3]].

Verknüpft mit: [[meeting-notiz-kickoff]], [[sla-betriebsmodell]], [[change-request-01-batch-puffer]], [[incident-postmortem-probe-q2]], [[lenkungsausschuss-protokoll-q3]], [[vertrag-corevendor-lizenz-haftung]], [[betriebsrat-mitbestimmung-ki-einsatz]].
