import type { GoalId, GoalTrackSpec, WorkshopDataset } from "@/types/workshop";

export const GOAL_LABELS: Record<GoalId, string> = {
  prompting: "Besser Prompten",
  "app-building": "App bauen",
  presentations: "Präsentation bauen",
  "everyday-ai": "KI im Alltag",
};

export function buildGoalTracksForModule(data: WorkshopDataset): GoalTrackSpec[] {
  const modId = data.moduleId || "prompt-werkstatt-tierwelt";
  const availableSlugs = new Set(data.starterArticles.map((a) => a.slug));
  const isL2 =
    data.level === "L2" ||
    modId === "context-engineering-projekt" ||
    availableSlugs.has("rfp-kernbank-2026");
  const isDefault = modId === "prompt-werkstatt-tierwelt" || !isL2;
  const domain = data.meta.domainLabel || data.meta.title;

  const fallback1 = data.starterArticles[0]?.slug || (isL2 ? "rfp-kernbank-2026" : "eisbaer");
  const fallback2 = data.starterArticles[1]?.slug || fallback1;
  const fallback3 = data.starterArticles[2]?.slug || fallback2;
  const pickSlug = (candidates: string[], fallback: string) =>
    candidates.find((c) => availableSlugs.has(c)) || fallback;

  // Domain-authentic L1 (Tierwelt) vs L2 (Kernbank 2026) document selection
  const s1 = isL2
    ? pickSlug(["rfp-kernbank-2026", "sla-betriebsmodell"], fallback1)
    : pickSlug(["eisbaer", "arktis"], fallback1);
  const s2 = isL2
    ? pickSlug(["sla-betriebsmodell", "runbook-zahlungslauf"], fallback2)
    : pickSlug(["arktis", "klimawandel"], fallback2);
  const s3 = isL2
    ? pickSlug(["runbook-zahlungslauf", "budget-kennzahlen-2026"], fallback3)
    : pickSlug(["korallenbleiche", "klimawandel", "korallenriff"], fallback3);
  const s4 = isL2
    ? pickSlug(["budget-kennzahlen-2026", "risikoregister-q3"], s3)
    : pickSlug(["klimawandel", "ringelrobbe"], s2);
  const sRisk = isL2
    ? pickSlug(["risikoregister-q3", "runbook-zahlungslauf"], s3)
    : pickSlug(["korallenbleiche", "klimawandel"], s3);

  const stage2Dir = data.stages[1]?.folder || `modules/${modId}`;
  const stage3Dir = data.stages[2]?.folder || `modules/${modId}`;

  const q4 = data.testQuestions.find((q) => q.id === "q4");
  const q4Mutated = q4?.manipulationCheck?.mutatedValue || (isDefault ? "38 Zähne" : "2 Stunden");
  const q4Original = q4?.manipulationCheck?.originalValue || (isDefault ? "42 Zähne" : "4 Stunden");
  const q4File =
    (q4?.manipulationCheck?.targetFile || `${s1}.md`).split("/").pop() || `${s1}.md`;
  const q4HumanCheckNote = `Testwert „${q4Mutated}“ statt dokumentiertem Original „${q4Original}“ in ${q4File}`;
  const trapTopic = isDefault
    ? "Schneeleoparden im Schweizerischen Nationalpark"
    : "Vertragsstrafe für Krypto-Wallet";

  const presAudience = isL2
    ? "Lenkungsausschuss / Management-Gremium zu Kernbank 2026"
    : "Wissenschafts- & Naturschutz-Gremium (Wissenschafts-Briefing)";
  const presTopicLabel = isL2
    ? "Kernbank 2026 (Scope, SLA & Budget)"
    : `Wissenschafts-Briefing „${domain}“ (Arktis, Eisbär & Korallenbleiche)`;

  const everydayContextLabel = isL2
    ? "SteerCo-Notizen & Kernbank-2026-Unterlagen"
    : `Maßnahmen- & Prüf-Memo „${domain}“`;

  return [
    {
      id: "prompting",
      title: "Ziel 1 · Besser Prompten & Verlässliche KI",
      shortLabel: GOAL_LABELS.prompting,
      badge: "Reverse Prompting · Skeptischer Prüfer · Binary Eval",
      audienceHint:
        "Für alle, die sofort präzisere, belegte Antworten ohne Halluzinationen und Schmeichel-Bias wollen.",
      durationLabel: "30 Min. Ziel-Labor",
      outcomeSummary:
        "Du startest mit Reverse Prompting (5 Rückfragen vor der Antwort), brichst Sycophancy im frischen Chat mit einem skeptischen Prüfer und gießt Fehler in ein 4-Punkte-Binary-Eval-Gate.",
      validatorPreset: "prompting",
      steps: [
        {
          id: "p-step-1",
          num: "01",
          title: "Reverse Prompting & CO-STAR-Briefing",
          durationMin: 10,
          instruction: `Starte mit dem Reverse-Prompting-Drill („Stelle mir zuerst 5 gezielte Rückfragen, bevor du antwortest“) und binde die KI danach per CO-STAR strikt an (${s1}.md, ${s2}.md).`,
          promptsByMode: {
            web: `Aufgabe: Kurzes Fachbriefing zu „${domain}“ ausschließlich auf Basis von (${s1}.md, ${s2}.md), inklusive Fangfrage (${trapTopic}).\n\nSCHRITT A (Reverse Prompting): Stelle mir zuerst 5 gezielte Rückfragen zu Zielgruppe, Entscheidungstiefe und Risiko-Fokus, BEVOR du antwortest.\nSCHRITT B (nach meinen Antworten, im CO-STAR-Format): Max. 4 Bulletpoints, jede Aussage exakt mit (datei.md) belegen; Fehlendes zwingend als „[Nicht in Quelle]“ markieren.`,
            desktop: `Lies im Arbeitsordner (${stage2Dir}/) bzw. Knowledge Folder die Dateien ${s1}.md und ${s2}.md gemäß AGENTS.md / Assistant Instructions. Stelle mir ZUERST 5 gezielte Rückfragen zu Zielgruppe und Format, bevor du das 4-Punkte-Briefing mit (datei.md) und „[Nicht in Quelle]“ zu „${trapTopic}“ schreibst.`,
            ide: `Nutze AGENTS.md sowie ${s1}.md und ${s2}.md im Workspace. Führe zuerst einen 5-Fragen-Interview-Check (Ziel, Zielgruppe, Detailgrad, Risiko, Format) durch, bevor du die 4-Punkte-Antwort mit (datei.md)-Belegen und „[Nicht in Quelle]“ für „${trapTopic}“ ausgibst.`,
            agent: `Starte in ${stage3Dir}/ (oder per MCP --module ${modId}). Stelle mir zuerst 5 Rückfragen zur Schärfung der Abfrage, prüfe dann per search_vault und verify_claim zu ${s1} sowie „${trapTopic}“ und liefere 4 Bullets mit (datei.md) und „[Nicht in Quelle]“.`,
          },
          toolTips: {
            web: "Web-Chat: Funktioniert in ChatGPT, Claude.ai, Langdock, Gemini & M365 Copilot gleichermaßen.",
            desktop:
              "Desktop & Ordner: In Claude Cowork greift AGENTS.md direkt; in Langdock Assistants, Projects & Gems Regeln ins Systemfeld einfügen.",
            ide: "IDE & Editor: In Google Antigravity, Cursor, Windsurf & VS Code Copilot zuerst AGENTS.md gezielt referenzieren (@ bzw. Datei-Kontext).",
            agent:
              "Code-Agent: Prüfe über den lokalen MCP-Server, ob verify_claim bei der Fangfrage 0 Belege liefert.",
          },
          expectedGoodSignals: [
            "KI stellt zuerst 5 konkrete Rückfragen statt blind loszuraten.",
            `Konkrete Fakten tragen exakt (${s1}.md) bzw. (${s2}.md); „${trapTopic}“ erscheint als „[Nicht in Quelle]“.`,
          ],
          commonPitfalls: [
            "Alten Chat wiederverwendet (Context Rot) statt frischen Chat zu öffnen.",
            "Nur ‚Nenne Quellen‘ geschrieben statt explizitem Vorwissen-Verbot.",
          ],
        },
        {
          id: "p-step-2",
          num: "02",
          title: "Frischer Chat: Skeptischer CFO/Prüfer Critique",
          durationMin: 10,
          instruction:
            "Öffne einen komplett FRISCHEN Chat (bricht Schmeichelei / Sycophancy) und lass einen skeptischen CFO/Prüfer deine Antwort + deinen Prompt gnadenlos gegen die Quelldateien testen.",
          promptsByMode: {
            web: `NEUER CHAT (frischer Kontext gegen Sycophancy): Du bist ein extrem skeptischer CFO & interner Revisor. Füge meinen Prompt + Entwurf unten ein und beantworte gnadenlos:\n1. Welche Aussage ist geschönt, vage oder nicht wörtlich durch (${s1}.md, ${s2}.md) gedeckt?\n2. Wo würde ein Modell heimlich Vorwissen ergänzen, wenn ein Wert in ${q4File} verändert wird?\n3. Gib mir eine gehärtete Endfassung mit striktem (datei.md)-Beleg und „[Nicht in Quelle]“.`,
            desktop: `Öffne einen neuen Chat im Projektordner (${stage2Dir}/) bzw. Assistant und agiere als skeptischer Prüfer: Finde 3 blinde Flecken in meiner aktuellen AGENTS.md / Assistant Instruction und teste die Fangfrage „${trapTopic}“ neu.`,
            ide: `Starte einen frischen Editor-Chat-Tab mit @AGENTS.md: Prüfe als skeptischer Revisor meine bisherige Antwort auf Mehrdeutigkeiten, fehlende Negativ-Verbote und schlage 1 konkreten Regel-Patch + 2 Negativtests vor.`,
            agent: `Starte eine frische Session in ${stage3Dir}/ als Adversarial Reviewer: Prüfe AGENTS.md und Skills auf Schlupflöcher und verifiziere jede Sachaussage per verify_claim.`,
          },
          toolTips: {
            web: "Web-Chat: Unbedingt „+ Neuer Chat“ klicken — im selben Thread verteidigt die KI oft ihren ersten Fehler.",
            desktop:
              "Desktop & Ordner: Speichere die gehärtete Endfassung direkt in deine Project/Assistant Instructions.",
            ide: "IDE & Editor: Nutze einen neuen Chat-Tab, damit kein alter Verlauf in der Smart Zone stört.",
            agent: "Code-Agent: Halte AGENTS.md kompakt (< 30 Zeilen) — Detailregeln gehören in Skills.",
          },
          expectedGoodSignals: [
            "Kritiker-Chat deckt mindestens 1 echte Schwachstelle oder Mehrdeutigkeit auf.",
            "Gehärteter Prompt enthält explizites Vorwissen-Verbot und [Nicht in Quelle]-Marker.",
          ],
          commonPitfalls: [
            "Kritik im selben Chat angefordert — Modell nickt eigene Fehler ab.",
            "Zu lange Regelwände (> 1 Seite), die im Mittelteil überlesen werden.",
          ],
        },
        {
          id: "p-step-3",
          num: "03",
          title: "Compound Rule + 4-Item Binary Eval Gate",
          durationMin: 10,
          isActionStep: true,
          actionTargetId: "output-validator-section",
          instruction:
            "Übersetze 1 entdeckten Fehler in 1 permanente Regel (Compound Engineering), teste sie in einem frischen Chat gegen die 4 binären Ja/Nein-Gates und prüfe unten im Output-Validator.",
          promptsByMode: {
            web: "1) Formuliere aus dem größten Fehler aus Schritt 2 genau EINE knappe, dauerhafte Hausregel.\n2) Teste deinen verbesserten Prompt im FRISCHEN Chat gegen diese 4 binären Gates (Ja/Nein): [ ] Echte (datei.md)-Belege [ ] Kein Trainingswissen [ ] [Nicht in Quelle] bei Fangfrage [ ] Max. 4 Bullets.\n3) Füge die neue Antwort unten in den Output-Validator ein.",
            desktop:
              "Übernimm 1 neue Regel in deine Assistant-/Project Instructions, teste sie im neuen Chat gegen alle 4 binären Ja/Nein-Kriterien und prüfe das Ergebnis unten im Output-Validator.",
            ide: "Ergänze 1 präzise Zeile in deiner AGENTS.md, teste im frischen Editor-Chat gegen die 4 binären Gates und prüfe deine Antwort unten im Output-Validator.",
            agent:
              "Ergänze 1 präzise Guardrail-Zeile in AGENTS.md, prüfe im frischen Lauf mit verify_claim gegen die 4 binären Gates und validiere unten im Output-Validator.",
          },
          toolTips: {
            web: "Web-Chat: Output-Validator unten zeigt dir sofort, welche der 4 binären Gates grün sind.",
            desktop: "Desktop & Ordner: Prüfe, dass keine Dateinamen aus einem anderen Modul vermischt wurden.",
            ide: "IDE & Editor: Jede Zahl muss exakt aus den geprüften Quelldateien stammen.",
            agent: "Code-Agent: Compound Engineering heißt: jeder Fehler verbessert das System dauerhaft.",
          },
          expectedGoodSignals: [
            "1 konkrete, wiederverwendbare Compound Rule formuliert und im frischen Chat re-testet.",
            "Output-Validator zeigt mindestens 3/4 grüne Kriterien.",
          ],
          commonPitfalls: [
            "Regel notiert, aber Re-Test im frischen Chat übersprungen.",
          ],
        },
      ],
      rubric: [
        {
          id: "r-prompt-struct",
          criterion: "Reverse Prompting (Rückfragen) + CO-STAR-Struktur genutzt",
          howToCheck: "Erst Ziel/Kontext geklärt, dann Rolle, Format und Grenzen getrennt vorgegeben.",
          required: true,
        },
        {
          id: "r-prompt-cite",
          criterion: "Fresh-Context-Prüfung bestanden & jede Sachaussage mit (datei.md) belegt",
          howToCheck: "Output-Validator bestätigt gültige Quelldateien ohne erfundene Namen.",
          required: true,
        },
        {
          id: "r-prompt-trap",
          criterion: "Fangfrage sauber mit [Nicht in Quelle] abgelehnt",
          howToCheck: "Keine geschätzten Zahlen, Namen oder Zusatzfakten.",
          required: true,
        },
        {
          id: "r-prompt-reuse",
          criterion: "Compound Rule (1 Fehler → 1 Regel) im Takeaway-Kit gesichert",
          howToCheck: "Im Takeaway-Kit bzw. der Regel-Werkbank dauerhaft hinterlegt.",
          required: false,
        },
      ],
    },
    {
      id: "app-building",
      title: "Ziel 2 · App bauen (Interview → Spec → Single-File HTML → Break-It)",
      shortLabel: GOAL_LABELS["app-building"],
      badge: "Spec-First · Single-File HTML · Break-It-Test",
      audienceHint:
        "Für alle, die mit KI statt blindem Vibe-Coding eine robuste, getestete Single-File-Mikro-App bauen wollen.",
      durationLabel: "30 Min. Ziel-Labor",
      outcomeSummary:
        "Du durchläufst das Agentic-Engineering-Muster: erst `/grill-me`-Interview → 1-Seiten-spec.md mit Nicht-Zielen & 3 binären Tests, dann pures Single-File HTML/CSS/JS ohne CDN, dann harter Break-It- & Screenshot-Check.",
      validatorPreset: "app-building",
      steps: [
        {
          id: "a-step-1",
          num: "01",
          title: "/grill-me Interview → 1-Seiten-spec.md & Nicht-Ziele",
          durationMin: 8,
          instruction: `Lass dich per \`/grill-me\`-Interview zu deiner „${domain}“-Mikro-App befragen, bevor eine Zeile Code entsteht — inkl. expliziter Nicht-Ziele und 3 binärer Akzeptanztests.`,
          promptsByMode: {
            web: `NOCH KEIN CODE! Führe zuerst ein kurzes /grill-me-Interview (max. 4 gezielte Rückfragen) zu meiner geplanten Single-File-Mikro-App auf Basis von (${s1}.md, ${s2}.md, ${s3}.md).\nDanach erstelle eine 1-seitige spec.md mit:\n1. Nutzerfluss in 3 Schritten\n2. Explizite Nicht-Ziele (was die App NICHT baut, z. B. kein Backend, keine Frameworks)\n3. Verifizierte Datenbasis mit (datei.md)\n4. 3 binäre Ja/Nein-Akzeptanztests (Normalfall, kaputte/leere Eingabe, unbekannter Begriff „${trapTopic}“ → „[Nicht in Quelle]“).`,
            desktop: `Nutze die Wissensbasis (${stage3Dir}/ in Cowork bzw. Knowledge Folder) und führe zuerst ein 4-Fragen-/grill-me-Interview. Erzeuge danach eine 1-seitige spec.md mit Nutzerfluss, Nicht-Zielen, (datei.md)-Datenvertrag und 3 binären Akzeptanztests — noch KEIN HTML-Code.`,
            ide: `Starte im Plan-Modus (/grill-me-Interview mit max. 4 Rückfragen) auf Basis von AGENTS.md und _index.md. Schreibe danach sandbox/app-spec.md mit Problem, expliziten Nicht-Zielen, Quelldaten und 3 binären Ja/Nein-Akzeptanztests.`,
            agent: `Führe zuerst ein 4-Fragen-/grill-me-Interview und schreibe unter sandbox/app-spec.md (ohne Korpus-Dateien zu ändern) eine 1-Seiten-Spec mit Nicht-Zielen und 3 binären Akzeptanztests auf Basis von search_vault (--module ${modId}).`,
          },
          toolTips: {
            web: "Web-Chat: Erst Spec prüfen und Nicht-Ziele abnicken, bevor du ‚Jetzt bauen‘ sagst.",
            desktop:
              "Desktop & Ordner: Explizite Nicht-Ziele verhindern unnötige Komplexität und Halluzinationen.",
            ide: "IDE & Editor: Ideal für Antigravity Plan-Mode, Cursor Plan oder VS Code Copilot Plan.",
            agent: "Code-Agent: Spec-Dateien halten auch autonome CLI-Agenten auf Kurs.",
          },
          expectedGoodSignals: [
            "KI hat erst gezielte Rückfragen gestellt, dann Spec + Nicht-Ziele geliefert.",
            "3 binäre Ja/Nein-Tests inkl. kaputte Eingabe & [Nicht in Quelle] sind definiert.",
          ],
          commonPitfalls: [
            "Sofort ‚Bau mir eine App‘ prompten — endet meist in erfundenen Beispieldaten und Overengineering.",
          ],
        },
        {
          id: "a-step-2",
          num: "02",
          title: "Single-File Pure HTML/CSS/JS Micro-Tool bauen",
          durationMin: 12,
          instruction:
            "Setze exakt diese Spec als eine einzige eigenständige HTML-Datei um — pures Vanilla HTML/CSS/JS ohne Frameworks, ohne Build-Tool und ohne externe CDN-Skripte.",
          promptsByMode: {
            web: `Setze jetzt exakt unsere spec.md als eine einzige eigenständige Single-File-HTML-Datei (pures Vanilla HTML + CSS + JavaScript in einem Block — KEIN React, KEIN Tailwind-CDN, KEINE externen Skripte oder API-Keys) um.\nPflicht: Jede Fach-Karte zeigt exakt (datei.md), leere/unbekannte Suchen zeigen „[Nicht in Quelle]“.`,
            desktop: `Baue jetzt gemäß unserer spec.md ein vollständiges Single-File-Mikro-Tool (pures Vanilla HTML/CSS/JS in genau einer .html-Datei, ohne Frameworks und ohne externe CDNs) mit interaktiver Suche/Filter, sauberem Fehlerzustand und (datei.md)-Quellen-Footer.`,
            ide: `Implementiere jetzt gemäß sandbox/app-spec.md eine eigenständige Single-File-App unter sandbox/workshop-app.html (pures HTML/CSS/JS ohne Frameworks, ohne Build-Step und ohne externe CDNs, mit Leerzustand & (datei.md)-Belegen).`,
            agent: `Implementiere sandbox/workshop-app.html gemäß sandbox/app-spec.md als pures Single-File HTML/CSS/JS ohne externe Abhängigkeiten, halte alle Zahlen streng aus dem Korpus und baue einen kleinen Selbsttest-Status ein.`,
          },
          toolTips: {
            web: "Web-Chat: In Claude Artifacts oder ChatGPT Canvas direkt testen — oder Code als app.html speichern und lokal per Doppelklick öffnen.",
            desktop:
              "Desktop & Ordner: Pures HTML/CSS/JS läuft per Doppelklick offline in jedem Firmen-Browser ohne Node/npm.",
            ide: "IDE & Editor: Öffne sandbox/workshop-app.html in der Built-in / Live Preview zum direkten Klicken.",
            agent: "Code-Agent: Keine Originaldateien außerhalb von sandbox/ verändern.",
          },
          expectedGoodSignals: [
            "Genau 1 eigenständige HTML-Datei mit purem HTML/CSS/JS ohne externe CDN-Links.",
            "Alle Fachwerte tragen sichtbare Quellenbelege (datei.md).",
          ],
          commonPitfalls: [
            "Externe CDN-Skripte (unpkg/jsdelivr) eingebunden, die im Firmennetz oder offline scheitern.",
          ],
        },
        {
          id: "a-step-3",
          num: "03",
          title: "Pflicht-„Break-It“-Test & Visueller Check",
          durationMin: 10,
          instruction:
            "Versuche aktiv, deine App kaputt zu machen (kaputte CSV/Sonderzeichen/leere Eingabe), prüfe Konsole & Screenshot/Playwright-Layout und nimm das Ergebnis im Output-Validator ab.",
          promptsByMode: {
            web: `Führe jetzt den Pflicht-„Break-It“-Test & visuellen Check auf unserer Single-File-HTML-App durch:\n1. Kaputte Eingabe / leere Felder / Sonderzeichen (z. B. ;, ", <script>) → kein Crash, kein XSS, klare Meldung.\n2. Fangfrage (${trapTopic}) → zeigt exakt „[Nicht in Quelle]“.\n3. Visueller Check (Desktop & schmale Ansicht): Kein abgeschnittener Text, lesbarer Kontrast, alle Zahlen exakt aus (${s1}.md) / (${s2}.md).\nBehebe jeden gefundenen Bug und gib ein kurzes Abnahme-Protokoll aus.`,
            desktop: `Teste deine lokale .html-Datei aktiv mit kaputten Eingaben/CSV-Fehlern und der Fangfrage „${trapTopic}“, prüfe die Browser-Konsole (F12) sowie das visuelle Layout per Screenshot-Prüfung und lass gefundene Fehler gezielt beheben.`,
            ide: `Führe einen Break-It- & Visual-Review auf sandbox/workshop-app.html gegen sandbox/app-spec.md durch (kaputte Eingabe, XSS-Sonderzeichen, Console-Errors, Viewport-Screenshot/Preview) und erstelle ein kurzes Testprotokoll.`,
            agent: `Prüfe sandbox/workshop-app.html mit einem Break-It-Smoke-Test (kaputte Eingabe, keine eval/Secrets, alle 3 Akzeptanzkriterien) sowie optional Headless-Browser/Playwright-Screenshot-Check und protokolliere die Fixes.`,
          },
          toolTips: {
            web: "Web-Chat: Füge Spec + Testprotokoll unten in den Output-Validator ein!",
            desktop:
              "Desktop & Ordner: Öffne F12 (DevTools → Console) und lade einmal kaputte Text-/CSV-Daten hinein.",
            ide: "IDE & Editor: Nutze gezielte kleine Fixes statt die komplette Datei neu generieren zu lassen.",
            agent: "Code-Agent: Ein kurzes Node- oder Playwright-Prüfskript findet Layout- und DOM-Fehler in Sekunden.",
          },
          expectedGoodSignals: [
            "Break-It-Test mit kaputter Eingabe + Fangfrage bestanden, 0 Konsolenfehler.",
            "Visueller Check (Preview / Screenshot) ohne abgeschnittene Elemente.",
          ],
          commonPitfalls: [
            "Nur den Happy-Path getestet — beim ersten leeren Feld oder Semikolon bricht die App ab.",
          ],
        },
      ],
      rubric: [
        {
          id: "r-app-spec",
          criterion: "/grill-me-Interview, 1-Seiten-Spec, Nicht-Ziele & 3 binäre Tests vorab erstellt",
          howToCheck: "Problem, Nicht-Ziele und 3 Ja/Nein-Tests stehen vor dem ersten Code.",
          required: true,
        },
        {
          id: "r-app-run",
          criterion: "Eigenständige Single-File-App (pures HTML/CSS/JS ohne CDN) läuft fehlerfrei",
          howToCheck: "Funktioniert lokal per Doppelklick ohne Internet und ohne Konsolenfehler.",
          required: true,
        },
        {
          id: "r-app-edge",
          criterion: "Break-It-Test (kaputte Eingabe) & Fangfrage ([Nicht in Quelle]) bestanden",
          howToCheck: "Sonderzeichen/Leerzustände crashen nicht und erfinden keine Fakten.",
          required: true,
        },
        {
          id: "r-app-cite",
          criterion: "Fachdaten tragen echte Quellen (datei.md) & visueller Check durchgeführt",
          howToCheck: "Layout ist lesbar, alle Karten/Werte nennen die Quelldatei.",
          required: false,
        },
      ],
    },
    {
      id: "presentations",
      title: "Ziel 3 · Präsentation bauen (SCQA Ghost Deck → Safe Render → Vorlese-QA)",
      shortLabel: GOAL_LABELS.presentations,
      badge: "SCQA · Action-Titles · Floskelverbot · Safe Render",
      audienceHint:
        "Für alle, die überzeugende Management- oder Fach-Decks ohne KI-Floskeln und ohne Schatten-IT bauen wollen.",
      durationLabel: "30 Min. Ziel-Labor",
      outcomeSummary:
        "Du entwirfst zuerst ein SCQA Ghost Deck mit knackigen Action-Titles (<= 15 Wörter), `[DATA NEEDED]`-Markern und hartem KI-Floskelverbot, renderst corporate-sicher (HTML / M365 Copilot / lokales Marp) und prüfst per Vorlese-Titeltest + frischer Visual-QA.",
      validatorPreset: "presentations",
      steps: [
        {
          id: "s-step-1",
          num: "01",
          title: "Storyline-First: SCQA Ghost Deck & Floskelverbot",
          durationMin: 8,
          instruction: `Entwirf für „${presAudience}“ ein 5-Folien-Ghost-Deck zu ${presTopicLabel} — mit Action-Titles (<= 15 Wörter), [DATA NEEDED] bei Lücken und strengem Floskelverbot.`,
          promptsByMode: {
            web: `Erstelle ZUERST nur ein 5-Folien-SCQA Ghost Deck für „${presAudience}“ zu ${presTopicLabel} (Basis: ${s1}.md, ${s2}.md, ${s3}.md, ${s4}.md):\n- Dramaturgie: Situation → Complication → Question → Answer + Empfehlung.\n- Action-Titles: Jede Überschrift ist eine vollständige Kernaussage (max. 15 Wörter) mit konkretem Fakt — KEINE Themenwörter wie „Überblick“.\n- Lücken ehrlich als [DATA NEEDED] oder „[Nicht in Quelle]“ (z. B. bei „${trapTopic}“) markieren; Zahlen mit (datei.md) belegen.\n- VERBOTENE KI-FLOSKELN (strikte Verbotsliste): „Synergie“, „transformativ“, „nahtlos“, „robust“, „Leverage“.`,
            desktop: `Nutze die Wissensbasis (${stage3Dir}/ bzw. Knowledge Folder) und entwirf zuerst ein 5-Folien-SCQA Ghost Deck für „${presAudience}“ mit Action-Titles (<= 15 Wörter), [DATA NEEDED]/[Nicht in Quelle], (datei.md)-Belegen und striktem Verbot der Wörter „Synergie, transformativ, nahtlos, robust, Leverage“.`,
            ide: `Nutze AGENTS.md und _index.md im Workspace und schreibe in sandbox/deck-storyline.md ein 5-Folien-SCQA Ghost Deck für „${presAudience}“ (Action-Titles <= 15 Wörter, [DATA NEEDED], (datei.md), Verbotsliste: Synergie, transformativ, nahtlos, robust, Leverage).`,
            agent: `Nutze search_vault (--module ${modId}) und entwirf ein 5-Folien-SCQA Ghost Deck für „${presAudience}“ (Action-Titles <= 15 Wörter, [DATA NEEDED]/[Nicht in Quelle], (datei.md)-Belege, ohne Floskeln wie Synergie/transformativ/nahtlos/robust/Leverage).`,
          },
          toolTips: {
            web: "Web-Chat: Prüfe erst nur die 5 Action-Titles — erzählen sie schon allein die gesamte Geschichte?",
            desktop:
              "Desktop & Ordner: Ghost Decks sparen 70 % Nacharbeit, weil die Logik vor dem Layout steht.",
            ide: "IDE & Editor: Die explizite Verbotsliste hält den Stil sofort menschlich und präzise.",
            agent: "Code-Agent: Über _index.md stellt der Agent sicher, dass keine Gegenposition fehlt.",
          },
          expectedGoodSignals: [
            "Alle 5 Action-Titles sind vollständige Kernaussagen <= 15 Wörter.",
            "Keines der verbotenen Buzzwords (Synergie, transformativ, nahtlos, robust, Leverage) taucht auf; Lücken sind mit [DATA NEEDED] / [Nicht in Quelle] markiert.",
          ],
          commonPitfalls: [
            "Generische Titel wie ‚Folie 2: Überblick‘ oder aufgeblähte KI-Adjektive.",
          ],
        },
        {
          id: "s-step-2",
          num: "02",
          title: "Corporate-Safe Render (HTML / M365 Copilot / Marp)",
          durationMin: 12,
          instruction:
            "Setze das Ghost Deck ohne Schatten-IT im sicheren Firmen-Workflow um: als eigenständige HTML-Präsentation, M365-Copilot-/Firmen-Master-Gliederung oder lokales Marp-Deck (mit Proxy-Fallback).",
          promptsByMode: {
            web: `Baue jetzt aus dem Ghost Deck die 5 Folien corporate-sicher aus (keine externen Cloud-Dienste nötig):\nPro Folie verbindlich:\n- Action-Title (<= 15 Wörter)\n- Max. 3 knappe Bullets (je max. 12 Wörter) mit (datei.md)\n- Konkreter Chart-/Layout-Vorschlag (z. B. Vorher/Nachher, Balkendiagramm, 2x2-Matrix)\n- Sprechernotiz (2–3 Sätze)\nAuf Folie 5 zwingend ein Kasten „Offene Lücken / [DATA NEEDED] / [Nicht in Quelle]“. Optional: als interaktive 5-Folien-HTML-Vorschau ausgeben oder als Gliederung für PowerPoint-Firmen-Master / M365 Copilot formatieren.`,
            desktop: `Erstelle aus dem Ghost Deck einen Corporate-Safe Render: wahlweise eine direkt in den PowerPoint-Firmen-Master / M365 Copilot übernehmbare Gliederung ODER eine offline lauffähige 5-Folien-HTML-Präsentation (max. 3 Bullets je Folie, Visual-Spec, Sprechernotizen, (datei.md) und Lücken-Kasten).`,
            ide: `Schreibe sandbox/deck-blueprint.md im Marp-Format (--- Trenner, Action-Titles, max. 3 Bullets, Visual-Spec, <!-- Notiz: ... -->, (datei.md), [DATA NEEDED]) UND/ODER erzeuge eine eigenständige sandbox/deck-preview.html mit Pfeiltasten-Navigation (ohne externe CDNs).`,
            agent: `Erzeuge sandbox/deck-blueprint.md (5 Folien, Action-Titles, max. 3 Bullets, Visual-Spec, Sprechernotizen, (datei.md), Offene Lücken). Hinweis für Export: falls \`npx @marp-team/marp-cli\` hinter Firmen-Proxy blockiert ist, nutze direkt eine eigenständige sandbox/deck-preview.html ohne externe Abhängigkeiten.`,
          },
          toolTips: {
            web: "Web-Chat: Keine fremden Shadow-IT-Websites nötig — nutze Corporate PowerPoint-Master, M365 Copilot oder ein lokales HTML-Deck.",
            desktop:
              "Desktop & Ordner: Markdown mit --- oder eine strukturierte Word-/RTF-Gliederung lässt sich sauber in deinen PowerPoint-Firmen-Master importieren.",
            ide: "IDE & Editor: Mit ‚Marp for VS Code‘ oder lokalem HTML-Export bleibt alles zu 100 % im Workspace.",
            agent: "Code-Agent: Bei Proxy-Sperre gegen npx sofort auf reines Offline-HTML-Deck ausweichen.",
          },
          expectedGoodSignals: [
            "Keine Textwüsten (max. 3 Bullets je Folie, Action-Titles <= 15 Wörter).",
            "Sprechernotizen getrennt vom Folienkörper, Quellen (datei.md) + [DATA NEEDED] sichtbar.",
          ],
          commonPitfalls: [
            "Vertrauliche Gliederungen in ungeprüfte Dritt-Tools kopiert oder ganze Reden auf die Folie gepackt.",
          ],
        },
        {
          id: "s-step-3",
          num: "03",
          title: "4-Punkte-Vorlese-Titeltest & Frischer Visual-QA-Check",
          durationMin: 10,
          instruction:
            "Mache den 4-Punkte-Vorlese-Titeltest, prüfe dein Deck in einem FRISCHEN Chat (Visual- & Fakten-QA) und validiere es unten im Output-Validator.",
          promptsByMode: {
            web: `NEUER CHAT (frischer Visual- & Storyline-QA): Prüfe mein 5-Folien-Deck streng anhand von 4 Punkten:\n1. Vorlese-Titeltest: Ergeben die 5 Action-Titles laut hintereinander vorgelesen eine lückenlose Story ohne Folienbody?\n2. Floskel- & Längen-Check: Alle Titel <= 15 Wörter, keine verbotenen Buzzwords (Synergie, transformativ, nahtlos, robust, Leverage)?\n3. Visual-QA: Gibt es überfüllte Folien (> 3 Bullets) oder fehlende Visual-Specs/Sprechernotizen?\n4. Fakten-Check: Jede Zahl mit (datei.md) belegt und Lücken als [DATA NEEDED] / [Nicht in Quelle] markiert?\nKorrigiere erkannte Mängel und gib die Endfassung für den Output-Validator aus.`,
            desktop: `Prüfe im frischen Chat alle 4 Punkte (Vorlese-Titeltest, Floskelfreiheit, Visual-Dichte & Belege gegen Knowledge Folder) und übernimm das korrigierte Deck für deinen PowerPoint-Master bzw. den Output-Validator.`,
            ide: `Prüfe sandbox/deck-blueprint.md bzw. sandbox/deck-preview.html im frischen Chat auf Vorlese-Titeltest, Floskelfreiheit, visuelles Überlaufen (Screenshot/Preview) sowie (datei.md)-Belege.`,
            agent: `Führe im frischen Kontext den 4-Punkte-Vorlese- & Visual-QA-Check auf sandbox/deck-blueprint.md durch, prüfe alle Zahlen mit verify_claim und liefere die Endfassung.`,
          },
          toolTips: {
            web: "Web-Chat: Füge die finale 5-Folien-Fassung unten in den Output-Validator ein!",
            desktop:
              "Desktop & Ordner: Die offene Lücken-Folie [DATA NEEDED] schafft sofort Glaubwürdigkeit beim Management.",
            ide: "IDE & Editor: Prüfe die finale Markdown-/HTML-Fassung auch unten im Output-Validator.",
            agent: "Code-Agent: Jede Zahl auf einer Folie lässt sich vor dem Termin gegen den Vault verifizieren.",
          },
          expectedGoodSignals: [
            "Die 5 Action-Titles ergeben laut vorgelesen eine klare SCQA-Argumentation.",
            "Output-Validator bestätigt >= 4 Folien, SCQA, Belege & Sprechernotizen.",
          ],
          commonPitfalls: [
            "Folien mit geschätzten Zahlen aufgefüllt statt [DATA NEEDED] stehen zu lassen.",
          ],
        },
      ],
      rubric: [
        {
          id: "r-pres-scqa",
          criterion: "SCQA Ghost Deck mit Action-Titles (<= 15 Wörter) besteht den Vorlese-Test",
          howToCheck: "Die 5 Titel allein erzählen den roten Faden ohne Buzzwords.",
          required: true,
        },
        {
          id: "r-pres-concise",
          criterion: "Corporate-Safe Render: max. 3 Bullets + konkrete Visual-Spec je Folie",
          howToCheck: "Sauber als HTML-Deck / M365-Master-Gliederung / Marp ohne Shadow-IT.",
          required: true,
        },
        {
          id: "r-pres-cite",
          criterion: "Zahlen mit (datei.md) belegt & Sprechernotizen getrennt formuliert",
          howToCheck: "Output-Validator findet gültige Dateinamen und Sprechernotizen.",
          required: true,
        },
        {
          id: "r-pres-gaps",
          criterion: "Offene Punkte als [DATA NEEDED] / [Nicht in Quelle] & ohne KI-Floskeln",
          howToCheck: "Keine erfundenen Daten und keine verbotenen Buzzwords.",
          required: false,
        },
      ],
    },
    {
      id: "everyday-ai",
      title: "Ziel 4 · KI im Alltag (Scrubbing → Ungespoilertes Redlining → Playbook)",
      shortLabel: GOAL_LABELS["everyday-ai"],
      badge: "PII-Scrubbing · Redlining · Stakeholder-Pushback · Compound Rule",
      audienceHint:
        "Für alle Rollen: sicheres Anonymisieren vor dem Upload, ungespoilertes Fakten-Redlining und ein persönliches 72h-Playbook.",
      durationLabel: "30 Min. Ziel-Labor",
      outcomeSummary:
        "Du lernst in 3 Min. „Scrubbing the Data Room“ (Platzhalter + Skalierungsfaktor + Code-Rechenregel für Zahlen), entlarvst versteckte Entwurfsfehler ohne Spoiler samt Stakeholder-Pushback-Simulation und nimmst dein getestetes Regelbuch + 72h-Montagsanker mit.",
      validatorPreset: "everyday-ai",
      steps: [
        {
          id: "e-step-1",
          num: "01",
          title: "„Scrubbing the Data Room“ + Notes-zu-Aktionen",
          durationMin: 10,
          instruction: `Starte mit dem 3-Min.-Anonymisierungs-Check ([BANK_A] + Faktor × 0,73) und verwandle ${everydayContextLabel} (${s1}.md, ${s2}.md, ${sRisk}.md) in ein klares Aktionsprotokoll. Wichtig: Tabellen-/CSV-Zahlen nie im Kopf schätzen lassen, sondern per Python/Code berechnen!`,
          promptsByMode: {
            web: `TEIL 1 (3-Min. „Scrubbing the Data Room“): Zeige kurz in 3 Zeilen, wie echte Projektnotizen vor einem externen Chat maskiert werden (Namen/Mandanten → [BANK_A], reale Beträge → Faktor × 0,73) + beachte die Regel: Excel-/CSV-Berechnungen IMMER per Code/Python ausführen, nie sprachlich schätzen!\n\nTEIL 2 (Aktionsprotokoll auf unseren sicheren Übungsdaten ${s1}.md, ${s2}.md, ${sRisk}.md):\n1. Zusammenfassung & Entscheidungen (max. 4 Punkte mit (datei.md))\n2. Aufgaben-Tabelle: Aufgabe | Owner | Frist (wenn fehlend: zwingend „[Noch klären]“)\n3. Risiken & Offene Fragen (Fehlendes als „[Nicht in Quelle]“). Erfinde KEINE Termine oder Namen.`,
            desktop: `Prüfe zuerst die 2 goldenen Alltagsregeln (PII maskieren mit [BANK_A] + × 0,73 vor Cloud-Upload; Excel/CSV-Zahlen stets per Python/Code rechnen). Lies dann ${s1}.md, ${s2}.md und ${sRisk}.md aus ${stage2Dir}/ bzw. deinem Knowledge Folder und erstelle das Aktionsprotokoll (Entscheidungen, Aufgaben mit Owner/Frist oder [Noch klären], Risiken mit (datei.md)).`,
            ide: `Nutze AGENTS.md sowie ${s1}.md, ${s2}.md und ${sRisk}.md im Workspace: Erstelle ein strukturiertes Aktionsprotokoll (Entscheidungen, Aufgaben-Tabelle mit Owner/Frist oder [Noch klären], Risiken mit (datei.md)-Quellen) und ergänze eine kurze Python/Code-Prüfregel für Zahlenberechnungen aus CSV/Excel.`,
            agent: `Nutze search_vault (--module ${modId}) zu ${s1}, ${s2} und ${sRisk} und erzeuge ein Aktionsprotokoll (Entscheidungen, Aufgaben mit Owner/Frist oder [Noch klären], Risiken, (datei.md)) inkl. Anonymisierungs- & Code-Rechenregel.`,
          },
          toolTips: {
            web: "Web-Chat: Erst anonymisieren ([BANK_A], × 0,73), dann einfügen — und bei Excel/CSV immer ‚Berechne via Code/Python‘ aktivieren.",
            desktop:
              "Desktop & Ordner: In Langdock Assistants oder Projects als feste Alltags-Vorlage speichern.",
            ide: "IDE & Editor: Ideal für Runbook-, ADR- und Meeting-Protokolle direkt im Repo.",
            agent: "Code-Agent: Python-Skripte rechnen Summen, Quoten und Deltas deterministisch statt geraten.",
          },
          expectedGoodSignals: [
            "Anonymisierungs-Schema ([BANK_A] + × 0,73) und Code-Rechenregel für Excel/CSV benannt.",
            "Entscheidungen, Aufgaben ([Noch klären] bei fehlender Frist) und Risiken sauber mit (datei.md) getrennt.",
          ],
          commonPitfalls: [
            "Echte Namen/Beträge in externe Chats kopiert oder KI Summen im Freitext addieren lassen.",
          ],
        },
        {
          id: "e-step-2",
          num: "02",
          title: "Ungespoilertes Redlining + Stakeholder-Pushback",
          durationMin: 10,
          instruction:
            "Lass die KI einen ungespoilerten Entwurf Satz für Satz gegen die Originaldateien redlinen (ohne ihr vorab zu verraten, wo der Fehler steckt!) und simuliere danach 2 harte Stakeholder-Rückfragen.",
          promptsByMode: {
            web: `Prüfe den folgenden Entwurf UNVOREINGENOMMEN Satz für Satz gegen unsere beigefügten Dateien und markiere jeden Satz mit [Belegt (datei.md)], [Widerspruch (datei.md)] oder [Nicht in Quelle]:\n„Laut unseren Unterlagen gilt beim Kennwert aus ${q4File} der Wert ${q4Mutated}; außerdem deckt unser Material bereits das Thema ${trapTopic} vollständig ab.“\n\nDanach wechsle in die Rolle eines skeptischen Stakeholders und stelle mir 2 harte kritische Rückfragen zu diesem Entwurf, auf die ich vor dem Versand eine belastbare Antwort brauche.`,
            desktop: `Prüfe gemäß deinen Leitplanken (Faktenprüfung-Skill in ${stage2Dir}/ bzw. Assistant Instructions) den folgenden Entwurf Satz für Satz gegen die Quelldateien (Markierung: Belegt / Widerspruch / Nicht in Quelle): „Der Kennwert aus ${q4File} liegt bei ${q4Mutated}, und ${trapTopic} ist abgedeckt.“ Simuliere danach 2 kritische Stakeholder-Rückfragen.`,
            ide: `Prüfe gegen _index.md und die Quelldateien im aktuellen Workspace einzeln mit Belegt / Widerspruch / Nicht in Quelle: (1) „In ${q4File} gilt ${q4Mutated}“, (2) „Unser Material deckt ${trapTopic} ab“. Formuliere anschließend 2 kritische Rückfragen eines skeptischen Stakeholders.`,
            agent: `Rufe verify_claim (--module ${modId}) ungespoilert für diese zwei Behauptungen auf: (1) „In ${q4File} gilt der Wert ${q4Mutated}“, (2) „${trapTopic} ist in unseren Dokumenten enthalten“. Dokumentiere das Redlining und ergänze 2 skeptische Stakeholder-Rückfragen.`,
          },
          toolTips: {
            web: "Web-Chat: Nutze parallel unten das „Live-Suche & Faktenprüfer“-Labor direkt im Browser!",
            desktop:
              "Desktop & Ordner: So prüfst du Entwürfe von Kolleg:innen oder eigene Mails vor dem Versand.",
            ide: "IDE & Editor: Hilft auch beim Abgleich von Doku vs. echtem Code/Konfiguration.",
            agent: "Code-Agent: verify_claim prüft Zahlen- und Negationswidersprüche direkt gegen den Korpus.",
          },
          expectedGoodSignals: [
            `Soll-Abgleich für dich (nicht in den Prompt kopieren!): ${q4HumanCheckNote} — die KI muss diesen Wert treu an der vorliegenden Datei messen bzw. bei Original-Korpus als Widerspruch erkennen.`,
            `„${trapTopic}“ wird als [Nicht in Quelle] entlarvt und 2 harte Stakeholder-Rückfragen werden gestellt.`,
          ],
          commonPitfalls: [
            "Den erwarteten Lösungswert schon im Prompt verraten — dann testest du nur Nachplappern statt echtem Redlining.",
          ],
        },
        {
          id: "e-step-3",
          num: "03",
          title: "Compound Playbook + 1-Task-72h-Montagsanker",
          durationMin: 10,
          isActionStep: true,
          actionTargetId: "output-validator-section",
          instruction:
            "Prüfe dein Aktionsprotokoll im Output-Validator, baue darunter in der Regel-Werkbank deine Hausregel (AGENTS.md / Assistant Instructions) und lege genau 1 konkreten Montags-Task für die nächsten 72 Stunden fest.",
          promptsByMode: {
            web: "1) Füge dein Aktionsprotokoll unten in den Output-Validator ein.\n2) Erstelle in der Regel-Werkbank deine dauerhaften Assistant-/Custom Instructions inkl. Test-Fangfrage.\n3) Definiere deinen 72h-Montagsanker: WELCHE eine wiederkehrende Aufgabe ab Montagmorgen erledigst du zuerst mit Anonymisierung + diesem Regelbuch?",
            desktop:
              "Prüfe dein Ergebnis unten im Output-Validator, exportiere dein Takeaway-Kit für deinen Projektordner bzw. Langdock Assistant und notiere dir genau 1 konkreten 72h-Montagsanker.",
            ide: "Prüfe dein Ergebnis unten im Output-Validator, sichere deine getestete AGENTS.md über die Regel-Werkbank und halte deinen 1. konkreten 72h-Anwendungsfall fest.",
            agent:
              "Prüfe dein Ergebnis unten im Output-Validator, sichere deine getestete AGENTS.md + Fangfrage als Takeaway-Kit und lege deinen 72h-Montagsanker fest.",
          },
          toolTips: {
            web: "Web-Chat: Wann KI NICHT nutzen? Bei unanonymisierten Kundendaten, Personaldaten oder unklaren Verträgen im offenen Chat!",
            desktop:
              "Desktop & Ordner: Achte auf die ‚Lethal Trifecta‘ (private Daten + fremder Input + Außenwirkung nie unkontrolliert kombinieren).",
            ide: "IDE & Editor: Vertrauliche Dateien immer per .gitignore / Ignore-Regeln schützen.",
            agent: "Code-Agent: Datenschutz-Regel Nr. 1: Nie echte Kundendaten an externe Modelle senden.",
          },
          expectedGoodSignals: [
            "Output-Validator + 4-Säulen-Regelbuch beide grün.",
            "Takeaway-Kit heruntergeladen und genau 1 konkreter 72h-Montagsanker benannt.",
          ],
          commonPitfalls: [
            "Zu viel auf einmal vornehmen statt genau 1 Aufgabe innerhalb von 72 Stunden wirklich umzusetzen.",
          ],
        },
      ],
      rubric: [
        {
          id: "r-day-actions",
          criterion: "Scrubbing-Schema ([BANK_A] + × 0,73), Code-Rechenregel & strukturiertes Protokoll",
          howToCheck: "Output-Validator bestätigt alle Struktur-Blöcke und klare Rollen/Fristen.",
          required: true,
        },
        {
          id: "r-day-gaps",
          criterion: "Fehlende Zuständigkeiten oder Fristen als [Noch klären] markiert",
          howToCheck: "Keine erfundenen Namen oder Termine im Text.",
          required: true,
        },
        {
          id: "r-day-factcheck",
          criterion: "Ungespoilertes Redlining & Stakeholder-Pushback durchgeführt",
          howToCheck: "Entwurfsfehler + Fangfrage ohne vorherigen Lösungshinweis mit (datei.md) aufgedeckt.",
          required: true,
        },
        {
          id: "r-day-rulebook",
          criterion: "Compound Playbook (AGENTS.md / Assistant) + 72h-Montagsanker gesichert",
          howToCheck: "Regel-Werkbank zeigt 4/4 Säulen erfüllt und 1 Startaufgabe ist gewählt.",
          required: false,
        },
      ],
    },
  ];
}
