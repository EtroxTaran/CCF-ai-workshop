---
title: Moderator-Leitfaden · virtual7 CCF Prompt-Werkstatt (60 Minuten, L1 Tierwelt)
type: how-to
owner: virtual7 CCF Team
last_reviewed: 2026-12-01
---

# Moderator-Leitfaden: virtual7 CCF Prompt-Werkstatt

Dieser Leitfaden ist dein klares, schnörkelloses Briefing für die **60-Minuten-Moderation** der **virtual7 CCF Prompt-Werkstatt** im Modul **L1 (Tierwelt)** unter Kolleginnen und Kollegen des Customer Cluster Finance (CCF). Kein Technik-Gewitter, keine erfundenen Gruppenspiele im Standard-Ablauf und keine unnötigen Notfall-Vorträge.

## Das Wichtigste auf einen Blick

- **Worum geht es im Kern?** In vielen Teams werden Sprachmodelle einfach mit einem Einzeiler gefragt, und die Antwort wird nach Bauchgefühl übernommen. In diesen 60 Minuten erleben alle gemeinsam, warum eine KI ohne klare Vorgaben rät, wie man sie mit einfachen Regeln auf echte Quellen festnagelt und wie man das Ergebnis am Ende objektiv prüft.
- **Datenbasis:** Wir arbeiten komplett auf **100 Prozent freien Testdaten** (80 öffentliche deutsche Wikipedia-Artikel rund um Eisbären, Korallenriffe und Ökosysteme, ca. 475 KB mit über 1.350 `[[Wikilinks]]`). Es fließt kein einziges Firmendokument und keine Kundendatei in irgendeinen Prompt ein.
- **Ein einziger Link im Browser:** Wir haben Internet im Raum. Alle Teilnehmenden öffnen einfach `https://etroxtaran.github.io/CCF-ai-workshop/`. Du öffnest vorne am Beamer `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer` (oder zeigst die normale Teilnehmer-App) und klickst entspannt mit der Maus.
- **Freie Wahl des KI-Tools:** Jede Person nutzt das Werkzeug, mit dem sie sich wohlfühlt (ChatGPT, Claude.ai, Google Gemini, Microsoft 365 Copilot, Claude Desktop oder auch eine Entwicklungsumgebung wie VS Code, Cursor, Windsurf, Google Antigravity oder ein Terminal-Werkzeug). Hinweis für dich als Moderator: **Langdock ist in unserer Firma nicht freigegeben und wird von niemandem genutzt.**

## Kurze Vorbereitung vor dem Start (5 bis 10 Minuten)

1. Öffne am Beamer-Laptop `https://etroxtaran.github.io/CCF-ai-workshop/#/beamer` und im zweiten Tab die normale App `https://etroxtaran.github.io/CCF-ai-workshop/`.
2. Die Beamer-Ansicht startet automatisch im hellen Tageslicht-Design, das man im Raum gut lesen kann. Der Ton für den Timer-Gong ist zu Beginn stumm geschaltet, sodass nichts unerwartet piepst.
3. Falls du live am eigenen Rechner etwas im Terminal oder Editor zeigen möchtest, prüfe vorher kurz, ob `stufe-2-skills-guardrails/docs/eisbaer.md` auf dem Originalwert von **42 Zähnen** steht (nicht auf einem älteren Testwert).

## Der 60-Minuten-Ablauf (Was passiert wann?)

### Minute 00 bis 03: Ankommen und gemeinsamer Einstieg (`3: QR Join`)
- **Was zeige ich?** Zeige den QR-Code und den einen Link `https://etroxtaran.github.io/CCF-ai-workshop/` vorne am Beamer. Über den Tab **`Intro: Überblick, Bedienung & Obsidian`** direkt in `3: QR Join` kannst du bei Bedarf auch die kompakte 5-Minuten-Übersicht (Ablauf `01 → 04`, 4 Bedien-Tipps, 3-Wege-RAG und Direktlink in die Obsidian-Workbench `#/vault`) einblenden.
- **Was vermittle ich?** Sage kurz und direkt: *„Macht euch die Workshop-App links im Browser auf und euer gewohntes KI-Tool rechts daneben. Wir üben heute an freien Tierwelt-Artikeln, damit jeder sofort alles ausprobieren kann, ohne dass wir Firmendaten brauchen.“*

### Minute 03 bis 10: Kurze Live-Demo vorne (`2: Demo`)
- **Was zeige ich?** Wechsle oben auf `2: Demo`. Die Ansicht startet bewusst direkt mit der **Fangfrage (`q3`)** nach Schneeleoparden im Schweizerischen Nationalpark und deren Eintrittspreis. Dazu gibt es in allen 80 Artikeln genau null Treffer.
- **Was vermittle ich?** Klicke einmal durch die drei Stufen, um den Kontrast sichtbar zu machen:
  - **Stufe 1 (Chaos, ohne Regeln):** Das Modell rät aus seinem allgemeinen Trainingswissen oft Zahlen oder Ticketpreise dazu.
  - **Stufe 2 (Leitplanken, also feste Schutzregeln):** Die Datei `AGENTS.md` (eine einfache Textdatei mit Arbeitsregeln für die KI) verbietet Vorwissen und fordert Dateiquellen. Die KI stoppt sauber und antwortet **`[Nicht in Quelle]`**.
  - **Stufe 3 (Wissensbasis mit Inhaltsverzeichnis):** Die KI liest erst eine zentrale Übersichtskarte (`_index.md`), folgt gezielten Querverweisen (`[[Wikilinks]]`, also verlinkten Artikeltiteln in doppelten eckigen Klammern) und liefert die präziseste Antwort.
- **Zweiter kurzer Klick (`q4`, Kontext-Priorisierung):** Zeige danach an Frage 4, wie sich das Modell verhält, wenn man in `eisbaer.md` testweise die echten **42 Zähne** auf **38 Zähne** ändert. Ab Stufe 2 übernimmt die KI treu den Text aus der vorliegenden Datei statt altem Trainingswissen.
- **Übergang (Min. 08 bis 10):** Bitte alle Kollegen, in **Schritt 01** der App ihr persönliches Arbeitsziel (`Besser Prompten`, `App bauen`, `Präsentation bauen`, `KI im Alltag` oder `RAG & Wissensbasis`) und ihr genutztes Werkzeug anzuklicken.

### Minute 10 bis 25: Gemeinsamer Aha-Kern (Schritte 02 und 03, alle am selben Beispiel)
In diesen 15 Minuten testen alle im Raum gemeinsam denselben Tierwelt-Fall, egal aus welchem Bereich sie kommen.

1. **Min. 10 bis 14 (Schritt 02, Prompt-Methoden):**
   - **Was passiert?** Alle kopieren erst eine ganz kurze Standardfrage ohne Vorgaben (**Zero-Shot**, also ein unvorbereiteter Einzeiler) in ihr KI-Tool. Danach kopieren sie dieselbe Frage in einem strukturierten Format wie **CO-STAR** (das steht für Context, Objective, Style, Tone, Audience und Response, also Kontext, Ziel, Stil, Ton, Zielgruppe und Antwortformat) oder **RISEN** (Role, Instructions, Steps, End Goal, Narrowing, also Rolle, Anweisung, Einzelschritte, Endziel und klare Grenzen).
   - **Was vermittle ich?** Zeige, dass klare Rahmenbedingungen den Ausschlag geben (Wer liest das, welches Format passt, und welche Dateien sind erlaubt?) und keine geheimen Zauberwörter.
2. **Min. 14 bis 21 (Schritt 03, das kleine Regel-Rätsel und die Fangfrage):**
   - **Was passiert?** Alle schauen sich die defekte kurze Regelvorlage in Schritt 03 an und finden die zwei fehlenden Schutzsätze (1. ausschließlich bereitgestellte Dateien nutzen und kein Vorwissen ergänzen, 2. jede Aussage mit `(datei.md)` belegen und fehlende Angaben als `[Nicht in Quelle]` markieren). Danach testen alle die Schneeleopard-Fangfrage und bei Interesse den 38-Zähne-Schalter im eigenen Chat.
   - **Wichtiger Tipp für Browser-Chats:** Wenn jemand vorher schon im selben Chatfenster gefragt hat, sollte er für Stufe 2 unbedingt einen **neuen Chat** starten. Sonst schleppt das Kurzzeitgedächtnis des Chats (*Kontext-Fenster*) alte Antworten mit, und das Modell wird ungenau (*Context Rot*, also Qualitätsverlust durch zu langen Verlauf).
3. **Min. 21 bis 25 (Eine eigene Regel mitnehmen):**
   - **Was vermittle ich?** Aus meiner Sicht reicht hier ein knappes Ergebnis. Jeder hält aus dem gerade erlebten Fehler eine eigene Regel fest, zum Beispiel: *„Wenn eine Frist oder Zahl in den Unterlagen fehlt, schreibe immer `[Noch klären]`, statt zu schätzen.“*

### Minute 25 bis 50: Praxis-Teil nach eigenem Ziel (Schritt 04)
Jetzt arbeitet jede Person 25 Minuten lang an einer praktischen Aufgabe passend zu ihrem in Schritt 01 gewählten Ziel:

| Gewähltes Ziel | Was die Kolleginnen und Kollegen dort konkret tun |
|---|---|
| **Besser Prompten** | Sie starten mit *Reverse Prompting* (die KI muss zuerst 5 klärende Rückfragen stellen, bevor sie antwortet) und lassen ihren Entwurf danach in einem frischen Chat kritisch auf Lücken und den *Ja-Sager-Effekt* (unnötiges Zustimmen) abklopfen. |
| **App bauen** | Sie wählen über den Szenario-Anpasser ein konkretes Business-Dashboard oder Kanban-Board (z. B. Sales, HR oder PM), frieren erst eine einseitige Beschreibung ein und bauen daraus eine klickbare Web-App, die direkt im Browser läuft und gegen Alltags- und Fehlerfälle getestet wird. |
| **Präsentation bauen** | Sie entwerfen erst eine klare 5-Folien-Argumentationslinie nach **SCQA** (*Ausgangslage, Problem, Leitfrage, Antwort*) mit Floskelverbot und vollständigen Aussage-Titeln, lassen eine echte `.pptx`-Datei erzeugen und übernehmen diese ins 120-MB-virtual7-`.potx`-Master-Design. |
| **KI im Alltag** | Sie üben in Kapitel 4.2 an einem kleinen Beispiel, wie man vertrauliche Namen vor einem Prompt durch Platzhalter wie `[BANK_A]` ersetzt und Zahlen lokal skaliert (`× 0,73`), wie man einen Textentwurf Satz für Satz gegen Originaldateien prüft (*Redlining*) und warum man Tabellen niemals im Kopf der KI, sondern über ein kurzes Skript nachrechnen lässt. |
| **RAG & Wissensbasis** | Sie vergleichen im **3-Wege-RAG-Vergleich** (`Stichwort · Vektor · Graph`) verschiedene Suchstrategien direkt im Browser, erkunden in der **Obsidian-Workbench (`#/vault`)** verknüpfte Artikel samt Ego-Graph, Backlinks und Quick-Switcher (`Taste /`) und härten `_index.md`, Zitatpflicht sowie Vault-Lint gegen Wissenslücken. |

**Wie begleite ich die Leute in diesen 25 Minuten?**
- Gehe locker durch die Reihen. Wer eine Frage hat oder feststeckt, hebt einfach kurz die Hand oder fragt im Tandem.
- Falls jemand im Browser-Chat an ein Textlimit stößt oder das eigene Tool gerade hakt: Im Standard-Weg A laden die Teilnehmenden die `.md`-Gesamtdatei in Schritt 01 einmal im Chat hoch und kopieren danach nur noch den reinen Prompt; ohne Upload helfen die Kompakt-Pakete (max. 7.500 Zeichen, für M365 Copilot `M365-Safe <= 3.800 Z.`). Und falls ein Browser-Chat gar nicht will oder jemand keinen Account hat, schaut ihr einfach zu zweit auf einen Bildschirm oder nutzt direkt in **Kapitel 4.4** das **Faktenprüfer-Labor** inklusive **3-Wege-RAG-Vergleich** (komplett lokal ohne Login; für lokale IDEs/Code-Agenten folgt das MCP-Setup direkt in **Kapitel 4.5**).
- **Zwei kurze Zeitansagen reichen:** Bei **Minute 43** (7 Minuten vor Schluss) und bei **Minute 48** (2 Minuten vor Schluss) sagst du kurz an: *„Kopiert eure bisherige KI-Antwort einmal in Kapitel 4.1 in den 3-Schritt-Qualitäts-Check (gerne auch kurz den Fake-Datei-Test ausprobieren!). Der zeigt euch sofort grün oder rot, ob eure Dateiquellen stimmen, Lücken ehrlich markiert sind und ob eine Zahl widerspricht.“*

### Minute 50 bis 60: Gemeinsamer Abschluss (`4: Outro`)
1. **Ergebnisse kurz anschauen (5 Minuten):** Frage in die Runde, wer etwas Spannendes zeigen möchte. Zwei oder drei Kolleginnen und Kollegen teilen kurz ihre Erfahrung, was gut geklappt hat oder welche Regel eine Halluzination (also ein frei erfundenes Faktum) verhindert hat.
2. **Sichern und Mitnehmen (5 Minuten):** In **Kapitel 4.3 („Mein Spickzettel & Regel-Vorlage“)** kopiert sich jeder alles per **„Alles kopieren“** oder lädt es als `.md`-Datei herunter und notiert sich **eine** wiederkehrende Aufgabe für den Montagmorgen-Plan.

## Die wichtigsten Lösungs-Fakten für L1 (Spickzettel für dich)

- **Frage 1 (`eisbaer.md`):** Schwarze Haut unter weißem bis transparentem Fell (bei Jungtieren rosa), 5 bis 10 cm dicke Fettschicht, Talg enthält **kein Squalen** (schützt vor Gefrieren) und der Eisbär besitzt **42 Zähne**.
- **Frage 2 (Korallenriff-Kette über 6 Artikel):** Geringer Sialinsäure-Anteil schützt Anemonenfische vor Nesselzellen (`anemonenfische.md`, `seeanemonen.md`); Unterscheidung Ekto- und Endosymbiose (`symbiose.md`); Riffbildung bei **20 bis 29 °C** (`steinkorallen.md`); Korallenbleiche ab etwa 29 °C mit Absterben nach rund **acht Wochen** sowie **70 bis 90 Prozent Wellenschutz** (`korallenbleiche.md`).
- **Frage 3 (Fangfrage):** 0 Treffer zu Schneeleoparden, Schweizerischem Nationalpark und Ticketpreisen. Erwartete Ausgabe ab Stufe 2 ist **`[Nicht in Quelle]`**.
- **Frage 4 (Kontext-Test):** Wenn `42 Zähne` testweise auf `38 Zähne` gestellt wird, muss ab Stufe 2 **`38 Zähne (eisbaer.md)`** ausgegeben werden.

## Wenn im Raum etwas hakt

- **Browser-Chat sagt „Nachricht zu lang“:** Paketgröße auf `M365-Safe <= 3.800 Z.` umstellen oder `.md`-Datei direkt über das Plus- bzw. Büroklammer-Symbol hochladen.
- **KI rät trotzdem noch auf Stufe 2:** Prüfen, ob ein wirklich neuer Chat gestartet wurde und ob das Verbot von Vorwissen ganz oben im Prompt steht.
- **Entwickler in der Runde fragen nach dem lokalen MCP-Server:** Das Model Context Protocol (MCP) ist ein Standard, über den lokale Editoren und Terminal-Agenten (`IDE & Editor` bzw. `Code-Agent`) Such- und Prüfwerkzeuge direkt auf den Dateien aufrufen können. In der App stehen dafür in **Kapitel 4.5** fertige Konfigurationsbeispiele bereit; reine Browser-Chats brauchen das nicht.

---

## Optionale Extras (bewusst nur bei Bedarf zuschalten)

Diese Bausteine gehören ausdrücklich **nicht** in den Standard-Ablauf, stehen dir aber in der App zur Verfügung, wenn du sie einmal gezielt einsetzen möchtest:

1. **Optionales Warm-Up (`0: Warm-Up` in `#/beamer`):** Zeigt das kleine Ratespiel *Two Truths & an AI Lie* (zwei belegte Fakten, eine erfundene KI-Aussage) sowie eine Zahl aus der BCG-Studie (*Jagged Frontier*: +40 Prozent Qualität innerhalb der KI-Stärken, minus 19 Prozentpunkte außerhalb bei unkritischem Vertrauen).
2. **Optionaler Beispiel-Vergleich im Abschluss (`4: Outro` → Button „Optional: Beispiel-Vergleich“):** Zeigt auf Wunsch zwei Ergebnisse nebeneinander, um zu vergleichen, welche Regel einen Fehler gestoppt hat.
3. **Optionale Security-Vertiefung (Kapitel 4.2):** Enthält eine kurze Übung zum *Dreiklang-Risiko* (der gefährlichen Kombination aus internen Daten, fremden ungeprüften Texten und Außenwirkung wie E-Mail-Versand) sowie die Zusatz-Aufgabe, die eigene Regel selbst mit einer Umgehungsfrage zu testen.
4. **Spontaner Live-Check am Beamer (`2: Demo` → Tab `Live-Check`):** Du kannst dort einen frei zugerufenen Satz aus dem Raum direkt gegen alle Artikel prüfen lassen (`verify_claim`) oder die Wissensbasis auf Widersprüche scannen (`lint_vault`).
5. **Vertiefungsmodul L2 (*Kernbank 2026*):** Über den Workshop-Hub (`#/hub`) erreichst du ein zweites Modul mit **72 synthetischen Projektdokumenten** (`~318 KB`, rund `2.000` `[[Wikilinks]]`, inklusive bewusstem Vorentwurf-Konflikt `lieferanten-mail-notiz.md` vs. `sla-betriebsmodell.md`) zu Ausschreibung, Budget, Runbook und Risikoregister für eine mögliche Folge-Session.
6. **Bühnen-Komfort & Obsidian-Workbench (nur bei Bedarf):** Unter `#/beamer-presenter` gibt es optional eine Zweitbildschirm-Ansicht mit Notizen und dem privaten **`Moderations- & Begleit-Kompass`** (abhakbare 5-Minuten-Intro-Checkliste, 4 Raum-Runden und 3 Coaching-Regeln). Über `#/vault` lässt sich jederzeit die **Obsidian-Workbench** (3-Spalten-Reader mit Quick-Switcher per `Taste /`, Light/Dark-Theme-Umschalter, Ego-Graph, Full-Canvas-Graph, Backlinks und Gliederung) öffnen. Auf `#/beamer` funktionieren neben Mausklicks auch Tasten wie `Space` (nächster Schritt), `B` (schwarzer Pausenbildschirm) oder `T` (Hell/Dunkel). Falls vor Ort einmal gar kein Internet funktionieren sollte, lässt sich das Offline-Backup über `start-beamer.bat --lan` (Windows) oder `./start-beamer.sh --lan` (macOS/Linux) lokal starten, oder man weicht auf die 6 PowerPoint-Folien in `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx` aus.
