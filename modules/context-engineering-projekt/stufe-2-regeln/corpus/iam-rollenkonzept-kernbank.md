---
title: IAM- & Berechtigungskonzept (Least Privilege & Vier-Augen-Prinzip)
slug: iam-rollenkonzept-kernbank
category: entscheidung
group: Architektur & Governance
status: Verbindlich
updated: 25.06.2026
owner: S. Kramer
tags: [iam, rollen, berechtigungen, sicherheit, vier-augen]
related: [adr-03-api-gateway-mtls, team-rollen-raci, audit-trail-revisionssicherheit, service-desk-uebergabe]
summary: Verbindliches Rollen- und Berechtigungskonzept nach Least-Privilege-Prinzip mit Funktionstrennung zwischen Entwicklung, Betrieb und Freigabe.
---

# IAM- & Berechtigungskonzept (Least Privilege & Vier-Augen-Prinzip)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `SEC-IAM-01` | 1.4 | 25.06.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Das Berechtigungskonzept setzt die Funktionstrennung nach MaRisk AT 7.2 und DORA ([[dora-ikt-risikorahmen]]) für alle Benutzer- und Service-Konten von **Kernbank 2026** um.

## 1. Rollenmodell (Menschliche Benutzer)

| IAM-Rolle | Zugriffsumfang | Freigabe / Vier-Augen-Pflicht |
|---|---|---|
| `kb-ops-viewer` | Nur-Lesezugriff auf Dashboards & Logs ([[adr-05-observability-telemetry]]) | Teamleitung Betrieb |
| `kb-ops-operator` | Ausführung von `replay_outbox --dry-run` und Standard-Runbooks | Vier-Augen bei `--execute` ([[runbook-outbox-stau]]) |
| `kb-incident-lead` | Notfall-Freigabe DR-Failover & Cutover-Rollback | **K. Lindner** / Vertretung ([[team-rollen-raci]]) |
| `kb-audit-reader` | Unveränderlicher Lesezugriff auf [[audit-trail-revisionssicherheit]] | **S. Kramer** / Interne Revision |

## 2. Technische Leitplanken
- **Keine produktiven Schreibrechte für Entwickler:** Das Entwicklungsteam besitzt keinerlei direkten Schreib- oder Datenbankzugriff auf die Produktionsumgebung.
- **Service-Accounts:** Maschinen-zu-Maschinen-Zugriffe nutzen ausschließlich kurzlebige X.509-Zertifikate ([[adr-03-api-gateway-mtls]]); statische Passwörter sind untersagt.
- **Rezertifizierung:** Alle Berechtigungen werden quartalsweise durch **S. Kramer** und den [[service-desk-uebergabe]] rezertifiziert.

Verknüpft mit: [[adr-03-api-gateway-mtls]], [[team-rollen-raci]], [[audit-trail-revisionssicherheit]], [[service-desk-uebergabe]], [[dora-ikt-risikorahmen]].
