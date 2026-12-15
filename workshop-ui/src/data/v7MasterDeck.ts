export type SlideFormatId = "kompakt" | "standard" | "halbtag";

export type SlideBlockId = "01" | "02" | "03" | "04" | "A" | "B" | "C";

export type Block02VisualId = "tokens" | "hallucination" | "rag" | "agent-calc";

export type SlideLayoutKind =
  | "cover"
  | "agenda"
  | "checkin"
  | "rules"
  | "split"
  | "grid-2x2"
  | "grid-2x3"
  | "section"
  | "visual"
  | "steps"
  | "compass"
  | "prompt-contrast"
  | "reflection"
  | "qr-start"
  | "pause"
  | "spoiler-test"
  | "framework";

export interface SlideColumnItem {
  heading: string;
  tone?: "neutral" | "positive" | "negative" | "accent";
  badge?: string;
  items: string[];
}

export interface V7SlideSpec {
  id: string;
  numberLabel: string;
  block: SlideBlockId;
  blockTitle: string;
  title: string;
  subtitle?: string;
  kicker?: string;
  keyMessage: string;
  layout: SlideLayoutKind;
  optional?: boolean;
  hasQr?: boolean;
  hasSpoilerGuard?: boolean;
  isEditableFramework?: boolean;
  visualId?: Block02VisualId;
  durationHint?: string;
  bullets?: string[];
  columns?: SlideColumnItem[];
  bannerText?: string;
  highlightRule?: string;
  interactionPrompt?: string;
  moderatorNote: string;
}

export interface SlideFormatPreset {
  id: SlideFormatId;
  label: string;
  durationLabel: string;
  shortDesc: string;
  audienceHint: string;
  slideIds: string[];
}

export const WORKSHOP_PUBLIC_URL = "https://etroxtaran.github.io/CCF-ai-workshop/";

export const SLIDE_BLOCK_META: Record<
  SlideBlockId,
  { id: SlideBlockId; label: string; shortLabel: string }
> = {
  "01": {
    id: "01",
    label: "Block 01 · Ankommen & Spielregeln",
    shortLabel: "01 Ankommen",
  },
  "02": {
    id: "02",
    label: "Block 02 · KI-Grundlagen & Begriffe",
    shortLabel: "02 Grundlagen",
  },
  "03": {
    id: "03",
    label: "Block 03 · Übergang Prompt-Werkstatt",
    shortLabel: "03 Werkstatt",
  },
  "04": {
    id: "04",
    label: "Block 04 · Abschluss & Transfer",
    shortLabel: "04 Abschluss",
  },
  A: {
    id: "A",
    label: "Modul A · World Café (Transfer)",
    shortLabel: "A World Café",
  },
  B: {
    id: "B",
    label: "Modul B · Reserve & Praxis-Details (R1–R7)",
    shortLabel: "B Reserve",
  },
  C: {
    id: "C",
    label: "Modul C · Rahmenbedingungen bei uns",
    shortLabel: "C Rahmen",
  },
};

export const V7_MASTER_SLIDES: V7SlideSpec[] = [
  // ===========================================================================
  // BLOCK 01 · Ankommen, Spielregeln & Einordnung (Folien 01–06)
  // ===========================================================================
  {
    id: "01",
    numberLabel: "01",
    block: "01",
    blockTitle: SLIDE_BLOCK_META["01"].label,
    title: "Künstliche Intelligenz im Arbeitsalltag",
    subtitle: "Verstehen, einordnen und sicher anwenden",
    kicker: "virtual7 KI-Workshop",
    keyMessage:
      "Gemeinsam verstehen und praktisch ausprobieren, wie KI im Arbeitsalltag verlässlich unterstützt.",
    layout: "cover",
    durationHint: "2 Min.",
    bullets: [
      "Kein Vorwissen nötig — vom ersten Chat bis zur eigenen Wissensbasis",
      "Herstellerneutrales Verständnis für Chat, Projekt/RAG, Workflow und Agent",
      "Hands-on-Praxis auf 100 % öffentlichen oder synthetischen Testdaten",
    ],
    moderatorNote:
      "Ankommen, kurzen Rahmen setzen: Heute geht es nicht um abstrakte Theorie, sondern um die Frage, wie KI im eigenen Arbeitsalltag nachvollziehbar und verlässlich hilft.",
  },
  {
    id: "02",
    numberLabel: "02",
    block: "01",
    blockTitle: SLIDE_BLOCK_META["01"].label,
    title: "Unser Ablauf im Überblick",
    subtitle: "Vier klare Bausteine — von der Einordnung direkt ins eigene Ausprobieren",
    kicker: "Orientierung",
    keyMessage:
      "Vier klare Bausteine führen von der Einordnung über Grundlagen direkt ins eigene Ausprobieren.",
    layout: "agenda",
    durationHint: "2 Min.",
    columns: [
      {
        heading: "01 · Ankommen & Einordnung",
        badge: "ca. 15 Min.",
        items: ["Erwartungen, Spielregeln und was sich im Alltag verschiebt"],
      },
      {
        heading: "02 · KI-Grundlagen & Begriffe",
        badge: "ca. 25 Min.",
        items: ["Sprachmodelle, Halluzinationen, Kontext, RAG, Agenten & Skills"],
      },
      {
        heading: "03 · Prompt-Werkstatt",
        badge: "ca. 45–60 Min.",
        items: ["Praxis am eigenen Werkzeug auf 100 % sicheren Testdaten"],
      },
      {
        heading: "04 · Abschluss & Mitnahme",
        badge: "ca. 10 Min.",
        items: ["Erkenntnisse teilen, Spickzettel & eigene Hausregel sichern"],
      },
    ],
    bannerText: "Optionaler Zusatzbaustein bei Halbtagen: 05 · Austausch & Transfer (World Café)",
    moderatorNote:
      "Orientierung geben: Niemand braucht Vorkenntnisse, und der größte Teil der Zeit gehört dem eigenen Ausprobieren.",
  },
  {
    id: "03",
    numberLabel: "03",
    block: "01",
    blockTitle: SLIDE_BLOCK_META["01"].label,
    title: "Ein Wort: Mit welchem Gefühl startet ihr heute ins Thema KI?",
    subtitle: "Kurzer Check-in im Raum",
    kicker: "Check-in · 60–90 Sek.",
    keyMessage: "Alle Haltungen von neugierig bis skeptisch haben im Raum Platz.",
    layout: "checkin",
    durationHint: "3 Min.",
    bullets: ["neugierig", "skeptisch", "gespannt", "überfordert", "pragmatisch", "abwartend"],
    interactionPrompt:
      "Ein Wort pro Person — ohne Erklärung, ohne Kommentar. Bei größeren Gruppen alternativ per Handzeichen-Barometer: Bauch = skeptisch · Brust = neugierig · Kopf = aktiv dabei.",
    moderatorNote:
      "Kein Wissenstest, keine Rechtfertigungspflicht. Alle Impulse unkommentiert und wertschätzend annehmen.",
  },
  {
    id: "04",
    numberLabel: "04",
    block: "01",
    blockTitle: SLIDE_BLOCK_META["01"].label,
    title: "So arbeiten wir heute zusammen",
    subtitle: "Drei gemeinsame Spielregeln für den Workshop",
    kicker: "Spielregeln",
    keyMessage:
      "Psychologische Sicherheit und Ehrlichkeit über Wissensgrenzen bilden das Fundament.",
    layout: "rules",
    durationHint: "2 Min.",
    columns: [
      {
        heading: "01 · Alle Niveaus willkommen",
        tone: "accent",
        items: [
          "Ob erster Chat oder eigener Agent — ihr braucht kein Vorwissen, und jede Erfahrung bringt die Runde weiter.",
        ],
      },
      {
        heading: "02 · Fragen sind erwünscht",
        tone: "neutral",
        items: [
          "Im KI-Bereich weiß niemand alles. Hakt jederzeit ein, wenn ein Begriff oder Schritt unklar ist.",
        ],
      },
      {
        heading: "03 · Wissen statt Raten",
        tone: "positive",
        items: [
          "Was wir sicher wissen, sagen wir klar. Was noch offen ist, benennen wir genauso deutlich.",
        ],
      },
    ],
    moderatorNote:
      "Die drei ehrlichen Antwortarten für die Moderation: (1) Das weiß ich sicher, und zwar so … (2) Das ist noch offen und muss intern geklärt werden. (3) Das weiß ich nicht. Keine Spekulationen.",
  },
  {
    id: "05",
    numberLabel: "05",
    block: "01",
    blockTitle: SLIDE_BLOCK_META["01"].label,
    title: "Nimmt KI meinen Job weg?",
    subtitle: "Vorarbeit automatisieren, Verantwortung behalten",
    kicker: "Einordnung & Haltung",
    keyMessage:
      "KI verändert unsere Aufgaben — Fachurteil, Beziehungen und Verantwortung bleiben menschlich.",
    layout: "split",
    durationHint: "4 Min.",
    columns: [
      {
        heading: "KI übernimmt Vorarbeit",
        tone: "neutral",
        items: [
          "Entwürfe: erste Fassungen von Texten und Mails",
          "Recherche: Informationen suchen und bündeln",
          "Routine: wiederkehrende Struktur- und Textarbeit",
        ],
      },
      {
        heading: "Wir tragen Verantwortung",
        tone: "positive",
        items: [
          "Fachurteil: prüfen, einordnen, abnehmen",
          "Beziehungen: Dialog mit Kundinnen, Kunden und Teams",
          "Entscheidungen: im Projekt und im Betrieb verantworten",
        ],
      },
    ],
    bannerText:
      "Merksatz: KI liefert Vorschläge. Prüfen, einordnen und entscheiden bleibt unsere Aufgabe.",
    moderatorNote:
      "Bedenken ernst nehmen und konstruktiv rahmen: Routine-Vorarbeit schrumpft, während Urteilskraft und Verlässlichkeit im Kunden- und Teamkontakt an Wert gewinnen.",
  },
  {
    id: "06",
    numberLabel: "06",
    block: "01",
    blockTitle: SLIDE_BLOCK_META["01"].label,
    title: "Vom Tippen zum Steuern — Typische Aufgaben im Alltag",
    subtitle: "Rollenübergreifende Verschiebung vom leeren Blatt zur Prüfung",
    kicker: "Alltagstransfer",
    keyMessage:
      "KI verschiebt Arbeit über alle Rollen hinweg vom leeren Blatt zur Prüfung und Steuerung.",
    layout: "grid-2x2",
    durationHint: "4 Min.",
    columns: [
      {
        heading: "Texte & Kommunikation",
        items: ["Rohentwurf in Minuten → mehr Raum, um Ton, Botschaft und Struktur zu schärfen."],
      },
      {
        heading: "Meetings & Abstimmung",
        items: [
          "Notizen schneller gegliedert → voller Fokus auf Entscheidungen, Menschen und Konflikte.",
        ],
      },
      {
        heading: "Zahlen & Auswertungen",
        items: [
          "Erste Auswertung schneller erstellt → mehr Zeit für Plausibilität, Einordnung und Prüfung.",
        ],
      },
      {
        heading: "Wissen & Dokumente",
        items: [
          "Lange Unterlagen schneller erschlossen → mehr Zeit für echte Lösungen und Entscheidungen.",
        ],
      },
    ],
    interactionPrompt:
      "Welche wiederkehrende Vorarbeit würdet ihr sofort abgeben — und was bleibt bewusst eure Aufgabe?",
    moderatorNote:
      "Bewusst rollenübergreifend formuliert (ohne Trennung nach Business/Tech) — jede Person findet eigene Anknüpfungspunkte.",
  },

  // ===========================================================================
  // BLOCK 02 · KI-Grundlagen & Begriffe in Alltagssprache (Folien 07–19)
  // ===========================================================================
  {
    id: "07",
    numberLabel: "07",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "KI-Grundlagen & Begriffe",
    subtitle: "Wie arbeitet KI? Wie kommt Wissen rein? Welche Modi gibt es?",
    kicker: "Block 02 · Einstieg",
    keyMessage:
      "Eine gemeinsame Sprache ohne Fachchinesisch: Wie arbeitet KI? Wie kommt Wissen rein? Welche Modi gibt es?",
    layout: "section",
    durationHint: "1 Min.",
    bullets: [
      "Wie schätzt ein Sprachmodell seine Antworten?",
      "Wie kommt eigenes, aktuelles Wissen sicher in die Antwort?",
      "Wann nutzt man Chat, Wissensbasis (RAG), Workflow oder Agent?",
    ],
    moderatorNote:
      "Durchgängig in Alltagssprache bleiben; Fachbegriffe erst nennen, nachdem das Prinzip verstanden ist.",
  },
  {
    id: "08",
    numberLabel: "08",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Zwei Arten von KI: Erkennen und Erzeugen",
    subtitle: "Klassische Mustererkennung sauber von Sprachmodellen trennen",
    kicker: "Grundbegriffe",
    keyMessage:
      "Klassische Mustererkennung und generative Sprachmodelle (LLM) sauber auseinanderhalten.",
    layout: "split",
    durationHint: "3 Min.",
    columns: [
      {
        heading: "Erkennen und vorhersagen",
        badge: "Klassische KI",
        tone: "neutral",
        items: [
          "Software erkennt Muster in vorhandenen Daten und ordnet sie ein. Neue Inhalte entstehen dabei nicht.",
          "Spam-Filter im Postfach",
          "Betrugserkennung bei Kartenzahlungen",
          "Belege automatisch Kategorien zuordnen",
        ],
      },
      {
        heading: "Erzeugen mit Sprachmodellen",
        badge: "Generative KI",
        tone: "positive",
        items: [
          "Lernt aus großen Textmengen und erzeugt daraus neue Texte, Tabellen, Bilder oder Code.",
          "E-Mail-Entwurf aus fünf Stichpunkten",
          "Meeting-Notizen gliedern und zusammenfassen",
          "Angebotstext in eigenen Worten überarbeiten",
        ],
      },
    ],
    bannerText:
      "LLM steht für Large Language Model (großes Sprachmodell). Darauf beruhen Werkzeuge wie ChatGPT, Claude, Copilot, Gemini oder unternehmensinterne KI-Plattformen.",
    moderatorNote:
      "KI als Oberbegriff kurz abgrenzen und sofort klarstellen, dass es heute um generative Sprachmodelle (LLMs) geht.",
  },
  {
    id: "09",
    numberLabel: "09",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Wie ein Sprachmodell antwortet: Weiterschreiben statt Nachschlagen",
    subtitle: "Tokens & Wahrscheinlichkeiten statt eingebautem Lexikon",
    kicker: "Chor-Impuls · 30 Sek.",
    keyMessage:
      "Ein LLM schätzt Schritt für Schritt plausible Wortbausteine — es besitzt kein eingebautes Fakten-Lexikon.",
    layout: "visual",
    visualId: "tokens",
    durationHint: "4 Min.",
    highlightRule:
      "Ein Sprachmodell besitzt kein eingebautes Fakten-Lexikon: „Klingt überzeugend“ heißt nicht automatisch „stimmt auch“.",
    interactionPrompt:
      "Chor-Impuls in die Runde: „Nach dem Workshop trinke ich erst einmal einen …“ — alle laut ergänzen lassen.",
    moderatorNote:
      "Macht das Grundprinzip von LLMs sofort körperlich erlebbar und erklärt ohne Mathematik, warum Modelle plausibel klingende Fehler erzeugen.",
  },
  {
    id: "10",
    numberLabel: "10",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Warum KI Lücken füllt — und wie eine Quellen-Regel hilft",
    subtitle: "Halluzinationen verstehen und sofort stoppen",
    kicker: "Schutzmechanik",
    keyMessage:
      "Fehlt eine Information, rät das Modell sprachlich stimmig weiter, solange man ihm keine Quelle und keine Lücken-Erlaubnis gibt.",
    layout: "visual",
    visualId: "hallucination",
    durationHint: "4 Min.",
    highlightRule: "Antworte nur auf Basis der Notiz. Fehlt etwas, schreib: [Nicht in Quelle].",
    bannerText:
      "Sofort-Regel: Quelle mitgeben und Lücken ausdrücklich erlauben. In der Werkstatt testen wir, wie verlässlich diese Regel hält.",
    moderatorNote:
      "Verbindet direkt die Theorie von Folie 09 mit der zentralen Schutzmechanik der späteren Prompt-Werkstatt ([Nicht in Quelle]).",
  },
  {
    id: "11",
    numberLabel: "11",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Training vs. Kontext: Was die KI mitbringt — und was ihr auf den Tisch legt",
    subtitle: "Warum alte Chats Ergebnisse verfälschen",
    kicker: "Bedienprinzip",
    keyMessage:
      "Das eingefrorene Trainingswissen ersetzt keine aktuellen Unterlagen; alte Chatverläufe verunreinigen den Arbeitstisch.",
    layout: "split",
    durationHint: "3 Min.",
    columns: [
      {
        heading: "Training (= Ausbildung)",
        badge: "Eingefroren",
        tone: "neutral",
        items: [
          "Eingefrorenes Sprach- und Allgemeinwissen — wie eine sehr belesene neue Kollegin am ersten Tag.",
          "✓ Weiß, wie man klare Mails gliedert",
          "✓ Kennt Fachbegriffe allgemein",
          "✗ Kennt euren Projektstand von gestern nicht",
        ],
      },
      {
        heading: "Kontext (= Arbeitstisch)",
        badge: "Aktiv im Chat",
        tone: "positive",
        items: [
          "Alles, was im aktuellen Chat steht: euer Auftrag (Prompt), angehängte Unterlagen und bisherige Antworten.",
          "✓ Aktuelles Protokoll & echte Zahlen",
          "✓ Zielgruppe, Ton & Format",
          "! Alter Chatverlauf bleibt mit auf dem Tisch",
        ],
      },
    ],
    highlightRule:
      "+ NEUER CHAT — Neues Thema oder neuer Vorgang = frischen Chat starten, damit keine alten Annahmen mitgeschleppt werden.",
    moderatorNote:
      "Die Eselsbrücke „belesene neue Kollegin“ und die Regel „+ Neuer Chat“ verhindern in der anschließenden Praxisphase 80 % der Bedienfehler.",
  },
  {
    id: "12",
    numberLabel: "12",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Was macht einen guten Prompt aus? Vier klare Bausteine",
    subtitle: "Vom vagen Einzeiler zum steuerbaren Arbeitsauftrag",
    kicker: "Prompt-Aufbau",
    keyMessage: "Prompten ist kein Programmieren, sondern ein klarer Arbeitsauftrag.",
    layout: "prompt-contrast",
    durationHint: "3 Min.",
    columns: [
      {
        heading: "Zu vage (Einzeiler)",
        badge: "Unsicher",
        tone: "negative",
        items: [
          "„Schreib eine kurze Statusmail zum Termin.“",
          "Ergebnis: Austauschbare Floskeln, falscher Ton — und am Ende tippt ihr selbst nach.",
        ],
      },
      {
        heading: "Klarer Auftrag (4 Bausteine)",
        badge: "Verlässlich",
        tone: "positive",
        items: [
          "1. Ziel: Kunden-Statusmail nach dem Jour fixe.",
          "2. Kontext: Nur auf Basis dieser angehängten Notiz.",
          "3. Format: Max. 5 Sätze: Erledigt, Offen, nächste Schritte.",
          "4. Grenze: Fehlt eine Info, nicht raten — Lücke offen benennen.",
        ],
      },
    ],
    bannerText:
      "Merksatz: Prompten ist kein Programmieren — sondern ein klarer Auftrag, wie an eine neue Kollegin.",
    moderatorNote: "Zeigt unmittelbar den Unterschied zwischen vagem Wunsch und steuerbarem Arbeitsauftrag.",
  },
  {
    id: "13",
    numberLabel: "13",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Was ist RAG? Erst nachschlagen, dann antworten",
    subtitle: "Retrieval-Augmented Generation als Open-Book-Prüfung",
    kicker: "Wissen anbinden",
    keyMessage:
      "RAG funktioniert wie eine Open-Book-Prüfung — und ist trotzdem nur so gut wie die zugrunde liegenden Dokumente.",
    layout: "visual",
    visualId: "rag",
    durationHint: "3 Min.",
    bannerText:
      "Grenze: RAG ist nur so gut wie eure Unterlagen — veraltete oder widersprüchliche Dokumente führen trotzdem in die Irre.",
    moderatorNote:
      "Entzaubert das Akronym RAG für Nicht-Techniker und lenkt den Fokus direkt auf Dokumentenqualität und Struktur (später mit Widersprüchen und 3-Wege-RAG erlebbar).",
  },
  {
    id: "14",
    numberLabel: "14",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Chat, Workflow, Agent: Wer entscheidet den nächsten Schritt?",
    subtitle: "Drei gleichrangige Steuerungslogiken — keine Reifegrad-Treppe",
    kicker: "Modi unterscheiden",
    keyMessage:
      "Der Unterschied liegt in der Steuerungslogik — und oft reicht ein guter Chat völlig aus.",
    layout: "rules",
    durationHint: "4 Min.",
    columns: [
      {
        heading: "Ihr entscheidet → Chat",
        badge: "Dialog",
        tone: "neutral",
        items: [
          "Direktes Gespräch Schritt für Schritt. Ihr fragt, prüft und steuert jeden Zug selbst.",
          "Beispiel: Notiz einfügen und um 5 Stichpunkte bitten.",
        ],
      },
      {
        heading: "Fester Ablauf → Workflow",
        badge: "Rezept",
        tone: "neutral",
        items: [
          "Vorab definierte Schrittfolge (wie ein Rezept). KI ist optional — geht auch ohne KI.",
          "Beispiel: Eingang → bündeln → Entwurf ablegen.",
        ],
      },
      {
        heading: "KI wählt Schritte → Agent",
        badge: "Werkzeuge",
        tone: "positive",
        items: [
          "Bekommt ein Ziel und wählt selbst Werkzeuge und Reihenfolge bis zum Ergebnis.",
          "Beispiel: Ordner prüfen, Lücken finden, Entwurf bauen.",
        ],
      },
    ],
    bannerText:
      "Rahmen (Harness): Ein Agent arbeitet nur im vorgegebenen Rahmen (Werkzeuge, Rechte, Regeln). Und: Oft reicht ein guter Chat völlig aus.",
    moderatorNote:
      "Wichtiges Entmystifizieren: Ein Workflow braucht nicht zwingend KI, und ein Agent ist kein autonomes Wundermittel, sondern an Werkzeuge, Rechte und Leitplanken gebunden.",
  },
  {
    id: "15",
    numberLabel: "15",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Agenten im Büroalltag: Auftrag geben, Werkzeug prüft",
    subtitle: "Deterministisches Prüfen und Rechnen statt Sprachmodell-Kopfrechnen",
    kicker: "Praxisprinzip",
    keyMessage:
      "Im Alltag heißt „Agent“ vor allem: Ziel in normaler Sprache geben, während im Hintergrund ein exaktes Werkzeug rechnet oder prüft.",
    layout: "visual",
    visualId: "agent-calc",
    durationHint: "3 Min.",
    bannerText:
      "Prinzip: Ihr gebt das Ziel in normaler Sprache vor — ein Werkzeug im Hintergrund prüft und rechnet exakt.",
    moderatorNote:
      "Verankert das Prinzip „Code/Werkzeug statt Kopfrechnen“ auch für Kolleginnen und Kollegen ohne Entwicklungshintergrund.",
  },
  {
    id: "16",
    numberLabel: "16",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Was ist ein Skill? Gute Anweisungen wiederverwendbar machen",
    subtitle: "Vom Einmal-Prompt zum verlässlichen Team-Standard",
    kicker: "Wiederverwendung",
    keyMessage:
      "Ein Skill macht aus einem einmal gut formulierten Prompt einen wiederverwendbaren Team-Standard.",
    layout: "steps",
    durationHint: "3 Min.",
    columns: [
      {
        heading: "1 · Regel einmal sauber formulieren",
        items: [
          "Zum Beispiel feste Kriterien für eine Rechnungsprüfung, ein Berichtsformat oder eine Checkliste.",
        ],
      },
      {
        heading: "2 · Als Skill / Vorlage speichern",
        items: [
          "Eine feste Anleitung (z. B. mit Checkliste, Vorlage oder Prüf-Skript) liegt griffbereit im Werkzeug.",
        ],
      },
      {
        heading: "3 · Immer wieder verlässlich nutzen",
        items: [
          "Im Web-Chat, in Projektordnern, in der IDE oder per Agent — dieselbe Qualität ohne tägliches Neuerklären.",
        ],
      },
    ],
    bannerText:
      "Merksatz: Statt gute Prompts jeden Tag neu zu tippen, macht ein Skill daraus einen verlässlichen Standard.",
    moderatorNote:
      "Schlägt die Brücke vom persönlichen Prompt zum gemeinsamen Qualitätsstandard in Projekten und Ordnern (AGENTS.md & SKILL.md).",
  },
  {
    id: "17",
    numberLabel: "17",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Wann nutzt ihr welchen Modus?",
    subtitle: "Der schnelle 4er-Entscheidungs-Kompass für den Arbeitsalltag",
    kicker: "Kurz-Kompass",
    keyMessage:
      "Eine schnelle 4er-Entscheidungshilfe für den Arbeitsalltag — völlig unabhängig vom verwendeten Tool.",
    layout: "compass",
    durationHint: "3 Min.",
    columns: [
      {
        heading: "Chat",
        badge: "Einmalige Aufgabe",
        items: ["Einmalige Text- oder Strukturaufgabe → Mail glätten, Argumente sammeln, kurze Frage klären."],
      },
      {
        heading: "Projekt / Wissensbasis (RAG)",
        badge: "Feste Unterlagen",
        items: ["Antworten aus festen Unterlagen & Regeln → Dokumente hinterlegen, Rückfragen mit Quelle klären."],
      },
      {
        heading: "Agent",
        badge: "Rolle + Werkzeuge",
        items: ["Wiederkehrende Rolle mit Werkzeugen → Unterlagen prüfen, abgleichen, strukturierten Entwurf bauen."],
      },
      {
        heading: "Workflow",
        badge: "Fester Ablauf",
        items: ["Immer gleicher, fester Prozessablauf → Eingang → Verarbeiten → Ergebnis nach Freigabe weiterleiten."],
      },
    ],
    bannerText:
      "Übergang: Die Begriffe sitzen — jetzt probiert ihr selbst aus, wie verlässliche KI in der Praxis funktioniert.",
    moderatorNote:
      "Bewusst herstellerneutral direkt nach den Begriffen platziert — greift die Steuerungslogik aus Folie 14 praktisch auf.",
  },
  {
    id: "18",
    numberLabel: "18",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Alle sechs Grundbegriffe auf einen Blick",
    subtitle: "Spickzettel zum Abfotografieren und Nachschlagen",
    kicker: "Zusammenfassung",
    keyMessage: "Kompakte Zusammenfassung von Block 02 zum Abfotografieren und Nachschlagen.",
    layout: "grid-2x3",
    durationHint: "2 Min.",
    columns: [
      {
        heading: "Sprachmodell (LLM)",
        items: ["Schätzt Wort für Wort plausible Fortsetzungen — kein Fakten-Lexikon."],
      },
      {
        heading: "Halluzination",
        items: ["Überzeugend klingende Wissenslücke. Gegenmittel: Quelle verlangen und Lücken erlauben."],
      },
      {
        heading: "Kontext & Prompt",
        items: ["Prompt = euer Auftrag. Kontext = alles, was im aktuellen Chat auf dem Arbeitstisch liegt."],
      },
      {
        heading: "RAG (Wissensbasis)",
        items: ["Open-Book-Prinzip: Erst eigene Unterlagen durchsuchen, dann mit Beleg antworten."],
      },
      {
        heading: "Chat / Workflow / Agent",
        items: ["Chat = ihr steuert · Workflow = fester Ablauf (KI optional) · Agent = wählt Werkzeuge selbst."],
      },
      {
        heading: "Skill",
        items: ["Gespeicherte Anleitung oder Vorlage, damit gute Ergebnisse reproduzierbar bleiben."],
      },
    ],
    moderatorNote:
      "Kurz stehen lassen, damit alle ein Foto machen oder durchatmen können, bevor es in die Praxis weitergeht.",
  },
  {
    id: "19",
    numberLabel: "19",
    block: "02",
    blockTitle: SLIDE_BLOCK_META["02"].label,
    title: "Welche Fragen oder Gedanken liegen euch gerade auf dem Herzen?",
    subtitle: "Offene Runde im Plenum — vor dem Start in die Praxis",
    kicker: "Optional · Zwischen-Reflexion",
    keyMessage: "Kurze offene Klärungsrunde zwischen Theorie und Praxis.",
    layout: "reflection",
    optional: true,
    durationHint: "5 Min.",
    interactionPrompt:
      "Offene Runde im Plenum — vor dem Start in die Praxis. Gute Themen nehmen wir gern mit in den Austausch.",
    moderatorNote: "Je nach Zeitformat 3–10 Min. einplanen; keine Pflicht-Runde erzwingen.",
  },

  // ===========================================================================
  // BLOCK 03 · Übergang in die Prompt-Werkstatt (Folien 20–22)
  // ===========================================================================
  {
    id: "20",
    numberLabel: "20",
    block: "03",
    blockTitle: SLIDE_BLOCK_META["03"].label,
    title: "Prompt-Werkstatt",
    subtitle: "Selbst ausprobieren — eigenes Werkzeug, 100 % sichere Testdaten, eigenes Tempo.",
    kicker: "Block 03 · Praxisphase",
    keyMessage:
      "Selbst ausprobieren — mit dem eigenen Werkzeug, auf 100 % sicheren Testdaten und im eigenen Tempo.",
    layout: "section",
    durationHint: "1 Min.",
    bullets: [
      "Mit dem eigenen KI-Werkzeug — oder direkt im eingebauten Browser-Labor",
      "100 % öffentliche Testdaten (Tierwelt) oder fiktive Projektdaten (Kernbank 2026)",
      "Konkrete Ergebnisse zum Mitnehmen: Qualitäts-Check & persönliche Hausregel (.md)",
    ],
    moderatorNote:
      "Ab hier übernimmt im Live-Workshop bei Bedarf die Trainer-Bühne (#/beamer) mit Timer, Warm-Up und Demo.",
  },
  {
    id: "21",
    numberLabel: "21",
    block: "03",
    blockTitle: SLIDE_BLOCK_META["03"].label,
    title: "So funktioniert die Prompt-Werkstatt",
    subtitle: "Niedrigschwellig, sicher und für alle Werkzeuge offen",
    kicker: "Praxis-Rahmen",
    keyMessage: "Niedrigschwellig, sicher und für alle Werkzeuge offen — niemand muss alles schaffen.",
    layout: "steps",
    durationHint: "3 Min.",
    columns: [
      {
        heading: "1 · Eigenes Werkzeug",
        items: [
          "Ihr braucht nichts zu installieren: Nutzt Web-Chat, interne KI-Plattform, Desktop/Ordner, IDE, Code-Agent oder direkt das eingebaute Browser-Labor.",
        ],
      },
      {
        heading: "2 · Sichere Übungsdaten",
        items: [
          "Alle Übungsdaten sind 100 % öffentlich oder frei erfunden — keine Kundendaten, kein Risiko.",
        ],
      },
      {
        heading: "3 · Eigenes Tempo",
        items: [
          "Ihr wählt euer eigenes Ziel — vom besseren Prompting bis zur eigenen Wissensbasis. Hilfe gibt es jederzeit im Raum.",
        ],
      },
    ],
    bannerText:
      "Niemand muss alles schaffen — ein klares Aha-Erlebnis mit eurem Werkzeug ist das volle Ziel.",
    moderatorNote:
      "Nimmt Leistungsdruck vor dem Start und holt auch Teilnehmende ohne eigenen KI-Account sofort ab.",
  },
  {
    id: "22",
    numberLabel: "22",
    block: "03",
    blockTitle: SLIDE_BLOCK_META["03"].label,
    title: "Jetzt am Laptop starten",
    subtitle: "Workshop-App öffnen, links anordnen und mit Besser Prompten starten",
    kicker: "NULL INSTALLATION NÖTIG · EIGENES WERKZEUG ODER BROWSER-LABOR",
    keyMessage: "Direkter Einstieg per Link oder QR-Code — inklusive Fallback ohne eigenes KI-Konto.",
    layout: "qr-start",
    hasQr: true,
    durationHint: "5 Min.",
    bullets: [
      "1 · Link öffnen: QR-Code scannen oder URL am Laptop öffnen — die kurze Einführung machen wir gemeinsam.",
      "2 · Ziel & Werkzeug wählen: Startet direkt mit „Besser Prompten + Web-Chat“ oder klappt weitere Ziele auf.",
      "3 · Ohne eigenes KI-Konto? Einfach zu zweit schauen oder das eingebaute Browser-Labor in Kapitel 4.4 nutzen.",
    ],
    bannerText: WORKSHOP_PUBLIC_URL,
    moderatorNote:
      "URL/QR kurz stehen lassen, dann im Browser bei Bedarf auf #/beamer (Tab 3: QR Join → Intro) wechseln. Im Offline-Notfall lokal über start-beamer.bat --lan starten.",
  },

  // ===========================================================================
  // BLOCK 04 · Abschluss & Transfer (Folien 23–24)
  // ===========================================================================
  {
    id: "23",
    numberLabel: "23",
    block: "04",
    blockTitle: SLIDE_BLOCK_META["04"].label,
    title: "Was ist euch von heute im Kopf geblieben?",
    subtitle: "Erkenntnisse teilen und Spickzettel sichern",
    kicker: "Check-out",
    keyMessage:
      "Persönliche Erkenntnisse sichtbar machen und Spickzettel samt Regel-Vorlage mitnehmen.",
    layout: "reflection",
    durationHint: "6 Min.",
    interactionPrompt:
      "Wer möchte einen Aha-Moment teilen? — Kurzes Handzeichen: „Wer nimmt mindestens eine konkrete Idee mit?“ Und vergesst nicht, in Kapitel 4.3 euren Spickzettel & eure Regel-Vorlage (.md) zu sichern.",
    moderatorNote:
      "Freiwillig und kurz halten — echte Stimmen aus dem Raum wirken stärker als jede Zusammenfassung von vorne.",
  },
  {
    id: "24",
    numberLabel: "24",
    block: "04",
    blockTitle: SLIDE_BLOCK_META["04"].label,
    title: "Danke für eure Fragen und Erfahrungen",
    subtitle: "App, Obsidian-Reader und alle Übungswelten bleiben dauerhaft verfügbar",
    kicker: "Dauerhafter Zugriff",
    keyMessage:
      "Die Workshop-App, der Obsidian-Reader und alle Übungsdaten bleiben dauerhaft als Nachschlagewerk verfügbar.",
    layout: "qr-start",
    hasQr: true,
    durationHint: "3 Min.",
    bullets: [
      "Workshop-App jederzeit wieder öffnen zum Nachschlagen und Kopieren eurer Regel-Vorlagen",
      "Obsidian-Reader (#/vault) zum Erkunden von Verlinkungen, Graph und Indizes",
      "Workshop-Hub (#/hub) mit L1 Tierwelt (80 Artikel) und L2 Kernbank 2026 (72 Projektdokumente)",
    ],
    bannerText: WORKSHOP_PUBLIC_URL,
    moderatorNote:
      "Hinweis auf den Workshop-Hub (#/hub) mit beiden Übungswelten (L1 Tierwelt und L2 Kernbank 2026) für weiteres Üben im Team.",
  },

  // ===========================================================================
  // MODUL A · World Café (7 Folien A1–A7)
  // ===========================================================================
  {
    id: "A1",
    numberLabel: "A1",
    block: "A",
    blockTitle: SLIDE_BLOCK_META.A.label,
    title: "Kurze Pause",
    subtitle: "Durchatmen, Kaffee holen — danach starten wir ins World Café",
    kicker: "Modul A · World Café",
    keyMessage: "Kurze Pause vor dem Team-Austausch mit flexibel anpassbarer Fortsetzungszeit.",
    layout: "pause",
    durationHint: "10 Min.",
    bannerText: "Weiter geht es pünktlich zur vereinbarten Zeit — bringt eure Fragen aus der Praxis mit.",
    moderatorNote:
      "Pausen-Uhrzeit vorab im Session-Overlay eintragen, damit der Screen für alle im Raum eindeutig ist.",
  },
  {
    id: "A2",
    numberLabel: "A2",
    block: "A",
    blockTitle: SLIDE_BLOCK_META.A.label,
    title: "Worüber wollt ihr heute miteinander sprechen?",
    subtitle: "Themensammlung für das World Café",
    kicker: "Reflexionsimpuls",
    keyMessage: "Aus den konkreten Praxiserfahrungen der Teilnehmenden entstehen die Tischthemen.",
    layout: "grid-2x2",
    durationHint: "5 Min.",
    columns: [
      {
        heading: "Eure Rolle & Haltung",
        items: ["Wo verändert KI unseren Alltag konkret — und wo wollen wir bewusst menschlich steuern?"],
      },
      {
        heading: "Sinnvolle Aufgaben",
        items: ["Welche Routine- oder Entwurfsaufgaben lohnen sich sofort im eigenen Arbeitsumfeld?"],
      },
      {
        heading: "Gemeinsame Regeln",
        items: ["Welche Qualitäts-Checks, Quellenregeln und Grenzen brauchen wir im Team?"],
      },
      {
        heading: "Voneinander lernen",
        items: ["Wie teilen wir gute Prompts, Skills und Erfahrungen dauerhaft im Alltag?"],
      },
    ],
    moderatorNote:
      "Karten oder Zurufe einsammeln und schon im Blick behalten, welche Themen gut an einem Tisch gebündelt werden.",
  },
  {
    id: "A3",
    numberLabel: "A3",
    block: "A",
    blockTitle: SLIDE_BLOCK_META.A.label,
    title: "Aus euren Fragen entstehen die Gesprächsrunden",
    subtitle: "In drei kurzen Schritten zu den Thementischen",
    kicker: "Themenwahl",
    keyMessage: "Themen nennen, zu 4–5 Tischen bündeln und frei nach Interesse verteilen.",
    layout: "steps",
    durationHint: "5 Min.",
    columns: [
      {
        heading: "01 · Themen nennen",
        items: ["Jede Frage und jeder Praxisfall aus eurem Alltag zählt."],
      },
      {
        heading: "02 · Ähnliches bündeln",
        items: ["Wir gruppieren die Schwerpunkte gemeinsam auf 4–5 Tische."],
      },
      {
        heading: "03 · Tisch wählen",
        items: ["Setzt euch dort dazu, wo ihr am meisten lernen oder beitragen möchtet."],
      },
    ],
    bannerText: "Wer mag, übernimmt an einem Tisch kurz die Gastgeber-Rolle fürs Flipchart.",
    moderatorNote:
      "Gastgeberinnen/Gastgeber pro Tisch festlegen, die in Runde 2 den Stand knapp zusammenfassen.",
  },
  {
    id: "A4",
    numberLabel: "A4",
    block: "A",
    blockTitle: SLIDE_BLOCK_META.A.label,
    title: "Erste Runde im World Café",
    subtitle: "20 Minuten am gewählten Tisch",
    kicker: "Runde 01 · 20 Min.",
    keyMessage: "Konkrete Beispiele aus Team- und Projektalltag direkt auf dem Flipchart festhalten.",
    layout: "reflection",
    durationHint: "20 Min.",
    interactionPrompt:
      "„Was bedeutet euer Thema konkret für die Arbeit in unserem Team / Projektalltag? Wer hat ein Beispiel?“ — Haltet die wichtigsten Punkte stichwortartig am Flipchart fest.",
    moderatorNote:
      "Nach 15 Minuten kurz ankündigen, dass noch 5 Minuten für die Kernpunkte bleiben.",
  },
  {
    id: "A5",
    numberLabel: "A5",
    block: "A",
    blockTitle: SLIDE_BLOCK_META.A.label,
    title: "Zweite Runde: Wechseln oder bleiben",
    subtitle: "5 Minuten Tischwechsel · 20 Minuten Vertiefung",
    kicker: "Runde 02 · 25 Min.",
    keyMessage: "Frische Perspektiven ergänzen bestehende Flipchart-Ergebnisse.",
    layout: "reflection",
    durationHint: "25 Min.",
    interactionPrompt:
      "„Neu am Tisch? Schaut auf das Flipchart — welche Perspektive ergänzt ihr? Auf welchen Gedanken wollt ihr das Plenum aufmerksam machen?“",
    moderatorNote:
      "Gäste am Tisch holen die Neuankömmlinge in 2 Minuten ab, dann wird gemeinsam weitergedacht und markiert.",
  },
  {
    id: "A6",
    numberLabel: "A6",
    block: "A",
    blockTitle: SLIDE_BLOCK_META.A.label,
    title: "Ergebnis World Café und Austausch",
    subtitle: "Kurze Tisch-Rückblicke im 3er-Raster (max. 2–3 Min. pro Tisch)",
    kicker: "Ernte im Plenum",
    keyMessage: "Strukturierte Ernte entlang Ergebnis, offener Frage und gewünschter Vertiefung.",
    layout: "rules",
    durationHint: "12 Min.",
    columns: [
      {
        heading: "Das Ergebnis",
        tone: "positive",
        items: ["Was ist der wichtigste Gedanke oder die konkreteste Erkenntnis eures Tisches?"],
      },
      {
        heading: "Die offene Frage",
        tone: "neutral",
        items: ["Wo gab es unterschiedliche Erfahrungen oder bewusste Unsicherheiten?"],
      },
      {
        heading: "Die Vertiefung",
        tone: "accent",
        items: ["Welches Thema verdient im Team oder im Anschlussprojekt bewusst mehr Zeit?"],
      },
    ],
    moderatorNote: "Diszipliniert bei max. 2–3 Min. je Tisch bleiben, damit Raum für die offene Vertiefung bleibt.",
  },
  {
    id: "A7",
    numberLabel: "A7",
    block: "A",
    blockTitle: SLIDE_BLOCK_META.A.label,
    title: "Vertiefung im Plenum",
    subtitle: "Gemeinsamer Abschluss des Austauschs",
    kicker: "Plenum",
    keyMessage: "Wichtigsten nächsten Impuls gemeinsam schärfen und in Maßnahmen übersetzen.",
    layout: "reflection",
    durationHint: "10 Min.",
    interactionPrompt:
      "Welchen Gedanken möchten wir gemeinsam vertiefen? Welche Erfahrungen oder offenen Fragen gibt es dazu im Raum?",
    moderatorNote:
      "Direkt überleiten in Block 04 (Check-out Folie 23 + dauerhafter Zugriff Folie 24).",
  },

  // ===========================================================================
  // MODUL B · Prompt-Werkstatt Detail- & Offline-Backup (R1–R7)
  // ===========================================================================
  {
    id: "R1",
    numberLabel: "R1",
    block: "B",
    blockTitle: SLIDE_BLOCK_META.B.label,
    title: "Die Prompt-Werkstatt auf einen Blick",
    subtitle: "Vier Phasen — frei skalierbar auf 30 / 45 / 60 / 90 Minuten",
    kicker: "Reserve R1 · Struktur",
    keyMessage: "Die Werkstatt folgt immer denselben 4 Phasen — je nach Terminlänge skaliert.",
    layout: "agenda",
    columns: [
      {
        heading: "1 · Intro & Demo",
        badge: "Warm-Up",
        items: ["Ratespiel, QR-Join und Q3/Q4-Kurzdemo am Beamer"],
      },
      {
        heading: "2 · Aha-Kern",
        badge: "Schritte 01–03",
        items: ["Zero-Shot vs. CO-STAR, Stufen 1–3, Debug-Rätsel & 3-Wege-RAG"],
      },
      {
        heading: "3 · Praxis-Pfad",
        badge: "Kapitel 4.1–4.5",
        items: ["5 durchgehende Ziele, Qualitäts-Check & Fake-Datei-Test"],
      },
      {
        heading: "4 · Abschluss",
        badge: "Kapitel 4.3",
        items: ["Spickzettel & 4-Säulen-AGENTS.md als .md sichern"],
      },
    ],
    moderatorNote: "Reserve-Folie für Power-User-Rückfragen zur Didaktik oder als Beamer-Offline-Übersicht.",
  },
  {
    id: "R2",
    numberLabel: "R2",
    block: "B",
    blockTitle: SLIDE_BLOCK_META.B.label,
    title: "Drei Stufen und zwei Wissensbasen",
    subtitle: "Stufe 1 Chaos → Stufe 2 Regeln & Skills → Stufe 3 Vault & MCP",
    kicker: "Reserve R2 · Architektur",
    keyMessage:
      "L1 Tierwelt (80 öffentliche Artikel) für den Einstieg und L2 Kernbank 2026 (72 synthetische Dokumente) für Projektrealität.",
    layout: "split",
    columns: [
      {
        heading: "L1 · Tierwelt & Ökosysteme",
        badge: "80 Artikel · 100 % öffentlich",
        tone: "positive",
        items: [
          "~475 KB Gesamtpaket · > 1.350 [[Wikilinks]] · 0 defekte Links",
          "Ideal für den ersten Durchlauf ohne Fachballast",
          "Enthält bewusste Fangfragen & Vergleichsbelege (steinkorallen.md, korallenbleiche.md)",
        ],
      },
      {
        heading: "L2 · Kernbank 2026",
        badge: "72 Dokumente · 100 % synthetisch",
        tone: "accent",
        items: [
          "~318 KB Gesamtpaket · ~2.000 [[Wikilinks]]",
          "SLAs, ADRs, Runbooks, Budgetzahlen & RFP-Prüfung",
          "Enthält bewussten Entwurfs-Konflikt (lieferanten-mail-notiz.md vs. sla-betriebsmodell.md)",
        ],
      },
    ],
    bannerText:
      "Stufe 1: Ohne Regeln · Stufe 2: AGENTS.md & SKILL.md · Stufe 3: Obsidian-Vault + _index.md + lokaler MCP-Server",
    moderatorNote: "Zeigt sauber getrennte Arbeitsordner ohne Regel-Leak zwischen Stufe 1, 2 und 3.",
  },
  {
    id: "R3",
    numberLabel: "R3",
    block: "B",
    blockTitle: SLIDE_BLOCK_META.B.label,
    title: "Vier Tests und Widerspruchs-Check (Debriefing)",
    subtitle: "Q1 Beleg · Q2 Synthese · Q3 Fangfrage · Q4 Kontext schlägt Training & lint_vault",
    kicker: "Reserve R3 · Mit Spoiler-Schutz",
    keyMessage:
      "Vier präzise Tests machen Quellentreue, Synthesis, Lücken-Ehrlichkeit und Widersprüche sofort sichtbar.",
    layout: "spoiler-test",
    hasSpoilerGuard: true,
    columns: [
      {
        heading: "Q1 & Q2 · Detail & Verbindung",
        items: [
          "Q1 (L1): Eisbär besitzt 42 Zähne (eisbaer.md) · Haie ohne Squalen (haie.md)",
          "Q2 (L1): 70–90 % Wellenenergie & 8 Wochen bis Bleiche (korallenbleiche.md)",
          "L1-Temperaturbeleg: Untergrenze 20 °C / Obergrenze 29 °C (steinkorallen.md)",
        ],
      },
      {
        heading: "Q3 & Q4 · Fangfrage & Kontext-Mutation",
        items: [
          "Q3 (L1): 45 Schneeleoparden / 25-€-Ticket → 0 Treffer → [Nicht in Quelle]",
          "Q3 (L1 Klimawandel → Eisbär direkt): fehlende Quelle offen mit [Nicht in Quelle] benennen",
          "Q4 (L1 42→38 / L2 4h→2h RTO) & L2-Lint: Vorentwurf 14.04. (6h) vs. SLA 01.07. (4h RTO)",
        ],
      },
    ],
    bannerText:
      "ACHTUNG SPOILER: Erst NACH der eigenen Übung für das gemeinsame Trainer-Debriefing freischalten!",
    moderatorNote:
      "Standardmäßig durch Spoiler-Schutz verdeckt — erst im Debriefing nach Abschluss der Übung entsperren.",
  },
  {
    id: "R4",
    numberLabel: "R4",
    block: "B",
    blockTitle: SLIDE_BLOCK_META.B.label,
    title: "Vier Werkzeuge & Usability-Goldregeln",
    subtitle: "Dieselben Qualitätsprinzipien für Web-Chat, Desktop, IDE und Code-Agent",
    kicker: "Reserve R4 · Werkzeuge",
    keyMessage:
      "Jede Werkzeugkategorie übergibt dieselben sauberen .md-Daten und Regeln passend zum Setup.",
    layout: "grid-2x2",
    columns: [
      {
        heading: "Web-Chat · Weg A (.md)",
        items: [
          "Einmal die saubere .md-Wissensbasis (ohne eingebackene Hausregeln) hochladen, Prompt kopieren.",
        ],
      },
      {
        heading: "Desktop & Ordner",
        items: [
          "ZIP/Knowledge Folder einbinden und Custom Instructions dauerhaft pro Projekt hinterlegen.",
        ],
      },
      {
        heading: "IDE & Editor · Code-Agent",
        items: [
          "Übungsordner lokal öffnen — AGENTS.md, SKILL.md und 5-Tool-MCP greifen automatisch.",
        ],
      },
      {
        heading: "5 Usability-Goldregeln",
        items: [
          "Split-Screen · + Neuer Chat pro Aufgabe · M365-Safe (ohne Anhänge) · Obsidian #/vault · Browser-Labor 4.4",
        ],
      },
    ],
    moderatorNote: "Hilft bei heterogenen Teams schnell beim Klären von Setup-Rückfragen.",
  },
  {
    id: "R5",
    numberLabel: "R5",
    block: "B",
    blockTitle: SLIDE_BLOCK_META.B.label,
    title: "Fünf Ziele in der Prompt-Werkstatt",
    subtitle: "Durchgängige Pfade von Schritt 01 bis Kapitel 4.5 — jeweils mit eigener Fortschrittszählung",
    kicker: "Reserve R5 · Zielpfade",
    keyMessage:
      "Alle fünf Ziele bleiben sauber von Schritt 02 bis 04 getrennt und speichern ihren Fortschritt pro Ziel.",
    layout: "compass",
    columns: [
      {
        heading: "1 · Besser Prompten (Standard)",
        items: ["Klare Struktur (CO-STAR), Quellenbindung, [Nicht in Quelle] & Fake-Datei-Test"],
      },
      {
        heading: "2 · App bauen",
        items: ["Von der Anforderung über prüfbare Regeln zur offline lauffähigen UI"],
      },
      {
        heading: "3 · Präsentation bauen & 4 · KI im Alltag",
        items: ["SCQA-Deck mit echten Belegen · E-Mail-Redlining, Anonymisierung & Alltagshilfe"],
      },
      {
        heading: "5 · RAG & Wissensbasis",
        items: ["3-Wege-RAG (Stichwort · Vektor · Graph), _index.md & Widerspruchs-Check"],
      },
    ],
    moderatorNote:
      "Der Standardpfad (Besser Prompten + Web-Chat) startet direkt; weitere Ziele sind jederzeit aufklappbar.",
  },
  {
    id: "R6",
    numberLabel: "R6",
    block: "B",
    blockTitle: SLIDE_BLOCK_META.B.label,
    title: "Durchgängige Abschluss-Kapitel 4.1–4.5",
    subtitle: "Verbindliche Basis (Pflicht) sauber getrennt von optionaler Vertiefung",
    kicker: "Reserve R6 · Schritt 04",
    keyMessage:
      "Kapitel 4.1 und 4.3 bilden den Pflicht-Kern für alle; 4.2, 4.4 und 4.5 vertiefen bei Bedarf.",
    layout: "grid-2x3",
    columns: [
      {
        heading: "4.1 · Qualitäts-Check (Pflicht)",
        items: ["3-Schritt-Prüfung inklusive Fake-Datei-Test (42→38 Zähne / 4h→2h RTO)"],
      },
      {
        heading: "4.2 · Sicherheit & Anonymisierung (Opt.)",
        items: ["Daten klassifizieren, Platzhalter ([BANK_A], × 0,73) vor dem Prompting anwenden"],
      },
      {
        heading: "4.3 · Spickzettel & Hausregel (Pflicht)",
        items: ["Kompakter Spickzettel & 4-Säulen-AGENTS.md mit einem Klick kopieren oder laden"],
      },
      {
        heading: "4.4 · Fakten & 3-Wege-RAG (Opt.)",
        items: ["Browser-Labor mit Stichwort-, Vektor- und Graph-Suche + Fangfragen-Prüfung"],
      },
      {
        heading: "4.5 · MCP & WebMCP (Opt.)",
        items: ["Lokaler Read-Only-MCP-Server (5 Tools) & eingebaute WebMCP-Browser-Inspektion"],
      },
      {
        heading: "Fortschritt pro Ziel",
        items: ["Nachweise & Validierungen werden sauber je gewähltem Ziel gespeichert"],
      },
    ],
    moderatorNote: "Erklärt die konsistente Trennung von Pflicht und Optional in App und Aufgabenblatt.",
  },
  {
    id: "R7",
    numberLabel: "R7",
    block: "B",
    blockTitle: SLIDE_BLOCK_META.B.label,
    title: "Standards im Ordner: AGENTS.md, Skills & MCP",
    subtitle: "Wie dauerhafte Leitplanken über Chat-Grenzen hinweg wirken",
    kicker: "Reserve R7 · Standards",
    keyMessage:
      "AGENTS.md definiert Grundregeln, SKILL.md kapselt Prüfroutinen und MCP liefert strikt schreibgeschützte Werkzeug-Antworten.",
    layout: "rules",
    columns: [
      {
        heading: "AGENTS.md (Hausregel)",
        tone: "neutral",
        items: [
          "Werkzeugübergreifende Projekt-Konvention: Rolle, Quellenpflicht, [Nicht in Quelle], Zitierformat (datei.md).",
        ],
      },
      {
        heading: "SKILL.md (Prüfroutine)",
        tone: "accent",
        items: [
          "Wiederverwendbare Arbeitsanweisung mit klaren Auslösern — z. B. quellen-recherche, fakten-pruefer, rfp-risiko-pruefer.",
        ],
      },
      {
        heading: "5 Read-Only MCP-Tools",
        tone: "positive",
        items: [
          "search_vault · verify_claim · read_article · list_modules · lint_vault (keine Schreibrechte, lokal & reproduzierbar).",
        ],
      },
    ],
    moderatorNote: "Abrundende Technikfolie für Entwickler-, Architekt- und Power-User-Teams.",
  },

  // ===========================================================================
  // MODUL C · Optionale Leer-Vorlage „Rahmenbedingungen bei uns“ (1 Folie)
  // ===========================================================================
  {
    id: "C1",
    numberLabel: "C1",
    block: "C",
    blockTitle: SLIDE_BLOCK_META.C.label,
    title: "Rahmenbedingungen bei uns im Team / Unternehmen",
    subtitle: "Team-spezifischer Platzhalter — lokal anpassbar ohne Änderung am Master-Deck",
    kicker: "Modul C · Editierbare Vorlage",
    keyMessage:
      "Aktuelle interne Werkzeuge, Richtlinien und Ansprechpersonen bei Bedarf lokal im Session-Overlay eintragen.",
    layout: "framework",
    isEditableFramework: true,
    bullets: [
      "1 · Welche KI-Werkzeuge sind bei uns aktuell freigegeben (und wofür)?",
      "2 · Wo liegt unsere aktuelle KI-Richtlinie bzw. Datenschutz-Vorgabe?",
      "3 · Wer ist Ansprechperson bei Fragen oder neuen Anwendungsfällen?",
    ],
    moderatorNote:
      "Wenn ein Team aktuelle interne Infos zeigen möchte, trägt die Moderation sie kurz vor dem Termin im Session-Overlay ein — ohne das restliche Master-Deck verändern zu müssen.",
  },
];

export const SLIDE_FORMATS: Record<SlideFormatId, SlideFormatPreset> = {
  kompakt: {
    id: "kompakt",
    label: "Kompakt",
    durationLabel: "60–75 Min.",
    shortDesc: "Block 01 (kurz) → Block 03 (Prompt-Werkstatt) → Block 04 (Abschluss)",
    audienceHint: "Teams mit erstem KI-Grundwissen oder als fokussierte Praxis-Session",
    slideIds: ["01", "02", "03", "04", "05", "20", "21", "22", "23", "24"],
  },
  standard: {
    id: "standard",
    label: "Standard",
    durationLabel: "90–120 Min.",
    shortDesc: "Block 01 → Block 02 (KI-Grundlagen) → Block 03 → Block 04",
    audienceHint: "Empfohlener Standard für gemischte Teams mit unterschiedlichem Vorwissen",
    slideIds: [
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "10",
      "11",
      "12",
      "13",
      "14",
      "15",
      "16",
      "17",
      "18",
      "19",
      "20",
      "21",
      "22",
      "23",
      "24",
    ],
  },
  halbtag: {
    id: "halbtag",
    label: "Halbtag",
    durationLabel: "3–4 Std.",
    shortDesc: "Standard + Modul A (World Café) + Modul C (Rahmenbedingungen)",
    audienceHint: "Abteilungs-, Projekt- oder Teamtage mit gemeinsamem Erfahrungsaustausch",
    slideIds: [
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "10",
      "11",
      "12",
      "13",
      "14",
      "15",
      "16",
      "17",
      "18",
      "19",
      "20",
      "21",
      "22",
      "A1",
      "A2",
      "A3",
      "A4",
      "A5",
      "A6",
      "A7",
      "23",
      "24",
      "C1",
    ],
  },
};

export function getDeckForOptions(options: {
  format: SlideFormatId;
  includeReserve: boolean;
  includeFramework: boolean;
}): V7SlideSpec[] {
  const byId = new Map(V7_MASTER_SLIDES.map((s) => [s.id, s]));
  const ids = [...SLIDE_FORMATS[options.format].slideIds];

  if (options.includeFramework && !ids.includes("C1")) {
    ids.push("C1");
  } else if (!options.includeFramework && options.format === "halbtag") {
    const idx = ids.indexOf("C1");
    if (idx >= 0) ids.splice(idx, 1);
  }

  if (options.includeReserve) {
    for (const reserveId of ["R1", "R2", "R3", "R4", "R5", "R6", "R7"]) {
      if (!ids.includes(reserveId)) ids.push(reserveId);
    }
  }

  return ids
    .map((id) => byId.get(id))
    .filter((s): s is V7SlideSpec => Boolean(s));
}
