---
title: Kapazitäts- & Lastplanung 2026 (SEPA-Batch & Monatsultimo)
slug: kapazitaetsplanung-2026
category: dokument
group: Betrieb & SLA
status: Geprüft
updated: 12.08.2026
owner: K. Lindner
tags: [kapazitaet, lasttest, monatsultimo, performance, speicher]
related: [adr-04-datenbank-partitionierung, risikoregister-q3, change-request-01-batch-puffer, sprint-review-14-zahlungslauf, performance-benchmark-lasttest-100k, monitoring-alerting-schwellen]
summary: Mengengerüst, Durchsatz-Ziele und Hardware-Reserven für den Regelbetrieb sowie Monatsultimo-Lastspitzen bis zum Go-Live am 15.10.2026.
---

# Kapazitäts- & Lastplanung 2026 (SEPA-Batch & Monatsultimo)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `OPS-CAP-26` | 1.3 | 12.08.2026 | Geprüft | K. Lindner ([[team-rollen-raci]]) |

Diese Planung dimensioniert Rechen-, Speicher- und Broker-Kapazitäten für den produktiven Phase-1-Start am **15.10.2026** ([[rfp-kernbank-2026]]) und adressiert direkt das Lastspitzen-Risiko **R-01** aus [[risikoregister-q3]].

## 1. Mengengerüst & Durchsatzziele

| ID | Lastprofil | Buchungen pro Nacht | Ziel-Laufzeit | Spitzen-Durchsatz |
|---|---|---|---|---|
| **KP-01** | **Normaltag (Mo–Do)** | ca. 45.000 SEPA-Posten | <= 38 Minuten | 25 Buchungen/Sek. |
| **KP-02** | **Monatsultimo / Gehaltstag** | ca. 165.000 SEPA-Posten | <= 92 Minuten | 45 Buchungen/Sek. |
| **KP-03** | **Lasttest-Ziel (2× Ultimo)** | **330.000 SEPA-Posten** | **< 120 Minuten** | **80 Buchungen/Sek.** |

## 2. Speicher-, Broker- & Infrastruktur-Dimensionierung
- **Datenbank-Wachstum:** Erwartet werden ca. 18 Mio. neue Zeilen pro Jahr in `ledger_entries` (~42 GB inkl. Indizes pro Jahr), sauber gekapselt durch monatliche Partitionen ([[adr-04-datenbank-partitionierung]]).
- **Broker-Puffer:** Der Message-Broker ist auf eine Pufferkapazität von 240.000 ungepollten Events ausgelegt — das 48-Fache der Alarmschwelle von **5.000 offenen Events** ([[runbook-outbox-stau]], [[event-schema-registry-outbox]]).
- **Batch-Puffer-Erweiterung:** Durch [[change-request-01-batch-puffer]] wurde die parallele Worker-Anzahl von 8 auf 12 erhöht, was im [[sprint-review-14-zahlungslauf]] sowie im Detailbericht [[performance-benchmark-lasttest-100k]] erfolgreich unter 2×-Ultimo-Last verifiziert wurde (**104 Minuten** Gesamtlaufzeit im Stresstest).
- **Multi-RZ-Reserven:** Sowohl **RZ-Nord** als auch der Warm-Standby in **RZ-Süd** verfügen über identische CPU-, RAM- und NVMe-Ausstattung, sodass im Failover ([[runbook-dr-failover]], [[adr-009-multi-region-replikation]]) keine Kapazitätsreduktion entsteht.

## 3. Hardware- & Überwachungsgrenzen

| ID | Ressource / Metrik | Bereitgestellte Kapazität | Warnschwelle (P3) | Kritische Schwelle (P1/P2) |
|---|---|---|---|---|
| **HW-01** | **NVMe-Primärspeicher (18 Mon. aktiv)** | 4 TB je RZ (gespiegelt) | > 75 % Belegung | > 88 % Belegung ([[monitoring-alerting-schwellen]]) |
| **HW-02** | **Batch-Worker-Cluster** | 12 Container-Instanzen (CR-01) | Laufzeit > 100 Min. | Laufzeit **> 120 Min.** (**R-01**) |
| **HW-03** | **Outbox-Queue (`outbox_events`)** | 240.000 Event-Puffer | > 2.500 Events | **> 5.000 offene Events** (**R-02**) |
| **HW-04** | **EOD-Abschlussfenster** | Start **01:00 Uhr** nach Batch | Melde-Export > 02:15 Uhr | Verzug nach **02:30 Uhr** ([[bafin-meldewesen-schnittstelle]]) |

## 4. Ausblick auf Phase 2, Skalierungsreserven & Monatsultimo-Kontrolle
- Die geplante Erweiterung um SEPA Instant Payment in [[phase2-ausblick-2027]] wird eine gesonderte 24/7-Kapazitätsplanung erfordern und ist nicht Teil dieser Phase-1-Dimensionierung.
- Während der zweiwöchigen [[hypercare-schichtplan-oktober-2026]] prüft das Betriebsteam täglich die tatsächlichen Laufzeiten bis zum ersten produktiven Monatsultimo Ende Oktober 2026.
- Sollte das Transaktionsvolumen unerwartet über die berechneten Puffer hinaus wachsen, lässt sich die Worker-Anzahl analog [[change-request-01-batch-puffer]] horizontal skalieren, ohne das Datenbank-Lock-Verhalten zu beeinträchtigen ([[adr-04-datenbank-partitionierung]]).
- Alle Lasttest-Nachweise sind über **K. Lindner** für Kriterium **K-01** in [[abnahmekriterien-phase1]] gezeichnet.

Verknüpft mit: [[adr-04-datenbank-partitionierung]], [[risikoregister-q3]], [[change-request-01-batch-puffer]], [[sprint-review-14-zahlungslauf]], [[monitoring-alerting-schwellen]], [[performance-benchmark-lasttest-100k]], [[adr-009-multi-region-replikation]].
