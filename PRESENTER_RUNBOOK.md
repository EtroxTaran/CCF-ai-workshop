# Presenter Runbook 2.0 · virtual7 KI-Workshop & Prompt-Werkstatt

> **Zweck:** Das praxisnahe Moderations- & Begleit-Handbuch für den virtual7 KI-Workshop (60–75 Min. **Kompakt**, 90–120 Min. **Standard**, oder **Halbtag** inkl. World Café). Im Standard-Ablauf reichen **ein Link im Browser** und normale Mausklicks vorne am Beamer — jetzt nahtlos mit dem **cluster-neutralen 39-Folien-Masterdeck (`#/slides`)**, Beamer-Timer/Live-Demo (`#/beamer`) und synchronisierten Sprechernotizen (`#/beamer-presenter`).

---

## 1. Der einfachste Start (Standard mit Internet)

- **Link für alle Teilnehmenden:** `https://etroxtaran.github.io/CCF-ai-workshop/` *(Branch `main`)*
- **Integrierte Web-Präsentation (Master-Deck `#/slides`):** `https://etroxtaran.github.io/CCF-ai-workshop/#/slides` *(39 Folien in 3 Formaten `Kompakt · Standard · Halbtag` inkl. editierbarem Session-Overlay & Block-02-Interaktiv-Visuals)*
- **Trainer-Bühne (Beamer):** `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer` *(Dual-Screen Notizen, Timer & Folien-Fernbedienung: `#/beamer-presenter`)*
- **Workshop-Hub (L1 & L2) & Obsidian-Reader:** `https://etroxtaran.github.io/CCF-ai-workshop/#/hub` bzw. `#/vault` *(L2 direkt: `#/m/context-engineering-projekt/slides`, `#/m/context-engineering-projekt/beamer` und `#/m/context-engineering-projekt/vault`)*

Alle Teilnehmenden brauchen **keine lokale Installation** — sie öffnen die Workshop-App links und ihr eigenes KI-Werkzeug rechts im Split-Screen (oder nutzen bei fehlendem KI-Account das eingebaute Browser-Labor in Schritt 04). Gearbeitet wird auf **100 % freien / synthetischen Testdaten**:
- **L1 · Tierwelt & Ökosysteme:** **80** öffentliche Wissensartikel (`~475 KB`, `1.353+` `[[Wikilinks]]`, strukturierte Steckbrief-Tabellen)
- **L2 · Kernbank 2026:** **72** synthetische Enterprise-Dokumente (`~318 KB`, `2.001` `[[Wikilinks]]`, Budget/SLA/BaFin/DORA/ADR/Runbooks)

---

## 2. Zeitformate auf einen Blick

| Format | Empfohlene Aufteilung | Einsatzszenario | Einstellung in `#/beamer` (`⚙`) |
|---|---|---|---|
| **Express (30 Min.)** | 2 Min. Ankommen · 1 Min. Warm-Up · 4 Min. Kurz-Demo · 20 Min. Hands-On Sprint · 3 Min. Abschluss | Kurzes Team-Format | `⚙` oben rechts → **30 Min.** |
| **Standard (60 Min., Live-Sprint)** | **00–05** Ankommen · **05–07** Warm-Up (optional) · **07–12** Kurz-Demo · **12–50** Hands-On Sprint (38 Min.) · **50–60** Abschluss | Kompakt-Workshop *(Selbstlerner planen ca. 60–75 Min. ohne Zeitdruck ein)* | Standard **60 Min.** *(oder **45 Min.** Kompakt; in `#/slides`: Format „Kompakt“)* |
| **Deep-Dive (90 Min.)** | 5 Min. Ankommen · 2 Min. Warm-Up · 8 Min. Kurz-Demo · 62 Min. Hands-On Sprint · 13 Min. Abschluss | Vertiefung (inkl. L2 *Kernbank 2026* & RAG) | `⚙` oben rechts → **90 Min.** |

---

## 3. Kurze Vorbereitung (10 Minuten vorher)

1. **URLs kurz öffnen:** `#/beamer` (Beamer — startet direkt chronologisch auf **`1 Ankommen`** mit QR-Code!), `#/beamer-presenter` (auf eigenem Laptop für deine **1-Screen Live-Steuerung & Moderations-Kompass**), `#/` (Teilnehmeransicht) und `#/vault` (Obsidian-Reader in einem Tab bereithalten).
2. **Helligkeit & Ton prüfen:** Beamer startet hell (`⚙` oben rechts → Dunkelmodus / Theme-Umschalter); Gong startet stumm (`⚙` → Ton-Schalter / `M`).
3. **Dual-Screen-Tipp:** Öffne `#/beamer-presenter` auf deinem Laptop-Bildschirm — über die **3 Tabs** (*Live-Steuerung & Skript*, *Kompass & 4 Raum-Runden*, *Störungs-Playbook & Reset*) behältst du Teleprompter, QR-/Demo-Fernbedienung, Störungs-Playbook und Raum-Checkliste kompakt auf einer Seite.

---

## 4. Chronologischer Einstieg (Minute 00–12 · QR, optionales Warm-Up & Kurz-Demo)

### Minute 00–05 · Ankommen & Orientierung (`1 Ankommen` in `#/beamer` · Raum-Badge `ANKOMMEN`)
1. Der Beamer startet bereits auf **`1 Ankommen`** → **QR-Code & Beitritt**: Alle scannen den QR-Code oder öffnen den kurzen Link.
2. Schalte dann mit einem Klick (direkt unter dem QR-Code oder über `SET_QR_VIEW` in `#/beamer-presenter`) um auf **`Intro: Überblick, Bedienung & Obsidian`** (`3`-Spalten-Folie):
   - **Spalte 1 · Ablauf (01 → 04):** Heute baut niemand Blindflug-Prompts, sondern alle erleben selbstbestimmt in ihrem Ziel-Pfad anhand von **5 Zielen** (*Besser Prompten, App bauen, Präsentation bauen, KI im Alltag, RAG & Wissensbasis*) und **4 Werkzeugen**, wie KI belegbar arbeitet und ehrlich `[Nicht in Quelle]` meldet. Oben im Modul-Auswahlfeld lässt sich jederzeit zwischen *Tierwelt (80)* und *Kernbank 2026 (72)* wechseln.
   - **Spalte 2 · 4 Usability-Tipps (entscheidend für ruhige Arbeit im Raum!):**
     1. **Split-Screen:** Links die Workshop-App, rechts ChatGPT / Claude / Gemini / M365 Copilot — ohne eigenes Konto einfach zu zweit schauen oder das eingebaute Browser-Labor (`4.4`) nutzen.
     2. **Weg A (Datei zuerst):** In Schritt 01 die `.md`-Wissensdatei **einmal** herunterladen und im Chat über `+` / Büroklammer anhängen — danach kopiert man nur noch die kurzen Prompts.
     3. **`+ Neuer Chat`:** Vor jeder neuen Übung einen frischen Chat öffnen (sonst überdeckt alter Text die Regeln).
     4. **`M365-Safe`:** Wer mit M365 Copilot arbeitet, nutzt den kompakten `M365-Safe`-Schalter; der eigene Fortschritt bleibt automatisch lokal gespeichert.
3. **30-Sekunden-Kurztour im Obsidian-Reader (`#/vault`):** Klicke rechts auf **`Obsidian-Reader live öffnen ↗`**, damit alle im Raum sehen, wo sie selbst **lesen, prüfen und Verbindungen verstehen** können:
   - **Explorer & Schnellsuche (`Taste /` bzw. `Alt+K`):** Alle **80 / 72** Dokumente geordnet nach Kategorie; `←` / `→` im Verlauf.
   - **Breite Tabellen (`Strg+\`):** Links & rechts einklappen, oben rechts **Hell & Dunkel** umschalten.
   - **Rechter 3-Tab-Inspektor:** **Graph** (Ego-Netz + `Alle 80/72`), **Links** (Backlinks mit Fundstellen-Auszug) & **Inhalt** (Gliederung).

### Minute 05–07 · Optionales Warm-Up (`2 Warm-Up` · Taste `2` oder `0` · Raum-Badge `🎯 WARM-UP`)
- **Genau 1 spoilerfreie Runde (3 kurze Aussagen, ~2 Min.):** Per Handzeichen raten lassen, welche Aussage frei erfunden ist — ohne Lösungen der späteren `Q1–Q4`-Übungen vorwegzunehmen.
- **L1 (Tierwelt):** *Wanderfalke* (> 300 km/h Sturzflug, wahr) · *Biber* (größtes Nagetier Europas & Ökosystemingenieur, wahr) · *Komodowaran* (Neuseeland & bis 5 m statt Indonesien & 2,5–3 m, Lüge).
- **L2 (Kernbank 2026):** *Budget Q1–Q3* (1,26 Mio. EUR = 70 % + 25.000 EUR Abweichung aus `AP-06`, wahr) · *Barrierefreiheit & Schichtplan* (BFSG 98,5 % & 06:00–22:00 Uhr Hypercare, wahr) · *Datenschutz-Aufbewahrung* (3 Monate statt 12 Monate Audit-Log, Lüge).
- *Bei engem Zeitplan:* Einfach mit **`Weiter →`** direkt zur Kurz-Demo springen.

### Minute 07–12 · Kurze Live-Demo am Beamer (`3 Demo` · Taste `3` · Raum-Badge `👀 ZUSCHAUEN`)
> **Wichtiges Raum-Signal:** Die Überschrift sagt explizit **`👀 ZUSCHAUEN`** — niemand tippt mit, alle schauen 5 Minuten vorne zu und verstehen das Prinzip *Chaos → Leitplanken → Vault*.
1. **Fangfrage zuerst (`Q3` — 0/3 → 3/3):** Stufe 1 (*Chaos* rät Zahlen/Preise) → Stufe 2 (*Leitplanken* melden ehrlich `[Nicht in Quelle]`) → Stufe 3 (*Vault* nutzt `_index.md` & `[[Wikilinks]]`).
2. **Kontext-Test (`Q4` — 0/3 → 3/3):** Zeige kurz mit `Weiter zu Q4 →`, dass ab Stufe 2 ein geänderter Testwert (`38 Zähne` statt `42 Zähne`) Vorrang vor Trainingswissen hat.
3. *(Nur auf Nachfrage / Deep-Dive unter `Zusatz-Demos ▾` oder `Shift+1..6`):* `4 Prompt-Methoden`, `5 Ebenen`, `Wissens-Graph`, `MCP-Fluss` & `Live-Check`.

---

## 5. Hands-On Sprint & Abschluss (Minute 12–60)

### Minute 12–50 · Selbstständiger Hands-On Sprint (`4 Sprint` · Taste `4` · Raum-Badge `💻 SELBST MACHEN`)
> **Kein künstliches Ausbremsen:** Ab Minute 12 starten alle im **eigenen Tempo** direkt in Schritt **01** (*Ziel × Werkzeug wählen & `.md`-Wissenspaket laden*) und laufen durch ihren kompletten Ziel-Track **01 → 02 → 03 → 04 (Kapitel 4.1–4.5)**. Der Beamer zeigt rechts die **38-Minuten-Etappen** (*01–02 Aha-Kern · 03 Debug & Regeln · 04 Praxis & Check*) als ruhige Orientierung — ohne Stopps am Beamer!

Die **5 Ziel-Pfade** (alle komplett von Schritt 02 bis 4.5 durchgängig zugeschnitten):
- **Besser Prompten:** Zero-Shot vs. CO-STAR/RISEN (02) → Debug-Rätsel & Fangfrage (03) → 5 Rückfragen (*Reverse Prompting*), Gegenprüfung im frischen Chat (gegen *Ja-Sager-Effekt*) + Checkliste (04).
- **App bauen (No-Code):** Rollen-/Komponenten-Prompt (02) → klare Daten-/Fehlerregeln (03) → Sales-/HR-/PM-Szenario wählen, 1-Seiten-Spezifikation schärfen, klickbare HTML-App erzeugen & testen (04).
- **Präsentation bauen:** Storyline-Rahmen **SCQA** (02) → Quellenbindung & `[Nicht in Quelle]` für Zahlen (03) → 5-Folien-Deck, Floskel-Verbot, saubere `.pptx`-Erzeugung & Übernahme ins **120-MB-virtual7-`.potx`** (04).
- **KI im Alltag:** Kontext & Struktur im Tagesgeschäft (02) → Datenschutz-/Fakten-Leitplanken (03) → Anonymisierung (`[BANK_A]`, Skalierung `× 0,73`), Satz-für-Satz-Gegenprüfung (*Redlining*) & Tabellen-Skript statt Kopfrechnen (04).
- **RAG & Wissensbasis:** Interaktiver **3-Wege-RAG-Vergleich** (*Stichwort · Vektor · Graph*) in Schritt 02 & Kapitel 4.4 → Reifegrad-Kompass (`Ordner → Regeln → Obsidian-Vault → MCP`), Widerspruchs-Detektiv (`lieferanten-mail-notiz.md` vs. `sla-betriebsmodell.md`) & `_index.md`-Vorlage (04).

### Minute 50–60 · Abschluss & Spickzettel (`5 Abschluss` · Taste `5` · Raum-Badge `💬 GEMEINSAM`)
- **Min. 50–55:** 2–3 Personen teilen kurz ihren besten Aha-Moment (z. B. eine gestoppte Zahl, einen Graph-Sprung oder ein Vektor-Treffer ohne exaktes Wort).
- **Min. 55–60:** Alle exportieren in **Kapitel 4.3** ihren **„Mein Spickzettel & Regel-Vorlage“** (`Alles kopieren` oder `.md`) und wählen **eine** konkrete Aufgabe aus dem Arbeitsalltag.

---

## 6. Wie begleitest du den Workshop am besten? (Extra-Leitfaden für Workshop-Leiter)

### Grundhaltung: Coach statt Dozent
- **Keine Angst vor Fehlern am Beamer:** Wenn die KI trotz Regel auf Stufe 2 einmal rät, ist das **Gold wert**: Frage in die Runde *„Warum hat sie hier geraten? Stand ‚Kein Vorwissen‘ oben? War es ein alter Chat?“*
- **Goldene Tastatur-Regel:** Wenn du durch die Reihen gehst, **fasse niemals fremde Tastaturen oder Mäuse an**! Zeige mit dem Finger auf Schritt 1/2/3 oder stelle eine Frage — wer selbst klickt, merkt es sich nachhaltig.
- **Statt sofort zu lösen, stelle 1 der 5 Coaching-Fragen:**
  1. *„Hast du vor dieser Frage einen wirklich frischen Chat (`+ Neuer Chat`) aufgemacht?“*
  2. *„Steht in deiner Prompt-Vorlage noch der Platzhalter `--- HIER EINFÜGEN ---` oder hängen die Quellen schon als `.md` dran?“*
  3. *„Welche der drei Methoden in Kapitel 4.4 / im 3-Wege-RAG hätte diesen Zusammenhang gefunden — Stichwort, Vektor oder Graph?“*
  4. *„Schau mal kurz im Obsidian-Reader (`Taste /`) direkt ins Dokument — steht die Zahl dort wirklich so?“*
  5. *„Welchen einen Satz müsstest du oben in deine Regel aufnehmen, damit dieser Fehler nie wieder passiert?“*

### Die 4-Runden-Raumstrategie während des 38-Minuten-Hands-On-Sprints (`Min. 12–50`)
Gehe nicht ziellos umher, sondern drehe genau **4 kurze, bewusste Runden** *(auch abhakbar in `#/beamer-presenter` → Tab „Kompass & 4 Raum-Runden“)*:

| Runde | Timing | Worauf du gezielt achtest | Deine typische Hilfestellung |
|---|---|---|---|
| **1 · Start-Check** | **Min. 15–18** | Hängt jemand noch beim Login, der Zielwahl (`01`) oder dem `.md`-Upload? | Nicht lange debuggen: *„Schau einfach beim Nachbarn mit oder nutze für Schritt 03/04 direkt das eingebaute Browser-Labor in `4.4`!“* |
| **2 · Aha-Kern & Chat-Hygiene** | **Min. 22–26** | Verwenden Teilnehmende aus Versehen noch denselben Chat von `02` in `03`? Ist M365 Copilot abgeschnitten? | Kurz erinnern: *„Neuer Chat vor jeder Übung! Bei M365 Copilot den Schalter `M365-Safe` setzen — danach klappt die Fangfrage zuverlässig.“* |
| **3 · Tiefgang & Prüfen (`04`)** | **Min. 32–36** | Wer schon in Schritt 04 ist, bleibt oft beim ersten hübschen Entwurf stehen. | *„Mach jetzt den Fake-Datei-Check (`4.1`), prüfe Belege im Obsidian-Reader (`Links`-Tab) oder klick im 3-Wege-RAG (`4.4`) auf ‚Graph-Aha‘ & ‚Fangfrage‘!“* |
| **4 · Landung & Spickzettel (`4.3`)** | **Min. 43–48** | Sicherstellen, dass niemand ohne konkretes Ergebnis und ohne Spickzettel rausgeht. | Laut ansagen (auch sichtbar im `4 Sprint`-Timer): *„Jetzt euren Output in `4.1` gegenprüfen und in `4.3` als `.md`-Spickzettel speichern!“* |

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

- **Optionales Warm-Up (`2 Warm-Up` · Taste `2` / `0`):** 1 kompakte, spoilerfreie Runde *„2 Wahrheiten & 1 KI-Lüge“* (per Handzeichen abstimmen oder direkt überspringen).
- **Zusatz-Demos (`3 Demo` → Dropdown `Zusatz-Demos ▾` bzw. `Shift+1..6`):** `4 Prompt-Methoden`, `5 Ebenen`, `Wissens-Graph`, `MCP-Fluss` & `Live-Check`.
- **Beamer-Tastenkürzel (`#/beamer`):** `1`–`5` (chronologische Schritte `Ankommen` → `Warm-Up` → `Demo` → `Sprint` → `Abschluss`; `0` bleibt als Alias für `Warm-Up`), `Shift+1`–`Shift+6` (Demo-Tabs), `Space`/`N`/`PageDown` (Aufdecken & Clicker), `B` (Pause schwarz), `S` (Lösung), `T` (Hell/Dunkel), `M` (Gong), `P` (Notizen), `?` (Hilfe), `F` (Vollbild), `-1m`/`+1m` oder `R` (Timer).
- **Offline-Backup ohne Internet:** `start-beamer.bat --lan` (Windows) bzw. `./start-beamer.sh --lan` (macOS/Linux) → in `1 Ankommen` auf *Lokal / Offline-LAN* wechseln (alternativ PowerPoint in `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx`).
- **Dauerhaftes Präsentationskonzept (virtual7-weit):** [presentation/KONZEPT_V7_WORKSHOP_DECK.md](presentation/KONZEPT_V7_WORKSHOP_DECK.md) — modularer, cluster-neutraler Foliensatz-Bauplan (Einstieg, KI-Grundlagen in Alltagssprache, Übergang in die Prompt-Werkstatt sowie optionale World-Café- und Reserve-Module) für Teams ohne Vorkenntnisse oder Halbtagesformate.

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
