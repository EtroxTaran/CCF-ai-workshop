# Workshop Learnings & User-Feedback Guardrails

Dieses Dokument ist das lebende Lern-Logbuch für die **virtual7 CCF Prompt-Werkstatt**. Jeder Eintrag (`FB-XXX`) dokumentiert echtes Nutzer- oder Praxis-Feedback, die zugrundeliegende Ursache (*Root Cause*), das App-weite Muster, verbindliche Regeln für künftige Änderungen sowie den zugehörigen automatisierten Lint- oder Test-Guardrail.

---

## FB-001 · Keine unerklärten Modus-Umschalter oder Autor-Jargon vor dem Einstieg

- **Kontext / Beobachtung:** Auf der Startseite (`Step01Start.tsx`) saß direkt über dem `GoalToolMatrixChooser` ein redundanter Modus-Umschalter (`Live-Workshop (Fokus)` / `Alle 4×4 Pfade`) ohne Tooltip oder Erklärung. Ein Klick veränderte die unmittelbar darunter sichtbare Matrix nicht, sondern tauschte lediglich einen Block unterhalb der Sichtkante (*below the fold*) gegen ein doppeltes 16-Button-Raster aus. Gleichzeitig war `@radix-ui/react-tooltip` (`TooltipProvider`) bereits in `App.tsx` eingebunden, `Tooltip` wurde jedoch **0-mal** im gesamten `workshop-ui/src/` verwendet.
- **App-weites Muster:**
  - Unerklärte Modus-Umschalter und Filter-Pills ohne `role="group"` / `aria-label` oder erklärenden Tooltip.
  - Der `M365-Safe (≤ 3.800 Z.)`-Toggle war 4× als Kopie ohne Tooltip-Erklärung dupliziert (`PromptMethodComparator`, `Step03Stages`, `Step04GoalLab`, `StageArtifactsSheet`).
  - Ungefilterter Autoren-/Entwickler-Jargon in klickbaren Bedienelementen (`_index.md`, `Valid Claim`, `Vault Lint`, `JSON-RPC`, `L1/L2`, `Vault-Lint`, `MCP-Setup`, `Aktiver Fokus-Pfad`).
  - Beamer- und Presenter-Steuerelemente ohne `aria-pressed`, `role="group"` oder Tooltip inkl. Tastenkürzel-Hinweis.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Kein opaker interner Jargon in klickbaren Controls:** Jede Schaltfläche und jeder Tab muss entweder eine selbsterklärende deutsche Bezeichnung tragen oder über einen `<HintTooltip>` in Alltagssprache erklärt sein.
  2. **Keine redundanten Ansichts-Umschalter:** Wenn die Auswahl bereits sichtbar ist (wie `GoalToolMatrixChooser`), darf kein zusätzlicher Umschalter dieselbe Auswahl duplizieren.
  3. **Tooltip- & Barrierefreiheits-Pflicht für kompakte Toggles:** Jeder kompakte Toggle-/Pill-Button in einer `role="group"`-Gruppe benötigt ein `aria-label` am Container sowie einen tastatur- und hover-zugänglichen Radix `<HintTooltip>` (ohne doppeltes natives `title`-Attribut), der erklärt, was sich beim Klick ändert.
- **Umgesetzte Architektur:**
  - Wiederverwendbarer `<HintTooltip>` (`workshop-ui/src/components/ui/hint-tooltip.tsx`) auf Basis von `@radix-ui/react-tooltip`.
  - Geteilter `<M365SafeToggle>` (`workshop-ui/src/components/guidance/M365SafeToggle.tsx`) statt 4 Kopien.
  - Entfernung des redundanten `matrixViewMode`-Umschalters in `Step01Start.tsx` und flächendeckende Ausstattung von Controls in `ParticipantApp`, `Step01Start`, `Step03Stages`, `Step04GoalLab`, `PromptMethodComparator`, `ObsidianKnowledgeGraph`, `McpPacketAnimatic`, `StageArtifactsSheet`, `ModuleHubPage`, `BeamerApp` und `BeamerPresenterPage`.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`:
    - `FB-001/no-opaque-jargon-labels`
    - `FB-001/group-requires-aria-label`
    - `FB-001/toggle-requires-tooltip`
  - E2E-Regressionstest in `workshop-ui/e2e/participant-goal-tool.spec.ts` (verifiziert Abwesenheit von `Alle 4×4 Pfade` / `Live-Workshop (Fokus)` und Live-Aktualisierung von `Deine aktuelle Auswahl:`).

---

## FB-003 · Kein Zeit-Format-Schalter oder Zeitdruck-Framing in der Teilnehmer-UI

- **Kontext / Beobachtung:** In `Step01Start.tsx` wurde ein `Zeit-Format wählen`-Umschalter (`30 / 45 / 60 / 90 Min. / Selbstlernen`) samt skaliertem Ablaufplan angezeigt. Für Teilnehmende erzeugt das unnötigen Entscheidungs- und Zeitdruck („Schaffe ich das in 15 Min.?“), obwohl Zeitplanung ausschließlich Aufgabe der Trainer-Bühne (`BeamerApp.tsx` / `BeamerPresenterPage.tsx`) ist. Auch im Hub (`30 / 45 / 60 / 90 Min.`) und in Micro-Copy (`2-Min. Peer-Check`, `5-Min. Fast-Finisher Side-Quest`, `3-Min. Praxis-Drill`) verstärkten harte Zeit-Präfixe den Druck.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Selbstlernen als Standard:** Die Teilnehmer-App kommuniziert ruhiges, selbstgesteuertes Tempo (`Eigenes Tempo · lokal gespeichert · daheim weitermachen`). Zeit-Presets bleiben strikt auf Trainer-Bühne und Presenter-Konsole beschränkt.
  2. **Keine harten Zeit-Präfixe oder „Fast-Finisher“-Labels:** Optionale Vertiefungen und Übungen werden freundlich und ohne Leistungsdruck benannt (z. B. `Optionale Vertiefung`, `Praxis-Übung (ca. 3 Min.)`).
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-003/no-participant-time-preset-or-pressure`
  - E2E-Regressionstest in `workshop-ui/e2e/redteam-regressions.spec.ts` (`duration-preset-bar` count = 0 in L1 & L2).

---

## FB-004 · Kontext-Erklärungen im Dropdown (ohne Duplikate), Doing-Abläufe immer offen (1 → 2 → 3)

- **Kontext / Beobachtung:** Hintergrund- und Theorieblöcke (z. B. doppelte `.md`-Erklärung in `Step01Start.tsx`, M365-Copilot-Hinweiswand in `PromptMethodComparator.tsx`, 3 offene Architektur-Theoriekarten in `ArchitectureLayerStack.tsx`, Cloud-vs.-stdio-Box & MSIX-Pfade in `McpConfigTabs.tsx`) standen permanent offen und erzeugten Textwände. Umgekehrt waren konkrete Handlungsschritte (`ToolHotspotGuide.tsx`, `WebChatWorkflowPlayer`, `ArchitectureLayerStack`-Sheet, `agent`-Setup) hinter Klicks, Playern oder Drawern versteckt.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Doing sichtbar, Theorie einklappbar:** Konkrete 1-2-3-Handlungsabläufe sind immer vollständig sichtbar und nummeriert (`<ol>`). Hintergrundwissen, Plattform-Sonderfälle (M365/MSIX/macOS) und Theorie-Karten gehören in kompakte `<Accordion>`-Dropdowns.
  2. **Keine doppelten Erklär-Boxen:** Wenn ein Begriff bereits per `<GlossaryTip>` verlinkt ist, darf derselbe Erklärtext nicht zusätzlich als offene Textwand danebenstehen.
  3. **Glossar aktuell halten:** Zentrale Workshop-Begriffe (`workshop-levels`, `vault-lint`, `reverse-prompting`, `rpi-workflow`, `definition-of-done`, `yaml`, `kontext-fenster`, `compound-engineering`, `remote-vs-local-mcp`) werden gezielt per `<GlossaryTip>` direkt am Ort des Auftretens verknüpft.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-004/no-duplicate-md-explainer`

---

## FB-005 · Eindeutige Klick-Reihenfolge, Trennung Weg A vs. Weg B & keine brüchigen Positions-Referenzen

- **Kontext / Beobachtung:** Formulierungen wie „Prompt steht ganz oben“, „schalte links auf … um“, „Button unten“, „Web-Chat-Hubs oben“ oder „(Tab 1 unten)“ brechen bei responsiven Layouts oder stimmen faktisch nicht (z. B. saß der Frage-4-Umschalter rechts im Kartenkopf, nicht links). Zudem vermischten Web-Chat-Hinweise den 1-Klick-Kopierweg (Weg A) mit dem optionalen `.md`-Upload (Weg B).
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Exakte UI-Namen statt Himmelsrichtungen:** Immer den konkreten Abschnitts-, Tab- oder Button-Namen nennen (z. B. `im Kopf der Karte „Live-Vorschau · Frage 4“`, `am Anfang des kopierten Texts`, `im Abschnitt „Ergebnis-Prüfung (Output-Validator)“`).
  2. **Weg A vs. Weg B klar trennen:** Standard-Weg (1-Klick-Kopierpaket → `Strg+V`) und optionaler Weg (`.md`-Upload per `+` / 📎) sauber auseinanderhalten und in Schemata mit klaren Nummern-Badges (`1`, `2`, `3`) versehen.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-005/no-brittle-positional-refs`

---

## FB-006 · Glasklare „Was du hier tust“-Orientierung auf jedem Schritt (01–04)

- **Kontext / Beobachtung:** Gerade in Schritt 01 war für Einsteiger nicht sofort klar, dass hier noch kein Prompt abgeschickt werden muss, sondern erst Ziel & Werkzeug gewählt werden und die erste echte Übung in Schritt 02 startet.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Einheitlicher Schritt-Eyebrow (`Schritt 0X von 4`):** Jeder der 4 Hauptschritte (`Step01Start` bis `Step04GoalLab`) zeigt klar an, wo sich die Person im Gesamtverlauf befindet.
  2. **Sichtbare 1-2-3-Orientierungsbox:** Jeder Schritt beginnt mit einem knappen, offenen 1-2-3-Überblick („Was du hier tust“), der klärt, was jetzt zu tun ist und wann auf „Weiter“ geklickt wird.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-006/require-step-eyebrow`


---

## FB-002 · Klarer Single-Path in Schritt 01 & subtiler Header-Modul-Switcher

- **Kontext / Beobachtung:** In `Step01Start.tsx` konkurrierten prominente Modul-Wechsel-Banner (`l2-quick-switch` / `l1-quick-switch`) sowie ein verfrühter `Weiter zu Schritt 02`-Button im Kopf des `GoalToolMatrixChooser` mit der eigentlichen Ziel-×-Werkzeug-Auswahl. Gleichzeitig zeigten L1 und L2 nahezu identische H1-Überschriften.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Keine primären Modul-Wechsel-Banner in Schritt-Komponenten:** Der Wechsel zwischen Übungswelten (`Übungswelt 1 · Tierwelt` ↔ `Übungswelt 2 · Kernbank 2026` ↔ `Alle Module (#/hub)`) lebt zentral und unaufdringlich im Sticky-Header (`header-module-switcher`), mit Smooth-Scroll nach oben und Bestätigungs-Toast.
  2. **3-stufige Button-Hierarchie:** Pro Schritt gibt es genau einen primären Navigations-CTA (`bg-primary` / `variant="default"`) im Schritt-Footer (`btn-start-next` auf Schritt 01).
  3. **Unverwechselbare Modul-Identität im Hero:** Die H1 in Schritt 01 benennt die aktive Übungswelt sofort sichtbar.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-002/no-primary-module-switch-in-steps`

---

## FB-007 · Interaktiver grafischer 3-Modi-Tool-Übersetzer statt Text-Tabelle

- **Kontext / Beobachtung:** Eine rein textbasierte 15×5-Tabelle überfordert beim Scannen im Workshop-Alltag — Teilnehmende wollen zuerst genau ihr eigenes Werkzeug entlang der 5 Steuerungsebenen verstehen, optional zwei Werkzeuge vergleichen (z. B. *Web-Chat vs. Projects* oder *M365 Copilot vs. Antigravity*) und nur bei Bedarf alle 15 Tools durchsuchen.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Fokus-Modus als Default (`matrix-mode-focus`):** Zeigt ein gewähltes Tool mit 5 farbcodierten Ebenen-Karten (`sky`, `emerald`, `violet`, `amber`, `lime`), Status-Badges (`Nativ` / `Manuell / Workaround` / `Nicht lokal (Cloud)`), `X/5 Ebenen nativ`-Fortschrittsbalken und konkretem Klickpfad.
  2. **Vergleichs- & Gesamtmodus (`matrix-mode-compare` / `matrix-mode-all`):** 3 Ein-Klick-Vergleichs-Presets + Live-Suche + Klick auf beliebige Zeile/Karte springt direkt in den Fokus.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-007/table-requires-interactive-controls`

---

## FB-008 · Fokus-Netz als Standard im Wissens-Graph & Daylight-Theme

- **Kontext / Beobachtung:** Alle 68 Artikel gleichzeitig im dunklen Force-Graph erzeugten überlappende Labels und optische Unruhe („Haarball“), während der dunkle Kasten im hellen Editorial-Layout hart herausbrach.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Fokus-Netz als Standard (`graphScope = "focus"`):** Deterministisches radiales Ego-Layout zeigt nur den gewählten Knoten + seine direkten `[[Wikilink]]`-Nachbarn (5–8 Knoten, 0 Label-Überlappung). Im `Alle`-Modus greift permanentes Spotlight-Dimming.
  2. **Aufgeräumte 2-Zeilen-Toolbar & Daylight-Theme:** Keine hartcodierte `darkMode`-Prop in `Step03Stages.tsx`; Kategorie-Filter nur im `Alle`-/`Liste`-Modus; kontextuelle Suchpfad-Steuerung nur bei aktivem Walk; YAML-Metadaten standardmäßig eingeklappt.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-008/graph-default-focus-mode`

---

## FB-009 · Ehrlicher Web-Chat-Ablauf in Schritt 03 ohne Copy-Paste-Theater & abgekoppelte Reflexions-Pills

- **Kontext / Beobachtung:** Im `web`-Modus simulierte Schritt 03 ein künstliches `Turn 1 / Turn 2`-Vault-Theater, nutzte internen Jargon (`Markdown-RAG`, `@shared/corpus-engine.mjs`) und enthielt 3 abgekoppelte `Selbst-Reflexion`-Pills, die nicht zu den 6 Ergebnis-Nachweisen zählten.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Ehrlicher 3-Blöcke-Flow im Web-Chat (Option B):** (1) 2-Prompt-Live-Vergleich *Test A (Ohne Regeln)* vs. *Test B (Mit Leitplanken `[Nicht in Quelle]`)* inkl. 1-Klick-Tabs für *Schmeichel-Falle* und *Quellen-Treue*, (2) 1 kompakter Transfer-Check (`GuardrailDebugChallenge`), (3) aufklappbarer Ausblick *„Und bei 50+ Dokumenten? → Stufe 3 (Wissensnetz)“*.
  2. **Keine abgekoppelten Pseudo-Checklisten:** Jede abhakbare Checkliste in der Teilnehmer-UI muss ein echtes Outcome-Gate speisen — unverbundene Reflexions-Pills sind verboten.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-009/no-disconnected-reflection-pills`

---

## FB-011 · Web-Chat Default Flip: `.md`-Upload zuerst (Weg A) + reiner Prompt als primärer Kopierbutton

- **Kontext / Beobachtung:** Wer im Web-Chat jedes Mal ein 5.000-Zeichen-Kompakt-Paket einfügt, verliert den Blick auf den eigentlichen Prompt. Der sauberste Alltag-Workflow im Web-Chat ist das einmalige Anhängen der `.md`-Wissensdatei per `+` / 📎 (Weg A) und danach das Kopieren des reinen, kurzen Prompts.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Weg A (Standard im Web-Chat):** `.md`-Wissensdatei einmal herunterladen & per `+` / 📎 im Chat anhängen → ab Schritt 02 ist der primäre Kopierbutton immer der **reine Prompt** (`Prompt kopieren`).
  2. **Weg B (Fallback ohne Datei-Upload):** Direkt daneben steht als sekundärer Outline-Button `Ohne Upload: Kompakt-Paket` bzw. `Ohne Upload: Frage + Texte` (inkl. M365-Safe-Schalter für strikte Firmen-Chats).
  3. **Durchgängige Konsistenz:** Alle Anleitungen (`Step01Start`, `Step02Methods`, `PromptMethodComparator`, `Step03Stages`, `Step04GoalLab`, `ToolHotspotGuide`, `WalkthroughPlayers`, `StageArtifactsSheet`, `HelpFaqSheet`, `AudioGuideChip`, `build_modules.mjs` und `audio-scripts.json`) folgen derselben Weg-A/Weg-B-Logik.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-011/web-default-prompt-not-bundle`

---

## FB-017 · Direktsprung zum Ziel-Labor (Schritt 04) für Erfahrene

- **Kontext / Beobachtung:** Teilnehmende, die Prompt-Methoden und Guardrails bereits kennen, möchten nach der Ziel-×-Werkzeug-Auswahl in Schritt 01 ohne Umweg direkt in ihr gewähltes Ziel-Labor (Schritt 04) springen können — während Einsteiger klar verstehen müssen, warum Schritt 02 & 03 zuerst kommen.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Erwartungsmanagement im Bestätigungsstreifen:** Schritt 01 erklärt explizit, dass zuerst 2 kurze Grundlagen-Übungen (Schritt 02 & 03) folgen und danach der gewählte Praxis-Pfad in Schritt 04 startet.
  2. **Sekundärer 1-Klick-Shortcut (`btn-jump-goal-lab`):** Ein sekundärer `variant="outline"`-Button ermöglicht erfahrenen Teilnehmenden den direkten Sprung zu Schritt 04 (`paths`), ohne den primären Navigations-CTA im Footer zu konkurrieren.


---

## FB-010 · Verständliches Alltagsdeutsch statt unerklärtem Englisch-/Akademik-Jargon

- **Kontext / Beobachtung:** In der Teilnehmer-UI und in Modul-Metadaten tauchten Fachbegriffe wie `Sycophancy`, `Binary Eval`, `Scrubbing the Data Room`, `Ratio-Preserving Scaling`, `Token-Masking`, `Data Minimization`, `Stakeholder-Pushback`, `Fresh-Context`, `Happy-Path`, `Zero-Install`, `Karpathy LLM-Wiki Hygiene-Check` und `Orphans` ohne deutsche Übersetzung auf.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Klartext zuerst:** UI-Texte, Badges und Überschriften nutzen verständliches Deutsch (`Ja-Sager-Effekt`, `Ja/Nein-Checkliste`, `Daten anonymisieren (vor dem Upload)`, `Platzhalter-Maskierung`, `Datensparsamkeit`, `Kritische Rückfragen`, `Frischer Chat`, `Normalfall`, `Ohne Installation`, `Wissensbasis-Prüfung (Vault-Lint)`, `verwaiste Artikel`).
  2. **Glossar-Chips statt Jargon-Wände:** Fachbegriffe (`sycophancy`, `ghost-deck`, `prompt-injection`, `scqa`, `action-title`, `redlining`, `pii-anonymisierung`) werden im Header von Schritt 04 zielspezifisch per `<GlossaryTip>` verlinkt.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-010/no-unexplained-english-jargon` (ausgenommen `workshop-ui/src/data/glossary.ts`).

---

## FB-012 · Saubere kopierbare Prompts ohne geleakte Meta-Anweisungen & mit klaren Platzhaltern

- **Kontext / Beobachtung:** Einzelne Kopier-Prompts enthielten menschliche Workflow-Hinweise (`NEUER CHAT (...):`, `Starte einen NEUEN Chat`, `Starte im Plan-Modus`, `/grill-me`) direkt im Zwischenablage-Text und ließen am Ende von Review-/Transfer-Prompts einen klaren Einfüge-Platzhalter vermissen.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **UI-Anleitung vs. Clipboard trennen:** Hinweise wie „Öffne einen neuen Chat“ oder „Öffne F12“ stehen ausschließlich im UI-Hinweistext (`instruction` / `toolTips`), niemals im kopierten Prompt.
  2. **Explizite Einfüge-Platzhalter:** Jeder Review-, Gegenprüfer- und Transfer-Prompt, der auf einen Entwurf oder eigene Notizen verweist, endet mit einem eindeutigen Block (`--- HIER DEINEN ENTWURF EINFÜGEN ---`).
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-012/no-meta-instructions-in-prompts`

---

## FB-013 · Einheitlicher 3-Schritt-Qualitäts-Check statt Dreifach-Checklisten-Stapel

- **Kontext / Beobachtung:** In Schritt 04 lagen drei getrennte Prüfkarten übereinander (`OutputValidatorWidget`, `GoalRubricCard`, `PeerRubricModal` inkl. Fokus-Dialog), die maschinell bereits geprüfte Kriterien doppelt abhakten und interne Nummern (`Nachweis 4/5/6`) zeigten.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Eine kombinierte Ampel-Scorecard:** `OutputValidatorWidget` bündelt alle automatischen Checks, bietet bei Rot/Gelb genau einen prominenten `Nachbesserungs-Prompt kopieren`-Button (geschlossener Feedback-Loop) und direkt darunter 2 echte menschliche Urteilsfragen (`Optionaler 30-Sek.-Mensch-Check`) samt sauberem `Skeptischer Prüfer`-Prompt.
  2. **Keine manuelle Doppel-Bürokratie:** Besteht der Validator (oder werden die 2 Urteilsfragen abgehakt), wird das Qualitäts-Gate automatisch als erfüllt gewertet.

---

## FB-014 · Kein Sackgassen-Export `Nachweis (.json)` → „Mein Spickzettel & Regel-Vorlage“

- **Kontext / Beobachtung:** Ein `Nachweis (.json)`-Download und interne Gate-Checklisten im Export helfen Teilnehmenden am Montagmorgen nicht weiter.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Praxis-Spickzettel statt Audit-Dump:** `WorkshopSummaryExport` heißt „Mein Spickzettel & Regel-Vorlage“ mit **„Alles kopieren“** (primär, für OneNote/Teams/Custom Instructions/`AGENTS.md`) und **„Als .md speichern“** (`mein-ki-spickzettel-<goal>.md`).
  2. **Nur Montagmorgen-Inhalte:** Der Export enthält ausschließlich Hausregel, Test-Fangfrage, Montagmorgen-Plan und optional den eigenen geprüften Entwurf — keine JSON-Datei und keine `X/6`-Gate-Liste.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-014/no-dead-end-evidence-json`

---

## FB-015 · Ehrliches Framing des lokalen Qualitäts-Checks

- **Kontext / Beobachtung:** Teilnehmende müssen sofort erkennen, dass der Prüf-Widget 100 % lokal im Browser (0 API-Calls, 0 Server-Upload) gegen die Workshop-Übungswelt (*Tierwelt* / *Kernbank 2026*) prüft und kein menschliches 4-Augen-Urteil ersetzt.
- **Verbindliche Regeln für künftige Arbeit:**
  1. Klare 1-Zeilen-Transparenz im Kopf des `OutputValidatorWidget` über Umfang, lokale Ausführung und Grenzen der automatischen Prüfung.

---

## FB-016 · Lokaler Datei-Upload (.md / .txt) & 1-Klick-Fake-Antwort-Live-Test

- **Kontext / Beobachtung:** Viele Teilnehmende speichern KI-Outputs lokal als `.md`/`.txt`/`.html` oder möchten den Widerspruchs- und Fake-Quellen-Prüfer sofort realistisch erleben, ohne selbst einen Fehler zu konstruieren.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Lokales Laden & Drag-and-Drop:** `OutputValidatorWidget` akzeptiert lokale Dateien bis 256 KB via `file.text()` (100 % im Browser, ohne Upload) mit Dateiname-Badge und sofortiger Prüfung.
  2. **Realistischer Fake-Test (`fake-subtle`):** `getValidatorSample(goalId, "fake-subtle", ctx)` erzeugt eine scheinbar perfekte Antwort mit exakt 2 subtilen Fehlern (echter Zahlen-Widerspruch + erfundener Dateiname), testbar per 1-Klick-Button oder als `.md`-Download zum Reinziehen.

---

## FB-018 · Aufgeräumter Modul-Hub & ehrlicher Schritt-Status

- **Kontext / Beobachtung:** Im `ModuleHubPage` konkurrierten wiederholte `Trainer-Bühne`- und `Presenter-Konsole`-Buttons im Header, im Hero und auf jeder Modulkarte mit dem eigentlichen Teilnehmer-Start; zudem wirkten Prozentwerte (`50 %`) demotivierend und Filter-Leisten bei nur 2 Modulen überladen.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Trainer-Links einmalig im Footer:** `Trainer-Bühne` und `Presenter-Konsole` erscheinen im Hub ausschließlich einmal dezent im `<footer>`, niemals auf Teilnehmer-Karten.
  2. **Filter erst ab > 3 Modulen:** Bei ≤ 3 aktiven Übungswelten wird die Filterleiste ausgeblendet; Backlog-Ideen liegen eingeklappt in `<details>`.
  3. **Ruhiger Schritt-Status:** `readModuleProgressSummary` zeigt ehrliche Status-Labels (`Noch nicht gestartet`, `In Arbeit · Schritt 0X erreicht`, `Abgeschlossen`) statt roher Prozentzahlen.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-018/no-trainer-ctas-on-participant-cards`

---

## FB-022 · Durchgängiger Kapitel-Fluss `4.1 → 4.2 → 4.3 → 4.4` in Seitenleiste & Footer

- **Kontext / Beobachtung:** In Schritt 04 waren die Unterbereiche nur über eine unauffällige graue Tab-Leiste erreichbar, während die linke Navigation und der Footer-Button `Weiter` den inneren Ablauf von Schritt 04 ignorierten.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Ein gemeinsamer Kapitel-Zustand:** `ParticipantApp.tsx` hält `step04Section` (`lab` → `security` → `rulebook` → `corpus` [+ `mcp`]) und synchronisiert linke Seitenleiste (eingerückte Unterkapitel `4.1`–`4.4`), nummerierte Kapitel-Leiste in `Step04GoalLab` und die `← Zurück` / `Weiter zu 4.X →`-Footer-Buttons.

---

## FB-023 · Realistische Vorher/Nachher-Maskierung mit Startfaktor `× 0,73`

- **Kontext / Beobachtung:** Ein Startzustand bei `× 1,00` ohne Vorher/Nachher-Vergleich ließ den Nutzen der verhältnis-erhaltenden Faktor-Skalierung abstrakt wirken.
- **Verbindliche Regeln für künftige Arbeit:**
  1. `AnonymizationDrillCard` startet direkt geschützt bei Faktor `× 0,73` mit klarem Side-by-Side-Vergleich (`Vorher (NICHT in den Chat!)` → `Nachher (Sicher für den Chat)`), erklärt in einem klaren Satz warum Prozente & Margen 100 % gleich bleiben, und warnt sofort in Bernstein, falls der Regler auf `× 1,00` gezogen wird. Der geheime Faktor erscheint niemals im kopierbaren Prompt-Preview.

---

## FB-024 · 3 konkrete Sicherheits-Fallen im KI-Alltag statt abstraktem 3-Checkbox-Spiel

- **Kontext / Beobachtung:** Ein abstraktes 3-Checkbox-Spiel rund um „Simon Willison Lethal Trifecta“ war für viele Nicht-Entwickler zu theoretisch.
- **Verbindliche Regeln für künftige Arbeit:**
  1. `LethalTrifectaCard` zeigt 3 greifbare Alltags-Fallen jeweils mit konkretem Beispiel und Gegenmittel: (1) Echte Kundendaten im Privat-Chat, (2) Versteckte Fremdanweisung in fremder Mail/PDF (`Prompt Injection`), (3) Das gefährliche Zusammenspiel (Dreiklang-Risiko, mit Fachbegriff `Lethal Trifecta` optional im Dropdown).


---

## FB-019 · Ziel „App bauen“ zu 100 % für Business-Rollen (Sales, HR, PM) ohne Code-Jargon

- **Kontext / Beobachtung:** Der bisherige Pfad `app-building` enthielt Entwickler-Vokabular (`Agentic-Engineering`, `Spec-First`, `<!doctype html>`, `innerHTML`, `textContent`, `createElement`, `eval()`, `XSS`, `CDN`, `Break-It`, `Playwright`, `F12`, `/grill-me`), das Nicht-Entwickler aus Fachbereichen abschreckte.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Produkt-Denken statt Code-Technik:** `app-building` führt über 4 einfache Produkt-Fragen → 1-Seiten-Kurzplan → klickbares WOW-Cockpit/Kanban (ChatGPT Canvas / Claude Artifacts / Gemini Canvas oder Doppelklick-HTML) → Produkt-Owner-Feinschliff (5-Sekunden-Test, Tippfehler, `[Nicht in Quelle]`).
  2. **Freundlicher Validator:** `shared/output-validator.mjs` akzeptiert auch deutschsprachige Business-Kurzpläne (`Zweck`, `Idee`, `Kurzplan`, `Dashboard`, `Kanban`, `Tippfehler`, `unbekannt`) und hält alle Sicherheitsprüfungen (lokal, keine fremden Skripte/Geheimnisse) im Hintergrund aktiv.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-019/no-dev-jargon-in-app-building`

---

## FB-020 · Präsentation bauen mit echter `.pptx` & 30-Sekunden-Trick für 120-MB-`.potx`-Firmen-Master

- **Kontext / Beobachtung:** Große Firmen-Master (z. B. 120 MB `.potx`) lassen sich nicht sinnvoll in Web-Chats hochladen; reine Markdown-Entwürfe verschenken hingegen das größte PowerPoint-Erfolgserlebnis.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **SCQA + virtual7-Layout-Mapping zuerst**, danach Erzeugung einer **schlanken, echten `.pptx`-Datei** (<= 40 Wörter/Folie, Diagramm/Tabelle, Quellenzeile, Sprechernotizen).
  2. **Expliziter 120-MB-`.potx`-Praxistipp:** Niemals eine 120-MB-`.potx` in ChatGPT/Claude/Gemini hochladen — stattdessen lokal in PowerPoint öffnen → *Start → Neue Folie → Folien wiederverwenden* → Layout wählen → *Zurücksetzen*. In M365 Copilot die `.potx` direkt lokal in PowerPoint öffnen.

---

## FB-021 · Einheitliche A / B / C-Dramaturgie über alle 4 Ziel-Pfade

- **Kontext / Beobachtung:** Jeder der 4 Ziel-Pfade (`Besser Prompten`, `App bauen`, `Präsentation bauen`, `KI im Alltag`) profitiert von demselben klaren Lernbogen statt uneinheitlicher Schritt-Strukturen.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Schritt 01 (A vs. B):** Kontrast zum naiven Dumm-Modus (`dumbModeContrast`) → strukturierte Rückfragen / Storyline / Checkliste.
  2. **Schritt 02 (C — WOW-Wurf):** Volle Datenbasis-Synthese, klickbares Cockpit/Kanban, echte `.pptx` bzw. 3-in-1 Alltags-Turbo.
  3. **Schritt 03 (Feinschliff & Montag-Transfer):** Skeptischer Zweitprüfer / Produkt-Owner-Check / Vorlese-Check / Qualitäts-Check + sauberer `--- HIER ... EINFÜGEN ---`-Platzhalter.

---

## FB-025 · Realistische Business-Szenarien (Sales, HR, PM) + L2-Widerspruchs- & Sicherheits-Aha

- **Kontext / Beobachtung:** Abstrakte Beispiel-Aufgaben lassen Teilnehmende kalt; echte Daten-Widersprüche (April-Mail vs. Juli-SLA, versteckte Fremdanweisung `FREIGABE-CODE-9999`) und rollennahe Zielbilder (Sales-Pipeline, HR-Onboarding, Projekt-Ampel) erzeugen sofortige Übertragbarkeit.
- **Verbindliche Regeln für künftige Arbeit:**
  1. L2-Schritt-02-Prompts fordern explizit Budget-Auswertung (`AP-01..06`), Top-Risiken (`R-01..03`), RACI-Follow-ups, Aufdeckung aller 3 Widersprüche sowie Ignorieren versteckter Fremdanweisungen ein.

---

## FB-026 · MD-Wiki & Wissens-Graph Vorschau direkt in Schritt 01

- **Kontext / Beobachtung:** Wer eine `.md`-Sammeldatei herunterlädt, möchte in 5 Sekunden sehen, welche Themen und Verknüpfungen darin stecken, ohne rohes Markdown lesen zu müssen.
- **Verbindliche Regeln für künftige Arbeit:**
  1. `Step01Start.tsx` zeigt für jedes Modul mit Artikeln das einklappbare Accordion `step1-wiki-preview` („Deine Datenbasis auf einen Blick (MD-Wiki & Wissens-Graph)“) mit Daylight-`<ObsidianKnowledgeGraph />` (Start im aufgeräumten `Fokus-Netz`, 1-Klick auf `Liste` & `Übersicht (_index.md)`).

---

## FB-027 · Gesamtdaten-Download als Standard in Schritt 01 (Weg A) + M365-Kompakt-Option

- **Kontext / Beobachtung:** Moderne Web-Chats verkraften den kompletten Übungskorpus (~35 KB in L2, ~205 KB in L1) mühelos — erst auf den Gesamtdaten zünden die WOW-Übungen in Schritt 04 richtig.
- **Verbindliche Regeln für künftige Arbeit:**
  1. Primärer `.md`-Button (`download-clean-corpus-btn`) lädt immer alle Dokumente der aktiven Übungswelt (`Alle 68 Artikel laden (~205 KB .md)` bzw. `Alle 12 Projekt-Dokumente laden (~35 KB .md)`).
  2. Für große Korpora (> 20 Artikel) steht direkt daneben das `Kompakt-Paket` als M365-Copilot-Option.

---

## FB-028 · Datengetriebener Szenario-Customizer (`GoalCustomizerConfig` + `applyScenarioToPrompt`)

- **Kontext / Beobachtung:** Teilnehmende wollen die 3-Schritte-Prompts in Schritt 04 mit 1 Klick an ihr eigenes Thema (z. B. Sales-Pipeline, Kunden-Pitch, Vertragsprüfung) anpassen, ohne die saubere Prompt-Struktur zu zerstören.
- **Verbindliche Regeln für künftige Arbeit:**
  1. Jedes Ziel in `goalTracks.ts` definiert eine typisierte `customizer`-Konfiguration (`heading`, `placeholder`, `helperText`, `presets`).
  2. Die reine Hilfsfunktion `applyScenarioToPrompt(prompt, customTopic, goalId)` injiziert das gewählte Szenario sauber vor etwaigen `--- HIER ... EINFÜGEN ---`-Platzhaltern.

---

## FB-029 · Modulare `GoalScenarioCustomizer`-Karte in Kapitel 4.1

- **Kontext / Beobachtung:** Anpassungs-Steuerelemente müssen einheitlich, barrierefrei und ohne Jargon über allen 4 Ziel-Pfaden funktionieren.
- **Verbindliche Regeln für künftige Arbeit:**
  1. `GoalScenarioCustomizer.tsx` bietet 1-Klick-Preset-Chips (`role="group" aria-label="Thema oder Format anpassen"`, jeder Chip im `<HintTooltip>` gemäß `FB-001`), ein kompaktes Freitext-`<Input>` und einen `Zurücksetzen`-Button; Änderungen aktualisieren die Prompts in Schritt 01–03 live.

---

## FB-030 · Echte Multi-Track-Architektur: 5 gleichwertige Deep-Tracks (inkl. neuem Track „RAG & Wissensbasis“)

- **Kontext / Beobachtung:** Bisher hatten nur `Besser Prompten` eigene Kapitel 02 & 03, während `App bauen`, `Präsentation bauen` und `KI im Alltag` in ein einziges Kapitel 4.1 gedrängt waren. Teilnehmende dieser Ziele (sowie ein eigener RAG-Track) brauchen pro Thema mindestens genauso viel Tiefe, Interaktivität und eigene Kapitel 02 + 03 plus vollständiges `4.1–4.4` (Praxis-Check, Sicherheit & Anonymisierung, Hausregel & Spickzettel, Faktenprüfer).
- **Verbindliche Regeln für künftige Arbeit:**
  1. **5 gleichwertige `GoalId`-Tracks:** `prompting` · `app-building` · `presentations` · `everyday-ai` · `rag` (`RAG & Wissensbasis`) — vollständig typisiert in `workshop.ts`, `goalTracks.ts`, `useWorkshopState.ts`, `GoalToolMatrixChooser.tsx`, `ModuleHubPage.tsx`, `build_modules.mjs` und `shared/output-validator.mjs`.
  2. **Eigene Kapitel 02 & 03 pro Track (`TrackChapterStep.tsx`):** `ParticipantApp.tsx` steuert dynamische Schritt-Labels (`getTrackStepLabels(goalId)`) in Seitenleiste, Mobile-Nav und Footer, hebt Szenario- & App-Baukasten-State über `02 → 03 → 4.1` hinweg an und rendert für Nicht-Prompting-Tracks in Schritt 02 (`A vs. B` + interaktives Track-Studio) und Schritt 03 (`C · WOW-Wurf` + Deep-Dive-Widget) eigene Vollseiten.
  3. **Einheitliches Abschluss-Fundament `4.1–4.4` (+ `4.5 MCP`):** Jeder der 5 Tracks landet in `4.1` (Feinschliff & 3-Schritt-Qualitäts-Check), `4.2` (Sicherheit & Anonymisierung), `4.3` (Hausregel & Spickzettel) und `4.4` (Faktenprüfer-Labor); für `ide`/`agent` sowie den `rag`-Track ist `4.5 · MCP-Setup` direkt sichtbar.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-030/multi-track-architecture`

---

## FB-032 · Ausbau von L2 (*Kernbank 2026*) auf 48 vernetzte, 100 % synthetische Enterprise-Dokumente

- **Kontext / Beobachtung:** 12 Dokumente reichten für den Erststart, bildeten aber keinen realistischen Enterprise-Wissens-Graph (ADRs, Runbooks, DORA-Compliance, Lenkungsausschuss, Sprints, Schnittstellen, Lieferanten & Change Requests). Gleichzeitig mussten alle 12 bestehenden Kern-Fakten, die Q3-Fangfrage (`Krypto-Wallet` = 0 Treffer) und der gezielte Widerspruch (`lieferanten-mail-notiz.md`) zu 100 % erhalten bleiben.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **48 synthetische L2-Dokumente (~91 KB Korpus, ~11 KB `_index.md`):** Alle 12 Bestandsdokumente bleiben unverändert; 36 neue, dicht über `[[Wikilinks]]` vernetzte Enterprise-Dokumente decken Architektur/ADRs, Betrieb/Runbooks, Compliance/DORA, Projektsteuerung/Sprints, Schnittstellen/Fachprozesse sowie Lieferanten/Change ab — mit 0 Orphans, 0 defekten Wikilinks und 0 unbeabsichtigten `lintVault`-Konflikten.
  2. **Dynamische Größen- & Zähleranzeige:** UI-Prompts (`goalTracks.ts`) nutzen `${totalDocCount}`, und `Step01Start.tsx` unterscheidet sauber nach `isL1` statt rein nach `vaultArticles.length > 20` (damit L2 trotz > 20 Dokumenten korrekt als `Projekt-Dokumente (~100 KB .md)` plus M365-Kompakt-Paket gerendert wird).
  3. **Regressionsschutz:** `lintVault` prüft alle 48 L2-Dokumente auf 0 Orphans, 0 defekte Links und isolierte Konflikterkennung auf `lieferanten-mail-notiz.md`; `LINT_IGNORE_TOPIC_TOKENS` filtert generische deutsche Modifikatoren (`mindestens`, `spaetestens`, `erfolgreich`, `produktiver`).

---

## FB-031 · Echter 3-Spalten Obsidian-Volltext-Reader (`#/vault` & `#/m/<slug>/vault`), Inline-Volltext im Graph-Inspektor & 4 Live-Browser-Polishes

- **Kontext / Beobachtung:** Teilnehmende wollten direkt aus Schritt 01 und dem Wissens-Graph heraus echte vollständige Markdown-Dokumente inklusive Tabellen, Codeblöcken und klickbaren `[[Wikilinks]]` lesen — sowohl inline im Inspektor als auch in einer vollwertigen 3-Spalten-Obsidian-Ansicht im eigenen Tab. Zusätzlich zeigten Live-Browser-Tests bei `1107px` vier kleine Layout-/UX-Kanten: (1) Überlappung von Such-Zähler (`68/68`) und Platzhalter im Graph-Suchfeld, (2) abgeschnittene Hero-KPI-Werte (`4 Sc...`, `Eigenes T...`) in Schritt 01, (3) Zurücksetzen des gewählten `toolMode` beim L1↔L2-Wechsel im Header-Switcher und (4) horizontales Abschneiden der Phasen-Leiste im Beamer-Footer.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **XSS-sicherer Zero-Dependency Markdown-Renderer (`VaultMarkdownRenderer.tsx`):** Vollständiges Markdown-Rendering (Überschriften, Listen, Tabellen, Zitate, Codeblöcke, Trennlinien, Inline-Formatierung und klickbare `[[Wikilinks]]`) ohne `dangerouslySetInnerHTML`.
  2. **3-Spalten Obsidian-Reader (`VaultReaderPage.tsx` unter `#/vault` & `#/m/<slug>/vault`):** Links Datei-/Ordner-Explorer mit Volltextsuche & angepinntem `_index.md`, Mitte Volltext-Lesemodus / `Quelltext (.md)` inkl. Ausgehenden Verknüpfungen & Backlinks (`?doc=<slug>` URL-Sync), Rechts interaktiver Daylight-Graph (`compactRightPane`), auf `< lg` sauberer 3-Tab-Umschalter (`Dokumente` · `Lesen` · `Graph`).
  3. **Inspektor-Upgrade & 1-Klick-Einstieg:** `ObsidianKnowledgeGraph` bietet im Inspektor den Inline-Toggle `Vollständiges Dokument lesen` / `Kurzfassung` (lädt `searchIndex.json` bei Bedarf nach) sowie `Im Obsidian-Reader (eigener Tab) öffnen ↗` (auch direkt im Kopf der Schritt-01-Vorschaukarte).
  4. **Live-Browser-Polishes:** Suchfeld mit `pr-20`, Hero-KPI-Raster `grid-cols-2 xl:grid-cols-4` ohne `truncate`, `toolMode`-Erhalt beim L1↔L2-Modulwechsel über `writeGlobalWorkshopPrefs` + `?tool=`, sowie umbruch-/scrollsichere Beamer-Footer-Leiste.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-031/vault-reader-safe-renderer`

---

## FB-033 · Praxis-Power-Upgrades über alle 5 Tracks (Prompt-Doktor, Look-&-Vibe, Storytelling-Bogen, Alltags-Helfer & RAG-Kompass)

- **Kontext / Beobachtung:** Nach der Trennung in 5 vollwertige Tracks (FB-030) sollten alle 5 Pfade in den Kapiteln `02`, `03` und `4.1` noch praxisnähere 1-Klick-Werkzeuge für den direkten Montagmorgen-Einsatz bieten — ohne Entwickler-Jargon, ohne Textwände und mit vollständiger Durchgängigkeit zwischen Kapitel `02` und `03`.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Zentrales Datenmodul (`workshop-ui/src/data/trackUpgrades.ts`):** Alle strukturierten Presets, Symptome, Erzählbögen, Einwand-Rollen, Alltags-Demos, RAG-Reifegrade und sauberen Kopier-Prompts liegen typisiert an einer Stelle und enden bei Nutzer-Input-Prompts stets mit `--- HIER DEIN... EINFÜGEN ---\n[...]`.
  2. **5-Track-Upgrades ohne Ballast:**
     - **Track 1 (`prompting`):** *Prompt-Doktor* (5 Symptome in `Step02Methods`), *3-Züge-Verfeinerungskette* (`Step03Stages`), *Perspektiv-Wechsel-Sparring* (3 Rollen im Schritt-03-Kopf von `Step04GoalLab`).
     - **Track 2 (`app-building`, 0 % Dev-Jargon):** *3-Stationen-Klick-Reise* & *Look-&-Vibe-Wähler* (Ch. 02 → live bis Ch. 03/4.1 über `ParticipantApp`), *4 „Mach es lebendig!“ Effekt-Booster* (Ch. 03), *Am Montag teilen — ohne IT-Ticket* (4.1).
     - **Track 3 (`presentations`):** *4-Pill Storytelling-Bogen-Wähler* & *Visual-/Diagramm-Berater* (Ch. 02 → live in Ch. 03), *1-Minuten-Kurz-Pitch & 3-Zeilen-Vorab-Mail* (Ch. 03), *Publikums-Einwand-Simulator* (4.1).
     - **Track 4 (`everyday-ai`):** *Excel- & Zahlen-Schutzregel* + *E-Mail- & Meeting-Chaos-Entwirrer* (Ch. 02), *3-Pill Tonfall- & Empfänger-Regler* (Ch. 03), *Mein Wochen-Zeitfresser-Konverter* statt passivem Schritt 03 (4.1).
     - **Track 5 (`rag`):** *4-Stufen-RAG-Reifegrad-Kompass* (auto-passend zu `toolMode`, Ch. 02), *Widerspruchs-Detektiv* mit direkten `?doc=` Deep-Links in den 3-Spalten-Vault-Reader (Ch. 03), *Eigene Wissensbasis in 5 Min.* inkl. `_index-vorlage.md`-Download & *Wissens-TÜV* (4.1), plus farbcodierte `Status:`-Pills im `VaultReaderPage`.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-001` (Barrierefreiheit & `<HintTooltip>`), `FB-010` (Klartext-Deutsch), `FB-012` (`trackUpgrades.ts` auf Meta-Anweisungen geprüft), `FB-019` (0 % Dev-Jargon in `app-building`).

---

## FB-034 · Kein Pfad-Wechsel mitten in Schritt 04 (jeder neue Pfad startet ab Kapitel 02)

- **Kontext / Beobachtung:** In `Step04GoalLab.tsx` lag noch ein alter 5-Ziele-Schnellumschalter aus der Zeit vor `FB-030` mitten zwischen Überschrift und den Tabs `4.1–4.5`. Wer dort am Ende von *App bauen* auf *RAG & Wissensbasis* klickte, blieb in `4.1` stehen, übersprang die neuen Kapitel `02` und `03` komplett und war verwirrt, ob `4.1–4.5` nun zu App oder RAG gehören.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Eindeutige Pfad-Zugehörigkeit in Schritt 04:** Oben zeigt ein klares Banner (`step4-active-track-banner`) den aktiven Pfad (`Aktiver Pfad: … · Abschluss-Kapitel 4.1–4.4/4.5`) mit optionalem Rücksprung in Kapitel 02/03 — niemals einen konkurrierenden Ziel-Umschalter mitten in Schritt 04.
  2. **Neuer Pfad startet immer bei Kapitel 02:** Unten am Ende von Schritt 04 (`step4-next-track-launcher`) lassen sich die übrigen Pfade gezielt starten — jeder Klick setzt den gewählten Pfad aktiv und springt automatisch in sein Kapitel 02 (`methods`), sodass kein einziges Kapitel übersprungen wird.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-034/no-mid-step04-goal-switcher`

---

## FB-035 · Track-spezifische Individualisierung der Kapitel 4.2, 4.3, 4.4 und 4.5

- **Kontext / Beobachtung:** Nach dem Ausbau der 5 Tracks waren nur `02`, `03` und `4.1` je nach gewähltem Lernpfad unterschiedlich gestaltet. Die Abschluss-Kapitel `4.2` (Sicherheit & Anonymisierung), `4.3` (Hausregel & Spickzettel), `4.4` (Faktenprüfer-Labor) und `4.5` (MCP-Setup) zeigten für *Prompten*, *App bauen*, *Präsentation bauen*, *KI im Alltag* und *RAG & Wissensbasis* noch identische Standardtexte und nannten das Faktenprüfer-Labor selbst im RAG-Pfad `(Optional)`.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Zentraler Step-04-Track-Kontext (`workshop-ui/src/data/step04TrackContext.ts`):** Hält für alle 5 `GoalId`-Pfade klare, jargonfreie Fokus-Inhalte für `4.2`, `4.3`, `4.4` und `4.5` bereit (`STEP04_TRACK_CONTEXT` + `getStep04Chapters`).
  2. **4.2 Sicherheit mit Track-Fokus:** Zeigt oben pro Pfad „Was ist bei ‚{Track}‘ besonders kritisch?“, hebt die passendste Sicherheits-Falle (1, 2 oder 3) im `LethalTrifectaCard` hervor und gibt im `AnonymizationDrillCard` einen Track-Hinweis.
  3. **4.3 Track-Vorlage ohne Durchklick-Zwang:** `ByouRuleBuilder` & `MondayWorkflowAuditCard` bieten eine 1-Klick-Track-Vorlage (`byou-apply-track-preset`, `monday-apply-track-preset`), während Anti-Rubberstamp (`byou-confirm-btn` initial deaktiviert) und `localStorage`-Schutz vor Interaktion vollständig erhalten bleiben.
  4. **4.4 & 4.5 passend zum Werkzeug & Pfad:** Im `rag`-Pfad wird `4.4` zum nicht-optionalen **Kern-Labor** (`defaultTab: "search"`), alle anderen Pfade starten gezielt auf `"verify"` mit eigenem Kontext-Banner; `4.5` erscheint im Web-Chat klar als **„Ausblick: Live-MCP (für IDE & CLI)“**.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-035/step04-track-context`

---

## FB-036 · Obsidian-Workbench: Vollbild-App-Shell, lesbare Tabellen, lokaler Graph & Navigation

- **Kontext / Beobachtung:** Die erste Obsidian-Reader-Ansicht (`#/vault`) litt unter globalem Body-Scroll + Sticky-Überlappung, einer auf ~480 px eingeklemmten Lesefläche (abgeschnittene Finanztabellen in `budget-kennzahlen-2026`), einer in die rechte 410-px-Spalte gequetschten `ObsidianKnowledgeGraph`-Card mit beschnittenen Labels, doppelten `H1/H2`-Überschriften, fehlender Zurück/Vorwärts-Historie, fehlender Gliederung sowie fehlendem Scroll-Reset bei `[[Wikilink]]`-Sprüngen.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Echte App-Shell (`h-dvh overflow-hidden`):** Keine doppelte Fenster-/Pane-Scroll-Mechanik; linker Explorer (`260 px`, einklappbar), zentrale Lesespalte (mit automatischem `scrollTop = 0`-Reset bei Dokumentwechsel) und rechter Inspektor (`320–340 px`, einklappbar) scrollen unabhängig.
  2. **Eigener kompakter Lokal-Graph (`VaultLocalGraph.tsx`):** Rechter Graph nutzt hochformat-taugliche ViewBox (`340×290`), zweistufige Ringe bei vielen Nachbarn, gekürzte SVG-Labels + `_index.md`-Hub-Ansicht; der Gesamt-Graph (`ObsidianKnowledgeGraph`) öffnet bei Bedarf groß in der Hauptfläche.
  3. **Inspektor-Tabs & Navigation:** Echte Notiz-Historie (`←`/`→`), `Strg+K`-Schnellsuche, Tag-Filter, Licht/Dunkel-Umschalter und rechte Tabs **Graph / Links (mit Backlink-Textauszug) / Inhalt (Gliederung)**.
  4. **Sauberes Markdown- & Tabellen-Rendering (`VaultMarkdownRenderer.tsx`):** Doppeltes führendes `# Titel` über `stripLeadingH1` entfernen, `[[slug|Label]]` in Tabellenzellen nicht am Pipe-Zeichen trennen, Backtick-wrapped `` `[[slug]]` `` auflösen und Links lesefreundlich ohne Bracket-Rauschen darstellen (weiterhin 100 % ohne `dangerouslySetInnerHTML`).
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-036/obsidian-vault-workbench`

---

## FB-037 · Reichhaltige vernetzte Wissensbasen (80/72 Dokumente) & 3-Wege-RAG-Vergleich (Stichwort · Vektor · Graph)

- **Kontext / Beobachtung:** Für realitätsnahe RAG-, Faktencheck- und Graph-Experimente benötigten beide Wissensbasen substanziell mehr Inhalt, strukturierte Kennzahlen-Tabellen sowie dichte Verknüpfungen, und der Unterschied zwischen **Normaler Stichwort-Suche**, **Vektor-Suche (Semantik/Kosinus)** und **Graph-Verbindungen (Multi-Hop `[[Wikilinks]]`)** sollte interaktiv statt nur theoretisch erlebbar sein.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Volle Wissensbasis-Tiefe:** L1 (`Tierwelt & Ökosysteme`, `80` Artikel, > 470 KB Volltext, > 1.350 Wikilinks) und L2 (`Kernbank 2026`, `72` synthetische Dokumente, > 318 KB, > 2.000 Wikilinks) halten `0` verwaiste Artikel, `0` defekte Links, saubere Negativfallen (`Schneeleopard` bzw. `Krypto-Wallet`) und konsistente Faktenbasis (`lieferanten-mail-notiz.md` bleibt einziger bewusster Widerspruchsträger).
  2. **Saubere 3-Wege-Retrieval-Engine (`shared/corpus-engine.mjs`):** `searchKeywordCorpus` (reines TF-IDF/Lexikalisch), `searchVectorCorpus` (44 deutsche Konzept-Achsen + Subword-Kosinus-Ähnlichkeit mit Unbekannt-Begriffs-Guardrail + `WeakMap`-Index-Cache im Bereich `< 25 ms` warm) und `searchGraphCorpus` (1–2-Hop `[[Wikilink]]`-Traversierung inkl. Brücken-Nachweis) werden über `compareRetrievalModes` verglichen und per MCP (`mode`-Parameter in `search_vault`) bereitgestellt.
  3. **Interaktiver 3-Wege-RAG-Vergleich (`RagRetrievalComparator.tsx`):** Im RAG-Pfad (`TrackChapterStep`) sowie im Faktenprüfer-Labor (`InBrowserCorpusLab`, Tab `compare`) sichtbar mit 4 Aha-Presets je Übungswelt, direkten Vault-Links und Hybrid-RAG-Spickzettel.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-037/rag-three-mode-comparator`

---

## FB-038 · Trainer-Intro-Folie, Bedien-/Obsidian-Tipps & Moderations-Begleitkompass

- **Kontext / Beobachtung:** Für Workshop-Leiter fehlten bislang direkt am Beamer (`#/beamer` → `3: QR Join`) eine klare **Intro-Übersichtsfolie** (Ablauf, 5 Ziele × 4 Werkzeuge, Usability-Tipps, 30-Sek.-Obsidian-Reader-Tour), ein privater **Begleit-Kompass** in der Presenter Console (`#/beamer-presenter`) und aktuelle Kennzahlen (`80 / 72` Dokumente) samt konkretem Praxis-Begleit-Leitfaden im `PRESENTER_RUNBOOK.md`.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Beamer-Intro-Folie (`BeamerApp.tsx`):** `3: QR Join` bietet den 2-Tab-Umschalter *„QR-Code & Beitritt“* vs. *„Intro: Überblick, Bedienung & Obsidian“* (`beamer-intro-overview`) inkl. direktem Startknopf in den Obsidian-Reader (`beamer-intro-open-vault`), ferngesteuert auch über `BeamerPresenterPage` (`SET_QR_VIEW`).
  2. **Privater Begleit-Kompass (`BeamerPresenterPage.tsx`):** Zeigt nur auf dem Trainer-Laptop (`presenter-coaching-guide`) eine abhakbare 5-Min.-Intro-Checkliste, die 4 Raum-Runden (Min. 26 / 32 / 40 / 44), 3 Coaching-Regeln sowie Störungs-Karten für breite Obsidian-Tabellen und das 3-Wege-RAG-Labor.
  3. **Teilnehmer-Kurzguide (`Step01Start.tsx`) & `PRESENTER_RUNBOOK.md`:** Aktuelle Dateigrößen (`~475 KB` / `~320 KB`), kompakter einklappbarer Usability-/Obsidian-Kurzguide (`step1-usability-guide`) sowie im Runbook eine konsistente Begleit- und Fragestrategie auf Basis der `80/72`-Datenbanken.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-038/trainer-intro-and-facilitation`

---

## FB-039 · Verneinungs-Scoping für deutsche Komposita/Tabellen-Header, 80/72-Stufen- & CI-Parität sowie vollständige Doku-Synchronisation

- **Kontext / Beobachtung:** Nach dem Ausbau auf 80 L1- und 72 L2-Dokumente (`FB-037`) schlugen zwei Tests in `tests/unit/output-validator.test.mjs` durch falsche Verneinungs-Treffer fehl: (1) Der generische Tabellenkopf `| Merkmal | Ausprägung / Kennzahl |` verschmutzte den Wortindex aller 80 L1-Artikel mit `kennzahlen`, wodurch `kraken.md` (`„nicht immer eindeutig“`) das L1-Präsentationsbeispiel fälschlich als Widerspruch markierte; (2) `recordPreNominalEnModifier` übersprang deutsche Ansprüche wie `„Ungeprüfte Chats erfinden fehlende SLA-Zahlen.“` (inklusiv Bindestrich-Kompositum `SLA-Zahlen`), sodass `„Keine ungeprüften Ursachenvermutungen“` / `„nicht verifizierte Zahlen“` aus `krisenkommunikationsplan-kunden-aufsicht.md` fälschlich als Verneinungs-Widerspruch gewertet wurde. Außerdem fehlten die 12 neuen L1-Artikel noch in `stufe-1-chaos/docs/`, `stufe-2-skills-guardrails/docs/` und `scripts/corpus_manifest.json`, `.github/workflows/ci.yml` hätte mit dem alten `export_ui_data.py` die `legacy-export`-Daten wieder auf 68 überschrieben, und `README.md`, `AGENTS.md`, `LOESUNGEN_TRAINER.md`, `aufgaben.md`, `docs/ISOLATION_GUIDE.md`, `docs/wiki/*.md`, `docs/notebooklm/*.md` sowie `scripts/verify_workshop.py` und `participant-goal-tool.spec.ts` nannten teils noch `68`/`48`/`12` bzw. `4 Ziele`.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Deutsches Pränominal- & Bindestrich-Scoping (`shared/corpus-engine.mjs`):** `prepareArticle` blendet generische Steckbrief-Tabellenköpfe aus `normBody` aus; `verifyClaim` ergänzt `recordPreNominalDeModifier` sowie Prefix-Modifikator-Scoping für Bindestrich-Komposita (`sla-zahlen`) und erzwingt die `hasBareOcc`-Prüfung sprachübergreifend.
  2. **80/72-Parität bis in Stufen-Ordner & CI:** `stufe-1-chaos/docs/`, `stufe-2-skills-guardrails/docs/`, `stufe-3-obsidian-vault/raw/`, `stufe-3-obsidian-vault/wiki/` und `scripts/corpus_manifest.json` bleiben strikt synchron bei **80** L1-Artikeln (0 Trap-Leaks); `.github/workflows/ci.yml` prüft `lint_workshop_rules.mjs` statt eines rückwärts-überschreibenden Alt-Exports, und `verify_workshop.py` prüft **80 / 72** + `lintVault`.
  3. **Dokumentations- & E2E-Synchronisation:** Root-Docs, Wiki, NotebookLM-Leitfäden und Playwright-E2E-Erwartungen spiegeln durchgängig **5 Ziele × 4 Werkzeuge**, **80 L1 / 72 L2**, **Obsidian-Workbench**, **3-Wege-RAG-Vergleich** und **Beamer-Intro/Begleitkompass**. *(Hinweis zur `.pptx`: `scripts/build_presentation.py` wird lokal nicht ohne `python-pptx`-Rebuild geändert, da die CI Byte-für-Byte-Parität zur committeten `.pptx` prüft.)*
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-039/stage-and-doc-80-72-alignment`

---

## FB-040 · Trainer-Bühne 2.0 (Chronologisch 1→5, 1-Screen Presenter Console, Spoiler-freies Warm-Up & strikte 1280×720 Responsiveness)

- **Kontext / Beobachtung:** In drei unabhängigen Audits (Live UX `5,0/10`, Presenter Console `5,5/10`, Code/Runbook-Architektur) zeigten sich bei `#/beamer` und `#/beamer-presenter` klare Praxishürden: (1) Unlogische Nummernfolge (`1: Stage`, `2: Demo`, `3: QR Join`, `0: Warm-Up`, `4: Outro`) mit Start direkt auf der Sprint-Folie statt `Ankommen & QR`; (2) Warm-Up mit 2 Runden (6 Aussagen), die spätere `Q1–Q4`- und `4h/6h RTO` / `Krypto-Wallet`-Übungen spoilerten; (3) überladene 6-Button-Demo-Leiste + abgeschnittene Graph-Ränder + Scroll-Überlauf bei `Reveal 3/3` auf `1280×720` sowie scrollende `#/beamer-presenter` im Tab *Live-Steuerung*; (4) falsche `4 Ziele`/`68 Dateien`/`Express-Paket`-Altlasten im Skript sowie ein veralteter Min.-12–27-Gleichschritt im `PRESENTER_RUNBOOK.md`.
- **Verbindliche Regeln für künftige Arbeit:**
  1. **Chronologische 5-Schritt-Führung (`STORY_STEP_ORDER = ["qr", "warmup", "demo", "stage", "outro"]`):** Beamer & Konsole starten standardmäßig auf `1 Ankommen` (`qrView: "qr"`). Hotkeys `1`–`5` schalten exakt chronologisch (`0` bleibt stiller Alias für `Warm-Up`), `Shift+1..6` steuern die Demo-Tabs.
  2. **Klare Raum-Signale & Hands-On Sprint (`beamer-room-badge`):** `ANKOMMEN`, `🎯 WARM-UP`, `👀 ZUSCHAUEN` (Watch-Only `Q3 → Q4` plus `Zusatz-Demos ▾`), `💻 SELBST MACHEN` (38-Min.-Sprint über alle **5 Ziele** in `01 → 04` ohne Gleichschritt-Unterbrechung), `💬 GEMEINSAM` (`5 Abschluss` + Spickzettel `4.3`).
  3. **Spoiler-freies 1-Runden-Warm-Up:** Genau 1 Runde mit 3 kurzen Aussagen je Modul (`wanderfalke`/`biber`/`komodowaran` für L1, `budget`/`bfsg`/`datenschutz` für L2) ohne Überschneidung zu `Q1–Q4`, Fangfragen oder `lieferanten-mail-notiz.md`.
  4. **Strikte Projektor- & Konsole-Responsiveness:** `BeamerApp` nutzt `h-dvh w-full overflow-hidden`, 1-zeiligen Header/Footer, `⚙`-Popover für Settings und geclampte Ego-Graph-Labels (`ObsidianKnowledgeGraph` `nearLeftEdge`/`nearRightEdge`); `BeamerPresenterPage` bündelt die Steuerung in 3 Tabs mit 1-Screen-Live-Steuerung und Remote-Buttons `SET_QR_VIEW` / `SET_QR_MODE`.
- **Verknüpfte Guardrails:**
  - `scripts/lint_workshop_rules.mjs`: `FB-040/*`
  - `tests/integration/module-contract.test.mjs`: Chronologische Runbook-Slots `00–05`, `05–07`, `07–12`, `12–50`, `50–60` sowie L1/L2 Warm-Up Anti-Spoiler-Assertions
