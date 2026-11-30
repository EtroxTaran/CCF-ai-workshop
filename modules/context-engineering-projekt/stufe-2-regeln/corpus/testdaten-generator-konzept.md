---
title: Konzept · Synthetischer Testdaten-Generator (Gegenmaßnahme R-03)
slug: testdaten-generator-konzept
category: dokument
group: Architektur & Governance
status: Abgenommen
updated: 24.09.2026
owner: S. Kramer
tags: [testdaten, synthetik, datenschutz, r-03, generator]
related: [datenschutz-leitlinie, risikoregister-q3, migrationsplan-phase1, datenmodell-kontokorrent]
summary: Deterministischer Generator für 100 % synthetische SEPA-Testdaten ohne Echtdatenbezug — abgenommen an Tag -21 (24.09.2026) zur Entschärfung von Risiko R-03.
---

# Konzept · Synthetischer Testdaten-Generator (Gegenmaßnahme R-03)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `QA-SYNTH-01` | 1.3 | 24.09.2026 | Abgenommen | S. Kramer ([[team-rollen-raci]]) |

Zur strikten Einhaltung von [[datenschutz-leitlinie]] (**0 Echtdaten** in Tests) und zur Entschärfung von Risiko **R-03** im [[risikoregister-q3]] wurde ein deterministischer Testdaten-Generator entwickelt und pünktlich an **Tag -21 (24.09.2026)** durch **S. Kramer** abgenommen ([[migrationsplan-phase1]]).

## 1. Funktionsweise & Datenhygiene
- **Seed-basiert & reproduzierbar:** Über einen festen Startwert (`--seed 20261015`) erzeugt das Skript beliebig große, reproduzierbare SEPA-Testpakete (von 1.000 bis 330.000 Buchungen für den Lasttest aus [[kapazitaetsplanung-2026]]).
- **Künstliche IBANs:** Verwendet ausschließlich synthetische Test-IBANs mit reservierter fiktiver Bankleitzahl (`DE00 9999 9999 ...`) und gültiger Modulo-97-Prüfziffer — keinerlei Überschneidung mit realen Konten.
- **Randfall-Abdeckung:** Generiert gezielt Sonderzeichen im Verwendungszweck, R-Transaktionen für [[sepa-sdd-lastschrift]], doppelte `MsgId`-Fälle sowie Cent-Rundungs-Grenzfälle für [[datenmodell-kontokorrent]].

## 2. Automatisierter PII-Check vor Freigabe
- Vor dem Einspielen in Staging oder Dual-Write-Vorläufe prüft ein automatischer Scanner, dass keine realen Kunden-IDs oder Produktions-Hashes im Testpaket vorkommen.

Verknüpft mit: [[datenschutz-leitlinie]], [[risikoregister-q3]], [[migrationsplan-phase1]], [[datenmodell-kontokorrent]], [[kapazitaetsplanung-2026]].
