---
title: Kryptografie- & Verschlüsselungsstandard (Kernbank 2026)
slug: verschluesselungs-standard
category: entscheidung
group: Architektur & Governance
status: Verbindlich
updated: 19.06.2026
owner: S. Kramer
tags: [kryptografie, verschluesselung, tls, aes, sicherheit]
related: [adr-03-api-gateway-mtls, runbook-zertifikatswechsel, datenschutz-leitlinie, audit-trail-revisionssicherheit, adr-010-geheimnisverwaltung-hsm-kms, runbook-zertifikatsrotation-mtls, penetrationstest-bericht-q3]
summary: Verbindliche Vorgaben für Transport- (TLS 1.3), Speicherverschlüsselung (AES-256-GCM), Hash-Ketten (SHA-256) und HSM-gestützte Schlüsselverwaltung.
---

# Kryptografie- & Verschlüsselungsstandard (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `SEC-CRYPTO-01` | 1.2 | 19.06.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Dieser Standard legt die zugelassenen kryptografischen Algorithmen, Schlüssellängen und Rotationszyklen für sämtliche Komponenten von **Kernbank 2026** fest und erfüllt die Sicherheitsanforderungen aus [[dora-ikt-risikorahmen]] und [[bafin-pruefungsleitfaden-marisk]] (BAIT Kap. 5).

## 1. Zugelassene Verfahren

| ID | Schutzbereich | Verbindlicher Standard | Minimale Schlüssellänge / Hinweis |
|---|---|---|---|
| **CR-A1** | **Transport (In-Transit)** | **TLS 1.3** mit mTLS ([[adr-03-api-gateway-mtls]]) | ECDSA P-384 oder RSA-4096; `Cache-Control: no-store` |
| **CR-A2** | **Speicher (At-Rest)** | **AES-256-GCM** (Datenbank, Snapshots, Backups) | 256 Bit, HSM-verwaltete Master-Keys ([[adr-010-geheimnisverwaltung-hsm-kms]]) |
| **CR-A3** | **Integrität & Hashes** | **SHA-256** / HMAC-SHA-256 | Für `betrag_hash` & [[adr-02-event-sourcing-ledger]] |
| **CR-A4** | **Meldewesen-Transport** | SFTP mit ECDSA P-384 & AES-256 | Signierter Export ([[bafin-meldewesen-schnittstelle]]) |
| **CR-A5** | **Zertifikats-Rotation** | Maximal **90 Tage** Laufzeit | Regulär [[runbook-zertifikatswechsel]], Notfall [[runbook-zertifikatsrotation-mtls]] |

## 2. Schlüsselverwaltung, HSM-Cluster & Verbote
- **HSM-Pflicht:** Master-Schlüssel (KEK) werden ausschließlich in bankeigenen Hardware-Sicherheitsmodulen (**HSM**) in **RZ-Nord** und **RZ-Süd** (Dual-Domain-Verbund laut [[adr-010-geheimnisverwaltung-hsm-kms]]) erzeugt und verlassen das HSM niemals im Klartext.
- **Unzulässige Verfahren:** MD5, SHA-1, 3DES sowie TLS 1.0–1.2 sind in allen Umgebungen technisch gesperrt (im [[penetrationstest-bericht-q3]] erfolgreich verifiziert).
- **Quellcode-Hygiene:** Private Schlüssel, Zertifikats-Passphrasen oder API-Tokens dürfen niemals in Git-Repositories oder Konfigurationsdateien im Klartext abgelegt werden ([[datenschutz-leitlinie]]).
- **Krypto-Shredding (DSGVO):** Das Löschkonzept [[gdpr-loeschkonzept-datenaufbewahrung]] nutzt die Trennung zwischen verschlüsseltem Kundenregister und pseudonymem Buchungskern zur DSGVO-konformen Entkopplung.

## 3. Audit, Wartung & Drittparteien
- Die Wartung der HSM-Cluster durch Helios HSM-Technik AG wird als `TP-02` im [[outsourcing-register-dora-art28]] überwacht.
- Jeder Schlüsselwechsel, jede Zertifikatsrotation und jede CRL-Sperrung wird für mindestens **12 Monate** revisionssicher im WORM-Speicher dokumentiert ([[audit-trail-revisionssicherheit]]).

## 4. Prüf- & Härtungskatalog (Vor Go-Live 15.10.2026)

| ID | Kryptografische Kontrolle | Verifikations-Methode | Abnahme-Nachweis |
|---|---|---|---|
| **KV-01** | **TLS 1.0–1.2 Deaktivierung am Gateway** | Automatisierter Cipher-Scan auf Staging & Produktion | [[penetrationstest-bericht-q3]] (`PT-01`) |
| **KV-02** | **AES-256-GCM für DB & WAL-Backups** | Prüfung HSM-Key-Binding in RZ-Nord & RZ-Süd | [[adr-010-geheimnisverwaltung-hsm-kms]] |
| **KV-03** | **SHA-256-Kette im Tagesabschluss** | Verifikation `<LedgerChainHash>` im XML-Export | [[change-request-02-reporting-export]] |
| **KV-04** | **Secret-Scanning in Git & Pipelines** | Pre-Commit-Check blockiert Klartext-Keys/Tokens | [[iam-rollenkonzept-kernbank]] |

Verknüpft mit: [[adr-03-api-gateway-mtls]], [[runbook-zertifikatswechsel]], [[datenschutz-leitlinie]], [[adr-02-event-sourcing-ledger]], [[audit-trail-revisionssicherheit]], [[adr-010-geheimnisverwaltung-hsm-kms]], [[penetrationstest-bericht-q3]].
