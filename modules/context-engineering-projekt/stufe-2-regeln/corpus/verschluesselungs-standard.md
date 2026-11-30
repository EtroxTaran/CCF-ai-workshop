---
title: Kryptografie- & Verschlüsselungsstandard (Kernbank 2026)
slug: verschluesselungs-standard
category: entscheidung
group: Architektur & Governance
status: Verbindlich
updated: 19.06.2026
owner: S. Kramer
tags: [kryptografie, verschluesselung, tls, aes, sicherheit]
related: [adr-03-api-gateway-mtls, runbook-zertifikatswechsel, datenschutz-leitlinie, audit-trail-revisionssicherheit]
summary: Verbindliche Vorgaben für Transport- (TLS 1.3), Speicherverschlüsselung (AES-256-GCM), Hash-Ketten (SHA-256) und HSM-gestützte Schlüsselverwaltung.
---

# Kryptografie- & Verschlüsselungsstandard (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `SEC-CRYPTO-01` | 1.2 | 19.06.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Dieser Standard legt die zugelassenen kryptografischen Algorithmen, Schlüssellängen und Rotationszyklen für sämtliche Komponenten von **Kernbank 2026** fest.

## 1. Zugelassene Verfahren

| Schutzbereich | Verbindlicher Standard | Minimale Schlüssellänge / Hinweis |
|---|---|---|
| **Transport (In-Transit)** | **TLS 1.3** mit mTLS ([[adr-03-api-gateway-mtls]]) | ECDSA P-384 oder RSA-4096 |
| **Speicher (At-Rest)** | **AES-256-GCM** (Datenbank, Snapshots, Backups) | 256 Bit, HSM-verwaltete Master-Keys |
| **Integrität & Hashes** | **SHA-256** / HMAC-SHA-256 | Für Betrags-Hashwerte & [[adr-02-event-sourcing-ledger]] |
| **Zertifikats-Rotation** | Maximal 90 Tage Laufzeit | Ablauf gemäß [[runbook-zertifikatswechsel]] |

## 2. Schlüsselverwaltung & Verbote
- **HSM-Pflicht:** Master-Schlüssel werden ausschließlich in bankeigenen Hardware-Sicherheitsmodulen (HSM) in RZ-Nord und RZ-Süd erzeugt und verlassen das HSM niemals im Klartext.
- **Unzulässige Verfahren:** MD5, SHA-1, 3DES sowie TLS 1.0–1.2 sind in allen Umgebungen technisch gesperrt.
- **Quellcode-Hygiene:** Private Schlüssel, Zertifikats-Passphrasen oder API-Tokens dürfen niemals in Git-Repositories oder Konfigurationsdateien im Klartext abgelegt werden ([[datenschutz-leitlinie]]).

Verknüpft mit: [[adr-03-api-gateway-mtls]], [[runbook-zertifikatswechsel]], [[datenschutz-leitlinie]], [[adr-02-event-sourcing-ledger]], [[audit-trail-revisionssicherheit]].
