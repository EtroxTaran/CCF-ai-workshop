import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowDown, BookCheck, Check, Download, FileCode2, ShieldAlert, Sparkles, Wrench } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { AnonymizationDrillCard } from "@/components/guidance/AnonymizationDrillCard";
import { AudioGuideChip } from "@/components/guidance/AudioGuideChip";
import { ByouRuleBuilder } from "@/components/guidance/ByouRuleBuilder";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { GoalRubricCard } from "@/components/guidance/GoalRubricCard";
import { LethalTrifectaCard } from "@/components/guidance/LethalTrifectaCard";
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
  PeerRubricModal,
  readStoredPeerRubricAnswers,
  type PeerRubricAnswers,
} from "@/components/guidance/PeerRubricModal";
import {
  WorkshopSummaryExport,
  type OutcomeGateStatus,
} from "@/components/guidance/WorkshopSummaryExport";
import { InBrowserCorpusLab } from "@/components/participant/InBrowserCorpusLab";
import { McpConfigTabs } from "@/components/participant/McpConfigTabs";
import {
  PENDING_STEP4_TAB_KEY,
  STEP4_TAB_EVENT,
} from "@/components/participant/OutcomeGatesDrawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

export interface Step04GoalLabProps {
  data: WorkshopDataset;
  moduleId: string;
  goalTracks: GoalTrackSpec[];
  activeGoalTrack: GoalTrackSpec;
  goalId: GoalId;
  onSelectGoal: (id: GoalId) => void;
  toolMode: ToolMode;
  currentToolModeSpec: ToolModeSpec;
  isSelfPaced: boolean;
  praxisMinutesTotal: number;
  scaledGoalStepDurations: number[];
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
  rubricChecked: Record<string, boolean>;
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
}

type Step4Tab = "lab" | "corpus" | "security" | "rulebook" | "mcp";

const VALID_STEP4_TABS = new Set<Step4Tab>(["lab", "corpus", "security", "rulebook", "mcp"]);

function consumePendingStep4Tab(): Step4Tab | null {
  if (typeof window === "undefined") return null;
  try {
    const val = sessionStorage.getItem(PENDING_STEP4_TAB_KEY);
    if (val) {
      sessionStorage.removeItem(PENDING_STEP4_TAB_KEY);
      if (VALID_STEP4_TABS.has(val as Step4Tab)) {
        return val as Step4Tab;
      }
    }
  } catch {
    // ignore sessionStorage errors
  }
  return null;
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
  isSelfPaced,
  praxisMinutesTotal,
  scaledGoalStepDurations,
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
  rubricChecked,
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
}: Step04GoalLabProps) {
  const prefersReduced = useReducedMotion();
  const [m365Compact, setM365Compact] = useM365CompactMode();
  const [showWebMcp, setShowWebMcp] = useState(false);
  const canShowMcpTab = toolMode !== "web" || showWebMcp;

  const [step4Tab, setStep4Tab] = useState<Step4Tab>(() => {
    const pending = consumePendingStep4Tab();
    if (pending && (pending !== "mcp" || toolMode !== "web")) return pending;
    return "lab";
  });

  const [validatedDraft, setValidatedDraft] = useState<ValidatorDraftSnapshot | null>(() =>
    readStoredValidatorDraft(moduleId, goalId)
  );
  const [peerAnswers, setPeerAnswers] = useState<PeerRubricAnswers>(() =>
    readStoredPeerRubricAnswers(moduleId, goalId)
  );

  useEffect(() => {
    setValidatedDraft(readStoredValidatorDraft(moduleId, goalId));
    setPeerAnswers(readStoredPeerRubricAnswers(moduleId, goalId));
  }, [moduleId, goalId, resetEpoch]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onTabEvent = (e: Event) => {
      const requested = (e as CustomEvent<{ tab?: string }>).detail?.tab;
      if (requested && VALID_STEP4_TABS.has(requested as Step4Tab)) {
        if (requested === "mcp" && !canShowMcpTab) return;
        setStep4Tab(requested as Step4Tab);
        try {
          sessionStorage.removeItem(PENDING_STEP4_TAB_KEY);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener(STEP4_TAB_EVENT, onTabEvent);
    return () => window.removeEventListener(STEP4_TAB_EVENT, onTabEvent);
  }, [canShowMcpTab]);

  useEffect(() => {
    if (!canShowMcpTab && step4Tab === "mcp") {
      setStep4Tab("lab");
    }
  }, [canShowMcpTab, step4Tab]);

  // Preload corpusSearchIndex so OutputValidatorWidget contradiction checks run live immediately
  useEffect(() => {
    void ensureCorpusIndex().catch(() => {
      // handled cleanly inside ensureCorpusIndex
    });
  }, [ensureCorpusIndex]);

  // Reset active tab back to Ziel-Labor if global reset runs
  useEffect(() => {
    if (resetEpoch > 0) setStep4Tab("lab");
  }, [resetEpoch]);

  // Normalize optional L2/L1 facilitator config shapes cleanly
  const normalizedFacilitator = useMemo(
    () => normalizeLiveFacilitatorConfig(data.liveFacilitatorConfig),
    [data.liveFacilitatorConfig]
  );

  const activeGoalValidation = outputValidations[goalId];
  const anyGoalValidated = Object.values(outputValidations).some((v) => Boolean(v?.passed));

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <span>
              Schritt 04 · {isSelfPaced ? "Ziel-Labor" : `${praxisMinutesTotal} Min. Ziel-Labor`} &amp;
              Ergebnis-Check
            </span>
            <GlossaryTip id="wikilinks" label="[[Wikilinks]]?" />
            {(toolMode === "agent" || toolMode === "ide") && (
              <GlossaryTip id="mcp" label="MCP?" />
            )}
          </div>

          <Badge
            variant={activeGoalValidation?.passed ? "success" : anyGoalValidated ? "secondary" : "outline"}
            className="text-[11px]"
          >
            {activeGoalValidation?.passed
              ? `${activeGoalTrack.shortLabel}: validiert (${activeGoalValidation.score}/4)`
              : anyGoalValidated
                ? `${activeGoalTrack.shortLabel}: Vorschau (noch nicht validiert)`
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
        <AudioGuideChip
          clipId="step-04"
          moduleId={moduleId}
          audioGuides={data.audioGuides}
          toolMode={toolMode}
        />
      </div>

      {/* 4-Goal Quick Switcher (legacy 3-card praxisPaths retired cleanly) */}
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

      {/* Controlled Flat Tabs (zero nested accordions; keep toggle outside role="tablist") */}
      <Tabs
        value={step4Tab}
        onValueChange={(v) => setStep4Tab(v as Step4Tab)}
        className="space-y-6"
      >
        <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted p-1.5">
          <TabsList className="no-scrollbar flex h-auto flex-1 flex-wrap justify-start gap-1 border-0 bg-transparent p-0">
            <TabsTrigger value="lab" className="gap-1.5 px-3 py-2 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5 text-brand-ink" />
              <span>Ziel-Labor &amp; Validierung</span>
            </TabsTrigger>
            <TabsTrigger value="corpus" className="gap-1.5 px-3 py-2 text-xs font-semibold">
              <Wrench className="h-3.5 w-3.5 text-brand-ink" />
              <span>Faktenprüfer &amp; Vault-Lint</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-1.5 px-3 py-2 text-xs font-semibold">
              <ShieldAlert className="h-3.5 w-3.5 text-brand-ink" />
              <span>Security &amp; Anonymisierung</span>
            </TabsTrigger>
            <TabsTrigger value="rulebook" className="gap-1.5 px-3 py-2 text-xs font-semibold">
              <BookCheck className="h-3.5 w-3.5 text-brand-ink" />
              <span>Regel-Werkbank &amp; Montag</span>
            </TabsTrigger>
            {canShowMcpTab && (
              <TabsTrigger value="mcp" className="gap-1.5 px-3 py-2 text-xs font-semibold">
                <FileCode2 className="h-3.5 w-3.5 text-brand-ink" />
                <span>MCP-Setup</span>
              </TabsTrigger>
            )}
          </TabsList>
          {toolMode === "web" && (
            <button
              type="button"
              data-testid="toggle-web-mcp"
              aria-pressed={showWebMcp}
              onClick={() => {
                const next = !showWebMcp;
                setShowWebMcp(next);
                if (!next && step4Tab === "mcp") setStep4Tab("lab");
              }}
              className="ml-auto rounded-lg border bg-card px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground"
            >
              {showWebMcp ? "Entwickler: MCP ausblenden" : "Entwickler: MCP-Setup"}
            </button>
          )}
        </div>

        {/* Tab 1: Active 3-Step Deep Goal Lab + OutputValidator + GoalRubric + PeerRubricModal */}
        <TabsContent value="lab" forceMount className="space-y-8 data-[state=inactive]:hidden">
          <section data-testid="goal-lab-steps" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-foreground">
                Dein 3-Schritte-Fahrplan ({currentToolModeSpec.label})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                {toolMode === "web" && (
                  <button
                    type="button"
                    data-testid="m365-compact-toggle"
                    aria-pressed={m365Compact}
                    onClick={() => setM365Compact(!m365Compact)}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                      m365Compact
                        ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                        : "bg-card text-foreground hover:bg-muted"
                    }`}
                  >
                    {m365Compact ? "✓ M365-Safe (≤ 3.800 Z.)" : "M365-Safe (≤ 3.800 Z.)"}
                  </button>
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

            <div className="space-y-4">
              {activeGoalTrack.steps.map((gStep, gStepIdx) => {
                const modePrompt = gStep.promptsByMode[toolMode] || gStep.promptsByMode.web;
                const stepMinutes = scaledGoalStepDurations[gStepIdx] ?? gStep.durationMin;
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
                            Schritt {gStep.num} · {stepMinutes} Min.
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
                        {includeCompactBundle && (
                          <CopyButton
                            text={bundledWeb}
                            label={`Prompt + ${expressPackCount} Kompakt-Texte (${bundledApproxLabel})`}
                            variant="default"
                          />
                        )}
                        {gStep.isActionStep ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="default"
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
                            <span>Zum Output-Validator springen</span>
                          </Button>
                        ) : (
                          <CopyButton
                            text={modePrompt}
                            label="Prompt kopieren"
                            variant={includeCompactBundle ? "outline" : "default"}
                          />
                        )}
                      </div>
                    </div>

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
            />
          </div>

          <div className="space-y-6">
            <GoalRubricCard
              goalTitle={activeGoalTrack.shortLabel}
              rubric={activeGoalTrack.rubric}
              checkedIds={rubricChecked}
              onToggleItem={(itemId) =>
                setRubricChecked((prev) => ({ ...prev, [itemId]: !prev[itemId] }))
              }
            />
            <PeerRubricModal
              fastFinisherQuest={
                data.liveFacilitatorConfig?.fastFinisherRedTeamQuest ||
                data.liveFacilitatorConfig?.fastFinisherQuest ||
                normalizedFacilitator.fastFinisherQuestText
              }
              moduleId={moduleId}
              goalId={goalId}
              onAnswersChange={setPeerAnswers}
              resetEpoch={resetEpoch}
            />
          </div>
        </TabsContent>

        {/* Tab 2: In-Browser Corpus Search + Claim Verify + Live Vault-Lint */}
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

        {/* Tab 3: Security & Anonymization Drills */}
        <TabsContent value="security" forceMount className="space-y-6 data-[state=inactive]:hidden">
          <AnonymizationDrillCard isFinance={isSyntheticData} />
          <LethalTrifectaCard scenario={normalizedFacilitator.lethalTrifectaScenario} />
        </TabsContent>

        {/* Tab 4: Rulebook Builder + Monday Workflow Audit + Transfer-Brücke */}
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
                      <strong className="text-foreground">Guardrail: </strong>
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

        {/* Tab 5: 9-Client MCP Setup */}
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

      {/* Always-accessible Verified Workshop Outcome Summary & Takeaway Export */}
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
        peerRubricAnswers={peerAnswers}
        onResetToStart={() => onGoToStep("start")}
      />
    </div>
  );
}
