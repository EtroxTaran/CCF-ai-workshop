---
title: Change Request CR-01 · Erhöhung der SEPA-Batch-Parallelität
slug: change-request-01-batch-puffer
category: entscheidung
group: Planung & Scope
status: Genehmigt
updated: 30.06.2026
owner: M. Berger
tags: [change-request, cr-01, batch, budget, ap-02]
related: [budget-kennzahlen-2026, lenkungsausschuss-protokoll-q2, kapazitaetsplanung-2026, incident-postmortem-probe-q2]
summary: Genehmigter Change Request CR-01: Ausbau der SEPA-Worker von 8 auf 12 Instanzen mit +15.000 EUR auf AP-02 (budgetneutral über AP-06).
---

# Change Request CR-01 · Erhöhung der SEPA-Batch-Parallelität

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `CR-KB26-01` | 1.0 | 30.06.2026 | Genehmigt | M. Berger ([[team-rollen-raci]]) |

## 1. Änderungsanlass
Aus dem [[incident-postmortem-probe-q2]] und der [[kapazitaetsplanung-2026]] ergab sich der Bedarf, die parallele Verarbeitungs-Kapazität des SEPA-Batch-Gateways von 8 auf 12 Worker zu erhöhen, um auch bei 2×-Monatsultimo-Lastspitzen (Risiko **R-01** im [[risikoregister-q3]]) sicher unter 120 Minuten Laufzeit zu bleiben.

## 2. Auswirkung auf Budget, Termin & Architektur
- **Kostenwirkung:** **+15.000 EUR** Mehraufwand in Arbeitspaket `AP-02 · Dual-Write & Cutover` (erfasst in [[budget-kennzahlen-2026]]).
- **Finanzierung:** Vollständige Deckung aus der zweckgebundenen Risiko-Reserve `AP-06`; das Gesamtbudget Phase 1 bleibt unverändert bei **1,8 Mio. EUR**.
- **Terminwirkung:** Keine Verschiebung des Go-Live am **15.10.2026**.
- **Erfolgsnachweis:** Im [[sprint-review-14-zahlungslauf]] mit 104 Minuten Laufzeit bei 330.000 Buchungen erfolgreich bestätigt.

## 3. Gremienfreigabe
- Genehmigt im [[lenkungsausschuss-protokoll-q2]] am 30.06.2026 durch **M. Berger** und die Bereichsleitung.

Verknüpft mit: [[budget-kennzahlen-2026]], [[lenkungsausschuss-protokoll-q2]], [[kapazitaetsplanung-2026]], [[incident-postmortem-probe-q2]], [[sprint-review-14-zahlungslauf]].
