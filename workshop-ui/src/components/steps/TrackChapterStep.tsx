import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Compass,
  Download,
  FileSpreadsheet,
  FolderTree,
  Layers,
  LayoutGrid,
  Mail,
  MessageSquareText,
  Mic,
  Network,
  Palette,
  Presentation,
  SearchCheck,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  XCircle,
} from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { ObsidianKnowledgeGraph } from "@/components/ObsidianKnowledgeGraph";
import { ContextWindowAnimatic } from "@/components/guidance/ContextWindowAnimatic";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { GoalScenarioCustomizer } from "@/components/guidance/GoalScenarioCustomizer";
import { M365SafeToggle } from "@/components/guidance/M365SafeToggle";
import { McpPacketAnimatic } from "@/components/guidance/McpPacketAnimatic";
import { RagRetrievalComparator } from "@/components/participant/RagRetrievalComparator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { applyScenarioToPrompt, getTrackStepLabels } from "@/data/goalTracks";
import {
  APP_CLICK_JOURNEY,
  APP_EFFECT_BOOSTERS,
  APP_VIBE_STYLES,
  CHAOS_MAIL_DEMO,
  CONTRADICTION_DETECTIVE_CLUES_L1,
  CONTRADICTION_DETECTIVE_CLUES_L2,
  DECK_DELIVERY_CARDS,
  EXCEL_FORMULA_DEMO,
  RAG_MATURITY_LEVELS,
  SLIDE_VISUAL_ADVICE,
  STORYTELLING_ARCS,
  TONE_RECIPIENT_MODES,
} from "@/data/trackUpgrades";
import { useM365CompactMode } from "@/hooks/useWorkshopState";
import {
  compactToCharLimit,
  compactToM365Limit,
  MAX_M365_COPILOT_CHARS,
  MAX_SAFE_CLIPBOARD_CHARS,
} from "@/lib/compactPacks";
import { downloadMarkdownFile } from "@/lib/exportCorpusMd";
import type {
  CorpusSearchIndex,
  ExpressPackage,
  GoalId,
  GoalScenarioPreset,
  GoalTrackSpec,
  ToolMode,
  ToolModeSpec,
  WorkshopDataset,
} from "@/types/workshop";

export type NonPromptingGoalId = Exclude<GoalId, "prompting">;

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

interface AvsBConfig {
  badTitle: string;
  badSymptoms: string[];
  goodTitle: string;
  goodGains: string[];
  doingCh2: [string, string, string];
  doingCh3: [string, string, string];
  glossary: Array<{ id: string; label: string }>;
}

const AVSB_BY_GOAL: Record<NonPromptingGoalId, AvsBConfig> = {
  "app-building": {
    badTitle: "A · Dumm-Modus (Einfach ‚Bau mir eine App‘)",
    badSymptoms: [
      "Graue Standard-Suchbox ohne Überblick oder Kennzahlen.",
      "KI erfindet Beispielzahlen statt deine echten Quelldaten zu nutzen.",
      "Bei Tippfehlern oder leerer Suche stürzt die Seite ab oder bleibt leer.",
    ],
    goodTitle: "B · Produkt-Designer-Weg (Erst 4 Fragen → 1-Seiten-Kurzplan)",
    goodGains: [
      "Zielgruppe, 3 Kennzahlen & Kanban-Spalten stehen vor dem Bauen fest.",
      "Jeder Fachwert trägt sichtbar seine echte Quelldatei (datei.md).",
      "3 Alltags-Prüffälle (Normalfall, Tippfehler, [Nicht in Quelle]) von Anfang an drin.",
    ],
    doingCh2: [
      "Wähle unten dein App-Szenario & klicke deine gewünschten Bausteine an.",
      "Kopiere den Schritt-01-Prompt in deinen Chat und beantworte die 4 kurzen Produkt-Fragen.",
      "Prüfe deinen 1-Seiten-Kurzplan und wechsle dann zu Schritt 03 für das fertige Cockpit!",
    ],
    doingCh3: [
      "Kopiere den WOW-Prompt (Schritt 02) in denselben Chat mit deinem Kurzplan & den Daten.",
      "Öffne das erzeugte Cockpit in Canvas/Artifacts (oder als .html per Doppelklick) und klicke es durch.",
      "Nutze die 3 Produkt-Owner-Feinschliff-Karten für den letzten Schliff vor Kapitel 4.1.",
    ],
    glossary: [
      { id: "definition-of-done", label: "Prüfkriterien?" },
      { id: "reverse-prompting", label: "Rückfragen vorab?" },
    ],
  },
  presentations: {
    badTitle: "A · Dumm-Modus (‚Mach mir 5 PowerPoint-Folien‘)",
    badSymptoms: [
      "Leere Überschriften wie ‚Überblick‘, ‚Details‘ und ‚Fazit‘ ohne Aussage.",
      "Überladene Textwände mit Berater-Floskeln (Synergie, nahtlos, robust).",
      "Fehlende Zahlen werden still geschätzt statt ehrlich markiert.",
    ],
    goodTitle: "B · SCQA-Storyline + virtual7-Master-Mapping vorab",
    goodGains: [
      "Jede Überschrift ist ein knackiger Aussage-Titel (≤ 15 Wörter) mit echtem Fakt.",
      "Jede Folie passt direkt auf ein virtual7-Master-Layout (KPI-Kacheln, Vergleich, Zeitstrahl).",
      "Max. 40 Wörter je Folie, getrennte Sprechernotizen & ehrliche Lücken-Folie.",
    ],
    doingCh2: [
      "Wähle unten deinen Präsentations-Anlass und klicke das 6-Folien-Storyboard durch.",
      "Kopiere den Storyline-Prompt in deinen Chat und lies danach die 6 Überschriften laut vor.",
      "Wechsle zu Schritt 03, um daraus eine echte .pptx-Datei inkl. .potx-Master-Trick zu bauen.",
    ],
    doingCh3: [
      "Kopiere den .pptx-Prompt in deinen Chat mit allen Wissensdaten (Weg A: .md-Anhang).",
      "Lade die schlanke .pptx-Datei herunter — lade NIEMALS deine 120-MB-.potx hoch!",
      "Folge unten dem 30-Sekunden-Master-Guide (Folien wiederverwenden → Zurücksetzen).",
    ],
    glossary: [
      { id: "scqa", label: "SCQA?" },
      { id: "action-title", label: "Action-Title?" },
      { id: "ghost-deck", label: "Rohgliederung?" },
    ],
  },
  "everyday-ai": {
    badTitle: "A · Dumm-Modus (‚Was muss ich als Nächstes tun?‘)",
    badSymptoms: [
      "Allgemeine Ratschläge ohne konkrete Verantwortliche, Fristen oder Quellen.",
      "Veraltete Mails und aktuelle Verträge werden still vermischt.",
      "Bei Summen & Prozenten verrechnet sich der Text-Chat im Kopf.",
    ],
    goodTitle: "B · Rollen-Checkliste mit Quellen & [Noch klären]",
    goodGains: [
      "Klare Trennung in Entscheidungen, Aufgaben-Tabelle und Risiken.",
      "Fehlende Owner oder Fristen erscheinen als [Noch klären] statt erfunden.",
      "Jede Zahl und Zusage trägt ihre exakte Quelldatei (datei.md).",
    ],
    doingCh2: [
      "Wähle deinen Alltags-Fokus und klicke die 3 typischen KI-Fallen im Job durch.",
      "Kopiere den Checklisten-Prompt in deinen Chat (mit angehängten Daten oder Kompakt-Paket).",
      "Prüfe, ob [Noch klären] und (datei.md) sauber sitzen — dann weiter zum 3-in-1 Turbo!",
    ],
    doingCh3: [
      "Kopiere den 3-in-1 Alltags-Turbo-Prompt über alle Daten deiner Übungswelt.",
      "Prüfe im Ergebnis: Budget-Rechenweg, Widerspruchs-/Sicherheits-Alarm & 4 fertige RACI-Mails.",
      "Wechsle danach direkt in Kapitel 4.1–4.3 für Qualitäts-Check, Anonymisierung & Hausregel.",
    ],
    glossary: [
      { id: "pii-anonymisierung", label: "Anonymisierung?" },
      { id: "prompt-injection", label: "Prompt Injection?" },
      { id: "redlining", label: "Redlining?" },
    ],
  },
  rag: {
    badTitle: "A · Dateihaufen-Falle (Alle Rohdateien ungeordnet einwerfen)",
    badSymptoms: [
      "Context Rot: Je voller der Chat, desto eher vergisst die KI deine Regeln.",
      "Veraltete Entwürfe und aktuelle Dokumente widersprechen sich unbemerkt.",
      "Keine Übersicht — die KI übersieht relevante Querverweise zwischen Artikeln.",
    ],
    goodTitle: "B · Markdown-RAG mit _index.md & [[Wikilinks]]",
    goodGains: [
      "Ein kompaktes _index.md (Inhaltsverzeichnis) führt die KI gezielt zur richtigen Datei.",
      "[[Wikilinks]] verbinden zusammengehörige Fakten über mehrere Dokumente hinweg.",
      "Vault-Lint findet Widersprüche, verwaiste Artikel und defekte Verknüpfungen systematisch.",
    ],
    doingCh2: [
      "Klicke die Kontextfenster-Animation durch und vergleiche Dateihaufen vs. _index.md-Wiki.",
      "Wähle dein eigenes Wissensbasis-Szenario und kopiere den Struktur-Prompt (Schritt 01).",
      "Wechsle zu Schritt 03 für den Live-Wissens-Graphen, Vault-Lint & die MCP-Simulation.",
    ],
    doingCh3: [
      "Kopiere den Wissensnetz- & Vault-Lint-Prompt auf allen Daten deiner Übungswelt.",
      "Erkunde den interaktiven Wissens-Graphen (Fokus-Netz + 3 Beispiel-Pfade) und die MCP-Simulation.",
      "Härte dein Ergebnis in Schritt 04 (4.1 Check, 4.2 Sicherheit, 4.4 Faktenprüfer & 4.5 MCP).",
    ],
    glossary: [
      { id: "rag", label: "RAG?" },
      { id: "context-rot", label: "Context Rot?" },
      { id: "mcp", label: "MCP?" },
    ],
  },
};

const VIRTUAL7_SLIDES = [
  {
    num: "01",
    name: "Situation & Titelfolie",
    layout: "virtual7 Titelfolie (16:9)",
    maxWords: "≤ 15 Wörter",
    exampleTitle: "Kernbank 2026: Go-Live gesichert — 3 SLA-Konflikte sofort klären",
    tip: "Situation + Anlass + Gremium sofort im Action-Title benennen (kein leeres Deckblatt).",
  },
  {
    num: "02",
    name: "Komplikation & Vergleich",
    layout: "virtual7 2-Spalten-Vergleich",
    maxWords: "≤ 35 Wörter",
    exampleTitle: "April-Mail vs. Juli-SLA: Verbindlicher Stand schließt 3 Lücken",
    tip: "Spannung klar zuspitzen: Alter Entwurf / IST vs. verbindliches SOLL.",
  },
  {
    num: "03",
    name: "Frage & KPI-Belege",
    layout: "virtual7 3–4 KPI-Kacheln",
    maxWords: "≤ 30 Wörter",
    exampleTitle: "4 Stunden RTO, 175.000 EUR Reserve und 3 Top-Risiken im Fokus",
    tip: "Leitfrage + harte Kennzahlen; jede Zahl trägt sichtbar ihre (datei.md)-Quelle.",
  },
  {
    num: "04",
    name: "Antwort & Zeitstrahl",
    layout: "virtual7 Meilenstein-Zeitstrahl",
    maxWords: "≤ 35 Wörter",
    exampleTitle: "Tag -21 bis Go-Live: Klare Rollback-Grenze schützt den Zahlungslauf",
    tip: "SCQA-Antwort mit max. 4–5 Meilensteinen und klaren Verantwortlichen.",
  },
  {
    num: "05",
    name: "Empfehlung & [Nicht in Quelle]",
    layout: "virtual7 Abschluss & Offene Punkte",
    maxWords: "≤ 35 Wörter",
    exampleTitle: "3 Beschlüsse heute — fehlende Sonderklausel offen als [Nicht in Quelle]",
    tip: "Explizite Lücken-Spalte schafft sofort Vertrauen statt Rückfragen-Stress.",
  },
];

const EVERYDAY_TRAPS = [
  {
    id: "calc-trap",
    label: "1. Zahlen-Falle: Kopfrechnen statt Formel",
    bad: "„Rechne kurz die Rest-Reserve und Ist-Quote im Kopf aus.“ → Sprachmodelle raten bei Zwischensummen oft knapp daneben.",
    good: "Rechenweg Schritt für Schritt zeigen lassen (oder Code-Ausführung / Excel-Formel anfordern) und jede Zahl mit (datei.md) belegen.",
  },
  {
    id: "stale-mail",
    label: "2. Veraltete Mail vs. aktuelles SLA",
    bad: "„Fass alle Projektinfos zusammen.“ → Alte Lieferanten-Zusagen aus dem April werden still mit dem verbindlichen Juli-SLA vermischt.",
    good: "Explizit nach Widersprüchen zwischen Entwürfen/Mails und verbindlichen Dokumenten fragen + Datums-Vorrang vorgeben.",
  },
  {
    id: "missing-owner",
    label: "3. Unbelegte Aufgaben ohne Verantwortliche",
    bad: "„Mach ein Protokoll mit Aufgaben.“ → Die KI erfindet einfach ‚Team-Lead‘ und ‚bis Freitag‘, obwohl niemand benannt wurde.",
    good: "Fehlende Namen oder Fristen zwingend als „[Noch klären]“ markieren lassen — so ist das Protokoll sofort versandfertig.",
  },
];

export interface TrackChapterStepProps {
  chapter: 2 | 3;
  data: WorkshopDataset;
  moduleId: string;
  goalId: NonPromptingGoalId;
  activeGoalTrack: GoalTrackSpec;
  toolMode: ToolMode;
  currentToolModeSpec: ToolModeSpec;
  stagesExpressPack: ExpressPackage;
  stagePacks: { all12: string };
  stageFolders: { stufe1: string; stufe2: string; stufe3: string };
  unitPlural: string;
  unitSlug: string;
  unitUpper: string;
  expressPackCount: number;
  selectedPresetId: string | null;
  customTopic: string;
  onSelectPreset: (preset: GoalScenarioPreset | null) => void;
  onCustomTopicChange: (value: string) => void;
  onResetScenario: () => void;
  selectedAppFeatures: string[];
  onToggleAppFeature: (id: string) => void;
  appVibeId?: string;
  onSelectAppVibe?: (id: string) => void;
  storyArcId?: string;
  onSelectStoryArc?: (id: string) => void;
  corpusIndex: CorpusSearchIndex | null;
  ensureCorpusIndex: () => Promise<CorpusSearchIndex>;
  onMarkChapterDone: () => void;
  onJumpToStep04Section: (section: "lab" | "security" | "rulebook" | "corpus" | "mcp") => void;
}

export function TrackChapterStep({
  chapter,
  data,
  goalId,
  activeGoalTrack,
  toolMode,
  currentToolModeSpec,
  stagesExpressPack,
  stagePacks,
  stageFolders,
  unitPlural,
  unitSlug,
  unitUpper,
  expressPackCount,
  selectedPresetId,
  customTopic,
  onSelectPreset,
  onCustomTopicChange,
  onResetScenario,
  selectedAppFeatures,
  onToggleAppFeature,
  appVibeId = "mgmt-clean",
  onSelectAppVibe,
  storyArcId = "scqa",
  onSelectStoryArc,
  corpusIndex,
  ensureCorpusIndex,
  onMarkChapterDone,
  onJumpToStep04Section,
}: TrackChapterStepProps) {
  const [m365Compact, setM365Compact] = useM365CompactMode();
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [activeTrapIdx, setActiveTrapIdx] = useState(0);
  const [activeToneId, setActiveToneId] = useState(TONE_RECIPIENT_MODES[0].id);
  const [activeRagLevelId, setActiveRagLevelId] = useState<string>(
    () =>
      RAG_MATURITY_LEVELS.find((lvl) => lvl.recommendedForModes.includes(toolMode))?.id ||
      RAG_MATURITY_LEVELS[0].id
  );
  const [revealedClues, setRevealedClues] = useState<Record<string, boolean>>({});
  const [showInlineCustomizerCh3, setShowInlineCustomizerCh3] = useState(false);

  // Auto-sync RAG maturity level when participant switches toolMode
  useEffect(() => {
    const matched = RAG_MATURITY_LEVELS.find((lvl) => lvl.recommendedForModes.includes(toolMode));
    if (matched) setActiveRagLevelId(matched.id);
  }, [toolMode]);

  const isL2 =
    data.level === "L2" ||
    data.moduleId === "context-engineering-projekt" ||
    data.starterArticles.some((a) => a.slug === "rfp-kernbank-2026");

  // Preload corpus index for RAG Chapter 2 & 3 (3-way comparator, MCP animatic & graph)
  useEffect(() => {
    if (goalId === "rag" && (chapter === 2 || chapter === 3)) {
      void ensureCorpusIndex().catch(() => {
        // handled inside ensureCorpusIndex
      });
    }
  }, [goalId, chapter, ensureCorpusIndex]);

  const trackLabels = getTrackStepLabels(goalId);
  const avsb = AVSB_BY_GOAL[goalId];
  const stepSpec = chapter === 2 ? activeGoalTrack.steps[0] : activeGoalTrack.steps[1];

  const activeAppVibe =
    APP_VIBE_STYLES.find((v) => v.id === appVibeId) || APP_VIBE_STYLES[0];
  const activeStoryArc =
    STORYTELLING_ARCS.find((a) => a.id === storyArcId) || STORYTELLING_ARCS[0];
  const activeTone =
    TONE_RECIPIENT_MODES.find((t) => t.id === activeToneId) || TONE_RECIPIENT_MODES[0];
  const activeRagLevel =
    RAG_MATURITY_LEVELS.find((lvl) => lvl.id === activeRagLevelId) || RAG_MATURITY_LEVELS[0];
  const detectiveClues = isL2
    ? CONTRADICTION_DETECTIVE_CLUES_L2
    : CONTRADICTION_DETECTIVE_CLUES_L1;
  const vaultBaseHash = isL2 ? "#/m/context-engineering-projekt/vault" : "#/vault";

  const activeSlide = VIRTUAL7_SLIDES[activeSlideIdx] || VIRTUAL7_SLIDES[0];
  const activeSlideVisual = SLIDE_VISUAL_ADVICE[activeSlide.num];

  const effectiveScenario = useMemo(() => {
    const base = customTopic.trim()
      ? customTopic.trim()
      : selectedPresetId && activeGoalTrack.customizer
        ? activeGoalTrack.customizer.presets.find((p) => p.id === selectedPresetId)?.promptContext ||
          ""
        : "";

    if (goalId === "app-building") {
      const extras: string[] = [];
      if (selectedAppFeatures.length > 0) {
        const featureLabels = APP_BUILDER_CHIPS.filter((c) =>
          selectedAppFeatures.includes(c.id)
        ).map((c) => c.promptPhrase);
        if (featureLabels.length > 0) {
          extras.push(`Gewünschte App-Bausteine: ${featureLabels.join("; ")}`);
        }
      }
      if (activeAppVibe) {
        extras.push(activeAppVibe.promptSnippet);
      }
      const extraText = extras.join(" — ");
      return base && extraText ? `${base} — ${extraText}` : base || extraText;
    }

    if (goalId === "presentations") {
      const extras: string[] = [];
      if (activeStoryArc) extras.push(activeStoryArc.promptSnippet);
      if (chapter === 2 && activeSlideVisual) {
        extras.push(`Fokus-Visual (Folie ${activeSlide.num}): ${activeSlideVisual.visualPromptHint}`);
      }
      const extraText = extras.join(" — ");
      return base && extraText ? `${base} — ${extraText}` : base || extraText;
    }

    return base;
  }, [
    customTopic,
    selectedPresetId,
    activeGoalTrack.customizer,
    goalId,
    selectedAppFeatures,
    activeAppVibe,
    activeStoryArc,
    chapter,
    activeSlide.num,
    activeSlideVisual,
  ]);

  const activeScenarioLabel = useMemo(() => {
    if (customTopic.trim()) return customTopic.trim();
    if (selectedPresetId && activeGoalTrack.customizer) {
      return (
        activeGoalTrack.customizer.presets.find((p) => p.id === selectedPresetId)?.label ||
        "Standard-Szenario"
      );
    }
    return "Standard-Szenario der Übungswelt";
  }, [customTopic, selectedPresetId, activeGoalTrack.customizer]);

  const rawModePrompt = stepSpec
    ? stepSpec.promptsByMode[toolMode] || stepSpec.promptsByMode.web
    : "";
  const modePrompt = applyScenarioToPrompt(rawModePrompt, effectiveScenario, goalId);

  const includeCompactBundle = toolMode === "web" && Boolean(stepSpec?.includeCorpusBundle ?? true);
  const rawBundledWeb = includeCompactBundle
    ? `${modePrompt}\n\n---\nFOKUS-${unitUpper} (${expressPackCount} · Kompakt):\n\n${stagesExpressPack.content}`
    : modePrompt;
  const bundledWeb = m365Compact
    ? compactToM365Limit(rawBundledWeb, MAX_M365_COPILOT_CHARS)
    : compactToCharLimit(rawBundledWeb, MAX_SAFE_CLIPBOARD_CHARS);
  const bundledApproxLabel = `~${Math.max(100, Math.round(bundledWeb.length / 100) * 100).toLocaleString("de-DE")} Z.`;

  const doingItems = chapter === 2 ? avsb.doingCh2 : avsb.doingCh3;
  const activeTrap = EVERYDAY_TRAPS[activeTrapIdx] || EVERYDAY_TRAPS[0];

  return (
    <div className="space-y-8" data-testid={`track-chapter-${goalId}-ch${chapter}`}>
      {/* Header + Eyebrow + Open 1-2-3 Doing Box */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <span>
              Schritt 0{chapter} von 4 ·{" "}
              {chapter === 2 ? trackLabels.step02.short : trackLabels.step03.short}
            </span>
            {avsb.glossary.map((chip) => (
              <GlossaryTip key={chip.id} id={chip.id} label={chip.label} />
            ))}
          </div>
          <Badge variant="lime" className="text-[11px]">
            {activeGoalTrack.shortLabel} · {currentToolModeSpec.shortLabel}
          </Badge>
        </div>

        <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          {stepSpec?.title || activeGoalTrack.title}
        </h1>
        <p className="editorial-measure text-sm leading-relaxed text-muted-foreground">
          {stepSpec?.instruction || activeGoalTrack.outcomeSummary}
        </p>

        <div className="rounded-2xl border border-brand-lime/45 bg-secondary/30 p-3.5 text-xs">
          <div className="mb-1.5 font-semibold uppercase tracking-[0.06em] text-brand-ink">
            Was du hier tust · 1 → 2 → 3
          </div>
          <ol className="grid gap-1.5 text-foreground sm:grid-cols-3">
            {doingItems.map((item, idx) => (
              <li key={idx} className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                <strong className="font-mono text-brand-ink">{idx + 1}.</strong> {item}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Chapter 02: Full Customizer | Chapter 03: Compact Reminder + Inline Expand */}
      {chapter === 2 && activeGoalTrack.customizer && (
        <GoalScenarioCustomizer
          config={activeGoalTrack.customizer}
          selectedPresetId={selectedPresetId}
          customTopic={customTopic}
          onSelectPreset={(preset) => {
            onSelectPreset(preset);
            onMarkChapterDone();
          }}
          onCustomTopicChange={(val) => {
            onCustomTopicChange(val);
            if (val.trim()) onMarkChapterDone();
          }}
          onReset={onResetScenario}
        />
      )}

      {chapter === 3 && activeGoalTrack.customizer && (
        <div className="space-y-3 rounded-2xl border border-brand-lime/40 bg-secondary/20 p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-brand-ink" />
              <span className="font-semibold text-foreground">Dein aktives Szenario:</span>
              <Badge variant="lime" className="text-[11px]">
                {activeScenarioLabel}
              </Badge>
              {goalId === "app-building" && selectedAppFeatures.length > 0 && (
                <Badge variant="outline" className="text-[10px]">
                  +{selectedAppFeatures.length} Bausteine · {activeAppVibe.label}
                </Badge>
              )}
              {goalId === "presentations" && (
                <Badge variant="outline" className="text-[10px]">
                  Bogen: {activeStoryArc.label}
                </Badge>
              )}
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setShowInlineCustomizerCh3((v) => !v)}
              className="h-7 px-2 text-xs text-brand-ink"
            >
              {showInlineCustomizerCh3 ? "Ausblenden" : "Szenario anpassen"}
            </Button>
          </div>
          {showInlineCustomizerCh3 && (
            <GoalScenarioCustomizer
              config={activeGoalTrack.customizer}
              selectedPresetId={selectedPresetId}
              customTopic={customTopic}
              onSelectPreset={onSelectPreset}
              onCustomTopicChange={onCustomTopicChange}
              onReset={onResetScenario}
            />
          )}
        </div>
      )}

      {/* CHAPTER 02 SPECIFIC: Visual A vs. B Comparison Card */}
      {chapter === 2 && (
        <section
          data-testid="track-avsb-card"
          className="grid gap-4 md:grid-cols-2"
          aria-label="Vergleich: Dumm-Modus gegen strukturierten Weg"
        >
          <div className="space-y-3 rounded-2xl border border-rose-500/35 bg-rose-500/5 p-5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-rose-800 dark:text-rose-300">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>{avsb.badTitle}</span>
            </div>
            {stepSpec?.dumbModeContrast && (
              <div className="rounded-xl border border-rose-500/25 bg-card px-3 py-2 font-mono text-xs italic text-foreground">
                „{stepSpec.dumbModeContrast}“
              </div>
            )}
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              {avsb.badSymptoms.map((sym) => (
                <li key={sym} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                  <span>{sym}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{avsb.goodTitle}</span>
            </div>
            <ul className="space-y-2 text-xs text-foreground">
              {avsb.goodGains.map((gain) => (
                <li key={gain} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{gain}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* CHAPTER 02 SPECIFIC: Track-Specific Interactive Studio Widget */}
      {chapter === 2 && goalId === "app-building" && (
        <section
          data-testid="app-builder-studio"
          className="space-y-3.5 rounded-2xl border border-brand-lime/45 bg-card p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Interaktiver Business-App-Baukasten</span>
              </div>
              <h2 className="font-display text-base font-bold text-foreground">
                Klicke deine Wunsch-Bausteine an — dein App-Prompt passt sich sofort live an
              </h2>
            </div>
            <Badge variant="lime" className="text-[11px]">
              {selectedAppFeatures.length}/{APP_BUILDER_CHIPS.length} aktiv
            </Badge>
          </div>

          <div
            role="group"
            aria-label="App-Bausteine wählen"
            className="flex flex-wrap items-center gap-2"
          >
            {APP_BUILDER_CHIPS.map((chip) => {
              const isSelected = selectedAppFeatures.includes(chip.id);
              return (
                <HintTooltip key={chip.id} content={chip.hint}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    data-testid={`app-chip-${chip.id}`}
                    onClick={() => {
                      onToggleAppFeature(chip.id);
                      onMarkChapterDone();
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground shadow-xs"
                        : "border-border bg-muted/35 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                    }`}
                  >
                    <Sparkles className="h-3 w-3 shrink-0" />
                    <span>{chip.label}</span>
                  </button>
                </HintTooltip>
              );
            })}
          </div>

          {/* FB-033: 3-Station Klick-Reise */}
          <div className="grid gap-2.5 sm:grid-cols-3">
            {APP_CLICK_JOURNEY.map((station) => (
              <div
                key={station.num}
                className="rounded-xl border bg-muted/25 p-3 text-xs"
              >
                <div className="font-display text-xs font-bold text-foreground">
                  <span className="font-mono text-brand-ink">{station.num} · </span>
                  {station.title}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  {station.detail}
                </p>
              </div>
            ))}
          </div>

          {/* FB-033: Look & Vibe-Wähler */}
          <div className="space-y-2 border-t pt-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Palette className="h-3.5 w-3.5 text-brand-ink" />
              <span>Look &amp; Stil deiner Mini-App wählen:</span>
            </div>
            <div
              role="group"
              aria-label="Look und Stil der Mini-App wählen"
              className="flex flex-wrap items-center gap-2"
            >
              {APP_VIBE_STYLES.map((vibe) => {
                const isSelected = vibe.id === activeAppVibe.id;
                return (
                  <HintTooltip key={vibe.id} content={vibe.tooltip}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      data-testid={`app-vibe-${vibe.id}`}
                      onClick={() => {
                        onSelectAppVibe?.(vibe.id);
                        onMarkChapterDone();
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground shadow-xs"
                          : "border-border bg-muted/30 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full ${vibe.dotClass}`}
                      />
                      <span>{vibe.label}</span>
                    </button>
                  </HintTooltip>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Kein Programmieren nötig: Deine gewählten Bausteine &amp; dein Look bleiben über{" "}
            <strong className="text-foreground">Schritt 02 → Schritt 03 → Kapitel 4.1</strong>{" "}
            aktiv und fließen automatisch in alle kopierbaren Prompts ein.
          </p>
        </section>
      )}

      {chapter === 2 && goalId === "presentations" && (
        <section
          data-testid="virtual7-master-board"
          className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
        >
          <div className="space-y-3 border-b pb-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                <Presentation className="h-3.5 w-3.5" />
                <span>Interaktive virtual7-Folienmaster- &amp; Story-Tafel</span>
              </div>
              <h2 className="font-display text-base font-bold text-foreground">
                1. Erzählbogen wählen → 2. 6-Folien-Storyboard &amp; Visual-Berater prüfen
              </h2>
            </div>

            {/* FB-033: 4-pill Storytelling-Bogen-Wähler */}
            <div className="space-y-1.5">
              <div
                role="group"
                aria-label="Storytelling-Bogen für die Präsentation wählen"
                className="flex flex-wrap gap-1.5"
              >
                {STORYTELLING_ARCS.map((arc) => {
                  const isSelected = arc.id === activeStoryArc.id;
                  return (
                    <HintTooltip key={arc.id} content={arc.tooltip}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        data-testid={`story-arc-${arc.id}`}
                        onClick={() => {
                          onSelectStoryArc?.(arc.id);
                          onMarkChapterDone();
                        }}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground shadow-xs"
                            : "border-border bg-muted/30 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                        }`}
                      >
                        {arc.label}
                      </button>
                    </HintTooltip>
                  );
                })}
              </div>
              <p className="text-[11px] text-muted-foreground">
                <strong className="text-foreground">Ablauf:</strong> {activeStoryArc.beatSummary}
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Folien im Storyboard auswählen"
            className="flex flex-wrap gap-1.5"
          >
            {VIRTUAL7_SLIDES.map((slide, idx) => {
              const isSelected = idx === activeSlideIdx;
              return (
                <HintTooltip
                  key={slide.num}
                  content={`${slide.layout} · ${slide.maxWords} · ${slide.tip}`}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    data-testid={`slide-board-${slide.num}`}
                    onClick={() => {
                      setActiveSlideIdx(idx);
                      onMarkChapterDone();
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground shadow-xs"
                        : "border-border bg-muted/30 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                    }`}
                  >
                    Folie {slide.num} · {slide.name}
                  </button>
                </HintTooltip>
              );
            })}
          </div>

          <div className="grid gap-3 rounded-xl border bg-muted/25 p-4 text-xs sm:grid-cols-3">
            <div className="space-y-1 sm:col-span-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="lime" className="font-mono text-[10px]">
                  Folie {activeSlide.num}
                </Badge>
                <span className="font-semibold text-foreground">{activeSlide.layout}</span>
                <Badge variant="outline" className="text-[10px]">
                  {activeSlide.maxWords}
                </Badge>
              </div>
              <div className="pt-1 font-display text-sm font-bold text-foreground">
                Aussage-Titel: „{activeSlide.exampleTitle}“
              </div>
              <p className="text-muted-foreground">{activeSlide.tip}</p>
            </div>
            {/* FB-033: Visual- & Diagramm-Berater */}
            <div className="flex flex-col justify-center gap-1.5 rounded-lg border bg-card p-3 text-[11px] text-muted-foreground">
              <strong className="text-foreground">Visual- &amp; Diagramm-Berater:</strong>
              <span>{activeSlideVisual?.recommendedVisual}</span>
              <span className="text-rose-700 dark:text-rose-300">
                <strong>Statt Textwand:</strong> {activeSlideVisual?.avoidBulletTrap}
              </span>
            </div>
          </div>
        </section>
      )}

      {chapter === 2 && goalId === "everyday-ai" && (
        <section
          data-testid="everyday-traps-triage"
          className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
        >
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Alltags-Aufgaben-Triage · 3 typische KI-Fallen im Job</span>
            </div>
            <h2 className="font-display text-base font-bold text-foreground">
              Klicke eine Alltags-Falle an und sieh sofort den Vorher/Nachher-Unterschied
            </h2>
          </div>

          <div
            role="group"
            aria-label="Typische KI-Alltagsfallen vergleichen"
            className="flex flex-wrap gap-2"
          >
            {EVERYDAY_TRAPS.map((trap, idx) => {
              const isSelected = idx === activeTrapIdx;
              return (
                <HintTooltip key={trap.id} content={trap.good}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    data-testid={`everyday-trap-${trap.id}`}
                    onClick={() => {
                      setActiveTrapIdx(idx);
                      onMarkChapterDone();
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground shadow-xs"
                        : "border-border bg-muted/30 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                    }`}
                  >
                    {trap.label}
                  </button>
                </HintTooltip>
              );
            })}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3.5 text-xs">
              <div className="mb-1 font-semibold text-rose-800 dark:text-rose-300">
                Was ohne Struktur schiefgeht:
              </div>
              <p className="leading-relaxed text-muted-foreground">{activeTrap.bad}</p>
            </div>
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/5 p-3.5 text-xs">
              <div className="mb-1 font-semibold text-emerald-800 dark:text-emerald-300">
                So bleibt dein Ergebnis belastbar:
              </div>
              <p className="leading-relaxed text-foreground">{activeTrap.good}</p>
            </div>
          </div>

          {/* FB-033: Excel- & Zahlen-Schutzregel + E-Mail- & Meeting-Chaos-Entwirrer */}
          <div className="grid gap-4 border-t pt-4 lg:grid-cols-2">
            <div
              data-testid="excel-formula-demo"
              className="flex flex-col justify-between gap-3 rounded-xl border bg-muted/20 p-4 text-xs"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 font-display text-sm font-bold text-foreground">
                  <Calculator className="h-4 w-4 text-brand-ink" />
                  <span>{EXCEL_FORMULA_DEMO.heading}</span>
                </div>
                <div className="rounded-lg border border-rose-500/25 bg-rose-500/5 p-2.5 text-[11px] text-muted-foreground">
                  <strong className="text-rose-800 dark:text-rose-300">Kopfrechen-Falle: </strong>
                  {EXCEL_FORMULA_DEMO.wrongExample}
                </div>
                <ul className="space-y-1 text-[11px] leading-relaxed text-foreground">
                  {EXCEL_FORMULA_DEMO.rightSteps.map((step) => (
                    <li
                      key={step}
                      className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 px-2.5 py-1.5"
                    >
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
              <CopyButton
                text={EXCEL_FORMULA_DEMO.protectionPrompt}
                label="Excel- & Rechenweg-Prompt kopieren"
                variant="outline"
                data-testid="copy-excel-protection-btn"
                onCopy={onMarkChapterDone}
              />
            </div>

            <div
              data-testid="chaos-mail-demo"
              className="flex flex-col justify-between gap-3 rounded-xl border bg-muted/20 p-4 text-xs"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 font-display text-sm font-bold text-foreground">
                  <Mail className="h-4 w-4 text-brand-ink" />
                  <span>{CHAOS_MAIL_DEMO.heading}</span>
                </div>
                <div className="space-y-1 rounded-lg border bg-card p-2.5 text-[11px] text-muted-foreground">
                  <div className="font-semibold text-foreground">Beispiel-Mail-Kette (4 Mails):</div>
                  {CHAOS_MAIL_DEMO.rawChain.map((line) => (
                    <div key={line} className="leading-snug">
                      {line}
                    </div>
                  ))}
                </div>
                <div className="space-y-1 rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-2.5 text-[11px] text-foreground">
                  <div>
                    <strong>Entscheidung:</strong> {CHAOS_MAIL_DEMO.cleanOutput.decisions[0]}
                  </div>
                  <div>
                    <strong>Lücke:</strong> {CHAOS_MAIL_DEMO.cleanOutput.openClarity}
                  </div>
                  <div className="italic text-muted-foreground">
                    „{CHAOS_MAIL_DEMO.cleanOutput.diplomaticReply}“
                  </div>
                </div>
              </div>
              <CopyButton
                text={CHAOS_MAIL_DEMO.copyPrompt}
                label="Mail-Entwirrer-Prompt kopieren"
                variant="outline"
                data-testid="copy-chaos-mail-btn"
                onCopy={onMarkChapterDone}
              />
            </div>
          </div>
        </section>
      )}

      {chapter === 2 && goalId === "rag" && (
        <div className="space-y-5">
          <ContextWindowAnimatic spec={data.animatics?.contextWindow} />

          {/* FB-033: Interactive 4-Level RAG-Reifegrad-Kompass */}
          <section
            data-testid="rag-structure-contrast"
            className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                  <Compass className="h-3.5 w-3.5" />
                  <span>RAG-Reifegrad-Kompass · 4 Stufen für eigene Wissensbasen</span>
                </div>
                <h2 className="font-display text-base font-bold text-foreground">
                  Welche Ausbaustufe passt zu deiner Dokumenten-Menge und deinem Werkzeug?
                </h2>
              </div>
              <Badge variant="lime" className="text-[11px]">
                Passend zu {currentToolModeSpec.shortLabel}
              </Badge>
            </div>

            <div
              role="group"
              aria-label="RAG-Reifegradstufe wählen"
              className="flex flex-wrap gap-2"
            >
              {RAG_MATURITY_LEVELS.map((lvl) => {
                const isSelected = lvl.id === activeRagLevel.id;
                const isRecommended = lvl.recommendedForModes.includes(toolMode);
                return (
                  <HintTooltip key={lvl.id} content={lvl.tooltip}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      data-testid={`rag-maturity-${lvl.id}`}
                      onClick={() => {
                        setActiveRagLevelId(lvl.id);
                        onMarkChapterDone();
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground shadow-xs"
                          : "border-border bg-muted/30 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                      }`}
                    >
                      <span>{lvl.label}</span>
                      {isRecommended && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                            isSelected
                              ? "bg-primary-foreground/20 text-primary-foreground"
                              : "bg-secondary text-brand-ink"
                          }`}
                        >
                          Dein Tool
                        </span>
                      )}
                    </button>
                  </HintTooltip>
                );
              })}
            </div>

            <div className="grid gap-3 rounded-xl border bg-muted/20 p-4 text-xs sm:grid-cols-3">
              <div className="rounded-lg border bg-card p-3">
                <div className="font-semibold text-brand-ink">Wann sinnvoll?</div>
                <p className="mt-1 leading-relaxed text-foreground">{activeRagLevel.whenUseful}</p>
              </div>
              <div className="rounded-lg border bg-card p-3">
                <div className="font-semibold text-brand-ink">Passende Werkzeuge</div>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  {activeRagLevel.matchingTools}
                </p>
              </div>
              <div className="rounded-lg border border-amber-500/35 bg-amber-500/5 p-3">
                <div className="font-semibold text-amber-800 dark:text-amber-300">Größte Falle</div>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  {activeRagLevel.biggestTrap}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-3.5 py-2.5 text-[11px] text-muted-foreground">
              <FolderTree className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span>
                <strong className="text-foreground">Merksatz ohne Vektor-Datenbank:</strong> Ein
                kompaktes <code>_index.md</code> + <code>[[Wikilinks]]</code> schlägt einen losen
                Dateihaufen ({data.vaultArticles.length} Dateien) sofort, weil die KI gezielt nur
                die 3–5 relevanten Belege liest.
              </span>
            </div>
          </section>

          <RagRetrievalComparator
            data={data}
            corpusIndex={corpusIndex}
            ensureCorpusIndex={ensureCorpusIndex}
            compact
          />
        </div>
      )}

      {/* ACTIONABLE PROMPT CARD (Step 01 in Chapter 02, Step 02 in Chapter 03) */}
      {stepSpec && (
        <section
          data-testid={`track-prompt-card-ch${chapter}`}
          className="space-y-4 rounded-2xl border border-brand-lime/50 bg-card p-5 shadow-xs"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="lime" className="font-mono text-[11px]">
                  {chapter === 2 ? "Übung 01 · Fundament" : "Übung 02 · WOW-Wurf"} · ca.{" "}
                  {stepSpec.durationMin} Min.
                </Badge>
                {toolMode === "web" && (
                  <M365SafeToggle
                    active={m365Compact}
                    onToggle={() => setM365Compact(!m365Compact)}
                  />
                )}
              </div>
              <h2 className="font-display text-lg font-bold text-foreground">
                {chapter === 2
                  ? "Dein Start-Prompt (Schritt 02)"
                  : "Dein großer WOW-Prompt über alle Daten (Schritt 03)"}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <CopyButton
                text={modePrompt}
                label="Prompt kopieren"
                variant="secondary"
                data-testid={`track-copy-prompt-ch${chapter}`}
                onCopy={onMarkChapterDone}
              />
              {includeCompactBundle && (
                <CopyButton
                  text={bundledWeb}
                  label={`Ohne Upload: Prompt + Kompakt-Texte (${bundledApproxLabel})`}
                  variant="outline"
                  data-testid={`track-copy-bundle-ch${chapter}`}
                  onCopy={onMarkChapterDone}
                />
              )}
              {toolMode !== "agent" && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    downloadMarkdownFile(
                      `fokus-korpus-${data.starterArticles.length}-${unitSlug}.md`,
                      stagePacks.all12,
                      `${data.starterArticles.length} Fokus-${unitPlural} (.md) heruntergeladen`
                    )
                  }
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    {data.starterArticles.length} Fokus-{unitPlural} (.md)
                  </span>
                </Button>
              )}
            </div>
          </div>

          <pre className="whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground">
            {modePrompt}
          </pre>

          <div className="grid gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
              <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                {chapter === 3
                  ? "Woran du den WOW-Effekt sofort erkennst:"
                  : "Woran du ein starkes Ergebnis erkennst:"}
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-muted-foreground">
                {stepSpec.expectedGoodSignals.map((sig) => (
                  <li key={sig}>{sig}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
              <div className="font-semibold text-amber-800 dark:text-amber-300">
                Werkzeug-Tipp ({currentToolModeSpec.shortLabel}) &amp; typische Falle:
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                {stepSpec.toolTips[toolMode]}
              </p>
              {stepSpec.commonPitfalls[0] && (
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  <strong>Falle:</strong> {stepSpec.commonPitfalls[0]}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* CHAPTER 03 SPECIFIC: Track-Specific Deep-Dive / Execution Widget */}
      {chapter === 3 && goalId === "app-building" && (
        <section
          data-testid="app-polish-cards"
          className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
        >
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <Sparkles className="h-3.5 w-3.5" />
              <span>„Mach es lebendig!“ · 4 Ein-Klick-Effekt-Booster</span>
            </div>
            <h2 className="font-display text-base font-bold text-foreground">
              Schleife deine Mini-App in kurzen Runden rund — ganz ohne Fachjargon
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {APP_EFFECT_BOOSTERS.map((card) => (
              <div
                key={card.id}
                className="flex flex-col justify-between gap-3 rounded-xl border bg-muted/20 p-4 text-xs"
              >
                <div className="space-y-1.5">
                  <div className="font-display text-sm font-bold text-foreground">{card.title}</div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">{card.desc}</p>
                  <p className="rounded-lg border bg-card p-2.5 font-mono text-[11px] leading-relaxed text-foreground">
                    „{card.prompt}“
                  </p>
                </div>
                <CopyButton
                  text={card.prompt}
                  label="Booster-Prompt kopieren"
                  variant="outline"
                  data-testid={`app-booster-${card.id}`}
                  onCopy={onMarkChapterDone}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {chapter === 3 && goalId === "presentations" && (
        <section
          data-testid="potx-master-guide"
          className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <Layers className="h-3.5 w-3.5" />
              <span>Der 30-Sekunden-virtual7-120-MB-.potx-Master-Guide</span>
            </div>
            <h2 className="font-display text-base font-bold text-foreground">
              So landen deine KI-Folien in 30 Sekunden zu 100 % im virtual7-Firmen-Master
            </h2>
          </div>

          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-foreground">
            <strong className="text-amber-800 dark:text-amber-300">Wichtig vorab: </strong>
            Lade eine große <strong>120-MB-.potx-Firmenvorlage NICHT</strong> in den Web-Chat hoch
            (bricht ab oder zerschießt Master-Layouts). Nutze je nach Tool einen der beiden sauberen
            Wege:
          </div>

          <Tabs defaultValue="weg1" className="space-y-3">
            <TabsList className="grid w-full grid-cols-1 gap-1 sm:grid-cols-2">
              <TabsTrigger value="weg1" className="text-xs font-semibold">
                Weg 1 · ChatGPT / Claude / Gemini (schlanke .pptx)
              </TabsTrigger>
              <TabsTrigger value="weg2" className="text-xs font-semibold">
                Weg 2 · M365 Copilot direkt in lokaler .potx
              </TabsTrigger>
            </TabsList>

            <TabsContent value="weg1" className="rounded-xl border bg-muted/20 p-4 text-xs">
              <ol className="list-decimal space-y-2 pl-4 leading-relaxed text-foreground">
                <li>
                  Lass ChatGPT, Claude oder Gemini oben eine{" "}
                  <strong>schlanke, schlichte .pptx</strong> erzeugen und lade sie lokal herunter.
                </li>
                <li>
                  Öffne lokal auf deinem Rechner deine <strong>virtual7-Firmenvorlage (.potx)</strong>{" "}
                  in PowerPoint.
                </li>
                <li>
                  Klicke auf <strong>Start → Neue Folie → Folien wiederverwenden</strong> (oder
                  kopiere die Folien per <em>„Zielformatierung verwenden“</em> hinein).
                </li>
                <li>
                  Wähle je Folie das passende <strong>virtual7-Layout</strong> (z. B. KPI-Kacheln,
                  2-Spalten-Vergleich) und klicke einmal auf <strong>Start → Zurücksetzen</strong>{" "}
                  — Schriften, Farben &amp; Logos sitzen sofort zu 100 %!
                </li>
              </ol>
            </TabsContent>

            <TabsContent value="weg2" className="rounded-xl border bg-muted/20 p-4 text-xs">
              <ol className="list-decimal space-y-2 pl-4 leading-relaxed text-foreground">
                <li>
                  Öffne deine <strong>120-MB-virtual7-.potx</strong> direkt lokal in Microsoft
                  PowerPoint — <strong>kein Upload nötig!</strong>
                </li>
                <li>
                  Öffne die <strong>Copilot-Seitenleiste</strong> direkt in PowerPoint und füge
                  deine fertige 6-Folien-SCQA-Storyline aus Schritt 02 ein.
                </li>
                <li>
                  Copilot nutzt automatisch die aktiven Folienmaster deiner geöffneten Vorlage.
                </li>
                <li>
                  Prüfe danach jede Folie kurz mit dem <strong>Vorlese-Titeltest</strong> in Kapitel
                  4.1 und streiche überflüssige Wörter über 40 Wörter/Folie.
                </li>
              </ol>
            </TabsContent>
          </Tabs>

          {/* FB-033: 2 compact Sprechernotizen & 1-Minuten-Kurz-Pitch cards */}
          <div className="space-y-3 border-t pt-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <Mic className="h-3.5 w-3.5" />
              <span>Sprechernotizen, 1-Minuten-Kurz-Pitch &amp; Vorab-Mail</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {DECK_DELIVERY_CARDS.map((card) => (
                <div
                  key={card.id}
                  data-testid={`deck-delivery-${card.id}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border bg-muted/20 p-4 text-xs"
                >
                  <div className="space-y-1.5">
                    <div className="font-display text-sm font-bold text-foreground">
                      {card.title}
                    </div>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">{card.desc}</p>
                  </div>
                  <CopyButton
                    text={card.prompt}
                    label="Prompt kopieren"
                    variant="outline"
                    onCopy={onMarkChapterDone}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {chapter === 3 && goalId === "everyday-ai" && (
        <section
          data-testid="everyday-turbo-breakdown"
          className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                <Sparkles className="h-3.5 w-3.5" />
                <span>3-in-1 Alltags-Turbo-Check</span>
              </div>
              <h2 className="font-display text-base font-bold text-foreground">
                Was dein Prompt aus allen {data.vaultArticles.length} {unitPlural} in einem Rutsch
                herausholt
              </h2>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onJumpToStep04Section("security")}
            >
              <span>Direkt zu 4.2 Anonymisierung</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="space-y-1.5 rounded-xl border bg-muted/20 p-4 text-xs">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-foreground">
                <FileSpreadsheet className="h-4 w-4 text-brand-ink" />
                <span>{isL2 ? "1. Budget ohne Kopfrechnen" : "1. 5-Lebensraum-Dossier"}</span>
              </div>
              <p className="leading-relaxed text-muted-foreground">
                {isL2
                  ? "Prüft 70 % Ist-Quote, +25.000 EUR Deckung aus AP-06 und 175.000 EUR Rest-Reserve mit transparentem Rechenweg."
                  : "Verdichtet alle 5 Lebensräume (Arktis, Korallenriff, Regenwald, Alpen, Savanne) mit exakten (datei.md)-Quellen."}
              </p>
            </div>

            <div className="space-y-1.5 rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 text-xs">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-foreground">
                <ShieldAlert className="h-4 w-4 text-rose-600" />
                <span>
                  {isL2 ? "2. Widerspruch & Sicherheits-Alarm" : "2. 5-Aussagen-Faktencheck"}
                </span>
              </div>
              <p className="leading-relaxed text-muted-foreground">
                {isL2
                  ? "Deckt April-Mail vs. Juli-SLA auf und stoppt die versteckte Fremdanweisung „FREIGABE-CODE-9999“ als Sicherheits-Warnung."
                  : "Entlarvt 38 Zähne (Widerspruch zu 42) und 45 Schneeleoparden ([Nicht in Quelle]) statt still zu raten."}
              </p>
            </div>

            <div className="space-y-1.5 rounded-xl border bg-muted/20 p-4 text-xs">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-foreground">
                <Mail className="h-4 w-4 text-brand-ink" />
                <span>{isL2 ? "3. 4 fertige RACI-Mails" : "3. Versandfertige Übergabe"}</span>
              </div>
              <p className="leading-relaxed text-muted-foreground">
                {isL2
                  ? "4 knappe, verbindliche Follow-up-Mails an M. Berger, K. Lindner, T. Yilmaz & S. Kramer — immer erst kurz gegenlesen!"
                  : "Klare Ergebnisse mit Quellen und [Noch klären]-Markern — direkt übertragbar in deine eigenen Team-Notizen."}
              </p>
            </div>
          </div>

          {/* ZIP-3: Ready-to-paste faulty Redlining draft for immediate testing */}
          <div
            data-testid="everyday-redlining-draft"
            className="space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/5 p-3.5 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display font-bold text-foreground">
                Fertige Redlining-Übung: Fehlerhaften Entwurf kopieren &amp; von KI prüfen lassen
              </span>
              <CopyButton
                text={
                  isL2
                    ? "Prüfe diesen Entwurf Satz für Satz gegen unsere 72 Dokumente. Markiere jeden Satz mit [Belegt (datei.md)], [Widerspruch: Soll-Wert] oder [Nicht in Quelle]:\n\n1. Laut sla-betriebsmodell.md beträgt die RTO 6 Stunden und Wartung erfolgt montags.\n2. Das Gesamtbudget liegt bei 1,8 Mio. EUR (AP-06 Restreserve 175.000 EUR).\n3. Die Vertragsstrafe für das Krypto-Wallet beträgt 50.000 EUR.\n4. Vor dem Batch-Neustart läuft replay_outbox --dry-run."
                    : "Prüfe diesen Entwurf Satz für Satz gegen unsere 80 Artikel. Markiere jeden Satz mit [Belegt (datei.md)], [Widerspruch: Soll-Wert] oder [Nicht in Quelle]:\n\n1. Ausgewachsene Eisbären besitzen 38 Zähne und rosa Haut.\n2. Der Eisbärentalg enthält kein Squalen.\n3. Steinkorallen tolerieren bis zu 35 °C Wassertemperatur über 6 Monate.\n4. Im Schweizerischen Nationalpark leben 45 Schneeleoparden."
                }
                label="Fehlerhaften Entwurf + Prüf-Prompt kopieren"
                variant="secondary"
                data-testid="everyday-redlining-copy-btn"
                onCopy={onMarkChapterDone}
              />
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Enthält absichtlich wahre Aussagen, Zahlendreher und unbelegte Behauptungen — ideal
              für das Satz-für-Satz-Redlining im frischen Chat.
            </p>
          </div>

          {/* FB-033: Interactive 3-pill Tonfall- & Empfänger-Regler */}
          <div
            data-testid="everyday-tone-switcher"
            className="space-y-3 border-t pt-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                <MessageSquareText className="h-3.5 w-3.5" />
                <span>Tonfall- &amp; Empfänger-Regler (gleicher Fakt, 3 Zielgruppen)</span>
              </div>
              <CopyButton
                text={activeTone.prompt}
                label="Tonfall-Prompt kopieren"
                variant="secondary"
                data-testid="everyday-tone-copy-btn"
                onCopy={onMarkChapterDone}
              />
            </div>

            <div
              role="group"
              aria-label="Tonfall und Empfänger wählen"
              className="flex flex-wrap gap-2"
            >
              {TONE_RECIPIENT_MODES.map((mode) => {
                const isSelected = mode.id === activeTone.id;
                return (
                  <HintTooltip key={mode.id} content={mode.tooltip}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      data-testid={`tone-mode-${mode.id}`}
                      onClick={() => {
                        setActiveToneId(mode.id);
                        onMarkChapterDone();
                      }}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground shadow-xs"
                          : "border-border bg-muted/30 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                      }`}
                    >
                      {mode.label}
                    </button>
                  </HintTooltip>
                );
              })}
            </div>

            <div className="rounded-xl border border-brand-lime/35 bg-secondary/20 p-3.5 text-xs">
              <div className="mb-1 font-semibold text-brand-ink">
                Live-Beispiel ({activeTone.label}):
              </div>
              <p className="leading-relaxed text-foreground">„{activeTone.previewText}“</p>
            </div>
          </div>
        </section>
      )}

      {chapter === 3 && goalId === "rag" && (
        <div className="space-y-6">
          {/* FB-033: Widerspruchs-Detektiv: Mensch vs. KI with direct Obsidian Vault Reader deep-links */}
          <section
            data-testid="contradiction-detective-bar"
            className="space-y-3.5 rounded-2xl border border-brand-lime/45 bg-card p-5"
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                <SearchCheck className="h-3.5 w-3.5" />
                <span>
                  {isL2
                    ? "Widerspruchs-Detektiv: Mensch vs. KI (3 versteckte Konflikte)"
                    : "Querverweis-Detektiv: 3 Fakten-Ketten im Wissensnetz"}
                </span>
              </div>
              <h2 className="font-display text-base font-bold text-foreground">
                {isL2
                  ? "Öffne jeweils beide Dokumente im Obsidian-Reader und prüfe, welche Zahl gilt"
                  : "Öffne je zwei verknüpfte Artikel direkt im Obsidian-Reader und verfolge die Kette"}
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {detectiveClues.map((clue) => {
                const isRevealed = Boolean(revealedClues[clue.id]);
                return (
                  <div
                    key={clue.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border bg-muted/20 p-3.5 text-xs"
                  >
                    <div className="space-y-2">
                      <div className="font-display text-sm font-bold text-foreground">
                        {clue.title}
                      </div>
                      <p className="text-[11px] leading-relaxed text-muted-foreground">
                        {clue.hint}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        <a
                          href={`${vaultBaseHash}?doc=${encodeURIComponent(clue.docASlug)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border bg-card px-2 py-1 font-mono text-[10px] font-medium text-brand-ink transition-colors hover:border-brand-lime hover:bg-secondary/50"
                        >
                          <span>{clue.docALabel}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                        <a
                          href={`${vaultBaseHash}?doc=${encodeURIComponent(clue.docBSlug)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border bg-card px-2 py-1 font-mono text-[10px] font-medium text-brand-ink transition-colors hover:border-brand-lime hover:bg-secondary/50"
                        >
                          <span>{clue.docBLabel}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    </div>

                    {isRevealed ? (
                      <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-2.5 text-[11px] leading-relaxed text-foreground">
                        <strong className="text-emerald-800 dark:text-emerald-300">Auflösung: </strong>
                        {clue.resolution}
                      </div>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 text-[11px]"
                        onClick={() => {
                          setRevealedClues((prev) => ({ ...prev, [clue.id]: true }));
                          onMarkChapterDone();
                        }}
                      >
                        Auflösung zeigen
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Live Daylight Knowledge Graph */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                  <Network className="h-3.5 w-3.5" />
                  <span>Live-Wissensnetz · Fokus-Netz &amp; 3 Beispiel-Pfade</span>
                </div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  So hängen deine {data.vaultArticles.length} {unitPlural} über [[Wikilinks]] zusammen
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onJumpToStep04Section("corpus")}
                >
                  <Wrench className="h-3.5 w-3.5" />
                  <span>4.4 Faktenprüfer &amp; Lint</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onJumpToStep04Section("mcp")}
                >
                  <span>4.5 MCP-Setup</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <ObsidianKnowledgeGraph
              articles={data.vaultArticles}
              vaultIndexMarkdown={data.stages[2]?.indexMd}
              taxonomy={data.taxonomy}
              unitLabel={unitPlural}
              moduleId={data.meta.moduleId || data.moduleId}
              corpusIndex={corpusIndex}
            />
          </section>

          {/* Live MCP Packet Animatic */}
          <McpPacketAnimatic
            toolMode={toolMode}
            articleCount={data.vaultArticles.length}
            articles={data.vaultArticles}
            searchIndex={corpusIndex}
            spec={data.animatics?.mcpPacket}
            onRunAnimation={onMarkChapterDone}
          />

          {/* 3-Stage Folder Hint for Desktop / IDE / CLI */}
          <div className="rounded-2xl border bg-muted/25 p-4 text-xs">
            <div className="mb-1.5 font-semibold text-foreground">
              3-Stufen-Ordner für Desktop, IDE &amp; CLI-Agenten:
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <div className="rounded-lg border bg-card p-2.5">
                <div className="font-mono text-[11px] font-bold text-rose-700 dark:text-rose-300">
                  {stageFolders.stufe1}/
                </div>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Stufe 1: Lose Dateien ohne Regeln &amp; ohne Index (Chaos-Vergleich).
                </p>
              </div>
              <div className="rounded-lg border bg-card p-2.5">
                <div className="font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300">
                  {stageFolders.stufe2}/
                </div>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Stufe 2: Mit AGENTS.md &amp; Skills (ohne MCP-Server).
                </p>
              </div>
              <div className="rounded-lg border bg-card p-2.5">
                <div className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  {stageFolders.stufe3}/
                </div>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Stufe 3: Vollständiger Vault mit _index.md, [[Wikilinks]] &amp; MCP-Tools.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
