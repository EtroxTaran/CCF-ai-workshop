import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookCheck,
  Clock,
  Download,
  Eye,
  FileCode2,
  FolderPlus,
  MessageSquareWarning,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { AnonymizationDrillCard } from "@/components/guidance/AnonymizationDrillCard";
import { AudioGuideChip } from "@/components/guidance/AudioGuideChip";
import { ByouRuleBuilder } from "@/components/guidance/ByouRuleBuilder";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { GoalScenarioCustomizer } from "@/components/guidance/GoalScenarioCustomizer";
import { LethalTrifectaCard } from "@/components/guidance/LethalTrifectaCard";
import { M365SafeToggle } from "@/components/guidance/M365SafeToggle";
import { applyScenarioToPrompt } from "@/data/goalTracks";
import { getStep04Chapters, STEP04_TRACK_CONTEXT } from "@/data/step04TrackContext";
import {
  APP_MONDAY_SHARE_TABS,
  AUDIENCE_OBJECTION_ROLES,
  buildTimeSaverPrompt,
  EMPTY_INDEX_MD_TEMPLATE,
  OWN_KB_SOURCE_CHIPS,
  PERSPECTIVE_LENSES,
  TIME_SAVER_PRESETS,
  WISSENS_TUEV_COPY_BLOCK,
  WISSENS_TUEV_RULES,
} from "@/data/trackUpgrades";
import {
  MondayWorkflowAuditCard,
  type MondayPlanSnapshot,
} from "@/components/guidance/MondayWorkflowAuditCard";
import {
  OutputValidatorWidget,
  readStoredValidatorDraft,
  type ValidatorDraftSnapshot,
} from "@/components/guidance/OutputValidatorWidget";
import {
  WorkshopSummaryExport,
  type OutcomeGateStatus,
} from "@/components/guidance/WorkshopSummaryExport";
import { InBrowserCorpusLab } from "@/components/participant/InBrowserCorpusLab";
import { McpConfigTabs } from "@/components/participant/McpConfigTabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  compactToCharLimit,
  compactToM365Limit,
  MAX_M365_COPILOT_CHARS,
  MAX_SAFE_CLIPBOARD_CHARS,
} from "@/lib/compactPacks";
import { downloadMarkdownFile } from "@/lib/exportCorpusMd";
import { normalizeLiveFacilitatorConfig } from "@/lib/normalizeFacilitator";
import { useM365CompactMode } from "@/hooks/useWorkshopState";
import type {
  ModuleValidationContext,
  OutputValidationResult,
  RulebookFormat,
} from "@/lib/outputValidator";
import type {
  CorpusSearchIndex,
  ExpressPackage,
  GoalId,
  GoalTrackSpec,
  ToolMode,
  ToolModeSpec,
  WorkshopDataset,
  WorkshopStepId,
} from "@/types/workshop";

export type Step04Section = "lab" | "security" | "rulebook" | "corpus" | "mcp";

export interface Step04ChapterMeta {
  id: Step04Section;
  num: string;
  label: string;
  shortLabel: string;
  optional?: boolean;
}

export const STEP04_CHAPTERS: Step04ChapterMeta[] = [
  {
    id: "lab",
    num: "4.1",
    label: "4.1 · Praxis-Übung & Check",
    shortLabel: "Praxis-Übung & Check",
  },
  {
    id: "security",
    num: "4.2",
    label: "4.2 · Sicherheit & Anonymisierung",
    shortLabel: "Sicherheit & Anonymisierung",
  },
  {
    id: "rulebook",
    num: "4.3",
    label: "4.3 · Hausregel & Spickzettel",
    shortLabel: "Hausregel & Spickzettel",
  },
  {
    id: "corpus",
    num: "4.4",
    label: "4.4 · Faktenprüfer-Labor (Optional)",
    shortLabel: "Faktenprüfer-Labor",
    optional: true,
  },
  {
    id: "mcp",
    num: "4.5",
    label: "4.5 · MCP-Setup (Optional)",
    shortLabel: "MCP-Setup",
    optional: true,
  },
];

const GOAL_GLOSSARY_CHIPS: Record<GoalId, Array<{ id: string; label: string }>> = {
  prompting: [
    { id: "sycophancy", label: "Ja-Sager-Effekt?" },
    { id: "reverse-prompting", label: "Reverse Prompting?" },
    { id: "compound-engineering", label: "Compound Engineering?" },
  ],
  "app-building": [{ id: "definition-of-done", label: "Definition of Done?" }],
  presentations: [
    { id: "scqa", label: "SCQA?" },
    { id: "action-title", label: "Action-Title?" },
    { id: "ghost-deck", label: "Rohgliederung?" },
  ],
  "everyday-ai": [
    { id: "redlining", label: "Redlining?" },
    { id: "pii-anonymisierung", label: "PII-Schutz?" },
    { id: "prompt-injection", label: "Prompt Injection?" },
  ],
  rag: [
    { id: "rag", label: "RAG?" },
    { id: "context-rot", label: "Context Rot?" },
    { id: "mcp", label: "MCP?" },
  ],
};

export interface Step04GoalLabProps {
  data: WorkshopDataset;
  moduleId: string;
  goalTracks: GoalTrackSpec[];
  activeGoalTrack: GoalTrackSpec;
  goalId: GoalId;
  onStartTrackFromBeginning?: (id: GoalId) => void;
  toolMode: ToolMode;
  currentToolModeSpec: ToolModeSpec;
  stagesExpressPack: ExpressPackage;
  stagePacks: { all12: string };
  stageFolders: { stufe1: string; stufe2: string; stufe3: string };
  isSyntheticData: boolean;
  unitPlural: string;
  unitSlug: string;
  unitUpper: string;
  expressPackCount: number;
  validationContext: ModuleValidationContext;
  outputValidations: Partial<Record<GoalId, { passed: boolean; score: number }>>;
  onValidated: (res: OutputValidationResult & { isDemo?: boolean }) => void;
  setRubricChecked: (updater: (prev: Record<string, boolean>) => Record<string, boolean>) => void;
  onRulebookChange: (st: {
    agentsMd: string;
    trapQuestion: string;
    passed: boolean;
    format?: RulebookFormat;
  }) => void;
  rulebookSnapshot: { agentsMd: string; trapQuestion: string; format: RulebookFormat };
  outcomeGates: OutcomeGateStatus[];
  mondayPlan: MondayPlanSnapshot | null;
  setMondayPlan: (plan: MondayPlanSnapshot) => void;
  onGoToStep: (step: WorkshopStepId) => void;
  corpusIndex: CorpusSearchIndex | null;
  ensureCorpusIndex: () => Promise<CorpusSearchIndex>;
  resetEpoch: number;
  activeSection: Step04Section;
  onSelectSection: (section: Step04Section) => void;
  showWebMcp: boolean;
  onToggleWebMcp: () => void;
  selectedPresetId?: string | null;
  customTopic?: string;
  onSelectPreset?: (preset: { id: string; label: string; promptContext: string } | null) => void;
  onCustomTopicChange?: (val: string) => void;
  onResetScenario?: () => void;
  appFeatureSummary?: string;
}

export function Step04GoalLab({
  data,
  moduleId,
  goalTracks,
  activeGoalTrack,
  goalId,
  onStartTrackFromBeginning,
  toolMode,
  currentToolModeSpec,
  stagesExpressPack,
  stagePacks,
  stageFolders,
  isSyntheticData,
  unitPlural,
  unitSlug,
  unitUpper,
  expressPackCount,
  validationContext,
  outputValidations,
  onValidated,
  setRubricChecked,
  onRulebookChange,
  rulebookSnapshot,
  outcomeGates,
  mondayPlan,
  setMondayPlan,
  onGoToStep,
  corpusIndex,
  ensureCorpusIndex,
  resetEpoch,
  activeSection,
  onSelectSection,
  showWebMcp,
  onToggleWebMcp,
  selectedPresetId: controlledPresetId,
  customTopic: controlledCustomTopic,
  onSelectPreset: controlledOnSelectPreset,
  onCustomTopicChange: controlledOnCustomTopicChange,
  onResetScenario: controlledOnResetScenario,
  appFeatureSummary = "",
}: Step04GoalLabProps) {
  const prefersReduced = useReducedMotion();
  const [m365Compact, setM365Compact] = useM365CompactMode();
  const canShowMcpTab = toolMode !== "web" || goalId === "rag" || showWebMcp;

  const [validatedDraft, setValidatedDraft] = useState<ValidatorDraftSnapshot | null>(() =>
    readStoredValidatorDraft(moduleId, goalId)
  );
  const [localPresetId, setLocalPresetId] = useState<string | null>(null);
  const [localCustomTopic, setLocalCustomTopic] = useState("");
  const [activeLensId, setActiveLensId] = useState<string>(PERSPECTIVE_LENSES[0].id);
  const [activeObjectionRoleId, setActiveObjectionRoleId] = useState<string>(
    AUDIENCE_OBJECTION_ROLES[0].id
  );
  const [activeTimeSaverPresetId, setActiveTimeSaverPresetId] = useState<string | null>(
    TIME_SAVER_PRESETS[0].id
  );
  const [timeSaverInput, setTimeSaverInput] = useState<string>(TIME_SAVER_PRESETS[0].exampleTask);
  const [activeKbSourceId, setActiveKbSourceId] = useState<string>(OWN_KB_SOURCE_CHIPS[0].id);

  const activeLens =
    PERSPECTIVE_LENSES.find((l) => l.id === activeLensId) || PERSPECTIVE_LENSES[0];
  const activeObjectionRole =
    AUDIENCE_OBJECTION_ROLES.find((r) => r.id === activeObjectionRoleId) ||
    AUDIENCE_OBJECTION_ROLES[0];
  const activeKbSource =
    OWN_KB_SOURCE_CHIPS.find((s) => s.id === activeKbSourceId) || OWN_KB_SOURCE_CHIPS[0];
  const timeSaverPrompt = useMemo(() => buildTimeSaverPrompt(timeSaverInput), [timeSaverInput]);

  const isScenarioControlled = controlledOnCustomTopicChange !== undefined;
  const selectedPresetId = isScenarioControlled ? (controlledPresetId ?? null) : localPresetId;
  const customTopic = isScenarioControlled ? (controlledCustomTopic ?? "") : localCustomTopic;

  useEffect(() => {
    setValidatedDraft(readStoredValidatorDraft(moduleId, goalId));
    if (!isScenarioControlled) {
      setLocalPresetId(null);
      setLocalCustomTopic("");
    }
  }, [moduleId, goalId, resetEpoch, isScenarioControlled]);

  const effectiveScenario = useMemo(() => {
    const base = customTopic.trim()
      ? customTopic.trim()
      : selectedPresetId && activeGoalTrack.customizer
        ? activeGoalTrack.customizer.presets.find((p) => p.id === selectedPresetId)?.promptContext ||
          ""
        : "";
    if (goalId === "app-building" && appFeatureSummary) {
      return base ? `${base} — ${appFeatureSummary}` : appFeatureSummary;
    }
    return base;
  }, [customTopic, selectedPresetId, activeGoalTrack.customizer, goalId, appFeatureSummary]);

  // For non-prompting tracks, Chapters 02 & 03 already own Steps 01 & 02; Chapter 4.1 focuses on Step 03 + Quality Check!
  const visibleTrackSteps = useMemo(
    () => (goalId === "prompting" ? activeGoalTrack.steps : activeGoalTrack.steps.slice(2)),
    [goalId, activeGoalTrack.steps]
  );

  // Preload corpusSearchIndex so OutputValidatorWidget contradiction checks run live immediately
  useEffect(() => {
    void ensureCorpusIndex().catch(() => {
      // handled cleanly inside ensureCorpusIndex
    });
  }, [ensureCorpusIndex]);

  // Normalize optional L2/L1 facilitator config shapes cleanly
  const normalizedFacilitator = useMemo(
    () => normalizeLiveFacilitatorConfig(data.liveFacilitatorConfig),
    [data.liveFacilitatorConfig]
  );

  const activeGoalValidation = outputValidations[goalId];
  const anyGoalValidated = Object.values(outputValidations).some((v) => Boolean(v?.passed));
  const goalGlossaryChips = GOAL_GLOSSARY_CHIPS[goalId] || [];
  const trackCtx = STEP04_TRACK_CONTEXT[goalId];
  const chapters = useMemo(
    () => getStep04Chapters(goalId, toolMode, activeGoalTrack.shortLabel),
    [goalId, toolMode, activeGoalTrack.shortLabel]
  );
  const chapById = (id: Step04Section) =>
    chapters.find((c) => c.id === id) || STEP04_CHAPTERS.find((c) => c.id === id)!;

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <span>Schritt 04 von 4 · Praxis &amp; Abschluss</span>
            {goalGlossaryChips.map((chip) => (
              <GlossaryTip key={chip.id} id={chip.id} label={chip.label} />
            ))}
            {(toolMode === "agent" || toolMode === "ide") && (
              <GlossaryTip id="mcp" label="MCP?" />
            )}
          </div>

          <Badge
            variant={
              activeGoalValidation?.passed ? "success" : anyGoalValidated ? "secondary" : "outline"
            }
            className="text-[11px]"
          >
            {activeGoalValidation?.passed
              ? `${activeGoalTrack.shortLabel}: geprüft (${activeGoalValidation.score}/4)`
              : anyGoalValidated
                ? `${activeGoalTrack.shortLabel}: Vorschau (noch nicht geprüft)`
                : `${activeGoalTrack.shortLabel}: noch offen`}
          </Badge>
        </div>

        <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          {activeGoalTrack.title}
        </h1>
        <p className="editorial-measure text-sm leading-relaxed text-muted-foreground">
          {activeGoalTrack.outcomeSummary} (Werkzeug:{" "}
          <strong className="text-foreground">{currentToolModeSpec.label}</strong>)
        </p>
        <div className="rounded-2xl border border-brand-lime/45 bg-secondary/30 p-3.5 text-xs">
          <div className="mb-1.5 font-semibold uppercase tracking-[0.06em] text-brand-ink">
            Was du hier tust · {goalId === "rag" ? "4.1 → 4.2 → 4.3 → 4.4" : "4.1 → 4.2 → 4.3"}
          </div>
          <ol
            className={`grid gap-1.5 text-foreground ${
              goalId === "rag" ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"
            }`}
          >
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">4.1</strong> Praxis-Übung für{" "}
              <strong>{activeGoalTrack.shortLabel}</strong> im 3-Schritt-Qualitäts-Check prüfen.
            </li>
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">4.2</strong>{" "}
              {trackCtx.security.anonymizationHint}
            </li>
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">4.3</strong> Eigene{" "}
              <strong>{trackCtx.rulebook.presetBadge.split("(")[0].trim()}</strong> &amp;
              Spickzettel sichern.
            </li>
            {goalId === "rag" && (
              <li className="rounded-lg border border-brand-lime/50 bg-card px-2.5 py-1.5">
                <strong className="font-mono text-brand-ink">4.4</strong> Live-Suche,
                Faktenprüfer &amp; <strong>Vault-Lint</strong> direkt testen.
              </li>
            )}
          </ol>
        </div>
        <AudioGuideChip
          clipId="step-04"
          moduleId={moduleId}
          audioGuides={data.audioGuides}
          toolMode={toolMode}
        />
      </div>

      {/* FB-034: Clear Active-Track Banner instead of confusing mid-Step-04 Goal Switcher */}
      <div
        data-testid="step4-active-track-banner"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-lime/45 bg-card px-4 py-3 text-xs shadow-sm"
      >
        <div className="min-w-0 space-y-0.5">
          <div className="font-display text-xs font-bold text-foreground">
            Aktiver Pfad: {activeGoalTrack.shortLabel} · Abschluss-Kapitel 4.1–
            {canShowMcpTab ? "4.5" : "4.4"}
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Alle Kapitel 4.1 bis {canShowMcpTab ? "4.5" : "4.4"} gehören direkt zu deinem Pfad{" "}
            <strong className="text-foreground">{activeGoalTrack.shortLabel}</strong> (Feinschliff
            &amp; Check, Sicherheit, Hausregel/Spickzettel &amp; Faktenprüfer).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onGoToStep("methods")}
            className="h-8 gap-1 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kapitel 02/03 ansehen</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onGoToStep("start")}
            className="h-8 text-xs text-muted-foreground hover:text-foreground"
          >
            Pfad auf Schritt 01 wechseln
          </Button>
        </div>
      </div>

      {/* FB-022: Clear Numbered Chapter Header Bar (4.1 -> 4.2 -> 4.3 -> 4.4 [+ 4.5]) */}
      <Tabs
        value={activeSection}
        onValueChange={(v) => onSelectSection(v as Step04Section)}
        className="space-y-6"
      >
        <div
          data-testid="step4-chapter-bar"
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-brand-lime/40 bg-card p-2 shadow-sm"
        >
          <TabsList className="no-scrollbar flex h-auto flex-1 flex-wrap justify-start gap-1.5 border-0 bg-transparent p-0">
            <TabsTrigger
              value="lab"
              data-testid="step4-tab-lab"
              className="gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-semibold data-[state=active]:border-brand-lime data-[state=active]:bg-secondary/70"
            >
              <Sparkles className="h-3.5 w-3.5 text-brand-ink" />
              <span>{chapById("lab").label}</span>
            </TabsTrigger>
            <TabsTrigger
              value="security"
              data-testid="step4-tab-security"
              className="gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-semibold data-[state=active]:border-brand-lime data-[state=active]:bg-secondary/70"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-brand-ink" />
              <span>{chapById("security").label}</span>
            </TabsTrigger>
            <TabsTrigger
              value="rulebook"
              data-testid="step4-tab-rulebook"
              className="gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-semibold data-[state=active]:border-brand-lime data-[state=active]:bg-secondary/70"
            >
              <BookCheck className="h-3.5 w-3.5 text-brand-ink" />
              <span>{chapById("rulebook").label}</span>
            </TabsTrigger>
            <HintTooltip content={trackCtx.corpusLab.purpose}>
              <TabsTrigger
                value="corpus"
                data-testid="step4-tab-corpus"
                className="gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-semibold data-[state=active]:border-brand-lime data-[state=active]:bg-secondary/70"
              >
                <Wrench className="h-3.5 w-3.5 text-brand-ink" />
                <span>{chapById("corpus").label}</span>
              </TabsTrigger>
            </HintTooltip>
            {canShowMcpTab && (
              <HintTooltip
                content={
                  toolMode === "web"
                    ? "Ausblick für IDE & CLI: Im Web-Chat brauchst du MCP nicht — sieh hier, wie Code-Editoren direkt auf deine Wissensbasis zugreifen."
                    : trackCtx.mcp.ideCliTip
                }
              >
                <TabsTrigger
                  value="mcp"
                  data-testid="step4-tab-mcp"
                  className="gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-semibold data-[state=active]:border-brand-lime data-[state=active]:bg-secondary/70"
                >
                  <FileCode2 className="h-3.5 w-3.5 text-brand-ink" />
                  <span>{chapById("mcp").label}</span>
                </TabsTrigger>
              </HintTooltip>
            )}
          </TabsList>
          {toolMode === "web" && goalId !== "rag" && (
            <HintTooltip content="Blendet den optionalen MCP-Setup-Tab ein (lokale Werkzeug-Anbindung für Code-Editoren & CLI-Agenten). Im Web-Chat brauchst du MCP nicht.">
              <button
                type="button"
                data-testid="toggle-web-mcp"
                aria-pressed={showWebMcp}
                onClick={onToggleWebMcp}
                className="ml-auto rounded-lg border bg-muted/40 px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground"
              >
                {showWebMcp ? "Entwickler: MCP ausblenden" : "Entwickler: MCP-Setup"}
              </button>
            </HintTooltip>
          )}
        </div>

        {/* 4.1: Active 3-Step Deep Goal Lab + Unified 3-Step Quality Check */}
        <TabsContent value="lab" forceMount className="space-y-8 data-[state=inactive]:hidden">
          <section data-testid="goal-lab-steps" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-foreground">
                {goalId === "prompting"
                  ? `4.1 · Dein 3-Schritte-Fahrplan (${currentToolModeSpec.label})`
                  : `4.1 · Feinschliff, Härtetest & Qualitäts-Check (${currentToolModeSpec.label})`}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                {toolMode === "web" && (
                  <M365SafeToggle
                    active={m365Compact}
                    onToggle={() => setM365Compact(!m365Compact)}
                  />
                )}
                {toolMode !== "agent" && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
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

            {goalId !== "prompting" && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-muted/25 px-4 py-3 text-xs">
                <span className="text-muted-foreground">
                  <strong className="text-foreground">Bereits erledigt:</strong> Fundament (Schritt
                  02) &amp; großer WOW-Wurf (Schritt 03) gehören jetzt als eigene Kapitel zu deinem
                  Pfad „{activeGoalTrack.shortLabel}“. Hier folgt der Feinschliff &amp; Qualitäts-Check.
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onGoToStep("methods")}
                    className="h-7 px-2.5 text-[11px]"
                  >
                    Zu Schritt 02
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onGoToStep("stages")}
                    className="h-7 px-2.5 text-[11px]"
                  >
                    Zu Schritt 03
                  </Button>
                </div>
              </div>
            )}

            {activeGoalTrack.customizer && (
              <GoalScenarioCustomizer
                config={activeGoalTrack.customizer}
                selectedPresetId={selectedPresetId}
                customTopic={customTopic}
                onSelectPreset={(preset) => {
                  if (controlledOnSelectPreset) {
                    controlledOnSelectPreset(preset);
                  } else {
                    setLocalPresetId(preset ? preset.id : null);
                    if (preset) setLocalCustomTopic("");
                  }
                }}
                onCustomTopicChange={(val) => {
                  if (controlledOnCustomTopicChange) {
                    controlledOnCustomTopicChange(val);
                  } else {
                    setLocalCustomTopic(val);
                    if (val.trim()) setLocalPresetId(null);
                  }
                }}
                onReset={() => {
                  if (controlledOnResetScenario) {
                    controlledOnResetScenario();
                  } else {
                    setLocalPresetId(null);
                    setLocalCustomTopic("");
                  }
                }}
              />
            )}

            <div className="space-y-4">
              {visibleTrackSteps.map((gStep) => {
                // FB-033: Replace thin passive e-step-3 box in everyday-ai with interactive Mein Wochen-Zeitfresser-Konverter
                if (goalId === "everyday-ai" && (gStep.id === "e-step-3" || gStep.isActionStep)) {
                  return (
                    <div
                      key={gStep.id}
                      data-testid="everyday-time-saver-converter"
                      className="space-y-4 rounded-2xl border border-brand-lime/50 bg-card p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="lime" className="font-mono text-[11px]">
                              Schritt {gStep.num} · Mein Montag-Transfer
                            </Badge>
                            <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-foreground">
                              <Clock className="h-4 w-4 text-brand-ink" />
                              <span>Mein Wochen-Zeitfresser-Konverter</span>
                            </h3>
                          </div>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            Wähle deinen größten wöchentlichen Zeitfresser (oder tippe ihn in 1 Zeile
                            ein) — der Prompt baut dir sofort eine wiederverwendbare Montagmorgen-Vorlage.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <CopyButton
                            text={timeSaverPrompt}
                            label="Vorlagen-Prompt kopieren"
                            variant="secondary"
                            data-testid="time-saver-copy-btn"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const targetEl = document.getElementById("output-validator-section");
                              targetEl?.scrollIntoView({
                                behavior: prefersReduced ? "auto" : "smooth",
                                block: "start",
                              });
                            }}
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                            <span>Zum Qualitäts-Check</span>
                          </Button>
                        </div>
                      </div>

                      <div
                        role="group"
                        aria-label="Typischen Wochen-Zeitfresser wählen"
                        className="flex flex-wrap gap-2"
                      >
                        {TIME_SAVER_PRESETS.map((preset) => {
                          const isSelected = activeTimeSaverPresetId === preset.id;
                          return (
                            <HintTooltip key={preset.id} content={preset.tooltip}>
                              <button
                                type="button"
                                aria-pressed={isSelected}
                                data-testid={`time-saver-preset-${preset.id}`}
                                onClick={() => {
                                  setActiveTimeSaverPresetId(preset.id);
                                  setTimeSaverInput(preset.exampleTask);
                                }}
                                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                  isSelected
                                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                                    : "border-border bg-muted/30 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                                }`}
                              >
                                {preset.label}
                              </button>
                            </HintTooltip>
                          );
                        })}
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="time-saver-input"
                          className="text-xs font-semibold text-foreground"
                        >
                          Deine wiederkehrende Aufgabe (1 Zeile):
                        </label>
                        <Input
                          id="time-saver-input"
                          data-testid="time-saver-input"
                          value={timeSaverInput}
                          onChange={(e) => {
                            setTimeSaverInput(e.target.value);
                            setActiveTimeSaverPresetId(null);
                          }}
                          placeholder="z. B. Montags-Statusbericht aus 5 Team-Notizen für die Abteilungsleitung"
                          className="text-xs"
                        />
                      </div>

                      <pre className="whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-3.5 font-mono text-xs leading-relaxed text-foreground">
                        {timeSaverPrompt}
                      </pre>
                    </div>
                  );
                }

                const isPromptingLensStep = goalId === "prompting" && gStep.num === "03";
                const rawModePrompt = isPromptingLensStep
                  ? activeLens.prompt
                  : gStep.promptsByMode[toolMode] || gStep.promptsByMode.web;
                const modePrompt = gStep.isActionStep
                  ? rawModePrompt
                  : applyScenarioToPrompt(rawModePrompt, effectiveScenario, goalId);
                const includeCompactBundle =
                  toolMode === "web" &&
                  (gStep.includeCorpusBundle ?? (!gStep.isActionStep && gStep.num !== "03"));
                const rawBundledWeb = includeCompactBundle
                  ? `${modePrompt}\n\n---\nFOKUS-${unitUpper} (${expressPackCount} · Kompakt):\n\n${stagesExpressPack.content}`
                  : modePrompt;
                const bundledWeb = m365Compact
                  ? compactToM365Limit(rawBundledWeb, MAX_M365_COPILOT_CHARS)
                  : compactToCharLimit(rawBundledWeb, MAX_SAFE_CLIPBOARD_CHARS);
                const bundledApproxLabel = `~${Math.max(100, Math.round(bundledWeb.length / 100) * 100).toLocaleString("de-DE")} Z.`;
                return (
                  <div key={gStep.id} className="space-y-3 rounded-2xl border bg-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="lime" className="font-mono text-[11px]">
                            Schritt {gStep.num} · ca. {gStep.durationMin} Min. Richtwert
                          </Badge>
                          <h3 className="font-display text-base font-bold text-foreground">
                            {gStep.title}
                          </h3>
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {gStep.instruction}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {gStep.isActionStep ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              const targetId =
                                gStep.actionTargetId || "output-validator-section";
                              const targetEl = document.getElementById(targetId);
                              targetEl?.scrollIntoView({
                                behavior: prefersReduced ? "auto" : "smooth",
                                block: "start",
                              });
                            }}
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                            <span>Zum Qualitäts-Check springen</span>
                          </Button>
                        ) : (
                          <>
                            <CopyButton
                              text={modePrompt}
                              label="Prompt kopieren"
                              variant="secondary"
                              data-testid={`step4-copy-prompt-${gStep.num}`}
                            />
                            {includeCompactBundle && (
                              <CopyButton
                                text={bundledWeb}
                                label={`Ohne Upload: Prompt + Kompakt-Texte (${bundledApproxLabel})`}
                                variant="outline"
                                data-testid={`step4-copy-bundle-${gStep.num}`}
                              />
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* FB-033: Perspektiv-Wechsel-Sparring 3-lens switcher inside Prompting Step 03 header */}
                    {isPromptingLensStep && (
                      <div
                        data-testid="prompting-perspective-lenses"
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-lime/40 bg-secondary/20 px-3.5 py-2.5 text-xs"
                      >
                        <span className="inline-flex items-center gap-1.5 font-semibold text-brand-ink">
                          <Eye className="h-3.5 w-3.5" />
                          <span>Perspektiv-Wechsel-Sparring:</span>
                        </span>
                        <div
                          role="group"
                          aria-label="Prüf-Perspektive für Schritt 03 wählen"
                          className="flex flex-wrap gap-1.5"
                        >
                          {PERSPECTIVE_LENSES.map((lens) => {
                            const isSelected = lens.id === activeLens.id;
                            return (
                              <HintTooltip key={lens.id} content={lens.tooltip}>
                                <button
                                  type="button"
                                  aria-pressed={isSelected}
                                  data-testid={`perspective-lens-${lens.id}`}
                                  onClick={() => setActiveLensId(lens.id)}
                                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                    isSelected
                                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                                      : "border-border bg-card text-foreground hover:border-brand-lime hover:bg-secondary/50"
                                  }`}
                                >
                                  {lens.label}
                                </button>
                              </HintTooltip>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {gStep.dumbModeContrast && (
                      <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 px-3 py-2 text-xs text-muted-foreground">
                        <span className="font-semibold text-rose-700 dark:text-rose-300">
                          A (Dumm-Modus — so besser nicht):{" "}
                        </span>
                        <span className="italic">„{gStep.dumbModeContrast}“</span>
                      </div>
                    )}

                    <pre className="whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-3.5 font-mono text-xs leading-relaxed text-foreground">
                      {modePrompt}
                    </pre>

                    <div className="grid gap-2 text-xs sm:grid-cols-2">
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
                        <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                          Woran du ein starkes Ergebnis erkennst:
                        </div>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-muted-foreground">
                          {gStep.expectedGoodSignals.map((sig) => (
                            <li key={sig}>{sig}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
                        <div className="font-semibold text-amber-800 dark:text-amber-300">
                          Werkzeug-Tipp &amp; typische Falle:
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {gStep.toolTips[toolMode]}
                        </p>
                        {gStep.commonPitfalls[0] && (
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            <strong>Falle:</strong> {gStep.commonPitfalls[0]}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* FB-033: Track-specific 4.1 Power-Up Cards directly above OutputValidatorWidget */}
          {goalId === "app-building" && (
            <section
              data-testid="app-monday-share-card"
              className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Am Montag teilen — ohne IT-Ticket</span>
                  </div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    So nutzt dein Team deine fertige Mini-App sofort im Arbeitsalltag
                  </h2>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onSelectSection("security")}
                >
                  <span>Zu 4.2 Sicherheit</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>

              <Tabs defaultValue={APP_MONDAY_SHARE_TABS[0].id} className="space-y-3">
                <TabsList className="grid h-auto w-full grid-cols-1 gap-1 sm:grid-cols-3">
                  {APP_MONDAY_SHARE_TABS.map((tab) => (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="text-xs font-semibold"
                    >
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {APP_MONDAY_SHARE_TABS.map((tab) => (
                  <TabsContent
                    key={tab.id}
                    value={tab.id}
                    className="space-y-2.5 rounded-xl border bg-muted/20 p-4 text-xs"
                  >
                    <div className="font-display text-sm font-bold text-foreground">
                      {tab.headline}
                    </div>
                    <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed text-foreground">
                      {tab.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                    <p className="rounded-lg border border-brand-lime/35 bg-secondary/20 px-3 py-2 text-[11px] text-muted-foreground">
                      <strong className="text-foreground">Praxis-Tipp: </strong>
                      {tab.tip}
                    </p>
                  </TabsContent>
                ))}
              </Tabs>
            </section>
          )}

          {goalId === "presentations" && (
            <section
              data-testid="audience-objection-simulator"
              className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                    <MessageSquareWarning className="h-3.5 w-3.5" />
                    <span>Publikums-Einwand-Simulator &amp; Backup-Folien</span>
                  </div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    Simuliere die 3 härtesten Rückfragen vor dem Termin — inkl. belegter Backup-Antworten
                  </h2>
                </div>
                <CopyButton
                  text={activeObjectionRole.prompt}
                  label="Einwand-Prompt kopieren"
                  variant="secondary"
                  data-testid="objection-copy-btn"
                />
              </div>

              <div
                role="group"
                aria-label="Kritische Publikumsrolle wählen"
                className="flex flex-wrap gap-2"
              >
                {AUDIENCE_OBJECTION_ROLES.map((role) => {
                  const isSelected = role.id === activeObjectionRole.id;
                  return (
                    <HintTooltip key={role.id} content={role.tooltip}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        data-testid={`objection-role-${role.id}`}
                        onClick={() => setActiveObjectionRoleId(role.id)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground shadow-xs"
                            : "border-border bg-muted/30 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                        }`}
                      >
                        {role.label}
                      </button>
                    </HintTooltip>
                  );
                })}
              </div>

              <div className="text-[11px] text-muted-foreground">
                <strong className="text-foreground">Fokus dieser Rolle:</strong>{" "}
                {activeObjectionRole.focus}
              </div>

              <pre className="whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-3.5 font-mono text-xs leading-relaxed text-foreground">
                {activeObjectionRole.prompt}
              </pre>
            </section>
          )}

          {goalId === "rag" && (
            <section
              data-testid="rag-own-kb-and-tuev"
              className="grid gap-4 lg:grid-cols-2"
            >
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-lime/45 bg-card p-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                        <FolderPlus className="h-3.5 w-3.5" />
                        <span>Eigene Wissensbasis in 5 Minuten</span>
                      </div>
                      <h2 className="font-display text-base font-bold text-foreground">
                        Wähle deine Quellenart → sofort startklar
                      </h2>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      data-testid="download-index-template-btn"
                      onClick={() =>
                        downloadMarkdownFile(
                          "_index-vorlage.md",
                          EMPTY_INDEX_MD_TEMPLATE,
                          "_index-vorlage.md heruntergeladen"
                        )
                      }
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>_index-vorlage.md</span>
                    </Button>
                  </div>

                  <div
                    role="group"
                    aria-label="Quellenart für eigene Wissensbasis wählen"
                    className="flex flex-wrap gap-1.5"
                  >
                    {OWN_KB_SOURCE_CHIPS.map((src) => {
                      const isSelected = src.id === activeKbSource.id;
                      return (
                        <HintTooltip key={src.id} content={src.tooltip}>
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            data-testid={`kb-source-${src.id}`}
                            onClick={() => setActiveKbSourceId(src.id)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              isSelected
                                ? "border-primary bg-primary text-primary-foreground shadow-xs"
                                : "border-border bg-muted/30 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                            }`}
                          >
                            {src.label}
                          </button>
                        </HintTooltip>
                      );
                    })}
                  </div>

                  <pre className="whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-3 font-mono text-[11px] leading-relaxed text-foreground">
                    {activeKbSource.prompt}
                  </pre>
                </div>

                <CopyButton
                  text={activeKbSource.prompt}
                  label="Struktur-Prompt kopieren"
                  variant="secondary"
                  data-testid="kb-source-copy-btn"
                />
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-lime/45 bg-card p-5">
                <div className="space-y-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Wissens-TÜV · 4 Hygiene-Regeln fürs Team</span>
                    </div>
                    <h2 className="font-display text-base font-bold text-foreground">
                      Damit deine Wissensbasis auch in 6 Monaten noch zuverlässig bleibt
                    </h2>
                  </div>

                  <ul className="space-y-2 text-xs">
                    {WISSENS_TUEV_RULES.map((rule) => (
                      <li key={rule.id} className="rounded-xl border bg-muted/20 p-3">
                        <div className="font-semibold text-foreground">{rule.title}</div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                          {rule.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <CopyButton
                  text={WISSENS_TUEV_COPY_BLOCK}
                  label="Wissens-TÜV-Regeln kopieren"
                  variant="outline"
                  data-testid="wissens-tuev-copy-btn"
                />
              </div>
            </section>
          )}

          <div id="output-validator-section" className="scroll-mt-20">
            <OutputValidatorWidget
              key={`${moduleId}-${goalId}-${resetEpoch}`}
              moduleId={moduleId}
              goalId={goalId}
              goalTitle={activeGoalTrack.shortLabel}
              ctx={validationContext}
              corpusArticles={data.vaultArticles}
              corpusSearchIndex={corpusIndex}
              savedPassed={Boolean(activeGoalValidation?.passed)}
              savedScore={activeGoalValidation?.score}
              onValidated={onValidated}
              onDraftChange={setValidatedDraft}
              onHumanCheckChange={(checks) => {
                if (checks.sendReady && checks.secondOpinion) {
                  setRubricChecked((prev) => {
                    const next = { ...prev };
                    for (const item of activeGoalTrack.rubric) {
                      if (item.required) next[item.id] = true;
                    }
                    return next;
                  });
                }
              }}
            />
          </div>
        </TabsContent>

        {/* 4.2: Security & Anonymization Drills (track-tailored) */}
        <TabsContent value="security" forceMount className="space-y-6 data-[state=inactive]:hidden">
          <div
            data-testid="step4-security-track-focus"
            className="space-y-3 rounded-2xl border border-brand-lime/45 bg-secondary/25 p-5 text-xs"
          >
            <div className="space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-ink">
                Fokus für deinen Pfad · {activeGoalTrack.shortLabel}
              </div>
              <h3 className="font-display text-base font-bold text-foreground">
                {trackCtx.security.focusHeadline}
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {trackCtx.security.primaryRisk}
              </p>
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              {trackCtx.security.topRules.map((ruleText) => (
                <div
                  key={ruleText}
                  className="rounded-xl border bg-card p-3 text-[11px] leading-relaxed text-foreground"
                >
                  {ruleText}
                </div>
              ))}
            </div>
          </div>

          <AnonymizationDrillCard
            isFinance={isSyntheticData}
            trackHint={trackCtx.security.anonymizationHint}
          />
          <LethalTrifectaCard
            scenario={normalizedFacilitator.lethalTrifectaScenario}
            highlightTrap={trackCtx.security.highlightTrifectaTrap}
            trackLabel={activeGoalTrack.shortLabel}
            trackNote={trackCtx.security.trifectaTrackNote}
          />
        </TabsContent>

        {/* 4.3: Rulebook Builder + Monday Workflow Audit + Spickzettel Export + Transfer-Brücke */}
        <TabsContent value="rulebook" forceMount className="space-y-8 data-[state=inactive]:hidden">
          <ByouRuleBuilder
            key={`${moduleId}-${resetEpoch}`}
            moduleId={moduleId}
            goalId={goalId}
            goalLabel={activeGoalTrack.shortLabel}
            rolePresets={data.transferBridge}
            toolMode={toolMode}
            onRulebookChange={onRulebookChange}
          />

          <MondayWorkflowAuditCard
            key={`monday-${moduleId}-${resetEpoch}`}
            moduleId={moduleId}
            goalId={goalId}
            goalLabel={activeGoalTrack.shortLabel}
            onChange={setMondayPlan}
          />

          <WorkshopSummaryExport
            moduleId={moduleId}
            moduleTitle={data.meta.title}
            goalId={goalId}
            goalTitle={activeGoalTrack.shortLabel}
            toolMode={toolMode}
            toolLabel={currentToolModeSpec.label}
            gates={outcomeGates}
            generatedAgentsMd={rulebookSnapshot.agentsMd}
            generatedTrapQuestion={rulebookSnapshot.trapQuestion}
            generatedRuleFormat={rulebookSnapshot.format}
            mondayPlan={mondayPlan}
            validatedOutput={
              validatedDraft?.result
                ? {
                    input: validatedDraft.input,
                    score: validatedDraft.result.score,
                    maxScore: validatedDraft.result.maxScore,
                    passed: validatedDraft.result.passed,
                    summary: validatedDraft.result.summary,
                    isDemoResult: validatedDraft.isDemoResult,
                  }
                : null
            }
            onResetToStart={() => onGoToStep("start")}
          />

          <section className="space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                Transfer-Brücke · In deinen Arbeitsalltag übertragen
              </div>
              <h2 className="font-display text-xl font-bold">
                {data.transferBridge.length} Rollen-Vorlagen ({data.meta.cluster})
              </h2>
              <p className="editorial-measure text-sm text-muted-foreground">
                Übertrage die drei Muster (CO-STAR/RISEN, verbindliche Regeln, verknüpfte
                Wissensbasis) direkt auf deinen Arbeitsbereich — immer unter Einhaltung der
                geltenden Datenschutz- und Compliance-Regeln.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {data.transferBridge.map((role) => (
                <div
                  key={role.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border bg-card p-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-foreground">
                        {role.title}
                      </h3>
                      <Badge variant="outline" className="text-[10px]">
                        {role.workshopPattern}
                      </Badge>
                    </div>
                    <div className="text-xs font-medium text-brand-ink">{role.roles}</div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      <strong className="text-foreground">Praxis-Einsatz: </strong>
                      {role.ccfUseCase}
                    </p>
                    <div className="rounded-xl bg-muted/50 p-2.5 text-[11px] leading-relaxed text-muted-foreground">
                      <strong className="text-foreground">Leitplanke: </strong>
                      {role.guardrailRule}
                    </div>
                    <pre className="whitespace-pre-wrap break-words rounded-xl border bg-muted/35 p-3 font-mono text-[11px] leading-relaxed text-foreground">
                      {role.starterPrompt}
                    </pre>
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t pt-3">
                    <CopyButton
                      text={role.starterPrompt}
                      label="Starter-Prompt kopieren"
                      variant="default"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </TabsContent>

        {/* 4.4: In-Browser Corpus Search + Claim Verify + Live Vault-Lint */}
        <TabsContent value="corpus" forceMount className="data-[state=inactive]:hidden">
          <InBrowserCorpusLab
            data={data}
            corpusIndex={corpusIndex}
            ensureCorpusIndex={ensureCorpusIndex}
            toolMode={toolMode}
            unitPlural={unitPlural}
            unitSlug={unitSlug}
            resetEpoch={resetEpoch}
            goalId={goalId}
            goalLabel={activeGoalTrack.shortLabel}
          />
        </TabsContent>

        {/* 4.5: 9-Client MCP Setup (Optional / Outlook in Web-Chat) */}
        {canShowMcpTab && (
          <TabsContent value="mcp" forceMount className="data-[state=inactive]:hidden">
            <McpConfigTabs
              mcpConfigs={data.mcpConfigs}
              stageFolders={stageFolders}
              toolMode={toolMode}
              isSyntheticData={isSyntheticData}
              goalId={goalId}
              goalLabel={activeGoalTrack.shortLabel}
            />
          </TabsContent>
        )}
      </Tabs>

      {/* FB-034: Launch next track cleanly from Chapter 02 instead of switching mid-Step-04 */}
      {onStartTrackFromBeginning && (
        <section
          data-testid="step4-next-track-launcher"
          className="space-y-3 rounded-2xl border bg-muted/20 p-4"
        >
          <div className="space-y-0.5">
            <div className="font-display text-sm font-bold text-foreground">
              Fertig mit „{activeGoalTrack.shortLabel}“? Nächsten Pfad komplett ab Kapitel 02 starten
            </div>
            <p className="text-xs text-muted-foreground">
              Jeder Pfad startet sauber mit seinen eigenen Kapiteln 02 &amp; 03 — alle bereits
              geprüften Ergebnisse bleiben gespeichert.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {goalTracks
              .filter((track) => track.id !== goalId)
              .map((track) => {
                const isValidated = Boolean(outputValidations[track.id]?.passed);
                return (
                  <button
                    key={track.id}
                    type="button"
                    data-testid={`launch-track-${track.id}`}
                    onClick={() => onStartTrackFromBeginning(track.id)}
                    className="flex flex-col justify-between gap-1.5 rounded-xl border bg-card p-3 text-left transition-colors hover:border-brand-lime hover:bg-secondary/30"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-display text-xs font-bold text-foreground">
                        {track.shortLabel}
                      </span>
                      {isValidated ? (
                        <Badge variant="success" className="text-[10px]">
                          Geprüft
                        </Badge>
                      ) : (
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
                      )}
                    </div>
                    <span className="text-[11px] leading-snug text-muted-foreground">
                      {track.badge}
                    </span>
                  </button>
                );
              })}
          </div>
        </section>
      )}
    </div>
  );
}
