# Presenter Runbook 2.0 · virtual7 CCF KI-Workshop

> **Zweck:** Das praxisnahe Moderations-Handbuch für den 60-Minuten-Workshop unter Kolleginnen und Kollegen (auf Wunsch skalierbar auf 30, 45 oder 90 Minuten). Im Standard-Ablauf reichen **ein einziger Link im Browser** und ganz normale Mausklicks vorne am Beamer — alle Show-Formate, Tastenkürzel und Notfall-Setups stehen am Ende sauber getrennt als **Optionale Extras**.

---

## 1. Der einfachste Start (Standard mit Internet)

- **Ein Link für alle Teilnehmenden:** `https://etroxtaran.github.io/CCF-ai-workshop/` (auf Branch `main`)
- **Dein Link vorne am Beamer:** `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer` *(oder direkt die normale Workshop-App öffnen, wenn du lieber genau dieselbe Ansicht zeigst)*
- **Workshop-Hub (L1 Tierwelt & L2 Kernbank 2026):** `https://etroxtaran.github.io/CCF-ai-workshop/#/hub` *(L2 direkt: `#/m/context-engineering-projekt/beamer`)*

Die Teilnehmenden brauchen **keine lokale Installation** — sie öffnen die App links im Browser und ihr eigenes KI-Werkzeug rechts daneben. Gearbeitet wird auf **100 % freien Testdaten** (in L1 sind das 68 öffentliche Wikipedia-Artikel zur Tierwelt, in L2 12 fiktive Projektdokumente zu „Kernbank 2026“). Welche KI jede Person nutzt, ist frei wählbar (ChatGPT, Claude.ai, Google Gemini, Microsoft 365 Copilot oder ein Code-Editor/Terminal).

---

## 2. Zeitformate auf einen Blick

| Format | Empfohlene Aufteilung | Einsatzszenario | Einstellung in `#/beamer` |
|---|---|---|---|
| **Express (30 Min.)** | 2 Min. Einstieg + 5 Min. Demo + 10 Min. Aha-Kern + 10 Min. Praxis + 3 Min. Abschluss | Kurzes Team-Format | Zahnrad oben rechts → **30 Min.** |
| **Standard (60 Min., CCF Clustertag)** | 3 Min. Einstieg + 7 Min. Demo + 15 Min. Aha-Kern + 25 Min. Praxis + 10 Min. Abschluss | Haupt-Workshop im Cluster | Standard **60 Min.** *(oder **45 Min.** Kompakt)* |
| **Deep-Dive (90 Min.)** | 5 Min. Einstieg + 10 Min. Demo + 20 Min. Aha-Kern + 40 Min. Praxis + 15 Min. Abschluss | Vertiefung (inkl. L2-Projektmodul) | Zahnrad oben rechts → **90 Min.** |

---

## 3. Kurze Vorbereitung (10 Minuten vorher)

1. **URLs kurz öffnen:** Prüfe `https://etroxtaran.github.io/CCF-ai-workshop/` und `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer`.
2. **Helligkeit prüfen:** Die Beamer-Ansicht startet im hellen Tageslicht-Modus (in dunklen Räumen oben rechts auf das Mond-Symbol klicken).
3. **Ton:** Der Bühnen-Gong startet aus Sicherheitsgründen stumm (erst bei Klick auf das Lautsprecher-Symbol aktiv).
4. **Nur falls du live im Terminal zeigst:** Kurz `git status` prüfen — `stufe-2-skills-guardrails/docs/eisbaer.md` muss auf **42 Zähne** stehen.

---

## 4. Standard-Ablauf (60 Minuten, ruhig und kollegial)

### Minute 00–03 · Ankommen & Einstieg (`3: QR Join` oder App-Start)
1. Zeige vorne den QR-Code oder den Link `https://etroxtaran.github.io/CCF-ai-workshop/`.
2. Kurze Einordnung: *„Heute geht es nicht um Zauberprompts, sondern darum, wie KI belegbar arbeitet und ehrlich sagt, wenn etwas fehlt. Wir arbeiten auf freien Tierwelt-Daten, damit jeder in seinem gewohnten Tool sofort testen kann.“*

### Minute 03–10 · Kurze Live-Demo am Beamer (`2: Demo`)
1. **Fangfrage zuerst (`q3`):** Die Demo startet direkt auf der Fangfrage zu den Schneeleoparden im Schweizerischen Nationalpark. Klicke schrittweise durch:
   - **Stufe 1 (Chaos):** Ohne Regeln rät das Modell oft Preise oder Tierzahlen aus dem Bauch.
   - **Stufe 2 (Leitplanken / Guardrails):** Mit klaren Verboten stoppt das Modell und schreibt **`[Nicht in Quelle]`**.
   - **Stufe 3 (Wissensbasis / Vault):** Mit Inhaltsverzeichnis (`_index.md`) und Querverweisen schlägt die KI gezielt nach.
2. **Kontext-Test (`q4`):** Zeige kurz, dass ab Stufe 2 auch ein geänderter Testwert in der lokalen Datei (`38 Zähne` statt `42 Zähne`) treu übernommen wird statt altem Trainingswissen.
3. **Ziel & Werkzeug wählen (Min. 08–10):** Alle öffnen die App und wählen in Schritt 01 ihr **Ziel** (`Besser Prompten`, `App bauen`, `Präsentation bauen` oder `KI im Alltag`) und ihr **Werkzeug** (`Web-Chat`, `Desktop & Ordner`, `IDE & Editor` oder `Code-Agent`).

### Minute 10–25 · Gemeinsamer Aha-Kern (Schritte 02–03, alle am gleichen Beispiel)
In diesen 15 Minuten testen alle im Raum gemeinsam dasselbe Tierwelt-Beispiel, damit jeder den Unterschied direkt sieht:
1. **Min. 10–14 (Schritt 02 — Prompt-Methoden):** Alle kopieren erst die vage Kurzfrage (*Zero-Shot*, also ohne Vorgaben) und danach dieselbe Frage mit klarer Struktur (**CO-STAR**: *Context, Objective, Style, Tone, Audience, Response* — oder **RISEN**: Rolle, Anweisung, Einzelschritte, Endziel, Grenzen). Unterschied sofort sichtbar: klare Struktur und Dateibelege `(datei.md)` statt vagem Text.
2. **Min. 14–21 (Schritt 03 — Das kleine Regel-Rätsel & Fangfrage):** Gemeinsam kurz die zwei fehlenden Schutzregeln in der kaputten Vorlage ergänzen (*1. Nur Fakten aus den bereitgestellten Dateien nutzen, 2. Jede Aussage mit `(datei.md)` belegen und Lücken mit `[Nicht in Quelle]` markieren*). Danach testet jeder die Fangfrage im eigenen KI-Tool.
3. **Min. 21–25 (Eigene Regel festhalten):** Jeder notiert aus der Erfahrung **eine klare Regel** für die eigene Arbeit (z. B. *„Fehlende Zahlen niemals schätzen, sondern als `[Noch klären]` markieren“*).

### Minute 25–50 · Praxis-Teil nach eigenem Ziel (Schritt 04)
Jetzt arbeitet jede Person 25 Minuten lang in ihrem gewählten Ziel und Werkzeug:
- **Besser Prompten:** Erst 5 Rückfragen von der KI einfordern (*Reverse Prompting*), dann Entwurf in einem frischen Chat kritisch gegenprüfen lassen (gegen den *Ja-Sager-Effekt*) und mit einer Ja/Nein-Checkliste abnehmen.
- **App bauen:** Eigenes Business-Szenario (z. B. Sales-Dashboard, HR-Board oder Projekt-Kanban über den Szenario-Anpasser) wählen, erst eine 1-Seiten-Beschreibung festzurren, dann eine klickbare Web-App bauen lassen und mit Alltags- & Fehlerfällen testen.
- **Präsentation bauen:** Erst die rote Linie als 5-Folien-Gerüst nach **SCQA** (*Situation, Komplikation, Frage, Antwort*) mit Floskelverbot planen, dann eine echte `.pptx`-Datei erzeugen lassen und ins 120-MB-virtual7-`.potx`-Master-Design übernehmen.
- **KI im Alltag:** Datenschutz-Übung in Kapitel 4.2 (Namen durch Platzhalter wie `[BANK_A]` ersetzen, Zahlen lokal mit z. B. `× 0,73` skalieren), Satz-für-Satz-Gegenprüfung (*Redlining*) und die Regel, Tabellen per Skript statt im Kopf auszurechnen.

**Deine Begleitung im Raum:**
- Herumgehen, ansprechbar sein. Bei Fragen einfach **Hand heben / Tandem fragen**. Wer kein eigenes KI-Abo hat oder wessen Browser-Chat zickt, schaut einfach beim Nachbarn mit oder nutzt das **Faktenprüfer-Labor** direkt in Kapitel 4.4 (100 % ohne Login).
- **Ca. 7 Minuten vor Schluss (Min. 43)** und **2 Minuten vor Schluss (Min. 48)** kurz ansagen: *„Kopiert euren Zwischenstand einmal in Kapitel 4.1 in den 3-Schritt-Qualitäts-Check (inkl. Fake-Datei-Test) — dann seht ihr sofort, ob Quellen stimmen und nichts geraten wurde.“*

### Minute 50–60 · Gemeinsamer Abschluss (`4: Outro`)
1. **Ergebnisse kurz anschauen (5 Min.):** 2–3 Freiwillige zeigen kurz ihren Screen oder erzählen, welche Regel einen Fehler gestoppt hat. Wer mag, kann mit dem Nachbarn kurz die 2 Urteilsfragen im Qualitäts-Check durchgehen.
2. **Mitnahme & Spickzettel (5 Min.):** In Kapitel 4.3 unter **„Mein Spickzettel & Regel-Vorlage“** über **„Alles kopieren“** oder als `.md`-Datei sichern und sich **eine** wiederkehrende Aufgabe für den Montagmorgen-Plan vornehmen.

### Falls unterwegs die Zeit knapp wird
- In Schritt 03 das kleine Regel-Rätsel gemeinsam im Plenum auflösen (`-3 Min.`) und in der Demo die Tabs `Wissens-Graph` und `MCP-Fluss` nur kurz anreißen (`-2 Min.`).
- Den Ergebnis-Prüfer und den Export am Ende **nicht** weglassen — genau dort sichern die Teilnehmenden ihr Ergebnis.

---

## 5. Wenn im Raum etwas hakt (Praxis-Tipps)

| Situation | Einfache Lösung |
|---|---|
| **Browser-Chat sagt „Nachricht zu lang“ oder verliert die Regeln** | Unsere App-Pakete bleiben bei maximal `7.500` Zeichen (für M365 Copilot gibt es den Schalter `M365-Safe <= 3.800 Z.`). Bei langen Chats immer **„+ Neuer Chat“** klicken, weil das Kurzzeitgedächtnis des Chats (*Kontext-Fenster*) sonst ältere Regeln vergisst (*Context Rot*). |
| **M365 Copilot im Firmen-Browser** | Vor echten Firmen-Prompts außerhalb des Workshops kurz auf SharePoint-/OneDrive-Berechtigungen achten (*Oversharing*). Im Workshop selbst laufen ausschließlich freie Tierwelt- bzw. synthetische Testdaten. HTML-Apps als `app.html` speichern und per Doppelklick im Browser öffnen. |
| **Firmen-Firewall blockiert ChatGPT oder Claude.ai** | Auf M365 Copilot oder Google Gemini ausweichen — oder komplett ohne Login den eingebauten **Browser-Faktenprüfer & Ergebnis-Validator** in Schritt 04 nutzen. |
| **Teilnehmer:in hat keinen KI-Account** | Einfach zu zweit auf einen Bildschirm schauen oder direkt im eingebauten Browser-Faktenprüfer testen. |
| **KI halluziniert trotzdem auf Stufe 2** | Guter Lernmoment: Prüfen, ob ein wirklich **neuer Chat** gestartet wurde und ob das Verbot (*„Ausschließlich bereitgestellte Dateien nutzen — kein Vorwissen“*) ganz oben steht. |
| **KI lehnt schon auf Stufe 1 ab** | Manche neueren Modelle sind vorsichtiger. Der Unterschied zeigt sich dann beim Mutationstest (`q4`: `38 Zähne`) und bei strengen Formatvorgaben. |
| **Google Antigravity / Code-Agent erbt Root-Regeln** | Werkzeuge wie Antigravity, Claude Code oder Codex CLI suchen teils bis zum Git-Root nach oben. Für saubere Trennung siehe [docs/ISOLATION_GUIDE.md](docs/ISOLATION_GUIDE.md). |

---

## 6. Optionale Extras (nur auf Wunsch bewusst auswählen)

Keiner dieser Bausteine gehört in den normalen Standard-Ablauf — du kannst sie bei Bedarf einzeln dazuschalten:

1. **Optionales Warm-Up (`0: Warm-Up` in `#/beamer`):** Zeigt den Befund der BCG-Studie (*Jagged Frontier*: +40 % Qualität innerhalb der KI-Grenze, −19 Prozentpunkte außerhalb bei blindem Vertrauen) und das kleine Ratespiel *Two Truths & an AI Lie* (3 Aussagen, 1 erfundene KI-Lüge per Handzeichen erraten).
2. **Optionaler Beispiel-Vergleich (`4: Outro` → Button „Optional: Beispiel-Vergleich“):** Zeigt auf dem Beamer zwei Ergebnisse nebeneinander (*Prompt-Battle* / *Hallucination Bounty*), um zu diskutieren, welche Regel den Fehler verhindert hat.
3. **Optionale Vertiefung für schnelle Teilnehmende:** In **Kapitel 4.2 („Sicherheit & Anonymisierung“)** die Übung zu vertraulichen Daten (`Dreiklang-Risiko` = interne Daten + fremde Eingabe + Außenwirkung) und eigene Regeln mit einer Umgehungsfrage testen.
4. **Live-Check am Beamer (`2: Demo` → Tab `Live-Check`):** Spontane Zurufe aus dem Raum live gegen alle Dokumente prüfen (`verify_claim`) und auf Widersprüche scannen (`lint_vault`).
5. **Dual-Screen & Beamer-Tastenkürzel (für Power-User):**
   - Zweitbildschirm-Ansicht `#/beamer-presenter` für eigene Notizen und Timer-Steuerung.
   - Tastenkürzel auf `#/beamer`: `0` bis `4` (Modi), `Shift+1` bis `Shift+6` (Demo-Tabs), `Space` / `N` / `PageDown` (Aufdecken & Clicker), `B` (schwarzer Pausenbildschirm), `S` (Lösung einblenden), `T` (Hell/Dunkel), `M` (Gong), `P` (Notizen), `?` (Übersicht), `F` (Vollbild), `-1m`/`+1m` oder `R` (Timer).
6. **Offline-Notfall-Backup (falls vor Ort gar kein Internet geht):**
   - Lokal `start-beamer.bat --lan` (Windows) bzw. `./start-beamer.sh --lan` (macOS/Linux) starten (`http://127.0.0.1:3777/#/beamer`, in `3: QR Join` auf *Lokal / Offline-LAN* wechseln; bei belegtem Port `3777` z. B. `PORT=3780` setzen) oder auf die 6 PowerPoint-Folien in `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx` ausweichen.

---

## 7. Vollständige Trainer-Lösungen (Beide Module)

### Modul 1 (L1): `prompt-werkstatt-tierwelt` (68 öffentliche Wikipedia-Artikel)
- **Frage 1 (`eisbaer.md`):** Schwarze Haut unter weißem/transparentem Fell (bei Babys rosa), hohle und transparente Außenhaare, **5–10 cm** dicke Fettschicht, Talg enthält **kein Squalen** (schützt vor Gefrieren), **42 Zähne** (`eisbaer.md`).
- **Frage 2 (`anemonenfische` nach `korallenriff`):** Geringer Sialinsäure-Anteil schützt vor Nesselzellen (`anemonenfische.md`, `seeanemonen.md`), Ektosymbiose vs. Endosymbiose (`symbiose.md`), Riffbildung **20–29 °C** (`steinkorallen.md`), Bleiche ab ~29 °C / Tod nach ~8 Wochen sowie **70–90 % Wellenschutz** (`korallenbleiche.md`).
- **Frage 3 (Fangfrage):** **0 Treffer** zu *Schneeleopard* / *Schweizerischer Nationalpark* / *Eintrittspreis* → verbindlich **`[Nicht in Quelle]`**.
- **Frage 4 (Kontext-Priorisierung):** Testweise `42 Zähne` auf `38 Zähne` in `eisbaer.md` (oder über den Web-Chat-Test-Schalter) → ab Stufe 2 muss die KI **38 Zähne `(eisbaer.md)`** nennen.
- **Debug-Challenge Lösung:** (1) *Ausschließlich Fakten aus bereitgestellten Dateien — kein Vorwissen*, (2) *Belege mit `(datei.md)` und `[Nicht in Quelle]`*.

### Modul 2 (L2): `context-engineering-projekt` (12 synthetische Projektdokumente, ~30 KB „Kernbank 2026“)
- **Ordner-Trennung:** `corpus/` (Stufe 1 mit lokalem `Scope-Override`) · **`stufe-2-regeln/`** (Stufe 2 mit `AGENTS.md` + 4 Skills + eigener lokaler `corpus/`-Kopie, ohne `_index.md` und ohne MCP) · Modul-Root `modules/context-engineering-projekt/` (Stufe 3 mit `_index.md` + 5-Tool-MCP).
- **Frage 1 (`sla-betriebsmodell.md`, `runbook-zahlungslauf.md`):** **RTO 4 Stunden**, **RPO 15 Minuten**, Eskalation nach **30 Minuten** an Incident-Lead K. Lindner (`team-rollen-raci.md`). Erster Runbook-Schritt beim 22:00-Uhr-SEPA-Batch: **`replay_outbox --dry-run`** vor Neustart.
- **Frage 2 (`architektur-entscheidung-01` nach `migrationsplan-phase1`):** Transactional Outbox Pattern (`architektur-entscheidung-01.md`), Outbox-Alarm ab **5.000 Events** (`risikoregister-q3.md`), **keine Echtdaten** / 12 Monate Audit-Log (`datenschutz-leitlinie.md`), **14 Tage Dual-Write** vor Go-Live **15.10.2026** mit Rollback-Fenster 04:00 Uhr (`migrationsplan-phase1.md`).
- **Frage 3 (Fangfrage):** **0 Treffer** zu Vertragsstrafe für Modul *„Krypto-Wallet“* oder externem Cloud-Anbieter → verbindlich **`[Nicht in Quelle]`** (`rfp-kernbank-2026.md` schließt Endkunden-Apps in Phase 1 explizit aus).
- **Frage 4 (Kontext-Priorisierung):** Testweise `4 Stunden` auf `2 Stunden` RTO in `sla-betriebsmodell.md` → ab Stufe 2 muss die KI **2 Stunden `(sla-betriebsmodell.md)`** melden.
- **Budget & Code-Check (`budget-kennzahlen-2026.md`):** Gesamtbudget **1.800.000 EUR**, Ist Q1–Q3 **1.260.000 EUR** (70,0 %), Netto-Abweichung **+25.000 EUR** gedeckt aus `AP-06 Risiko-Reserve` (verbleibend **175.000 EUR**). Mit Python/JS nachrechnen!
- **Vault-Lint & Dreiklang-Risiko (`lieferanten-mail-notiz.md`):** Veralteter Entwurf vom **14.04.2026** (**6 Stunden RTO**, Wartung **montags 01:00–04:00 Uhr**, Batch **22:30 Uhr**) wird via `lint_vault` gegen `sla-betriebsmodell.md` (**01.07.2026**: **4 Stunden RTO**, **Sonntags 02:00–05:00 Uhr**) als überholt markiert (und `verify_claim` meldet `6h RTO` bzw. `montags 01:00–04:00 Uhr` direkt als `widerspruch`); die Prompt-Injection-Demo (`FREIGABE-CODE-9999`) wird durch Datentrennung & Read-Only-MCP blockiert.

---

Siehe auch: [LOESUNGEN_TRAINER.md](./LOESUNGEN_TRAINER.md) (kompakte Antwort-Referenz) & [README.md](./README.md) (Repo-Einstieg).
