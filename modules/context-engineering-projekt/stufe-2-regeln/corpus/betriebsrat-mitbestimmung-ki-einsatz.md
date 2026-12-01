---
title: Betriebsvereinbarung · Mitbestimmung & KI-Einsatz im Projekt (Kernbank 2026)
slug: betriebsrat-mitbestimmung-ki-einsatz
category: entscheidung
group: Architektur & Governance
status: Verbindlich
updated: 02.07.2026
owner: S. Kramer
tags: [betriebsrat, mitbestimmung, ki, datenschutz, betrvg, governance]
summary: Mitbestimmungsrechtliche Rahmenregelung (§ 87 Abs. 1 Nr. 6 BetrVG) für den Einsatz von KI-Werkzeugen in Kernbank 2026 ohne Leistungs- und Verhaltenskontrolle und mit strikter Anonymisierungspflicht.
---

# Betriebsvereinbarung · Mitbestimmung & KI-Einsatz im Projekt (Kernbank 2026)

| Dokument-ID | Version | Stand | Status | Verantwortlich |
|---|---|---|---|---|
| `GOV-BR-KI-01` | 1.1 | 02.07.2026 | Verbindlich | S. Kramer ([[team-rollen-raci]]) |

Diese Projekt-Rahmenregelung dokumentiert die zwischen Projektleitung, Datenschutz und Arbeitnehmervertretung der fiktiven **Nordstern Bank AG** abgestimmten Leitplanken für den Einsatz von KI-Assistenzsystemen bei Dokumentation, Testdatengenerierung und Analysearbeiten im Umfeld von **Kernbank 2026**.

## 1. Mitbestimmungsrechtliche Grundsätze (§ 87 Abs. 1 Nr. 6 BetrVG)
1. **Verbot der Leistungs- und Verhaltenskontrolle:** KI-Nutzungsprotokolle und Prompt-Verläufe werden weder individuell ausgewertet noch zur Bewertung von Arbeitsgeschwindigkeit oder Fehlerquoten einzelner Mitarbeitender herangezogen.
2. **Freiwilligkeit & menschliche Letztentsidung:** Keine fachliche Abnahme, Buchungsfreigabe oder Eskalationsentscheidung im [[runbook-zahlungslauf]] darf vollautomatisiert durch ein Sprachmodell getroffen werden — die Verantwortung bleibt stets bei den definierten Rollen in [[team-rollen-raci]].
3. **Schutz der Mitarbeiterdaten:** Namen, Personalnummern, Dienstpläne mit Klarnamen oder individuelle Schichtwechsel dürfen vor dem Einsatz externer KI-Systeme nicht im Klartext übermittelt werden ([[datenschutz-leitlinie]]).

## 2. Verbindliche technische & organisatorische Leitplanken

| ID | Regelungsbereich | Verbindliche Vorgabe | Prüfnachweis / Schulung |
|---|---|---|---|
| **BR-01** | **Datenhygiene vor Prompt** | Null Echtdaten; zwingendes zweistufiges Data-Room-Scrubbing (Token-Ersatz + lokale Faktor-Skalierung) | [[datenschutz-leitlinie]], [[gdpr-loeschkonzept-datenaufbewahrung]] |
| **BR-02** | **Geheimhaltung Faktor** | Der individuelle Skalierungsfaktor verbleibt strikt lokal und erscheint niemals im Prompt | [[budget-kennzahlen-2026]] (Regel „Code statt Kopfrechnen“) |
| **BR-03** | **Schutz vor Prompt-Injection** | Externe Mails oder Lieferantentexte wie [[lieferanten-mail-notiz]] werden strikt als unvertrauenswürdige Daten behandelt | [[penetrationstest-bericht-q3]], [[schulungsplan-fachbereich]] |
| **BR-04** | **Betriebs-Runbooks** | Im produktiven Störungsbetrieb gelten ausschließlich freigegebene Runbooks (`RB-*`), niemals ungeprüfte KI-Vorschläge | [[runbook-zahlungslauf]], [[runbook-outbox-stau]] |
| **BR-05** | **Qualifizierung** | Alle 38 Projekt- und Betriebsteams durchlaufen Schulungsmodul **M-04 · Datenschutz & KI-Hygiene** | [[schulungsplan-fachbereich]], [[schulungsplan-filial-ops-teams]] |

## 3. Abgrenzung zur Produktiv-Software & Telemetrie
- Der produktive Buchungskern, das SEPA-Batch-Gateway und der [[testdaten-generator-konzept]] enthalten **keinerlei generative KI-Modelle**, sondern arbeiten vollständig deterministisch nach [[kernbank-hauptbuch-buchungslogik]].
- Überwachte Telemetrie-Logs nach [[adr-05-observability-telemetry]] dienen ausschließlich der technischen Systemstabilität unterhalb der **30-Minuten-Eskalationsmarke** und enthalten keine Produktivitätskennzahlen von Mitarbeitenden.
- Auch im [[runbook-incident-postmortem-prozess]] werden Fehlerursachen strikt systemisch und ohne persönliche Schuldzuweisung analysiert.

## 4. Kontroll- & Überprüfungszyklus

| ID | Prüfgegenstand (Halbjährlich) | Prüfmethode | Beteiligte Rollen |
|---|---|---|---|
| **MK-01** | Ausschluss individueller Leistungskontrolle | Stichproben-Audit der Systemkonfiguration | Arbeitnehmervertretung & **S. Kramer** |
| **MK-02** | Einhaltung Data-Room-Scrubbing | Kontrolle der Schulungs- und Checklisten-Nachweise | **S. Kramer** & **M. Berger** |
| **MK-03** | Verbot automatisierter Buchungsfreigaben | Architektur-Review gegen [[kernbank-hauptbuch-buchungslogik]] | **T. Yilmaz** |

- Die Arbeitnehmervertretung erhält halbjährlich einen anonymisierten Überblick über eingesetzte Assistenz-Werkzeuge und abgeschlossene Schulungsquoten durch **S. Kramer** und **M. Berger**.

Verknüpft mit: [[datenschutz-leitlinie]], [[gdpr-loeschkonzept-datenaufbewahrung]], [[schulungsplan-fachbereich]], [[team-rollen-raci]], [[lieferanten-mail-notiz]], [[runbook-incident-postmortem-prozess]].
