---
title: Runbook · Rollback-Checkliste Cutover (Rückschwenk bis 04:00 Uhr)
slug: rollback-checkliste-phase1
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 02.10.2026
owner: K. Lindner
tags: [runbook, rollback, cutover, notfall, migration]
related: [cutover-drehbuch-wochenende, migrationsplan-phase1, runbook-zahlungslauf, sla-betriebsmodell, audit-trail-revisionssicherheit, krisenkommunikationsplan-kunden-aufsicht, sprint-review-15-dual-write]
summary: Verbindliche Rückschwenk-Checkliste für die Cutover-Nacht: Entscheidung spätestens um 03:15 Uhr, vollständiger Rückschwenk auf das Alt-Gateway ohne Datenverlust bis 04:00 Uhr.
---

# Runbook · Rollback-Checkliste Cutover (Rückschwenk bis 04:00 Uhr)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-ROLLBACK-07` | 1.3 | 02.10.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Diese Checkliste greift ausschließlich in der Cutover-Nacht (15./16.10.2026), falls eine kritische Abweichung im [[cutover-drehbuch-wochenende]] nicht innerhalb der **30-Minuten-Eskalationsmarke** per `replay_outbox --dry-run` behoben werden kann.

## 1. Auslösekriterien (No-Go / Rollback)
- Ungeklärte Soll-/Haben-Differenz im Hauptbuch ([[kernbank-hauptbuch-buchungslogik]]) oder fehlerhafte SHA-256-Hash-Prüfsumme ([[adr-02-event-sourcing-ledger]]).
- SEPA-Clearing-Ausgang bis **02:45 Uhr** nicht vollständig quittiert oder anhaltender Rückstau über **5.000 Events** ([[runbook-outbox-stau]]).
- Gemeinsamer Rollback-Beschluss von **K. Lindner** und **M. Berger** spätestens um **03:15 Uhr** ([[migrationsplan-phase1]]).

## 2. Rückschwenk-Schritte (Abschluss vor 04:00 Uhr)

| ID | Rückschwenk-Schritt | Konkrete Aktion & Werkzeug | Zeitbudget / Grenze |
|---|---|---|---|
| **RB-01** | **Neusystem einfrieren** | Stoppen der 12 Ausgangs-Worker & Read-Only-Sperre Neusystem | 5 Min. (ab 03:15 Uhr) |
| **RB-02** | **Verkehr zurückschwenken** | Umstellen von Gateway-Routing & SFTP-Adapter auf Alt-Gateway | 10 Min. |
| **RB-03** | **Datenkonsistenz prüfen** | Abgleich des letzten synchronen Dual-Write-Stands ohne Datenverlust | 10 Min. |
| **RB-04** | **Alt-Gateway aktivieren** | Funktionsprüfung durch Betrieb & Bestätigung vor **04:00 Uhr** | Abschluss **<= 04:00 Uhr** |
| **RB-05** | **Audit-Protokoll sichern** | Ablage aller Schritte im **12-Monats-WORM-Archiv** ([[audit-trail-revisionssicherheit]]) | Direkt im Anschluss |

## 3. Kommunikation, Nachbereitung & Erprobungsnachweis
- **Generalprobe abgeschlossen:** Im [[sprint-review-15-dual-write]] wurde die komplette Rückschwenk-Sequenz auf der Staging-Umgebung geprobt und innerhalb des Zeitfensters bis **04:00 Uhr** in **32 Minuten** abgeschlossen.
- **Krisenkommunikation:** Bei ausgelöstem Rollback greift umgehend Stufe B im [[krisenkommunikationsplan-kunden-aufsicht]] sowie die Unterstützung durch CoreVendor gemäß [[lieferanten-eskalationsmatrix-tier1]].
- **Postmortem-Pflicht:** Am Folgetag erstellt **K. Lindner** verpflichtend eine Ursachenanalyse gemäß [[runbook-incident-postmortem-prozess]] (`PM-04`), bevor ein neuer Cutover-Termin angesetzt wird.
- **Hypercare-Anpassung:** Im Fall eines Rückschwenks verschiebt sich der Start des [[hypercare-schichtplan-oktober-2026]] entsprechend auf den neuen Produktivtermin.
- **Wiederanlauf-Sicherung Alt-Gateway:** Das Alt-Gateway bleibt während der gesamten Cutover-Nacht im geprüften Warm-Standby, sodass keine manuelle Datenbank-Wiederherstellung erforderlich ist und die Integrität aller Bestände ab 01.01.2020 ([[datenqualitaets-report-altbestaende]]) gewahrt bleibt.

| ID | Übergabe-Prüfpunkt nach Rollback | Zielstatus | Verantwortlich |
|---|---|---|---|
| **RP-C1** | **Alt-Gateway aktiv & clearingfähig** | Vor **04:00 Uhr** bestätigt | **K. Lindner** |
| **RP-C2** | **Neusystem im Read-Only-Modus gesperrt** | Keine offenen Ausgangs-Worker | **T. Yilmaz** |
| **RP-C3** | **WORM-Protokoll & Lenkungsausschuss-Info** | Vollständig dokumentiert ([[audit-trail-revisionssicherheit]]) | **M. Berger** |

Verknüpft mit: [[cutover-drehbuch-wochenende]], [[migrationsplan-phase1]], [[runbook-zahlungslauf]], [[audit-trail-revisionssicherheit]], [[sla-betriebsmodell]], [[sprint-review-15-dual-write]], [[krisenkommunikationsplan-kunden-aufsicht]], [[runbook-incident-postmortem-prozess]].
