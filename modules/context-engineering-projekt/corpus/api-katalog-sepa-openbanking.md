---
title: Interner API-Katalog · SEPA-Gateway & Phase-2-Abgrenzung
slug: api-katalog-sepa-openbanking
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 27.07.2026
owner: T. Yilmaz
tags: [api, katalog, mtls, sepa, openbanking, schnittstellen]
summary: Spezifikation aller internen mTLS-API-Endpunkte von Phase 1 (SEPA-Einreichung, Hauptbuch-Abfrage, Outbox-Steuerung) sowie Abgrenzung zu geplanten Phase-2-Open-Banking-APIs.
---

# Interner API-Katalog · SEPA-Gateway & Phase-2-Abgrenzung

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ARCH-API-01` | 1.4 | 27.07.2026 | Verbindlich | T. Yilmaz ([[team-rollen-raci]]) |

Dieser Katalog dokumentiert sämtliche produktiven internen Schnittstellen von **Kernbank 2026** (Phase 1) hinter dem zentralen API-Gateway aus [[adr-03-api-gateway-mtls]]. Alle Endpunkte kommunizieren ausschließlich im internen Banknetzwerk mit TLS 1.3 und X.509-Client-Zertifikaten ([[verschluesselungs-standard]]) — eine öffentliche Internet-Exposition besteht nicht.

## 1. Produktive API-Endpunkte (Phase 1)

| ID | Endpunkt & Methode | Konsument / IAM-Rolle | Zweck & Referenz | Timeout / Limit |
|---|---|---|---|---|
| **EP-01** | `POST /api/v1/sepa/sct/batches` | Interner Einreichungs-Service | Annahme `pain.001.001.09` Sammler bis 21:30 Uhr ([[sepa-sct-schnittstelle]]) | 5 Sek. / 50 MB |
| **EP-02** | `POST /api/v1/sepa/sdd/batches` | Interner Lastschrift-Adapter | Annahme `pain.008.001.08` inkl. Mandatsprüfung ([[sepa-sdd-lastschrift]]) | 5 Sek. / 50 MB |
| **EP-03** | `GET /api/v1/sepa/batches/{id}/status` | `kb-ops-viewer`, Fachbereich | Statusabfrage & `pain.002`-Ablehnungsgründe ([[runbook-zahlungslauf]]) | 1 Sek. / 120 Req/Min |
| **EP-04** | `GET /api/v1/ledger/accounts/{refId}/balance` | Meldewesen, EOD-Prüfung | Saldenabruf aus `account_balance_snapshots` ([[adr-02-event-sourcing-ledger]]) | 500 ms |
| **EP-05** | `POST /api/v1/ledger/reversals` | R-Transaktions-Service | Append-Only-Gegenbuchung bei `pacs.004` ([[runbook-sepa-ruecklaeufer-r-transaktionen]]) | 2 Sek. / Idempotenz-Key |
| **EP-06** | `GET /api/v1/ops/outbox/inspect` | `kb-ops-operator` | Diagnose hängender Events (`outbox_inspect`) ([[penetrationstest-bericht-q3]]) | 2 Sek. / 30 Req/Min |
| **EP-07** | `POST /api/v1/ops/outbox/replay` | `kb-ops-operator` (Vier-Augen) | Auslösung von `replay_outbox --dry-run` / `--execute` ([[runbook-outbox-stau]]) | 30 Sek. / Audit-Pflicht |

## 2. Einheitliche Header-, Idempotenz- & Fehlerkonventionen

Alle schreibenden API-Aufrufe (`POST`) erzwingen am Gateway folgende Standard-Header gemäß [[adr-008-idempotenz-duplikatpruefung]]:
- **`X-Idempotency-Key`:** Pflicht-UUIDv4 pro Einreichung oder Storno-Anfrage; verhindert Doppelverarbeitung bei Netzwerk-Timeouts.
- **`X-Correlation-Id`:** Wird als `trace_id` an [[adr-05-observability-telemetry]] und die Transactional Outbox weitergereicht.
- **Fehlerformat (RFC 7807 Problem Details):** Strukturierte Fehlercodes (`ERR-IDEMP-409` bei Duplikat, `ERR-AUTH-403` bei fehlender IAM-Berechtigung, `ERR-SCHEMA-422` bei XSD-Verletzung) ohne Preisgabe von internen Stack-Traces oder Klartext-PII ([[datenschutz-leitlinie]]).

## 3. Abgrenzung zu Open Banking & Phase 2 (2027)

| ID | Themenfeld | Phase 1 (Go-Live 15.10.2026) | Phase 2 (Ausblick 2027) | Referenz |
|---|---|---|---|---|
| **OB-01** | **Externe PSD2/Open-Banking-APIs** | **Nicht enthalten** (nur interne Clearing-Wege) | Geprüfte Schnittstellenöffnung nach separater Ausschreibung | [[rfp-kernbank-2026]], [[phase2-ausblick-2027]] |
| **OB-02** | **SEPA Instant Payment API** | **Nicht enthalten** (nur 22:00-Uhr-Batch) | Echtzeit-Endpunkt unter 10 Sek. in Vorstudie | [[phase2-ausblick-2027]] |
| **OB-03** | **Endkunden-Mobile-API** | **Explizites Nicht-Ziel** | Gesondertes Fachprojekt | [[rfp-kernbank-2026]] |

## 4. Überwachung & Zertifikatslebenszyklus
- Überschreitet `api_gateway_5xx_rate` die definierten Warn- und Alarmschwellen in [[monitoring-alerting-schwellen]], wird automatisch das Betriebsteam alarmiert.
- Alle Client-Zertifikate werden nach [[runbook-zertifikatswechsel]] und [[runbook-zertifikatsrotation-mtls]] innerhalb der zulässigen Laufzeit im Dual-Trust-Modus rotiert und 12 Monate im Audit-Protokoll nachgewiesen ([[audit-trail-revisionssicherheit]]).

Verknüpft mit: [[adr-03-api-gateway-mtls]], [[systemlandschaft-ueberblick]], [[adr-008-idempotenz-duplikatpruefung]], [[penetrationstest-bericht-q3]], [[phase2-ausblick-2027]], [[monitoring-alerting-schwellen]].
