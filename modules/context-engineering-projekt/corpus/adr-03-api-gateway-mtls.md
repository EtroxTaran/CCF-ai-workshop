---
title: ADR-003 · Internes API-Gateway & Mutual TLS (mTLS)
slug: adr-03-api-gateway-mtls
category: entscheidung
group: Architektur & Governance
status: Akzeptiert
updated: 15.06.2026
owner: T. Yilmaz
tags: [adr, mtls, api-gateway, sicherheit, zertifikate]
related: [systemlandschaft-ueberblick, verschluesselungs-standard, runbook-zertifikatswechsel, runbook-zertifikatsrotation-mtls, iam-rollenkonzept-kernbank, api-katalog-sepa-openbanking, adr-010-geheimnisverwaltung-hsm-kms]
summary: Akzeptierter ADR-003: Verbindlicher Einsatz von Mutual TLS (mTLS) mit TLS 1.3 und automatisierter Zertifikatsprüfung am internen Kernbank-API-Gateway.
---

# ADR-003 · Internes API-Gateway & Mutual TLS (mTLS)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-003` | 1.2 | 15.06.2026 | Akzeptiert | T. Yilmaz ([[team-rollen-raci]]) |

## 1. Kontext & Treiber
Die interne [[systemlandschaft-ueberblick]] verbindet das neue SEPA-Zahlungs-Gateway, das Hauptbuch, den Meldewesen-Adapter ([[bafin-meldewesen-schnittstelle]]) und das Dual-Write-Abgleichsmodul. Zur Erfüllung von DORA-Anforderungen ([[dora-ikt-risikorahmen]]) und MaRisk/BAIT ([[bafin-pruefungsleitfaden-marisk]]) reicht eine reine Netzwerk-Segmentierung ohne kryptografische Dienst-Authentifizierung nicht aus.

## 2. Entscheidung
Alle internen Service-zu-Service-Aufrufe laufen über ein zentrales internes API-Gateway (spezifiziert im [[api-katalog-sepa-openbanking]]) mit verpflichtendem **Mutual TLS (mTLS)**:
1. **Protokoll-Minimum:** Ausschließlich **TLS 1.3** mit zugelassenen Cipher Suites gemäß [[verschluesselungs-standard]]; ältere Protokolle (TLS 1.0/1.1/1.2) sind am Gateway technisch gesperrt.
2. **Client-Zertifikate:** Jeder aufrufende Dienst weist sich mit einem X.509-Client-Zertifikat der internen Bank-PKI (`CertTrust`, `TP-03` im [[outsourcing-register-dora-art28]]) aus (maximale Zertifikatslaufzeit **90 Tage**).
3. **Autorisierung:** Das Gateway prüft den Zertifikats-Subject gegen die Rollenmatrix aus [[iam-rollenkonzept-kernbank]] und weist nicht berechtigte Aufrufe mit HTTP `403` ab.
4. **Header- & Idempotenz-Durchsetzung:** Schreibende Aufrufe erzwingen `X-Idempotency-Key` ([[adr-008-idempotenz-duplikatpruefung]]) sowie `X-Correlation-Id` für durchgängige Traces in [[adr-05-observability-telemetry]].

## 3. Architektur-Matrix der Gateway-Kontrollen

| ID | Kontrollschicht | Mechanismus | Schwellenwert / Regel | Nachweis / Runbook |
|---|---|---|---|---|
| **GW-01** | **Transport-Härtung** | TLS 1.3 + Forward Secrecy (ECDSA P-384 / RSA-4096) | Keine schwachen Cipher; `Cache-Control: no-store` | [[penetrationstest-bericht-q3]] |
| **GW-02** | **Zertifikats-Lebenszyklus** | Automatisierte KMS-Erneuerung + Dual-Truststore | Warnung < 21 Tage; Kritisch < 7 Tage | [[runbook-zertifikatswechsel]], [[runbook-zertifikatsrotation-mtls]] |
| **GW-03** | **Schlüssel-Schutz** | Private Schlüssel ausschließlich im bankeigenen KMS/HSM | Keine Klartext-Keys in Git oder App-Servern | [[adr-010-geheimnisverwaltung-hsm-kms]] |
| **GW-04** | **Rate-Limiting & Fehler** | Schutz für Admin-Endpunkte (`outbox_inspect`) | `api_gateway_5xx_rate` Alarm ab 0,5 % / 2,0 % | [[monitoring-alerting-schwellen]] |

## 4. Betriebliche Pflichten & DR-Fähigkeit
- **Zertifikatsrotation:** Der unterbrechungsfreie Austausch folgt zwingend [[runbook-zertifikatswechsel]] (im Wartungsfenster **Sonntags 02:00–05:00 Uhr** nach [[sla-betriebsmodell]]) sowie im Notfall [[runbook-zertifikatsrotation-mtls]].
- **Multi-RZ-Spiegelung:** Identische Truststores sind aktiv auf RZ-Nord und RZ-Süd hinterlegt ([[adr-009-multi-region-replikation]]); im [[notfalltest-protokoll-q2]] wurden 100 % fehlerfreie Handshakes nach Umschaltung nachgewiesen.
- **Audit-Trail:** Jede Truststore-Änderung und jede HTTP-`403`-Abweisung wird im **12-Monats-Audit-Protokoll** ([[audit-trail-revisionssicherheit]]) festgehalten.

Verknüpft mit: [[systemlandschaft-ueberblick]], [[verschluesselungs-standard]], [[runbook-zertifikatswechsel]], [[runbook-zertifikatsrotation-mtls]], [[iam-rollenkonzept-kernbank]], [[api-katalog-sepa-openbanking]], [[adr-010-geheimnisverwaltung-hsm-kms]].
