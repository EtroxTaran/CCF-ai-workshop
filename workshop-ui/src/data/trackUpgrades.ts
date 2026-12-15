import type { ToolMode } from "@/types/workshop";

/* ============================================================================
 * TRACK 1: BESSER PROMPTEN (prompting)
 * ============================================================================ */

export interface PromptDoctorSymptom {
  id: string;
  label: string;
  tooltip: string;
  beforeSnippet: string;
  afterSnippet: string;
  fixPrompt: string;
}

export const PROMPT_DOCTOR_SYMPTOMS: PromptDoctorSymptom[] = [
  {
    id: "too-long",
    label: "Zu lang & bla-bla",
    tooltip: "Kürzt aufgeblähte Antworten radikal auf Kernaussage, Tabelle und klare Obergrenze.",
    beforeSnippet:
      "„Im Rahmen einer ganzheitlichen Betrachtung lassen sich zahlreiche relevante Aspekte identifizieren, die unter Berücksichtigung verschiedener Perspektiven…“",
    afterSnippet:
      "„Kernaussage: 3 Punkte entscheiden über den Termin (Budget 70 %, RTO 4 Std., 2 offene Freigaben). Tabelle mit Maßnahme & Owner direkt darunter.“",
    fixPrompt: `Kürze deine vorherige Antwort um mindestens 50 % — ohne Fakten oder Quellenangaben (datei.md) zu verlieren.
- Starte mit 1 Satz Kernaussage (max. 20 Wörter).
- Darunter maximal 5 kurze Stichpunkte oder eine 3-Spalten-Tabelle.
- Streiche jede Einleitung, Wiederholung und Schlussfloskel.

--- HIER DEINEN BISHERIGEN ENTWURF EINFÜGEN ---
[...]`,
  },
  {
    id: "marketing-fluff",
    label: "Klingt nach Werbetext",
    tooltip: "Entfernt typische KI-Floskeln wie ‚nahtlos‘, ‚robust‘, ‚Synergie‘ und ‚zukunftsweisend‘.",
    beforeSnippet:
      "„Unsere innovative, nahtlose Lösung hebt die wertschöpfende Zusammenarbeit auf ein völlig neues Niveau und schafft nachhaltige Synergien.“",
    afterSnippet:
      "„Das neue Verfahren verkürzt die Freigabe von 5 auf 2 Arbeitstage (quelle.md) und spart pro Quartal ca. 14 Stunden Rückfragen.“",
    fixPrompt: `Schreibe den folgenden Text in nüchternem, klarem Geschäftsdeutsch um.
- Streiche alle leeren Werbewörter (z. B. nahtlos, robust, innovativ, Synergie, ganzheitlich, zukunftsweisend, Gamechanger).
- Ersetze jedes Adjektiv durch eine konkrete Zahl, ein Beispiel oder eine belegte Tatsache aus den Quellen (datei.md).
- Fehlt ein Beleg, schreibe [Nicht in Quelle] statt eine Behauptung aufzublähen.

--- HIER DEINEN TEXT EINFÜGEN ---
[...]`,
  },
  {
    id: "too-generic",
    label: "Zu allgemein",
    tooltip: "Zwingt die KI von allgemeinen Ratschlägen zu konkreten Namen, Fristen, Zahlen und Belegen.",
    beforeSnippet:
      "„Es empfiehlt sich, frühzeitig alle Beteiligten einzubinden, Risiken zu überwachen und regelmäßig den Fortschritt zu prüfen.“",
    afterSnippet:
      "„Bis 15.08. stimmt K. Lindner die 4-Std.-RTO mit dem Betrieb ab (sla-betriebsmodell.md); offener Eigentümer für den Testlauf: [Noch klären].“",
    fixPrompt: `Mache den folgenden Entwurf sofort umsetzbar statt allgemein.
- Jede Aussage braucht: (1) konkrete Maßnahme, (2) verantwortliche Rolle/Person oder [Noch klären], (3) Termin oder Zahl mit Quelldatei (datei.md).
- Streiche jeden Satz, der ohne Bezug zu unseren konkreten Dokumenten für jedes beliebige Projekt gelten könnte.

--- HIER DEINEN ENTWURF EINFÜGEN ---
[...]`,
  },
  {
    id: "guesses-numbers",
    label: "Rät fehlende Zahlen",
    tooltip: "Stoppt stilles Schätzen und trennt sauber zwischen belegten Fakten und ehrlichen Lücken.",
    beforeSnippet:
      "„Die Kosten dürften sich auf rund 240.000 EUR belaufen, bei einer erwarteten Einsparung von etwa 18 % im ersten Jahr.“",
    afterSnippet:
      "„Belegt: Reserve 175.000 EUR (budget-kennzahlen-2026.md). Einsparung im ersten Jahr: [Nicht in Quelle].“",
    fixPrompt: `Prüfe jede einzelne Zahl, Frist und Zusage im folgenden Text gegen meine angehängten Quellen.
- Markiere jede belegte Zahl mit ihrer genauen Quelldatei (datei.md).
- Ersetze jede geschätzte, gerundete oder aus dem Trainingswissen ergänzte Zahl strikt durch [Nicht in Quelle].
- Liste am Ende unter „Offene Lücken“ alle Punkte auf, die wir intern noch klären müssen.

--- HIER DEINEN ENTWURF EINFÜGEN ---
[...]`,
  },
  {
    id: "wrong-tone",
    label: "Falscher Tonfall",
    tooltip: "Stimmt Ansprache, Länge und Direktheit genau auf Vorstand, Team oder Kunden ab.",
    beforeSnippet:
      "„Hallo zusammen!! Ich wollte mal kurz super proaktiv durchfunken, dass wir da eventuell ein kleines Problemchen beim Termin haben könnten 🙂“",
    afterSnippet:
      "„Kurzes Update zum Termin: Durch 2 offene SLA-Punkte droht 1 Woche Verzug. Entscheidungsvorschlag bis Donnerstag 12:00 Uhr: Option A.“",
    fixPrompt: `Passe den Tonfall des folgenden Texts exakt an diese Zielgruppe an: [z. B. Geschäftsleitung / Projektteam / externer Kunde].
- Halte alle Fakten, Zahlen und Quellen (datei.md) unverändert.
- Formuliere klar, respektvoll und ohne Floskeln oder Emojis.
- Liefere am Ende 1 konkrete nächste Frage oder Entscheidungs-Option.

--- HIER DEINEN TEXT EINFÜGEN ---
[...]`,
  },
];

export interface RefinementChainStep {
  id: string;
  stepLabel: string;
  pct: string;
  whatHappens: string;
  copyPrompt: string;
}

export const REFINEMENT_CHAIN_STEPS: RefinementChainStep[] = [
  {
    id: "turn-1",
    stepLabel: "Zug 1: Rahmen & Rückfragen",
    pct: "60 %",
    whatHappens:
      "Statt sofort loszuschreiben, klärt die KI Zielgruppe, Umfang und fehlende Fakten mit 3 kurzen Rückfragen.",
    copyPrompt: `Bevor du antwortest: Stelle mir zuerst genau 3 kurze Rückfragen zu Zielgruppe, gewünschtem Format und den wichtigsten Prioritäten. Nutze danach ausschließlich meine angehängten Quellen und markiere alles Fehlende mit [Nicht in Quelle].

--- HIER DEIN THEMA / DEINE AUFGABE EINFÜGEN ---
[...]`,
  },
  {
    id: "turn-2",
    stepLabel: "Zug 2: Schärfen & Streichen",
    pct: "85 %",
    whatHappens:
      "Du streichst 40 % Fülltext, erzwingst Tabellenform und hängst hinter jede Zahl die exakte Quelldatei.",
    copyPrompt: `Schärfe deinen Entwurf jetzt auf Versand-Qualität:
1. Streiche 40 % Textlänge (keine Einleitungs- oder Schlussfloskeln).
2. Ergänze hinter jeder Zahl und Zusage die genaue Quelldatei (datei.md) oder [Nicht in Quelle].
3. Wandle lange Absätze in eine knappe 3-Spalten-Tabelle (Punkt | Konkreter Stand | Quelle / Nächster Schritt) um.

--- HIER DEINEN ENTWURF AUS ZUG 1 EINFÜGEN ---
[...]`,
  },
  {
    id: "turn-3",
    stepLabel: "Zug 3: Gegenprobe",
    pct: "95 %",
    whatHappens:
      "Die KI wechselt die Rolle zum kritischen Prüfer und listet die 3 schwächsten Stellen vor dem Versand auf.",
    copyPrompt: `Wechsle jetzt die Rolle: Du bist ein kritischer, aber konstruktiver Fachprüfer.
Prüfe den folgenden Entwurf streng gegen meine Quellen und liefere genau 3 Punkte:
1. Welche Aussage ist am dünnsten belegt oder widerspricht einer Quelle?
2. Welche kritische Rückfrage wird im Meeting garantiert kommen?
3. Gib für jeden Punkt einen konkreten 1-Satz-Verbesserungsvorschlag.

--- HIER DEINEN ENTWURF AUS ZUG 2 EINFÜGEN ---
[...]`,
  },
];

export interface PerspectiveLens {
  id: string;
  label: string;
  tooltip: string;
  prompt: string;
}

export const PERSPECTIVE_LENSES: PerspectiveLens[] = [
  {
    id: "board",
    label: "Vorstand (30-Sek.-Entscheidung)",
    tooltip: "Prüft, ob Kernaussage, Risiko und Entscheidungsoption in 30 Sekunden sitzen.",
    prompt: `Prüfe den folgenden Entwurf aus Sicht eines Vorstands mit genau 30 Sekunden Lesezeit:
1. Ist die Kernaussage und gewünschte Entscheidung im ersten Absatz klar?
2. Welche Zahlen, Kosten oder Risiken fehlen für ein klares „Ja / Nein“? (Fehlendes als [Nicht in Quelle] markieren.)
3. Streiche alles, was nicht direkt zur Entscheidung beiträgt, und schlage eine 3-Zeilen-Zusammenfassung vor.

--- HIER DEINEN ENTWURF EINFÜGEN ---
[...]`,
  },
  {
    id: "business",
    label: "Fachbereich (Machbarkeit & Lücken)",
    tooltip: "Prüft auf fehlende Verantwortliche, unrealistische Fristen und offene Abhängigkeiten.",
    prompt: `Prüfe den folgenden Entwurf aus Sicht der Fachabteilung, die das Ergebnis am Montag umsetzen muss:
1. Wo fehlen konkrete Verantwortliche, Übergabetermine oder Abhängigkeiten? (Als [Noch klären] markieren.)
2. Welche Annahmen kollidieren mit den angehängten Quellen (datei.md)?
3. Liste die 3 wichtigsten offenen Fragen auf, die vor dem Start geklärt sein müssen.

--- HIER DEINEN ENTWURF EINFÜGEN ---
[...]`,
  },
  {
    id: "auditor",
    label: "Kritischer Prüfer (Risiko & Compliance)",
    tooltip: "Prüft streng auf unbelegte Zahlen, versteckte Widersprüche und Datenschutz-Lücken.",
    prompt: `Prüfe den folgenden Entwurf als kritischer Risiko- und Compliance-Prüfer:
1. Welche Zahlen, Fristen oder Zusagen haben keinen eindeutigen Beleg (datei.md)?
2. Gibt es Widersprüche zwischen älteren Entwürfen/Mails und verbindlichen Dokumenten?
3. Enthält der Text unnötige personenbezogene oder vertrauliche Angaben, die vor Versand anonymisiert werden sollten?

--- HIER DEINEN ENTWURF EINFÜGEN ---
[...]`,
  },
];

/* ============================================================================
 * TRACK 2: APP BAUEN (app-building — 0 % Entwickler-Jargon!)
 * ============================================================================ */

export interface AppVibeStyle {
  id: string;
  label: string;
  tooltip: string;
  dotClass: string;
  promptSnippet: string;
}

export const APP_VIBE_STYLES: AppVibeStyle[] = [
  {
    id: "mgmt-clean",
    label: "Management-Klar",
    tooltip: "Heller, aufgeräumter Executive-Look mit viel Weißraum und klaren Status-Ampeln.",
    dotClass: "bg-emerald-600",
    promptSnippet:
      "Design-Stil „Management-Klar“: heller, sehr aufgeräumter Hintergrund, viel Luft um jede Karte, ruhige dunkle Schrift und klare Ampel-Badges (Grün/Gelb/Rot).",
  },
  {
    id: "workshop-friendly",
    label: "Workshop-Freundlich",
    tooltip: "Warmes Editorial-Design mit sanften Karten, großen Klickflächen und freundlichen Akzenten.",
    dotClass: "bg-lime-500",
    promptSnippet:
      "Design-Stil „Workshop-Freundlich“: warmer heller Hintergrund, abgerundete Karten mit weichem Schatten, große gut lesbare Klickflächen und frische grüne Akzente.",
  },
  {
    id: "beamer-contrast",
    label: "Beamer-Kontrast",
    tooltip: "Extra große Schrift und starke Kontraste — ideal für Live-Demos im Konferenzraum.",
    dotClass: "bg-slate-900",
    promptSnippet:
      "Design-Stil „Beamer-Kontrast“: extra große Zahlen und Überschriften, maximaler Kontrast für Projektoren im Besprechungsraum, klare Rahmen um jede Karte.",
  },
  {
    id: "night-cockpit",
    label: "Nacht-Cockpit",
    tooltip: "Moderner dunkler Kontrollraum-Look mit leuchtenden Kennzahl-Karten und Status-Punkten.",
    dotClass: "bg-indigo-600",
    promptSnippet:
      "Design-Stil „Nacht-Cockpit“: moderner dunkelgrauer Hintergrund mit gut lesbarer heller Schrift und klar leuchtenden Status-Karten.",
  },
];

export interface AppClickStation {
  num: string;
  title: string;
  detail: string;
}

export const APP_CLICK_JOURNEY: AppClickStation[] = [
  {
    num: "1",
    title: "5-Sek.-Überblick",
    detail: "Ganz oben zeigen 3–4 Kennzahl-Karten sofort den aktuellen Stand — ohne Scrollen.",
  },
  {
    num: "2",
    title: "Haupt-Klick / Filter",
    detail: "1 Klick auf Thema, Status oder Suchfeld blendet nur die wirklich wichtigen Einträge ein.",
  },
  {
    num: "3",
    title: "Aha-Ergebnis",
    detail: "Jede Karte zeigt ihre echte Quelldatei (datei.md) und reagiert bei Lücken sauber mit [Nicht in Quelle].",
  },
];

export interface AppEffectBooster {
  id: string;
  title: string;
  desc: string;
  prompt: string;
}

export const APP_EFFECT_BOOSTERS: AppEffectBooster[] = [
  {
    id: "export-print",
    title: "1. Excel-/CSV- & Druck-Export",
    desc: "Ergänzt zwei praktische Buttons für Meetings: Tabelle als CSV laden & saubere Druck-/PDF-Ansicht.",
    prompt:
      "Ergänze in unserer Mini-App zwei praktische Buttons ganz oben rechts: (1) ‚Als Tabelle (CSV) exportieren‘, der die aktuell gefilterten Einträge als saubere CSV-Datei speichert, und (2) ‚Drucken / Als PDF‘, mit einer aufgeräumten Druckansicht ohne überflüssige Bedienleisten.",
  },
  {
    id: "action-only-switch",
    title: "2. Nur-Handlungsbedarf-Schalter",
    desc: "1-Klick-Schalter, der alle grünen Punkte ausblendet und nur Risiken, Konflikte und offene Aufgaben zeigt.",
    prompt:
      "Füge neben den Filtern einen gut sichtbaren Schalter ‚Nur Handlungsbedarf‘ ein. Wenn er aktiv ist, zeigt die Mini-App ausschließlich kritische Einträge, offene Entscheidungen oder Widersprüche an und zeigt oben die genaue Trefferzahl (z. B. ‚3 von 12 Einträgen‘).",
  },
  {
    id: "celebration-progress",
    title: "3. Erfolgs-Konfetti & Fortschrittsbalken",
    desc: "Macht Abhaken und Quiz-Antworten spürbar belohnend — mit Fortschrittsbalken und dezentem Konfetti.",
    prompt:
      "Ergänze einen sichtbaren Fortschrittsbalken (z. B. ‚X von Y Punkten geprüft‘), sanfte Balken-Übergänge und ein kurzes, freundliches Erfolgs-Konfetti (komplett lokal ohne fremde Internet-Dienste), sobald alle Pflichtpunkte abgehakt oder das Quiz gelöst wurde.",
  },
  {
    id: "unknown-fallback",
    title: "4. Unbekannte Frage & [Nicht in Quelle]",
    desc: "Härtet Suche und Filter gegen Tippfehler, leere Eingaben und Fangfragen ab.",
    prompt:
      "Härtetest für die Bedienung: Wenn jemand nach einem Tippfehler, einer leeren Eingabe oder einem unbekannten Begriff sucht, bleibt die Oberfläche ruhig, zeigt klar ‚[Nicht in Quelle] — zu diesem Begriff liegt kein belegter Eintrag vor‘ und bietet einen 1-Klick-Button ‚Alle Einträge wieder anzeigen‘.",
  },
];

export interface AppMondayShareTab {
  id: string;
  label: string;
  headline: string;
  steps: string[];
  tip: string;
}

export const APP_MONDAY_SHARE_TABS: AppMondayShareTab[] = [
  {
    id: "teams-sharepoint",
    label: "Teams / SharePoint (Doppelklick-Datei)",
    headline: "In 20 Sekunden mit Kolleg:innen teilen — ohne IT-Ticket und ohne Installation",
    steps: [
      "Lade deine fertige Einzeldatei (.html) aus dem Chat herunter und gib ihr einen klaren Namen (z. B. projekt-cockpit-stand-heute.html).",
      "Lege die Datei in eurem Teams-Kanal oder SharePoint-Ordner ab — Kolleg:innen laden sie herunter und öffnen sie per Doppelklick im Browser.",
      "Alle Daten bleiben lokal im Browser; niemand braucht ein zusätzliches Programm oder eine Freischaltung.",
    ],
    tip: "Falls dein Browser beim Doppelklick fragt, wähle einfach Edge oder Chrome — fertig.",
  },
  {
    id: "live-demo-pdf",
    label: "Live-Demo & PDF-Druck",
    headline: "Perfekt für Regeltermine, Lenkungsausschuss & schnelle Mitnahme",
    steps: [
      "Teile im Meeting dein Browser-Fenster (F11 für Vollbild) und klicke live durch Filter, Ampeln und Quellen-Badges.",
      "Nutze im Browser Strg+P → ‚Als PDF speichern‘, um einen sauberen Stand für das Protokoll oder den Mail-Versand zu erzeugen.",
      "Für schnelle Anpassungen im Meeting: Änderungswunsch in 1 Satz in deinen Chat schreiben und die aktualisierte Datei speichern.",
    ],
    tip: "Mit dem ‚Nur Handlungsbedarf‘-Schalter springst du im Meeting in 1 Sekunde auf die offenen Entscheidungen.",
  },
  {
    id: "security-10s",
    label: "10-Sek.-Sicherheits-Check",
    headline: "3 schnelle Fragen vor dem Teilen im Team",
    steps: [
      "Keine echten Kundennamen, Kontonummern oder Passwörter in der Datei? (Vorher in 4.2 anonymisieren!)",
      "Funktioniert die Datei auch komplett offline (ohne fremde Links oder externe Skripte)?",
      "Trägt jede wichtige Kennzahl ihre echte Quelldatei (datei.md) und erscheinen Lücken als [Nicht in Quelle]?",
    ],
    tip: "Wenn alle 3 Fragen mit ‚Ja‘ beantwortet sind, ist deine Mini-App sofort teamtauglich.",
  },
];

/* ============================================================================
 * TRACK 3: PRÄSENTATION BAUEN (presentations)
 * ============================================================================ */

export interface StorytellingArc {
  id: string;
  label: string;
  tooltip: string;
  beatSummary: string;
  promptSnippet: string;
}

export const STORYTELLING_ARCS: StorytellingArc[] = [
  {
    id: "scqa",
    label: "SCQA Entscheidung",
    tooltip: "Situation → Komplikation → Frage → Antwort: der Klassiker für Lenkungsausschuss & Management.",
    beatSummary: "Ausgangslage → Was drängt? → Entscheidungsfrage → Klare Empfehlung & nächste Schritte.",
    promptSnippet:
      "Nutze den Erzählbogen „SCQA Entscheidung“: Führe von Situation über Komplikation und Leitfrage direkt zur klaren Management-Empfehlung inkl. Beschluss-Optionen.",
  },
  {
    id: "problem-solution",
    label: "Problem → Lösung (Kunden-Pitch)",
    tooltip: "Startet beim konkreten Schmerzpunkt des Kunden und zeigt messbaren Nutzen + Belege.",
    beatSummary: "Kundenschmerz → Kosten des Nichtstuns → Unser Ansatz → Messbarer Nutzen & Fahrplan.",
    promptSnippet:
      "Nutze den Erzählbogen „Problem → Lösung (Kunden-Pitch)“: Beginne beim konkreten Engpass des Kunden, zeige die Wirkung unserer Lösung mit belegten Zahlen (datei.md) und schließe mit einem klaren Startplan.",
  },
  {
    id: "before-after",
    label: "Vorher → Nachher (Transformation)",
    tooltip: "Ideal für Projekt-Updates, Change-Vorhaben und Vergleich zwischen altem und neuem Zustand.",
    beatSummary: "Heute (Engpass) → Zielbild (Morgen) → Konkrete Hebel → Risiken & Meilensteine.",
    promptSnippet:
      "Nutze den Erzählbogen „Vorher → Nachher (Transformation)“: Stelle heutigen Ist-Zustand und Zielbild im direkten Vergleich gegenüber und belege jeden Übergangsschritt mit (datei.md).",
  },
  {
    id: "bluf",
    label: "Botschaft zuerst (Executive)",
    tooltip: "Ergebnis und Empfehlung stehen auf Folie 2 ganz vorne — Belege und Details folgen danach.",
    beatSummary: "Ergebnis & Empfehlung zuerst → 3 tragende Belege → Zeitplan → Offene Beschlüsse.",
    promptSnippet:
      "Nutze den Erzählbogen „Botschaft zuerst (Executive)“: Starte sofort auf Folie 2 mit der finalen Empfehlung und stütze sie auf den Folgefolien mit maximal 3 harten Fakten-Blöcken.",
  },
];

export interface SlideVisualAdvice {
  slideNum: string;
  recommendedVisual: string;
  avoidBulletTrap: string;
  visualPromptHint: string;
}

export const SLIDE_VISUAL_ADVICE: Record<string, SlideVisualAdvice> = {
  "01": {
    slideNum: "01",
    recommendedVisual: "Ruhige Titelfläche mit 1 prägnanter Unterzeile (Gremium, Datum, Zweck).",
    avoidBulletTrap: "Keine Stichpunkte und kein Inhaltsverzeichnis auf dem Deckblatt.",
    visualPromptHint: "Klare Titelfolie ohne Aufzählung, Fokus auf Entscheidungsanlass.",
  },
  "02": {
    slideNum: "02",
    recommendedVisual: "1 Kernaussage-Balken oben + genau 3 kompakte Säulen-Karten darunter.",
    avoidBulletTrap: "Kein 8-Zeilen-Fließtext — max. 10 Wörter pro Säule.",
    visualPromptHint: "Executive-Summary als 3-Säulen-Überblick statt Textabsatz.",
  },
  "03": {
    slideNum: "03",
    recommendedVisual: "3–4 große KPI-Kacheln mit fetter Kennzahl, 3-Wort-Kontext und kleiner Quellenzeile.",
    avoidBulletTrap: "Keine volle Excel-Tabelle kopieren — nur die 3–4 Entscheidungszahlen zeigen.",
    visualPromptHint: "3–4 große KPI-Kacheln mit (datei.md)-Fußnote je Kennzahl.",
  },
  "04": {
    slideNum: "04",
    recommendedVisual: "Symmetrischer 2-Spalten-Vergleich (Links: Alt / Entwurf vs. Rechts: Verbindlich / Ziel).",
    avoidBulletTrap: "Max. 3–4 Vergleichszeilen; Unterschiede farblich klar hervorheben.",
    visualPromptHint: "2-Spalten-Gegenüberstellung mit klaren Delta-Markierungen.",
  },
  "05": {
    slideNum: "05",
    recommendedVisual: "Horizontaler Meilenstein-Zeitstrahl mit 4–5 Stationen, Datum & Verantwortlichem.",
    avoidBulletTrap: "Keine kleinteilige Wochen-Liste — nur echte Entscheidungs- und Abnahme-Termine.",
    visualPromptHint: "Horizontaler 4-bis-5-Stationen-Zeitstrahl mit klarem Zieltermin.",
  },
  "06": {
    slideNum: "06",
    recommendedVisual: "Kompakte Entscheidungs- & Risiko-Matrix (Beschluss | Eigentümer | Lücke [Nicht in Quelle]).",
    avoidBulletTrap: "Keine vage ‚Vielen Dank für Ihre Aufmerksamkeit‘-Folie — immer mit Beschlüssen schließen!",
    visualPromptHint: "Abschlussfolie als Entscheidungs-Tabelle inkl. [Nicht in Quelle]-Spalte.",
  },
};

export interface DeckDeliveryCard {
  id: string;
  title: string;
  desc: string;
  prompt: string;
}

export const DECK_DELIVERY_CARDS: DeckDeliveryCard[] = [
  {
    id: "pitch-transitions",
    title: "1-Minuten-Kurz-Pitch & Folien-Übergänge",
    desc: "Erzeugt einen flüssigen 60-Sekunden-Einstieg plus je 1 natürlichen Überleitungssatz zwischen allen 6 Folien.",
    prompt: `Erstelle auf Basis meiner folgenden Folien-Gliederung:
1. Einen flüssigen 1-Minuten-Kurz-Pitch (ca. 130 Wörter) zum freien Sprechen — ohne Fach-Floskeln.
2. Für jede Folie (01 bis 06) genau 1 knappe Sprechernotiz (max. 2 Sätze) + 1 natürlichen Überleitungssatz zur nächsten Folie.
3. Nutze ausschließlich die belegten Zahlen (datei.md) und markiere Fehlendes als [Nicht in Quelle].

--- HIER DEINE FOLIEN-GLIEDERUNG EINFÜGEN ---
[...]`,
  },
  {
    id: "pre-read-mail",
    title: "3-Zeilen-Vorab-Mail fürs Meeting",
    desc: "Schreibt die perfekte Einladungs-/Vorab-Mail mit Ziel, gewünschtem Beschluss und 2-Minuten-Leseanleitung.",
    prompt: `Schreibe auf Basis meiner folgenden Folien-Gliederung eine knappe Vorab-Mail (max. 80 Wörter) für die Meeting-Teilnehmenden:
- Betreffzeile mit klarem Anlass & Termin.
- 3 kurze Zeilen: (1) Worum es geht, (2) Welche konkrete Entscheidung wir im Termin treffen, (3) Welche Folie man vorab kurz ansehen sollte.
- Sachlicher, respektvoller Ton ohne Werbefloskeln; keine erfundenen Zahlen.

--- HIER DEINE FOLIEN-GLIEDERUNG EINFÜGEN ---
[...]`,
  },
];

export interface AudienceObjectionRole {
  id: string;
  label: string;
  tooltip: string;
  focus: string;
  prompt: string;
}

export const AUDIENCE_OBJECTION_ROLES: AudienceObjectionRole[] = [
  {
    id: "cfo",
    label: "CFO / Einkauf",
    tooltip: "Stellt die 3 härtesten Fragen zu Budget, Reserve, Folgekosten und Nutzen-Nachweis.",
    focus: "Budget-Disziplin, Reserve-Deckung, Folgekosten & Wirtschaftlichkeit",
    prompt: `Versetze dich in einen kritischen CFO / Einkaufsleiter in diesem Meeting.
Analysiere meine folgende Folien-Gliederung und liefere:
1. Die 3 härtesten kritischen Rückfragen zu Budget, Reserve, Kostenrisiken und Wirtschaftlichkeit.
2. Zu jeder Frage eine ruhige, souveräne 2-Satz-Antwort für eine Backup-Folie — streng belegt mit (datei.md) aus den angehängten Quellen.
3. Wo eine Zahl in den Quellen fehlt, schreibe ausdrücklich [Nicht in Quelle] + welche Zahl ich vor dem Termin noch einholen sollte.

--- HIER DEINE FOLIEN-GLIEDERUNG EINFÜGEN ---
[...]`,
  },
  {
    id: "customer",
    label: "Kritischer Kunde",
    tooltip: "Hinterfragt Liefertermine, Ausfallrisiken, Verbindlichkeit und verdeckte Abhängigkeiten.",
    focus: "Liefertermine, Ausfallrisiko, Zusagen & spürbarer Nutzen",
    prompt: `Versetze dich in einen anspruchsvollen, skeptischen Kunden im Entscheidungstermin.
Analysiere meine folgende Folien-Gliederung und liefere:
1. Die 3 kritischsten Einwände zu Zeitplan, Ausfallrisiko, Nutzen und Verbindlichkeit.
2. Zu jedem Einwand eine klare, vertrauensbildende Backup-Folien-Antwort (max. 2 Sätze) mit exaktem Quellenbeleg (datei.md).
3. Markiere alles, was durch die Unterlagen nicht belegt ist, ehrlich als [Nicht in Quelle].

--- HIER DEINE FOLIEN-GLIEDERUNG EINFÜGEN ---
[...]`,
  },
  {
    id: "it-ops",
    label: "IT- & Betriebsleitung",
    tooltip: "Prüft auf Machbarkeit, Wartungsfenster, RTO/SLA-Konflikte, Rollback und Betriebslast.",
    focus: "RTO/SLA-Konflikte, Wartungsfenster, Rollback-Grenzen & Betriebslast",
    prompt: `Versetze dich in die IT- und Betriebsleitung, die das Vorhaben nach dem Start stabil betreiben muss.
Analysiere meine folgende Folien-Gliederung und liefere:
1. Die 3 kritischsten technischen/betrieblichen Rückfragen (z. B. RTO/SLA-Abweichungen, Wartungsfenster, Rollback, Übergabe).
2. Zu jeder Frage eine belastbare Backup-Folien-Antwort mit exaktem Quellenbeleg (datei.md).
3. Markiere fehlende Betriebsangaben strikt als [Nicht in Quelle] und nenne den nötigen Klärungspartner.

--- HIER DEINE FOLIEN-GLIEDERUNG EINFÜGEN ---
[...]`,
  },
];

/* ============================================================================
 * TRACK 4: KI IM ALLTAG (everyday-ai)
 * ============================================================================ */

export const EXCEL_FORMULA_DEMO = {
  heading: "Excel- & Zahlen-Schutzregel: Nie im Kopf rechnen lassen",
  wrongExample:
    "„Rest-Reserve liegt nach Abzug von AP-06 bei ca. 185.000 EUR (ca. 72 % Ist).“ → Typischer Kopfrechen-Fehler im Text-Chat!",
  rightSteps: [
    "Schritt 1 · Rechenweg offenlegen: 200.000 EUR Reserve − 25.000 EUR Mehraufwand AP-06 = 175.000 EUR Rest-Reserve (budget-kennzahlen-2026.md).",
    "Schritt 2 · Echte deutsche Excel-Formel: =SUMME(B2:B7) für Ist-Kosten und =WENN(C2-D2<0;\"Überschreitung\";\"Im Rahmen\") für die Ampel.",
  ],
  protectionPrompt: `Rechne die folgenden Zahlen NIEMALS nur im Kopf zusammen.
1. Zeige jeden Rechenschritt explizit als Formel mit Einheiten und Quelldatei (datei.md).
2. Gib mir darunter die passende fertige deutsche Excel-Formel (mit Semikolon, z. B. =SUMME(...), =WENN(...), =XVERWEIS(...)) zum direkten Einfügen.
3. Fehlt eine Ausgangszahl, schreibe [Nicht in Quelle] statt zu schätzen.

--- HIER DEINE ZAHLEN ODER TABELLE EINFÜGEN ---
[...]`,
};

export const CHAOS_MAIL_DEMO = {
  heading: "E-Mail- & Meeting-Chaos-Entwirrer",
  rawChain: [
    "Mo 09:12 (K. Lindner): „Können wir das Wartungsfenster auf Montag 01:00 schieben? Laut April-Mail ging das.“",
    "Mo 11:40 (T. Yilmaz): „Stopp! Im verbindlichen Juli-SLA steht Sonntag 02:00–05:00 Uhr. Bitte nicht mischen!“",
    "Mo 14:05 (S. Kramer): „Batch-Anlauf muss vor dem Zahlungslauf sitzen — wer klärt das mit dem Dienstleister?“",
    "Mo 16:22 (M. Berger): „Bitte bis Donnerstag 12:00 Uhr eine klare Linie für den Lenkungsausschuss.“",
  ],
  cleanOutput: {
    decisions: [
      "Verbindlich gilt das Juli-SLA (Sonntag 02:00–05:00 Uhr), nicht die April-Mail.",
      "Abgestimmte Linie muss bis Donnerstag 12:00 Uhr für M. Berger vorliegen.",
    ],
    openClarity: "Zuständigkeit für Rücksprache mit dem Dienstleister zum Batch-Anlauf: [Noch klären].",
    diplomaticReply:
      "Hallo zusammen, danke für die schnellen Hinweise! Verbindlich arbeiten wir nach dem Juli-SLA (Sonntag 02:00–05:00 Uhr). Ein Punkt ist noch offen: Wer übernimmt bis Mittwoch die kurze Rückbestätigung zum Batch-Anlauf mit dem Dienstleister, damit wir Donnerstag 12:00 Uhr sauber berichten können? Viele Grüße",
  },
  copyPrompt: `Entwirre die folgende E-Mail-Kette oder Meeting-Notiz in genau 3 kompakte Blöcke:
1. Getroffene Entscheidungen & verbindlicher Stand (neuere verbindliche Dokumente schlagen ältere Entwürfe).
2. Offene Aufgaben als Tabelle (Aufgabe | Verantwortlich | Frist) — fehlende Namen oder Fristen zwingend als [Noch klären] markieren!
3. Eine diplomatische, versandfertige 4-Zeilen-Antwortmail, die alle abholt und genau 1 klare Klärungsfrage stellt.

--- HIER DEINE MAIL-KETTE EINFÜGEN ---
[...]`,
};

export interface ToneRecipientMode {
  id: string;
  label: string;
  tooltip: string;
  previewText: string;
  prompt: string;
}

export const TONE_RECIPIENT_MODES: ToneRecipientMode[] = [
  {
    id: "board-3lines",
    label: "Vorstand (3 Zeilen)",
    tooltip: "Ultraknapp: Stand, Auswirkung und Entscheidungsvorschlag in genau 3 Sätzen.",
    previewText:
      "Stand: Projekt liegt bei 70 % Ist-Budget, 175.000 EUR Reserve sichern AP-06 ab (budget-kennzahlen-2026.md). Risiko: Eine alte April-Mail nennt andere SLA-Zeiten als der verbindliche Juli-Stand. Vorschlag: Bestätigung des Juli-SLAs im Termin am Donnerstag.",
    prompt: `Formuliere den folgenden Sachverhalt für den Vorstand in genau 3 knackigen Zeilen:
- Zeile 1 (Stand): Das wichtigste Ergebnis inkl. belegter Kennzahl (datei.md).
- Zeile 2 (Risiko / Konflikt): Nur das, was wirklich Aufmerksamkeit braucht.
- Zeile 3 (Empfehlung): 1 klare Entscheidungs-Option.
Fehlende Fakten als [Nicht in Quelle] markieren — keine Werbefloskeln.

--- HIER DEINEN SACHVERHALT EINFÜGEN ---
[...]`,
  },
  {
    id: "team-tasks",
    label: "Projektteam (klare Aufgaben)",
    tooltip: "Direkt, kollegial und handlungsorientiert mit klaren Zuständigkeiten und Fristen.",
    previewText:
      "Kurzes Update fürs Team: Für das Zahlungs-Gateway gilt verbindlich die 4-Std.-RTO aus dem Juli-SLA (sla-betriebsmodell.md). Nächste Schritte: 1) K. Lindner spiegelt den verbindlichen Stand an den Partner, 2) Batch-Start 23:00 Uhr im Testlauf prüfen — Zuständigkeit: [Noch klären], Ziel: Donnerstag 12:00 Uhr.",
    prompt: `Formuliere den folgenden Sachverhalt als klare, kollegiale Nachricht fürs Projektteam:
- 1 Satz gemeinsamer Stand mit Quellenbeleg (datei.md).
- Nummerierte Aufgabenliste mit Verantwortlichem und Termin — alles Unbekannte strikt als [Noch klären] markieren.
- Keine Floskeln, max. 100 Wörter.

--- HIER DEINEN SACHVERHALT EINFÜGEN ---
[...]`,
  },
  {
    id: "external-diplomatic",
    label: "Externer Kunde (diplomatisch)",
    tooltip: "Wertschätzend, verbindlich und rechtssicher — ohne interne Konflikte nach außen zu tragen.",
    previewText:
      "Vielen Dank für den konstruktiven Austausch. Zur gemeinsamen Planung bestätigen wir gern die abgestimmten Betriebszeiten (Wartungsfenster Sonntag 02:00–05:00 Uhr, Wiederanlaufzeit 4 Stunden). Für die finale Terminierung des Batch-Anlaufs melden wir uns bis Donnerstag mit einem konkreten Vorschlag.",
    prompt: `Formuliere den folgenden Sachverhalt als wertschätzende, verbindliche Nachricht an einen externen Kunden oder Partner:
- Klar und lösungsorientiert, ohne interne Schuldzuweisungen oder unbestätigte Zusagen.
- Nur belegte Fakten übernehmen; fehlende Angaben nicht erfinden, sondern als [Noch klären] für meine Prüfung markieren.
- Max. 90 Wörter, mit einem konkreten nächsten Schritt.

--- HIER DEINEN SACHVERHALT EINFÜGEN ---
[...]`,
  },
];

export interface TimeSaverPreset {
  id: string;
  label: string;
  tooltip: string;
  exampleTask: string;
}

export const TIME_SAVER_PRESETS: TimeSaverPreset[] = [
  {
    id: "weekly-report",
    label: "Wochenbericht",
    tooltip: "Baut dir eine feste 5-Minuten-Vorlage für dein wöchentliches Status-Update.",
    exampleTask: "Wöchentlichen Projekt-Statusbericht aus Stichpunkten & Risiken für das Management erstellen",
  },
  {
    id: "meeting-minutes",
    label: "Meeting-Protokoll",
    tooltip: "Verwandelt rohe Notizen in Entscheidungen, Aufgaben-Tabelle und [Noch klären]-Liste.",
    exampleTask: "Rohe Meeting-Notizen in Entscheidungen, RACI-Aufgaben und offene Klärungspunkte strukturieren",
  },
  {
    id: "offer-check",
    label: "Angebots-Check",
    tooltip: "Prüft Angebote oder Ausschreibungen systematisch auf Lücken, Risiken und fehlende Nachweise.",
    exampleTask: "Eingehende Kunden-Anfragen oder Lieferanten-Angebote gegen unsere Checkliste auf Risiken und Lücken prüfen",
  },
  {
    id: "customer-reply",
    label: "Kunden-Rückfrage",
    tooltip: "Erstellt eine sichere Standard-Vorlage für schnelle, fachlich saubere Kundenantworten.",
    exampleTask: "Wiederkehrende Kunden-Rückfragen sachlich, quellentreu und ohne leere Zusagen beantworten",
  },
];

export function buildTimeSaverPrompt(taskText: string): string {
  const cleanTask =
    taskText.trim() ||
    "Wiederkehrende wöchentliche Aufgabe (z. B. Statusbericht oder Meeting-Protokoll)";
  return `Hilf mir, eine wiederverwendbare Praxis-Vorlage für diese wiederkehrende Aufgabe zu bauen:
Aufgabe: ${cleanTask}

Erstelle für mich:
1. Eine kompakte Arbeitsanweisung (max. 12 Zeilen), die ich künftig als feste Vorlage speichern kann.
2. Feste Qualitäts-Leitplanken: Quellenangabe (datei.md), fehlende Infos als [Noch klären] / [Nicht in Quelle], keine Werbefloskeln und max. 150 Wörter Ergebnisumfang.
3. Einen klaren Einfüge-Block am Ende, in den ich jede Woche nur noch meine kurzen Stichpunkte kopiere.

--- HIER DEINE STICHPUNKTE FÜR DIESE WOCHE EINFÜGEN ---
[...]`;
}

/* ============================================================================
 * TRACK 5: RAG & WISSENSBASIS (rag)
 * ============================================================================ */

export interface RagMaturityLevel {
  id: string;
  levelNum: string;
  label: string;
  tooltip: string;
  whenUseful: string;
  matchingTools: string;
  biggestTrap: string;
  recommendedForModes: ToolMode[];
}

export const RAG_MATURITY_LEVELS: RagMaturityLevel[] = [
  {
    id: "level-1-upload",
    levelNum: "Stufe 1",
    label: "1 · Datei-Upload im Chat",
    tooltip: "Schnellster Start für 1–5 Dokumente im normalen Web-Chat.",
    whenUseful: "Einmalige Fragen zu 1–5 PDFs, Protokollen oder einer kompakten .md-Sammeldatei.",
    matchingTools: "ChatGPT, Claude.ai, Google Gemini, M365 Copilot (per + / 📎 anhängen)",
    biggestTrap: "Bei jedem neuen Chat musst du Dateien und Regeln neu anhängen — bei > 15 Dateien droht Vergessen im langen Chat.",
    recommendedForModes: ["web"],
  },
  {
    id: "level-2-projects",
    levelNum: "Stufe 2",
    label: "2 · Projects / Gems / SharePoint",
    tooltip: "Fester Wissensordner + dauerhafte Hausregeln für laufende Projekte (5–25 Dateien).",
    whenUseful: "Wiederkehrende Projektarbeit, bei der Regeln und 5–25 Kerndokumente dauerhaft verfügbar bleiben sollen.",
    matchingTools: "ChatGPT Projects, Claude Projects / Cowork, Gemini Gems, M365 Copilot + SharePoint-Ordner",
    biggestTrap: "Veraltete Entwürfe bleiben im Ordner liegen und widersprechen still den neuen Dokumenten.",
    recommendedForModes: ["desktop"],
  },
  {
    id: "level-3-wiki",
    levelNum: "Stufe 3",
    label: "3 · Obsidian-Wiki + _index.md",
    tooltip: "Vernetzte Wissensbasis mit Inhaltsverzeichnis und [[Wikilinks]] für 25–500 Dokumente.",
    whenUseful: "Wachsende Team- oder Projektwissensbasis (wie Kernbank 2026 mit 72 Dokumenten), bei der Querverweise entscheidend sind.",
    matchingTools: "Obsidian + Cursor, Windsurf, Google Antigravity, VS Code + Copilot, Claude Desktop",
    biggestTrap: "Ohne gepflegtes _index.md und regelmäßige Konsistenzprüfung veralten Links und einzelne Dokumente verwaisen.",
    recommendedForModes: ["ide"],
  },
  {
    id: "level-4-mcp",
    levelNum: "Stufe 4",
    label: "4 · Live-MCP / Firmen-RAG",
    tooltip: "Automatische Werkzeug-Suche, Faktenprüfung und Live-Zugriff für große Wissensbestände.",
    whenUseful: "Abteilungs- oder Unternehmenswissen mit Hunderten Dokumenten, Rechtekonzept und automatischer Prüfung.",
    matchingTools: "Lokaler/Remote MCP-Server (search_vault, verify_claim, lint_vault) mit Claude Code, Codex CLI, Gemini CLI, Cursor, Antigravity",
    biggestTrap: "Technik ersetzt keine Datenhygiene: Schlecht gepflegte Quelldokumente liefern auch per MCP widersprüchliche Antworten.",
    recommendedForModes: ["agent"],
  },
];

export interface ContradictionDetectiveClue {
  id: string;
  title: string;
  hint: string;
  docASlug: string;
  docALabel: string;
  docBSlug: string;
  docBLabel: string;
  resolution: string;
}

export const CONTRADICTION_DETECTIVE_CLUES_L2: ContradictionDetectiveClue[] = [
  {
    id: "l2-rto",
    title: "Fall 1 · Wiederanlaufzeit (RTO): 6 Std. vs. 4 Std.",
    hint: "Vergleiche den frühen April-Vorentwurf mit dem verbindlichen Juli-Betriebsmodell.",
    docASlug: "lieferanten-mail-notiz",
    docALabel: "lieferanten-mail-notiz.md (April)",
    docBSlug: "sla-betriebsmodell",
    docBLabel: "sla-betriebsmodell.md (Juli)",
    resolution: "Verbindlich gelten 4 Stunden RTO (Stand 01.07.2026) — die 6 Stunden stammen aus dem unverbindlichen Vorentwurf.",
  },
  {
    id: "l2-maint",
    title: "Fall 2 · Wartungsfenster: Montag vs. Sonntag",
    hint: "Eine E-Mail schlägt Montag 01:00–04:00 Uhr vor — was steht im gültigen SLA?",
    docASlug: "lieferanten-mail-notiz",
    docALabel: "lieferanten-mail-notiz.md",
    docBSlug: "sla-betriebsmodell",
    docBLabel: "sla-betriebsmodell.md",
    resolution: "Verbindlich ist Sonntag 02:00–05:00 Uhr im SLA-Betriebsmodell; Montag 01:00–04:00 Uhr war nur ein Erstvorschlag.",
  },
  {
    id: "l2-batch",
    title: "Fall 3 · Batch-Anlauf: 22:30 Uhr vs. 23:00 Uhr",
    hint: "Prüfe den nächtlichen Zahlungslauf gegen die frühe Lieferanten-Notiz.",
    docASlug: "lieferanten-mail-notiz",
    docALabel: "lieferanten-mail-notiz.md",
    docBSlug: "runbook-zahlungslauf",
    docBLabel: "runbook-zahlungslauf.md",
    resolution: "Im verbindlichen Runbook startet der Batch erst um 23:00 Uhr — 22:30 Uhr würde das laufende Tagesgeschäft stören.",
  },
];

export const CONTRADICTION_DETECTIVE_CLUES_L1: ContradictionDetectiveClue[] = [
  {
    id: "l1-arktis",
    title: "Kette 1 · Eisbär ↔ Arktis (Meereis & Jagd)",
    hint: "Verfolge, wie Art-Artikel und Lebensraum-Artikel über [[Wikilinks]] zusammenhängen.",
    docASlug: "eisbaer",
    docALabel: "eisbaer.md",
    docBSlug: "arktis",
    docBLabel: "arktis.md",
    resolution: "Erst beide Artikel zusammen verbinden individuelle Merkmale (z. B. 42 Zähne) mit den Lebensraum-Risiken im Meereis.",
  },
  {
    id: "l1-riff",
    title: "Kette 2 · Anemonenfische ↔ Korallenriff (Symbiose)",
    hint: "Prüfe die Querverbindung zwischen Artenschutz und Ökosystem.",
    docASlug: "anemonenfische",
    docALabel: "anemonenfische.md",
    docBSlug: "korallenriff",
    docBLabel: "korallenriff.md",
    resolution: "Der Querverweis zeigt sofort, warum Korallenbleiche direkt das Schutzsystem der Anemonenfische gefährdet.",
  },
  {
    id: "l1-alpen",
    title: "Kette 3 · Alpensteinbock ↔ Alpen (Hochgebirge)",
    hint: "Entdecke, wie Anpassung und Höhenstufen sauber vernetzt sind.",
    docASlug: "alpensteinbock",
    docALabel: "alpensteinbock.md",
    docBSlug: "alpen",
    docBLabel: "alpen.md",
    resolution: "Durch die Verknüpfung findet die KI beide Seiten einer Frage in 2 Sprüngen statt 80 Artikel blind durchzulesen.",
  },
];

export interface OwnKbSourceChip {
  id: string;
  label: string;
  tooltip: string;
  prompt: string;
}

export const OWN_KB_SOURCE_CHIPS: OwnKbSourceChip[] = [
  {
    id: "pdfs-word",
    label: "PDFs & Word",
    tooltip: "Verwandelt lange PDFs oder Word-Dokumente in saubere Markdown-Steckbriefe mit Metadaten.",
    prompt: `Wandle den folgenden Auszug aus einem PDF- oder Word-Dokument in einen sauberen Wissensbasis-Artikel (.md) um:
- Kopfbereich mit: Titel, Bereich, Stand (Datum), Status (verbindlich / Entwurf) und Verantwortlich (oder [Noch klären]).
- Maximal 150 Wörter Kernfakten als klare Aufzählung + kleine Kennzahlen-Tabelle (nur belegte Zahlen!).
- Am Ende 3 sinnvolle [[Querverweise]] zu verwandten Themen.

--- HIER DEINEN DOKUMENT-AUSZUG EINFÜGEN ---
[...]`,
  },
  {
    id: "sharepoint-confluence",
    label: "SharePoint / Confluence",
    tooltip: "Verdichtet verstreute Wiki-Seiten zu einer klaren _index.md-Übersicht mit Vorrangregeln.",
    prompt: `Erstelle aus meiner folgenden Liste von SharePoint- oder Confluence-Seiten eine kompakte _index.md-Übersichtskarte:
- Gruppiere die Seiten in 3–5 logische Themenbereiche.
- Schreibe hinter jede Seite in 1 Zeile: Stand, Status (verbindlich vs. Entwurf) und wofür sie maßgeblich ist.
- Markiere veraltete oder doppelte Seiten deutlich mit „[Prüfen / Archivieren]“.

--- HIER DEINE SEITENLISTE ODER INHALTSÜBERSICHT EINFÜGEN ---
[...]`,
  },
  {
    id: "emails-minutes",
    label: "E-Mails & Protokolle",
    tooltip: "Extrahiert dauerhafte Entscheidungen aus Mail-Ketten, damit Entwürfe keine Regeln überschreiben.",
    prompt: `Extrahiere aus den folgenden E-Mails oder Protokollen nur das dauerhafte Projektwissen für unsere Wissensbasis:
1. Verbindliche Entscheidungen (mit Datum & Person oder [Noch klären]).
2. Offene Widersprüche zu bestehenden Dokumenten (deutlich als „Konflikt prüfen“ markieren).
3. Streiche Smalltalk, Termin-Pingpong und unverbindliche Vorab-Ideen vollständig.

--- HIER DEINE E-MAILS ODER PROTOKOLLE EINFÜGEN ---
[...]`,
  },
];

export const EMPTY_INDEX_MD_TEMPLATE = `---
title: "_index — Meine Projekt-Wissensbasis"
status: "aktiv"
stand: "JJJJ-MM-TT"
---

# Wissensbasis-Kompass (_index.md)

> **Vorrangregel für KI & Team:** Verbindliche Dokumente (\`Status: verbindlich\`) schlagen immer ältere Entwürfe, E-Mails oder Meeting-Notizen. Fehlt ein Fakt, antworte mit \`[Nicht in Quelle]\`.

## 1. Verbindliche Kerndokumente
- [[projekt-ueberblick]] — Ziel, Umfang & Meilensteine (Status: verbindlich)
- [[rollen-und-zustaendigkeiten]] — Ansprechpersonen & Freigaben (Status: verbindlich)
- [[betrieb-und-sla]] — Verbindliche Zeiten & Grenzwerte (Status: verbindlich)

## 2. Laufende Protokolle & Entwürfe (Nachrangig)
- [[meeting-notizen-aktuell]] — Offene Punkte & [Noch klären] (Status: Entwurf)

## 3. Offene Lücken & Wissens-TÜV
- [ ] Alle Dokumente tragen \`Stand\` und \`Status\` im Kopfbereich
- [ ] Veraltete Entwürfe sind klar als \`veraltet\` markiert oder archiviert
- [ ] Mindestens 1 Querverweis (\`[[dateiname]]\`) pro Artikel gesetzt
`;

export interface WissensTuevRule {
  id: string;
  title: string;
  detail: string;
}

export const WISSENS_TUEV_RULES: WissensTuevRule[] = [
  {
    id: "status-tag",
    title: "1. Status & Datum im Kopfbereich",
    detail: "Jedes Dokument trägt sichtbar Status (verbindlich / Entwurf / veraltet) und Datum — so erkennt die KI sofort den Vorrang.",
  },
  {
    id: "one-truth",
    title: "2. Eine führende Quelle pro Kennzahl",
    detail: "Budget, Termine und SLAs nur an einer führenden Stelle pflegen und von dort per [[Querverweis]] verlinken.",
  },
  {
    id: "archive-drafts",
    title: "3. Alte Entwürfe markieren oder ausmisten",
    detail: "Monatlich 5 Minuten: Überholte Angebots-Mails und alte Stände in ‚archiv/‘ verschieben, statt sie aktiv liegen zu lassen.",
  },
  {
    id: "monthly-lint",
    title: "4. Monatlicher Widerspruchs-Check",
    detail: "Einmal im Monat alle Kerndokumente auf widersprüchliche Zahlen, verwaiste Artikel und defekte Links prüfen.",
  },
];

export interface AppBuilderChipSpec {
  id: string;
  label: string;
  hint: string;
  promptPhrase: string;
}

export const APP_BUILDER_CHIPS: AppBuilderChipSpec[] = [
  {
    id: "kpi-cards",
    label: "KPI-Karten",
    hint: "4 übersichtliche Kennzahl-Karten ganz oben für den 5-Sekunden-Überblick.",
    promptPhrase: "4 animierte Kennzahl-Karten ganz oben",
  },
  {
    id: "filter-bar",
    label: "Filter-Leiste",
    hint: "Klickbare Themen- oder Team-Filter plus klare Suchleiste.",
    promptPhrase: "klickbare Filter-Leiste nach Thema/Verantwortlichen",
  },
  {
    id: "kanban-cols",
    label: "Korpus-Status-Spalten",
    hint: "Echte Korpus-Spalten (Offen / In Prüfung / Verifiziert) mit (datei.md)-Badge je Karte.",
    promptPhrase:
      "Kanban-Board mit echten Korpus-Statusspalten (Offen / In Prüfung / Verifiziert) plus Quellen-Badge (datei.md)",
  },
  {
    id: "fact-quiz",
    label: "Fakten-Quiz",
    hint: "Kurzes 5-Fragen-Quiz aus den echten Quellen mit sofortiger Auflösung.",
    promptPhrase: "interaktives 5-Fragen-Fakten-Quiz mit Quellen-Auflösung",
  },
  {
    id: "soft-motion",
    label: "Sanfte Animationen",
    hint: "Angenehme Hover-Effekte, sanfte Balken und Erfolgs-Konfetti ohne Unruhe.",
    promptPhrase: "sanfte Hover-Effekte, ruhige Balken-Animationen & Erfolgs-Feedback",
  },
  {
    id: "source-badges",
    label: "Quellen-Badges",
    hint: "Jede Karte zeigt sichtbar ihre echte Quelldatei (datei.md) und [Nicht in Quelle].",
    promptPhrase: "sichtbare Quellen-Badges (datei.md) auf jeder Karte & [Nicht in Quelle]",
  },
];

export const DEFAULT_APP_FEATURES = ["kpi-cards", "filter-bar", "kanban-cols", "source-badges"];

export const WISSENS_TUEV_COPY_BLOCK = `## Wissens-TÜV · 4 Hygiene-Regeln für unsere Wissensbasis
1. **Status & Datum Pflicht:** Jedes Dokument trägt im Kopfbereich \`Status: verbindlich | Entwurf | veraltet\` und \`Stand: JJJJ-MM-TT\`.
2. **Vorrangregel:** Verbindliche Dokumente schlagen immer ältere Entwürfe, Vorab-Mails oder Notizen.
3. **Eine führende Quelle:** Kennzahlen, Fristen und SLAs nur an einer Stelle pflegen und per \`[[Querverweis]]\` verlinken.
4. **Monatlicher 5-Minuten-Check:** Veraltete Entwürfe archivieren und auf Widersprüche sowie \`[Nicht in Quelle]\`-Lücken prüfen.`;
