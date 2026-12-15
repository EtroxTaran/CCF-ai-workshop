import { useCallback, useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { buildGoalTracksForModule, GOAL_LABELS } from "@/data/goalTracks";
import {
  buildCompactIndex,
  compactToCharLimit,
  compactToM365Limit,
  MAX_M365_COPILOT_CHARS,
  MAX_SAFE_CLIPBOARD_CHARS,
  sliceExpressBySlugs,
  buildUltraCompactPack,
} from "@/lib/compactPacks";
import {
  DEFAULT_MODULE_ID,
  GLOBAL_WORKSHOP_PREFS_KEY,
  moduleStorageKeys,
  readGlobalWorkshopPrefs,
  writeGlobalWorkshopPrefs,
} from "@/lib/moduleLoader";
import type { ModuleValidationContext, OutputValidationResult, RulebookFormat } from "@/lib/outputValidator";
import { ONBOARDING_STORAGE_KEY } from "@/components/guidance/OnboardingTour";
import type { OutcomeGateStatus } from "@/components/guidance/WorkshopSummaryExport";
import type {
  GoalId,
  ToolMode,
  WorkshopDataset,
  WorkshopStepId,
} from "@/types/workshop";

const VALID_STEPS = new Set<WorkshopStepId>(["start", "methods", "stages", "paths"]);
const VALID_MODES = new Set<ToolMode>(["web", "desktop", "ide", "agent"]);
const VALID_GOALS = new Set<GoalId>([
  "prompting",
  "app-building",
  "presentations",
  "everyday-ai",
  "rag",
]);

export interface GoalProgressEntry {
  setupConfirmed: boolean;
  methodsExplored: boolean;
  debugSolved: boolean;
  outputValidation?: { passed: boolean; score: number };
  rubricChecked: Record<string, boolean>;
  rulebookPassed: boolean;
  rulebookSnapshot: { agentsMd: string; trapQuestion: string; format: RulebookFormat };
}

function emptyGoalProgress(): GoalProgressEntry {
  return {
    setupConfirmed: false,
    methodsExplored: false,
    debugSolved: false,
    rubricChecked: {},
    rulebookPassed: false,
    rulebookSnapshot: { agentsMd: "", trapQuestion: "", format: "agents-md" },
  };
}

interface PersistedUiState {
  step: WorkshopStepId;
  toolMode: ToolMode;
  goalId: GoalId;
  noUploadMode: boolean;
  progressByGoal: Partial<Record<GoalId, GoalProgressEntry>>;
  reflections: Record<string, boolean>;
  showAllQuestions: boolean;
  activeStageIdx: number;
}

export const M365_COMPACT_STORAGE_KEY = "v7-ccf-m365-compact-v1";
const M365_COMPACT_EVENT = "v7-m365-compact-change";

function readM365CompactPref(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(M365_COMPACT_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function useM365CompactMode(): [boolean, (next: boolean) => void] {
  const [m365Compact, setState] = useState<boolean>(readM365CompactPref);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === "boolean") {
        setState(detail);
      } else {
        setState(readM365CompactPref());
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === M365_COMPACT_STORAGE_KEY || e.key === null) {
        setState(readM365CompactPref());
      }
    };
    window.addEventListener(M365_COMPACT_EVENT, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(M365_COMPACT_EVENT, onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setM365Compact = useCallback((next: boolean) => {
    setState(next);
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(M365_COMPACT_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent<boolean>(M365_COMPACT_EVENT, { detail: next }));
  }, []);

  return [m365Compact, setM365Compact];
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

export function parseHashToolMode(): ToolMode | null {
  if (typeof window === "undefined") return null;
  const rawHash = window.location.hash || "";
  const qIdx = rawHash.indexOf("?");
  if (qIdx < 0) return null;
  const params = new URLSearchParams(rawHash.slice(qIdx + 1));
  const tool = params.get("tool") as ToolMode | null;
  return tool && VALID_MODES.has(tool) ? tool : null;
}

export function parseHashStep(moduleId: string): WorkshopStepId | null {
  if (typeof window === "undefined") return null;
  const rawHash = window.location.hash;
  if (!rawHash || rawHash === "#" || rawHash === "#/") return null;
  const hashPath = rawHash.split("?")[0];
  if (!hashPath || hashPath === "#" || hashPath === "#/") return null;
  if (/^#\/(?:hub|vault|slides|beamer|beamer-presenter)(?:[/?#]|$)/.test(hashPath)) return null;
  const modMatch = hashPath.match(/^#\/m\/([^/]+)(?:\/([^/?#]+))?/);
  if (modMatch) {
    const sub = modMatch[2];
    if (sub === "beamer" || sub === "beamer-presenter" || sub === "vault" || sub === "slides") return null;
    return sub && VALID_STEPS.has(sub as WorkshopStepId) ? (sub as WorkshopStepId) : "start";
  }
  if (moduleId === DEFAULT_MODULE_ID) {
    const normalized = hashPath.replace(/^#\/?/, "") as WorkshopStepId;
    return VALID_STEPS.has(normalized) ? normalized : null;
  }
  return null;
}

function sanitizeRulebookSnapshot(raw: unknown): GoalProgressEntry["rulebookSnapshot"] {
  if (!raw || typeof raw !== "object") {
    return { agentsMd: "", trapQuestion: "", format: "agents-md" };
  }
  const snap = raw as Partial<{
    agentsMd: string;
    trapQuestion: string;
    format: RulebookFormat;
  }>;
  return {
    agentsMd: typeof snap.agentsMd === "string" ? snap.agentsMd : "",
    trapQuestion: typeof snap.trapQuestion === "string" ? snap.trapQuestion : "",
    format:
      snap.format === "agents-md" ||
      snap.format === "custom-instructions" ||
      snap.format === "ide-rules"
        ? snap.format
        : "agents-md",
  };
}

function sanitizeGoalProgressEntry(raw: unknown): GoalProgressEntry {
  const base = emptyGoalProgress();
  if (!raw || typeof raw !== "object") return base;
  const p = raw as Record<string, unknown>;
  const ov = p.outputValidation as Partial<{ passed: boolean; score: number }> | undefined;
  return {
    setupConfirmed: Boolean(p.setupConfirmed),
    methodsExplored: Boolean(p.methodsExplored),
    debugSolved: Boolean(p.debugSolved),
    outputValidation:
      ov && typeof ov === "object"
        ? { passed: Boolean(ov.passed), score: Number(ov.score) || 0 }
        : undefined,
    rubricChecked:
      p.rubricChecked && typeof p.rubricChecked === "object"
        ? (p.rubricChecked as Record<string, boolean>)
        : {},
    rulebookPassed: Boolean(p.rulebookPassed),
    rulebookSnapshot: sanitizeRulebookSnapshot(p.rulebookSnapshot),
  };
}

function readInitialUiState(
  moduleId: string,
  stagesCount: number
): PersistedUiState {
  const { storageKey, sessionKey } = moduleStorageKeys(moduleId);
  const defaults: PersistedUiState = {
    step: "start",
    toolMode: "web",
    goalId: "prompting",
    noUploadMode: false,
    progressByGoal: {},
    reflections: {},
    showAllQuestions: false,
    activeStageIdx: 0,
  };
  if (typeof window === "undefined") return defaults;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (VALID_MODES.has(parsed.toolMode)) defaults.toolMode = parsed.toolMode;
      if (VALID_GOALS.has(parsed.goalId)) defaults.goalId = parsed.goalId;
      if (typeof parsed.noUploadMode === "boolean") defaults.noUploadMode = parsed.noUploadMode;

      if (parsed.progressByGoal && typeof parsed.progressByGoal === "object") {
        for (const [k, val] of Object.entries(parsed.progressByGoal)) {
          if (VALID_GOALS.has(k as GoalId)) {
            defaults.progressByGoal[k as GoalId] = sanitizeGoalProgressEntry(val);
          }
        }
      } else {
        // Legacy flat schema migration into the persisted goalId only
        const targetGoal = defaults.goalId;
        const legacyEntry = emptyGoalProgress();
        if (typeof parsed.setupConfirmed === "boolean") legacyEntry.setupConfirmed = parsed.setupConfirmed;
        if (typeof parsed.methodsExplored === "boolean") legacyEntry.methodsExplored = parsed.methodsExplored;
        if (typeof parsed.debugSolved === "boolean") legacyEntry.debugSolved = parsed.debugSolved;
        if (parsed.outputValidations && typeof parsed.outputValidations === "object") {
          for (const [gk, gv] of Object.entries(parsed.outputValidations as Record<string, unknown>)) {
            if (VALID_GOALS.has(gk as GoalId) && gv && typeof gv === "object") {
              const gEntry = defaults.progressByGoal[gk as GoalId] || emptyGoalProgress();
              gEntry.outputValidation = {
                passed: Boolean((gv as { passed?: boolean }).passed),
                score: Number((gv as { score?: number }).score) || 0,
              };
              defaults.progressByGoal[gk as GoalId] = gEntry;
            }
          }
        }
        if (parsed.rubricChecked && typeof parsed.rubricChecked === "object") {
          legacyEntry.rubricChecked = parsed.rubricChecked;
        }
        if (typeof parsed.rulebookPassed === "boolean") legacyEntry.rulebookPassed = parsed.rulebookPassed;
        if (parsed.rulebookSnapshot && typeof parsed.rulebookSnapshot === "object") {
          legacyEntry.rulebookSnapshot = sanitizeRulebookSnapshot(parsed.rulebookSnapshot);
        }
        const existingTarget = defaults.progressByGoal[targetGoal];
        defaults.progressByGoal[targetGoal] = {
          ...legacyEntry,
          outputValidation: existingTarget?.outputValidation ?? legacyEntry.outputValidation,
        };
      }
      if (parsed.reflections && typeof parsed.reflections === "object") {
        defaults.reflections = parsed.reflections;
      }
      if (typeof parsed.showAllQuestions === "boolean") {
        defaults.showAllQuestions = parsed.showAllQuestions;
      }
    }
  } catch {
    // ignore localStorage errors
  }
  try {
    const globalPrefs = readGlobalWorkshopPrefs();
    if (globalPrefs.toolMode && VALID_MODES.has(globalPrefs.toolMode)) {
      defaults.toolMode = globalPrefs.toolMode;
    }
  } catch {
    // ignore global prefs errors
  }
  try {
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
    // ignore sessionStorage errors
  }
  const hashStep = parseHashStep(moduleId);
  if (hashStep) {
    defaults.step = hashStep;
  }
  const hashGoal = parseHashGoal();
  if (hashGoal) {
    defaults.goalId = hashGoal;
  }
  const hashTool = parseHashToolMode();
  if (hashTool) {
    defaults.toolMode = hashTool;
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

  const [initialState] = useState<PersistedUiState>(() =>
    readInitialUiState(moduleId, data.stages.length)
  );

  const [step, setStep] = useState<WorkshopStepId>(initialState.step);
  const [toolMode, setToolModeState] = useState<ToolMode>(initialState.toolMode);
  const [goalId, setGoalId] = useState<GoalId>(initialState.goalId);
  const [m365Compact, setM365Compact] = useM365CompactMode();
  const [noUploadMode, setNoUploadMode] = useState<boolean>(initialState.noUploadMode);
  const [progressByGoal, setProgressByGoal] = useState<Partial<Record<GoalId, GoalProgressEntry>>>(
    initialState.progressByGoal
  );

  const activeGoalProgress = useMemo<GoalProgressEntry>(
    () => progressByGoal[goalId] || emptyGoalProgress(),
    [progressByGoal, goalId]
  );
  const setupConfirmed = activeGoalProgress.setupConfirmed;
  const methodsExplored = activeGoalProgress.methodsExplored;
  const debugSolved = activeGoalProgress.debugSolved;
  const rubricChecked = activeGoalProgress.rubricChecked;
  const rulebookPassed = activeGoalProgress.rulebookPassed;
  const rulebookSnapshot = activeGoalProgress.rulebookSnapshot;
  const outputValidations = useMemo<Partial<Record<GoalId, { passed: boolean; score: number }>>>(
    () =>
      activeGoalProgress.outputValidation
        ? { [goalId]: activeGoalProgress.outputValidation }
        : {},
    [activeGoalProgress.outputValidation, goalId]
  );

  const updateActiveGoalProgress = useCallback(
    (updater: (prev: GoalProgressEntry) => GoalProgressEntry, overrideGoalId?: GoalId) => {
      const target = overrideGoalId || goalId;
      setProgressByGoal((prev) => {
        const cur = prev[target] || emptyGoalProgress();
        return { ...prev, [target]: updater(cur) };
      });
    },
    [goalId]
  );

  const setSetupConfirmed = useCallback(
    (val: boolean | ((prev: boolean) => boolean)) => {
      updateActiveGoalProgress((cur) => ({
        ...cur,
        setupConfirmed: typeof val === "function" ? val(cur.setupConfirmed) : val,
      }));
    },
    [updateActiveGoalProgress]
  );
  const setMethodsExplored = useCallback(
    (val: boolean | ((prev: boolean) => boolean)) => {
      updateActiveGoalProgress((cur) => ({
        ...cur,
        methodsExplored: typeof val === "function" ? val(cur.methodsExplored) : val,
      }));
    },
    [updateActiveGoalProgress]
  );
  const setDebugSolved = useCallback(
    (val: boolean | ((prev: boolean) => boolean)) => {
      updateActiveGoalProgress((cur) => ({
        ...cur,
        debugSolved: typeof val === "function" ? val(cur.debugSolved) : val,
      }));
    },
    [updateActiveGoalProgress]
  );
  const setRubricChecked = useCallback(
    (
      val:
        | Record<string, boolean>
        | ((prev: Record<string, boolean>) => Record<string, boolean>)
    ) => {
      updateActiveGoalProgress((cur) => ({
        ...cur,
        rubricChecked: typeof val === "function" ? val(cur.rubricChecked) : val,
      }));
    },
    [updateActiveGoalProgress]
  );

  const setToolMode = useCallback((next: ToolMode) => {
    setToolModeState(next);
    writeGlobalWorkshopPrefs({ toolMode: next });
  }, []);
  const [reflections, setReflections] = useState<Record<string, boolean>>(initialState.reflections);
  const [showAllQuestions, setShowAllQuestions] = useState<boolean>(
    initialState.showAllQuestions
  );
  const [activeStageIdx, setActiveStageIdx] = useState<number>(initialState.activeStageIdx);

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

  const computeGatesForGoal = useCallback(
    (gId: GoalId, entry: GoalProgressEntry): OutcomeGateStatus[] => {
      const track = goalTracks.find((g) => g.id === gId) || goalTracks[0];
      const reqRubric = track.rubric.filter((r) => r.required);
      const reqRubricDone =
        reqRubric.length > 0 && reqRubric.every((r) => Boolean(entry.rubricChecked[r.id]));
      const activeValRes = entry.outputValidation;
      const valPassed = Boolean(activeValRes?.passed);
      return [
        {
          id: "gate-setup",
          label: "1. Ziel & Werkzeug gewählt",
          passed: entry.setupConfirmed,
          detail: `${GOAL_LABELS[gId]} · ${data.toolModes.find((m) => m.id === toolMode)?.label || toolMode}`,
        },
        {
          id: "gate-methods",
          label: "2. Methoden & Ebenen geprüft",
          passed: entry.methodsExplored,
          detail: entry.methodsExplored
            ? "Methoden & Steuerungs-Ebenen in Schritt 02 geprüft"
            : "In Schritt 02 Methode wechseln, Prompt/Regel kopieren oder Vergleich bestätigen",
        },
        {
          id: "gate-debug",
          label: "3. Guardrail-Debug gelöst",
          passed: entry.debugSolved,
          detail: entry.debugSolved
            ? "Fehlende Quellen- & Lücken-Leitplanken identifiziert"
            : "In Schritt 03 fehlende 2 Regeln im Mini-Debug auswählen",
        },
        {
          id: "gate-validator",
          label: "4. KI-Ergebnis im Validator geprüft",
          passed: valPassed,
          detail: activeValRes?.passed
            ? `Bestanden (${activeValRes.score}/4 Kriterien für ${GOAL_LABELS[gId]})`
            : `In Schritt 04 eigenes KI-Ergebnis für ${GOAL_LABELS[gId]} einfügen & prüfen lassen`,
        },
        {
          id: "gate-rubric",
          label: "5. Qualitäts- & Mensch-Check erfüllt",
          passed: reqRubricDone || valPassed,
          detail: valPassed
            ? `Automatischer Qualitäts-Check für ${track.shortLabel} bestanden`
            : reqRubricDone
              ? `Mensch-Check für ${track.shortLabel} bestätigt`
              : "In 4.1 KI-Ergebnis prüfen oder 2 Mensch-Check-Fragen bestätigen",
        },
        {
          id: "gate-rulebook",
          label: "6. Eigene Hausregel validiert",
          passed: entry.rulebookPassed,
          detail: entry.rulebookPassed
            ? "4/4 Leitplanken + Negativtest einsatzbereit"
            : "In Schritt 04 eigene Regel & Fangfrage prüfen",
        },
      ];
    },
    [data.toolModes, goalTracks, toolMode]
  );

  const outcomeGates = useMemo<OutcomeGateStatus[]>(
    () => computeGatesForGoal(goalId, activeGoalProgress),
    [activeGoalProgress, computeGatesForGoal, goalId]
  );

  const otherGoalsSummary = useMemo(
    () =>
      goalTracks
        .filter((g) => g.id !== goalId && progressByGoal[g.id])
        .map((g) => {
          const gates = computeGatesForGoal(g.id, progressByGoal[g.id] || emptyGoalProgress());
          const completed = gates.filter((x) => x.passed).length;
          return {
            goalId: g.id,
            label: GOAL_LABELS[g.id],
            completed,
            total: gates.length,
          };
        })
        .filter((item) => item.completed > 0),
    [computeGatesForGoal, goalId, goalTracks, progressByGoal]
  );

  const gatesMap = useMemo(
    () => Object.fromEntries(outcomeGates.map((g) => [g.id, g.passed])),
    [outcomeGates]
  );

  // Persist state cleanly with separate localStorage vs sessionStorage error isolation
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          lastStep: step,
          toolMode,
          goalId,
          noUploadMode,
          progressByGoal,
          gates: gatesMap,
          reflections,
          showAllQuestions,
        })
      );
    } catch {
      // ignore localStorage errors
    }
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify({ step, activeStageIdx }));
    } catch {
      // ignore sessionStorage errors
    }
  }, [
    storageKey,
    sessionKey,
    toolMode,
    goalId,
    noUploadMode,
    progressByGoal,
    gatesMap,
    reflections,
    showAllQuestions,
    step,
    activeStageIdx,
  ]);

  const selectGoal = useCallback(
    (nextGoal: GoalId, confirmSetup = false) => {
      setGoalId(nextGoal);
      if (confirmSetup) {
        updateActiveGoalProgress((cur) => ({ ...cur, setupConfirmed: true }), nextGoal);
      }
      if (typeof window !== "undefined" && /[?&]goal=/.test(window.location.hash)) {
        const rawHash = window.location.hash;
        const qIdx = rawHash.indexOf("?");
        const hashPath = qIdx >= 0 ? rawHash.slice(0, qIdx) : rawHash;
        const params = new URLSearchParams(qIdx >= 0 ? rawHash.slice(qIdx + 1) : "");
        params.set("goal", nextGoal);
        const nextHash = `${hashPath}?${params.toString()}`;
        if (window.location.hash !== nextHash) {
          window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}${nextHash}`
          );
        }
      }
    },
    [updateActiveGoalProgress]
  );

  // Hash synchronization
  useEffect(() => {
    function onHashChange() {
      const rawHash = window.location.hash;
      const hashPath = rawHash.split("?")[0];
      if (/^#\/(?:hub|vault|slides|(?:m\/[^/]+\/)?(?:vault|slides|beamer|beamer-presenter))(?:[/?#]|$)/.test(hashPath)) {
        return;
      }
      const hashGoal = parseHashGoal();
      if (hashGoal) {
        setGoalId(hashGoal);
      }
      const hashTool = parseHashToolMode();
      if (hashTool) {
        setToolModeState(hashTool);
        writeGlobalWorkshopPrefs({ toolMode: hashTool });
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
    const packCeiling = m365Compact ? MAX_M365_COPILOT_CHARS : 6000;
    const clipCeiling = m365Compact ? MAX_M365_COPILOT_CHARS : MAX_SAFE_CLIPBOARD_CHARS;
    const pack0Slugs =
      data.stagePackSpecs?.packs?.[0]?.slugs ||
      data.starterArticles.slice(0, 4).map((a) => a.slug);
    const pack1Slugs =
      data.stagePackSpecs?.packs?.[1]?.slugs ||
      data.starterArticles.slice(4, 10).map((a) => a.slug);
    const compactFirst = m365Compact
      ? buildUltraCompactPack(stagesExpressPack.content, pack0Slugs, MAX_M365_COPILOT_CHARS) ||
        compactToM365Limit(stagePacks.arctic)
      : stagePacks.arctic.length <= packCeiling
        ? stagePacks.arctic
        : sliceExpressBySlugs(stagesExpressPack.content, pack0Slugs, packCeiling) ||
          compactToCharLimit(stagePacks.arctic, packCeiling);
    const compactSecond = m365Compact
      ? buildUltraCompactPack(stagesExpressPack.content, pack1Slugs, MAX_M365_COPILOT_CHARS) ||
        compactToM365Limit(stagePacks.reef)
      : stagePacks.reef.length <= packCeiling
        ? stagePacks.reef
        : sliceExpressBySlugs(stagesExpressPack.content, pack1Slugs, packCeiling) ||
          compactToCharLimit(stagePacks.reef, packCeiling);
    const isDefaultReefPack =
      !data.stagePackSpecs?.packs?.[1]?.id || data.stagePackSpecs.packs[1].id === "reef";
    const q2Pack = isDefaultReefPack
      ? compactSecond
      : m365Compact
        ? buildUltraCompactPack(
            stagesExpressPack.content,
            Array.from(new Set([...pack0Slugs, ...pack1Slugs])),
            MAX_M365_COPILOT_CHARS
          ) || compactToM365Limit(stagesExpressPack.content)
        : stagesExpressPack.content.length <= packCeiling
          ? stagesExpressPack.content
          : compactToCharLimit(
              sliceExpressBySlugs(
                stagesExpressPack.content,
                Array.from(new Set([...pack0Slugs, ...pack1Slugs])),
                packCeiling
              ) || compactSecond,
              clipCeiling
            );
    return {
      arctic: compactToCharLimit(compactFirst, clipCeiling),
      reef: compactToCharLimit(compactSecond, clipCeiling),
      q2: compactToCharLimit(q2Pack, clipCeiling),
    };
  }, [
    data.stagePackSpecs?.packs,
    data.starterArticles,
    m365Compact,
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
      updateActiveGoalProgress((cur) => ({
        ...cur,
        rulebookSnapshot: {
          agentsMd: st.agentsMd,
          trapQuestion: st.trapQuestion,
          format: st.format || "agents-md",
        },
        rulebookPassed: cur.rulebookPassed || Boolean(st.passed),
      }));
    },
    [updateActiveGoalProgress]
  );

  const handleValidated = useCallback(
    (res: OutputValidationResult & { isDemo?: boolean }) => {
      if (res.isDemo) return;
      updateActiveGoalProgress((cur) => ({
        ...cur,
        outputValidation: {
          passed: Boolean(cur.outputValidation?.passed || res.passed),
          score: Math.max(cur.outputValidation?.score ?? 0, res.score),
        },
      }));
    },
    [updateActiveGoalProgress]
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
      localStorage.removeItem(GLOBAL_WORKSHOP_PREFS_KEY);
      localStorage.removeItem(M365_COMPACT_STORAGE_KEY);
      localStorage.removeItem(`v7-monday-audit-v1:${moduleId}`);
      localStorage.removeItem(`v7-byou-builder-v1:${moduleId}`);
      localStorage.removeItem(`v7-byou-builder-v1:${moduleId}:default`);
      const allGoals: Array<GoalId | "all"> = [
        "prompting",
        "app-building",
        "presentations",
        "everyday-ai",
        "rag",
        "all",
      ];
      for (const g of allGoals) {
        localStorage.removeItem(`v7-byou-builder-v1:${moduleId}:${g}`);
        localStorage.removeItem(`v7-validator-output-v1:${moduleId}:${g}`);
        localStorage.removeItem(`v7-peer-rubric-v1:${moduleId}:${g}`);
      }
    } catch {
      // ignore localStorage errors
    }
    try {
      sessionStorage.removeItem(sessionKey);
      sessionStorage.removeItem("v7-pending-step4-tab");
    } catch {
      // ignore sessionStorage errors
    }
    setM365Compact(false);
    setNoUploadMode(false);
    setConfirmReset(false);
    setToolModeState("web");
    setGoalId("prompting");
    setProgressByGoal({});
    setReflections({});
    setShowAllQuestions(false);
    setActiveStageIdx(0);
    setShowGraphEarly(false);
    setGraphSelectedSlug(undefined);
    setQ4SimulatedMutated(true);
    setRevealQ4Answer(false);
    setResetEpoch((e) => e + 1);
    setStep("start");
    if (
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/beamer")
    ) {
      window.location.hash = moduleId === DEFAULT_MODULE_ID ? "#/" : `#/m/${moduleId}`;
    }
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  }, [moduleId, prefersReduced, sessionKey, setM365Compact, storageKey]);

  const currentStage = data.stages[activeStageIdx] || data.stages[0];
  const currentModeNote = currentStage.modeNotes[toolMode] || currentStage.modeNotes.agent;
  const currentToolModeSpec =
    data.toolModes.find((m) => m.id === toolMode) || data.toolModes[0];
  const stepIndex = data.steps.findIndex((s) => s.id === step);
  const prevStep = stepIndex > 0 ? data.steps[stepIndex - 1] : null;
  const nextStep = stepIndex < data.steps.length - 1 ? data.steps[stepIndex + 1] : null;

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
    return buildCompactIndex(raw, focusSlugs, m365Compact ? 450 : 900);
  }, [data.stages, data.starterArticles, m365Compact]);

  const stageWebCopyPayload = useMemo(() => {
    const raw =
      currentStage.id === "stufe-1"
        ? `HINTERGRUNDTEXTE EINLESEN:\nLies die folgenden ${expressPackCount} Fokus-${unitPlural} still ein und antworte vorerst NUR mit: „Texte bereit — stelle deine erste Frage.“\n\n---\n\n${stagesExpressPack.content}`
        : currentStage.id === "stufe-2"
          ? `REGELN & TEXTE EINLESEN:\nMerke dir zuerst diese verbindlichen Hausregeln und lies danach die ${unitPlural} still ein. Antworte vorerst NUR mit: „Regeln aktiv & Texte bereit — stelle deine erste Frage.“\n\n${data.chatRulesTemplate}\n\n---\n\n${stagesExpressPack.content}`
          : `WISSENSNETZ-REGELN, KOMPAKT-INDEX & TEXTE:\nMerke dir die Regeln und die Verknüpfungen im Kompakt-Index und lies die ${unitPlural} still ein. Antworte vorerst NUR mit: „Wissensnetz aktiv — stelle deine erste Frage.“\n\n${data.chatRulesTemplate}\n\n---\n\n${compactStage3Index}\n\n---\n\n${stagesExpressPack.content}`;
    return m365Compact
      ? compactToM365Limit(raw)
      : compactToCharLimit(raw, MAX_SAFE_CLIPBOARD_CHARS);
  }, [
    currentStage,
    data.chatRulesTemplate,
    expressPackCount,
    unitPlural,
    stagesExpressPack,
    compactStage3Index,
    m365Compact,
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
    m365Compact,
    setM365Compact,
    noUploadMode,
    setNoUploadMode,
    progressByGoal,
    otherGoalsSummary,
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
