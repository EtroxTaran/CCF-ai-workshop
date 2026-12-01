---
title: Runbook · Cutover-Drehbuch Go-Live (15./16. Oktober 2026)
slug: cutover-drehbuch-wochenende
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 02.10.2026
owner: K. Lindner
tags: [runbook, cutover, golive, drehbuch, migration]
related: [migrationsplan-phase1, rollback-checkliste-phase1, lenkungsausschuss-protokoll-q3, runbook-zahlungslauf, team-rollen-raci, hypercare-schichtplan-oktober-2026, krisenkommunikationsplan-kunden-aufsicht]
summary: Minutengenaues Cutover-Drehbuch für die Go-Live-Nacht am 15./16.10.2026 von 21:30 Uhr Rufbereitschaft bis zur finalen Rollback-Grenze um 04:00 Uhr.
---

# Runbook · Cutover-Drehbuch Go-Live (15./16. Oktober 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-CUTOVER-06` | 1.4 | 02.10.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Operatives Schritt-für-Schritt-Drehbuch für die produktive Umschaltung von **Kernbank 2026** auf Basis von [[migrationsplan-phase1]], [[abnahmekriterien-phase1]] und Beschluss [[lenkungsausschuss-protokoll-q3]].

## 1. Zeitplan der Cutover-Nacht (15.10. → 16.10.2026)

| ID | Uhrzeit | Schritt | Verantwortlich | Prüfkriterium |
|---|---|---|---|---|
| **CO-01** | **21:30 Uhr** | Öffnung Cutover-Brücke & Vollzähligkeit | M. Berger, K. Lindner, T. Yilmaz, S. Kramer | Alle 4 RACI-Rollen aktiv ([[team-rollen-raci]]) |
| **CO-02** | **21:45 Uhr** | Vorprüfung Outbox, Snapshot & Dual-Write-Ende | K. Lindner | 0 offene Events, **14 Tage Dual-Write** 100 % grün |
| **CO-03** | **22:00 Uhr** | Start erster produktiver SEPA-Batch im Neusystem | K. Lindner | Lauf gemäß [[runbook-zahlungslauf]] & [[batch-scheduling-abhaengigkeitsgraph]] |
| **CO-04** | **22:45 Uhr** | Zwischenkontrolle Outbox & Idempotenz-Quittungen | T. Yilmaz | Outbox unter **5.000 Events**, keine Duplikate ([[adr-008-idempotenz-duplikatpruefung]]) |
| **CO-05** | **23:45 Uhr** | Prüfung Durchlauf & Nullsummen-Abgleich | T. Yilmaz | `0,00 EUR` Buchungsdifferenz, Outbox leer |
| **CO-06** | **01:00 Uhr** | Start produktiver Tagesabschluss (EOD) | K. Lindner | Ablauf gemäß [[runbook-tagesabschluss]] |
| **CO-07** | **02:30 Uhr** | Verifikation Meldewesen-Export & Audit-Log | S. Kramer | Signierter Export ([[bafin-meldewesen-schnittstelle]]), `.ack` erhalten |
| **CO-08** | **03:15 Uhr** | **Letzter Go/Rollback-Entscheidungspunkt** | K. Lindner & M. Berger | Bei Störung Start [[rollback-checkliste-phase1]] |
| **CO-09** | **04:00 Uhr** | Ende Rollback-Fenster / Übergabe Hypercare | M. Berger | Meldung an [[service-desk-uebergabe]] & [[hypercare-schichtplan-oktober-2026]] |

## 2. Vorbedingungen & Sicherheits-Gates
- **Go/No-Go-Konferenz:** Am 14.10.2026 um 16:00 Uhr müssen alle sieben Kriterien (**K-01 bis K-07**) aus [[abnahmekriterien-phase1]] gezeichnet sein.
- **Bereitschaft von CoreVendor:** Über die [[lieferanten-eskalationsmatrix-tier1]] ist ein dedizierter Tier-2-Ingenieur für die Cutover-Nacht zugeschaltet.
- **Schutz vor Blind-Eingriffen:** Bei Abweichungen in `CO-03` oder `CO-04` gilt strikt `replay_outbox --dry-run` vor jedem Neustart ([[runbook-outbox-stau]]).

## 3. Kommunikations-, Eskalations- & Rollback-Regeln
- Status-Updates erfolgen alle **30 Minuten** im zentralen Cutover-Protokoll; jede Abweichung über **30 Minuten** löst unmittelbar die Eskalationsbewertung nach [[sla-betriebsmodell]] und ggf. [[krisenkommunikationsplan-kunden-aufsicht]] aus.
- Bei Auslösen der [[rollback-checkliste-phase1]] um **03:15 Uhr** muss das im Warm-Standby gehaltene Alt-Gateway spätestens um **04:00 Uhr** wieder produktiv übernehmen.
- Alle Schritte der Cutover-Nacht werden gemäß [[audit-trail-revisionssicherheit]] für **12 Monate** revisionssicher protokolliert.

## 4. Nachlauf-Prüfpunkte am Morgen nach Cutover (16.10.2026)

| ID | Morgen-Kontrolle | Erwartetes Ergebnis | Verantwortlich |
|---|---|---|---|
| **MC-01** | **Tagesstart Hypercare-Brücke** | Bestätigung aller `CO-01` bis `CO-09` Schritte im Protokoll | **M. Berger** & **K. Lindner** |
| **MC-02** | **Salden- & Meldewesen-Kontrolle** | `0,00 EUR` Abweichung & `.ack`-Quittung ([[bafin-meldewesen-schnittstelle]]) | **S. Kramer** |
| **MC-03** | **Service-Desk-Bereitschaft** | Aktivierung Triage-Matrix für den ersten Werktag ([[service-desk-uebergabe]]) | **K. Lindner** |

Verknüpft mit: [[migrationsplan-phase1]], [[rollback-checkliste-phase1]], [[lenkungsausschuss-protokoll-q3]], [[runbook-zahlungslauf]], [[runbook-tagesabschluss]], [[hypercare-schichtplan-oktober-2026]], [[krisenkommunikationsplan-kunden-aufsicht]].
