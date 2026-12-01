---
title: Runbook · Bankfachlicher Tagesabschluss (EOD)
slug: runbook-tagesabschluss
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 18.08.2026
owner: K. Lindner
tags: [runbook, tagesabschluss, eod, hauptbuch, betrieb]
related: [runbook-zahlungslauf, kernbank-hauptbuch-buchungslogik, sla-betriebsmodell, bafin-meldewesen-schnittstelle, audit-trail-revisionssicherheit, batch-scheduling-abhaengigkeitsgraph, fachkonzept-zinsermittlung-valutierung]
summary: Betriebshandbuch für den bankfachlichen Tagesabschluss (EOD) direkt im Anschluss an den nächtlichen SEPA-Batch inklusive Salden-Prüfsummen und Meldewesen-Freigabe.
---

# Runbook · Bankfachlicher Tagesabschluss (EOD)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-EOD-02` | 1.3 | 18.08.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Dieses Runbook regelt den bankfachlichen Tagesabschluss (*End of Day*, EOD) unmittelbar nach Abschluss des nächtlichen SEPA-Laufs ([[runbook-zahlungslauf]], `JOB-05` im [[batch-scheduling-abhaengigkeitsgraph]]).

## 1. Voraussetzungen vor EOD-Start
1. **SEPA-Batch beendet:** Der **22:00-Uhr-Zahlungslauf** meldet Status `COMPLETED` vor **01:00 Uhr** (Risiko **R-01** im [[risikoregister-q3]]).
2. **Outbox leer:** Die Anzahl offener Ereignisse in `outbox_events` liegt bei `0` (kein Rückstau laut [[runbook-outbox-stau]]).
3. **Soll/Haben-Nullsummen-Check:** Die Tages-Kontrollsumme im Hauptbuch ([[kernbank-hauptbuch-buchungslogik]]) inklusive aller Rückläufer-Gegenbuchungen ([[runbook-sepa-ruecklaeufer-r-transaktionen]]) ergibt exakt `0,00 EUR` Differenz.

## 2. Schrittfolge (Automatisierter EOD-Job)

| ID | EOD-Schritt | Kommando / Modul | Prüfergebnis / Ziel |
|---|---|---|---|
| **EO-01** | **Buchungstag sperren** | `eod_ctl --freeze-day` | Valuta-Stichtag nach TARGET2-Kalender fixiert ([[fachkonzept-zinsermittlung-valutierung]]) |
| **EO-02** | **Salden-Snapshots erzeugen** | `account_balance_snapshots` | Materialisierte Tagesendbestände ([[datenmodell-kontokorrent]]), Abruf < 120 ms |
| **EO-03** | **Prüfsummen-Kette fortschreiben** | SHA-256-Kettenwert ([[adr-02-event-sourcing-ledger]]) | Event `eod.day.sealed.v1` + WORM-Ablage ([[audit-trail-revisionssicherheit]]) |
| **EO-04** | **Meldewesen-Extrakt anstoßen** | XML `melde-eod-v2.xsd` mit `<LedgerChainHash>` | Signierter SFTP-Versand bis spätestens **02:30 Uhr** ([[bafin-meldewesen-schnittstelle]]) |

## 3. Störungsbehandlung & Eskalation
- Schlägt die Nullsummen-Prüfung fehl, stoppt der Job automatisch; ein manueller Override ist technisch gesperrt.
- Bleibt nach Versand die SFTP-Empfangsquittung (`.ack`) von [[bafin-meldewesen-schnittstelle]] aus, löst [[monitoring-alerting-schwellen]] nach 20 Minuten eine Warnung und nach 30 Minuten einen Alarm an **S. Kramer** und den [[service-desk-uebergabe]] aus.
- Bei einer Verzögerung über **30 Minuten** greift die reguläre Eskalation an **K. Lindner** ([[sla-betriebsmodell]]) zum Schutz von **4 Stunden RTO**; in der Cutover-Nacht am **15.10.2026** gilt zusätzlich der Entscheidungspunkt **03:15 Uhr** ([[cutover-drehbuch-wochenende]]).
- Alle EOD-Prüfsummen und manuellen Eingriffe werden **12 Monate** revisionssicher im WORM-Speicher ([[datenschutz-leitlinie]]) protokolliert.

## 4. Fehlerbilder & Eskalations-Checkliste

| ID | Abweichung im EOD-Job | Sofort-Prüfung | Zuständig / Eskalation |
|---|---|---|---|
| **EF-01** | **Outbox-Restbestand > 0 nach Batch-Ende** | Prüfung mit `outbox_inspect --head 10` & [[runbook-outbox-stau]] | **K. Lindner** & **T. Yilmaz** |
| **EF-02** | **Soll/Haben-Differenz != `0,00 EUR`** | Vergleich `ledger_entries` gegen `GL-SEPA-CLR-01` & R-Transaktionen | **T. Yilmaz** & Fachbereich |
| **EF-03** | **Fehlende `.ack`-Quittung bis 02:30 Uhr** | SFTP-Verbindung & HSM-Signatur prüfen ([[adr-010-geheimnisverwaltung-hsm-kms]]) | **S. Kramer** & Betrieb |
| **EF-04** | **EOD-Verzug > 30 Minuten** | Aktivierung Incident-Brücke & Bewertung nach [[krisenkommunikationsplan-kunden-aufsicht]] | **K. Lindner** & **M. Berger** |

Verknüpft mit: [[runbook-zahlungslauf]], [[kernbank-hauptbuch-buchungslogik]], [[sla-betriebsmodell]], [[bafin-meldewesen-schnittstelle]], [[audit-trail-revisionssicherheit]], [[batch-scheduling-abhaengigkeitsgraph]], [[fachkonzept-zinsermittlung-valutierung]].
