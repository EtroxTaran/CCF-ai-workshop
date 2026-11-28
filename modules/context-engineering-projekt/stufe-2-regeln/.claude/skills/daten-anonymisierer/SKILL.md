---
name: daten-anonymisierer
description: Bereitet Finanz- und Projektunterlagen nach dem Muster „Scrubbing the Data Room“ über konsistente Token-Ersetzung und verhältnis-erhaltende Zahlenskalierung für sichere KI-Analysen auf.
---

# Skill · Daten-Anonymisierer („Scrubbing the Data Room“)

## Wann anwenden (Trigger-Grenzen)
- **Anwenden bei:** Vorbereitung vertraulicher Projekt-, Budget- oder Testdaten für KI-Chats, Prompt-Tests oder Workshops gemäß `datenschutz-leitlinie.md` (insbesondere vor externer Verarbeitung).
- **Nicht anwenden bei:** Bereits 100 % synthetischen Übungsdateien wie dem unveränderten `corpus/`-Ordner im Workshop — außer der Nutzer übt ausdrücklich das Data-Room-Scrubbing-Muster am Beispiel.

## Verbindliche Entscheidungsregeln
1. **Echtdaten-Nulltoleranz:** IBANs, Klarnamen, E-Mail-Adressen, Mandantennamen und exakte Kontostände dürfen niemals ungeschützt in Prompts landen (`datenschutz-leitlinie.md`).
2. **Konsistente Token-Ersetzung:** Ersetze Identitäten eindeutig und wiederholbar:
   - Institut → `[BANK_A]` (statt `Nordstern Bank AG`)
   - Personen → `[LEAD_PM]`, `[LEAD_OPS]`, `[LEAD_ARCH]`, `[LEAD_PRIVACY]`
   - Kennungen → `[IBAN_MASK_01]`, `[PROJEKT_X]`
3. **Verhältnis-erhaltende Skalierung (Ratio-Preserving Scaling):** Multipliziere alle vertraulichen Geldbeträge in Tabellen einheitlich mit einem konstanten Faktor (Standard-Demo: **`× 0,73`**), sodass Prozentanteile, Varianzen und Summen-Konsistenz exakt erhalten bleiben, absolute Beträge aber unkenntlich werden.
4. **Mapping-Tabelle lokal halten:** Der Zuordnungsschlüssel (`[BANK_A] = ...`, Faktor `0,73`) bleibt strikt lokal und wird **nicht** zusammen mit den Daten in den KI-Chat kopiert!

## Verbindliches Ausgabe-Schema
```markdown
### Anonymisierter Auszug (Data-Room-ready)
- **Ersetzungsregeln angewendet:** Institut, Rollen-IDs, Beträge mit Faktor × 0,73 skaliert (`datenschutz-leitlinie.md`).
- **Bereinigter Text / CSV:** [Nur Platzhalter-Tokens und skalierte Zahlen]
- **Lokale Rückübersetzungs-Checkliste (NICHT teilen):** Mapping & Faktor lokal gesichert.
```

## Good vs. Bad Beispiel
- **Good:** „`[BANK_A]` plant für `[PROJEKT_X]` ein Gesamtbudget von `1.314.000 EUR` (Faktor `× 0,73`); Ist-Ausschöpfung Q1–Q3 beträgt weiterhin exakt `70,0 %` (`919.800 EUR`). Verantwortlich: `[LEAD_PM]` (`datenschutz-leitlinie.md`).“
- **Bad:** „Wir ersetzen nur den Namen ‚Nordstern Bank AG‘ durch ‚Kunde X‘, lassen aber `DE89 3704 ...`, Klarnamen und Original-Vertragssummen im Prompt stehen.“ *(Re-Identifikation über Beträge und IBAN weiter möglich!)*

## 4 Binäre Abnahme-Checks (Selbstprüfung vor Ausgabe)
1. **Keine Klarnamen / PII:** Sind sämtliche Personennamen, Firmennamen, E-Mails und IBANs durch `[TOKEN]` ersetzt? (`Ja` / `Nein`)
2. **Einheitlicher Faktor:** Wurde derselbe Skalierungsfaktor (z. B. `× 0,73`) konsistent auf alle Beträge einer Tabelle angewendet? (`Ja` / `Nein`)
3. **Verhältnisse intakt:** Bleiben Prozentanteile (z. B. `70,0 %` Ausschöpfung) und Summenbeziehungen rechnerisch exakt gleich? (`Ja` / `Nein`)
4. **Mapping getrennt:** Wurde der Klartext-Schlüssel ausdrücklich von der teilbaren Ausgabe getrennt? (`Ja` / `Nein`)
