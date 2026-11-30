---
title: Runbook · Unterbrechungsfreier mTLS-Zertifikatswechsel
slug: runbook-zertifikatswechsel
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 16.08.2026
owner: K. Lindner
tags: [runbook, zertifikate, mtls, sicherheit, wartung]
related: [adr-03-api-gateway-mtls, verschluesselungs-standard, sla-betriebsmodell, monitoring-alerting-schwellen]
summary: Standardverfahren für die geplante Rotation von mTLS-Client- und Server-Zertifikaten im Dual-Trust-Modus ohne Unterbrechung des SEPA-Betriebs.
---

# Runbook · Unterbrechungsfreier mTLS-Zertifikatswechsel

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-CERT-05` | 1.2 | 16.08.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Gemäß [[adr-03-api-gateway-mtls]] haben alle internen X.509-Dienstzertifikate eine maximale Laufzeit von 90 Tagen. Dieses Runbook stellt sicher, dass Zertifikatswechsel ohne Ausfallzeit und außerhalb des nächtlichen SEPA-Laufs erfolgen.

## 1. Zeitfenster & Vorlauf
- **Vorlauf:** Mindestens 14 Tage vor Ablauf (Auslösung über die 21-Tage-Warnung in [[monitoring-alerting-schwellen]]).
- **Durchführung:** Regulär im Wartungsfenster (**Sonntags 02:00 bis 05:00 Uhr** laut [[sla-betriebsmodell]]) oder per Dual-Trust-Hot-Reload nach Vier-Augen-Freigabe.

## 2. Vier-Schritte-Rotation (Dual-Trust-Verfahren)
1. **Neues Zertifikat beantragen:** Ausstellung über die interne Bank-PKI mit ECDSA P-384 / RSA-4096 gemäß [[verschluesselungs-standard]].
2. **Truststore erweitern:** Neues Zwischen-/Dienstzertifikat parallel zum bisherigen Zertifikat in den API-Gateway-Truststore laden (`gateway_ctl --reload-trust`).
3. **Clients umschalten:** Dienste rollierend auf das neue Client-Zertifikat umschalten und mTLS-Handshake-Metriken 30 Minuten lang beobachten.
4. **Altzertifikat entfernen:** Nach 0 Handshake-Fehlern altes Zertifikat widerrufen und aus dem Truststore entfernen.

## 3. Rückfall-Option
- Bei unerwarteten HTTP-`403`- oder TLS-Handshake-Fehlern sofort das vorherige Zertifikatsbündel reaktivieren und den Vorfall im [[audit-trail-revisionssicherheit]] dokumentieren.

Verknüpft mit: [[adr-03-api-gateway-mtls]], [[verschluesselungs-standard]], [[sla-betriebsmodell]], [[monitoring-alerting-schwellen]], [[audit-trail-revisionssicherheit]].
