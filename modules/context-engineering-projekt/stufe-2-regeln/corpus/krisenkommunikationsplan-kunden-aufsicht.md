---
title: Runbook · Krisenkommunikationsplan (Kunden, Gremien & Aufsicht)
slug: krisenkommunikationsplan-kunden-aufsicht
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 04.09.2026
owner: M. Berger
tags: [runbook, krisenkommunikation, dora, bafin, eskalation, meldepflicht]
summary: Verbindlicher Kommunikations- und Meldeplan bei schwerwiegenden P1-Zahlungsverkehrsstörungen inklusive DORA Art. 19 Fristen, interner Gremienkette und Abstimmung mit der Aufsicht.
---

# Runbook · Krisenkommunikationsplan (Kunden, Gremien & Aufsicht)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-KRIS-09` | 1.2 | 04.09.2026 | Freigegeben | M. Berger ([[team-rollen-raci]]) |

Dieses Runbook regelt die interne und externe Krisenkommunikation bei schwerwiegenden Störungen des nächtlichen SEPA-Zahlungsverkehrs von **Kernbank 2026**, sobald die technische Behebung die **30-Minuten-Eskalationsmarke** aus [[sla-betriebsmodell]] überschreitet oder eine Gefährdung des **4-Stunden-RTO** droht.

## 1. Eskalationsstufen & Kommunikationsketten

| ID | Eskalationsstufe | Auslöser | Empfänger & Kanal | Verantwortlich |
|---|---|---|---|---|
| **KR-01** | **Stufe A · P1-Eskalation** | Ab **30 Minuten** Störungsdauer | **K. Lindner** (Incident-Lead), **T. Yilmaz** (Outbox); Status zu `replay_outbox --dry-run` | Betrieb / [[service-desk-uebergabe]] |
| **KR-02** | **Stufe B · Krisenstab** | Bei aktiviertem [[runbook-dr-failover]] oder Cutover-Kritikalität | **M. Berger**, **S. Kramer**, Bereichsleitung; Lage-Update im 30-Minuten-Takt bis **03:15 Uhr** | K. Lindner & M. Berger |
| **KR-03** | **Stufe C · Regulatorische Prüfung** | Klassifizierung als schwerwiegender IKT-Vorfall (DORA Art. 19) | Compliance / Vorstand / BaFin-Meldekontakt gemäß [[dora-ikt-risikorahmen]] | S. Kramer |
| **KR-04** | **Stufe D · Firmenkunden-Info** | Bei verzögertem Clearing-Ausgang nach morgendlichem Geschäftsbeginn | Firmenkundenbetreuung & Zahlungsverkehrs-Desk; abgestimmtes Valuta-Statement | M. Berger |

## 2. DORA Art. 19 Meldeworkflow (IKT-Vorfall)

Gemäß [[dora-ikt-risikorahmen]] und [[bafin-pruefungsleitfaden-marisk]] unterscheidet der Meldeprozess drei verpflichtende Berichte nach Klassifizierung durch **S. Kramer**:

| ID | Berichtstyp | Gesetzliche Frist (DORA) | Pflichtinhalt & Datenquelle |
|---|---|---|---|
| **DM-01** | **Erstmeldung (Initial Notification)** | Unverzüglich nach Einstufung (Ziel: 4 Std. nach Klassifizierung) | Erster Betroffenheitsumfang, aktive Eindämmung, Referenz auf `batch_run_id` |
| **DM-02** | **Zwischenbericht (Intermediate Report)** | Spätestens 72 Stunden nach Vorfallsbeginn | Betroffene Transaktionsvolumina, Wiederanlauf-Fortschritt und vorläufige Ursache |
| **DM-03** | **Abschlussbericht (Final Report)** | Spätestens 1 Monat nach Wiederherstellung | Vollständige Ursachenanalyse aus [[runbook-incident-postmortem-prozess]] und WORM-Belege |

## 3. Informationsschutz & Kommunikationsregeln
- **Keine ungeprüften Ursachenvermutungen:** Externe und interne Statusmeldungen enthalten ausschließlich gesicherte Fakten aus dem Störungsprotokoll — keine Spekulationen über Drittparteien oder nicht verifizierte Zahlen.
- **Abgrenzung zu Lieferanten-Eskalationen:** Die technische Nachforderung beim Software-Partner CoreVendor läuft parallel über [[lieferanten-eskalationsmatrix-tier1]].
- **Schutz vor Datenabfluss:** Krisenmeldungen dürfen gemäß [[datenschutz-leitlinie]] keinerlei Klartext-IBANs oder Kunden-Klarnamen enthalten.
- **Nachweispflicht:** Sämtliche versendeten Lageberichte und Freigaben werden gemäß [[audit-trail-revisionssicherheit]] für **12 Monate** revisionssicher archiviert.

## 4. Verknüpfung zur Cutover-Nacht (15./16. Oktober 2026) & Checkliste
- Während des Go-Live-Wochenendes ([[cutover-drehbuch-wochenende]]) steht der Krisenstab bereits ab **21:30 Uhr** auf Abruf bereit.
- Erfolgt bis **03:15 Uhr** ein Rückschwenk gemäß [[rollback-checkliste-phase1]] mit Abschluss vor **04:00 Uhr**, informiert Stufe B am Morgen um 07:30 Uhr den Lenkungsausschuss.

| ID | Pflichtprüfung vor externer Kommunikation | Freigabe durch |
|---|---|---|
| **KC-01** | Faktenabgleich mit `batch_run_id` und WORM-Protokoll | **K. Lindner** |
| **KC-02** | PII-Freiheit und regulatorische Einordnung (DORA Art. 19) | **S. Kramer** |
| **KC-03** | Endfreigabe gegenüber Firmenkunden-Desk / Vorstand | **M. Berger** |

Verknüpft mit: [[sla-betriebsmodell]], [[dora-ikt-risikorahmen]], [[runbook-dr-failover]], [[runbook-incident-postmortem-prozess]], [[lieferanten-eskalationsmatrix-tier1]], [[bafin-pruefungsleitfaden-marisk]].
