---
title: Roadmap-Ausblick · Kernbank Phase 2 (2027)
slug: phase2-ausblick-2027
category: dokument
group: Planung & Scope
status: Entwurf (Vorstudie)
updated: 28.09.2026
owner: M. Berger
tags: [roadmap, phase-2, 2027, sepa-instant, ausblick]
related: [rfp-kernbank-2026, sepa-sct-schnittstelle, lenkungsausschuss-protokoll-q2, budget-kennzahlen-2026, architektur-entscheidung-01, api-katalog-sepa-openbanking, barrierefreiheit-bfsg-pruefbericht]
summary: Strategischer Ausblick auf Phase 2 (ab Q1 2027): Geplante Erweiterung um SEPA Instant Payment (SCT Inst) und API-Bankingschnittstellen nach Stabilisierung von Phase 1.
---

# Roadmap-Ausblick · Kernbank Phase 2 (2027)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ROAD-KB27-P2` | 0.9 | 28.09.2026 | Entwurf (Vorstudie) | M. Berger ([[team-rollen-raci]]) |

Dieses Dokument skizziert die geplanten Ausbaustufen **nach** dem erfolgreichen Go-Live von Phase 1 am **15. Oktober 2026** ([[rfp-kernbank-2026]]) und der anschließenden zweiwöchigen Hypercare-Phase ([[hypercare-schichtplan-oktober-2026]]). Sämtliche Inhalte von Phase 2 unterliegen einer gesonderten Budget- und Ausschreibungsfreigabe im Q1 2027.

## 1. Geplante Themenfelder für Phase 2 (2027)

| ID | Themenfeld Phase 2 | Zielsetzung & Fachbezug | Phase-1-Vorleistung |
|---|---|---|---|
| **P2-01** | **SEPA Instant Payment (SCT Inst)** | Echtzeit-Einzelüberweisungen rund um die Uhr (24/7) | Asynchrones Outbox-Muster ([[architektur-entscheidung-01]]) & Idempotenz ([[adr-008-idempotenz-duplikatpruefung]]) |
| **P2-02** | **ISO 20022 Echtzeit-Kontoinformation (`camt.054`)** | Automatisierte Benachrichtigungen für Firmenkunden | Event-Schema-Registry ([[event-schema-registry-outbox]]) |
| **P2-03** | **API-Banking & Open-Banking-Schnittstellen** | Geprüfte externe Schnittstellenöffnung nach PSD2-Vorgaben | Internes mTLS-API-Gateway ([[adr-03-api-gateway-mtls]], [[api-katalog-sepa-openbanking]]) |
| **P2-04** | **Intraday-Meldewesen-Automatisierung** | Ausbau von [[bafin-meldewesen-schnittstelle]] um Intraday-Liquidität | SHA-256-Kettenhash & `melde-eod-v2.xsd` ([[change-request-02-reporting-export]]) |

## 2. Klare Abgrenzung zu Phase 1 (Budget & Scope)
- Alle genannten Phase-2-Vorhaben sind ausdrücklich **kein** Bestandteil des laufenden Phase-1-Budgets von **1,8 Mio. EUR** ([[budget-kennzahlen-2026]]) und greifen nicht in den stabilen Produktivbetrieb des nächtlichen **22:00-Uhr-SEPA-Batches** ein.
- Neue **Endkunden-Apps** sowie Wertpapier- und Devisenabwicklung bleiben gemäß [[rfp-kernbank-2026]] und [[lenkungsausschuss-protokoll-q2]] weiterhin gesonderten Fachprojekten vorbehalten.
- Künftige kundennahe Masken bauen auf den Vorgaben des [[barrierefreiheit-bfsg-pruefbericht]] (WCAG 2.1 AA / BFSG) auf.

## 3. Vorbedingungen & Governance-Checkliste für Phase 2 (Q1 2027)
1. Erfolgreicher Abschluss der [[hypercare-schichtplan-oktober-2026]]-Phase und mindestens zwei stabile Monatsultimo-Läufe im Regelbetrieb.
2. Turnusmäßiger Penetrationstest für geplante externe Endpunkte in Erweiterung von [[penetrationstest-bericht-q3]].
3. Aktualisierung des DORA Art. 28 Drittparteien-Registers ([[outsourcing-register-dora-art28]]) sowie Überprüfung der HSM-/KMS-Kapazitäten ([[adr-010-geheimnisverwaltung-hsm-kms]]).

| ID | Vorbereitungs-Check Phase 2 | Zuständige Rolle | Abhängiges Phase-1-Artefakt |
|---|---|---|---|
| **PA-01** | **Auswertung Monatsultimo-Laufzeiten** | **K. Lindner** | [[kapazitaetsplanung-2026]], [[performance-benchmark-lasttest-100k]] |
| **PA-02** | **Architektur-Erweiterung auf 24/7-Betrieb** | **T. Yilmaz** | [[adr-009-multi-region-replikation]], [[adr-008-idempotenz-duplikatpruefung]] |
| **PA-03** | **DSGVO-, BaFin- & BFSG-Vorprüfung** | **S. Kramer** | [[gdpr-loeschkonzept-datenaufbewahrung]], [[bafin-pruefungsleitfaden-marisk]] |
| **PA-04** | **Gesonderte Budget- & RFP-Ausschreibung** | **M. Berger** | [[rfp-kernbank-2026]], [[budget-kennzahlen-2026]] |

Verknüpft mit: [[rfp-kernbank-2026]], [[sepa-sct-schnittstelle]], [[lenkungsausschuss-protokoll-q2]], [[budget-kennzahlen-2026]], [[architektur-entscheidung-01]], [[api-katalog-sepa-openbanking]], [[barrierefreiheit-bfsg-pruefbericht]].
