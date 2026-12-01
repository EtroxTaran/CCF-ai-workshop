---
title: Runbook · Standardisierter Incident- & Blameless-Postmortem-Prozess
slug: runbook-incident-postmortem-prozess
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 05.09.2026
owner: K. Lindner
tags: [runbook, postmortem, incident, lessons-learned, sla, audit]
summary: Verbindlicher Prozess für Incident-Nachbereitung und Blameless Postmortems nach P1/P2-Störungen inklusive Zeitachsen-Rekonstruktion aus OTLP-Traces und 12-Monats-Audit-Log.
---

# Runbook · Standardisierter Incident- & Blameless-Postmortem-Prozess

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-PM-12` | 1.1 | 05.09.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Jede P1-Störung, jede Eskalation über **30 Minuten** aus [[sla-betriebsmodell]] sowie jedes ungeplante Auslösen von [[runbook-outbox-stau]] oder [[runbook-dr-failover]] erfordert eine strukturierte, schuldzuweisungsfreie Ursachenanalyse (*Blameless Postmortem*) nach dem Vorbild des Q2-Pilotberichts [[incident-postmortem-probe-q2]].

## 1. Auslöser & Bearbeitungsfristen

| ID | Trigger-Ereignis | Pflicht zur Durchführung | Entwurfsfrist | Abschluss & Review |
|---|---|---|---|---|
| **PM-01** | **P1-Vorfall oder > 30 Min. Eskalation** | Zwingend | Innerhalb von 48 Stunden | Spätestens nach 5 Werktagen |
| **PM-02** | **P2-Alarm (`outbox_pending_events > 5.000`)** | Zwingend | Innerhalb von 72 Stunden | Spätestens nach 7 Werktagen |
| **PM-03** | **DORA-meldepflichtiger IKT-Vorfall** | Zwingend (Basis Abschlussbericht) | Innerhalb von 48 Stunden | Eingabe in [[krisenkommunikationsplan-kunden-aufsicht]] |
| **PM-04** | **Cutover-Rollback vor 04:00 Uhr** | Zwingend | Am Folgetag | Sondertreffen Lenkungsausschuss |

## 2. Fünf-Schritte-Ablauf der Nachbereitung
1. **Evidenz-Sicherung:** Export der korrelierten `trace_id`- und `batch_run_id`-Verläufe aus [[adr-05-observability-telemetry]] sowie des unveränderlichen Replay-Protokolls aus [[audit-trail-revisionssicherheit]] (**12 Monate** WORM-Aufbewahrung).
2. **Faktische Zeitachse erstellen:** Minutengenaue Rekonstruktion (Erkennung → `replay_outbox --dry-run` → Eskalation ab **30 Minuten** an **K. Lindner** → Behebung → Verifikation).
3. **Systemische Ursachenanalyse (5-Why):** Fokus auf fehlende Leitplanken, Runbook-Lücken oder Schwellenwerte — niemals auf individuelles Fehlverhalten.
4. **Verbindliche Verbesserungsmaßnahmen (CAPA):** Jede Maßnahme erhält einen eindeutigen Owner aus [[team-rollen-raci]], einen Zieltermin und bei Bedarf einen Change Request analog [[change-request-01-batch-puffer]].
5. **Runbook- & Monitoring-Update:** Aktualisierung betroffener Runbooks ([[runbook-zahlungslauf]], [[runbook-outbox-stau]]) und Nachjustierung in [[monitoring-alerting-schwellen]].

## 3. Qualitätskriterien, Mitbestimmung & Datenschutz
- **Keine Klartext-PII im Postmortem:** Berichte enthalten ausschließlich `batch_run_id`, `vorgaenge_id` und aggregierte Stückzahlen — keine Kundendaten ([[datenschutz-leitlinie]]).
- **Mitbestimmungs-Schutz:** Gemäß [[betriebsrat-mitbestimmung-ki-einsatz]] dienen Postmortems ausschließlich der technischen Systemresilienz, nicht der Leistungsbewertung einzelner Mitarbeitender.
- **Lieferanten-Rückkopplung:** Ist der SEPA-Clearing-Adapter beteiligt, fließen die Erkenntnisse in das Review der [[lieferanten-eskalationsmatrix-tier1]].

## 4. Standard-Prüffragen im Review-Termin

| ID | Leitfrage im Postmortem-Review | Erwarteter Nachweis | Verantwortliche Rolle |
|---|---|---|---|
| **PR-01** | Wurde `replay_outbox --dry-run` vor jedem Eingriff ausgeführt? | Protokoll-Eintrag im [[audit-trail-revisionssicherheit]] | **K. Lindner** |
| **PR-02** | Griff die **30-Minuten-Eskalation** aus [[sla-betriebsmodell]] rechtzeitig? | Zeitstempel im Ticket des [[service-desk-uebergabe]] | **K. Lindner** |
| **PR-03** | Haben Schwellenwerte in [[monitoring-alerting-schwellen]] früh genug gewarnt? | Korrelierte OTLP-Metrik aus [[adr-05-observability-telemetry]] | **T. Yilmaz** |
| **PR-04** | Bestand eine DORA-Meldepflicht nach [[krisenkommunikationsplan-kunden-aufsicht]]? | Klassifizierungsvermerk gemäß [[dora-ikt-risikorahmen]] | **S. Kramer** |

Verknüpft mit: [[incident-postmortem-probe-q2]], [[sla-betriebsmodell]], [[krisenkommunikationsplan-kunden-aufsicht]], [[adr-05-observability-telemetry]], [[audit-trail-revisionssicherheit]], [[runbook-outbox-stau]].
