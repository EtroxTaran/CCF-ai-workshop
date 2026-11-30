---
title: ADR-002 · Append-Only Buchungsjournal (Event-Sourcing im Hauptbuch)
slug: adr-02-event-sourcing-ledger
category: entscheidung
group: Architektur & Governance
status: Akzeptiert
updated: 08.06.2026
owner: T. Yilmaz
tags: [adr, ledger, hauptbuch, event-sourcing, revisionssicherheit]
related: [architektur-entscheidung-01, kernbank-hauptbuch-buchungslogik, datenmodell-kontokorrent, audit-trail-revisionssicherheit]
summary: Akzeptierter ADR-002: Unveränderliches Append-Only-Buchungsjournal für das Phase-1-Hauptbuch zur revisionssicheren Nachvollziehbarkeit aller SEPA-Stornos und Buchungen.
---

# ADR-002 · Append-Only Buchungsjournal (Event-Sourcing im Hauptbuch)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ADR-002` | 1.1 | 08.06.2026 | Akzeptiert | T. Yilmaz ([[team-rollen-raci]]) |

## 1. Kontext & Problemstellung
Im Rahmen von **Kernbank 2026** ([[rfp-kernbank-2026]]) werden alle SEPA-Sammelbuchungen im nächtlichen Lauf verarbeitet. Klassische `UPDATE`-Operationen auf Kontosalden erschweren die lückenlose Nachprüfung von Korrekturbuchungen und widersprechen den strengen Revisionsanforderungen aus [[audit-trail-revisionssicherheit]].

## 2. Entscheidung
Das neue Hauptbuch ([[kernbank-hauptbuch-buchungslogik]]) speichert jede Soll- und Haben-Bewegung ausschließlich als unveränderlichen Append-Only-Eintrag in der Buchungstabelle `ledger_entries`:
- **Kein In-Place-Update:** Fehlerhafte Buchungen werden niemals überschrieben, sondern ausschließlich über explizite Gegenbuchungen (Storno-Referenz `reversal_of_entry_id`) korrigiert.
- **Kryptografische Verkettung:** Jeder Tagesabschluss-Block enthält eine SHA-256-Prüfsumme über den Vorgängerblock und die Tagesbewegungen gemäß [[verschluesselungs-standard]].
- **Kopplung an Transactional Outbox:** Der Eintrag in `ledger_entries` und der zugehörige Outbox-Datensatz ([[architektur-entscheidung-01]]) erfolgen zwingend innerhalb derselben ACID-Datenbanktransaktion.

## 3. Konsequenzen & Betrieb
- **Speicherbedarf:** Das Datenvolumen wächst linear mit dem Transaktionsaufkommen; daher greift die monatliche Tabellen-Aufteilung aus [[adr-04-datenbank-partitionierung]].
- **Performance im Tagesabschluss:** Saldenabfragen nutzen materialisierte Tagesend-Snapshots (`account_balance_snapshots`), sodass der [[runbook-tagesabschluss]] konstante Antwortzeiten unter 120 Millisekunden pro Kontoabruf erreicht.
- **Datenmodell:** Die konkrete Tabellenstruktur ist in [[datenmodell-kontokorrent]] spezifiziert.

Verknüpft mit: [[architektur-entscheidung-01]], [[kernbank-hauptbuch-buchungslogik]], [[datenmodell-kontokorrent]], [[adr-04-datenbank-partitionierung]], [[audit-trail-revisionssicherheit]].
