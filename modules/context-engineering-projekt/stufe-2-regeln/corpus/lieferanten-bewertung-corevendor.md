---
title: Lieferanten-Bewertung · CoreVendor Finanzsysteme GmbH (DORA)
slug: lieferanten-bewertung-corevendor
category: dokument
group: Planung & Scope
status: Geprüft
updated: 11.08.2026
owner: M. Berger
tags: [lieferant, dora, drittpartei, governance, exit-plan]
related: [dora-ikt-risikorahmen, lieferanten-mail-notiz, sla-betriebsmodell, rfp-kernbank-2026, outsourcing-register-dora-art28, vertrag-corevendor-lizenz-haftung, lieferanten-eskalationsmatrix-tier1]
summary: DORA-konforme Drittparteien-Bewertung des fiktiven Software-Lieferanten CoreVendor Finanzsysteme GmbH inklusive Exit-Strategie und Abgrenzung zur April-Mail.
---

# Lieferanten-Bewertung · CoreVendor Finanzsysteme GmbH (DORA)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `VEND-CV-01` | 1.2 | 11.08.2026 | Geprüft | M. Berger ([[team-rollen-raci]]) |

Formale IKT-Drittparteien-Bewertung nach DORA Art. 28 ([[dora-ikt-risikorahmen]], geführt als `TP-01` im [[outsourcing-register-dora-art28]]) für den fiktiven Komponenten-Lieferanten **CoreVendor Finanzsysteme GmbH** (Lieferung des SEPA-Clearing-Adapters in Phase 1).

## 1. Bewertungs-Ergebnis (Gesamtstatus: Zugelassen mit Auflagen)

| ID | Prüfbereich | Bewertung | Befund / Auflage |
|---|---|---|---|
| **LB-01** | **Informationssicherheit (ISO 27001)** | Erfüllt | Aktuelles Zertifikat geprüft durch **S. Kramer**; keine Klartext-PII in Support-Prozessen |
| **LB-02** | **SLA-Ausrichtung** | Erfüllt (nach Korrektur) | Verbindliche Anerkennung von **4 Stunden RTO**, **15 Minuten RPO** & Sonntagswartung ([[sla-betriebsmodell]]) |
| **LB-03** | **Quellcode-Escrow & Exit-Plan** | Erfüllt | Hinterlegung im Treuhand-Depot; Eigenbetrieb durch Nordstern Bank AG innerhalb von 6 Monaten möglich |
| **LB-04** | **Eskalationsfähigkeit (Tier 1–3)** | Erfüllt | Verbindliche Reaktionszeiten in [[lieferanten-eskalationsmatrix-tier1]] festgelegt |
| **LB-05** | **Kommunikations-Hygiene** | Auflage aktiv | Vorläufige Mail-Entwürfe wie [[lieferanten-mail-notiz]] besitzen keinerlei Vertragsbindung |

## 2. Klarstellung zu veralteten Lieferanten-Entwürfen & Betriebsort
- Abweichende Annahmen aus dem frühen E-Mail-Entwurf vom 14.04.2026 ([[lieferanten-mail-notiz]]) wurden schriftlich zurückgewiesen und durch das finale [[sla-betriebsmodell]] (v3.0, 01.07.2026) sowie den Vertrag [[vertrag-corevendor-lizenz-haftung]] ersetzt.
- Der Betrieb erfolgt vollständig On-Premise in den bankeigenen Rechenzentren **RZ-Nord** und **RZ-Süd** ([[systemlandschaft-ueberblick]]); externe Hosting- oder Dritt-Infrastruktur findet nicht statt.
- Die Bereitstellung des SEPA-Adapters ist vollständig über Arbeitspaket `AP-01` im Phase-1-Budget (**1,8 Mio. EUR**, [[budget-kennzahlen-2026]]) abgedeckt.

## 3. Operative Pflichten vor & nach Go-Live
- **Hypercare-Absicherung:** Vom 15.10. bis 29.10.2026 stellt CoreVendor einen dedizierten Bereitschafts-Ingenieur für das nächtliche **22:00-Uhr-Fenster** ([[hypercare-schichtplan-oktober-2026]]).
- **Zugriffskontrolle:** Im Störfall erhält CoreVendor ausschließlich begleiteten Diagnose-Zugang nach [[iam-rollenkonzept-kernbank]] im Vier-Augen-Prinzip; jede Aktivität wird **12 Monate** im WORM-Speicher dokumentiert ([[audit-trail-revisionssicherheit]]).
- **Jährliche Neubewertung:** Der Lieferanten-Review wiederholt sich jährlich im Rahmen von [[bafin-pruefungsleitfaden-marisk]] inklusive Prüfung der Escrow-Aktualität.

## 4. DORA Art. 28 Exit- & Kontinuitäts-Checkliste

| ID | Exit- & Resilienz-Prüfpunkt | Nachweis / Frist | Verantwortlich |
|---|---|---|---|
| **EX-C1** | **Quellcode-Escrow Vollständigkeit** | Build-Skripte & Doku im Treuhand-Depot hinterlegt | **M. Berger** & **T. Yilmaz** |
| **EX-C2** | **Eigenbetriebs-Fähigkeit** | Übernahme durch internes Team innerhalb von 6 Monaten möglich | [[outsourcing-register-dora-art28]] |
| **EX-C3** | **Subunternehmer-Kontrolle** | Keine ungenehmigte Weiterverlagerung von Adapter-Wartung | **S. Kramer** |
| **EX-C4** | **Eskalations-Probe** | Verifizierte Meldekette nach [[lieferanten-eskalationsmatrix-tier1]] | **K. Lindner** |

Verknüpft mit: [[dora-ikt-risikorahmen]], [[lieferanten-mail-notiz]], [[sla-betriebsmodell]], [[rfp-kernbank-2026]], [[systemlandschaft-ueberblick]], [[outsourcing-register-dora-art28]], [[vertrag-corevendor-lizenz-haftung]].
