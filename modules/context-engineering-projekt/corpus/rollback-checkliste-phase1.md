---
title: Runbook · Rollback-Checkliste Cutover (Rückschwenk bis 04:00 Uhr)
slug: rollback-checkliste-phase1
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 02.10.2026
owner: K. Lindner
tags: [runbook, rollback, cutover, notfall, migration]
related: [cutover-drehbuch-wochenende, migrationsplan-phase1, runbook-zahlungslauf, sla-betriebsmodell]
summary: Verbindliche Rückschwenk-Checkliste für die Cutover-Nacht: Entscheidung spätestens um 03:15 Uhr, vollständiger Rückschwenk auf das Alt-Gateway ohne Datenverlust bis 04:00 Uhr.
---

# Runbook · Rollback-Checkliste Cutover (Rückschwenk bis 04:00 Uhr)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-ROLLBACK-07` | 1.3 | 02.10.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Diese Checkliste greift ausschließlich in der Cutover-Nacht (15./16.10.2026), falls eine kritische Abweichung im [[cutover-drehbuch-wochenende]] nicht innerhalb der **30-Minuten-Eskalationsmarke** per `replay_outbox --dry-run` behoben werden kann.

## 1. Auslösekriterien (No-Go / Rollback)
- Ungeklärte Soll-/Haben-Differenz im Hauptbuch oder fehlerhafte Hash-Prüfsumme.
- SEPA-Clearing-Ausgang bis **02:45 Uhr** nicht vollständig quittiert.
- Gemeinsamer Rollback-Beschluss von **K. Lindner** und **M. Berger** spätestens um **03:15 Uhr** ([[migrationsplan-phase1]]).

## 2. Rückschwenk-Schritte (Abschluss vor 04:00 Uhr)
1. **Schritt 1 — Neusystem einfrieren:** Stoppen der Ausgangs-Worker und Sperren des neuen Systems im Read-Only-Modus.
2. **Schritt 2 — Verkehr zurückschwenken:** Zurücksetzen der Schnittstellen-Konfiguration auf das im Warm-Standby bereitstehende Alt-Gateway.
3. **Schritt 3 — Datenkonsistenz prüfen:** Abgleich des letzten synchronen Dual-Write-Stands ohne Datenverlust.
4. **Schritt 4 — Alt-Gateway aktivieren & verifizieren:** Funktionsprüfung durch Betrieb und Freigabe vor **04:00 Uhr**.
5. **Schritt 5 — Audit-Protokoll sichern:** Vollständige Dokumentation aller Schritte und Zeitstempel im [[audit-trail-revisionssicherheit]].

Verknüpft mit: [[cutover-drehbuch-wochenende]], [[migrationsplan-phase1]], [[runbook-zahlungslauf]], [[audit-trail-revisionssicherheit]], [[sla-betriebsmodell]].
