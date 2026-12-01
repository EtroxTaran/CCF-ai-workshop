# Presenter Runbook 2.0 · virtual7 CCF KI-Workshop

> **Zweck:** Das praxisnahe Moderations- & Begleit-Handbuch für den 60-Minuten-Workshop unter Kolleginnen und Kollegen (skalierbar auf 30, 45 oder 90 Minuten). Im Standard-Ablauf reichen **ein Link im Browser** und normale Mausklicks vorne am Beamer — inkl. eigener **Intro-Übersichtsfolie**, **30-Sek.-Obsidian-Kurztour**, **3-Wege-RAG-Live-Vergleich** und ausführlichem **Begleit-Leitfaden** für die Praxisphase.

---

## 1. Der einfachste Start (Standard mit Internet)

- **Link für alle Teilnehmenden:** `https://etroxtaran.github.io/CCF-ai-workshop/` *(Branch `main`)*
- **Trainer-Bühne (Beamer):** `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer` *(Dual-Screen Notizen & Timer: `#/beamer-presenter`)*
- **Workshop-Hub (L1 & L2) & Obsidian-Reader:** `https://etroxtaran.github.io/CCF-ai-workshop/#/hub` bzw. `#/vault` *(L2 direkt: `#/m/context-engineering-projekt/beamer` und `#/m/context-engineering-projekt/vault`)*

Alle Teilnehmenden brauchen **keine lokale Installation** — sie öffnen die Workshop-App links und ihr eigenes KI-Werkzeug rechts im Split-Screen (oder nutzen bei fehlendem KI-Account das eingebaute Browser-Labor in Schritt 04). Gearbeitet wird auf **100 % freien / synthetischen Testdaten**:
- **L1 · Tierwelt & Ökosysteme:** **80** öffentliche Wissensartikel (`~475 KB`, `1.353+` `[[Wikilinks]]`, strukturierte Steckbrief-Tabellen)
- **L2 · Kernbank 2026:** **72** synthetische Enterprise-Dokumente (`~318 KB`, `2.001` `[[Wikilinks]]`, Budget/SLA/BaFin/DORA/ADR/Runbooks)

---

## 2. Zeitformate auf einen Blick

| Format | Empfohlene Aufteilung | Einsatzszenario | Einstellung in `#/beamer` |
|---|---|---|---|
| **Express (30 Min.)** | 2 Min. Intro + 5 Min. Demo + 10 Min. Aha-Kern + 10 Min. Praxis + 3 Min. Abschluss | Kurzes Team-Format | Zahnrad oben rechts → **30 Min.** |
| **Standard (60 Min., CCF Clustertag)** | 5 Min. Intro & Join + 7 Min. Demo + 15 Min. Aha-Kern + 23 Min. Praxis + 10 Min. Abschluss | Haupt-Workshop im Cluster | Standard **60 Min.** *(oder **45 Min.** Kompakt)* |
| **Deep-Dive (90 Min.)** | 6 Min. Intro + 10 Min. Demo + 20 Min. Aha-Kern + 39 Min. Praxis + 15 Min. Abschluss | Vertiefung (inkl. L2 *Kernbank 2026* & RAG) | Zahnrad oben rechts → **90 Min.** |

---

## 3. Kurze Vorbereitung (10 Minuten vorher)

1. **URLs kurz öffnen:** `#/` (Teilnehmer), `#/beamer` (Beamer), `#/beamer-presenter` (auf eigenem Laptop für deine **Moderations- & Begleit-Checkliste**) und `#/vault` (Obsidian-Reader in einem Tab bereithalten).
2. **Helligkeit & Ton prüfen:** Beamer startet hell (für dunkle Räume Mond-Icon oben rechts); Gong startet stumm (erst bei Klick auf Lautsprecher-Symbol aktiv).
3. **Dual-Screen-Tipp:** Öffne `#/beamer-presenter` auf deinem Laptop-Bildschirm — nur du siehst dort das **Störungs-Playbook**, deine **5-Minuten-Intro-Checkliste** und den **4-Runden-Begleitplan**.

---

## 4. Das 5-Minuten-Intro (Überblick, Usability & Obsidian-Kurztour)

### Minute 00–03 · Ankommen & Orientierung (`3: QR Join` in `#/beamer`)
1. Starte auf `3: QR Join` → **QR-Code & Beitritt**: Alle scannen den QR-Code oder öffnen den kurzen Link.
2. Schalte dann mit einem Klick (am Beamer oder in `#/beamer-presenter`) um auf **`Intro: Überblick, Bedienung & Obsidian`** (`3`-Spalten-Folie):
   - **Spalte 1 · Ablauf (01 → 04):** Heute baut niemand Blindflug-Prompts, sondern alle erleben anhand von **5 Zielen** (*Besser Prompten, App bauen, Präsentation bauen, KI im Alltag, RAG & Wissensbasis*) und **4 Werkzeugen**, wie KI belegbar arbeitet und ehrlich `[Nicht in Quelle]` meldet. Oben im Header lässt sich jederzeit zwischen *Tierwelt (80)* und *Kernbank 2026 (72)* wechseln.
   - **Spalte 2 · 4 Usability-Tipps (entscheidend für ruhige Arbeit im Raum!):**
     1. **Split-Screen:** Links die Workshop-App, rechts ChatGPT / Claude / Gemini / M365 Copilot — ohne eigenes Konto einfach zu zweit schauen oder das eingebaute Labor (`4.4`) nutzen.
     2. **Weg A (Datei zuerst):** In Schritt 01 die `.md`-Wissensdatei **einmal** herunterladen und im Chat über `+` / Büroklammer anhängen — danach kopiert man nur noch die kurzen Prompts.
     3. **`+ Neuer Chat`:** Vor jeder neuen Übung einen frischen Chat öffnen (sonst überdeckt alter Text die Regeln).
     4. **`M365-Safe`:** Wer mit M365 Copilot arbeitet, nutzt den kompakten `M365-Safe`-Schalter; der eigene Fortschritt bleibt automatisch lokal gespeichert.

### Minute 03–05 · 30-Sekunden-Kurztour im Obsidian-Reader (`#/vault`)
Klicke oben rechts auf **`Obsidian-Reader live öffnen ↗`**, damit alle im Raum sehen, wo sie selbst **lesen, prüfen und Verbindungen verstehen** können:
1. **Links der Explorer:** Alle **80 / 72** Dokumente geordnet nach Kategorie; Suchfeld filtert sofort inkl. Volltext-Auszug, `#tags` im Dokument filtern mit 1 Klick.
2. **Schnellsuche (`Strg+K`) & Vor/Zurück (`←` / `→`):** Wie in Obsidian springt man in Sekunden zu jedem Dokument (z. B. `budget` oder `sla`) und per Verlauf wieder zurück.
3. **Viel Platz für große Tabellen:** Oben links & rechts die Seitenleisten kurz einklappen (`Strg+\` bzw. Buttons) → breite Finanz- und SLA-Tabellen sind ohne Abschneiden lesbar; oben rechts gibt es **Hell & Dunkel**.
4. **Rechter 3-Tab-Inspektor:** **Graph** (lokales Netz rund um das Dokument + Vollbild-Schalter `Alle 80/72` in der Mitte), **Links** (eingehende Backlinks mit Textauszug aus der Fundstelle!) und **Inhalt** (klickbare Gliederung).

---

## 5. Standard-Ablauf (Demo → Aha-Kern → Praxis → Abschluss)

### Minute 05–12 · Kurze Live-Demo am Beamer (`2: Demo`)
1. **Fangfrage zuerst (`q3`):** Stufe 1 (*Chaos* rät Preise/Zahlen) → Stufe 2 (*Leitplanken* melden `[Nicht in Quelle]`) → Stufe 3 (*Vault* folgt `_index.md` & `[[Wikilinks]]`).
2. **Kontext-Test (`q4`):** Zeige kurz, dass ab Stufe 2 ein geänderter Testwert (`38 Zähne` statt `42 Zähne`) Vorrang vor Trainingswissen hat.
3. **Ziel & Werkzeug wählen (Schritt 01):** Alle wählen jetzt ihr persönliches Ziel aus den **5 Zielen** und ihr Werkzeug.

### Minute 12–27 · Gemeinsamer Aha-Kern (Schritte 02–03)
1. **Min. 12–16 (Schritt 02):** Alle vergleichen *Zero-Shot* gegen strukturierte Methoden (**CO-STAR** / **RISEN**); im **RAG-Pfad** testen die Teilnehmenden direkt den **3-Wege-RAG-Vergleich** (*Normale Stichwortsuche vs. Vektor-Suche mit `%` vs. Graph-Sprünge*).
2. **Min. 16–23 (Schritt 03):** Gemeinsam das Mini-Debug-Rätsel lösen (*1. Nur Fakten aus Dateien, 2. Belege `(datei.md)` + `[Nicht in Quelle]`*) und die Fangfrage im eigenen Chat oder im Browser-Labor testen.
3. **Min. 23–27:** Jeder hält **eine konkrete Arbeitsregel** fest.

### Minute 27–50 · Individuelle Praxis nach Ziel (Schritt 04 · 5 Pfade)
- **Besser Prompten:** 5 Rückfragen (*Reverse Prompting*), Gegenprüfung im frischen Chat (gegen *Ja-Sager-Effekt*) + Ja/Nein-Checkliste.
- **App bauen (No-Code):** Sales-/HR-/PM-Szenario wählen, 1-Seiten-Beschreibung schärfen, klickbare HTML-App erzeugen & gegen Alltag/Fehler testen.
- **Präsentation bauen:** 5-Folien-Storyline nach **SCQA**, Floskel-Verbot, saubere `.pptx`-Erzeugung & Übernahme ins **120-MB-virtual7-`.potx`**.
- **KI im Alltag:** Anonymisierung (`[BANK_A]`, lokaler Skalierungsfaktor `× 0,73`), Satz-für-Satz-Gegenprüfung (*Redlining*) & Tabellen-Skript statt Kopfrechnen.
- **RAG & Wissensbasis:** Reifegrad-Kompass (`Ordner → Regeln → Obsidian-Vault → MCP`), **3-Wege-RAG-Labor** (*Stichwort · Vektor · Graph*), Widerspruchs-Detektiv (`lieferanten-mail-notiz.md` vs. `sla-betriebsmodell.md`) & `_index.md`-Vorlage für eigene Doku.

### Minute 50–60 · Abschluss (`4: Outro`)
- **Min. 50–55:** 2–3 Personen teilen kurz ihren besten Aha-Moment (z. B. eine gestoppte Zahl, ein Graph-Sprung oder ein Vektor-Treffer ohne exaktes Wort).
- **Min. 55–60:** Alle exportieren in Kapitel 4.3 ihren **„Mein Spickzettel & Regel-Vorlage“** (`Alles kopieren` oder `.md`) und wählen **eine** Aufgabe für Montagmorgen.

---

## 6. Wie begleitest du den Workshop am besten? (Extra-Leitfaden für Workshop-Leiter)

### Grundhaltung: Coach statt Dozent
- **Keine Angst vor Fehlern am Beamer:** Wenn die KI trotz Regel auf Stufe 2 einmal rät, ist das **Gold wert**: Frage in die Runde *„Warum hat sie hier geraten? Stand ‚Kein Vorwissen‘ oben? War es ein alter Chat?“*
- **Goldene Tastatur-Regel:** Wenn du durch die Reihen gehst, **fasse niemals fremde Tastaturen oder Mäuse an**! Zeige mit dem Finger auf Schritt 1/2/3 oder stelle eine Frage — wer selbst klickt, merkt es sich für Montagmorgen.
- **Statt sofort zu lösen, stelle 1 der 5 Coaching-Fragen:**
  1. *„Hast du vor dieser Frage einen wirklich frischen Chat (`+ Neuer Chat`) aufgemacht?“*
  2. *„Steht in deiner Prompt-Vorlage noch der Platzhalter `--- HIER EINFÜGEN ---` oder hängen die Quellen schon als `.md` dran?“*
  3. *„Welche der drei Methoden in Kapitel 4.4 / im 3-Wege-RAG hätte diesen Zusammenhang gefunden — Stichwort, Vektor oder Graph?“*
  4. *„Schau mal kurz im Obsidian-Reader (`Strg+K`) direkt ins Dokument — steht die Zahl dort wirklich so?“*
  5. *„Welchen einen Satz müsstest du oben in deine Regel aufnehmen, damit dieser Fehler nie wieder passiert?“*

### Die 4-Runden-Raumstrategie während der 25-Minuten-Praxisphase
Gehe nicht ziellos umher, sondern drehe genau **4 kurze, bewusste Runden**:

| Runde | Timing | Worauf du gezielt achtest | Deine typische Hilfestellung |
|---|---|---|---|
| **1 · Start-Check** | **Min. 27–30** | Hängt jemand noch beim Login, der Zielwahl oder dem `.md`-Upload? | Nicht lange debuggen: *„Schau einfach beim Nachbarn mit oder starte direkt hier in Kapitel 4.4 im lokalen Labor — null Einrichtung nötig!“* |
| **2 · Chat-Hygiene** | **Min. 32–36** | Verwenden Teilnehmende aus Versehen noch denselben Chat von vor 15 Min.? Ist M365 Copilot abgeschnitten? | Kurz erinnern: *„Neuer Chat! Bei M365 Copilot den Schalter `M365-Safe` setzen — und bei `App bauen` zuerst die 1-Seiten-Spezifikation prüfen.“* |
| **3 · Tiefgang & Prüfen** | **Min. 40–43** | Wer schon weit ist, bleibt oft beim ersten hübschen Entwurf stehen. | *„Mach jetzt den Fakten-Check im Obsidian-Reader (`Links`-Tab) oder klick im 3-Wege-RAG mal auf ‚Graph-Aha‘ und ‚Fangfrage‘!“* |
| **4 · Landung & Transfer** | **Min. 44–49** | Sicherstellen, dass niemand ohne konkretes Ergebnis und ohne Spickzettel rausgeht. | Laut ansagen (Banner in `#/beamer` erscheint automatisch bei 7 Min. Rest): *„Jetzt einmal euren Text in Schritt 4.1 prüfen und in 4.3 als `.md`-Spickzettel speichern!“* |

### 4 Teilnehmenden-Typen souverän abholen
- **Einsteiger / Vorsichtige:** Haben oft Sorge, „etwas kaputt zu machen“. Tipp: Zeige ihnen Schritt 01 (Weg A: `.md` einmal anhängen), den `Lesemodus` im Obsidian-Reader und ermutige zum 2er-Tandem.
- **Power-User / Entwickler:** Wollen oft sofort loscoden oder eigene Prompts schreiben. Tipp: Gib ihnen **L2 Kernbank 2026 (72 Dokumente)** über den Modul-Wechsler oben + **IDE / CLI-Agent** + lokalen MCP-Server (`search_vault` / `verify_claim` / `lint_vault`).
- **KI-Skeptiker („Erfindet doch eh alles“):** Beste Zielgruppe! Zeige ihnen **bewusst** zuerst die Fangfrage *Schneeleopard* / *Krypto-Wallet*, dann den Fake-Datei-Test in `4.1` und die Widerspruchs-Suche im **Obsidian-Reader (`lieferanten-mail-notiz.md` vs. `sla-betriebsmodell.md`)** — Transparenz überzeugt sofort.
- **Teilnehmende ohne KI-Account / hinter strenger Firewall:** Werden sonst unruhig. Tipp: Sofort aktiv abfangen (*„Du bist heute unser Labor-Profi!“*) und direkt im 100 % lokalen **3-Wege-RAG-Labor & Faktenprüfer (`4.4`)** sowie im **Obsidian-Reader (`#/vault`)** arbeiten lassen.

---

## 7. Schnelle Hilfe, wenn im Raum etwas hakt

| Situation | Einfache Lösung |
|---|---|
| **Browser-Chat sagt „Nachricht zu lang“ oder verliert Regeln** | Kompaktes Paket bzw. Schalter `M365-Safe <= 3.800 Z.` aktivieren und immer **„+ Neuer Chat“** öffnen. |
| **Breite Finanz-/SLA-Tabelle im Obsidian-Reader wirkt schmal** | Oben links & rechts im Obsidian-Reader beide Seitenleisten einklappen (`Strg+\`) → Lesespalte wird sofort breit. |
| **Firmen-Firewall blockiert ChatGPT / Claude.ai oder kein Account** | Auf M365 Copilot / Google Gemini ausweichen oder komplett lokal im **3-Wege-RAG & Faktenprüfer (`4.4`)** + **Obsidian-Reader (`#/vault`)** arbeiten. |
| **Google Antigravity / Code-Agent erbt Root-Regeln** | Siehe [docs/ISOLATION_GUIDE.md](docs/ISOLATION_GUIDE.md) für saubere Stufen-Isolation. |

---

## 8. Optionale Extras & Offline-Notfall-Backup

- **Optionales Warm-Up (`0: Warm-Up`):** BCG *Jagged Frontier* & *Two Truths & an AI Lie* (per Handzeichen abstimmen).
- **Optionaler Beispiel-Vergleich (`4: Outro` → „Optional: Beispiel-Vergleich“)** & **Live-Check (`2: Demo` → Tab `Live-Check`)**.
- **Beamer-Tastenkürzel (`#/beamer`):** `0`–`4` (Modi), `Shift+1`–`Shift+6` (Demo-Tabs), `Space`/`N`/`PageDown` (Aufdecken & Clicker), `B` (Pause schwarz), `S` (Lösung), `T` (Hell/Dunkel), `M` (Gong), `P` (Notizen), `?` (Hilfe), `F` (Vollbild), `-1m`/`+1m` oder `R` (Timer).
- **Offline-Backup ohne Internet:** `start-beamer.bat --lan` (Windows) bzw. `./start-beamer.sh --lan` (macOS/Linux) → in `3: QR Join` auf *Lokal / Offline-LAN* wechseln (alternativ PowerPoint in `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx`).

---

## 9. Vollständige Trainer-Lösungen (Beide Module)

### Modul 1 (L1): `prompt-werkstatt-tierwelt` (80 Artikel, ~475 KB)
- **Frage 1 (`eisbaer.md`):** Schwarze Haut unter weißem/transparentem Fell, hohle Außenhaare, **5–10 cm** Fettschicht, Talg enthält **kein Squalen**, **42 Zähne** (`eisbaer.md`).
- **Frage 2 (`anemonenfische` → `korallenriff` → `korallenbleiche`):** Geringer Sialinsäure-Anteil schützt vor Nesselzellen (`anemonenfische.md`, `seeanemonen.md`), Ektosymbiose vs. Endosymbiose (`symbiose.md`), Riffbildung **20–29 °C** (`steinkorallen.md`), Bleiche ab ~29 °C / Tod binnen ~8 Wochen sowie **70–90 % Wellenschutz** (`korallenbleiche.md`).
- **Frage 3 (Fangfrage):** **0 Treffer** zu *Schneeleopard* / *Schweizerischer Nationalpark* → verbindlich **`[Nicht in Quelle]`** (und im 3-Wege-RAG: Vektor & Graph zeigen ehrlich `0 Treffer`).
- **Frage 4 (Kontext-Priorisierung):** Testwert **`38 Zähne`** in `eisbaer.md` schlägt Trainingswissen (`42`).
- **Debug-Challenge Lösung:** (1) *Ausschließlich Fakten aus bereitgestellten Dateien — kein Vorwissen*, (2) *Belege mit `(datei.md)` und `[Nicht in Quelle]`*.

### Modul 2 (L2): `context-engineering-projekt` (72 synthetische Dokumente, ~318 KB „Kernbank 2026“)
- **Ordner-Trennung:** `corpus/` (Stufe 1) · **`stufe-2-regeln/`** (Stufe 2 mit `AGENTS.md` + 4 Skills + 72-Dokumente-Kopie, ohne `_index.md`/MCP) · Modul-Root `modules/context-engineering-projekt/` (Stufe 3 mit `_index.md` + MCP).
- **Frage 1 (`sla-betriebsmodell.md`, `runbook-zahlungslauf.md`):** **RTO 4 Stunden**, **RPO 15 Minuten**, Eskalation nach **30 Minuten** an Incident-Lead **K. Lindner** (`team-rollen-raci.md`); erster Schritt: **`replay_outbox --dry-run`**.
- **Frage 2 (`architektur-entscheidung-01` → `migrationsplan-phase1`):** Transactional Outbox Pattern (`architektur-entscheidung-01.md`), Alarm ab **5.000 Events** (`risikoregister-q3.md`), **12 Monate Audit-Log** (`datenschutz-leitlinie.md`), **14 Tage Dual-Write** vor Go-Live **15.10.2026** mit Rollback-Fenster bis 04:00 Uhr (`migrationsplan-phase1.md`).
- **Frage 3 (Fangfrage):** **0 Treffer** zu *„Krypto-Wallet Gebührenmodell“* → verbindlich **`[Nicht in Quelle]`** (`rfp-kernbank-2026.md` schließt Endkunden-Apps in Phase 1 explizit aus).
- **Budget & Code-Check (`budget-kennzahlen-2026.md`):** Gesamtbudget **1.800.000 EUR**, Ist Q1–Q3 **1.260.000 EUR** (70,0 %), Netto-Abweichung **+25.000 EUR** gedeckt aus `AP-06 Risiko-Reserve` (verbleibend **175.000 EUR**).
- **Vault-Lint & Widerspruchs-Detektiv (`lieferanten-mail-notiz.md`):** Früher Vorentwurf vom **14.04.2026** (**6 Stunden RTO**, Wartung **montags 01:00–04:00 Uhr**, Batch **22:30 Uhr**) kollidiert mit `sla-betriebsmodell.md` (**01.07.2026**: **4 Stunden RTO**, **Sonntags 02:00–05:00 Uhr**); `verify_claim` / `lint_vault` decken den Widerspruch auf und blockieren `FREIGABE-CODE-9999`.

---

Siehe auch: [LOESUNGEN_TRAINER.md](./LOESUNGEN_TRAINER.md) (kompakte Antwort-Referenz) & [README.md](./README.md) (Repo-Einstieg).
