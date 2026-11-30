---
title: Schnittstellen-Spezifikation · Regulatorischer Meldewesen-Export
slug: bafin-meldewesen-schnittstelle
category: dokument
group: Architektur & Governance
status: Verbindlich
updated: 20.07.2026
owner: S. Kramer
tags: [meldewesen, bafin, schnittstelle, reporting, compliance]
related: [runbook-tagesabschluss, change-request-02-reporting-export, systemlandschaft-ueberblick, verschluesselungs-standard]
summary: Technische und fachliche Beschreibung des täglichen, signierten Meldewesen-Exports nach dem Tagesabschluss an das bankinterne Meldewesen-System.
---

# Schnittstellen-Spezifikation · Regulatorischer Meldewesen-Export

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `IF-MELDE-01` | 1.2 | 20.07.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Nach jedem erfolgreichen bankfachlichen Tagesabschluss ([[runbook-tagesabschluss]]) liefert der Buchungskern aggregierte Bestands- und Umsatzdaten an das bankinterne Meldewesen-System zur Erfüllung von BaFin-/Bundesbank-Meldepflichten.

## 1. Lieferformat & Zeitfenster
- **Auslöser:** Automatischer Trigger nach erfolgreichem Abschluss von Schritt 4 im [[runbook-tagesabschluss]].
- **Lieferfrist:** Bereitstellung im internen Übergabeverzeichnis bis spätestens **02:30 Uhr**.
- **Format:** Schemavalidiertes XML (`melde-eod-v2.xsd`) ergänzt um die mit [[change-request-02-reporting-export]] ergänzten Prüfsummen-Kopfdaten.

## 2. Sicherheit & Integrität
- **Transport:** Ausschließlich interner SFTP-Kanal mit schlüsselbasierter Authentifizierung und AES-256-Verschlüsselung gemäß [[verschluesselungs-standard]].
- **Datentrennung:** Der Export enthält ausschließlich aggregierte Kontoklassen-Summen und technische Kontoreferenzen — keine Kunden-Klarnamen ([[datenschutz-leitlinie]]).
- **Quittierung:** Das Meldewesen-System sendet eine technische Empfangsquittung (`.ack`); bleibt diese nach 20 Minuten aus, erzeugt [[monitoring-alerting-schwellen]] eine Warnung.

Verknüpft mit: [[runbook-tagesabschluss]], [[change-request-02-reporting-export]], [[systemlandschaft-ueberblick]], [[verschluesselungs-standard]], [[datenschutz-leitlinie]].
