---
title: IAM- & Berechtigungskonzept (Least Privilege & Vier-Augen-Prinzip)
slug: iam-rollenkonzept-kernbank
category: entscheidung
group: Architektur & Governance
status: Verbindlich
updated: 25.06.2026
owner: S. Kramer
tags: [iam, rollen, berechtigungen, sicherheit, vier-augen]
related: [adr-03-api-gateway-mtls, team-rollen-raci, audit-trail-revisionssicherheit, service-desk-uebergabe, bafin-pruefungsleitfaden-marisk, penetrationstest-bericht-q3, adr-010-geheimnisverwaltung-hsm-kms]
summary: Verbindliches Rollen- und Berechtigungskonzept nach Least-Privilege-Prinzip mit Funktionstrennung zwischen Entwicklung, Betrieb und Freigabe.
---

# IAM- & Berechtigungskonzept (Least Privilege & Vier-Augen-Prinzip)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `SEC-IAM-01` | 1.4 | 25.06.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Das Berechtigungskonzept setzt die Funktionstrennung nach MaRisk AT 7.2 / BAIT Kap. 6 ([[bafin-pruefungsleitfaden-marisk]]) und DORA ([[dora-ikt-risikorahmen]]) für alle menschlichen und technischen Konten von **Kernbank 2026** um.

## 1. Rollenmodell (Menschliche Benutzer)

| ID | IAM-Rolle | Zugriffsumfang | Freigabe / Vier-Augen-Pflicht |
|---|---|---|---|
| **IM-01** | `kb-ops-viewer` | Nur-Lesezugriff auf Dashboards, Status-APIs & OTLP-Logs ([[adr-05-observability-telemetry]]) | Teamleitung Betrieb |
| **IM-02** | `kb-ops-operator` | Ausführung von `replay_outbox --dry-run` und Standard-Runbooks | Vier-Augen bei `--execute` ([[runbook-outbox-stau]]) |
| **IM-03** | `kb-incident-lead` | Notfall-Freigabe DR-Failover, DB-Promotion & Cutover-Rollback | **K. Lindner** / Vertretung ([[team-rollen-raci]]) |
| **IM-04** | `kb-audit-reader` | Unveränderlicher Lesezugriff auf [[audit-trail-revisionssicherheit]] | **S. Kramer** / Interne Revision |
| **IM-05** | `kb-ledger-clerk` | Fachliche Klärfall- und Recall-Prüfung (`camt.056`) | Vier-Augen-Prinzip ([[runbook-sepa-ruecklaeufer-r-transaktionen]]) |

## 2. Technische Service-Identitäten & mTLS-Kopplung

| ID | Dienst-Identität | Erlaubte Endpunkte ([[api-katalog-sepa-openbanking]]) | Schlüssel- & Laufzeitregel |
|---|---|---|---|
| **SV-01** | `svc-sepa-gateway` | `POST /api/v1/sepa/sct/batches`, `/sdd/batches` | mTLS X.509 <= 90 Tage ([[adr-03-api-gateway-mtls]]) |
| **SV-02** | `svc-outbox-relay` | Lesen `outbox_events`, Broker-Publish | Dynamische KMS-DB-Leases ([[adr-010-geheimnisverwaltung-hsm-kms]]) |
| **SV-03** | `svc-melde-export` | `GET /api/v1/ledger/accounts/*/balance`, SFTP-Export | Signatur über HSM-Schlüssel ([[bafin-meldewesen-schnittstelle]]) |
| **SV-04** | `svc-dual-write-cmp` | Schreibgeschützter Hash-Vergleich (14 Tage Dual-Write) | Temporär aktiv 01.10.–14.10.2026 ([[migrationsplan-phase1]]) |

## 3. Technische Leitplanken & Externe Unterstützung
- **Keine produktiven Schreibrechte für Entwickler:** Das Entwicklungsteam besitzt keinerlei direkten Schreib- oder Datenbankzugriff auf die Produktionsumgebung.
- **Keine statischen Passwörter:** Maschinen-zu-Maschinen-Zugriffe nutzen ausschließlich kurzlebige X.509-Zertifikate ([[adr-03-api-gateway-mtls]]) und dynamische KMS-Leases ([[adr-010-geheimnisverwaltung-hsm-kms]]); statische Passwörter sind technisch unterbunden.
- **Begleiteter Lieferanten-Zugriff:** Im Störungsfall erhält CoreVendor gemäß [[lieferanten-eskalationsmatrix-tier1]] und [[outsourcing-register-dora-art28]] keinen eigenständigen Remote-Zugang; Diagnosesitzungen laufen ausschließlich begleitet im Vier-Augen-Prinzip.

## 4. Rezertifizierung & Penetrationstest-Härtung
- Alle Berechtigungen werden quartalsweise durch **S. Kramer** und den [[service-desk-uebergabe]] rezertifiziert.
- Im [[penetrationstest-bericht-q3]] wurde die Rollen-Trennung erfolgreich getestet; der Inaktivitäts-Timeout für `kb-ops-viewer` wurde zusätzlich auf 8 Stunden verkürzt (`PF-03`).
- Sämtliche Rollenänderungen und Rechtefreigaben fließen unveränderlich in das **12-Monats-Audit-Protokoll** ([[audit-trail-revisionssicherheit]]).

Verknüpft mit: [[adr-03-api-gateway-mtls]], [[team-rollen-raci]], [[audit-trail-revisionssicherheit]], [[service-desk-uebergabe]], [[dora-ikt-risikorahmen]], [[bafin-pruefungsleitfaden-marisk]], [[penetrationstest-bericht-q3]].
