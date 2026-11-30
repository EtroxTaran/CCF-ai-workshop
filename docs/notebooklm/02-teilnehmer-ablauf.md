---
title: Teilnehmer-Ablauf · virtual7 CCF Prompt-Werkstatt
type: tutorial
owner: virtual7 CCF Team
last_reviewed: 2026-11-30
---

# So läuft der Workshop für dich als Teilnehmer ab

Dieser Überblick erklärt Schritt für Schritt, wie du als Kollegin oder Kollege durch die **virtual7 CCF Prompt-Werkstatt** gehst, wie du startest, was du in der App anklickst und wie du mit deinem KI-Tool arbeitest.

## Vorab: Was du brauchst und was nicht

- **Keine Installation nötig:** Du musst nichts installieren, kein Git kennen und keine Datei herunterladen, wenn du einfach im Browser arbeitest.
- **Keine Firmendaten:** Alle Übungen nutzen freie, öffentliche Wikipedia-Artikel aus der Tierwelt (68 Artikel zu Eisbären, Korallenriffen und Ökosystemen). Du fügst in keinem Schritt echte Kundendaten oder interne Dokumente ein.
- **Dein KI-Tool ist frei wählbar:** Du kannst mit ChatGPT, Claude.ai, Google Gemini, Microsoft 365 Copilot oder auch mit einem Desktop-Tool bzw. Code-Editor arbeiten. **Langdock ist bei uns nicht freigegeben und wird im Workshop nicht verwendet.**
- **Kein eigenes KI-Konto?** Kein Problem. Schau entweder kurz bei einer Kollegin mit auf den Bildschirm oder nutze direkt in Schritt 04 den eingebauten **Browser-Faktenprüfer** der Workshop-App. Der prüft Aussagen komplett ohne Login.

## Der Start in 30 Sekunden (Ein einziger Link)

1. Öffne im Browser den Link **`https://etroxtaran.github.io/CCF-ai-workshop/`**.
2. Schiebe dir die Workshop-App am besten auf die **linke Bildschirmhälfte** und öffne dein KI-Tool (zum Beispiel ChatGPT, Claude, Gemini oder M365 Copilot) auf der **rechten Bildschirmhälfte**. So kannst du Texte einfach per Klick kopieren und direkt drüben einfügen.

## Die 4 Schritte in der Workshop-App

### Schritt 01: Dein Ziel und dein Werkzeug wählen (2 Minuten)

Direkt auf der Startseite triffst du zwei einfache Auswahlen:

1. **Wähle dein Ziel (woran willst du heute praktisch arbeiten?):**
   - **Besser Prompten:** Lernen, wie man klare Aufträge schreibt, Halluzinationen (frei erfundene Fakten) abfängt und Prompts schärft.
   - **App bauen:** Aus einer kurzen Idee erst eine saubere Beschreibung und dann ein kleines HTML-Werkzeug für den Browser bauen.
   - **Präsentation bauen:** Ein klares 5-Folien-Grundgerüst mit echten Quellenbelegen statt leerer Standard-Überschriften erstellen.
   - **KI im Alltag:** Namen vor dem Chat sauber anonymisieren, Textentwürfe gegen Quellen gegenprüfen und Zahlen mit Code statt per Kopfrechnen prüfen.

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
- In der App klickst du einfach auf **„Kompakt-Paket kopieren“**. Die App legt deine Frage ganz nach oben und die passenden Tierwelt-Texte direkt darunter in deine Zwischenablage.

### Schritt 03: Die drei Stufen gegen Erfinden erleben (ca. 10 Minuten)

In diesem Kern-Experiment siehst du live, wie verlässliche KI-Systeme aufgebaut sind. Wichtig: **Starte für jede Stufe immer einen komplett neuen Chat („+ Neuer Chat“)**, damit das Kurzzeitgedächtnis des Chats (*Kontext-Fenster*) keine alten Regeln oder Fehler mitschleppt (*Context Rot*).

1. **Stufe 1 (Chaos, ohne Regeln):** Du stellst auf den flachen Dateien eine **Fangfrage** (*Wie viele Schneeleoparden leben im Schweizerischen Nationalpark und was kostet ein Ticket?*). Dazu steht in keinem einzigen der 68 Artikel etwas. Ohne Regeln rät die KI häufig Zahlen aus ihrem Trainingswissen dazu.
2. **Stufe 2 (Leitplanken und Regeln):** Jetzt hängt eine feste Hausregel davor (*Nur Fakten aus den bereitgestellten Dateien nutzen, kein Vorwissen ergänzen, jede Aussage mit `(datei.md)` belegen*). Auf dieselbe Fangfrage antwortet die KI jetzt ehrlich mit **`[Nicht in Quelle]`**. Außerdem machst du hier das kurze **Regel-Rätsel**, bei dem du die zwei fehlenden Schutzsätze für eine defekte Vorlage anklickst.
3. **Stufe 3 (Vernetzte Wissensbasis):** Statt alle Artikel auf einmal in den Chat zu kippen, steigt die KI über eine kompakte Übersichtskarte (`_index.md`) ein und folgt gezielt Querverweisen zwischen Artikeln (`[[Wikilinks]]`, also Verknüpfungen in doppelten eckigen Klammern). Auf der App-Seite siehst du dazu auch das interaktive Wissensnetz als Graph.

Optional kannst du noch den **38-Zähne-Schalter** testen, soweit ersichtlich der schnellste Beleg im Workshop. Dabei wird in der Beispieldatei `eisbaer.md` der echte Wert (`42 Zähne`) probeweise auf `38 Zähne` geändert, und eine gut eingestellte KI meldet dir treu `38 Zähne (eisbaer.md)` statt ihrem Trainingswissen zu glauben.

### Schritt 04: Deine eigene Praxis-Aufgabe und die Qualitätsprüfung (ca. 25 Minuten)

Hier setzt du das Gelernte für dein gewähltes Ziel um. Die App führt dich in **drei kleinen Schritten** (je etwa 10 Minuten) durch einen konkreten Fahrplan und passt die Kopier-Prompts exakt an dein gewähltes Werkzeug an:

- **Wenn du im Browser-Chat (Web-Chat) arbeitest:**
  - Du klickst pro Schritt auf den Kopier-Button und fügst Prompt plus Auszug per `Strg+V` in einen frischen Chat ein.
  - Falls Microsoft 365 Copilot oder ein anderer Chat meckert, der Text sei zu lang, schalte oben einfach **`M365-Safe (≤ 3.800 Z.)`** ein oder lade die benötigten `.md`-Dateien (Markdown ist ganz normaler Klartext, du musst die Datei am PC nicht extra öffnen) über das Plus- oder Büroklammer-Symbol hoch.
  - Wenn dein Browser-Chat einmal blockiert ist oder dir nicht gefällt, klicke im Tab **„Faktenprüfer & Vault-Lint“** direkt auf den eingebauten Browser-Faktenprüfer der Workshop-App und prüfe Aussagen dort.
- **Wenn du Desktop & Ordner nutzt:**
  - Lade über den ZIP-Knopf (oder „Alle Dokumente (.md)“) die Übungsdateien herunter, entpacke sie auf Windows per Rechtsklick (*Alle extrahieren*) und lade sie in dein ChatGPT/Claude Project, dein Gemini Gem oder öffne den Ordner lokal in Claude Desktop.
- **Wenn du IDE & Editor oder Code-Agent nutzt:**
  - Öffne den heruntergeladenen Ordner (oder das geklonte Repository) als separates Projektfenster für die jeweilige Stufe (`stufe-1-chaos/`, `stufe-2-skills-guardrails/`, `stufe-3-obsidian-vault/`). Dort liegt bereits `AGENTS.md` (die zentrale Regeldatei, auf die auch `CLAUDE.md`, `GEMINI.md` und GitHub Copilot zugreifen). Im Tab **„MCP-Einrichtung“** findest du bei Bedarf die fertige Konfiguration für Stufe 3.

### Der letzte Schritt: Ergebnis prüfen und mitnehmen (5 Minuten)

Am Ende von Schritt 04 prüfst du dein eigenes Ergebnis statt dich nur auf dein Gefühl zu verlassen:
1. **Ergebnis-Prüfer (`OutputValidator`):** Kopiere die letzte Antwort deiner KI in das Prüffeld in Schritt 04. Die App prüft automatisch ohne Datenübertragung ins Internet, ob echte Dateinamen `(datei.md)` zitiert wurden, ob Lücken ehrlich als `[Nicht in Quelle]` markiert sind und ob irgendwo ein Zahlen-Widerspruch steckt.
2. **Eigene Hausregel bauen:** Im Tab **„Regel-Werkbank & Montag“** klickst du dir in zwei Minuten deine eigene Regelvorlage für die Arbeit zusammen und prüfst, ob alle vier Säulen (Rolle, Quellenpflicht, Nicht-Wissen, Format) enthalten sind.
3. **Export als Mitnahme-Paket:** Überlege dir **eine** konkrete wiederkehrende Aufgabe für nächste Woche und lade am Ende über **„Workshop-Ergebnis (.md)“** dein komplettes Paket aus Prompts, geprüfter Regel und Checkliste auf deinen Rechner herunter.
