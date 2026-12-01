---
title: Vertragsrahmen · CoreVendor Lizenz, SLA-Bindung & Haftung (Phase 1)
slug: vertrag-corevendor-lizenz-haftung
category: entscheidung
group: Planung & Scope
status: Verbindlich
updated: 07.07.2026
owner: M. Berger
tags: [vertrag, lizenz, corevendor, haftung, escrow, governance]
summary: Verbindliche Vertrags- und Lizenzregelungen mit CoreVendor Finanzsysteme GmbH für den Phase-1-SEPA-Clearing-Adapter inklusive On-Premise-Betrieb, SLA-Bindung und Quellcode-Escrow.
---

# Vertragsrahmen · CoreVendor Lizenz, SLA-Bindung & Haftung (Phase 1)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `LEG-CV-2026` | 1.2 | 07.07.2026 | Verbindlich | M. Berger ([[team-rollen-raci]]) |

Dieser Entscheidungsvermerk fasst die verbindlichen rechtlichen und kaufmännischen Eckpunkte des Projektvertrags zwischen der fiktiven **Nordstern Bank AG** und der **CoreVendor Finanzsysteme GmbH** für Phase 1 von **Kernbank 2026** ([[rfp-kernbank-2026]]) zusammen.

## 1. Lizenzmodell & Bereitstellungsort
- **On-Premise-Nutzungsrecht:** Zeitlich unbefristetes, nicht-ausschließliches Nutzungsrecht für den SEPA-Clearing-Adapter ausschließlich in den bankeigenen Rechenzentren **RZ-Nord** (Primär) und **RZ-Süd** (Warm-Standby) gemäß [[systemlandschaft-ueberblick]].
- **Kein externes Hosting:** Die Software wird vollständig innerhalb der Infrastruktur der Nordstern Bank AG betrieben; eine Auslagerung in externe Rechenzentren Dritter ist vertraglich ausgeschlossen ([[outsourcing-register-dora-art28]]).
- **Test- und Schulungsumgebungen:** Eingeschlossen sind bis zu vier nicht-produktive Umgebungen (Entwicklung, Integration, Lasttest, Schulung), die nach [[datenschutz-leitlinie]] ausschließlich synthetisch befüllt werden.

## 2. Verbindliche SLA-Bindung & Verwerfung früherer Entwürfe

| ID | Vertragsgegenstand | Verbindliche Vertragsklausel (Stand 07.07.2026) | Status früherer Vorab-Notizen |
|---|---|---|---|
| **CV-01** | **Wiederanlaufziel (RTO)** | Verbindliche Unterstützung von **4 Stunden RTO** ([[sla-betriebsmodell]]) | Frühere 6-Stunden-Annahme aus [[lieferanten-mail-notiz]] ausdrücklich verworfen |
| **CV-02** | **Datenverlustgrenze (RPO)** | Maximale RPO von **15 Minuten** über transaktionale Schnittstelle | Verifiziert im [[notfalltest-protokoll-q2]] |
| **CV-03** | **Wartungsfenster** | **Sonntags 02:00 bis 05:00 Uhr** nach mindestens 5 Werktagen Vorankündigung | Montags-Vorschlag aus [[lieferanten-mail-notiz]] gegenstandslos |
| **CV-04** | **Batch-Startfenster** | Unterstützung des nächtlichen **22:00-Uhr-SEPA-Batches** mit Abschluss vor **01:00 Uhr** | 22:30-Uhr-Notiz aus April 2026 ersetzt |
| **CV-05** | **Eskalationsreaktion** | Tier-1/Tier-2-Unterstützung abgestimmt auf **30-Minuten-Eskalation** ([[lieferanten-eskalationsmatrix-tier1]]) | Verbindlich seit 01.07.2026 |

## 3. Haftungsrahmen, Gewährleistung & Quellcode-Escrow
- **Haftungsobergrenze:** Die vertragliche Haftung von CoreVendor für Sach- und Vermögensschäden richtet sich nach dem vereinbarten Jahres-Wartungsentgelt, ausgenommen Vorsatz, grobe Fahrlässigkeit sowie die Verletzung von Schutzrechten Dritter.
- **Mängelgewährleistung:** Kritische Fehler im SEPA-Clearing-Adapter (P1/P2) unterliegen vorrangiger Fehlerbehebung ohne Zusatzvergütung innerhalb des bestehenden Projektbudgets von **1,8 Mio. EUR** ([[budget-kennzahlen-2026]]).
- **Quellcode-Escrow (DORA-Exit):** Der vollständige Quellcode inklusive Build-Skripten und Schnittstellendokumentation liegt bei einem unabhängigen Treuhänder und ermöglicht im Auslösefall einen Eigenbetrieb über die vereinbarte 6-monatige Übergangsfrist ([[lieferanten-bewertung-corevendor]]).
- **Audit- & Prüfrechte (DORA Art. 28):** Die Nordstern Bank AG sowie die zuständige Bankenaufsicht ([[bafin-pruefungsleitfaden-marisk]]) besitzen uneingeschränkte Prüf- und Auskunftsrechte gegenüber dem Adapter-Betrieb.
- **Abgrenzung Phase 2:** Mögliche Erweiterungen für Echtzeit-Zahlungen in [[phase2-ausblick-2027]] sind nicht Teil dieses Vertrags und erfordern eine gesonderte Vergabe im Jahr 2027.

Verknüpft mit: [[lieferanten-bewertung-corevendor]], [[outsourcing-register-dora-art28]], [[sla-betriebsmodell]], [[lieferanten-mail-notiz]], [[lieferanten-eskalationsmatrix-tier1]], [[rfp-kernbank-2026]].
