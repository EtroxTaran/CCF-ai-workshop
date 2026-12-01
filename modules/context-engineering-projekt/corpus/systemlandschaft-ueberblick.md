---
title: Systemlandschaft & Komponenten-Überblick (Kernbank 2026)
slug: systemlandschaft-ueberblick
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 10.07.2026
owner: T. Yilmaz
tags: [architektur, komponenten, systemlandschaft, schnittstellen]
related: [architektur-entscheidung-01, adr-03-api-gateway-mtls, sepa-sct-schnittstelle, sepa-sdd-lastschrift, kernbank-hauptbuch-buchungslogik, runbook-dr-failover, adr-009-multi-region-replikation, api-katalog-sepa-openbanking]
summary: Gesamtübersicht aller Phase-1-Systemkomponenten, Rechenzentrums-Zonen und Schnittstellen von Kernbank 2026 bei der Nordstern Bank AG.
---

# Systemlandschaft & Komponenten-Überblick (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ARCH-SYS-01` | 2.0 | 10.07.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Dieses Dokument beschreibt die Ziel-Systemlandschaft für Phase 1 von **Kernbank 2026** ([[rfp-kernbank-2026]]) im internen Zwei-Rechenzentren-Betrieb (**RZ-Nord** als Primärstandort, **RZ-Süd** als Warm-Standby gemäß [[runbook-dr-failover]] und [[adr-009-multi-region-replikation]]).

## 1. Kernkomponenten (Phase 1)

| ID | Komponente | Aufgabe | Protokoll / Muster | Detaildokument |
|---|---|---|---|---|
| **SY-01** | **SEPA-Batch-Gateway** | Annahme, Schema-Prüfung & Versand von SCT/SDD-Sammlern | mTLS ([[adr-03-api-gateway-mtls]], [[api-katalog-sepa-openbanking]]) | [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]] |
| **SY-02** | **Buchungskern & Hauptbuch** | Kontokorrent-Buchungen, Append-Only-Journal & Tagesabschluss | ACID + Event-Sourcing | [[kernbank-hauptbuch-buchungslogik]], [[adr-02-event-sourcing-ledger]] |
| **SY-03** | **Transactional Outbox & Broker** | Asynchrone, idempotente Verteilung von Buchungs-Events | Outbox Pattern | [[architektur-entscheidung-01]], [[event-schema-registry-outbox]] |
| **SY-04** | **Dual-Write-Abgleichsmodul** | Temporärer **14-Tage-Parallelvergleich** Alt- vs. Neusystem | Hash-Abgleich | [[migrationsplan-phase1]], [[sprint-review-15-dual-write]] |
| **SY-05** | **Meldewesen-Adapter** | Automatisierte Bereitstellung regulatorischer Tagesextrakte | SFTP + Signatur (bis **02:30 Uhr**) | [[bafin-meldewesen-schnittstelle]] |
| **SY-06** | **Internes KMS & HSM-Verbund** | Zentrale Schlüsselverwaltung & mTLS-Zertifikate | PKCS#11 + AES-256-GCM | [[adr-010-geheimnisverwaltung-hsm-kms]], [[verschluesselungs-standard]] |
| **SY-07** | **WORM-Audit-Archiv** | Unveränderliche **12-Monats-Protokollierung** | WORM-Speicher + SHA-256-Kette | [[audit-trail-revisionssicherheit]] |

## 2. Netzwerk-, Zonen- & Infrastruktur-Trennung
- **Kein öffentliches Internet / kein externes Hosting:** Alle Komponenten laufen vollständig im bankeigenen Rechenzentrumsverbund der fiktiven **Nordstern Bank AG** ohne öffentliche Internet-Exposition ([[vertrag-corevendor-lizenz-haftung]], [[outsourcing-register-dora-art28]]).
- **Kryptografische Authentifizierung:** Interne Kommunikation erfolgt strikt verschlüsselt über TLS 1.3 mTLS ([[adr-03-api-gateway-mtls]]) und unterliegt den Kontrollen aus [[verschluesselungs-standard]] sowie [[iam-rollenkonzept-kernbank]].
- **Beobachtbarkeit:** Alle System-Signale fließen zentral über OpenTelemetry ([[adr-05-observability-telemetry]]) in das Alerting nach [[monitoring-alerting-schwellen]].

## 3. Scope-Grenzen der Landschaft & Resilienz-Nachweis
- **Altsystem-Archiv vor 2020** sowie **Endkunden-Apps**, **SEPA Instant Payment** und **Wertpapier-/Devisenmodule** sind nicht Teil dieser Phase-1-Landschaft ([[rfp-kernbank-2026]], [[phase2-ausblick-2027]], [[datenqualitaets-report-altbestaende]]).
- Die physische Trennung zwischen **RZ-Nord** (Primär) und **RZ-Süd** (Warm-Standby) inklusive Witness-Fencing gegen Split-Brain ([[adr-009-multi-region-replikation]]) wurde im [[notfalltest-protokoll-q2]] erfolgreich nachgewiesen (**148 Minuten Umschaltdauer**, **9 Minuten Abstand**).
- Die Datenspeicherung über monatliche Partitionen ([[adr-04-datenbank-partitionierung]]) sowie das DSGVO-Löschkonzept ([[gdpr-loeschkonzept-datenaufbewahrung]]) halten die aktive Datenbank schlank und revisionssicher.

Verknüpft mit: [[architektur-entscheidung-01]], [[adr-03-api-gateway-mtls]], [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]], [[runbook-dr-failover]], [[adr-009-multi-region-replikation]], [[api-katalog-sepa-openbanking]].
