---
title: Schnittstellen-Spezifikation · Regulatorischer Meldewesen-Export
slug: bafin-meldewesen-schnittstelle
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 20.07.2026
owner: S. Kramer
tags: [meldewesen, bafin, schnittstelle, reporting, compliance]
related: [runbook-tagesabschluss, change-request-02-reporting-export, systemlandschaft-ueberblick, verschluesselungs-standard, datenschutz-leitlinie, bafin-pruefungsleitfaden-marisk, batch-scheduling-abhaengigkeitsgraph]
summary: Technische und fachliche Beschreibung des täglichen, signierten Meldewesen-Exports nach dem Tagesabschluss an das bankinterne Meldewesen-System.
---

# Schnittstellen-Spezifikation · Regulatorischer Meldewesen-Export

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `IF-MELDE-01` | 1.2 | 20.07.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Nach jedem erfolgreichen bankfachlichen Tagesabschluss ([[runbook-tagesabschluss]]) liefert der Buchungskern aggregierte Bestands- und Umsatzdaten an das bankinterne Meldewesen-System zur Erfüllung von BaFin-/Bundesbank-Meldepflichten sowie als Nachweis im [[bafin-pruefungsleitfaden-marisk]].

## 1. Lieferformat & Zeitfenster
- **Auslöser:** Automatischer Trigger nach erfolgreichem Abschluss von Schritt 4 im [[runbook-tagesabschluss]] und Emission des Outbox-Events `eod.day.sealed.v1` ([[event-schema-registry-outbox]]).
- **Lieferfrist:** Bereitstellung im internen Übergabeverzeichnis bis spätestens **02:30 Uhr** (`JOB-06` im [[batch-scheduling-abhaengigkeitsgraph]]).
- **Format:** Schemavalidiertes XML (`melde-eod-v2.xsd`) ergänzt um die mit [[change-request-02-reporting-export]] eingeführten Prüfsummen-Kopfdaten (`<LedgerChainHash>`).

## 2. Export-Struktur & Feldinhalte (`melde-eod-v2.xsd`)

| ID | XML-Sektion | Inhalt & Herkunft | Integritäts- / Datenschutzregel |
|---|---|---|---|
| **ME-01** | `<Header>` | `batch_run_id`, `value_date`, `<LedgerChainHash>` | SHA-256-Verkettung direkt aus [[adr-02-event-sourcing-ledger]] |
| **ME-02** | `<BalanceAggregates>` | Aggregierte Salden nach Kontokorrent-Produktklasse | Cent-genau (`BIGINT`), keine Kunden-Klarnamen |
| **ME-03** | `<TurnoverSummary>` | Tages-Summen Soll/Haben aus SCT, SDD & R-Transaktionen | Nullsummen-Abgleich gegen `GL-SEPA-CLR-01` ([[kernbank-hauptbuch-buchungslogik]]) |
| **ME-04** | `<AuditReference>` | Referenz-UUID des WORM-Eintrags | Nachweis im **12-Monats-Audit-Protokoll** ([[audit-trail-revisionssicherheit]]) |

## 3. Sicherheit, Quittierung & Störungsbehandlung
- **Transport:** Ausschließlich interner SFTP-Kanal mit schlüsselbasierter Authentifizierung (KMS-Schlüssel nach [[adr-010-geheimnisverwaltung-hsm-kms]]) und AES-256-Verschlüsselung gemäß [[verschluesselungs-standard]].
- **Datentrennung:** Der Export enthält ausschließlich aggregierte Kontoklassen-Summen und technische Kontoreferenzen — keine Kunden-Klarnamen ([[datenschutz-leitlinie]]).
- **Quittierung:** Das Meldewesen-System sendet eine technische Empfangsquittung (`.ack`); bleibt diese nach 20 Minuten aus, erzeugt [[monitoring-alerting-schwellen]] eine Warnung und übergibt an den [[service-desk-uebergabe]] sowie **S. Kramer**.
- **DR-Umschaltung:** Im Failover nach RZ-Süd ([[runbook-dr-failover]]) wird das Ziel-Routing gemäß Nachbesserung aus dem [[notfalltest-protokoll-q2]] automatisch mitumgeschaltet.

## 4. Abgrenzung zu Phase 2 (2027) & Betriebliche Checkliste
- Der reguläre Meldewesen-Export erfolgt einmal je Bankarbeitstag mit Bereitstellungsfrist bis **02:30 Uhr**; Intraday-Liquiditätskennzahlen sind Gegenstand der Vorstudie [[phase2-ausblick-2027]].
- Vor dem produktiven Go-Live am **15.10.2026** prüft **S. Kramer** im Rahmen von [[bafin-pruefungsleitfaden-marisk]] die vollständige XML-Schemakonformität sowie die sichere HSM-Signatur ([[adr-010-geheimnisverwaltung-hsm-kms]]).

| ID | Abnahme- & Betriebsprüfpunkt | Zielwert / Nachweis | Zuständig |
|---|---|---|---|
| **BM-A1** | **Vollständigkeit `<LedgerChainHash>`** | Lückenlose Verkettung zu `ledger_entries` ([[change-request-02-reporting-export]]) | **T. Yilmaz** |
| **BM-A2** | **SFTP-Quittung (`.ack`)** | Rückmeldung des Meldewesen-Systems vor Eskalation | **K. Lindner** |
| **BM-A3** | **Null-PII-Exportprüfung** | Ausschließlich aggregierte Summen ohne Klarnamen ([[datenschutz-leitlinie]]) | **S. Kramer** |
| **BM-A4** | **DR-Zielumschaltung RZ-Süd** | Automatisches Routing-Umschalten beim Failover ([[notfalltest-protokoll-q2]]) | **K. Lindner** |

Verknüpft mit: [[runbook-tagesabschluss]], [[change-request-02-reporting-export]], [[systemlandschaft-ueberblick]], [[verschluesselungs-standard]], [[datenschutz-leitlinie]], [[bafin-pruefungsleitfaden-marisk]], [[batch-scheduling-abhaengigkeitsgraph]].
