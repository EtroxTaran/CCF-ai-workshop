---
title: DORA-IKT-Risikorahmen & Kontrollmatrix (Kernbank 2026)
slug: dora-ikt-risikorahmen
category: entscheidung
group: Architektur & Governance
status: Verbindlich
updated: 06.07.2026
owner: S. Kramer
tags: [dora, marisk, compliance, ikt-risiko, governance]
related: [rfp-kernbank-2026, sla-betriebsmodell, notfalltest-protokoll-q2, lieferanten-bewertung-corevendor, audit-trail-revisionssicherheit, outsourcing-register-dora-art28, bafin-pruefungsleitfaden-marisk, krisenkommunikationsplan-kunden-aufsicht]
summary: Zuordnung aller Phase-1-Architektur- und Betriebsmaßnahmen zu den Kontrollzielen von DORA (EU 2022/2554) und BaFin MaRisk AT 7.2.
---

# DORA-IKT-Risikorahmen & Kontrollmatrix (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `COMP-DORA-01` | 1.3 | 06.07.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Dieser Kontrollrahmen übersetzt die regulatorischen Vorgaben aus [[rfp-kernbank-2026]] (DORA EU 2022/2554 sowie BaFin MaRisk AT 7.2) in überprüfbare Nachweise für **Kernbank 2026** und bildet gemeinsam mit [[bafin-pruefungsleitfaden-marisk]] die Grundlage für Abnahmekriterium **K-05** ([[abnahmekriterien-phase1]]).

## 1. DORA-Kontrollmatrix (Phase 1)

| ID | DORA-Säule / Artikel | Projekt-Anforderung | Nachweisdokument |
|---|---|---|---|
| **DR-01** | **IKT-Risikomanagement (Art. 6–9)** | Laufendes Risikoregister & Sicherheitsarchitektur | [[risikoregister-q3]], [[adr-03-api-gateway-mtls]], [[verschluesselungs-standard]], [[adr-010-geheimnisverwaltung-hsm-kms]] |
| **DR-02** | **IKT-Geschäftsfortführung (Art. 11)** | **4 Stunden RTO**, **15 Minuten RPO**, dokumentierter Failover | [[sla-betriebsmodell]], [[runbook-dr-failover]], [[adr-009-multi-region-replikation]] |
| **DR-03** | **Testen der Resilienz (Art. 24–25)** | Halbjährlicher DR-Notfalltest, Pentest & Pilot-Störungsübung | [[notfalltest-protokoll-q2]], [[incident-postmortem-probe-q2]], [[penetrationstest-bericht-q3]] |
| **DR-04** | **IKT-Drittparteienrisiko (Art. 28)** | Informationsregister, Lieferanten-Bewertung & Exit-Plan | [[outsourcing-register-dora-art28]], [[lieferanten-bewertung-corevendor]], [[vertrag-corevendor-lizenz-haftung]] |
| **DR-05** | **Vorfallmeldung & Audit (Art. 17–19)** | Revisionssicheres **12-Monats-Audit-Protokoll** & Meldekette | [[audit-trail-revisionssicherheit]], [[datenschutz-leitlinie]], [[krisenkommunikationsplan-kunden-aufsicht]] |

## 2. Operativer Kontrollzyklus & Nachweispflicht

| ID | Kontroll-Zyklus | Verantwortliche Aktivität | Verknüpftes Runbook / Dokument |
|---|---|---|---|
| **KZ-01** | **Laufend (Nachtbetrieb)** | Schwellenwert-Überwachung (Outbox > **5.000 Events**, Batch < 120 Min.) | [[monitoring-alerting-schwellen]], [[runbook-outbox-stau]] |
| **KZ-02** | **Bei Störung (> 30 Min.)** | Eskalation an **K. Lindner**, Blameless Postmortem & ggf. DORA-Meldung | [[runbook-incident-postmortem-prozess]], [[krisenkommunikationsplan-kunden-aufsicht]] |
| **KZ-03** | **Quartalsweise** | Rezertifizierung IAM-Rollen & Rotation mTLS-Zertifikate | [[iam-rollenkonzept-kernbank]], [[runbook-zertifikatswechsel]] |
| **KZ-04** | **Halbjährlich** | DR-Übung RZ-Nord → RZ-Süd & Prüfung Drittparteien-Register | [[runbook-datenbank-failover-wal-recovery]], [[outsourcing-register-dora-art28]] |

## 3. Abnahme-Bedingung vor Go-Live & Budgetbezug
- Vor dem produktiven Start am **15.10.2026** müssen alle fünf Nachweisfelder (`DR-01` bis `DR-05`) durch **S. Kramer** mit Status „Erfüllt“ im [[abnahmekriterien-phase1]] gezeichnet sein.
- Das zugehörige Budget ist in Arbeitspaket `AP-05 · DORA- & Datenschutz-Audit` (210.000 EUR Plan) in [[budget-kennzahlen-2026]] voll abgedeckt.
- Informelle Vorab-Annahmen aus [[lieferanten-mail-notiz]] werden regulatorisch nicht anerkannt; verbindlich gilt ausschließlich [[vertrag-corevendor-lizenz-haftung]].
- Sämtliche DORA-Evidenzen werden parallel für externe Prüfungen nach [[bafin-pruefungsleitfaden-marisk]] gebündelt vorgehalten und um die Ergebnisse aus [[penetrationstest-bericht-q3]] sowie [[gdpr-loeschkonzept-datenaufbewahrung]] ergänzt.
- Nach Produktivsetzung prüft der [[lenkungsausschuss-protokoll-q3]]-Nachfolgekreis die halbjährliche Aktualisierung des [[outsourcing-register-dora-art28]].

Verknüpft mit: [[rfp-kernbank-2026]], [[sla-betriebsmodell]], [[notfalltest-protokoll-q2]], [[lieferanten-bewertung-corevendor]], [[abnahmekriterien-phase1]], [[outsourcing-register-dora-art28]], [[bafin-pruefungsleitfaden-marisk]].
