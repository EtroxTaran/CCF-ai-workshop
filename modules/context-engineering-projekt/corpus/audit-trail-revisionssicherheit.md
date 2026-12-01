---
title: Audit-Trail & Revisionssicherheit (12-Monats-Protokollierung)
slug: audit-trail-revisionssicherheit
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 09.07.2026
owner: S. Kramer
tags: [audit, revisionssicherheit, protokoll, compliance, worm]
related: [datenschutz-leitlinie, adr-02-event-sourcing-ledger, runbook-zahlungslauf, dora-ikt-risikorahmen, iam-rollenkonzept-kernbank, bafin-pruefungsleitfaden-marisk, gdpr-loeschkonzept-datenaufbewahrung]
summary: Architektur und Prüfnachweise für das manipulationssichere 12-Monats-Audit-Protokoll aller SEPA-Läufe, Replay-Kommandos, Schlüsselzugriffe und Rollenänderungen.
---

# Audit-Trail & Revisionssicherheit (12-Monats-Protokollierung)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `COMP-AUDIT-01` | 1.3 | 09.07.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Gemäß [[datenschutz-leitlinie]] und [[rfp-kernbank-2026]] muss jeder reguläre und manuelle Betriebslauf von **Kernbank 2026** für mindestens **12 Monate** revisionssicher nachweisbar sein. Diese Vorgabe erfüllt zugleich DORA Art. 17–19 ([[dora-ikt-risikorahmen]]) und MaRisk AT 7.2 / BAIT ([[bafin-pruefungsleitfaden-marisk]]).

## 1. Protokollierungspflichtige Ereignisse

1. **SEPA-Zahlungsläufe:** Startzeit, Endzeit, Stückzahl, Gesamtsumme-Hash und Ergebnisstatus jedes **22:00-Uhr-Laufs** ([[runbook-zahlungslauf]], [[batch-scheduling-abhaengigkeitsgraph]]).
2. **Manuelle Eingriffe:** Jeder Aufruf von `replay_outbox --dry-run` sowie `replay_outbox --execute` inklusive Operator-ID, Vier-Augen-Freigeber und Zeitstempel ([[runbook-outbox-stau]]).
3. **Tagesabschluss & Meldewesen:** Täglicher SHA-256-Kettenwert aus [[adr-02-event-sourcing-ledger]] und Versandquittung von [[bafin-meldewesen-schnittstelle]].
4. **Berechtigungen, KMS & Zertifikate:** Jede Änderung in [[iam-rollenkonzept-kernbank]], jeder Schlüsselzugriff im HSM/KMS ([[adr-010-geheimnisverwaltung-hsm-kms]]) sowie jeder Zertifikatswechsel nach [[runbook-zertifikatswechsel]] und [[runbook-zertifikatsrotation-mtls]].
5. **Cutover & Notfall-Umschaltungen:** Alle Schritte einer DB-Promotion ([[runbook-datenbank-failover-wal-recovery]]) oder eines Rollbacks bis **04:00 Uhr** ([[rollback-checkliste-phase1]]).

## 2. Technische Unveränderbarkeit (WORM) & Datensatz-Schema

| ID | Pflichtfeld im WORM-Log | Format / Schutz | Zweck im Audit |
|---|---|---|---|
| **AU-01** | `audit_event_id` & `timestamp_utc` | UUIDv4 + NTP-synchronisierter UTC-Zeitstempel | Chronologische Beweiskraft bei Postmortems ([[runbook-incident-postmortem-prozess]]) |
| **AU-02** | `actor_role` & `approver_id` | Pseudonyme Service-/Rollen-ID (kein Klartext-Name) | Nachweis Vier-Augen-Prinzip ohne Verletzung [[betriebsrat-mitbestimmung-ki-einsatz]] |
| **AU-03** | `action_type` & `target_ref` | Z. B. `REPLAY_DRY_RUN`, `CERT_ROTATE`, `EOD_SEAL` | Lückenlose Klassifizierung |
| **AU-04** | `payload_sha256` & `prev_hash` | Kryptografische Verkettung gemäß [[verschluesselungs-standard]] | Erkennung jeglicher Manipulation |

- Audit-Einträge werden in einen separaten **Write-Once-Read-Many-Speicher (WORM)** geschrieben, auf den weder Administratoren noch Applikationskonten Löschrechte besitzen.
- Die interne Revision greift ausschließlich über die Rolle `kb-audit-reader` ([[iam-rollenkonzept-kernbank]]) lesend zu.

## 3. Abgrenzung, Löschung & Abnahme
- Operative Telemetrie-Logs unterliegen einer gesonderten **90-Tage-Frist** ([[adr-05-observability-telemetry]]), während das WORM-Audit-Protokoll gemäß [[gdpr-loeschkonzept-datenaufbewahrung]] mindestens **12 Monate** gesperrt bleibt.
- Die vollständige Funktionstüchtigkeit des WORM-Speichers ist zwingendes Abnahmekriterium **K-04** in [[abnahmekriterien-phase1]] vor dem Go-Live am **15. Oktober 2026**.

## 4. Revisions-Abfrage & Integritätsprüfung (Interne Revision)

| ID | Prüfschritt der Internen Revision | Werkzeug / Rolle | Erwarteter Nachweis |
|---|---|---|---|
| **RV-01** | **Lückenlose Hash-Ketten-Prüfung** | `audit_verify --worm-chain` (`kb-audit-reader`) | Keine unterbrochenen `prev_hash`-Referenzen |
| **RV-02** | **Abgleich Vier-Augen-Freigaben** | Filter auf `REPLAY_EXECUTE` & `CERT_ROTATE` | Unterschiedliche `actor_role` und `approver_id` |
| **RV-03** | **PII-Freiheit im WORM-Speicher** | Automatisierter Regex-Scan auf Export | `0` Klartext-IBANs oder Kundennamen |

Verknüpft mit: [[datenschutz-leitlinie]], [[adr-02-event-sourcing-ledger]], [[runbook-zahlungslauf]], [[dora-ikt-risikorahmen]], [[iam-rollenkonzept-kernbank]], [[bafin-pruefungsleitfaden-marisk]], [[gdpr-loeschkonzept-datenaufbewahrung]].
