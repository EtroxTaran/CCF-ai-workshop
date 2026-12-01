---
title: Runbook · Unterbrechungsfreier mTLS-Zertifikatswechsel
slug: runbook-zertifikatswechsel
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 16.08.2026
owner: K. Lindner
tags: [runbook, zertifikate, mtls, sicherheit, wartung]
related: [adr-03-api-gateway-mtls, verschluesselungs-standard, sla-betriebsmodell, monitoring-alerting-schwellen, audit-trail-revisionssicherheit, runbook-zertifikatsrotation-mtls, adr-010-geheimnisverwaltung-hsm-kms]
summary: Standardverfahren für die geplante Rotation von mTLS-Client- und Server-Zertifikaten im Dual-Trust-Modus ohne Unterbrechung des SEPA-Betriebs.
---

# Runbook · Unterbrechungsfreier mTLS-Zertifikatswechsel

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-CERT-05` | 1.2 | 16.08.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Gemäß [[adr-03-api-gateway-mtls]] haben alle internen X.509-Dienstzertifikate eine maximale Laufzeit von **90 Tagen**. Dieses Runbook stellt sicher, dass reguläre Zertifikatswechsel ohne Ausfallzeit und außerhalb des nächtlichen SEPA-Laufs erfolgen. Für automatisierte KMS-Erneuerungen und Notfall-Rotationen gilt ergänzend [[runbook-zertifikatsrotation-mtls]].

## 1. Zeitfenster & Vorlauf
- **Vorlauf:** Mindestens **14 Tage** vor Ablauf (Auslösung über die 21-Tage-Warnung in [[monitoring-alerting-schwellen]]).
- **Durchführung:** Regulär im Wartungsfenster (**Sonntags 02:00 bis 05:00 Uhr** laut [[sla-betriebsmodell]], nach 5 Werktagen Vorankündigung) oder per Dual-Trust-Hot-Reload nach Vier-Augen-Freigabe.
- **Produktionsschutz:** Zwischen **21:30 Uhr** und Abschluss des [[runbook-tagesabschluss]] werktags ist jeder Zertifikatswechsel gesperrt ([[batch-scheduling-abhaengigkeitsgraph]]).

## 2. Vier-Schritte-Rotation (Dual-Trust-Verfahren)

| ID | Rotationsschritt | Technische Ausführung | Verifikationskriterium |
|---|---|---|---|
| **ZW-01** | **Neues Zertifikat beantragen** | Ausstellung über interne Sub-CA (`CertTrust`) + KMS mit ECDSA P-384 / RSA-4096 | Konform zu [[verschluesselungs-standard]] & [[adr-010-geheimnisverwaltung-hsm-kms]] |
| **ZW-02** | **Truststore erweitern** | `gateway_ctl --reload-trust` lädt neues Zertifikat parallel zum Altzertifikat | Truststore-Hash identisch auf RZ-Nord & RZ-Süd ([[adr-009-multi-region-replikation]]) |
| **ZW-03** | **Clients umschalten** | Rollierender Switch aller Dienste & 30 Minuten Beobachtung der Handshakes | `0` TLS-Fehler in [[adr-05-observability-telemetry]] |
| **ZW-04** | **Altzertifikat entfernen** | Widerruf Altzertifikat (CRL) & Bereinigung aus Gateway-Truststore | Audit-Eintrag im **12-Monats-WORM-Speicher** ([[audit-trail-revisionssicherheit]]) |

## 3. Rückfall-Option & Notfall-Abgrenzung
- Bei unerwarteten HTTP-`403`- oder TLS-Handshake-Fehlern sofort das vorherige Zertifikatsbündel reaktivieren und den Vorfall im [[audit-trail-revisionssicherheit]] dokumentieren.
- Steigt `api_gateway_5xx_rate` über `2,0 %` ([[monitoring-alerting-schwellen]]), erfolgt nach **30 Minuten** die Eskalation an **K. Lindner** ([[sla-betriebsmodell]]).
- Bei Verdacht auf Schlüsselkompromittierung greift sofort das verkürzte Notfall-Verfahren in [[runbook-zertifikatsrotation-mtls]] unter Einbindung von **S. Kramer**.

## 4. Vorbereitende Prüfcheckliste (T - 14 Tage vor Ablauf)

| ID | Vorbereitungspunkt | Nachweis / Werkzeug | Verantwortlich |
|---|---|---|---|
| **ZC-01** | **Restlaufzeit-Check aller X.509-Zertifikate** | Auswertung `mtls_cert_days_remaining` in [[adr-05-observability-telemetry]] | Betrieb |
| **ZC-02** | **Ankündigung Wartungsfenster (5 Werktage vorab)** | Change-Ticket für **Sonntags 02:00–05:00 Uhr** ([[sla-betriebsmodell]]) | **K. Lindner** |
| **ZC-03** | **KMS-/HSM-Verfügbarkeit in RZ-Nord & RZ-Süd** | Dual-Domain-Check gemäß [[adr-010-geheimnisverwaltung-hsm-kms]] | **S. Kramer** |
| **ZC-04** | **Prüfung nach Switch (`POST`/`GET` Endpunkte)** | Rauchtest gegen [[api-katalog-sepa-openbanking]] | Betrieb (`kb-ops-operator`) |

Verknüpft mit: [[adr-03-api-gateway-mtls]], [[verschluesselungs-standard]], [[sla-betriebsmodell]], [[monitoring-alerting-schwellen]], [[audit-trail-revisionssicherheit]], [[runbook-zertifikatsrotation-mtls]], [[adr-010-geheimnisverwaltung-hsm-kms]].
