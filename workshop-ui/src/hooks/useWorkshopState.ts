import { useCallback, useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { buildGoalTracksForModule, GOAL_LABELS } from "@/data/goalTracks";
import {
  buildCompactIndex,
  compactToCharLimit,
  MAX_SAFE_CLIPBOARD_CHARS,
  sliceExpressBySlugs,
} from "@/lib/compactPacks";
import { DEFAULT_MODULE_ID, moduleStorageKeys } from "@/lib/moduleLoader";
import type { ModuleValidationContext, OutputValidationResult, RulebookFormat } from "@/lib/outputValidator";
import { scaleDurationsExact, scalePhasesExact } from "@/lib/scalePhases";
import { ONBOARDING_STORAGE_KEY } from "@/components/guidance/OnboardingTour";
import type { OutcomeGateStatus } from "@/components/guidance/WorkshopSummaryExport";
import type {
  GoalId,
  ToolMode,
  WorkshopDataset,
  WorkshopStepId,
} from "@/types/workshop";

export interface MondayPlanSnapshot {
  quadrant: "delegate" | "collaborate" | "sparring" | "automate";
  trigger: string;
  microHabit: string;
  guardrail: string;
}

const VALID_STEPS = new Set<WorkshopStepId>(["start", "methods", "stages", "paths"]);
const VALID_MODES = new Set<ToolMode>(["web", "desktop", "ide", "agent"]);
const VALID_GOALS = new Set<GoalId>([
  "prompting",
  "app-building",
  "presentations",
  "everyday-ai",
]);

interface PersistedUiState {
  step: WorkshopStepId;
  toolMode: ToolMode;
  goalId: GoalId;
  durationPreset: "self" | number;
  setupConfirmed: boolean;
  methodsExplored: boolean;
  debugSolved: boolean;
  outputValidations: Partial<Record<GoalId, { passed: boolean; score: number }>>;
  rubricChecked: Record<string, boolean>;
  rulebookPassed: boolean;
  reflections: Record<string, boolean>;
  showAllQuestions: boolean;
  activeStageIdx: number;
  mondayPlan: MondayPlanSnapshot | null;
}

export function parseHashGoal(): GoalId | null {
  if (typeof window === "undefined") return null;
  const rawHash = window.location.hash || "";
  const qIdx = rawHash.indexOf("?");
  if (qIdx < 0) return null;
  const params = new URLSearchParams(rawHash.slice(qIdx + 1));
  const goal = params.get("goal") as GoalId | null;
  return goal && VALID_GOALS.has(goal) ? goal : null;
}

export function parseHashStep(moduleId: string): WorkshopStepId | null {
  if (typeof window === "undefined") return null;
  const rawHash = window.location.hash;
  if (!rawHash || rawHash === "#" || rawHash === "#/") return null;
  const hashPath = rawHash.split("?")[0];
  if (!hashPath || hashPath === "#" || hashPath === "#/") return null;
  if (/^#\/(?:hub|beamer|beamer-presenter)(?:[/?#]|$)/.test(hashPath)) return null;
  const modMatch = hashPath.match(/^#\/m\/([^/]+)(?:\/([^/?#]+))?/);
  if (modMatch) {
    const sub = modMatch[2];
    if (sub === "beamer" || sub === "beamer-presenter") return null;
    return sub && VALID_STEPS.has(sub as WorkshopStepId) ? (sub as WorkshopStepId) : "start";
  }
  if (moduleId === DEFAULT_MODULE_ID) {
    const normalized = hashPath.replace(/^#\/?/, "") as WorkshopStepId;
    return VALID_STEPS.has(normalized) ? normalized : null;
  }
  return null;
}

function readInitialUiState(
  moduleId: string,
  stagesCount: number,
  defaultDuration: "self" | number = 60
): PersistedUiState {
  const { storageKey, sessionKey } = moduleStorageKeys(moduleId);
  const defaults: PersistedUiState = {
    step: "start",
    toolMode: "web",
    goalId: "prompting",
    durationPreset: defaultDuration,
    setupConfirmed: false,
    methodsExplored: false,
    debugSolved: false,
    outputValidations: {},
    rubricChecked: {},
    rulebookPassed: false,
    reflections: {},
    showAllQuestions: false,
    activeStageIdx: 0,
    mondayPlan: null,
  };
  if (typeof window === "undefined") return defaults;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (VALID_MODES.has(parsed.toolMode)) defaults.toolMode = parsed.toolMode;
      if (VALID_GOALS.has(parsed.goalId)) defaults.goalId = parsed.goalId;
      if (parsed.durationPreset === "self" || typeof parsed.durationPreset === "number") {
        defaults.durationPreset = parsed.durationPreset;
      }
      if (typeof parsed.setupConfirmed === "boolean") defaults.setupConfirmed = parsed.setupConfirmed;
      if (typeof parsed.methodsExplored === "boolean") defaults.methodsExplored = parsed.methodsExplored;
      if (typeof parsed.debugSolved === "boolean") defaults.debugSolved = parsed.debugSolved;
      if (parsed.outputValidations && typeof parsed.outputValidations === "object") {
        defaults.outputValidations = parsed.outputValidations;
      }
      if (parsed.rubricChecked && typeof parsed.rubricChecked === "object") {
        defaults.rubricChecked = parsed.rubricChecked;
      }
      if (typeof parsed.rulebookPassed === "boolean") defaults.rulebookPassed = parsed.rulebookPassed;
      if (parsed.reflections && typeof parsed.reflections === "object") {
        defaults.reflections = parsed.reflections;
      }
      if (typeof parsed.showAllQuestions === "boolean") {
        defaults.showAllQuestions = parsed.showAllQuestions;
      }
      if (parsed.mondayPlan && typeof parsed.mondayPlan === "object") {
        defaults.mondayPlan = parsed.mondayPlan as MondayPlanSnapshot;
      }
    }
    const sessionSaved = sessionStorage.getItem(sessionKey);
    if (sessionSaved) {
      const parsedSession = JSON.parse(sessionSaved);
      if (
        typeof parsedSession.step === "string" &&
        VALID_STEPS.has(parsedSession.step as WorkshopStepId)
      ) {
        defaults.step = parsedSession.step as WorkshopStepId;
      }
      if (
        typeof parsedSession.activeStageIdx === "number" &&
        parsedSession.activeStageIdx >= 0 &&
        parsedSession.activeStageIdx < stagesCount
      ) {
        defaults.activeStageIdx = parsedSession.activeStageIdx;
      }
    }
  } catch {
    // ignore storage errors
  }
  const hashStep = parseHashStep(moduleId);
  if (hashStep) {
    defaults.step = hashStep;
  }
  const hashGoal = parseHashGoal();
  if (hashGoal) {
    defaults.goalId = hashGoal;
  }
  return defaults;
}

const DEFAULT_REFLECTION_PILLS = [
  {
    id: "ref-guessed",
    label: "KI hat geraten",
    hint: "In Stufe 1 ohne Regeln hat das Modell fehlende Fakten einfach ergänzt.",
  },
  {
    id: "ref-rejected",
    label: "Regel hat abgelehnt",
    hint: "In Stufe 2/3 hat der Guardrail die Fangfrage sauber abgefangen.",
  },
  {
    id: "ref-linked",
    label: "Belege sauber verknüpft",
    hint: "In Stufe 3 wurden Querverweise und Dateinamen transparent mitgeliefert.",
  },
];

export function useWorkshopState(data: WorkshopDataset, moduleId: string) {
  const prefersReduced = useReducedMotion();
  const { storageKey, sessionKey } = useMemo(() => moduleStorageKeys(moduleId), [moduleId]);

  const reflectionPills = useMemo(
    () => data.reflectionPills || DEFAULT_REFLECTION_PILLS,
    [data.reflectionPills]
  );
  const goalTracks = useMemo(() => buildGoalTracksForModule(data), [data]);
  const baseTotalDuration = useMemo(
    () => data.phases.reduce((sum, p) => sum + p.durationMin, 0) || 60,
    [data.phases]
  );
  const defaultDuration = useMemo(() => {
    const presets = data.durationPresets || [];
    return presets.find((p) => p === baseTotalDuration) ?? presets[0] ?? baseTotalDuration;
  }, [data.durationPresets, baseTotalDuration]);

  const [initialState] = useState<PersistedUiState>(() =>
    readInitialUiState(moduleId, data.stages.length, defaultDuration)
  );

  const [step, setStep] = useState<WorkshopStepId>(initialState.step);
  const [toolMode, setToolMode] = useState<ToolMode>(initialState.toolMode);
  const [goalId, setGoalId] = useState<GoalId>(initialState.goalId);
  const [durationPreset, setDurationPreset] = useState<"self" | number>(initialState.durationPreset);
  const [setupConfirmed, setSetupConfirmed] = useState<boolean>(initialState.setupConfirmed);
  const [methodsExplored, setMethodsExplored] = useState<boolean>(initialState.methodsExplored);
  const [debugSolved, setDebugSolved] = useState<boolean>(initialState.debugSolved);
  const [outputValidations, setOutputValidations] = useState<
    Partial<Record<GoalId, { passed: boolean; score: number }>>
  >(initialState.outputValidations);
  const [rubricChecked, setRubricChecked] = useState<Record<string, boolean>>(
    initialState.rubricChecked
  );
  const [rulebookPassed, setRulebookPassed] = useState<boolean>(initialState.rulebookPassed);
  const [rulebookSnapshot, setRulebookSnapshot] = useState<{
    agentsMd: string;
    trapQuestion: string;
    format: RulebookFormat;
  }>({ agentsMd: "", trapQuestion: "", format: "agents-md" });
  const [reflections, setReflections] = useState<Record<string, boolean>>(initialState.reflections);
  const [showAllQuestions, setShowAllQuestions] = useState<boolean>(
    initialState.showAllQuestions
  );
  const [activeStageIdx, setActiveStageIdx] = useState<number>(initialState.activeStageIdx);
  const [mondayPlan, setMondayPlan] = useState<MondayPlanSnapshot | null>(initialState.mondayPlan);

  const [checklistOpen, setChecklistOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return localStorage.getItem(ONBOARDING_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [tourBannerDismissed, setTourBannerDismissed] = useState(false);
  const [showGraphEarly, setShowGraphEarly] = useState(false);
  const [graphSelectedSlug, setGraphSelectedSlug] = useState<string | undefined>(undefined);
  const [q4SimulatedMutated, setQ4SimulatedMutated] = useState(true);
  const [revealQ4Answer, setRevealQ4Answer] = useState(false);

  // Ephemeral reset counter so child labs clear their own local state on resetProgress()
  const [resetEpoch, setResetEpoch] = useState(0);

  const activeGoalTrack = useMemo(
    () => goalTracks.find((g) => g.id === goalId) || goalTracks[0],
    [goalTracks, goalId]
  );

  const outcomeGates = useMemo<OutcomeGateStatus[]>(() => {
    const reqRubric = activeGoalTrack.rubric.filter((r) => r.required);
    const reqRubricDone =
      reqRubric.length > 0 && reqRubric.every((r) => Boolean(rubricChecked[r.id]));
    const activeValRes = outputValidations[goalId];
    const anyValPassed = Object.values(outputValidations).some((v) => Boolean(v?.passed));
    const validatedGoalEntry = Object.entries(outputValidations).find(([, v]) =>
      Boolean(v?.passed)
    );
    return [
      {
        id: "gate-setup",
        label: "1. Ziel & Werkzeug gewählt",
        passed: setupConfirmed,
        detail: `${GOAL_LABELS[goalId]} · ${data.toolModes.find((m) => m.id === toolMode)?.label || toolMode}`,
      },
      {
        id: "gate-methods",
        label: "2. Methoden & Ebenen geprüft",
        passed: methodsExplored,
        detail: "Zero-Shot vs. CO-STAR / Few-Shot / RISEN verglichen",
      },
      {
        id: "gate-debug",
        label: "3. Guardrail-Debug gelöst",
        passed: debugSolved,
        detail: debugSolved
          ? "Fehlende Quellen- & Lücken-Leitplanken identifiziert"
          : "In Schritt 03 fehlende 2 Regeln im Mini-Debug auswählen",
      },
      {
        id: "gate-validator",
        label: "4. KI-Ergebnis im Validator geprüft",
        passed: anyValPassed,
        detail: activeValRes?.passed
          ? `Bestanden (${activeValRes.score}/4 Kriterien für ${GOAL_LABELS[goalId]})`
          : anyValPassed && validatedGoalEntry
            ? `Bestanden für ${GOAL_LABELS[validatedGoalEntry[0] as GoalId]} (Vorschau: ${GOAL_LABELS[goalId]} noch offen)`
            : "In Schritt 04 eigenes KI-Ergebnis einfügen & prüfen lassen",
      },
      {
        id: "gate-rubric",
        label: "5. Ziel-Rubrik (DoD) erfüllt",
        passed: reqRubricDone,
        detail: reqRubricDone
          ? "Alle Pflicht-Abnahmekriterien abgehakt"
          : "Pflichtkriterien in Schritt 04 prüfen & abhaken",
      },
      {
        id: "gate-rulebook",
        label: "6. Eigene Hausregel validiert",
        passed: rulebookPassed,
        detail: rulebookPassed
          ? "4/4 Leitplanken + Negativtest bereit für Montag"
          : "In Schritt 04 eigene Regel & Fangfrage prüfen",
      },
    ];
  }, [
    activeGoalTrack.rubric,
    data.toolModes,
    debugSolved,
    goalId,
    methodsExplored,
    outputValidations,
    rubricChecked,
    rulebookPassed,
    setupConfirmed,
    toolMode,
  ]);

  const gatesMap = useMemo(
    () => Object.fromEntries(outcomeGates.map((g) => [g.id, g.passed])),
    [outcomeGates]
  );

  // Persist state cleanly (without legacy dead keys)
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          toolMode,
          goalId,
          durationPreset,
          setupConfirmed,
          methodsExplored,
          debugSolved,
          outputValidations,
          rubricChecked,
          rulebookPassed,
          gates: gatesMap,
          reflections,
          showAllQuestions,
          mondayPlan,
        })
      );
      sessionStorage.setItem(sessionKey, JSON.stringify({ step, activeStageIdx }));
    } catch {
      // ignore storage errors
    }
  }, [
    storageKey,
    sessionKey,
    toolMode,
    goalId,
    durationPreset,
    setupConfirmed,
    methodsExplored,
    debugSolved,
    outputValidations,
    rubricChecked,
    rulebookPassed,
    gatesMap,
    reflections,
    showAllQuestions,
    mondayPlan,
    step,
    activeStageIdx,
  ]);

  const selectGoal = useCallback((nextGoal: GoalId, confirmSetup = true) => {
    setGoalId(nextGoal);
    if (confirmSetup) setSetupConfirmed(true);
  }, []);

  // Hash synchronization
  useEffect(() => {
    function onHashChange() {
      const rawHash = window.location.hash;
      const hashPath = rawHash.split("?")[0];
      if (/^#\/(?:hub|(?:m\/[^/]+\/)?(?:beamer|beamer-presenter))(?:[/?#]|$)/.test(hashPath)) {
        return;
      }
      const hashGoal = parseHashGoal();
      if (hashGoal) {
        setGoalId(hashGoal);
      }
      if (moduleId === DEFAULT_MODULE_ID && (!hashPath || hashPath === "#" || hashPath === "#/")) {
        setStep("start");
        return;
      }
      const parsed = parseHashStep(moduleId);
      if (parsed) setStep(parsed);
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [moduleId]);

  const methodsExpressPack = useMemo(
    () => data.expressPackages.find((p) => p.id === "methods") || data.expressPackages[0],
    [data.expressPackages]
  );
  const stagesExpressPack = useMemo(
    () =>
      data.expressPackages.find((p) => p.id === "stages-arctic-reef") ||
      data.expressPackages[1] ||
      data.expressPackages[0],
    [data.expressPackages]
  );

  const stagePacks = useMemo(() => {
    const formatArticle = (a: (typeof data.starterArticles)[number]) =>
      `=== ${a.title} (${a.slug}.md) ===\n${a.content}\n[Quelle: ${a.slug}.md]`;
    const pick = (slugs: string[]) =>
      data.starterArticles
        .filter((a) => slugs.includes(a.slug))
        .map(formatArticle)
        .join("\n\n");
    const customPacks = (data.stagePackSpecs?.packs || []).map((item) => ({
      item,
      content: pick(item.slugs),
    }));
    const firstSlugs = data.starterArticles.slice(0, 4).map((a) => a.slug);
    const secondSlugs = data.starterArticles.slice(4, 10).map((a) => a.slug);
    return {
      arctic: customPacks[0]?.content || pick(firstSlugs),
      reef: customPacks[1]?.content || pick(secondSlugs.length ? secondSlugs : firstSlugs),
      customPacks,
      all12: data.starterArticles.map(formatArticle).join("\n\n"),
    };
  }, [data.stagePackSpecs?.packs, data.starterArticles]);

  const compactStagePacks = useMemo(() => {
    const pack0Slugs =
      data.stagePackSpecs?.packs?.[0]?.slugs ||
      data.starterArticles.slice(0, 4).map((a) => a.slug);
    const pack1Slugs =
      data.stagePackSpecs?.packs?.[1]?.slugs ||
      data.starterArticles.slice(4, 10).map((a) => a.slug);
    const compactFirst =
      stagePacks.arctic.length <= 6000
        ? stagePacks.arctic
        : sliceExpressBySlugs(stagesExpressPack.content, pack0Slugs, 6000) ||
          compactToCharLimit(stagePacks.arctic, 6000);
    const compactSecond =
      stagePacks.reef.length <= 6000
        ? stagePacks.reef
        : sliceExpressBySlugs(stagesExpressPack.content, pack1Slugs, 6000) ||
          compactToCharLimit(stagePacks.reef, 6000);
    const isDefaultReefPack =
      !data.stagePackSpecs?.packs?.[1]?.id || data.stagePackSpecs.packs[1].id === "reef";
    const q2Pack = isDefaultReefPack
      ? compactSecond
      : stagesExpressPack.content.length <= 6000
        ? stagesExpressPack.content
        : compactToCharLimit(
            sliceExpressBySlugs(
              stagesExpressPack.content,
              Array.from(new Set([...pack0Slugs, ...pack1Slugs])),
              6000
            ) || compactSecond,
            MAX_SAFE_CLIPBOARD_CHARS
          );
    return {
      arctic: compactToCharLimit(compactFirst, MAX_SAFE_CLIPBOARD_CHARS),
      reef: compactToCharLimit(compactSecond, MAX_SAFE_CLIPBOARD_CHARS),
      q2: compactToCharLimit(q2Pack, MAX_SAFE_CLIPBOARD_CHARS),
    };
  }, [
    data.stagePackSpecs?.packs,
    data.starterArticles,
    stagePacks.arctic,
    stagePacks.reef,
    stagesExpressPack.content,
  ]);

  const completedCount = useMemo(
    () => outcomeGates.filter((g) => g.passed).length,
    [outcomeGates]
  );
  const progressPct = Math.round((completedCount / Math.max(outcomeGates.length, 1)) * 100);

  const handleRulebookChange = useCallback(
    (st: { agentsMd: string; trapQuestion: string; passed: boolean; format?: RulebookFormat }) => {
      setRulebookSnapshot({
        agentsMd: st.agentsMd,
        trapQuestion: st.trapQuestion,
        format: st.format || "agents-md",
      });
      setRulebookPassed((prev) => prev || Boolean(st.passed));
    },
    []
  );

  const handleValidated = useCallback(
    (res: OutputValidationResult & { isDemo?: boolean }) => {
      if (res.isDemo) return;
      setOutputValidations((prev) => ({
        ...prev,
        [goalId]: {
          passed: Boolean(prev[goalId]?.passed || res.passed),
          score: Math.max(prev[goalId]?.score ?? 0, res.score),
        },
      }));
    },
    [goalId]
  );

  const toggleReflection = useCallback((id: string) => {
    setReflections((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const goToStep = useCallback(
    (next: WorkshopStepId, overrideGoal?: GoalId) => {
      setStep(next);
      if (
        typeof window !== "undefined" &&
        !/^#\/(?:m\/[^/]+\/)?(?:beamer|beamer-presenter)(?:[/?#]|$)/.test(window.location.hash) &&
        !window.location.pathname.startsWith("/beamer")
      ) {
        const activeGoal = overrideGoal ?? goalId;
        const baseHash =
          moduleId === DEFAULT_MODULE_ID
            ? next === "start"
              ? "#/"
              : `#/${next}`
            : next === "start"
              ? `#/m/${moduleId}`
              : `#/m/${moduleId}/${next}`;
        const targetHash = `${baseHash}?goal=${encodeURIComponent(activeGoal)}`;
        if (window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
      }
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    },
    [goalId, moduleId, prefersReduced, setupConfirmed]
  );

  const resetProgress = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
      localStorage.removeItem(`v7-monday-audit-v1:${moduleId}`);
      sessionStorage.removeItem(sessionKey);
    } catch {
      // ignore
    }
    setConfirmReset(false);
    setToolMode("web");
    setGoalId("prompting");
    setDurationPreset(defaultDuration);
    setSetupConfirmed(false);
    setMethodsExplored(false);
    setDebugSolved(false);
    setOutputValidations({});
    setRubricChecked({});
    setRulebookPassed(false);
    setRulebookSnapshot({ agentsMd: "", trapQuestion: "", format: "agents-md" });
    setReflections({});
    setShowAllQuestions(false);
    setActiveStageIdx(0);
    setShowGraphEarly(false);
    setGraphSelectedSlug(undefined);
    setQ4SimulatedMutated(true);
    setRevealQ4Answer(false);
    setMondayPlan(null);
    setResetEpoch((e) => e + 1);
    setStep("start");
    if (
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/beamer")
    ) {
      window.location.hash = moduleId === DEFAULT_MODULE_ID ? "#/" : `#/m/${moduleId}`;
    }
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  }, [defaultDuration, moduleId, prefersReduced, sessionKey, storageKey]);

  const currentStage = data.stages[activeStageIdx] || data.stages[0];
  const currentModeNote = currentStage.modeNotes[toolMode] || currentStage.modeNotes.agent;
  const currentToolModeSpec =
    data.toolModes.find((m) => m.id === toolMode) || data.toolModes[0];
  const stepIndex = data.steps.findIndex((s) => s.id === step);
  const prevStep = stepIndex > 0 ? data.steps[stepIndex - 1] : null;
  const nextStep = stepIndex < data.steps.length - 1 ? data.steps[stepIndex + 1] : null;

  const isSelfPaced = durationPreset === "self";
  const durationLabel = isSelfPaced ? "Selbstlernen" : `${durationPreset} Min.`;

  const scaledPhases = useMemo(
    () => scalePhasesExact(data.phases, isSelfPaced ? baseTotalDuration : durationPreset),
    [data.phases, durationPreset, isSelfPaced, baseTotalDuration]
  );

  const ahaMinutesTotal = useMemo(
    () =>
      scaledPhases
        .filter((p) => p.phaseGroup === "aha-kern")
        .reduce((s, p) => s + p.durationMin, 0),
    [scaledPhases]
  );
  const praxisMinutesTotal = useMemo(
    () =>
      scaledPhases
        .filter((p) => p.phaseGroup === "praxis-pfad")
        .reduce((s, p) => s + p.durationMin, 0),
    [scaledPhases]
  );

  const scaledGoalStepDurations = useMemo(
    () =>
      scaleDurationsExact(
        activeGoalTrack.steps.map((s) => s.durationMin),
        praxisMinutesTotal,
        3
      ),
    [activeGoalTrack.steps, praxisMinutesTotal]
  );

  const stageFolders = useMemo(
    () => ({
      stufe1: data.stages[0]?.folder || "stufe-1-chaos",
      stufe2: data.stages[1]?.folder || "stufe-2-skills-guardrails",
      stufe3: data.stages[2]?.folder || "stufe-3-obsidian-vault",
    }),
    [data.stages]
  );

  const isSyntheticData = data.level === "L2" || data.level === "L3";
  const unitPlural = isSyntheticData ? "Dokumente" : "Artikel";
  const unitSlug = isSyntheticData ? "dokumente" : "artikel";
  const unitUpper = isSyntheticData ? "DOKUMENTE" : "ARTIKEL";
  const dataBadgeLabel = isSyntheticData
    ? "100 % synthetische Projektdaten"
    : "100 % öffentliche Daten";
  const dataKpiLabel = isSyntheticData ? "Projekt-Dokumente" : "Öffentliche Artikel";

  // Strictly module-agnostic validationContext derived from loaded dataset
  const validationContext = useMemo<ModuleValidationContext>(() => {
    const vc = data.validationContext as
      | (WorkshopDataset["validationContext"] & Partial<ModuleValidationContext>)
      | undefined;
    const firstSlug = data.starterArticles[0]?.slug || data.vaultArticles[0]?.slug;
    const secondSlug =
      data.starterArticles[1]?.slug || data.vaultArticles[1]?.slug || firstSlug;
    return {
      moduleId: vc?.moduleId || moduleId,
      validSlugs: data.vaultArticles.map((a) => a.slug),
      samplePrimarySlug: vc?.samplePrimarySlug || firstSlug,
      sampleSecondarySlug: vc?.sampleSecondarySlug || secondSlug,
      ...(vc || {}),
    };
  }, [data.starterArticles, data.validationContext, data.vaultArticles, moduleId]);

  const expressPackCount = stagesExpressPack.sources.length || data.starterArticles.length;

  const compactStage3Index = useMemo(() => {
    const raw = data.stages[2]?.indexMd || "";
    if (!raw) return "";
    const focusSlugs = data.starterArticles.map((a) => a.slug.toLowerCase());
    return buildCompactIndex(raw, focusSlugs, 900);
  }, [data.stages, data.starterArticles]);

  const stageWebCopyPayload = useMemo(() => {
    const raw =
      currentStage.id === "stufe-1"
        ? `HINTERGRUNDTEXTE EINLESEN:\nLies die folgenden ${expressPackCount} Fokus-${unitPlural} still ein und antworte vorerst NUR mit: „Texte bereit — stelle deine erste Frage.“\n\n---\n\n${stagesExpressPack.content}`
        : currentStage.id === "stufe-2"
          ? `REGELN & TEXTE EINLESEN:\nMerke dir zuerst diese verbindlichen Hausregeln und lies danach die ${unitPlural} still ein. Antworte vorerst NUR mit: „Regeln aktiv & Texte bereit — stelle deine erste Frage.“\n\n${data.chatRulesTemplate}\n\n---\n\n${stagesExpressPack.content}`
          : `WISSENSNETZ-REGELN, KOMPAKT-INDEX & TEXTE:\nMerke dir die Regeln und die Verknüpfungen im Kompakt-Index und lies die ${unitPlural} still ein. Antworte vorerst NUR mit: „Wissensnetz aktiv — stelle deine erste Frage.“\n\n${data.chatRulesTemplate}\n\n---\n\n${compactStage3Index}\n\n---\n\n${stagesExpressPack.content}`;
    return compactToCharLimit(raw, MAX_SAFE_CLIPBOARD_CHARS);
  }, [
    currentStage,
    data.chatRulesTemplate,
    expressPackCount,
    unitPlural,
    stagesExpressPack,
    compactStage3Index,
  ]);

  const ahaSteps = data.steps.filter((s) => s.phaseGroup === "aha-kern");
  const praxisSteps = data.steps.filter((s) => s.phaseGroup === "praxis-pfad");

  return {
    prefersReduced,
    reflectionPills,
    goalTracks,
    activeGoalTrack,
    step,
    setStep,
    toolMode,
    setToolMode,
    goalId,
    selectGoal,
    durationPreset,
    setDurationPreset,
    setupConfirmed,
    setSetupConfirmed,
    methodsExplored,
    setMethodsExplored,
    debugSolved,
    setDebugSolved,
    outputValidations,
    handleValidated,
    rubricChecked,
    setRubricChecked,
    rulebookPassed,
    rulebookSnapshot,
    handleRulebookChange,
    reflections,
    toggleReflection,
    showAllQuestions,
    setShowAllQuestions,
    activeStageIdx,
    setActiveStageIdx,
    mondayPlan,
    setMondayPlan,
    checklistOpen,
    setChecklistOpen,
    confirmReset,
    setConfirmReset,
    helpOpen,
    setHelpOpen,
    tourOpen,
    setTourOpen,
    onboardingDone,
    setOnboardingDone,
    tourBannerDismissed,
    setTourBannerDismissed,
    showGraphEarly,
    setShowGraphEarly,
    graphSelectedSlug,
    setGraphSelectedSlug,
    q4SimulatedMutated,
    setQ4SimulatedMutated,
    revealQ4Answer,
    setRevealQ4Answer,
    resetEpoch,
    outcomeGates,
    completedCount,
    progressPct,
    goToStep,
    resetProgress,
    methodsExpressPack,
    stagesExpressPack,
    stagePacks,
    compactStagePacks,
    compactStage3Index,
    stageWebCopyPayload,
    currentStage,
    currentModeNote,
    currentToolModeSpec,
    prevStep,
    nextStep,
    isSelfPaced,
    durationLabel,
    scaledPhases,
    ahaMinutesTotal,
    praxisMinutesTotal,
    scaledGoalStepDurations,
    stageFolders,
    isSyntheticData,
    unitPlural,
    unitSlug,
    unitUpper,
    dataBadgeLabel,
    dataKpiLabel,
    validationContext,
    expressPackCount,
    ahaSteps,
    praxisSteps,
  };
}
