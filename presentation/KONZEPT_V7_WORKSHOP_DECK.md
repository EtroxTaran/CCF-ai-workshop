# Konzept: Dauerhaftes virtual7 KI-Workshop-Deck (Master-Präsentation)

> **Zweck:** Zeitloser, cluster- und produktneutraler Foliensatz-Bauplan für KI-Workshops bei virtual7. Alle Folien, Beispiele und Moderationshinweise sind so formuliert, dass jedes Team und jede Moderation den Workshop dauerhaft ohne tagesaktuelle Anpassungen durchführen kann.

---

## 1. Einleitung & Zielbild

Dieses Konzept überführt die bewährten, allgemein gültigen Elemente eines ganztägigen KI-Einstiegstags in ein **modulares Master-Deck**. Es ergänzt die interaktive Workshop-App (`https://etroxtaran.github.io/CCF-ai-workshop/`), die Trainer-Bühne (`#/beamer`), den Obsidian-Reader (`#/vault`) und das 6-Folien-Notfallbackup ([CCF_HandsOn_Prompt_Werkstatt.pptx](CCF_HandsOn_Prompt_Werkstatt.pptx)) um einen vollständigen, fachjargonfreien Einstiegs-, Mindset- und Grundlagen-Vorbau sowie optionale Transfer- und Reserve-Module.

**Zwei Leitprinzipien für den Einsatz bei virtual7:**
1. **Evergreen statt Momentaufnahme:** Kein „Stand heute“, keine Pilot- oder Richtlinien-Entwurfsdaten, keine internen Umfragewerte und keine konkreten Team- oder Personennamen.
2. **Werkzeugkategorien statt Einzelprodukt-Bindung:** Werkzeuge werden konsequent nach Kategorie benannt (*Web-Chat, unternehmensinterne KI-Plattform, Desktop & Ordner, IDE & Editor, Code-Agent, eingebautes Browser-Labor*), damit das Deck auch bei wechselnden Tool-Landschaften gültig bleibt.

---

## 2. Baukasten-Prinzip: 3 Einsatzformate aus einem Deck

Je nach Zielgruppe und verfügbarer Zeit werden die Module einfach kombiniert, ohne Folien umschreiben zu müssen:

| Format | Empfohlene Dauer | Genutzte Bausteine | Geeignet für |
|---|---|---|---|
| **Kompakt (Hands-On-Fokus)** | 60–75 Min. | Block 01 (kurz) → Block 03 (Prompt-Werkstatt) → Block 04 (Abschluss) | Teams mit erstem KI-Grundwissen oder als Praxis-Session in der [Trainer-Bühne (`#/beamer`)](https://etroxtaran.github.io/CCF-ai-workshop/#/beamer) |
| **Standard (Verstehen + Praxis)** | 90–120 Min. | Block 01 → Block 02 (KI-Grundlagen) → Block 03 (Prompt-Werkstatt) → Block 04 | **Empfohlener Standard** für gemischte Teams mit unterschiedlichem Vorwissen |
| **Halbtag / Teamtag** | 3–4 Std. | Standard + Modul A (World Café) + optional Modul C (Rahmenbedingungen) / eigene Tool-Demo | Abteilungs-, Projekt- oder Teamtage mit gemeinsamem Erfahrungsaustausch |

---

## 3. Kern-Deck: Vollständige Folien-Spezifikation (Folien 1–24)

### Block 01 · Ankommen, Spielregeln & Einordnung (Folien 1–6)

#### Folie 1 · Titelfolie
- **Titel:** Künstliche Intelligenz im Arbeitsalltag
- **Kernaussage:** Gemeinsam verstehen und praktisch ausprobieren, wie KI im Arbeitsalltag verlässlich unterstützt.
- **Folieninhalt:**
  - Haupttitel: `KÜNSTLICHE INTELLIGENZ IM ARBEITSALLTAG`
  - Untertitel: `Verstehen, einordnen und sicher anwenden`
  - Editierbare Platzhalter: `[Team / Bereich] · [Datum] · [Moderation]`
- **Visual / Interaktion:** Ruhiges Titel-Layout im virtual7-Design (16:9 Tageslicht).
- **Moderationshinweis:** Ankommen, kurzen Rahmen setzen: Heute geht es nicht um abstrakte Theorie, sondern um die Frage, wie KI im eigenen Arbeitsalltag nachvollziehbar und verlässlich hilft.

#### Folie 2 · Flexibler Ablauf im Überblick
- **Titel:** Unser Ablauf im Überblick
- **Kernaussage:** Vier klare Bausteine führen von der Einordnung über Grundlagen direkt ins eigene Ausprobieren.
- **Folieninhalt:**
  - `01 · Ankommen & Einordnung` *(ca. 15 Min.)* — Erwartungen, Spielregeln und was sich im Alltag verschiebt
  - `02 · KI-Grundlagen & Begriffe` *(ca. 25 Min.)* — Sprachmodelle, Halluzinationen, Kontext, RAG, Agenten & Skills
  - `03 · Prompt-Werkstatt` *(ca. 45–60 Min.)* — Praxis am eigenen Werkzeug auf 100 % sicheren Testdaten
  - `04 · Abschluss & Mitnahme` *(ca. 10 Min.)* — Erkenntnisse teilen, Spickzettel & eigene Hausregel sichern
  - *(Optionaler Zusatzbaustein bei Halbtagen: `05 · Austausch & Transfer (World Café)`)*
- **Visual / Interaktion:** 4 nummerierte Phasen-Karten ohne starre Uhrzeiten (Zeitangaben optional ausblendbar).
- **Moderationshinweis:** Orientierung geben: Niemand braucht Vorkenntnisse, und der größte Teil der Zeit gehört dem eigenen Ausprobieren.

#### Folie 3 · Check-in (Bauchgefühl-Barometer)
- **Titel:** Ein Wort: Mit welchem Gefühl startet ihr heute ins Thema KI?
- **Kernaussage:** Alle Haltungen von neugierig bis skeptisch haben im Raum Platz.
- **Folieninhalt:**
  - Impuls: `Ein Wort pro Person — ohne Erklärung, ohne Kommentar.` *(oder per Handzeichen)*
  - Beispielwörter: `neugierig · skeptisch · gespannt · überfordert`
- **Visual / Interaktion:** **Interaktion (60–90 Sek.):** Bei größeren Gruppen alternativ als Bauchgefühl-Barometer per Handzeichen auf drei Höhen (*Bauch = skeptisch/Fragezeichen · Brust = neugierig · Kopf = aktiv dabei*).
- **Moderationshinweis:** Kein Wissenstest, keine Rechtfertigungspflicht. Alle Impulse unkommentiert und wertschätzend annehmen.

#### Folie 4 · Gemeinsame Spielregeln
- **Titel:** So arbeiten wir heute zusammen
- **Kernaussage:** Psychologische Sicherheit und Ehrlichkeit über Wissensgrenzen bilden das Fundament.
- **Folieninhalt:**
  - `01 · Alle Niveaus willkommen:` Ob erster Chat oder eigener Agent — ihr braucht kein Vorwissen, und jede Erfahrung bringt die Runde weiter.
  - `02 · Fragen sind erwünscht:` Im KI-Bereich weiß niemand alles. Hakt jederzeit ein, wenn ein Begriff unklar ist.
  - `03 · Wissen statt Raten:` Was wir sicher wissen, sagen wir klar. Was noch offen ist, benennen wir genauso deutlich.
- **Visual / Interaktion:** 3 klare Karten mit Nummern-Akzent.
- **Moderationshinweis:** Die drei ehrlichen Antwortarten für die Moderation: *(1) Das weiß ich sicher, und zwar so … (2) Das ist noch offen und muss intern geklärt werden. (3) Das weiß ich nicht.* Keine Spekulationen und keine unbestätigten Zusagen.

#### Folie 5 · Einordnung & Verantwortung
- **Titel:** Nimmt KI meinen Job weg?
- **Kernaussage:** KI verändert unsere Aufgaben — Fachurteil, Beziehungen und Verantwortung bleiben menschlich.
- **Folieninhalt:**
  - Linke Spalte — **KI übernimmt Vorarbeit:**
    - *Entwürfe:* erste Fassungen von Texten und Mails
    - *Recherche:* Informationen suchen und bündeln
    - *Routine:* wiederkehrende Struktur- und Textarbeit
  - Rechte Spalte — **Wir tragen Verantwortung:**
    - *Fachurteil:* prüfen, einordnen, abnehmen
    - *Beziehungen:* Dialog mit Kundinnen, Kunden und Teams
    - *Entscheidungen:* im Projekt und im Betrieb verantworten
  - Merksatz: `KI liefert Vorschläge. Prüfen, einordnen und entscheiden bleibt unsere Aufgabe.`
- **Visual / Interaktion:** Zweispaltige Gegenüberstellung mit klarem Bottom-Banner.
- **Moderationshinweis:** Bedenken ernst nehmen und konstruktiv rahmen: Routine-Vorarbeit schrumpft, während Urteilskraft und Verlässlichkeit im Kunden- und Teamkontakt an Wert gewinnen.

#### Folie 6 · Alltagsverschiebung (Vom Tippen zum Steuern)
- **Titel:** Vom Tippen zum Steuern — Typische Aufgaben im Alltag
- **Kernaussage:** KI verschiebt Arbeit über alle Rollen hinweg vom leeren Blatt zur Prüfung und Steuerung.
- **Folieninhalt:**
  - **Texte & Kommunikation:** Rohentwurf in Minuten → mehr Raum, um Ton, Botschaft und Struktur zu schärfen.
  - **Meetings & Abstimmung:** Notizen schneller gegliedert → voller Fokus auf Entscheidungen, Menschen und Konflikte.
  - **Zahlen & Auswertungen:** Erste Auswertung schneller erstellt → mehr Zeit für Plausibilität, Einordnung und Prüfung.
  - **Wissen & Dokumente:** Lange Unterlagen schneller erschlossen → mehr Zeit für echte Lösungen und Entscheidungen.
  - Reflexionsfrage: `Welche wiederkehrende Vorarbeit würdet ihr sofort abgeben — und was bleibt bewusst eure Aufgabe?`
- **Visual / Interaktion:** 2×2-Kartenraster plus kurze Zuruf- oder Handzeichen-Frage.
- **Moderationshinweis:** Bewusst rollenübergreifend formuliert (ohne Trennung nach Business/Tech) — jede Person findet eigene Anknüpfungspunkte.

---

### Block 02 · KI-Grundlagen & Begriffe in Alltagssprache (Folien 7–19)

#### Folie 7 · Abschnittstrenner Grundlagen
- **Titel:** KI-Grundlagen & Begriffe
- **Kernaussage:** Eine gemeinsame Sprache ohne Fachchinesisch: Wie arbeitet KI? Wie kommt Wissen rein? Welche Modi gibt es?
- **Folieninhalt:**
  - Überschrift: `KI-GRUNDLAGEN & BEGRIFFE`
  - Leitfragen: `Wie arbeitet KI? Wie kommt Wissen rein? Welche Modi gibt es?`
- **Visual / Interaktion:** Kontrastfolie als klarer Übergang in Block 02.
- **Moderationshinweis:** Durchgängig in Alltagssprache bleiben; Fachbegriffe erst nennen, nachdem das Prinzip verstanden ist.

#### Folie 8 · Zwei Arten von KI: Erkennen und Erzeugen
- **Titel:** Zwei Arten von KI: Erkennen und Erzeugen
- **Kernaussage:** Klassische Mustererkennung und generative Sprachmodelle (LLM) sauber auseinanderhalten.
- **Folieninhalt:**
  - **Erkennen und vorhersagen:** Software erkennt Muster in vorhandenen Daten und ordnet sie ein. Neue Inhalte entstehen dabei nicht.
    - *Alltagsbeispiele:* Spam-Filter im Postfach · Betrugserkennung bei Kartenzahlungen · Belege automatisch Kategorien zuordnen
  - **Erzeugen mit Sprachmodellen:** Generative KI lernt aus großen Textmengen und erzeugt daraus neue Texte, Tabellen, Bilder oder Code.
    - *Alltagsbeispiele:* E-Mail-Entwurf aus fünf Stichpunkten · Meeting-Notizen gliedern und zusammenfassen · Angebotstext in eigenen Worten überarbeiten
  - Fokus-Kasten: `LLM steht für Large Language Model (großes Sprachmodell). Darauf beruhen Werkzeuge wie ChatGPT, Claude, Copilot, Gemini oder unternehmensinterne KI-Plattformen.`
- **Visual / Interaktion:** Zweispaltiger Vergleich + neutraler Fokus-Hinweis.
- **Moderationshinweis:** KI als Oberbegriff kurz abgrenzen und sofort klarstellen, dass es heute um generative Sprachmodelle (LLMs) geht.

#### Folie 9 · Tokens & Wahrscheinlichkeit
- **Titel:** Wie ein Sprachmodell antwortet: Weiterschreiben statt Nachschlagen
- **Kernaussage:** Ein LLM schätzt Schritt für Schritt plausible Wortbausteine — es besitzt kein eingebautes Fakten-Lexikon.
- **Folieninhalt:**
  - Erklärung: `Das Modell zerlegt Text in Wortbausteine (Tokens) und schätzt Schritt für Schritt das wahrscheinlichste nächste Wort.`
  - Merksatz: `Ein Sprachmodell besitzt kein eingebautes Fakten-Lexikon: „Klingt überzeugend“ heißt nicht automatisch „stimmt auch“.`
- **Visual / Interaktion:** **Chor-Impuls (30 Sek.):** Einen unvollständigen Satz einblenden (*„Nach dem Workshop trinke ich erst einmal einen …“*) und die Runde laut ergänzen lassen. Danach ruhige Schritt-für-Schritt-Animation (*Token-Wahrscheinlichkeiten*) als Asset einblenden.
- **Moderationshinweis:** Macht das Grundprinzip von LLMs sofort körperlich erlebbar und erklärt ohne Mathematik, warum Modelle plausibel klingende Fehler erzeugen.

#### Folie 10 · Halluzination verstehen & Gegenmittel
- **Titel:** Warum KI Lücken füllt — und wie eine Quellen-Regel hilft
- **Kernaussage:** Fehlt eine Information, rät das Modell sprachlich stimmig weiter, solange man ihm keine Quelle und keine Lücken-Erlaubnis gibt.
- **Folieninhalt:**
  - **Eingabe (Meeting-Notiz):** *„Die Fachseite hat die Tests geprüft. Zwei Punkte sind noch offen.“* → Frage: `Was ist offen, und wer kümmert sich?`
  - **Ohne Quellen-Regel (rot):** *„Offen sind die Schnittstellentests und die Freigabe der Dokumentation. Beides übernimmt das Entwicklungsteam bis Freitag.“* → Das Modell erfindet plausible Details, statt die Lücke zu benennen.
  - **Mit Quellen-Regel (grün):** *„Die Notiz nennt weder die offenen Punkte noch Zuständige. Das müsste die Fachseite ergänzen.“*
  - **Prompt-Zusatz:** `Antworte nur auf Basis der Notiz. Fehlt etwas, schreib: [Nicht in Quelle].`
  - Sofort-Regel: `Quelle mitgeben und Lücken ausdrücklich erlauben. In der Werkstatt testen wir, wie verlässlich diese Regel hält.`
- **Visual / Interaktion:** Vorher/Nachher-Gegenüberstellung am selben 2-Zeilen-Beispiel.
- **Moderationshinweis:** Verbindet direkt die Theorie von Folie 9 mit der zentralen Schutzmechanik der späteren Prompt-Werkstatt (`[Nicht in Quelle]`).

#### Folie 11 · Training vs. Kontext
- **Titel:** Training vs. Kontext: Was die KI mitbringt — und was ihr auf den Tisch legt
- **Kernaussage:** Das eingefrorene Trainingswissen ersetzt keine aktuellen Unterlagen; alte Chatverläufe verunreinigen den Arbeitstisch.
- **Folieninhalt:**
  - **Training (= Ausbildung):** Das eingefrorene Sprach- und Allgemeinwissen aus der Lernphase — wie eine sehr belesene neue Kollegin am ersten Tag.
    - ✓ Weiß, wie man klare Mails gliedert · ✓ Kennt Fachbegriffe allgemein · ✗ Kennt euren Projektstand von gestern nicht
  - **Kontext (= Arbeitstisch):** Alles, was im aktuellen Chat steht: euer Auftrag (Prompt), angehängte Unterlagen und bisherige Antworten.
    - ✓ Aktuelles Protokoll & echte Zahlen · ✓ Zielgruppe, Ton & Format · `!` Alter Chatverlauf bleibt mit auf dem Tisch
  - Goldene Regel: `+ NEUER CHAT — Neues Thema oder neuer Vorgang = frischen Chat starten, damit keine alten Annahmen mitgeschleppt werden.`
- **Visual / Interaktion:** Zwei Gegenüberstellungen (*Ausbildung* vs. *Arbeitstisch*) + auffällige `+ Neuer Chat`-Regel.
- **Moderationshinweis:** Die Eselsbrücke „belesene neue Kollegin“ und die Regel `+ Neuer Chat` verhindern in der anschließenden Praxisphase 80 % der Bedienfehler.

#### Folie 12 · Prompting in der Praxis (4 Bausteine)
- **Titel:** Was macht einen guten Prompt aus? Vier klare Bausteine
- **Kernaussage:** Prompten ist kein Programmieren, sondern ein klarer Arbeitsauftrag.
- **Folieninhalt:**
  - **Zu vage (Einzeiler):** *„Schreib eine kurze Statusmail zum Termin.“* → Ergebnis: Austauschbare Floskeln, falscher Ton — und am Ende tippt ihr selbst nach.
  - **Klarer Auftrag (4 Bausteine):**
    1. **Ziel:** Kunden-Statusmail nach dem Jour fixe.
    2. **Kontext:** Nur auf Basis dieser angehängten Notiz.
    3. **Format:** Max. 5 Sätze: Erledigt, Offen, nächste Schritte.
    4. **Grenze:** Fehlt eine Info, nicht raten — Lücke offen benennen.
  - Merksatz: `Prompten ist kein Programmieren — sondern ein klarer Auftrag, wie an eine neue Kollegin.`
- **Visual / Interaktion:** Kontrastkarte *Einzeiler* vs. *4-Bausteine-Auftrag*.
- **Moderationshinweis:** Zeigt unmittelbar den Unterschied zwischen vagem Wunsch und steuerbarem Arbeitsauftrag.

#### Folie 13 · RAG verständlich erklärt
- **Titel:** Was ist RAG? Erst nachschlagen, dann antworten
- **Kernaussage:** RAG funktioniert wie eine Open-Book-Prüfung — und ist trotzdem nur so gut wie die zugrunde liegenden Dokumente.
- **Folieninhalt:**
  - Erklärung: `RAG (Retrieval-Augmented Generation) funktioniert wie eine Open-Book-Prüfung: Die KI sucht erst gezielt in euren Unterlagen und formuliert erst danach die Antwort.`
  - Grenze: `RAG ist nur so gut wie eure Unterlagen — veraltete oder widersprüchliche Dokumente führen trotzdem in die Irre.`
- **Visual / Interaktion:** 3-Schritt-Visual (*Frage → Nachschlagen in Unterlagen → Antwort mit Beleg*) als ruhiges Diagramm-/Animations-Asset.
- **Moderationshinweis:** Entzaubert das Akronym RAG für Nicht-Techniker und lenkt den Fokus direkt auf Dokumentenqualität und Struktur (die später in der Werkstatt mit Widersprüchen und dem 3-Wege-RAG-Vergleich erlebbar werden).

#### Folie 14 · Chat, Workflow, Agent sauber trennen
- **Titel:** Chat, Workflow, Agent: Wer entscheidet den nächsten Schritt?
- **Kernaussage:** Der Unterschied liegt in der Steuerungslogik — und oft reicht ein guter Chat völlig aus.
- **Folieninhalt:**
  - **Ihr entscheidet → Chat:** Direktes Gespräch Schritt für Schritt. Ihr fragt, prüft und steuert jeden Zug selbst. *Beispiel:* Notiz einfügen und um 5 Stichpunkte bitten.
  - **Fester Ablauf → Workflow:** Vorab definierte Schrittfolge (wie ein Rezept). KI ist optional — geht auch ohne KI. *Beispiel:* Eingang → bündeln → Entwurf ablegen.
  - **KI wählt Schritte → Agent:** Bekommt ein Ziel und wählt selbst Werkzeuge und Reihenfolge bis zum Ergebnis. *Beispiel:* Ordner prüfen, Lücken finden, Entwurf bauen.
  - **Rahmen (Harness):** `Ein Agent arbeitet nur im vorgegebenen Rahmen (Werkzeuge, Rechte, Regeln). Und: Oft reicht ein guter Chat völlig aus.`
- **Visual / Interaktion:** Drei gleichrangige Karten (keine Reifegrad-Treppe!) mit klarem Zusatzbanner zum Rahmen/Harness.
- **Moderationshinweis:** Wichtiges Entmystifizieren: Ein Workflow braucht nicht zwingend KI, und ein Agent ist kein autonomes Wundermittel, sondern an Werkzeuge, Rechte und Leitplanken gebunden.

#### Folie 15 · Agenten im Büroalltag
- **Titel:** Agenten im Büroalltag: Auftrag geben, Werkzeug prüft
- **Kernaussage:** Im Alltag heißt „Agent“ vor allem: Ziel in normaler Sprache geben, während im Hintergrund ein exaktes Werkzeug rechnet oder prüft.
- **Folieninhalt:**
  - Kernaussage: `Ihr gebt das Ziel in normaler Sprache vor — ein Werkzeug im Hintergrund prüft und rechnet exakt.`
  - Praxisbeispiel (Visual): Statt ein Sprachmodell Zahlen im Kopf addieren zu lassen, nutzt ein Büro-Agent ein Prüf-/Rechenwerkzeug (z. B. Tabellen-/Code-Ausführung), erkennt doppelte Einträge (wie eine doppelt erfasste Rechnungsposition) und liefert eine belastbare Summe.
- **Visual / Interaktion:** Anschauliche Prozess-Grafik als eigenes Asset (*Auftrag in Alltagssprache → Werkzeug prüft/rechnet deterministisch → verlässliches Ergebnis*).
- **Moderationshinweis:** Verankert das Prinzip „Code/Werkzeug statt Kopfrechnen“ auch für Kolleginnen und Kollegen ohne Entwicklungshintergrund.

#### Folie 16 · Was ist ein Skill?
- **Titel:** Was ist ein Skill? Gute Anweisungen wiederverwendbar machen
- **Kernaussage:** Ein Skill macht aus einem einmal gut formulierten Prompt einen wiederverwendbaren Team-Standard.
- **Folieninhalt:**
  - `1 · Regel einmal sauber formulieren:` Zum Beispiel feste Kriterien für eine Rechnungsprüfung, ein Berichtsformat oder eine Checkliste.
  - `2 · Als Skill / Vorlage speichern:` Eine feste Anleitung (z. B. mit Checkliste, Vorlage oder Prüf-Skript) liegt griffbereit im Werkzeug.
  - `3 · Immer wieder verlässlich nutzen:` Im Web-Chat, in Projektordnern, in der IDE oder per Agent — dieselbe Qualität ohne tägliches Neuerklären.
  - Merksatz: `Statt gute Prompts jeden Tag neu zu tippen, macht ein Skill daraus einen verlässlichen Standard.`
- **Visual / Interaktion:** 3-Schritt-Kette + Merksatz-Box.
- **Moderationshinweis:** Schlägt die Brücke vom persönlichen Prompt zum gemeinsamen Qualitätsstandard in Projekten und Ordnern (`AGENTS.md` & `SKILL.md`).

#### Folie 17 · Kurz-Kompass: Wann welcher Modus?
- **Titel:** Wann nutzt ihr welchen Modus?
- **Kernaussage:** Eine schnelle 4er-Entscheidungshilfe für den Arbeitsalltag — völlig unabhängig vom verwendeten Tool.
- **Folieninhalt:**
  - *Einmalige Text- oder Strukturaufgabe* → **Chat:** Mail glätten, Argumente sammeln, kurze Frage klären.
  - *Antworten aus festen Unterlagen & Regeln* → **Projekt / Wissensbasis (RAG):** Dokumente hinterlegen, Rückfragen mit Quelle klären.
  - *Wiederkehrende Rolle mit Werkzeugen* → **Agent:** Unterlagen prüfen, abgleichen, strukturierten Entwurf bauen.
  - *Immer gleicher, fester Prozessablauf* → **Workflow:** Eingang → Verarbeiten → Ergebnis nach Freigabe weiterleiten.
  - Übergang: `Die Begriffe sitzen — jetzt probiert ihr selbst aus, wie verlässliche KI in der Praxis funktioniert.`
- **Visual / Interaktion:** 4 Zeilen „Wenn ihr das vorhabt → nutzt diesen Modus“.
- **Moderationshinweis:** Stammt ursprünglich aus einer spezifischen Tool-Demo, ist hier bewusst herstellerneutral direkt nach den Begriffen platziert.

#### Folie 18 · Spickzettel: Alle sechs Grundbegriffe
- **Titel:** Alle sechs Grundbegriffe auf einen Blick
- **Kernaussage:** Kompakte Zusammenfassung von Block 02 zum Abfotografieren und Nachschlagen.
- **Folieninhalt:**
  - **Sprachmodell (LLM):** Schätzt Wort für Wort plausible Fortsetzungen — kein Fakten-Lexikon.
  - **Halluzination:** Überzeugend klingende Wissenslücke. Gegenmittel: Quelle verlangen und Lücken erlauben.
  - **Kontext & Prompt:** Prompt = euer Auftrag. Kontext = alles, was im aktuellen Chat auf dem Arbeitstisch liegt.
  - **RAG (Wissensbasis):** Open-Book-Prinzip: Erst eigene Unterlagen durchsuchen, dann mit Beleg antworten.
  - **Chat / Workflow / Agent:** Chat = ihr steuert · Workflow = fester Ablauf (KI optional) · Agent = wählt Werkzeuge selbst.
  - **Skill:** Gespeicherte Anleitung oder Vorlage, damit gute Ergebnisse reproduzierbar bleiben.
- **Visual / Interaktion:** 2×3-Kartenraster mit großem Kontrast („Abfotografier-Folie“).
- **Moderationshinweis:** Kurz stehen lassen, damit alle ein Foto machen oder durchatmen können, bevor es weitergeht.

#### Folie 19 · Zwischen-Reflexion & offene Fragen *(optional)*
- **Titel:** Welche Fragen oder Gedanken liegen euch gerade auf dem Herzen?
- **Kernaussage:** Kurze offene Klärungsrunde zwischen Theorie und Praxis.
- **Folieninhalt:**
  - Frage: `Welche Fragen oder Gedanken liegen euch gerade auf dem Herzen?`
  - Zusatz: `Offene Runde im Plenum — vor dem Start in die Praxis.` *(Bei Ganztagesformaten ergänzbar: „Gute Themen nehmen wir gern mit in den Austausch am Nachmittag.“)*
- **Visual / Interaktion:** Minimalistische Reflexionsfolie.
- **Moderationshinweis:** Je nach Zeitformat 3–10 Min. einplanen; keine Pflicht-Runde erzwingen.

---

### Block 03 · Übergang in die Prompt-Werkstatt (Folien 20–22)

#### Folie 20 · Abschnittstrenner Prompt-Werkstatt
- **Titel:** Prompt-Werkstatt
- **Kernaussage:** Selbst ausprobieren — mit dem eigenen Werkzeug, auf 100 % sicheren Testdaten und im eigenen Tempo.
- **Folieninhalt:**
  - Überschrift: `PROMPT-WERKSTATT`
  - Untertitel: `Selbst ausprobieren — eigenes Werkzeug, 100 % sichere Testdaten, eigenes Tempo.`
- **Visual / Interaktion:** Kontrastfolie als Übergang in den Hands-On-Teil.
- **Moderationshinweis:** Ab hier übernimmt im Live-Workshop die [Trainer-Bühne (`#/beamer`)](https://etroxtaran.github.io/CCF-ai-workshop/#/beamer) mit QR-Join, Intro-Übersicht und Timer.

#### Folie 21 · So funktioniert die Prompt-Werkstatt
- **Titel:** So funktioniert die Prompt-Werkstatt
- **Kernaussage:** Niedrigschwellig, sicher und für alle Werkzeuge offen — niemand muss alles schaffen.
- **Folieninhalt:**
  - `1 · Eigenes Werkzeug:` Ihr braucht nichts zu installieren: Nutzt Web-Chat, interne KI-Plattform, Desktop/Ordner, IDE, Code-Agent oder direkt das eingebaute Browser-Labor.
  - `2 · Sichere Übungsdaten:` Alle Übungsdaten sind 100 % öffentlich oder frei erfunden — keine Kundendaten, kein Risiko.
  - `3 · Eigenes Tempo:` Ihr wählt euer eigenes Ziel — vom besseren Prompting bis zur eigenen Wissensbasis. Hilfe gibt es jederzeit im Raum.
  - Spielraum-Banner: `Niemand muss alles schaffen — ein klares Aha-Erlebnis mit eurem Werkzeug ist das volle Ziel.`
- **Visual / Interaktion:** 3 nummerierte Kacheln + ruhiger Spielraum-Merksatz.
- **Moderationshinweis:** Nimmt Leistungsdruck vor dem Start und holt auch Teilnehmende ohne eigenen KI-Account sofort ab.

#### Folie 22 · Jetzt am Laptop starten
- **Titel:** Jetzt am Laptop starten
- **Kernaussage:** Direkter Einstieg per Link oder QR-Code — inklusive Fallback ohne eigenes KI-Konto.
- **Folieninhalt:**
  - Kicker: `NULL INSTALLATION NÖTIG · EIGENES WERKZEUG ODER BROWSER-LABOR`
  - `1 · Link öffnen:` QR-Code scannen oder URL am Laptop öffnen — die kurze Einführung machen wir gemeinsam.
  - `2 · Ziel & Werkzeug wählen:` Sucht euch eines der 5 Ziele aus, das zu eurem Alltag passt.
  - `3 · Ohne eigenes KI-Konto?` Einfach zu zweit schauen oder das eingebaute Übungslabor direkt im Browser nutzen (`4.4`).
  - Zentral pflegbare URL: `https://etroxtaran.github.io/CCF-ai-workshop/`
- **Visual / Interaktion:** Großer QR-Code rechts, 3 klare Schritte links.
- **Moderationshinweis:** URL/QR kurz stehen lassen, dann im Browser auf `#/beamer` (Tab `3: QR Join` → `Intro: Überblick, Bedienung & Obsidian`) wechseln. Im Offline-Notfall lokal über `start-beamer.bat --lan` bzw. `./start-beamer.sh --lan` starten.

---

### Block 04 · Abschluss & Transfer (Folien 23–24)

#### Folie 23 · Check-out
- **Titel:** Was ist euch von heute im Kopf geblieben?
- **Kernaussage:** Persönliche Erkenntnisse sichtbar machen und Spickzettel samt Regel-Vorlage mitnehmen.
- **Folieninhalt:**
  - Impuls: `Was ist euch von heute im Kopf geblieben?`
  - Zusatz: `Wer möchte einen Aha-Moment teilen? — Vergesst nicht, in Kapitel 4.3 euren Spickzettel & eure Regel-Vorlage (.md) zu sichern.`
- **Visual / Interaktion:** Ruhige Reflexionsfolie; kurzes Handzeichen-Echo (*„Wer nimmt mindestens eine konkrete Idee mit?“*), dann 3–4 freiwillige Stimmen.
- **Moderationshinweis:** Freiwillig und kurz halten — echte Stimmen aus dem Raum wirken stärker als jede Zusammenfassung von vorne.

#### Folie 24 · Abschluss & dauerhafter Zugriff
- **Titel:** Danke für eure Fragen und Erfahrungen
- **Kernaussage:** Die Workshop-App, der Obsidian-Reader und alle Übungsdaten bleiben dauerhaft als Nachschlagewerk verfügbar.
- **Folieninhalt:**
  - `DANKE FÜR EURE FRAGEN UND ERFAHRUNGEN`
  - `Workshop-App, Obsidian-Reader (#/vault) und alle Unterlagen bleiben dauerhaft verfügbar — zum Nachschlagen und Weiterüben im Team.`
  - Link/QR: `https://etroxtaran.github.io/CCF-ai-workshop/`
- **Visual / Interaktion:** Offene Dankes- und Transferfolie mit Link/QR.
- **Moderationshinweis:** Hinweis auf den Hub (`#/hub`) mit beiden Übungswelten (`L1 Tierwelt` und `L2 Kernbank 2026`) für weiteres Üben im Team.

---

## 4. Optionale Zusatzmodule im Anhang

### Modul A · Team-Austausch & Transfer als World Café (7 Folien)
*Einblendbar für Halbtages- oder Team-Workshops nach der Praxisphase.*

| ID | Folientitel | Inhalt & Anpassung gegenüber Ursprungsdeck |
|---|---|---|
| **A1** | **Kurze Pause** | Generischer Pausen-Screen mit editierbarem Platzhalter: `Weiter geht es um [HH:MM Uhr].` (ohne starre Uhrzeit und ohne Tool-Namen). |
| **A2** | **Reflexionsimpuls:** *Worüber wollt ihr heute miteinander sprechen?* | Leitfragen für die Themensammlung: `Eure Rolle, sinnvolle Aufgaben für KI, gemeinsame Regeln oder wie wir im Team voneinander lernen.` |
| **A3** | **Themenwahl:** *Aus euren Fragen entstehen die Gesprächsrunden* | `01 Themen nennen` → `02 Ähnliches bündeln (4–5 Tische)` → `03 Tisch wählen`. Platzhalter-Zeile `[Moderation: Name(n) — wer mag, moderiert mit]`. |
| **A4** | **Erste Runde im World Café (`01`)** | 20 Min. am gewählten Tisch: *„Was bedeutet euer Thema konkret für die Arbeit in unserem Team / Projektalltag? Wer hat ein Beispiel?“* + Stichworte am Flipchart. |
| **A5** | **Zweite Runde: Wechseln oder bleiben (`02`)** | 5 Min. Tischwechsel + 20 Min. Runde 2: *„Neu am Tisch? Schaut auf das Flipchart — welche Perspektive ergänzt ihr? Auf welchen Gedanken wollt ihr das Plenum aufmerksam machen?“* |
| **A6** | **Ergebnis World Café und Austausch** | Struktur für kurze Tisch-Rückblicke: **Das Ergebnis** *(wichtigster Gedanke)* · **Die offene Frage** *(unterschiedliche Erfahrungen)* · **Die Vertiefung** *(welches Thema verdient im Team mehr Zeit?)*. |
| **A7** | **Vertiefung im Plenum** | `Welchen Gedanken möchten wir gemeinsam vertiefen? Welche Erfahrungen oder offenen Fragen gibt es dazu im Raum?` |

---

### Modul B · Prompt-Werkstatt Detail- & Offline-Backup (7 Folien, Reserve R1–R7)
*Für Rückfragen aus dem Raum, Power-User/Entwickler oder als komplett browserfreies Beamer-Backup — inhaltlich auf dem aktuellen Stand des Workshop-Repositories (`80 L1 / 72 L2`, `5 Ziele`, `Kapitel 4.1–4.5`, `5 MCP-Tools`).*

| ID | Folientitel | Kerninhalt |
|---|---|---|
| **R1** | **Die Prompt-Werkstatt auf einen Blick** | 4 Phasen skalierbar auf `30 / 45 / 60 / 90 Min.`: `1 Intro & Demo` · `2 Aha-Kern` (Methoden, 3-Wege-RAG, Debug-Rätsel) · `3 Praxis-Pfad` (5 Pfade + Check `4.1–4.5`) · `4 Abschluss` (Spickzettel & `.md`). |
| **R2** | **Drei Stufen und zwei Wissensbasen** | `Stufe 1 Chaos` · `Stufe 2 Regeln & Skills` · `Stufe 3 Vault & MCP`; **L1 Tierwelt & Ökosysteme** (`80` öffentliche Artikel, `~475 KB`, `> 1.350 [[Wikilinks]]`, `0` defekte Links) & **L2 Kernbank 2026** (`72` synthetische Dokumente, `~318 KB`, `~2.000 [[Wikilinks]]`, SLAs/ADRs/Runbooks & Entwurfs-Konflikt). |
| **R3** | **Vier Tests und Widerspruchs-Check** | `Q1` Detail exakt belegen · `Q2` Über Artikel verbinden · `Q3` Fangfrage ohne Beleg (`[Nicht in Quelle]`) · `Q4` Kontext schlägt Training & Widerspruchs-Check (`lint_vault`). **WICHTIG (Moderations-Warnung):** *Enthält Spoiler zu Testwerten und Fangfragen — erst NACH der Übung bzw. nur für Trainer-Debriefing einblenden!* |
| **R4** | **Vier Werkzeuge & Usability-Goldregeln** | Übergabe je Werkzeug (`Web-Chat` Weg A `.md`, `Desktop & Ordner` ZIP/Knowledge Folder, `IDE & Editor` Ordner + `AGENTS.md`, `Code-Agent` CLI + 5-Tool-MCP) plus 5 Goldregeln (`Split-Screen`, `+ Neuer Chat`, `M365-Safe`, `Obsidian #/vault`, `Browser-Labor 4.4`). |
| **R5** | **Fünf Ziele in der Prompt-Werkstatt** | Durchgängige Tracks ohne Ziel-Wechsel: `Besser Prompten` · `App bauen` · `Präsentation bauen` · `KI im Alltag` · `RAG & Wissensbasis`. |
| **R6** | **Durchgängige Abschluss-Kapitel 4.1–4.5** | `4.1 Qualitäts-Check` (inkl. Fake-Datei-Test) · `4.2 Sicherheit & Anonymisierung` (`[BANK_A]`, `× 0,73`) · `4.3 Hausregel (.md)` (4-Säulen-`AGENTS.md`) · `4.4 Fakten & 3-Wege-RAG` (`Stichwort · Vektor · Graph` & `lint_vault`) · `4.5 MCP-Setup`. |
| **R7** | **Standards im Ordner: AGENTS.md, Skills & MCP** | Zusammenspiel von `AGENTS.md` (werkzeugübergreifende Hausregel), `SKILL.md` (wiederverwendbare Prüfroutinen) und den 5 kanonischen Read-Only-MCP-Tools (`search_vault`, `verify_claim`, `read_article`, `list_modules`, `lint_vault`). |

---

### Modul C · Optionale Leer-Vorlage „Rahmenbedingungen bei uns“ (1 Folie)
*Bewusst leerer Platzhalter im Anhang, damit das Master-Deck selbst niemals veraltet.*

- **Titel:** Rahmenbedingungen bei uns im Team / Unternehmen *(Vor dem Termin ausfüllen oder ausblenden)*
- **3 offene Leitfragen auf der Folie:**
  1. `Welche KI-Werkzeuge sind bei uns aktuell freigegeben (und wofür)?`
  2. `Wo liegt unsere aktuelle KI-Richtlinie bzw. Datenschutz-Vorgabe?`
  3. `Wer ist Ansprechperson bei Fragen oder neuen Anwendungsfällen?`
- **Moderationshinweis:** Wenn ein Team aktuelle interne Infos zeigen möchte, trägt die Moderation sie kurz vor dem Termin hier ein — ohne das restliche Master-Deck verändern zu müssen.

---

## 5. Evergreen- & Ausschlussregeln (Was bewusst NICHT ins Master-Deck gehört)

Damit die Unterlagen über Jahre hinweg für alle virtual7-Bereiche direkt einsetzbar bleiben, bleiben folgende Inhalte dauerhaft **außerhalb** des Master-Decks:

1. **Keine tagesaktuellen Standortbestimmungen:** Keine Aussagen zum aktuellen Pilotstatus einzelner Plattformen, zu Entwürfen interner Richtlinien oder zu Stichtagen künftiger Rollen.
2. **Keine bereichsspezifischen Umfragewerte & Momentaufnahmen:** Keine internen Umfrageprozente und keine jahresgebundenen Studienvergleiche als fest verdrahtete Folien.
3. **Keine Einzelprodukt-Live-Demos im Kern-Deck:** Keine Folien zu konkreten Pilot-Workspaces, internen Agenten-Namen oder bestimmten Teams-Workflows. Der herstellerneutrale Entscheidungskompass (*Chat · Projekt/RAG · Agent · Workflow*) deckt die Logik dauerhaft ab.
4. **Keine organisatorischen Einmal-Daten:** Keine festen Uhrzeiten (außer flexibel editierbarer Platzhalter), keine Pausen-/Mittagshinweise, keine Bereichs-/Unit-Kürzel und keine echten Personennamen.

---

## 6. Design-, Medien- & Pflegehinweise für die Umsetzung

- **Typografie & Kontrast:** 16:9 Tageslicht-Kontrast im virtual7-`.potx`-Master, Fließtext möglichst **≥ 22 pt** für 10-Meter-Lesbarkeit (analog zu den Vorgaben in [build_presentation.py](../scripts/build_presentation.py)).
- **Empfohlene Medien-Assets:** Die drei Erklär-Visuals aus Block 02 (*Token-Wahrscheinlichkeiten* in Folie 9, *3-Schritt-RAG / Open-Book-Prüfung* in Folie 13 und *Office-Agent prüft/rechnet exakt* in Folie 15) sollten als eigenständige, herstellerneutrale Grafik-/Animations-Assets im Repository mitgeführt werden.
- **Zentrale URL- & QR-Pflege:** Die Workshop-URL (`https://etroxtaran.github.io/CCF-ai-workshop/`) und der zugehörige QR-Code sollten in einer späteren `.pptx`-Erzeugung über eine zentrale Konstante gepflegt werden, falls das Repository künftig unter einer neutraleren Adresse gehostet wird.
- **Abgrenzung zum 6-Folien-Notfallbackup:** Das kompakte Offline-Notfallbackup [CCF_HandsOn_Prompt_Werkstatt.pptx](CCF_HandsOn_Prompt_Werkstatt.pptx) bleibt weiterhin über `scripts/build_presentation.py` automatisiert gebaut und CI-geprüft. Für die Live-Moderation der Praxisphase gilt unverändert [../PRESENTER_RUNBOOK.md](../PRESENTER_RUNBOOK.md).
