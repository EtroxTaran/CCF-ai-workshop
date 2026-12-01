---
title: ADR-010 · Geheimnisverwaltung, HSM & Internes KMS
slug: adr-010-geheimnisverwaltung-hsm-kms
category: entscheidung
group: Architektur & Governance
status: Akzeptiert
updated: 13.07.2026
owner: S. Kramer
tags: [adr, hsm, kms, secrets, kryptografie, sicherheit]
summary: Akzeptierter ADR-010: Zentrale Geheimnis- und Schlüsselverwaltung über redundante bankeigene HSM-Cluster in RZ-Nord und RZ-Süd sowie kurzlebige dynamische Tokens.
---

# ADR-010 · Geheimnisverwaltung, HSM & Internes KMS

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-010` | 1.1 | 13.07.2026 | Akzeptiert | S. Kramer ([[team-rollen-raci]]) |

## 1. Kontext & Anforderungen
Der [[verschluesselungs-standard]] sowie [[adr-03-api-gateway-mtls]] schreiben für **Kernbank 2026** durchgängige AES-256-GCM-Verschlüsselung, SHA-256-Integritätsketten, mTLS mit maximal 90 Tagen Zertifikatslaufzeit sowie ein striktes Verbot statischer Passwörter im Quellcode vor. Dafür ist eine einheitliche, hochverfügbare Schlüssel- und Geheimnisarchitektur über **RZ-Nord** und **RZ-Süd** erforderlich.

## 2. Architekturentscheidung
Alle kryptografischen Wurzelschlüssel und Dienst-Geheimnisse werden über ein internes **Key Management System (KMS)** mit direkt gekoppelten, redundanten **Hardware-Sicherheitsmodulen (HSM)** in RZ-Nord und RZ-Süd verwaltet:

| ID | Geheimnis-Typ | Speicher- / Erzeugungsort | Rotation / Gültigkeit | Zugriffsberechtigung |
|---|---|---|---|---|
| **KM-01** | **Master-Keys (KEK)** | Direkt im HSM (PKCS#11, nicht exportierbar) | Jährlich (Re-Wrapping der DEKs) | Ausschließlich HSM-Quorum (Vier-Augen-Prinzip) |
| **KM-02** | **Datenbank-DEK (AES-256-GCM)** | Verschlüsselt im internen KMS | Halbjährlich / bei Vorfall | Nur Datenbank-Service-Identität (mTLS) |
| **KM-03** | **mTLS-Dienstzertifikate** | Interne Sub-CA, privater Key im KMS | Maximal 90 Tage (Warnung < 21 Tage) | [[runbook-zertifikatswechsel]], [[runbook-zertifikatsrotation-mtls]] |
| **KM-04** | **SFTP-Schlüssel Meldewesen** | KMS-verwaltet (ECDSA P-384) | Alle 180 Tage | Nur [[bafin-meldewesen-schnittstelle]] |
| **KM-05** | **DB-Verbindungs-Credentials** | Dynamisch durch KMS erzeugt | Automatisch pro Arbeits-Lease | Keine statischen Passwörter in Config-Dateien |

## 3. Verworfene Alternativen
- **Lokale Keystores auf Anwendungsservern mit statischen Passphrasen:** Verworfen wegen erschwerter Rotation, fehlendem Audit-Nachweis und Risiko bei Server-Kompromittierung.
- **Externe SaaS-Secret-Manager außerhalb der Bank:** Verworfen gemäß [[rfp-kernbank-2026]] und [[outsourcing-register-dora-art28]], da alle Sicherheitskomponenten im bankeigenen RZ-Verbund verbleiben müssen.

## 4. Betrieb, DR-Fähigkeit & Audit
- **HSM-Synchronisation:** Beide HSM-Cluster in RZ-Nord und RZ-Süd sind im gesicherten Dual-Domain-Verbund gekoppelt, sodass beim Failover nach [[runbook-dr-failover]] und [[runbook-datenbank-failover-wal-recovery]] sofort alle Schlüssel in RZ-Süd verfügbar sind.
- **Revisionssicherheit:** Jeder Schlüsselzugriff, jede Token-Ausstellung und jede Rotation erzeugt einen unveränderlichen Eintrag im **12-Monats-WORM-Protokoll** ([[audit-trail-revisionssicherheit]]).
- **Drittparteien-Steuerung:** Die Wartung der HSM-Hardware durch Helios HSM-Technik AG ist als `TP-02` im [[outsourcing-register-dora-art28]] erfasst und durch [[penetrationstest-bericht-q3]] abgesichert.

## 5. Notfall- & Kontrollpflichten im Schlüsselbetrieb

| ID | Kontrollpunkt | Umsetzung / Nachweis | Verantwortliche Rolle |
|---|---|---|---|
| **HK-01** | **Vier-Augen-Prinzip Master-Key** | Smartcard-Quorum (2 aus 4 Schlüsselträgern) für HSM-Administration | **S. Kramer** + Security-Ops ([[iam-rollenkonzept-kernbank]]) |
| **HK-02** | **Secret-Scanning in CI/CD** | Automatischer Pre-Commit- und Build-Check blockiert Klartext-Schlüssel | Lead-Architektur (**T. Yilmaz**) |
| **HK-03** | **Notfall-Widerruf (CRL)** | Sofortiger Zertifikats-Widerruf bei Verdacht auf Kompromittierung | [[runbook-zertifikatsrotation-mtls]] |
| **HK-04** | **Backup-Verschlüsselung** | Alle DB-Snapshots verwenden HSM-geschützte AES-256-GCM-Schlüssel | [[verschluesselungs-standard]] |

Verknüpft mit: [[verschluesselungs-standard]], [[adr-03-api-gateway-mtls]], [[runbook-zertifikatswechsel]], [[runbook-zertifikatsrotation-mtls]], [[outsourcing-register-dora-art28]], [[audit-trail-revisionssicherheit]].
