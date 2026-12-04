---
title: Workshop-UI, Trainer-Bühne und Offline-Backup
type: reference
owner: virtual7 CCF Team
last_reviewed: 2026-12-01
---

# Workshop-UI, Trainer-Bühne und Offline-Backup

Die Weboberfläche der **virtual7 CCF Prompt-Werkstatt** liegt im Verzeichnis `workshop-ui/`. Sie bedient fünf Anwendungsansichten aus einem gemeinsamen statischen Build: die Teilnehmer-App, den Modul-Hub, die Obsidian-Workbench, die Trainer-Bühne für den Beamer und die separate Presenter Console für den Trainer-Laptop.

## Technischer Stack

Das Frontend nutzt React 19 mit TypeScript 5.8 und Vite 7 (`base: "./"`, damit Relative-Path-Hosting sowohl unter `/` als auch unter `/CCF-ai-workshop/` funktioniert). Für Gestaltung und Interaktion kommen Tailwind CSS 3, Radix-UI-Komponenten, Framer Motion, `d3-force` (für den interaktiven Wissens-Graph) und `qrcode` zum Einsatz. Alle Schriftarten (`@fontsource-variable/inter`, `@fontsource-variable/plus-jakarta-sans` und `@fontsource-variable/jetbrains-mono`) werden lokal mitgebündelt, sodass beim Einsatz im Firmennetz keine externen Font-Anfragen nötig sind. Ein Web-Manifest (`manifest.webmanifest`), ein Service Worker (`sw.js`) sowie eine subpath-fähige `public/404.html` runden die statische Auslieferung ab.

## Routing und Rückwärtskompatibilität

`workshop-ui/src/App.tsx` löst Hash-Routen und (als Fallback) Pfad-Routen deterministisch auf. Gedruckte QR-Codes auf `#/` oder `#/beamer` bleiben jederzeit gültig und zeigen auf das Standardmodul (`prompt-werkstatt-tierwelt`).

| Route (Hash) | Komponente | Aufgabe |
|---|---|---|
| `#/` (sowie `#/methods`, `#/stages`, `#/paths`) | `ParticipantApp` | Geführter Start im Standardmodul L1 |
| `#/hub` | `ModuleHubPage` | Katalog aller Live-Module (`catalog.json`), Filter und Themen-Backlog |
| `#/m/<moduleId>` | `ParticipantApp` | Teilnehmer-App gezielt für ein Modul (z. B. L2 `context-engineering-projekt`) |
| `#/vault` und `#/m/<moduleId>/vault` | `VaultReaderPage` | 3-Spalten-Obsidian-Workbench mit Quick-Switcher (`Taste /` / `Alt+K`), Theme-Umschalter, Verlauf, Ego-/Full-Canvas-Graph, Backlinks und Gliederung |
| `#/beamer` und `#/m/<moduleId>/beamer` | `BeamerApp` | Tageslicht-Projektionsfläche für den Workshop-Raum |
| `#/beamer-presenter` und `#/m/<moduleId>/beamer-presenter` | `BeamerPresenterPage` | Zweitbildschirm-Steuerung mit Notizen, `Moderations- & Begleit-Kompass`, nächstem Cue und Gong |

## Teilnehmer-App (`ParticipantApp.tsx`)

Die Teilnehmer-Ansicht führt über vier Schritte und speichert den Fortschritt lokal im Browser (`useWorkshopState.ts`), ohne Daten an Server zu übertragen:

1. **Schritt 01 (`Step01Start.tsx`):** Sofortiger Einstieg über die 5×4-Matrix (`GoalToolMatrixChooser`) aus fünf Zielen (`Besser Prompten`, `App bauen`, `Präsentation bauen`, `KI im Alltag`, `RAG & Wissensbasis`) und vier Werkzeugen, Verweis auf den Hub (`#/hub`) und die Obsidian-Workbench (`#/vault`), Einstiegstour (`OnboardingTour`) und Hilfe-Drawer (`HelpFaqSheet` mit Glossar, FAQ und Tool-Übersetzungsmatrix).
2. **Schritt 02 (`Step02Methods.tsx` / `TrackChapterStep.tsx`):** Direkter Vergleich zwischen Zero-Shot und CO-STAR, Few-Shot sowie RISEN (`PromptMethodComparator`), ergänzt durch das 5-Ebenen-Modell (`ArchitectureLayerStack`) und die Kontext-Fenster-Animation (`ContextWindowAnimatic`). Im Pfad `RAG & Wissensbasis` (Ziel `rag`) startet hier zusätzlich direkt der **3-Wege-RAG-Vergleich (`RagRetrievalComparator`)** für `Stichwort · Vektor · Graph` inkl. Hybrid-RAG und Fangfragen-Test.
3. **Schritt 03 (`Step03Stages.tsx` / `TrackChapterStep.tsx`):** Die drei Reifestufen zum Ausprobieren, das *Faded Guardrail Template* (`GuardrailDebugChallenge`), Testfragen `Q01` bis `Q04` inklusive umschaltbarem Mutationstest, den interaktiven `ObsidianKnowledgeGraph` (in `d3-force`), `GuardrailShieldAnimatic` sowie 1-Klick-`.md`- und `.zip`-Downloads (`exportCorpusMd.ts`).
4. **Schritt 04 (`Step04GoalLab.tsx`):** Fünf auf das gewählte Ziel (`GoalId`) zugeschnittene Kapitel **`4.1` bis `4.5`** ohne Ziel-Umschalter mitten im Kapitel:
   - **`4.1` Praxis-Übung & Check:** Ziel-Labor mit Kopierpaketen bis maximal 7.500 Zeichen (`compactPacks.ts`), Werkzeug-Hotspots (`ToolHotspotGuide`), dem deterministischen `OutputValidatorWidget` und der Ziel-Checkliste (`GoalRubricCard`).
   - **`4.2` Sicherheit & Anonymisierung:** *Lethal-Trifecta*- und Anonymisierungs-Übung (`LethalTrifectaCard`, `AnonymizationDrillCard`) mit track-spezifischen Risiken (`step04TrackContext.ts`).
   - **`4.3` Hausregel & Spickzettel:** Regel-Baukasten `ByouRuleBuilder`, `2×2`-Montagmorgen-Matrix (`MondayWorkflowAuditCard`), 6 Qualitäts-Nachweise (`OutcomeGatesDrawer`) sowie „Alles kopieren“ und `.md`/`.json`-Export (`WorkshopSummaryExport`).
   - **`4.4` Faktenprüfer-Labor:** Lokaler Browser-Faktenprüfer (`InBrowserCorpusLab`) mit Volltextsuche, Behauptungsprüfung, `lint_vault`-Prüfung und integriertem **3-Wege-RAG-Vergleich (`RagRetrievalComparator`: `Stichwort · Vektor · Graph`)**.
   - **`4.5` MCP-Setup:** Lokale MCP-Konfigurationshilfe (`McpConfigTabs` mit `McpPacketAnimatic`) für IDEs, Desktop- und Code-Agenten.

Die kleine Hilfekarte `AudioGuideChip.tsx` trägt solange das ehrliche Label **„Kurztext-Hilfe“**, bis für ein Modul echte Audiodateien unter `public/audio/<modulId>/<clipId>.mp3` hinterlegt sind.

## Obsidian-Workbench (`VaultReaderPage.tsx`)

Über `#/vault` (L1) bzw. `#/m/<moduleId>/vault` (z. B. L2) öffnet die App eine eigenständige **3-Spalten-Obsidian-Workbench** direkt im Browser:
- **Links (Explorer):** Kategorisierter Ordner- und Datei-Explorer mit Echtzeit-Volltextsuche über Titel und Inhalte.
- **Mitte (Lesefläche & Full-Canvas-Graph):** Großzügige Markdown-Leseansicht mit anklickbaren `[[Wikilinks]]`, Status-Badges (z. B. Entwurfswarnungen in L2), Zurück/Vor-Verlauf (`Alt+←` / `Alt+→`) sowie umschaltbarem **Full-Canvas-Graph** (`ObsidianKnowledgeGraph`).
- **Rechts (Inspektor):** Drei Tabs für den **lokalen Ego-Graph** (`VaultLocalGraph`), **`Links`** (eingehende Backlinks inklusive Textauszug/Snippets sowie ausgehende Links) und **`Inhalt`** (Dokument-Gliederung zum direkten Anspringen).
- **Komfort-Funktionen:** Die Taste `/` (bzw. `Alt+K`) öffnet den **Quick-Switcher** über alle Dateien und Inhalte ohne Browser-Hotkey-Konflikt; ein Light/Dark-Theme-Umschalter wechselt zwischen hellem Tageslicht-Reader und dunklem Obsidian-Graphite-Design (persistiert in `v7-vault-theme-v1`).

## Trainer-Bühne (`BeamerApp.tsx`) und Presenter Console

Die Bühne ist auf helle Seminarräume mit 10-Meter-Lesbarkeit ausgelegt (mit `T` umschaltbar auf Dunkelmodus). Über das Zahnrad-Symbol oben rechts lässt sich ein **Session-Overlay** mit Unit-Name, Dauer-Preset (`30`, `45`, `60`, `90` Minuten), Raumhinweis und Abschluss-Banner konfigurieren.

Fünf Modi decken den gesamten Workshop-Ablauf ab.
- **`0: Warm-Up` (optional):** *Two Truths & an AI Lie* und der BCG-*Jagged-Frontier*-Aufhänger.
- **`1: Stage`:** Großer Phasen-Timer mit proportionaler Skalierung (`scalePhases.ts`) und optionaler Lösungseinblendung (`S`).
- **`2: Demo`:** Sechs Tabs (`Shift+1` bis `Shift+6`). `Stufe 1 nach 2 nach 3` (Reifegrade) startet direkt auf Fangfrage `q3` und wechselt über `q3`, `q4`, `q2`, `q1` mit automatischem Reset des Reveal-Zustands auf `0` beim Fragenwechsel. Hinzu kommen `4 Prompt-Methoden`, `5 Ebenen`, `Wissens-Graph`, `MCP-Fluss` sowie `Live-Check` (`BeamerLiveFactCheckTab` mit `verify_claim` und `lint_vault`).
- **`3: QR Join`:** Raum-QR-Code plus Umschalter zwischen GitHub Pages und lokalem LAN-Modus sowie der zusätzliche Tab **`Intro: Überblick, Bedienung & Obsidian`** (5-Minuten-Intro mit Ablauf `01 → 04`, 4 Bedien-Tipps, 3-Wege-RAG und direktem Link zur Obsidian-Workbench `#/vault`).
- **`4: Outro`:** Abschlussrunde (*What / So What / Now What* und Montagmorgen-Anker) sowie per Button ein optionaler Beispiel-Vergleich (`BeamerPromptBattleView`; Audio-Feintuning je nach Raumtechnik noch zu prüfen).

Wichtige Tastenkürzel auf `#/beamer`: `0` bis `4` für die Modi, `Space` oder `N` für Timer/Reveal, `PageUp`/`PageDown` für Funk-Presenter, `-1m`/`+1m` bzw. `R` (doppelt bei laufendem Timer) für Zeitkorrektur, `B` oder `.` für Blank Screen, `P` für Sprechernotizen, `?` für die Hilfe-Übersicht, `F` für Vollbild und `M` für den Bühnen-Gong. Neue Sessions starten aus Sicherheitsgründen stumm, danach bleibt der Zustand von `M` über Reloads hinweg erhalten. Die Dual-Screen-Ansicht `#/beamer-presenter` synchronisiert sich über `workshop-ui/src/lib/beamerSync.ts` direkt mit dem Beamer-Tab und ergänzt einen privaten **`Moderations- & Begleit-Kompass`** (abhakbare 5-Minuten-Intro-Checkliste, 4 Raum-Runden und 3 Coaching-Regeln) neben Störungs-Playbook, Sprecher-Cues und Lösungen.

## Offline-Server (`server.mjs`), Launcher und PowerPoint-Backup

Falls vor Ort GitHub Pages blockiert ist, startet `node workshop-ui/server.mjs` auf Port `3777` (konfigurierbar über die Umgebungsvariable `PORT`). Der Zero-Dependency-Server unterstützt HTTP-Range-Anfragen, leitet Altpfade wie `/beamer/` per 302 auf `/#/beamer` weiter und bietet mit `--lan` den Endpunkt `/api/lan-info`. Dieser Endpunkt sortiert erkannte IPv4-Schnittstellen nach Priorität: physisches LAN und WLAN vor sonstigen Adaptern, und diese wiederum vor virtuellen Adaptern (WSL, Hyper-V, Docker) oder VPN-Tunnels (Zscaler, AnyConnect, WireGuard, CGNAT).

Für den schnellen Start ohne Tipparbeit liegen im Root vier Launcher bereit: `start-workshop.bat` und `start-beamer.bat` (Windows, CRLF-Zeilenenden) sowie `start-workshop.sh` und `start-beamer.sh` (macOS/Linux, LF-Zeilenenden). Als komplett browserfreies Notfall-Handout dient zusätzlich die sechsseitige PowerPoint-Datei `presentation/CCF_HandsOn_Prompt_Werkstatt.pptx`, die deterministisch über `scripts/build_presentation.py` erzeugt wird.
