---
title: ADR-002 · Append-Only Buchungsjournal (Event-Sourcing im Hauptbuch)
slug: adr-02-event-sourcing-ledger
category: entscheidung
group: Architektur & Governance
status: Akzeptiert
updated: 08.06.2026
owner: T. Yilmaz
tags: [adr, ledger, hauptbuch, event-sourcing, revisionssicherheit]
related: [architektur-entscheidung-01, kernbank-hauptbuch-buchungslogik, datenmodell-kontokorrent, audit-trail-revisionssicherheit, gdpr-loeschkonzept-datenaufbewahrung, runbook-sepa-ruecklaeufer-r-transaktionen]
summary: Akzeptierter ADR-002: Unveränderliches Append-Only-Buchungsjournal für das Phase-1-Hauptbuch zur revisionssicheren Nachvollziehbarkeit aller SEPA-Stornos und Buchungen.
---

# ADR-002 · Append-Only Buchungsjournal (Event-Sourcing im Hauptbuch)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-002` | 1.1 | 08.06.2026 | Akzeptiert | T. Yilmaz ([[team-rollen-raci]]) |

## 1. Kontext & Problemstellung
Im Rahmen von **Kernbank 2026** ([[rfp-kernbank-2026]]) werden alle SEPA-Sammelbuchungen im nächtlichen Lauf verarbeitet. Klassische `UPDATE`-Operationen auf Kontosalden erschweren die lückenlose Nachprüfung von Korrekturbuchungen und widersprechen den strengen Revisionsanforderungen aus [[audit-trail-revisionssicherheit]] und [[bafin-pruefungsleitfaden-marisk]].

## 2. Entscheidung
Das neue Hauptbuch ([[kernbank-hauptbuch-buchungslogik]]) speichert jede Soll- und Haben-Bewegung ausschließlich als unveränderlichen Append-Only-Eintrag in der Buchungstabelle `ledger_entries`:
- **Kein In-Place-Update:** Fehlerhafte Buchungen werden niemals überschrieben, sondern ausschließlich über explizite Gegenbuchungen (Storno-Referenz `reversal_of_entry_id`) korrigiert — insbesondere bei SEPA-Rückläufern in [[runbook-sepa-ruecklaeufer-r-transaktionen]].
- **Kryptografische Verkettung:** Jeder Tagesabschluss-Block enthält eine SHA-256-Prüfsumme über den Vorgängerblock und die Tagesbewegungen gemäß [[verschluesselungs-standard]].
- **Kopplung an Transactional Outbox:** Der Eintrag in `ledger_entries` und der zugehörige Outbox-Datensatz ([[architektur-entscheidung-01]]) erfolgen zwingend innerhalb derselben ACID-Datenbanktransaktion.

## 3. Verworfene Alternativen & Technische Abwägung

| ID | Alternative | Bewertung | Grund der Verwerfung |
|---|---|---|---|
| **AL-01** | **In-Place-Salden-Update (`UPDATE balance`)** | Geringerer Speicherbedarf | Verliert lückenlose Historie; erschwert Prüfsummen-Nachweis im Meldewesen |
| **AL-02** | **Separates Audit-Trigger-Log ohne Verkettung** | Nachträglich anfügbar | Anfällig für Drift zwischen Fachbuchung und Log; keine kryptografische Block-Kette |
| **AL-03** | **Asynchrones Event-Publish nach Commit** | Entkoppelt ohne Outbox-Tabelle | Risiko verlorener Events bei Crash; verletzt **15 Minuten RPO** |

## 4. Konsequenzen für Betrieb, Datenschutz & Performance
- **Speicherbedarf & Partitionierung:** Das Datenvolumen wächst linear mit dem Transaktionsaufkommen; daher greift die monatliche Tabellen-Aufteilung aus [[adr-04-datenbank-partitionierung]] (18 Monate aktiv auf NVMe, danach Kalt-Tablespace).
- **Antwortzeit im Tagesabschluss:** Saldenabfragen nutzen materialisierte Tagesend-Snapshots (`account_balance_snapshots`), sodass der [[runbook-tagesabschluss]] und `/api/v1/ledger/accounts/{refId}/balance` ([[api-katalog-sepa-openbanking]]) Antwortzeiten unter 120 Millisekunden erreichen (im Benchmark [[performance-benchmark-lasttest-100k]]: p99 bei 89 ms).
- **DSGVO-Vereinbarkeit:** Da `ledger_entries` gemäß [[datenmodell-kontokorrent]] und [[datenschutz-leitlinie]] nur `account_ref_id` und `betrag_hash` ohne Klartext-PII speichert, bleibt das Append-Only-Journal vollständig konform zum Krypto-Shredding in [[gdpr-loeschkonzept-datenaufbewahrung]].
- **Meldewesen-Kopplung:** Mit [[change-request-02-reporting-export]] wird die tägliche SHA-256-Kette direkt über `<LedgerChainHash>` in [[bafin-meldewesen-schnittstelle]] eingebettet.
- **Replikation & Recovery:** Im Katastrophenfall verifiziert Schritt `WR-05` in [[runbook-datenbank-failover-wal-recovery]] die Unversehrtheit der SHA-256-Kette nach Promotion in RZ-Süd.

Verknüpft mit: [[architektur-entscheidung-01]], [[kernbank-hauptbuch-buchungslogik]], [[datenmodell-kontokorrent]], [[adr-04-datenbank-partitionierung]], [[audit-trail-revisionssicherheit]], [[gdpr-loeschkonzept-datenaufbewahrung]], [[runbook-sepa-ruecklaeufer-r-transaktionen]].
