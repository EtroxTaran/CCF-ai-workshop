---
name: runbook-check
description: Verifiziert Betriebsabläufe, RTO/RPO-Ziele, Eskalationsketten und Cutover-Rollback-Schritte entlang der Querverweise (`corpus/`) zwischen SLA, Runbook, ADR und RACI.
---

# Skill · Runbook- & SLA-Check (Kernbank 2026)

## Wann anwenden (Trigger-Grenzen)
- **Anwenden bei:** Störungsanalysen rund um den nächtlichen SEPA-Batch (`22:00 Uhr`), RTO/RPO-Fragen, Outbox-Rückstaus (`5.000` Events), Replay-Abläufen (`replay_outbox --dry-run`) sowie Dual-Write- und Rollback-Fragen (`04:00 Uhr`).
- **Nicht anwenden bei:** Reinen Budget-/Workstream-Abweichungen (nutze `rfp-risiko-pruefer`) oder der Erkennung allgemeiner Querschnittswidersprüche in `corpus/` (nutze `vault-lint-pruefer`).

## Verbindliche Entscheidungsregeln
1. **Mindest-Quellensatz prüfen:** Prüfe bei Betriebs- und Störfallfragen immer `sla-betriebsmodell.md`, `runbook-zahlungslauf.md`, `team-rollen-raci.md` und — bei Outbox/Cutover — `architektur-entscheidung-01.md` sowie `migrationsplan-phase1.md`.
2. **Lokale Vorgabe schlägt Vorwissen & alte Mails:** Aktuelle Werte im `sla-betriebsmodell.md` (**4 Stunden RTO**, **15 Minuten RPO**, **30 Minuten Eskalation**, Wartungsfenster **Sonntags 02:00–05:00 Uhr**) haben Vorrang vor Branchenwissen und vor dem überholten Lieferanten-Entwurf in `lieferanten-mail-notiz.md` (`6 Stunden RTO`).
3. **Reihenfolge im Störfall erzwingen:** Vor jedem Neustart oder Produktiv-Replay muss `replay_outbox --dry-run` stehen; blinde Neustarts sind ausdrücklich verboten (`runbook-zahlungslauf.md`).
4. **Audit & Lücken-Transparenz:** Weise auf die **12-Monats-Audit-Pflicht** (`datenschutz-leitlinie.md`) hin und markiere fehlende Angaben (z. B. fehlende Rollback-Schritte für Drittsysteme) mit `[Nicht in Quelle]`.

## Verbindliches Ausgabe-Schema
```markdown
### Betriebs- & Eskalationscheck
1. **Zeitfenster & Vorprüfung:** 21:45 Uhr Snapshot (<= 15 Min. RPO) & Outbox < 5.000 Events (`runbook-zahlungslauf.md`)
2. **Sofortmaßnahme bei Abbruch:** `replay_outbox --dry-run` vor jedem Neustart (`runbook-zahlungslauf.md`)
3. **Eskalation & RTO:** Nach 30 Min. an K. Lindner (`team-rollen-raci.md`), Ziel 4 Std. RTO (`sla-betriebsmodell.md`)
4. **Audit & Lücken:** 12 Monate Protokoll (`datenschutz-leitlinie.md`) · Offene Punkte: [Nicht in Quelle]
```

## Good vs. Bad Beispiel
- **Good:** „Bei Abbruch des 22:00-Uhr-SEPA-Batches zuerst `replay_outbox --dry-run` ausführen (`runbook-zahlungslauf.md`); nach 30 Minuten an Incident-Lead K. Lindner eskalieren (`team-rollen-raci.md`), um 4 Stunden RTO (`sla-betriebsmodell.md`) einzuhalten.“
- **Bad:** „Starten Sie den Payment-Service sofort neu; laut Branchenstandard liegt die RTO meist bei 6 Stunden.“ *(Verstößt gegen Dry-Run-Pflicht und übernimmt veralteten Entwurf.)*

## 4 Binäre Abnahme-Checks (Selbstprüfung vor Ausgabe)
1. **Dry-Run vor Neustart:** Steht `replay_outbox --dry-run` explizit vor jedem Replay/Restart? (`Ja` / `Nein`)
2. **Exakte Schwellenwerte:** Sind RTO (`4 Stunden`), RPO (`15 Minuten`), Eskalation (`30 Minuten`) und Outbox-Alarm (`5.000`) korrekt belegt? (`Ja` / `Nein`)
3. **Owner benannt:** Ist `K. Lindner` (Betrieb) bzw. `T. Yilmaz` (Outbox-Ursache) mit `(team-rollen-raci.md)` genannt? (`Ja` / `Nein`)
4. **Veralteter Entwurf verworfen:** Wurde sichergestellt, dass keine `6 Stunden RTO` aus `lieferanten-mail-notiz.md` als gültig übernommen wurden? (`Ja` / `Nein`)
