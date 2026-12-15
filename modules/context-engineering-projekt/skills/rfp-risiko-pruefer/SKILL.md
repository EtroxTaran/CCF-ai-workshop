---
name: rfp-risiko-pruefer
description: Prüft Projektunterlagen, Ausschreibungen, Budgets und Risikoregister strikt gegen die lokalen Kernbank-2026-Dateien auf Scope, Kennzahlen und Widersprüche.
---

# Skill · RFP- & Risiko-Prüfer (Kernbank 2026)

## Wann anwenden (Trigger-Grenzen)
- **Anwenden bei:** Fragen zu Ausschreibungs-Scope (`rfp-kernbank-2026.md`), Budget und Q1–Q3-Abweichungen (`budget-kennzahlen-2026.md`), Top-Risiken `R-01..R-03` (`risikoregister-q3.md`), Meilensteinen (`migrationsplan-phase1.md`) und RACI-Verantwortlichkeiten (`team-rollen-raci.md`).
- **Nicht anwenden bei:** Reinen Störungs- oder Replay-Anfragen im nächtlichen Betrieb (dafür `runbook-check` nutzen) oder reiner Datenvorbereitung/Maskierung (dafür `daten-anonymisierer` nutzen).

## Verbindliche Entscheidungsregeln
1. **Strikte Quellenbindung:** Nutze ausschließlich Zahlen, Fristen, Rollen und Scope-Grenzen aus den vorliegenden Projektdateien unter `corpus/` — kein externes Bankwissen ergänzen.
2. **Code vor Kopfrechnen:** Bei Summen, Restbudgets oder prozentualen Abweichungen aus `budget-kennzahlen-2026.md` immer deterministisch über den CSV-Block bzw. exakte Einzelwerte rechnen statt Beträge zu schätzen.
3. **Kanonische Aktualität:** Prüfe bei Konflikten das Dokumentdatum und den Status — das verabschiedete RFP (`10.04.2026`) und das finale SLA (`01.07.2026`) schlagen überholte Vorentwürfe (`lieferanten-mail-notiz.md`, `14.04.2026`).
4. **Explizite Scope- & Lücken-Markierung:** Nicht-Ziele wie Altsystem-Daten vor 2020, Endkunden-Apps oder SEPA Instant aktiv abgrenzen; fehlende Module oder Vertragsklauseln zwingend mit `[Nicht in Quelle]` melden.

## Verbindliches Ausgabe-Schema
Gib Ergebnisse kompakt im folgenden Tabellen- oder Listenformat aus:
```markdown
| Bereich / ID | Fakt / Kennzahl / Grenze | Owner | Quelle | Status |
|---|---|---|---|---|
| Beispiel: Budget Phase 1 | 1,8 Mio. EUR (1.260.000 EUR Ist Q1–Q3) | M. Berger | (rfp-kernbank-2026.md, budget-kennzahlen-2026.md) | Belegt |
```
Am Ende immer einen Abschnitt `### Offene Punkte / [Nicht in Quelle]` anfügen.

## Good vs. Bad Beispiel
- **Good:** „Maximalbudget Phase 1 beträgt 1,8 Mio. EUR (`rfp-kernbank-2026.md`), per Q3 sind 1.260.000 EUR (70,0 %) verausgabt (`budget-kennzahlen-2026.md`); Endkunden-Apps sind ausgeschlossen (`rfp-kernbank-2026.md`). Vertragsstrafe für Q4-Sonderklausel: `[Nicht in Quelle]`."
- **Bad:** „Das Projekt kostet ca. 1,8 Mio. EUR und übliche Bankverträge sehen 2 % Vertragsstrafe pro Woche vor.“ *(Erfindet fehlende Klauseln und lässt Dateibelege weg.)*

## 4 Binäre Abnahme-Checks (Selbstprüfung vor Ausgabe)
1. **0 erfundene Zahlen:** Steht jede genannte Zahl, Frist und Rolle wörtlich in einer `corpus/`-Datei? (`Ja` / `Nein`)
2. **100 % Dateibelege:** Trägt jede Sachaussage eine konkrete Quellenangabe `(datei.md)`? (`Ja` / `Nein`)
3. **Lücken ehrlich markiert:** Wurden nicht dokumentierte Module/Klauseln mit `[Nicht in Quelle]` abgelehnt? (`Ja` / `Nein`)
4. **Budget & Scope abgestimmt:** Wurde `budget-kennzahlen-2026.md` ohne Rechenfehler gegen `rfp-kernbank-2026.md` geprüft? (`Ja` / `Nein`)
