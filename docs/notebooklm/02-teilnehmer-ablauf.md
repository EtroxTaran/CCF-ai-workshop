---
title: Teilnehmer-Ablauf · virtual7 CCF Prompt-Werkstatt
type: tutorial
owner: virtual7 CCF Team
last_reviewed: 2026-12-01
---

# So läuft der Workshop für dich als Teilnehmer ab

Dieser Überblick erklärt Schritt für Schritt, wie du als Kollegin oder Kollege durch die **virtual7 CCF Prompt-Werkstatt** gehst, wie du startest, was du in der App anklickst und wie du mit deinem KI-Tool arbeitest.

## Vorab: Was du brauchst und was nicht

- **Keine Installation nötig:** Du musst nichts installieren, kein Git kennen und keine Datei herunterladen, wenn du einfach im Browser arbeitest.
- **Keine Firmendaten:** Alle Übungen nutzen freie, öffentliche Wikipedia-Artikel aus der Tierwelt (80 Artikel zu Eisbären, Korallenriffen und Ökosystemen, ca. 475 KB mit über 1.350 `[[Wikilinks]]`). Du fügst in keinem Schritt echte Kundendaten oder interne Dokumente ein.
- **Dein KI-Tool ist frei wählbar:** Du kannst mit ChatGPT, Claude.ai, Google Gemini, Microsoft 365 Copilot oder auch mit einem Desktop-Tool bzw. Code-Editor arbeiten. **Langdock ist bei uns nicht freigegeben und wird im Workshop nicht verwendet.**
- **Kein eigenes KI-Konto?** Kein Problem. Schau entweder kurz bei einer Kollegin mit auf den Bildschirm oder nutze direkt in Schritt 04 den eingebauten **Browser-Faktenprüfer** der Workshop-App. Der prüft Aussagen komplett ohne Login.

## Der Start in 30 Sekunden (Ein einziger Link)

1. Öffne im Browser den Link **`https://etroxtaran.github.io/CCF-ai-workshop/`**.
2. Schiebe dir die Workshop-App am besten auf die **linke Bildschirmhälfte** und öffne dein KI-Tool (zum Beispiel ChatGPT, Claude, Gemini oder M365 Copilot) auf der **rechten Bildschirmhälfte**. So kannst du Texte einfach per Klick kopieren und direkt drüben einfügen.

## Die 4 Schritte in der Workshop-App

### Schritt 01: Dein Ziel und dein Werkzeug wählen (2 Minuten)

Direkt auf der Startseite triffst du zwei einfache Auswahlen:

1. **Wähle dein Ziel (woran willst du heute praktisch arbeiten? – 5 Ziele):**
   - **Besser Prompten:** Lernen, wie man klare Aufträge schreibt, Halluzinationen (frei erfundene Fakten) abfängt und Prompts schärft.
   - **App bauen:** Aus einer kurzen Idee erst eine saubere Beschreibung und dann ein kleines HTML-Werkzeug für den Browser bauen.
   - **Präsentation bauen:** Ein klares 5-Folien-Grundgerüst mit echten Quellenbelegen statt leerer Standard-Überschriften erstellen.
   - **KI im Alltag:** Namen vor dem Chat sauber anonymisieren, Textentwürfe gegen Quellen gegenprüfen und Zahlen mit Code statt per Kopfrechnen prüfen.
   - **RAG & Wissensbasis:** Verstehen, wann Stichwort-, Vektor- und Graph-Suche (3-Wege-RAG) greifen, wie ein Obsidian-Vault mit `_index.md` und `[[Wikilinks]]` aufgebaut wird und wie du konsequente Zitatpflicht erzwingst.

2. **Wähle dein Werkzeug (womit arbeitest du heute?):**
   - **Web-Chat:** Du arbeitest ganz normal im Browser (ChatGPT, Claude.ai, Google Gemini oder Microsoft 365 Copilot). Dafür kopierst du fertige Textpakete mit einem Klick aus der App.
   - **Desktop & Ordner:** Du nutzt Claude Desktop (Cowork), ChatGPT/Claude Projects oder Gemini Gems und lädst heruntergeladene Textdateien in einen Projektordner hoch.
   - **IDE & Editor:** Du bist in einer Entwicklungsumgebung (VS Code mit GitHub Copilot, Cursor, Windsurf oder Google Antigravity) unterwegs und öffnest die Übungsordner direkt als Projekt.
   - **Code-Agent:** Du arbeitest im Terminal (Claude Code, Codex CLI, Gemini CLI oder OpenCode) und bindest bei Bedarf das lokale Werkzeug-Protokoll **MCP** (Model Context Protocol, eine standardisierte Schnittstelle zwischen KI und lokalen Dateien) ein.

Du kannst deine Auswahl jederzeit oben ändern, ohne dass dein Fortschritt verloren geht.

### Schritt 02: Warum Struktur mehr bringt als eine Kurzfrage (ca. 5 Minuten)

Hier vergleichst du am Beispiel von Eisbären und Korallenriffen, wie unterschiedlich eine KI auf dieselbe Frage antwortet:
- Erst kopierst du eine unvorbereitete Kurzfrage (**Zero-Shot**, also ohne Beispiele und Vorgaben). Die Antwort klingt oft glatt, bleibt aber vage und nennt keine Datei als Beleg.
- Danach kopierst du dieselbe Frage mit einer klaren Struktur, zum Beispiel **CO-STAR** (Context = Ausgangslage, Objective = Ziel, Style = Stil, Tone = Tonfall, Audience = Zielgruppe, Response = Ausgabeformat), **Few-Shot** (zwei kurze Musterbeispiele zeigen das gewünschte Format) oder **RISEN** (Rolle, Anweisung, Einzelschritte, Endziel und klare Verbote).
- **Weg A (Standard im Web-Chat):** In Schritt 01 lädst du einmal die `.md`-Gesamtdatei herunter (und kannst dir den Inhalt direkt in der MD-Wiki-Vorschau oder in der **Obsidian-Workbench `#/vault`** ansehen), hängst sie per `+` / 📎 im Chat an und klickst ab Schritt 02 einfach auf **„Prompt kopieren“**. Falls dein Firmen-Chat keine Datei-Uploads erlaubt, nutzt du als Fallback **„Ohne Upload: Kompakt-Paket“**.
- **Wenn du „RAG & Wissensbasis“ gewählt hast:** In Schritt 02 wartet zusätzlich der **3-Wege-RAG-Vergleich** (`Stichwort · Vektor · Graph`), mit dem du live siehst, wo reine Stichwortsuche scheitert und warum Vektorsuche oder `[[Wikilink]]`-Graph-Sprünge weiterhelfen.

### Schritt 03: Die drei Stufen gegen Erfinden erleben (ca. 10 Minuten)

In diesem Kern-Experiment siehst du live, wie verlässliche KI-Systeme aufgebaut sind. Wichtig: **Starte für jede Stufe immer einen komplett neuen Chat („+ Neuer Chat“)**, damit das Kurzzeitgedächtnis des Chats (*Kontext-Fenster*) keine alten Regeln oder Fehler mitschleppt (*Context Rot*).

1. **Stufe 1 (Chaos, ohne Regeln):** Du stellst auf den flachen Dateien eine **Fangfrage** (*Wie viele Schneeleoparden leben im Schweizerischen Nationalpark und was kostet ein Ticket?*). Dazu steht in keinem einzigen der 80 Artikel etwas. Ohne Regeln rät die KI häufig Zahlen aus ihrem Trainingswissen dazu.
2. **Stufe 2 (Leitplanken und Regeln):** Jetzt hängt eine feste Hausregel davor (*Nur Fakten aus den bereitgestellten Dateien nutzen, kein Vorwissen ergänzen, jede Aussage mit `(datei.md)` belegen*). Auf dieselbe Fangfrage antwortet die KI jetzt ehrlich mit **`[Nicht in Quelle]`**. Außerdem machst du hier das kurze **Regel-Rätsel**, bei dem du die zwei fehlenden Schutzsätze für eine defekte Vorlage anklickst.
3. **Stufe 3 (Vernetzte Wissensbasis & Obsidian-Workbench):** Statt alle Artikel auf einmal in den Chat zu kippen, steigt die KI über eine kompakte Übersichtskarte (`_index.md`) ein und folgt gezielt Querverweisen zwischen Artikeln (`[[Wikilinks]]`, also Verknüpfungen in doppelten eckigen Klammern). Auf der App-Seite siehst du dazu das interaktive Wissensnetz als Graph — und über **`#/vault`** öffnest du die vollständige **Obsidian-Workbench** (3-Spalten-Reader mit Quick-Switcher per `Taste /`, Hell/Dunkel-Umschalter, Zurück/Vor-Verlauf, lokalem Ego-Graph & Full-Canvas-Graph, Backlinks unter `Links` sowie Dokument-Gliederung unter `Inhalt`).

Optional kannst du noch den **38-Zähne-Schalter** testen, soweit ersichtlich der schnellste Beleg im Workshop. Dabei wird in der Beispieldatei `eisbaer.md` der echte Wert (`42 Zähne`) probeweise auf `38 Zähne` geändert, und eine gut eingestellte KI meldet dir treu `38 Zähne (eisbaer.md)` statt ihrem Trainingswissen zu glauben.

### Schritt 04: Deine eigene Praxis-Aufgabe und die Qualitätsprüfung (`4.1–4.5`, ca. 25 Minuten)

Hier setzt du das Gelernte für dein in Schritt 01 gewähltes Ziel um. Die fünf Kapitel (`4.1` Praxis-Übung & Check, `4.2` Sicherheit & Anonymisierung, `4.3` Hausregel & Spickzettel, `4.4` Faktenprüfer-Labor, `4.5` MCP-Setup) sind jeweils exakt auf dein gewähltes Ziel zugeschnitten und passen die Kopier-Prompts an dein Werkzeug an:

- **Wenn du im Browser-Chat (Web-Chat) arbeitest:**
  - Du hängst deine `.md`-Datei einmal im Chat an (Weg A) und kopierst pro Schritt den reinen Prompt per `Strg+V` in einen frischen Chat — oder nutzt ohne Upload den Button **„Ohne Upload: Prompt + Kompakt-Texte“** (für Microsoft 365 Copilot mit dem Schalter **`M365-Safe (≤ 3.800 Z.)`**).
  - Wenn dein Browser-Chat einmal blockiert ist oder du Suchstrategien vergleichen willst, öffne **Kapitel 4.4 („Faktenprüfer-Labor“)** mit Volltextsuche, Faktenprüfer, Vault-Lint und dem **3-Wege-RAG-Vergleich** (`Stichwort · Vektor · Graph`) direkt lokal im Browser.
- **Wenn du Desktop & Ordner nutzt:**
  - Lade über den ZIP-Knopf (oder „Alle Dokumente (.md)“) die Übungsdateien herunter, entpacke sie auf Windows per Rechtsklick (*Alle extrahieren*) und lade sie in dein ChatGPT/Claude Project, dein Gemini Gem oder öffne den Ordner lokal in Claude Desktop.
- **Wenn du IDE & Editor oder Code-Agent nutzt:**
  - Öffne den heruntergeladenen Ordner (oder das geklonte Repository) als separates Projektfenster für die jeweilige Stufe (`stufe-1-chaos/`, `stufe-2-skills-guardrails/`, `stufe-3-obsidian-vault/`). Dort liegt bereits `AGENTS.md` (die zentrale Regeldatei, auf die auch `CLAUDE.md`, `GEMINI.md` und GitHub Copilot zugreifen). In **Kapitel 4.5** findest du bei Bedarf die fertige MCP-Konfiguration für Stufe 3.

### Der letzte Schritt: Ergebnis prüfen und mitnehmen (5 Minuten)

Am Ende von Schritt 04 prüfst du dein eigenes Ergebnis statt dich nur auf dein Gefühl zu verlassen:
1. **3-Schritt-Qualitäts-Check (Kapitel 4.1):** Kopiere die letzte Antwort deiner KI in den Qualitäts-Check in Kapitel 4.1 (und probiere gerne kurz den **Fake-Datei Live-Test** aus!). Die App prüft lokal im Browser auf echte Dateinamen `(datei.md)`, ehrliches `[Nicht in Quelle]`, Zahlen-Widersprüche und stellt dir 2 kurze Urteilsfragen.
2. **Sicherheit & Eigene Hausregel (Kapitel 4.2 & 4.3):** Schau kurz in **Kapitel 4.2** (Daten anonymisieren mit Platzhaltern und lokalem Skalierungsfaktor) und baue dir in **Kapitel 4.3** in zwei Minuten deine eigene Regelvorlage (Rolle, Quellenpflicht, Nicht-Wissen, Format).
3. **Spickzettel & Montagmorgen-Plan (Kapitel 4.3):** Überlege dir **eine** konkrete wiederkehrende Aufgabe für nächste Woche und sichere unter **„Mein Spickzettel & Regel-Vorlage“** alles per **„Alles kopieren“** oder als **`.md`-Datei** auf deinen Rechner.
