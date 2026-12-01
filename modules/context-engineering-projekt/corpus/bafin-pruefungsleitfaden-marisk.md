---
title: BaFin-Prüfungsleitfaden · MaRisk AT 7.2 & BAIT (Kernbank 2026)
slug: bafin-pruefungsleitfaden-marisk
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 18.08.2026
owner: S. Kramer
tags: [bafin, marisk, bait, pruefung, governance, revision]
summary: Strukturierter Prüfungsleitfaden und Evidenzkatalog für die Umsetzung von MaRisk AT 7.2, AT 8.2 und BAIT im Phase-1-Zahlungsverkehr von Kernbank 2026.
---

# BaFin-Prüfungsleitfaden · MaRisk AT 7.2 & BAIT (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `COMP-MARISK-02` | 1.3 | 18.08.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Dieser Prüfungsleitfaden dient der internen Revision und der vorbereitenden Prüfungssicherheit gegenüber der Bankenaufsicht (BaFin) für das fiktive Phase-1-Projekt **Kernbank 2026** ([[rfp-kernbank-2026]]). Er ergänzt den [[dora-ikt-risikorahmen]] um die spezifischen Prüffelder aus MaRisk (AT 7.2, AT 8.2, AT 9) und BAIT vor dem produktiven Go-Live am **15. Oktober 2026**.

## 1. Prüffelder & Evidenzkatalog (MaRisk / BAIT)

| ID | Regulatorische Anforderung | Projekt-Umsetzung & Messgröße | Primär-Evidenz | Verantwortlich |
|---|---|---|---|---|
| **MR-01** | MaRisk AT 7.2 · Technisch-organisatorische Ausstattung | **4 Stunden RTO**, **15 Minuten RPO**, Zwei-RZ-Betrieb RZ-Nord/RZ-Süd | [[sla-betriebsmodell]], [[adr-009-multi-region-replikation]] | K. Lindner |
| **MR-02** | MaRisk AT 7.2 · Notfallkonzept & Resilienztests | Erfolgreiche DR-Übung mit 148 Minuten Umschaltdauer und 9 Minuten Abstand | [[notfalltest-protokoll-q2]], [[runbook-dr-failover]] | K. Lindner |
| **MR-03** | MaRisk AT 8.2 · Änderungsprozesse & Migration | **14-tägige Dual-Write-Phase**, Testdaten-Abnahme an **Tag -21**, Rollback bis **04:00 Uhr** | [[migrationsplan-phase1]], [[abnahmekriterien-phase1]] | M. Berger |
| **MR-04** | BAIT Kap. 5 · Informationssicherheit & Kryptografie | TLS 1.3 mit mTLS, AES-256-GCM, HSM-Schlüsselverwaltung | [[verschluesselungs-standard]], [[adr-010-geheimnisverwaltung-hsm-kms]] | S. Kramer |
| **MR-05** | BAIT Kap. 6 · Benutzerberechtigungsmanagement | Least-Privilege-Rollen, Vier-Augen-Prinzip, quartalsweise Rezertifizierung | [[iam-rollenkonzept-kernbank]], [[audit-trail-revisionssicherheit]] | S. Kramer |
| **MR-06** | MaRisk AT 9 · Auslagerungssteuerung | DORA-Informationsregister, Escrow-Hinterlegung, Exit-Plan | [[outsourcing-register-dora-art28]], [[lieferanten-bewertung-corevendor]] | M. Berger |

## 2. Prüfverfahren der Internen Revision (Vorab-Audit vor Tag 0)

Vor der finalen Go/No-Go-Konferenz am **14.10.2026 um 16:00 Uhr** ([[lenkungsausschuss-protokoll-q3]]) durchläuft das Projektteam ein dreistufiges internes Vorab-Audit:

1. **Vollständigkeitsprüfung des WORM-Archivs:** Stichprobenartige Verifikation, dass alle produktionsnahen Zahlungslauf-Protokolle aus [[runbook-zahlungslauf]] inklusive der Simulations-Nachweise lückenlos für **12 Monate** revisionssicher im WORM-Speicher abgelegt sind ([[audit-trail-revisionssicherheit]]).
2. **Funktionstrennung (Segregation of Duties):** Abgleich der produktiven IAM-Listen über Rolle `kb-audit-reader` gegen [[iam-rollenkonzept-kernbank]] — Entwickler besitzen null Schreibrechte in der Produktion.
3. **Datenhygiene in Nicht-Produktionsumgebungen:** Nachweis über den automatisierten PII-Scanner aus [[testdaten-generator-konzept]], dass gemäß [[datenschutz-leitlinie]] ausschließlich synthetische Testdaten genutzt wurden.
4. **Abgleich Meldewesen-Kette:** Nachweis der SHA-256-Prüfsummenverkettung zwischen [[adr-02-event-sourcing-ledger]] und dem XML-Export [[bafin-meldewesen-schnittstelle]] (Lieferfrist **02:30 Uhr** im [[runbook-tagesabschluss]]).

## 3. Feststellungs- & Mängelklassen (Audit-Handling)

| ID | Feststellungsklasse | Definition & Kriterium | Reaktion & Eskalation |
|---|---|---|---|
| **FD-01** | **Kritisch (Showstopper)** | Verstoß gegen AT 7.2/AT 8.2, fehlendes Audit-Log oder Sicherheitslücke | Sofortiger Stopp der Cutover-Freigabe ([[abnahmekriterien-phase1]]) durch M. Berger & S. Kramer |
| **FD-02** | **Wesentlich** | Abweichende Dokumentation oder lückenhafte Runbook-Nachweise | Behebung zwingend vor dem produktiven Go-Live am **15.10.2026** |
| **FD-03** | **Gering (Hinweis)** | Redaktionelle Ergänzung ohne Auswirkung auf Sicherheit/Betrieb | Nachverfolgung während der [[hypercare-schichtplan-oktober-2026]]-Phase |

## 4. Abgrenzung zu Nicht-Phase-1-Bereichen
- Da Phase 1 gemäß [[rfp-kernbank-2026]] weder Endkunden-Apps noch Echtzeit-Einzelzahlungen oder Alt-Archivdaten vor dem 01.01.2020 umfasst, beschränkt sich das MaRisk-/BAIT-Prüfungsscope auf das nächtliche SEPA-Batch-Gateway, den Buchungskern, die Transactional Outbox sowie den Meldewesen-Export.
- Nachweise aus [[penetrationstest-bericht-q3]] und [[gdpr-loeschkonzept-datenaufbewahrung]] sind Bestandteil der zentralen Prüfungsakte im Arbeitspaket `AP-05` ([[budget-kennzahlen-2026]]).

Verknüpft mit: [[dora-ikt-risikorahmen]], [[audit-trail-revisionssicherheit]], [[abnahmekriterien-phase1]], [[iam-rollenkonzept-kernbank]], [[penetrationstest-bericht-q3]], [[outsourcing-register-dora-art28]].
