---
title: DORA Art. 28 · Informationsregister IKT-Drittparteien (Kernbank 2026)
slug: outsourcing-register-dora-art28
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 24.08.2026
owner: M. Berger
tags: [dora, outsourcing, art28, register, drittpartei, lieferant]
summary: Vollständiges Informationsregister nach DORA Art. 28 für alle kritischen und unterstützenden IKT-Drittparteien in Phase 1 inklusive Exit-Strategien und Subunternehmer-Prüfung.
---

# DORA Art. 28 · Informationsregister IKT-Drittparteien (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `COMP-DORA-28` | 1.1 | 24.08.2026 | Verbindlich | M. Berger ([[team-rollen-raci]]) |

Gemäß Verordnung (EU) 2022/2554 (**DORA Art. 28**) sowie [[dora-ikt-risikorahmen]] führt die fiktive **Nordstern Bank AG** für das Projekt **Kernbank 2026** ein strukturiertes Informationsregister sämtlicher vertraglichen Vereinbarungen über die Nutzung von IKT-Dienstleistungen. Das Projekt wird vollständig in den bankeigenen Rechenzentren **RZ-Nord** und **RZ-Süd** betrieben ([[systemlandschaft-ueberblick]]); externe Hosting- oder Infrastrukturbetreiber bestehen nicht.

## 1. Register der IKT-Drittparteien (Phase 1)

| ID | Dienstleister (Fiktiv) | Leistungsumfang | Kritikalität | Vertrag / SLA-Bindung | Exit-Frist |
|---|---|---|---|---|---|
| **TP-01** | **CoreVendor Finanzsysteme GmbH** | SEPA-Clearing-Adapter (On-Premise in RZ-Nord/RZ-Süd) | Kritisch / Wichtig | [[vertrag-corevendor-lizenz-haftung]], [[sla-betriebsmodell]] (4h RTO / 15m RPO) | 6 Monate (Quellcode-Escrow) |
| **TP-02** | **Helios HSM-Technik AG** | Wartung & Firmware-Support der bankeigenen HSM-Cluster | Kritisch / Wichtig | [[adr-010-geheimnisverwaltung-hsm-kms]], [[verschluesselungs-standard]] | 9 Monate (Standard-PKCS#11) |
| **TP-03** | **CertTrust PKI-Services GmbH** | Interne Sub-CA-Auditierung & CRL-Prüfwerkzeuge | Unterstützend | [[adr-03-api-gateway-mtls]], [[runbook-zertifikatswechsel]] | 3 Monate (Eigenbetrieb) |
| **TP-04** | **SecAudit Prüfgesellschaft mbH** | Einmaliger externer Penetrationstest Q3 2026 | Unterstützend (ohne Produktivzugang) | [[penetrationstest-bericht-q3]], [[datenschutz-leitlinie]] | Einmalauftrag (abgeschlossen) |

## 2. Subunternehmer- & Konzentrationsrisiko-Prüfung

Für jede kritische Drittpartei prüft **S. Kramer** gemeinsam mit **M. Berger** halbjährlich folgende Pflichtkriterien:
1. **Keine ungenehmigte Weiterverlagerung:** CoreVendor darf Wartungsarbeiten am SEPA-Clearing-Adapter nicht ohne schriftliche Vorabgenehmigung durch die Nordstern Bank AG an Unterauftragnehmer delegieren.
2. **Kein produktiver Fernzugriff ohne Begleitung:** Diagnosen im Fehlerfall erfolgen ausschließlich nach [[iam-rollenkonzept-kernbank]] über protokollierte Sitzungen im Vier-Augen-Prinzip und werden **12 Monate** im WORM-Speicher festgehalten ([[audit-trail-revisionssicherheit]]).
3. **Verbindlichkeit der Eskalationswege:** Die Reaktionszeiten von CoreVendor folgen ausschließlich [[lieferanten-eskalationsmatrix-tier1]] — informelle frühere Entwürfe wie [[lieferanten-mail-notiz]] besitzen keinerlei Gültigkeit.

## 3. Ausstiegsszenarien (Exit-Strategie nach DORA Art. 28 Abs. 8)

| ID | Ausstiegs-Trigger | Geplante Maßnahme | Verantwortlich | Prüfintervall |
|---|---|---|---|---|
| **EX-01** | **Schwerwiegende SLA-Verletzung** | Aktivierung Treuhand-Quellcode-Escrow & Übernahme durch internes Team | M. Berger & T. Yilmaz | Jährliche Depot-Prüfung |
| **EX-02** | **Insolvenz / Kontrollverlust** | Einfrieren automatischer Updates, Weiterbetrieb in RZ-Nord/RZ-Süd | K. Lindner & S. Kramer | Sofort bei Auslöser |
| **EX-03** | **Regulatorische Anordnung** | Umstellung auf interne Eigenentwicklung über Treuhand-Codebasis | M. Berger | Jährlicher Lenkungsausschuss-Review |

## 4. BaFin-Anzeigepflichten & Budgetabdeckung
- Die Anzeige wesentlicher IKT-Auslagerungen an die Aufsicht erfolgt nach [[bafin-pruefungsleitfaden-marisk]] vor dem produktiven Go-Live am **15.10.2026**.
- Alle Prüf- und Registeraufwände sind über Arbeitspaket `AP-05 · DORA- & Datenschutz-Audit` ([[budget-kennzahlen-2026]]) abgedeckt.

Verknüpft mit: [[dora-ikt-risikorahmen]], [[lieferanten-bewertung-corevendor]], [[vertrag-corevendor-lizenz-haftung]], [[lieferanten-eskalationsmatrix-tier1]], [[bafin-pruefungsleitfaden-marisk]], [[adr-010-geheimnisverwaltung-hsm-kms]].
