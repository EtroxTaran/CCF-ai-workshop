---
title: Penetrationstest-Abschlussbericht Q3 2026 (Synthetische Staging-Umgebung)
slug: penetrationstest-bericht-q3
category: dokument
group: Architektur & Governance
status: Abgenommen
updated: 16.09.2026
owner: S. Kramer
tags: [pentest, sicherheit, mtls, audit, schwachstellen, q3]
summary: Ergebnisse des Q3-Penetrationstests (07.–11.09.2026) auf der synthetischen Vorab-Umgebung: 0 kritische oder hohe Befunde, mTLS-Härtung und Outbox-Validierung bestätigt.
---

# Penetrationstest-Abschlussbericht Q3 2026 (Synthetische Staging-Umgebung)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `SEC-PENTEST-Q3` | 1.0 | 16.09.2026 | Abgenommen | S. Kramer ([[team-rollen-raci]]) |

Vom 07.09.2026 bis 11.09.2026 führte die unabhängige Prüfgesellschaft SecAudit im Auftrag von **Kernbank 2026** einen Gray-Box-Penetrationstest auf der vollständig isolierten, mit synthetischen Testdaten ([[testdaten-generator-konzept]]) betriebenen Vorab-Umgebung durch. Produktive Kundendaten waren gemäß [[datenschutz-leitlinie]] zu keinem Zeitpunkt vorhanden.

## 1. Geprüfter Testumfang & Methodik

| ID | Testbereich | Geprüfte Komponenten | Referenz-Standard | Ergebnis |
|---|---|---|---|---|
| **PT-01** | **API-Gateway & Transport** | TLS 1.3 Cipher Suites, mTLS-Zertifikatsprüfung, HTTP-`403`-Abweisung | [[adr-03-api-gateway-mtls]], [[verschluesselungs-standard]] | Bestanden (0 Befunde) |
| **PT-02** | **SEPA-XML-Parser (XXE/Injection)** | `pain.001.001.09` und `pain.008.001.08` XSD-Validierung | [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]] | Bestanden (0 Befunde) |
| **PT-03** | **Transactional Outbox & Replay** | Manipulation von `event_id`, Poison-Pill-Payloads, Replay-Befehle | [[architektur-entscheidung-01]], [[adr-008-idempotenz-duplikatpruefung]] | Bestanden (1 Hinweis) |
| **PT-04** | **IAM & Funktionstrennung** | Rechte-Eskalation zwischen `kb-ops-viewer`, `kb-ops-operator`, `kb-audit-reader` | [[iam-rollenkonzept-kernbank]], [[audit-trail-revisionssicherheit]] | Bestanden (2 Hinweise) |
| **PT-05** | **Observability & Log-Hygiene** | Prüfung auf versehentliche PII-Protokollierung im OTLP-Collector | [[adr-05-observability-telemetry]] | Bestanden (0 Befunde) |

## 2. Zusammenfassung der Befunde & Behebungsstatus

Insgesamt wurden **0 kritische**, **0 hohe** und **0 mittlere** Sicherheitsbefunde festgestellt. Drei geringfügige Härtungshinweise (Schweregrad *Niedrig*) wurden bis zum 15.09.2026 vollständig behoben und durch erneuten Regressionstest bestätigt:

| ID | Härtungshinweis | Technische Maßnahme | Behebungsstatus |
|---|---|---|---|
| **PF-01** | Rate-Limiting am Admin-Endpunkt | Begrenzung von `outbox_inspect` auf 30 Abfragen pro Minute je Client-Zertifikat ([[api-katalog-sepa-openbanking]]) | Geschlossen (14.09.2026) |
| **PF-02** | HTTP-Cache-Header am Gateway | Aktivierung von `Cache-Control: no-store` für sämtliche JSON-Antworten des internen Gateways | Geschlossen (14.09.2026) |
| **PF-03** | Sitzungs-Timeout `kb-ops-viewer` | Verkürzung der interaktiven Dashboard-Sitzung auf 8 Stunden Inaktivitäts-Ablauf | Geschlossen (15.09.2026) |

## 3. Spezifische Prüfung gegen Prompt- & Input-Injection
- Aufbauend auf dem Risiko externer unvertrauenswürdiger Eingaben (analog zur Demo-Signatur in [[lieferanten-mail-notiz]]) prüfte der Test zusätzlich die strikte Trennung zwischen XML-Nutzlastfeldern (Verwendungszweck) und Steuerkommandos im Batch-Runner.
- Alle Verwendungszweck-Felder werden streng typisiert und parametrisiert verarbeitet; eine Befehlsausführung über Nutzlastzeichenketten ist technisch ausgeschlossen.
- Zudem verifizierte SecAudit die HSM-Schlüsseltrennung aus [[adr-010-geheimnisverwaltung-hsm-kms]] sowie die Unveränderlichkeit des WORM-Speichers ([[audit-trail-revisionssicherheit]]).

## 4. Freigabe-Relevanz für Go-Live (15.10.2026)
- Alle Ergebnisse fließen als Nachweis in den [[bafin-pruefungsleitfaden-marisk]] sowie in das Abnahmekriterium **K-05** ([[abnahmekriterien-phase1]]) ein.
- Der nächste turnusmäßige Penetrationstest ist für Q2 2027 im Vorfeld von [[phase2-ausblick-2027]] vorgesehen.

Verknüpft mit: [[verschluesselungs-standard]], [[adr-03-api-gateway-mtls]], [[iam-rollenkonzept-kernbank]], [[bafin-pruefungsleitfaden-marisk]], [[abnahmekriterien-phase1]], [[datenschutz-leitlinie]].
