import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  BookCheck,
  Check,
  Download,
  FileCode2,
  ShieldAlert,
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
};

export interface Step04GoalLabProps {
  data: WorkshopDataset;
  moduleId: string;
  goalTracks: GoalTrackSpec[];
  activeGoalTrack: GoalTrackSpec;
  goalId: GoalId;
  onSelectGoal: (id: GoalId) => void;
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
}

export function Step04GoalLab({
  data,
  moduleId,
  goalTracks,
  activeGoalTrack,
  goalId,
  onSelectGoal,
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
}: Step04GoalLabProps) {
  const prefersReduced = useReducedMotion();
  const [m365Compact, setM365Compact] = useM365CompactMode();
  const canShowMcpTab = toolMode !== "web" || showWebMcp;

  const [validatedDraft, setValidatedDraft] = useState<ValidatorDraftSnapshot | null>(() =>
    readStoredValidatorDraft(moduleId, goalId)
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [customTopic, setCustomTopic] = useState("");

  useEffect(() => {
    setValidatedDraft(readStoredValidatorDraft(moduleId, goalId));
    setSelectedPresetId(null);
    setCustomTopic("");
  }, [moduleId, goalId, resetEpoch]);

  const effectiveScenario = useMemo(() => {
    if (customTopic.trim()) return customTopic.trim();
    if (!selectedPresetId || !activeGoalTrack.customizer) return "";
    return (
      activeGoalTrack.customizer.presets.find((p) => p.id === selectedPresetId)?.promptContext || ""
    );
  }, [customTopic, selectedPresetId, activeGoalTrack.customizer]);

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
            Was du hier tust · 4.1 → 4.2 → 4.3
          </div>
          <ol className="grid gap-1.5 text-foreground sm:grid-cols-3">
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">4.1</strong> Praxis-Übung im KI-Tool
              durchspielen &amp; im <strong>3-Schritt-Qualitäts-Check</strong> prüfen.
            </li>
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">4.2</strong> Daten anonymisieren &amp; 3
              typische Sicherheits-Fallen kennen.
            </li>
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">4.3</strong> Eigene Hausregel bauen &amp;
              als <strong>Spickzettel</strong> für Montag sichern.
            </li>
          </ol>
        </div>
        <AudioGuideChip
          clipId="step-04"
          moduleId={moduleId}
          audioGuides={data.audioGuides}
          toolMode={toolMode}
        />
      </div>

      {/* 4-Goal Quick Switcher */}
      <div
        role="group"
        aria-label="Workshop-Ziel wählen"
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
      >
        {goalTracks.map((track) => {
          const isActive = track.id === goalId;
          const isValidated = Boolean(outputValidations[track.id]?.passed);
          return (
            <button
              key={track.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectGoal(track.id)}
              className={`flex flex-col justify-between gap-1 rounded-xl border p-3.5 text-left transition-all ${
                isActive
                  ? "border-primary bg-secondary/50 ring-1 ring-primary"
                  : "bg-card hover:bg-muted/40"
              }`}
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
                  isActive && <Check className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
                )}
              </div>
              <span className="text-[11px] text-muted-foreground">{track.badge}</span>
            </button>
          );
        })}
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
              <span>4.1 · Praxis-Übung &amp; Check</span>
            </TabsTrigger>
            <TabsTrigger
              value="security"
              data-testid="step4-tab-security"
              className="gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-semibold data-[state=active]:border-brand-lime data-[state=active]:bg-secondary/70"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-brand-ink" />
              <span>4.2 · Sicherheit &amp; Anonymisierung</span>
            </TabsTrigger>
            <TabsTrigger
              value="rulebook"
              data-testid="step4-tab-rulebook"
              className="gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-semibold data-[state=active]:border-brand-lime data-[state=active]:bg-secondary/70"
            >
              <BookCheck className="h-3.5 w-3.5 text-brand-ink" />
              <span>4.3 · Hausregel &amp; Spickzettel</span>
            </TabsTrigger>
            <HintTooltip content="Optionales Labor: Prüft einzelne Behauptungen direkt im Browser gegen die Wissensbasis und findet per Vault-Lint Widersprüche, verwaiste Artikel und defekte Verknüpfungen.">
              <TabsTrigger
                value="corpus"
                data-testid="step4-tab-corpus"
                className="gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-semibold data-[state=active]:border-brand-lime data-[state=active]:bg-secondary/70"
              >
                <Wrench className="h-3.5 w-3.5 text-brand-ink" />
                <span>4.4 · Faktenprüfer-Labor (Optional)</span>
              </TabsTrigger>
            </HintTooltip>
            {canShowMcpTab && (
              <HintTooltip content="MCP (Model Context Protocol): Lokale Werkzeug-Anbindung für Code-Editoren (Cursor, Antigravity, VS Code) und CLI-Agenten — im normalen Web-Chat nicht nötig.">
                <TabsTrigger
                  value="mcp"
                  data-testid="step4-tab-mcp"
                  className="gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-semibold data-[state=active]:border-brand-lime data-[state=active]:bg-secondary/70"
                >
                  <FileCode2 className="h-3.5 w-3.5 text-brand-ink" />
                  <span>4.5 · MCP-Setup</span>
                </TabsTrigger>
              </HintTooltip>
            )}
          </TabsList>
          {toolMode === "web" && (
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
                4.1 · Dein 3-Schritte-Fahrplan ({currentToolModeSpec.label})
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

            {activeGoalTrack.customizer && (
              <GoalScenarioCustomizer
                config={activeGoalTrack.customizer}
                selectedPresetId={selectedPresetId}
                customTopic={customTopic}
                onSelectPreset={(preset) => {
                  setSelectedPresetId(preset ? preset.id : null);
                  if (preset) setCustomTopic("");
                }}
                onCustomTopicChange={(val) => {
                  setCustomTopic(val);
                  if (val.trim()) setSelectedPresetId(null);
                }}
                onReset={() => {
                  setSelectedPresetId(null);
                  setCustomTopic("");
                }}
              />
            )}

            <div className="space-y-4">
              {activeGoalTrack.steps.map((gStep) => {
                const rawModePrompt = gStep.promptsByMode[toolMode] || gStep.promptsByMode.web;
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

        {/* 4.2: Security & Anonymization Drills */}
        <TabsContent value="security" forceMount className="space-y-6 data-[state=inactive]:hidden">
          <AnonymizationDrillCard isFinance={isSyntheticData} />
          <LethalTrifectaCard scenario={normalizedFacilitator.lethalTrifectaScenario} />
        </TabsContent>

        {/* 4.3: Rulebook Builder + Monday Workflow Audit + Spickzettel Export + Transfer-Brücke */}
        <TabsContent value="rulebook" forceMount className="space-y-8 data-[state=inactive]:hidden">
          <ByouRuleBuilder
            key={`${moduleId}-${resetEpoch}`}
            moduleId={moduleId}
            rolePresets={data.transferBridge}
            toolMode={toolMode}
            onRulebookChange={onRulebookChange}
          />

          <MondayWorkflowAuditCard
            key={`monday-${moduleId}-${resetEpoch}`}
            moduleId={moduleId}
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

        {/* 4.4: In-Browser Corpus Search + Claim Verify + Live Vault-Lint (Optional) */}
        <TabsContent value="corpus" forceMount className="data-[state=inactive]:hidden">
          <InBrowserCorpusLab
            data={data}
            corpusIndex={corpusIndex}
            ensureCorpusIndex={ensureCorpusIndex}
            toolMode={toolMode}
            unitPlural={unitPlural}
            unitSlug={unitSlug}
            resetEpoch={resetEpoch}
          />
        </TabsContent>

        {/* 4.5: 9-Client MCP Setup (Optional) */}
        {canShowMcpTab && (
          <TabsContent value="mcp" forceMount className="data-[state=inactive]:hidden">
            <McpConfigTabs
              mcpConfigs={data.mcpConfigs}
              stageFolders={stageFolders}
              toolMode={toolMode}
              isSyntheticData={isSyntheticData}
            />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
