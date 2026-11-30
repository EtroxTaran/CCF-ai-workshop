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
