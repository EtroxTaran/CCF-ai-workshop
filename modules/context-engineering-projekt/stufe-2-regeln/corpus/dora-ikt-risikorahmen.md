---
title: DORA-IKT-Risikorahmen & Kontrollmatrix (Kernbank 2026)
slug: dora-ikt-risikorahmen
category: entscheidung
group: Architektur & Governance
status: Verbindlich
updated: 06.07.2026
owner: S. Kramer
tags: [dora, marisk, compliance, ikt-risiko, governance]
related: [rfp-kernbank-2026, sla-betriebsmodell, notfalltest-protokoll-q2, lieferanten-bewertung-corevendor, audit-trail-revisionssicherheit]
summary: Zuordnung aller Phase-1-Architektur- und Betriebsmaßnahmen zu den Kontrollzielen von DORA (EU 2022/2554) und BaFin MaRisk AT 7.2.
---

# DORA-IKT-Risikorahmen & Kontrollmatrix (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `COMP-DORA-01` | 1.3 | 06.07.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Dieser Kontrollrahmen übersetzt die regulatorischen Vorgaben aus [[rfp-kernbank-2026]] (DORA EU 2022/2554 sowie BaFin MaRisk AT 7.2) in überprüfbare Nachweise für **Kernbank 2026**.

## 1. DORA-Kontrollmatrix (Phase 1)

| DORA-Säule / Artikel | Projekt-Anforderung | Nachweisdokument |
|---|---|---|
| **IKT-Risikomanagement (Art. 6–9)** | Laufendes Risikoregister & Sicherheitsarchitektur | [[risikoregister-q3]], [[adr-03-api-gateway-mtls]], [[verschluesselungs-standard]] |
| **IKT-Geschäftsfortführung (Art. 11)** | **4 Stunden RTO**, **15 Minuten RPO**, dokumentierter Failover | [[sla-betriebsmodell]], [[runbook-dr-failover]] |
| **Testen der Resilienz (Art. 24–25)** | Halbjährlicher DR-Notfalltest & Pilot-Störungsübung | [[notfalltest-protokoll-q2]], [[incident-postmortem-probe-q2]] |
| **IKT-Drittparteienrisiko (Art. 28)** | Strukturierte Lieferanten-Bewertung & Exit-Plan | [[lieferanten-bewertung-corevendor]] |
| **Vorfallmeldung & Audit (Art. 17–19)** | Revisionssicheres **12-Monats-Audit-Protokoll** & Meldekette | [[audit-trail-revisionssicherheit]], [[datenschutz-leitlinie]] |

## 2. Abnahme-Bedingung vor Go-Live
- Vor dem produktiven Start am **15.10.2026** müssen alle fünf Nachweisfelder durch **S. Kramer** mit Status „Erfüllt“ im [[abnahmekriterien-phase1]] gezeichnet sein.
- Das zugehörige Budget ist in Arbeitspaket `AP-05 · DORA- & Datenschutz-Audit` (210.000 EUR Plan) in [[budget-kennzahlen-2026]] voll abgedeckt.

Verknüpft mit: [[rfp-kernbank-2026]], [[sla-betriebsmodell]], [[notfalltest-protokoll-q2]], [[lieferanten-bewertung-corevendor]], [[abnahmekriterien-phase1]].
