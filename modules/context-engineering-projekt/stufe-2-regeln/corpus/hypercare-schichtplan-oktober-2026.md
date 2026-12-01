---
title: Runbook · Hypercare-Schichtplan & Bereitschaft (15.–29. Oktober 2026)
slug: hypercare-schichtplan-oktober-2026
category: runbook
group: Betrieb & SLA
status: Freigegeben
updated: 02.10.2026
owner: K. Lindner
tags: [runbook, hypercare, schichtplan, golive, rufbereitschaft, oktober]
summary: Verbindlicher Schicht-, Standup- und Eskalationsplan für die 14-tägige Hypercare-Phase direkt nach dem produktiven Go-Live am 15.10.2026.
---

# Runbook · Hypercare-Schichtplan & Bereitschaft (15.–29. Oktober 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `RB-HYP-10` | 1.1 | 02.10.2026 | Freigegeben | K. Lindner ([[team-rollen-raci]]) |

Unmittelbar im Anschluss an das erfolgreich abgeschlossene [[cutover-drehbuch-wochenende]] startet am **15. Oktober 2026** die zweiwöchige **Hypercare-Phase** bis einschließlich **29. Oktober 2026** (wie im [[schulungsplan-fachbereich]] vorgesehen). In diesem Zeitraum gilt eine verstärkte Begleitung des nächtlichen SEPA-Batch-Fensters sowie des Tagesabschlusses.

## 1. Tages- & Nacht-Schichtmodell (Hypercare)

| ID | Schichtfenster | Besetzte Rollen (RACI) | Aufgabenfokus | Eskalationsregel |
|---|---|---|---|---|
| **HC-01** | **Batch-Kernzeit (21:30–01:30 Uhr)** | 2 Ops-Operators (`kb-ops-operator`) + Bereitschaft **K. Lindner** & **T. Yilmaz** | Aktive Überwachung des **22:00-Uhr-Batches** ([[runbook-zahlungslauf]], [[batch-scheduling-abhaengigkeitsgraph]]) | Nach **30 Min.** direkte Brücke mit **K. Lindner** |
| **HC-02** | **EOD & Meldewesen (01:30–03:00 Uhr)** | 1 Ops-Operator + Bereitschaft **S. Kramer** (Abruf) | Kontrolle [[runbook-tagesabschluss]] und SFTP-Quittung [[bafin-meldewesen-schnittstelle]] bis **02:30 Uhr** | Bei fehlender `.ack`-Quittung > 20 Min. Alarm |
| **HC-03** | **Daily Standup (08:30–08:45 Uhr)** | **M. Berger**, **K. Lindner**, **T. Yilmaz**, **S. Kramer**, Service-Desk-Lead | Auswertung Nachtlauf, P2/P3-Tickets, Rückläufer-Quote ([[runbook-sepa-ruecklaeufer-r-transaktionen]]) | Sofortige Zuweisung offener Maßnahmen |
| **HC-04** | **Fach- & Support-Fenster (08:45–17:00 Uhr)** | [[service-desk-uebergabe]] + Fachbereichs-Multiplikatoren | Klärfälle, Rückfragen, Monitoring der [[monitoring-alerting-schwellen]] | P1/P2 direkt an Betrieb |

## 2. Lieferanten-Bereitschaft & Monatsultimo-Absicherung
- Während der gesamten Hypercare-Phase steht für den SEPA-Clearing-Adapter die erweiterte **Tier-1/Tier-2-Rufbereitschaft** von CoreVendor gemäß [[lieferanten-eskalationsmatrix-tier1]] bereit.
- Am **29. Oktober 2026** (Abschluss der Hypercare-Phase unmittelbar vor dem ersten Monatsultimo) entscheidet das Projektteam anhand der gemessenen Batch-Laufzeiten (Zielwert laut [[kapazitaetsplanung-2026]]) und der offenen Ticket-Lage über die Übergabe in den regulären Linienbetrieb.

## 3. Abbruchkriterien, Übergabecheckliste & Schutzregeln
- Auch in der Hypercare-Phase gilt strikt: Kein blinder Batch-Neustart ohne vorheriges `replay_outbox --dry-run` ([[runbook-zahlungslauf]]).
- Sämtliche Überwachungskennzahlen folgen [[monitoring-alerting-schwellen]], wobei alle regulären Wartungsarbeiten weiterhin ausschließlich im Fenster **Sonntags 02:00 bis 05:00 Uhr** ([[sla-betriebsmodell]]) stattfinden.
- Alle Schicht-Übergaben und Sonderprüfungen werden ohne Personen-Klarnamen protokolliert und nach [[datenschutz-leitlinie]] sowie [[betriebsrat-mitbestimmung-ki-einsatz]] behandelt.

| ID | Übergabe-Kriterium in Linienbetrieb | Zielwert (15.–29.10.2026) | Verantwortliche Prüfung |
|---|---|---|---|
| **HU-01** | **Batch-Pünktlichkeit** | Alle Läufe vor **01:00 Uhr** abgeschlossen | **K. Lindner** |
| **HU-02** | **Outbox-Stabilität** | Keine ungelösten Rückstaus über **5.000 Events** | **T. Yilmaz** ([[runbook-outbox-stau]]) |
| **HU-03** | **Meldewesen-Pünktlichkeit** | Alle `.ack`-Quittungen vor **02:30 Uhr** vorliegend | **S. Kramer** ([[bafin-meldewesen-schnittstelle]]) |
| **HU-04** | **Offene P1/P2-Tickets** | 0 offene P1/P2-Vorfälle; Postmortems abgeschlossen | **M. Berger** ([[runbook-incident-postmortem-prozess]]) |

Verknüpft mit: [[cutover-drehbuch-wochenende]], [[schulungsplan-fachbereich]], [[runbook-zahlungslauf]], [[service-desk-uebergabe]], [[lieferanten-eskalationsmatrix-tier1]], [[batch-scheduling-abhaengigkeitsgraph]].
