---
title: Runbook · Automatisierte & Notfall-Zertifikatsrotation (mTLS / PKI)
slug: runbook-zertifikatsrotation-mtls
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 17.08.2026
owner: K. Lindner
tags: [runbook, mtls, zertifikate, rotation, notfall, pki]
summary: Ergänzendes Detail-Runbook für automatisierte mTLS-Erneuerung über KMS/PKI sowie sofortige Notfall-Rotation bei Kompromittierungsverdacht im Dual-Trust-Modus.
---

# Runbook · Automatisierte & Notfall-Zertifikatsrotation (mTLS / PKI)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-CERT-ROT-11` | 1.1 | 17.08.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Während [[runbook-zertifikatswechsel]] den regulären Quartalswechsel im Wartungsfenster beschreibt, regelt dieses Runbook die automatisierte Vorab-Erneuerung über das interne KMS ([[adr-010-geheimnisverwaltung-hsm-kms]]) sowie die **sofortige Notfall-Rotation** bei Schlüsselkompromittierung oder abgelaufenen Dienstzertifikaten am [[adr-03-api-gateway-mtls]].

## 1. Überwachung & Schwellenwerte (Aus [[monitoring-alerting-schwellen]])
- **P3-Warnung:** Unterschreitet `mtls_cert_days_remaining` den gelben Schwellenwert aus [[monitoring-alerting-schwellen]], stößt das KMS automatisch einen Erneuerungsauftrag an die interne Sub-CA (`CertTrust`, `TP-03` im [[outsourcing-register-dora-art28]]) an.
- **P1/P2-Alarm:** Bei roter Restlaufzeit-Warnung oder sprunghaftem Anstieg von `api_gateway_5xx_rate` erfolgt eine sofortige Bereitschafts-Prüfung außerhalb des Regelzyklus.

## 2. Standard- vs. Notfall-Rotation im Vergleich

| ID | Verfahren | Auslöser | Zeitfenster | Dual-Trust-Dauer | Freigabe |
|---|---|---|---|---|---|
| **CR-01** | **Geplante Rotation** | Restlaufzeit < 21 Tage | **Sonntags 02:00–05:00 Uhr** ([[sla-betriebsmodell]]) | 30 Minuten Beobachtung | Vier-Augen (`kb-ops-operator`) |
| **CR-02** | **Notfall-Rotation (Kompromittierung)** | Verdacht auf Key-Leak / P1-Alarm | Sofort (außerhalb des **22:00-Uhr-Batches**, falls möglich) | Max. 10 Minuten, danach CRL-Widerruf | **K. Lindner** & **S. Kramer** |

## 3. Notfall-Ablauf bei kompromittiertem Dienstzertifikat
1. **Neuen Schlüssel im HSM/KMS generieren:** Erzeugung eines frischen ECDSA-P-384-Schlüsselpaars nach [[verschluesselungs-standard]] (`kms_cert_ctl --issue --emergency`).
2. **Truststore parallel laden:** Neues Zertifikat über `gateway_ctl --reload-trust` aktivieren, sodass gültige Dienste keine Verbindungsabbrüche erleiden.
3. **Dienste rollierend neu verbinden:** Betroffene Worker oder Adapter neu starten, bis alle Handshakes auf dem neuen Zertifikat laufen (`100 %` fehlerfreie Handshakes analog [[notfalltest-protokoll-q2]]).
4. **Kompromittiertes Zertifikat widerrufen:** Eintrag in die interne Certificate Revocation List (CRL) und Entfernung aus dem Gateway-Truststore.
5. **Nachanalyse & Audit:** Meldung an **S. Kramer** zur Prüfung auf mögliche DORA-Meldepflicht ([[krisenkommunikationsplan-kunden-aufsicht]]) sowie vollständige Ablage im **12-Monats-Audit-Log** ([[audit-trail-revisionssicherheit]]).

## 4. Schutz gegen Ausfall des 22:00-Uhr-SEPA-Batches
- Automatisierte Rotations-Jobs sind während des gesamten abendlichen Produktionsfensters bis zum Abschluss des [[runbook-tagesabschluss]] werktags technisch gesperrt, damit laufende SEPA-Batches niemals durch Truststore-Reloads gestört werden ([[batch-scheduling-abhaengigkeitsgraph]]).

## 5. Verifikations-Checkliste nach Abschluss der Rotation

| ID | Prüfpunkt nach Truststore-Reload | Ziel-Ergebnis | Werkzeug / Quelle |
|---|---|---|---|
| **ZR-01** | mTLS-Handshake-Fehlerrate am Gateway | `0` Handshake-Fehler (`api_gateway_5xx_rate` unauffällig) | [[adr-03-api-gateway-mtls]], [[monitoring-alerting-schwellen]] |
| **ZR-02** | RZ-Süd-Standby-Truststore-Sync | Identischer Truststore-Hash in RZ-Nord und RZ-Süd | [[adr-009-multi-region-replikation]] |
| **ZR-03** | CRL-Status des Altzertifikats (bei Notfall) | Altzertifikat auf `REVOKED` gesetzt und entfernt | [[adr-010-geheimnisverwaltung-hsm-kms]] |
| **ZR-04** | Revisionssichere Ablage | Wechselprotokoll im **12-Monats-Audit-Log** gespeichert | [[audit-trail-revisionssicherheit]] |

Verknüpft mit: [[runbook-zertifikatswechsel]], [[adr-03-api-gateway-mtls]], [[adr-010-geheimnisverwaltung-hsm-kms]], [[verschluesselungs-standard]], [[monitoring-alerting-schwellen]], [[audit-trail-revisionssicherheit]].
