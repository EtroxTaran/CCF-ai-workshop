---
title: DSGVO-Löschkonzept & Datenaufbewahrung (Kernbank 2026)
slug: gdpr-loeschkonzept-datenaufbewahrung
category: entscheidung
group: Architektur & Governance
status: Verbindlich
updated: 22.07.2026
owner: S. Kramer
tags: [dsgvo, gdpr, loeschkonzept, aufbewahrung, datenschutz, archiv]
summary: Verbindliche Aufbewahrungs- und Löschfristen für Buchungsjournal, OTLP-Logs, Audit-Trail und Testdaten unter Wahrung der DSGVO und des Append-Only-Prinzips.
---

# DSGVO-Löschkonzept & Datenaufbewahrung (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `COMP-GDPR-02` | 1.2 | 22.07.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Dieses Konzept regelt das Zusammenspiel zwischen datenschutzrechtlicher Speicherbegrenzung (DSGVO Art. 5 Abs. 1 lit. e, Art. 17), handels- und abgabenrechtlichen Aufbewahrungspflichten (HGB § 257 / AO § 147) und der unveränderlichen Append-Only-Architektur aus [[adr-02-event-sourcing-ledger]].

## 1. Architektonische Trennung von PII und Buchungskern

Um das Recht auf Löschung (Art. 17 DSGVO) ohne Bruch der kryptografischen Prüfsummenkette in `ledger_entries` zu erfüllen, trennt [[datenmodell-kontokorrent]] strikt:
- **Stammdaten-Register (außerhalb Phase-1-Kern):** Enthält Klarnamen, Adressen und Kundenkontaktmerkmale mit Zuordnung zur pseudonymen `account_ref_id`.
- **Phase-1-Buchungskern & Outbox:** Speichert ausschließlich technische UUIDs (`account_ref_id`, `transaction_ref_id`, `vorgaenge_id`) sowie kryptografische Betrags-Hashes (`betrag_hash` via SHA-256 nach [[verschluesselungs-standard]]).

Nach Ablauf vertraglicher Bindungen und gesetzlicher Sperrfristen wird die Verknüpfungstabelle im vorgelagerten Kundenregister bereinigt (Krypto-Shredding des Zuordnungsschlüssels), wodurch verbleibende technische Journalzeilen keinen Personenbezug mehr herstellen können.

## 2. Verbindliche Aufbewahrungs- & Löschfristen nach Datenklasse

| ID | Datenklasse | Ablageort | Aufbewahrungsfrist | Lösch- / Archivierungsmechanismus | Referenz |
|---|---|---|---|---|---|
| **DS-01** | **Audit-Protokoll (WORM)** | [[audit-trail-revisionssicherheit]] | Mindestens **12 Monate** | Unveränderlicher WORM-Speicher, automatisierte Sperrfristenprüfung | [[datenschutz-leitlinie]] |
| **DS-02** | **Operative OTLP-Logs** | Telemetrie-Plattform | 90 Tage | Automatisiertes Roll-Off; Regex-PII-Drop am Collector | [[adr-05-observability-telemetry]] |
| **DS-03** | **Aktive Journal-Partitionen** | `ledger_entries` (NVMe-Primär) | 18 Monate aktiv | Danach Verschiebung in komprimierten Read-Only-Tablespace | [[adr-04-datenbank-partitionierung]] |
| **DS-04** | **Buchungsbelege (Kalt-Archiv)** | Sekundärer Archiv-Tablespace | 10 Jahre (HGB/AO) | Partitionierte Kalt-Ablage ohne Klartext-PII | [[datenmodell-kontokorrent]] |
| **DS-05** | **Outbox-Events (`outbox_events`)** | Transactional Outbox | 18 Monate (Partition) | Monatliche Range-Partitionierung nach Quittierung | [[architektur-entscheidung-01]] |
| **DS-06** | **Synthetische Testpakete** | Staging & Schulungssysteme | Bis Abschluss Testzyklus | Vollständige Bereinigung nach Testlauf; null Echtdaten | [[testdaten-generator-konzept]] |
| **DS-07** | **Alt-Archiv vor 01.01.2020** | Schreibgeschütztes Alt-Archiv | Unverändert im Bestand | Explizit **nicht** in Phase 1 migriert | [[rfp-kernbank-2026]] |

## 3. Regelungen für KI-Assistenz & Anonymisierung
- **Null-PII-Prinzip:** Gemäß [[datenschutz-leitlinie]] und [[betriebsrat-mitbestimmung-ki-einsatz]] gelangen keinerlei personenbezogene Daten oder ungefilterte Kontoauszüge in externe KI-Chats.
- **Data-Room-Scrubbing:** Für analytische Auswertungen außerhalb geschlossener Produktivsysteme gelten verbindlich Token-Ersatz (`[BANK_A]`, `[IBAN_MASK_01]`) und lokale verhältnis-erhaltende Skalierung (geheimer Skalierungsfaktor verbleibt strikt lokal).

## 4. Jährliche Löschprüfung & Audit-Nachweis
- Jede automatische Partitions-Archivierung und jede Lösch-Freigabe wird im [[audit-trail-revisionssicherheit]] mit Zeitstempel, Checksumme und Prüfvermerk von **S. Kramer** dokumentiert.
- Abweichungen bei der Bereinigung temporärer Testumgebungen erzeugen über [[monitoring-alerting-schwellen]] ein P3-Ticket an den [[service-desk-uebergabe]].

Verknüpft mit: [[datenschutz-leitlinie]], [[audit-trail-revisionssicherheit]], [[adr-04-datenbank-partitionierung]], [[adr-05-observability-telemetry]], [[datenmodell-kontokorrent]], [[betriebsrat-mitbestimmung-ki-einsatz]].
