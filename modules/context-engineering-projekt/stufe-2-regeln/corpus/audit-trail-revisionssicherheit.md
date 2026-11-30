---
title: Audit-Trail & Revisionssicherheit (12-Monats-Protokollierung)
slug: audit-trail-revisionssicherheit
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 09.07.2026
owner: S. Kramer
tags: [audit, revisionssicherheit, protokoll, compliance, worm]
related: [datenschutz-leitlinie, adr-02-event-sourcing-ledger, runbook-zahlungslauf, dora-ikt-risikorahmen]
summary: Architektur und Prüfnachweise für das manipulationssichere 12-Monats-Audit-Protokoll aller SEPA-Läufe, Replay-Kommandos und Rollenänderungen.
---

# Audit-Trail & Revisionssicherheit (12-Monats-Protokollierung)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `COMP-AUDIT-01` | 1.3 | 09.07.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Gemäß [[datenschutz-leitlinie]] und [[rfp-kernbank-2026]] muss jeder reguläre und manuelle Betriebslauf von **Kernbank 2026** für mindestens **12 Monate** revisionssicher nachweisbar sein.

## 1. Protokollierungspflichtige Ereignisse
1. **SEPA-Zahlungsläufe:** Startzeit, Endzeit, Stückzahl, Gesamtsumme-Hash und Ergebnisstatus jedes 22:00-Uhr-Laufs ([[runbook-zahlungslauf]]).
2. **Manuelle Eingriffe:** Jeder Aufruf von `replay_outbox --dry-run` sowie `replay_outbox --execute` inklusive Operator-ID, Vier-Augen-Freigeber und Zeitstempel ([[runbook-outbox-stau]]).
3. **Tagesabschluss & Meldewesen:** Täglicher SHA-256-Kettenwert aus [[adr-02-event-sourcing-ledger]] und Versandquittung von [[bafin-meldewesen-schnittstelle]].
4. **Berechtigungen & Zertifikate:** Jede Änderung in [[iam-rollenkonzept-kernbank]] sowie jeder Zertifikatswechsel nach [[runbook-zertifikatswechsel]].

## 2. Technische Unveränderbarkeit (WORM)
- Audit-Einträge werden in einen separaten Write-Once-Read-Many-Speicher (WORM) geschrieben, auf den weder Administratoren noch Applikationskonten Löschrechte besitzen.
- Die interne Revision greift ausschließlich über die Rolle `kb-audit-reader` ([[iam-rollenkonzept-kernbank]]) lesend zu.

Verknüpft mit: [[datenschutz-leitlinie]], [[adr-02-event-sourcing-ledger]], [[runbook-zahlungslauf]], [[dora-ikt-risikorahmen]], [[iam-rollenkonzept-kernbank]].
