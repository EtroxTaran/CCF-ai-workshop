---
title: Sprint-Review 14 · SEPA-Zahlungslauf & 2×-Ultimo-Lasttest
slug: sprint-review-14-zahlungslauf
category: dokument
group: Planung & Scope
status: Abgenommen
updated: 28.08.2026
owner: M. Berger
tags: [sprint-review, lasttest, sepa, zahlungslauf, abnahme]
related: [kapazitaetsplanung-2026, sepa-sct-schnittstelle, sepa-sdd-lastschrift, risikoregister-q3, sprint-review-15-dual-write, performance-benchmark-lasttest-100k, change-request-01-batch-puffer]
summary: Ergebnisse aus Sprint 14: Nachweis des 2×-Ultimo-Lasttests (330.000 synthetische Buchungen in 104 Minuten) sowie Abnahme der SCT- und SDD-Adapter.
---

# Sprint-Review 14 · SEPA-Zahlungslauf & 2×-Ultimo-Lasttest

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `SR-KB26-14` | 1.0 | 28.08.2026 | Abgenommen | M. Berger ([[team-rollen-raci]]) |

Zusammenfassung der abgenommenen Liefergegenstände aus Sprint 14 (17.08.–28.08.2026) mit Schwerpunkt auf Durchsatzstabilität für Risiko **R-01** ([[risikoregister-q3]]) und Vorbereitung auf Abnahmekriterium **K-01** ([[abnahmekriterien-phase1]]).

## 1. Abgenommene Inkremente
- **2×-Ultimo-Lasttest erfolgreich:** Mit 330.000 synthetischen Buchungen aus dem [[testdaten-generator-konzept]] schloss der Lasttest-Lauf deutlich vor dem regulären Clearing-Abschluss um **01:00 Uhr** in **104 Minuten** ab — weit unterhalb der 120-Minuten-Grenze aus [[kapazitaetsplanung-2026]] (Detailmetriken siehe [[performance-benchmark-lasttest-100k]]).
- **SCT- & SDD-Adapter komplett:** Beide Fachschnittstellen ([[sepa-sct-schnittstelle]] und [[sepa-sdd-lastschrift]]) verarbeiteten Rückläufer (`pacs.004`, [[runbook-sepa-ruecklaeufer-r-transaktionen]]) und Mandatsprüfungen fehlerfrei.
- **Outbox-Spitze unter Kontrolle:** Maximale Queue-Tiefe während des Lasttests lag bei 1.420 Events — weit unter der **5.000-Events-Alarmschwelle** ([[runbook-outbox-stau]]).
- **Idempotenz & Worker-Skalierung (CR-01):** Der Ausbau auf 12 parallele Worker ([[change-request-01-batch-puffer]]) lief unter zweistufigem Duplikatschutz ([[adr-008-idempotenz-duplikatpruefung]]) mit **0 Doppelbuchungen**.

## 2. Abnahme-Metriken im Überblick

| ID | Sprint-14-Prüfpunkt | Zielvorgabe | Gemessener Wert | Status |
|---|---|---|---|---|
| **SA-01** | **Batch-Laufzeit (330.000 Posten)** | < 120 Min. (vor **01:00 Uhr**) | **104 Minuten** | Abgenommen |
| **SA-02** | **Max. Outbox-Tiefe (`R-02`)** | < **5.000 offene Events** | 1.420 Events | Abgenommen |
| **SA-03** | **DB-Commit p95 (`ledger_entries`)** | < 25 ms | 11,8 ms | Abgenommen |
| **SA-04** | **EOD-Saldenabruf p99** | < 120 ms ([[adr-02-event-sourcing-ledger]]) | 89 ms | Abgenommen |

## 3. Validierte Randfälle & Fehler-Simulationen

| ID | Getestetes Fehlerszenario | Beobachtetes Verhalten | Referenz |
|---|---|---|---|
| **SF-01** | **Doppelte `pain.001`-Einreichung** | Saubere Abweisung via `ERR-IDEMP-409` / `AM05` | [[adr-008-idempotenz-duplikatpruefung]] |
| **SF-02** | **TARGET2-Feiertags-Valutaverschiebung** | Automatische Wertstellung auf nächsten Bankarbeitstag | [[fachkonzept-zinsermittlung-valutierung]] |
| **SF-03** | **Kontrollierter Broker-Stopp (8 Min.)** | Aufholen per `replay_outbox --dry-run` und `--execute` ohne Verlust | [[runbook-outbox-stau]] |
| **SF-04** | **Verwendungszweck mit Sonderzeichen** | Parametrisierte XML-Prüfung ohne Injection-Risiko | [[penetrationstest-bericht-q3]] |

## 4. Offene Übergabe an Sprint 15 & Betrieb
- Finalisierung des Hash-Vergleichsmoduls für die **14-tägige Dual-Write-Phase** (dokumentiert in [[sprint-review-15-dual-write]]).
- Alle Lasttest-Protokolle enthalten ausschließlich synthetische Testdaten gemäß [[datenschutz-leitlinie]] und sind im **12-Monats-Audit-Log** ([[audit-trail-revisionssicherheit]]) abgelegt.
- Die Ergebnisse dienen als verbindlicher Teilnachweis für Abnahmekriterium **K-01** in [[abnahmekriterien-phase1]] und wurden im [[lenkungsausschuss-protokoll-q3]] bestätigt.

Verknüpft mit: [[kapazitaetsplanung-2026]], [[sepa-sct-schnittstelle]], [[sepa-sdd-lastschrift]], [[sprint-review-15-dual-write]], [[risikoregister-q3]], [[performance-benchmark-lasttest-100k]], [[change-request-01-batch-puffer]].
