---
title: Barrierefreiheits-Prüfbericht · BFSG & WCAG 2.1 AA (Interne Masken)
slug: barrierefreiheit-bfsg-pruefbericht
category: dokument
group: Planung & Scope
status: Geprüft
updated: 14.09.2026
owner: M. Berger
tags: [bfsg, barrierefreiheit, wcag, bitv, qualitaet, fachbereich]
summary: Prüfbericht zur Barrierefreiheit (WCAG 2.1 AA / BITV 2.0) für die internen Fachbereichs- und Betriebs-Masken in Phase 1 — unter expliziter Abgrenzung zu Endkunden-Apps.
---

# Barrierefreiheits-Prüfbericht · BFSG & WCAG 2.1 AA (Interne Masken)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `QA-BFSG-01` | 1.0 | 14.09.2026 | Geprüft | M. Berger ([[team-rollen-raci]]) |

Dieser Bericht dokumentiert die Qualitätsprüfung auf digitale Barrierefreiheit (orientiert an **WCAG 2.1 Level AA**, **BITV 2.0** sowie den Anforderungen des **BFSG** als Bank-Standard für Phase-2-Vorbereitung) für die internen Sachbearbeitungs- und Monitoring-Oberflächen von **Kernbank 2026**.

## 1. Scope-Abgrenzung (Phase 1 vs. Phase 2)
- Gemäß [[rfp-kernbank-2026]] und [[lenkungsausschuss-protokoll-q2]] umfasst Phase 1 **keine neuen Endkunden-Apps** und keine öffentlichen Kundenportale.
- Folglich unterliegen in Phase 1 ausschließlich die internen Web-Masken für Storno-Freigaben, R-Transaktions-Nachbearbeitung ([[runbook-sepa-ruecklaeufer-r-transaktionen]]) und die Lese-Ansichten für [[service-desk-uebergabe]] der Barrierefreiheitsprüfung.
- Für geplante externe Schnittstellen und kundennahe Erweiterungen in [[phase2-ausblick-2027]] dient dieser Bericht als verbindliches Architektur-Template.

## 2. Prüfergebnisse nach WCAG-Prinzipien

| ID | WCAG-Prinzip | Geprüfte Masken / Komponenten | Prüfergebnis | Offene Restmaßnahmen |
|---|---|---|---|---|
| **BF-01** | **Wahrnehmbar (Kontrast & Skalierung)** | Storno-Übersicht, Tagesabschluss-Status, Tabellen | Bestanden (Kontrast >= 4,5:1, Zoom bis 200 % ohne Überlauf) | Keine |
| **BF-02** | **Bedienbar (Tastatur & Fokus)** | Formularfelder für Rückläufer-Klärung, Dialog-Modals | Bestanden (vollständige Tab-Navigation & sichtbarer Fokusrahmen) | Keine |
| **BF-03** | **Verständlich (Fehlermeldungen & Labels)** | IBAN-Validierung, Betrags- und Valutafelder | Bestanden (klare Text-Hinweise zusätzlich zu Farbcodes) | Keine |
| **BF-04** | **Robust (ARIA & Screenreader)** | Datentabellen, Status-Badges (`COMPLETED`, `FAILED`) | Bestanden nach Korrektur von 2 `aria-live`-Bereichen | Nachgetestet am 11.09.2026 |

## 3. Verifizierte Nutzertests & Betriebs-Monitoring
- **Fachbereichs-Testgruppe:** Vier Testpersonen aus dem Fachbereich Zahlungsverkehr (darunter zwei Nutzer mit assistiven Technologien) haben die Kernabläufe im Rahmen der Schulungsvorbereitung ([[schulungsplan-fachbereich]], [[schulungsplan-filial-ops-teams]]) erfolgreich durchlaufen.
- **Monitoring-Dashboards:** Für das Betriebs-Monitoring ([[monitoring-alerting-schwellen]]) wurde sichergestellt, dass P1/P2/P3-Alarme nicht allein über Rot/Gelb/Grün, sondern zusätzlich über eindeutige Textpräfixe und Icons unterscheidbar sind.
- **Synthetische Testdaten:** Alle Abnahme-Screenshots und Masken-Tests erfolgten ausschließlich auf Basis synthetischer Testdatensätze ([[testdaten-generator-konzept]], [[datenschutz-leitlinie]]).

## 4. Abnahme & Prüfliste für künftige Releases

| ID | Prüfauftrag | Kriterium / Schwelle | Verantwortlich |
|---|---|---|---|
| **BA-01** | **Automatisierter Kontrast- & ARIA-Check** | 0 kritische Verstöße in der Build-Pipeline | Frontend-QA / M. Berger |
| **BA-02** | **Tastatur-Durchlauf Storno- & R-Transaktions-Maske** | Alle Aktionen ohne Maus bedienbar inkl. sichtbarem Fokus | Fachbereichs-Testgruppe |
| **BA-03** | **Screenreader-Verifikation Statusmeldungen** | Eindeutige Ansage von `COMPLETED` / `FAILED` über `aria-live` | Fachbereich & Barrierefreiheits-Review |

- Die Prüfergebnisse sind Bestandteil der Qualitäts- und Schulungsabnahme (**K-07** in [[abnahmekriterien-phase1]]) vor dem Go-Live am **15. Oktober 2026**.
- Bei künftigen Erweiterungen Richtung [[phase2-ausblick-2027]] wird dieser Katalog um öffentliche Kundenportale nach BFSG erweitert.

Verknüpft mit: [[rfp-kernbank-2026]], [[schulungsplan-fachbereich]], [[schulungsplan-filial-ops-teams]], [[abnahmekriterien-phase1]], [[phase2-ausblick-2027]], [[runbook-sepa-ruecklaeufer-r-transaktionen]].
