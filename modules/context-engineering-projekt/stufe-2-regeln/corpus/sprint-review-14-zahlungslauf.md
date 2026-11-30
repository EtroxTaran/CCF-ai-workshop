---
title: Sprint-Review 14 · SEPA-Zahlungslauf & 2×-Ultimo-Lasttest
slug: sprint-review-14-zahlungslauf
category: dokument
group: Planung & Scope
status: Abgenommen
updated: 28.08.2026
owner: M. Berger
tags: [sprint-review, lasttest, sepa, zahlungslauf, abnahme]
related: [kapazitaetsplanung-2026, sepa-sct-schnittstelle, sepa-sdd-lastschrift, risikoregister-q3]
summary: Ergebnisse aus Sprint 14: Nachweis des 2×-Ultimo-Lasttests (330.000 synthetische Buchungen in 104 Minuten) sowie Abnahme der SCT- und SDD-Adapter.
---

# Sprint-Review 14 · SEPA-Zahlungslauf & 2×-Ultimo-Lasttest

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `SR-KB26-14` | 1.0 | 28.08.2026 | Abgenommen | M. Berger ([[team-rollen-raci]]) |

Zusammenfassung der abgenommenen Liefergegenstände aus Sprint 14 (17.08.–28.08.2026) mit Schwerpunkt auf Durchsatzstabilität für Risiko **R-01** ([[risikoregister-q3]]).

## 1. Abgenommene Inkremente
- **2×-Ultimo-Lasttest bestanden:** Mit 330.000 synthetischen Buchungen aus dem [[testdaten-generator-konzept]] schloss der nächtliche Batch in **104 Minuten** ab — deutlich unter der 120-Minuten-Grenze aus [[kapazitaetsplanung-2026]] und klar vor **01:00 Uhr**.
- **SCT- & SDD-Adapter komplett:** Beide Fachschnittstellen ([[sepa-sct-schnittstelle]] und [[sepa-sdd-lastschrift]]) verarbeiteten Rückläufer, R-Transaktionen und Mandatsprüfungen fehlerfrei.
- **Outbox-Spitze unter Kontrolle:** Maximale Queue-Tiefe während des Lasttests lag bei 1.420 Events — weit unter der **5.000-Events-Alarmschwelle** ([[runbook-outbox-stau]]).

## 2. Offene Übergabe an Sprint 15
- Finalisierung des Hash-Vergleichsmoduls für die 14-tägige Dual-Write-Phase (dokumentiert in [[sprint-review-15-dual-write]]).

Verknüpft mit: [[kapazitaetsplanung-2026]], [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]], [[sprint-review-15-dual-write]], [[risikoregister-q3]].
