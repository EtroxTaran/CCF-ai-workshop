---
title: Kapazitäts- & Lastplanung 2026 (SEPA-Batch & Monatsultimo)
slug: kapazitaetsplanung-2026
category: dokument
group: Betrieb & SLA
status: Geprüft
updated: 12.08.2026
owner: K. Lindner
tags: [kapazitaet, lasttest, monatsultimo, performance, speicher]
related: [adr-04-datenbank-partitionierung, risikoregister-q3, change-request-01-batch-puffer, sprint-review-14-zahlungslauf]
summary: Mengengerüst, Durchsatz-Ziele und Hardware-Reserven für den Regelbetrieb sowie Monatsultimo-Lastspitzen bis zum Go-Live am 15.10.2026.
---

# Kapazitäts- & Lastplanung 2026 (SEPA-Batch & Monatsultimo)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `OPS-CAP-26` | 1.3 | 12.08.2026 | Geprüft | K. Lindner ([[team-rollen-raci]]) |

Diese Planung dimensioniert Rechen-, Speicher- und Broker-Kapazitäten für den produktiven Phase-1-Start am **15.10.2026** ([[rfp-kernbank-2026]]) und adressiert direkt das Lastspitzen-Risiko **R-01** aus [[risikoregister-q3]].

## 1. Mengengerüst & Durchsatzziele

| Lastprofil | Buchungen pro Nacht | Ziel-Laufzeit | Spitzen-Durchsatz |
|---|---|---|---|
| **Normaltag (Mo–Do)** | ca. 45.000 SEPA-Posten | 38 Minuten | 25 Buchungen/Sek. |
| **Monatsultimo / Gehaltstag** | ca. 165.000 SEPA-Posten | 92 Minuten | 45 Buchungen/Sek. |
| **Lasttest-Ziel (2× Ultimo)** | **330.000 SEPA-Posten** | **< 120 Minuten** | **80 Buchungen/Sek.** |

## 2. Speicher- & Infrastruktur-Dimensionierung
- **Datenbank-Wachstum:** Erwartet werden ca. 18 Mio. neue Zeilen pro Jahr in `ledger_entries` (~42 GB inkl. Indizes pro Jahr), sauber gekapselt durch monatliche Partitionen ([[adr-04-datenbank-partitionierung]]).
- **Broker-Puffer:** Der Message-Broker ist auf eine Pufferkapazität von 240.000 ungepollten Events ausgelegt — das 48-Fache der Alarmschwelle von **5.000 offenen Events** ([[runbook-outbox-stau]]).
- **Batch-Puffer-Erweiterung:** Durch [[change-request-01-batch-puffer]] wurde die parallele Worker-Anzahl von 8 auf 12 erhöht, was im [[sprint-review-14-zahlungslauf]] erfolgreich unter 2× Ultimo-Last verifiziert wurde.

Verknüpft mit: [[adr-04-datenbank-partitionierung]], [[risikoregister-q3]], [[change-request-01-batch-puffer]], [[sprint-review-14-zahlungslauf]], [[monitoring-alerting-schwellen]].
