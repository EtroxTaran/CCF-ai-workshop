---
title: Formale Abnahmekriterien & Go/No-Go-Matrix (Phase 1)
slug: abnahmekriterien-phase1
category: entscheidung
group: Planung & Scope
status: Verbindlich
updated: 25.09.2026
owner: M. Berger
tags: [abnahme, go-nogo, qualitaet, golive, kriterien]
related: [rfp-kernbank-2026, migrationsplan-phase1, notfalltest-protokoll-q2, dora-ikt-risikorahmen, lenkungsausschuss-protokoll-q3]
summary: Verbindlicher Katalog aller sieben Go/No-Go-Abnahmekriterien für den produktiven Go-Live am 15.10.2026 inklusive Zeichnungsrechten nach RACI.
---

# Formale Abnahmekriterien & Go/No-Go-Matrix (Phase 1)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `ACC-KB26-P1` | 1.2 | 25.09.2026 | Verbindlich | M. Berger ([[team-rollen-raci]]) |

Diese Matrix konkretisiert die Abnahmebedingungen aus [[rfp-kernbank-2026]] und [[migrationsplan-phase1]] für die finale Go/No-Go-Entscheidung vor dem **15. Oktober 2026**.

## 1. Verbindliche Go/No-Go-Kriterien (K-01 bis K-07)

| ID | Kriterium | Nachweisquelle | Zeichnung (RACI) |
|---|---|---|---|
| **K-01** | 2×-Ultimo-Lasttest < 120 Min. (vor 01:00 Uhr) | [[sprint-review-14-zahlungslauf]], [[kapazitaetsplanung-2026]] | K. Lindner |
| **K-02** | DR-Failover <= **4 Stunden RTO** & <= **15 Minuten RPO** | [[notfalltest-protokoll-q2]], [[runbook-dr-failover]] | K. Lindner |
| **K-03** | 14 Tage Dual-Write mit 100 % Hash-Übereinstimmung | [[migrationsplan-phase1]], [[sprint-review-15-dual-write]] | T. Yilmaz |
| **K-04** | 0 Echtdaten in Tests & **12-Monats-Audit-Log** aktiv | [[datenschutz-leitlinie]], [[audit-trail-revisionssicherheit]] | S. Kramer |
| **K-05** | Alle DORA-Kontrollfelder erfüllt & gezeichnet | [[dora-ikt-risikorahmen]] | S. Kramer |
| **K-06** | Budget <= **1,8 Mio. EUR** inkl. Reserve-Deckung | [[budget-kennzahlen-2026]] | M. Berger |
| **K-07** | Betrieb & Fachbereich vollständig geschult | [[schulungsplan-fachbereich]], [[service-desk-uebergabe]] | M. Berger |

## 2. Entscheidungsregel
- Jedes Kriterium **K-01 bis K-07** ist ein zwingendes Showstopper-Kriterium; bei einem einzelnen „Nicht erfüllt“ verschiebt sich der Cutover automatisch um 14 Tage.

Verknüpft mit: [[rfp-kernbank-2026]], [[migrationsplan-phase1]], [[notfalltest-protokoll-q2]], [[dora-ikt-risikorahmen]], [[lenkungsausschuss-protokoll-q3]].
