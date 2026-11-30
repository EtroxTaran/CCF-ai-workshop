---
title: ADR-003 · Internes API-Gateway & Mutual TLS (mTLS)
slug: adr-03-api-gateway-mtls
category: entscheidung
group: Architektur & Governance
status: Akzeptiert
updated: 15.06.2026
owner: T. Yilmaz
tags: [adr, mtls, api-gateway, sicherheit, zertifikate]
related: [systemlandschaft-ueberblick, verschluesselungs-standard, runbook-zertifikatswechsel, iam-rollenkonzept-kernbank]
summary: Akzeptierter ADR-003: Verbindlicher Einsatz von Mutual TLS (mTLS) mit TLS 1.3 und automatisierter Zertifikatsprüfung am internen Kernbank-API-Gateway.
---

# ADR-003 · Internes API-Gateway & Mutual TLS (mTLS)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-003` | 1.2 | 15.06.2026 | Akzeptiert | T. Yilmaz ([[team-rollen-raci]]) |

## 1. Kontext & Treiber
Die interne [[systemlandschaft-ueberblick]] verbindet das neue SEPA-Zahlungs-Gateway, das Hauptbuch, den Meldewesen-Adapter ([[bafin-meldewesen-schnittstelle]]) und das Dual-Write-Abgleichsmodul. Zur Erfüllung von DORA-Anforderungen ([[dora-ikt-risikorahmen]]) reicht eine reine Netzwerk-Segmentierung ohne kryptografische Dienst-Authentifizierung nicht aus.

## 2. Entscheidung
Alle internen Service-zu-Service-Aufrufe laufen über ein zentrales internes API-Gateway mit verpflichtendem **Mutual TLS (mTLS)**:
1. **Protokoll-Minimum:** Ausschließlich **TLS 1.3** mit zugelassenen Cipher Suites gemäß [[verschluesselungs-standard]]; ältere Protokolle (TLS 1.0/1.1/1.2) sind am Gateway deaktiviert.
2. **Client-Zertifikate:** Jeder aufrufende Dienst weist sich mit einem X.509-Client-Zertifikat der internen Bank-PKI aus (Laufzeit maximal 90 Tage).
3. **Autorisierung:** Das Gateway prüft den Zertifikats-Subject gegen die Rollenmatrix aus [[iam-rollenkonzept-kernbank]] und weist nicht berechtigte Aufrufe mit HTTP `403` ab.

## 3. Betriebliche Pflichten
- **Zertifikatsrotation:** Der unterbrechungsfreie Austausch folgt zwingend dem [[runbook-zertifikatswechsel]] mit einer Vorlaufzeit von 14 Tagen.
- **Alarmschwelle:** Das Monitoring ([[monitoring-alerting-schwellen]]) meldet eine Restlaufzeit unter 21 Tagen als Warnung und unter 7 Tagen als kritischen Alarm.

Verknüpft mit: [[systemlandschaft-ueberblick]], [[verschluesselungs-standard]], [[runbook-zertifikatswechsel]], [[iam-rollenkonzept-kernbank]], [[dora-ikt-risikorahmen]].
