---
title: Runbook · Bankfachlicher Tagesabschluss (EOD)
slug: runbook-tagesabschluss
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 18.08.2026
owner: K. Lindner
tags: [runbook, tagesabschluss, eod, hauptbuch, betrieb]
related: [runbook-zahlungslauf, kernbank-hauptbuch-buchungslogik, sla-betriebsmodell, bafin-meldewesen-schnittstelle]
summary: Betriebshandbuch für den bankfachlichen Tagesabschluss (EOD) direkt im Anschluss an den nächtlichen SEPA-Batch inklusive Salden-Prüfsummen und Meldewesen-Freigabe.
---

# Runbook · Bankfachlicher Tagesabschluss (EOD)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-EOD-02` | 1.3 | 18.08.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Dieses Runbook regelt den bankfachlichen Tagesabschluss (*End of Day*, EOD) unmittelbar nach Abschluss des nächtlichen SEPA-Laufs ([[runbook-zahlungslauf]]).

## 1. Voraussetzungen vor EOD-Start
1. **SEPA-Batch beendet:** Der 22:00-Uhr-Zahlungslauf meldet Status `COMPLETED` vor **01:00 Uhr** (Risiko **R-01** im [[risikoregister-q3]]).
2. **Outbox leer:** Die Anzahl offener Ereignisse in `outbox_events` liegt bei `0` (kein Rückstau laut [[runbook-outbox-stau]]).
3. **Soll/Haben-Nullsummen-Check:** Die Tages-Kontrollsumme im Hauptbuch ([[kernbank-hauptbuch-buchungslogik]]) ergibt exakt `0,00 EUR` Differenz.

## 2. Schrittfolge (Automatisierter EOD-Job)
1. **Buchungstag sperren:** Setzen des Valuta-Stichtags im Buchungskern (`eod_ctl --freeze-day`).
2. **Salden-Snapshots erzeugen:** Materialisierung der Tagesendbestände in `account_balance_snapshots` ([[datenmodell-kontokorrent]]).
3. **Prüfsummen-Kette fortschreiben:** Berechnung der täglichen SHA-256-Kette gemäß [[adr-02-event-sourcing-ledger]] und Ablage im [[audit-trail-revisionssicherheit]].
4. **Meldewesen-Extrakt anstoßen:** Übergabe des signierten Tagesextrakts an [[bafin-meldewesen-schnittstelle]] bis spätestens **02:30 Uhr**.

## 3. Störungsbehandlung
- Schlägt die Nullsummen-Prüfung fehl, stoppt der Job automatisch; ein manueller Override ist technisch gesperrt.
- Bei einer Verzögerung über **30 Minuten** greift die reguläre Eskalation an **K. Lindner** ([[sla-betriebsmodell]]).

Verknüpft mit: [[runbook-zahlungslauf]], [[kernbank-hauptbuch-buchungslogik]], [[sla-betriebsmodell]], [[bafin-meldewesen-schnittstelle]], [[audit-trail-revisionssicherheit]].
