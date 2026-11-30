import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  Layers,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Virtual7Logo } from "@/components/Virtual7Logo";
import { HelpFaqSheet, REPO_ZIP_URL } from "@/components/guidance/HelpFaqSheet";
import {
  ONBOARDING_STORAGE_KEY,
  OnboardingTour,
} from "@/components/guidance/OnboardingTour";
import { OutcomeGatesDrawer } from "@/components/participant/OutcomeGatesDrawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { GOAL_LABELS } from "@/data/goalTracks";
import { useWorkshopState } from "@/hooks/useWorkshopState";
import {
  DEFAULT_MODULE_ID,
  fetchModuleData,
  fetchModuleSearchIndex,
} from "@/lib/moduleLoader";
import type {
  CorpusSearchIndex,
  WorkshopDataset,
  WorkshopStepId,
} from "@/types/workshop";

const Step01Start = lazy(() =>
  import("@/components/steps/Step01Start").then((m) => ({ default: m.Step01Start }))
);
const Step02Methods = lazy(() =>
  import("@/components/steps/Step02Methods").then((m) => ({ default: m.Step02Methods }))
);
const Step03Stages = lazy(() =>
  import("@/components/steps/Step03Stages").then((m) => ({ default: m.Step03Stages }))
);
const Step04GoalLab = lazy(() =>
  import("@/components/steps/Step04GoalLab").then((m) => ({ default: m.Step04GoalLab }))
);

const STEP_ICONS: Record<WorkshopStepId, typeof Compass> = {
  start: Compass,
  methods: Layers,
  stages: BookOpen,
  paths: Sparkles,
};

export function ParticipantApp({ moduleId = DEFAULT_MODULE_ID }: { moduleId?: string }) {
  const [data, setData] = useState<WorkshopDataset | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [corpusIndex, setCorpusIndex] = useState<CorpusSearchIndex | null>(null);
  const indexPromiseRef = useRef<Promise<CorpusSearchIndex> | null>(null);
  const activeModuleRef = useRef(moduleId);
  activeModuleRef.current = moduleId;

  const ensureCorpusIndex = useMemo(
    () => async () => {
      if (corpusIndex) return corpusIndex;
      const targetModuleId = moduleId;
      if (!indexPromiseRef.current) {
        const pending = fetchModuleSearchIndex(targetModuleId)
          .then((loaded) => {
            if (activeModuleRef.current === targetModuleId) {
              setCorpusIndex(loaded);
            }
            return loaded;
          })
          .catch((err) => {
            if (indexPromiseRef.current === pending) {
              indexPromiseRef.current = null;
            }
            throw err;
          });
        indexPromiseRef.current = pending;
      }
      return indexPromiseRef.current;
    },
    [corpusIndex, moduleId]
  );

  useEffect(() => {
    let active = true;
    setData(null);
    setLoadError(null);
    setCorpusIndex(null);
    indexPromiseRef.current = null;
    fetchModuleData(moduleId)
      .then((loaded) => {
        if (active) setData(loaded);
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : "Modul konnte nicht geladen werden.");
        }
      });
    return () => {
      active = false;
    };
  }, [moduleId]);

  if (loadError) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
        <p className="text-lg font-bold text-destructive">{loadError}</p>
        <a
          href="#/hub"
          className="inline-flex h-9 items-center rounded-lg border bg-card px-4 text-sm font-medium hover:bg-muted"
        >
          Zur Modul-Übersicht (Hub)
        </a>
      </main>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6 text-sm text-muted-foreground">
        Workshop-Modul wird geladen…
      </div>
    );
  }

  return (
    <ParticipantAppInner
      data={data}
      moduleId={moduleId}
      corpusIndex={corpusIndex}
      ensureCorpusIndex={ensureCorpusIndex}
    />
  );
}

function ParticipantAppInner({
  data,
  moduleId,
  corpusIndex,
  ensureCorpusIndex,
}: {
  data: WorkshopDataset;
  moduleId: string;
  corpusIndex: CorpusSearchIndex | null;
  ensureCorpusIndex: () => Promise<CorpusSearchIndex>;
}) {
  const ws = useWorkshopState(data, moduleId);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* Slim Single-Row Sticky Header (56px, cleanly fits 390px without clipping) */}
      <header className="sticky top-0 z-40 h-14 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-1 px-2 sm:gap-2 sm:px-4">
          <div className="flex min-w-0 items-center gap-1.5 lg:gap-2">
            <Virtual7Logo compact className="shrink-0 lg:hidden" />
            <Virtual7Logo className="hidden h-7 shrink-0 lg:block" />
            <Separator orientation="vertical" className="hidden h-5 lg:block" />
            <span className="truncate whitespace-nowrap font-display text-sm font-bold tracking-tight">
              <span className="hidden sm:inline lg:hidden">{data.meta.cluster}</span>
              <span className="hidden lg:inline">{data.meta.title}</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            {/* 4-way Werkzeug-Hilfe Switch */}
            <div
              data-tour="tool-mode"
              role="group"
              aria-label="Werkzeug-Hilfe"
              className="inline-flex rounded-lg border bg-muted p-0.5 text-xs"
            >
              {data.toolModes.map((mode) => {
                const isActive = ws.toolMode === mode.id;
                const shortTiny =
                  mode.id === "web"
                    ? "Web"
                    : mode.id === "desktop"
                      ? "Ordner"
                      : mode.id === "ide"
                        ? "IDE"
                        : "CLI";
                const desktopShort =
                  mode.id === "web"
                    ? "Web-Chat"
                    : mode.id === "desktop"
                      ? "Desktop"
                      : mode.id === "ide"
                        ? "IDE"
                        : "CLI-Agent";
                return (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      ws.setToolMode(mode.id);
                      ws.setSetupConfirmed(true);
                    }}
                    title={`${mode.label} (${mode.badge})`}
                    className={`min-h-[36px] rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors sm:px-2.5 sm:text-xs ${
                      isActive
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className="md:hidden">{shortTiny}</span>
                    <span className="hidden md:inline">{desktopShort}</span>
                  </button>
                );
              })}
            </div>

            {/* Hub Switcher */}
            <a
              href="#/hub"
              className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:h-9 sm:w-auto sm:gap-1.5 sm:px-2.5"
              title="Alle Workshop-Module (Hub)"
              aria-label="Alle Workshop-Module (Hub)"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-brand-ink" />
              <span className="hidden lg:inline">Module</span>
            </a>

            {/* Hilfe, Glossar & FAQ Drawer */}
            <HelpFaqSheet
              open={ws.helpOpen}
              onOpenChange={ws.setHelpOpen}
              onStartTour={() => {
                ws.setHelpOpen(false);
                ws.setTourOpen(true);
              }}
              starterArticles={data.starterArticles}
              vaultArticles={data.vaultArticles}
              corpusIndex={corpusIndex ?? undefined}
              onLoadCorpusIndex={ensureCorpusIndex}
              moduleTitle={data.meta.title}
              zipUrl={data.meta.zipUrl || REPO_ZIP_URL}
              stageFolders={Array.from(
                new Set([ws.stageFolders.stufe1, ws.stageFolders.stufe2, ws.stageFolders.stufe3])
              )}
              toolMode={ws.toolMode}
            />

            {/* Verified Outcome Gates Drawer */}
            <OutcomeGatesDrawer
              open={ws.checklistOpen}
              onOpenChange={ws.setChecklistOpen}
              confirmReset={ws.confirmReset}
              setConfirmReset={ws.setConfirmReset}
              outcomeGates={ws.outcomeGates}
              completedCount={ws.completedCount}
              progressPct={ws.progressPct}
              goalId={ws.goalId}
              onGoToStep={(targetStep) => ws.goToStep(targetStep)}
              onResetProgress={ws.resetProgress}
            />
          </div>
        </div>
      </header>

      {/* Main Responsive Shell: Left Step-Rail (lg+) + Guided Canvas */}
      <div className="mx-auto flex max-w-[1320px]">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-[264px] shrink-0 flex-col justify-between border-r px-4 py-8 lg:flex">
          <nav data-tour="step-nav" aria-label="Workshop-Schritte" className="space-y-5">
            <div className="space-y-1.5">
              <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                {ws.isSelfPaced
                  ? "Aha-Kern (eigenes Tempo)"
                  : `${ws.ahaMinutesTotal} Min. gemeinsamer Aha-Kern`}
              </div>
              {ws.ahaSteps.map((s) => {
                const Icon = STEP_ICONS[s.id];
                const isActive = s.id === ws.step;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => ws.goToStep(s.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border-l-2 px-3 py-2.5 text-left text-sm transition-all ${
                      isActive
                        ? "border-l-primary bg-secondary/70 font-semibold text-foreground"
                        : "border-l-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-brand-ink" : ""}`} />
                    <span className="min-w-0 flex-1 truncate">{s.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                {ws.isSelfPaced
                  ? "Ziel-Labor (eigenes Tempo)"
                  : `${ws.praxisMinutesTotal} Min. Ziel-Labor`}
              </div>
              {ws.praxisSteps.map((s) => {
                const Icon = STEP_ICONS[s.id];
                const isActive = s.id === ws.step;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => ws.goToStep(s.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border-l-2 px-3 py-2.5 text-left text-sm transition-all ${
                      isActive
                        ? "border-l-primary bg-secondary/70 font-semibold text-foreground"
                        : "border-l-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-brand-ink" : ""}`} />
                    <span className="min-w-0 flex-1 truncate">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="space-y-2 rounded-xl border bg-card p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-foreground">Ziel × Werkzeug</span>
              <Badge variant="secondary" className="text-[10px]">
                {ws.currentToolModeSpec.shortLabel}
              </Badge>
            </div>
            <div className="text-[11px] font-medium text-brand-ink">{GOAL_LABELS[ws.goalId]}</div>
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>
                {data.vaultArticles.length} {ws.dataKpiLabel}
              </span>
            </div>
          </div>
        </aside>

        {/* Focused Editorial Content Canvas */}
        <main className="min-w-0 flex-1 px-4 pb-28 pt-5 sm:px-8 lg:px-12 lg:py-10">
          <div className="mx-auto max-w-[940px]">
            {/* Persistent Mobile Context Pill (Module + Goal + Tool) */}
            <div
              data-testid="mobile-context-pill"
              className="mb-4 flex flex-wrap items-center gap-1.5 rounded-xl border bg-card/90 px-3 py-2 text-[11px] lg:hidden"
            >
              <span className="truncate font-semibold text-foreground">{data.meta.title}</span>
              <span className="text-muted-foreground" aria-hidden="true">
                ·
              </span>
              <span className="font-medium text-brand-ink">{GOAL_LABELS[ws.goalId]}</span>
              <Badge variant="secondary" className="ml-auto text-[10px]">
                {ws.currentToolModeSpec.shortLabel}
              </Badge>
            </div>

            {/* Tour Entry Banner on non-start steps */}
            {ws.step !== "start" && !ws.onboardingDone && !ws.tourBannerDismissed && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-lime/50 bg-secondary/35 px-3.5 py-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => ws.setTourOpen(true)}
                  className="inline-flex items-center gap-2 font-semibold text-foreground hover:text-brand-ink"
                >
                  <Compass className="h-4 w-4 shrink-0 text-brand-ink" />
                  <span>Neu hier? 30-Sekunden-Orientierung starten</span>
                </button>
                <button
                  type="button"
                  aria-label="Orientierungs-Hinweis ausblenden"
                  onClick={() => ws.setTourBannerDismissed(true)}
                  className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={ws.step}
                initial={ws.prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={ws.prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: ws.prefersReduced ? 0 : 0.16 }}
              >
                <Suspense
                  fallback={
                    <div className="flex min-h-[260px] items-center justify-center rounded-2xl border bg-muted/20 p-6 text-xs text-muted-foreground">
                      Schritt wird geladen…
                    </div>
                  }
                >
                  {ws.step === "start" && (
                    <Step01Start
                      data={data}
                      moduleId={moduleId}
                      goalTracks={ws.goalTracks}
                      goalId={ws.goalId}
                      toolMode={ws.toolMode}
                      durationPreset={ws.durationPreset}
                      setDurationPreset={ws.setDurationPreset}
                      durationLabel={ws.durationLabel}
                      isSelfPaced={ws.isSelfPaced}
                      scaledPhases={ws.scaledPhases}
                      ahaMinutesTotal={ws.ahaMinutesTotal}
                      praxisMinutesTotal={ws.praxisMinutesTotal}
                      stageFolders={ws.stageFolders}
                      unitPlural={ws.unitPlural}
                      unitSlug={ws.unitSlug}
                      dataBadgeLabel={ws.dataBadgeLabel}
                      dataKpiLabel={ws.dataKpiLabel}
                      onboardingDone={ws.onboardingDone}
                      tourBannerDismissed={ws.tourBannerDismissed}
                      onDismissTourBanner={() => ws.setTourBannerDismissed(true)}
                      onStartTour={() => ws.setTourOpen(true)}
                      onSelectGoal={(id) => ws.selectGoal(id, true)}
                      onSelectToolMode={(m) => {
                        ws.setToolMode(m);
                        ws.setSetupConfirmed(true);
                      }}
                      onContinueToMethods={() => {
                        ws.setSetupConfirmed(true);
                        ws.goToStep("methods");
                      }}
                      onOpenHelp={() => ws.setHelpOpen(true)}
                      ensureCorpusIndex={ensureCorpusIndex}
                    />
                  )}

                  {ws.step === "methods" && (
                    <Step02Methods
                      data={data}
                      moduleId={moduleId}
                      toolMode={ws.toolMode}
                      methodsExpressPack={ws.methodsExpressPack}
                      stageFolders={ws.stageFolders}
                      onMarkMethodsExplored={() => ws.setMethodsExplored(true)}
                    />
                  )}

                  {ws.step === "stages" && (
                    <Step03Stages
                      data={data}
                      moduleId={moduleId}
                      toolMode={ws.toolMode}
                      currentToolModeSpec={ws.currentToolModeSpec}
                      activeStageIdx={ws.activeStageIdx}
                      setActiveStageIdx={ws.setActiveStageIdx}
                      currentStage={ws.currentStage}
                      currentModeNote={ws.currentModeNote}
                      stageWebCopyPayload={ws.stageWebCopyPayload}
                      compactStage3Index={ws.compactStage3Index}
                      stagesExpressPack={ws.stagesExpressPack}
                      stagePacks={ws.stagePacks}
                      compactStagePacks={ws.compactStagePacks}
                      unitPlural={ws.unitPlural}
                      unitSlug={ws.unitSlug}
                      unitUpper={ws.unitUpper}
                      showAllQuestions={ws.showAllQuestions}
                      setShowAllQuestions={ws.setShowAllQuestions}
                      q4SimulatedMutated={ws.q4SimulatedMutated}
                      setQ4SimulatedMutated={ws.setQ4SimulatedMutated}
                      revealQ4Answer={ws.revealQ4Answer}
                      setRevealQ4Answer={ws.setRevealQ4Answer}
                      debugSolved={ws.debugSolved}
                      onSolvedDebug={() => ws.setDebugSolved(true)}
                      reflectionPills={ws.reflectionPills}
                      reflections={ws.reflections}
                      toggleReflection={ws.toggleReflection}
                      showGraphEarly={ws.showGraphEarly}
                      setShowGraphEarly={ws.setShowGraphEarly}
                      graphSelectedSlug={ws.graphSelectedSlug}
                      corpusIndex={corpusIndex}
                      ensureCorpusIndex={ensureCorpusIndex}
                    />
                  )}

                  {ws.step === "paths" && (
                    <Step04GoalLab
                      data={data}
                      moduleId={moduleId}
                      goalTracks={ws.goalTracks}
                      activeGoalTrack={ws.activeGoalTrack}
                      goalId={ws.goalId}
                      onSelectGoal={(id) => ws.selectGoal(id, true)}
                      toolMode={ws.toolMode}
                      currentToolModeSpec={ws.currentToolModeSpec}
                      isSelfPaced={ws.isSelfPaced}
                      praxisMinutesTotal={ws.praxisMinutesTotal}
                      scaledGoalStepDurations={ws.scaledGoalStepDurations}
                      stagesExpressPack={ws.stagesExpressPack}
                      stagePacks={ws.stagePacks}
                      stageFolders={ws.stageFolders}
                      isSyntheticData={ws.isSyntheticData}
                      unitPlural={ws.unitPlural}
                      unitSlug={ws.unitSlug}
                      unitUpper={ws.unitUpper}
                      expressPackCount={ws.expressPackCount}
                      validationContext={ws.validationContext}
                      outputValidations={ws.outputValidations}
                      onValidated={ws.handleValidated}
                      rubricChecked={ws.rubricChecked}
                      setRubricChecked={ws.setRubricChecked}
                      onRulebookChange={ws.handleRulebookChange}
                      rulebookSnapshot={ws.rulebookSnapshot}
                      outcomeGates={ws.outcomeGates}
                      mondayPlan={ws.mondayPlan}
                      setMondayPlan={ws.setMondayPlan}
                      onGoToStep={ws.goToStep}
                      corpusIndex={corpusIndex}
                      ensureCorpusIndex={ensureCorpusIndex}
                      resetEpoch={ws.resetEpoch}
                    />
                  )}
                </Suspense>
              </motion.div>
            </AnimatePresence>

            {/* Step Footer Navigation */}
            <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t pt-6">
              {ws.prevStep ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => ws.goToStep(ws.prevStep!.id)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Zurück: {ws.prevStep.short}</span>
                </Button>
              ) : (
                <div />
              )}
              {ws.nextStep ? (
                <Button
                  type="button"
                  onClick={() => {
                    if (ws.step === "start") ws.setSetupConfirmed(true);
                    ws.goToStep(ws.nextStep!.id);
                  }}
                >
                  <span>Weiter: {ws.nextStep.short}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="button" variant="outline" onClick={() => ws.goToStep("start")}>
                  Zurück zum Einstieg
                </Button>
              )}
            </footer>
          </div>
        </main>
      </div>

      {/* Fixed Mobile Bottom Step-Bar (4 Steps) */}
      <nav
        aria-label="Mobile Navigation"
        data-tour="step-nav-mobile"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        {data.steps.map((s) => {
          const Icon = STEP_ICONS[s.id];
          const isActive = s.id === ws.step;
          return (
            <button
              key={s.id}
              type="button"
              aria-current={isActive ? "step" : undefined}
              onClick={() => ws.goToStep(s.id)}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[10px] font-medium transition-colors ${
                isActive ? "text-brand-ink" : "text-muted-foreground"
              }`}
            >
              {isActive && (
                <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-brand-lime" />
              )}
              <Icon className="h-4 w-4" />
              <span className="max-w-full truncate">
                {s.num} · {s.short}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Non-ambushing Onboarding Spotlight Tour (triggered via explicit button) */}
      <OnboardingTour
        open={ws.tourOpen}
        autoOpen={false}
        onOpenChange={(open) => {
          ws.setTourOpen(open);
          if (!open) {
            try {
              ws.setOnboardingDone(localStorage.getItem(ONBOARDING_STORAGE_KEY) === "1");
            } catch {
              // ignore
            }
          }
        }}
        onSelectStep={(nextStep) => ws.goToStep(nextStep)}
      />
    </div>
  );
}
