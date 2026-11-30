---
title: Roadmap-Ausblick · Kernbank Phase 2 (2027)
slug: phase2-ausblick-2027
category: dokument
group: Planung & Scope
status: Entwurf
updated: 28.09.2026
owner: M. Berger
tags: [roadmap, phase-2, 2027, sepa-instant, ausblick]
related: [rfp-kernbank-2026, sepa-sct-schnittstelle, lenkungsausschuss-protokoll-q2, budget-kennzahlen-2026]
summary: Strategischer Ausblick auf Phase 2 (ab Q1 2027): Geplante Erweiterung um SEPA Instant Payment (SCT Inst) und API-Bankingschnittstellen nach Stabilisierung von Phase 1.
---

# Roadmap-Ausblick · Kernbank Phase 2 (2027)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ROAD-KB27-P2` | 0.9 | 28.09.2026 | Entwurf (Vorstudie) | M. Berger ([[team-rollen-raci]]) |

Dieses Dokument skizziert die geplanten Ausbaustufen **nach** dem erfolgreichen Go-Live von Phase 1 am **15. Oktober 2026** ([[rfp-kernbank-2026]]). Sämtliche Inhalte von Phase 2 unterliegen einer gesonderten Budget- und Ausschreibungsfreigabe im Q1 2027.

## 1. Geplante Themenfelder für Phase 2 (2027)
1. **SEPA Instant Payment (SCT Inst):** Echtzeit-Einzelüberweisungen mit einer Ziel-Verarbeitungszeit unter 10 Sekunden rund um die Uhr (24/7) auf Basis der bestehenden Event-Architektur ([[architektur-entscheidung-01]]).
2. **ISO 20022 Echtzeit-Kontoinformationen (camt.054):** Automatisierte Benachrichtigungen für Firmenkunden über Zahlungseingänge.
3. **Erweiterung der Meldewesen-Automatisierung:** Ausbau des Adapters [[bafin-meldewesen-schnittstelle]] um Intraday-Liquiditätskennzahlen.

## 2. Klare Abgrenzung zu Phase 1
- Alle genannten Phase-2-Vorhaben sind ausdrücklich **kein** Bestandteil des laufenden Phase-1-Budgets von **1,8 Mio. EUR** ([[budget-kennzahlen-2026]]).
- Neue Endkunden-Apps sowie Wertpapier- und Devisenabwicklung bleiben gemäß [[rfp-kernbank-2026]] und [[lenkungsausschuss-protokoll-q2]] weiterhin gesonderten Fachprojekten vorbehalten.

Verknüpft mit: [[rfp-kernbank-2026]], [[sepa-sct-schnittstelle]], [[lenkungsausschuss-protokoll-q2]], [[budget-kennzahlen-2026]], [[architektur-entscheidung-01]].
