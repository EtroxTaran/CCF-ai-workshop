import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  Command,
  Compass,
  Layers,
  LayoutGrid,
  Presentation,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { lintVault } from "@shared/corpus-engine.mjs";
import { Virtual7Logo } from "@/components/Virtual7Logo";
import { HelpFaqSheet, REPO_ZIP_URL } from "@/components/guidance/HelpFaqSheet";
import {
  ONBOARDING_STORAGE_KEY,
  OnboardingTour,
} from "@/components/guidance/OnboardingTour";
import {
  OutcomeGatesDrawer,
  PENDING_STEP4_TAB_KEY,
  STEP4_TAB_EVENT,
} from "@/components/participant/OutcomeGatesDrawer";
import { type Step04Section } from "@/components/steps/Step04GoalLab";
import { getStep04Chapters } from "@/data/step04TrackContext";
import {
  APP_BUILDER_CHIPS,
  DEFAULT_APP_FEATURES,
} from "@/components/steps/TrackChapterStep";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { getTrackStepLabels, GOAL_LABELS } from "@/data/goalTracks";
import { APP_VIBE_STYLES } from "@/data/trackUpgrades";
import { useWorkshopState } from "@/hooks/useWorkshopState";
import {
  DEFAULT_MODULE_ID,
  fetchModuleData,
  fetchModuleSearchIndex,
  writeGlobalWorkshopPrefs,
} from "@/lib/moduleLoader";
import { offlineSearchVault, offlineVerifyClaim } from "@/lib/offlineSearch";
import { useWebMcpTool } from "@/lib/webMcp";
import type {
  CorpusSearchIndex,
  GoalId,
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
const TrackChapterStep = lazy(() =>
  import("@/components/steps/TrackChapterStep").then((m) => ({ default: m.TrackChapterStep }))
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
  const [moduleMenuOpen, setModuleMenuOpen] = useState(false);
  const moduleMenuRef = useRef<HTMLDivElement | null>(null);
  const [quickNavOpen, setQuickNavOpen] = useState(false);
  const [quickNavQuery, setQuickNavQuery] = useState("");

  const [scenarioByGoal, setScenarioByGoal] = useState<
    Record<GoalId, { presetId: string | null; customTopic: string }>
  >({
    prompting: { presetId: null, customTopic: "" },
    "app-building": { presetId: null, customTopic: "" },
    presentations: { presetId: null, customTopic: "" },
    "everyday-ai": { presetId: null, customTopic: "" },
    rag: { presetId: null, customTopic: "" },
  });
  const [selectedAppFeatures, setSelectedAppFeatures] = useState<string[]>(DEFAULT_APP_FEATURES);
  const [appVibeId, setAppVibeId] = useState<string>("mgmt-clean");
  const [storyArcId, setStoryArcId] = useState<string>("scqa");

  const activeScenarioState = scenarioByGoal[ws.goalId] || { presetId: null, customTopic: "" };
  const appFeatureSummary = useMemo(() => {
    const parts: string[] = [];
    if (selectedAppFeatures.length > 0) {
      const phrases = APP_BUILDER_CHIPS.filter((c) => selectedAppFeatures.includes(c.id)).map(
        (c) => c.promptPhrase
      );
      if (phrases.length > 0) parts.push(`Gewünschte App-Bausteine: ${phrases.join("; ")}`);
    }
    const activeVibe = APP_VIBE_STYLES.find((v) => v.id === appVibeId);
    if (activeVibe) parts.push(activeVibe.promptSnippet);
    return parts.join(" — ");
  }, [selectedAppFeatures, appVibeId]);

  const trackLabels = useMemo(() => getTrackStepLabels(ws.goalId), [ws.goalId]);

  function getDynamicStepText(stepId: WorkshopStepId, fallbackLabel: string, fallbackShort: string) {
    if (stepId === "methods") return trackLabels.step02;
    if (stepId === "stages") return trackLabels.step03;
    if (stepId === "paths") return trackLabels.step04;
    return { label: fallbackLabel, short: fallbackShort };
  }

  const [step04Section, setStep04Section] = useState<Step04Section>(() => {
    if (typeof window === "undefined") return "lab";
    try {
      const val = sessionStorage.getItem(PENDING_STEP4_TAB_KEY);
      if (val) {
        sessionStorage.removeItem(PENDING_STEP4_TAB_KEY);
        if (
          val === "lab" ||
          val === "security" ||
          val === "rulebook" ||
          val === "corpus" ||
          val === "mcp"
        ) {
          return val;
        }
      }
    } catch {
      // ignore sessionStorage errors
    }
    return "lab";
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onTabEvent = (e: Event) => {
      const requested = (e as CustomEvent<{ tab?: string }>).detail?.tab;
      if (
        requested === "lab" ||
        requested === "security" ||
        requested === "rulebook" ||
        requested === "corpus" ||
        requested === "mcp"
      ) {
        setStep04Section(requested);
        try {
          sessionStorage.removeItem(PENDING_STEP4_TAB_KEY);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener(STEP4_TAB_EVENT, onTabEvent);
    return () => window.removeEventListener(STEP4_TAB_EVENT, onTabEvent);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickNavOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, []);

  useEffect(() => {
    if (ws.resetEpoch > 0) {
      setStep04Section("lab");
      setScenarioByGoal({
        prompting: { presetId: null, customTopic: "" },
        "app-building": { presetId: null, customTopic: "" },
        presentations: { presetId: null, customTopic: "" },
        "everyday-ai": { presetId: null, customTopic: "" },
        rag: { presetId: null, customTopic: "" },
      });
      setSelectedAppFeatures(DEFAULT_APP_FEATURES);
    }
  }, [ws.resetEpoch]);

  const visibleStep04Chapters = useMemo(
    () => getStep04Chapters(ws.goalId, ws.toolMode, ws.activeGoalTrack.shortLabel),
    [ws.goalId, ws.toolMode, ws.activeGoalTrack.shortLabel]
  );

  function goToStep04Section(section: Step04Section) {
    setStep04Section(section);
    if (ws.step !== "paths") {
      ws.goToStep("paths");
    } else {
      window.scrollTo({ top: 0, behavior: ws.prefersReduced ? "auto" : "smooth" });
    }
  }

  // Register W3C WebMCP imperative tools for browser AI agents & inspector
  useWebMcpTool({
    name: "workshop_get_state",
    description:
      "Liest den aktuellen Zustand der Workshop-App (Modul, Schritt, Kapitel 4.1-4.5, Ziel, Werkzeug, Nachweise).",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true, idempotentHint: true },
    execute: () => ({
      moduleId,
      moduleTitle: data.meta.title,
      step: ws.step,
      step04Section,
      goalId: ws.goalId,
      toolMode: ws.toolMode,
      noUploadMode: ws.noUploadMode,
      completedGates: ws.completedCount,
      totalGates: ws.outcomeGates.length,
    }),
  });

  useWebMcpTool({
    name: "workshop_navigate",
    description: "Wechselt in der Workshop-App gezielt zu Schritt (start|methods|stages|paths), Kapitel (lab|security|rulebook|corpus|mcp) oder Ziel.",
    inputSchema: {
      type: "object",
      properties: {
        step: { type: "string", enum: ["start", "methods", "stages", "paths"] },
        section: { type: "string", enum: ["lab", "security", "rulebook", "corpus", "mcp"] },
        goalId: {
          type: "string",
          enum: ["prompting", "app-building", "presentations", "everyday-ai", "rag"],
        },
      },
    },
    execute: (args) => {
      const targetGoal = typeof args.goalId === "string" ? (args.goalId as GoalId) : undefined;
      const targetStep = typeof args.step === "string" ? (args.step as WorkshopStepId) : undefined;
      const targetSection =
        typeof args.section === "string" ? (args.section as Step04Section) : undefined;
      if (targetGoal) ws.selectGoal(targetGoal, false);
      if (targetSection) setStep04Section(targetSection);
      if (targetStep || targetSection) {
        ws.goToStep(targetSection ? "paths" : targetStep!, targetGoal);
      }
      return {
        ok: true,
        goalId: targetGoal || ws.goalId,
        step: targetSection ? "paths" : targetStep || ws.step,
        section: targetSection || step04Section,
      };
    },
  });

  useWebMcpTool({
    name: "workshop_search_corpus",
    description: `Durchsucht alle ${data.vaultArticles.length} Artikel/Dokumente des aktiven Moduls (${data.meta.title}).`,
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Suchbegriff" },
        limit: { type: "number", description: "Maximale Treffer (1-10)" },
      },
      required: ["query"],
    },
    annotations: { readOnlyHint: true },
    execute: async (args) => {
      const q = String(args.query || "").trim();
      if (!q) return { query: q, results: [] };
      const idx = await ensureCorpusIndex();
      const limit = Math.min(Math.max(Number(args.limit) || 5, 1), 10);
      const results = offlineSearchVault(q, data.vaultArticles, data.starterArticles, limit, idx);
      return { query: q, count: results.length, results };
    },
  });

  useWebMcpTool({
    name: "workshop_verify_claim",
    description: "Prüft eine Aussage gegen die aktive Wissensbasis (belegt, widerspruch oder nicht_belegt).",
    inputSchema: {
      type: "object",
      properties: {
        claim: { type: "string", description: "Zu prüfende Behauptung" },
      },
      required: ["claim"],
    },
    annotations: { readOnlyHint: true },
    execute: async (args) => {
      const claim = String(args.claim || "").trim();
      if (!claim) return { error: "Bitte claim angeben." };
      const idx = await ensureCorpusIndex();
      return offlineVerifyClaim(claim, data.vaultArticles, data.starterArticles, idx);
    },
  });

  useWebMcpTool({
    name: "workshop_lint_vault",
    description: "Prüft den aktiven Wissens-Vault auf Widersprüche, verwaiste Artikel und defekte [[Wikilinks]].",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    execute: async () => {
      const idx = await ensureCorpusIndex();
      const inputDocs = data.vaultArticles.map((art) => ({
        ...art,
        body: idx[art.slug] || art.summary || "",
      }));
      return lintVault(inputDocs, idx);
    },
  });

  useEffect(() => {
    if (!moduleMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (moduleMenuRef.current && !moduleMenuRef.current.contains(e.target as Node)) {
        setModuleMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModuleMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [moduleMenuOpen]);

  const isL2Active = moduleId === "context-engineering-projekt";
  const activeModuleShort = isL2Active ? "Übungswelt 2 · Kernbank 2026" : "Übungswelt 1 · Tierwelt";

  function handleModuleSwitch(targetId: string, targetTitle: string, targetHash: string) {
    setModuleMenuOpen(false);
    if (targetId === moduleId) return;
    // Preserve active toolMode across L1 <-> L2 switches (even if user kept the default)
    writeGlobalWorkshopPrefs({ toolMode: ws.toolMode });
    window.location.hash = targetHash;
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast.success(`Modul gewechselt: ${targetTitle}`);
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* Slim Single-Row Sticky Header (56px, cleanly fits 390px without clipping) */}
      <header className="sticky top-0 z-40 h-14 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-1 px-2 sm:gap-2 sm:px-4">
          <div className="flex min-w-0 items-center gap-1.5 lg:gap-2">
            <Virtual7Logo compact className="shrink-0 lg:hidden" />
            <Virtual7Logo className="hidden h-7 shrink-0 lg:block" />
            <Separator orientation="vertical" className="hidden h-5 lg:block" />

            {/* FB-002: Subtle Header Module Switcher */}
            <div ref={moduleMenuRef} className="relative min-w-0">
              <HintTooltip
                side="bottom"
                content="Aktive Übungswelt wechseln (Tierwelt L1 oder Kernbank 2026 L2) oder alle Module im Hub ansehen."
              >
                <button
                  type="button"
                  data-testid="header-module-switcher"
                  aria-haspopup="menu"
                  aria-expanded={moduleMenuOpen}
                  onClick={() => setModuleMenuOpen((o) => !o)}
                  className="inline-flex min-h-[36px] max-w-[160px] items-center gap-1 rounded-lg border bg-card/80 px-2 py-1 text-left font-display text-xs font-bold tracking-tight text-foreground transition-colors hover:border-brand-lime hover:bg-secondary/40 sm:max-w-[230px] sm:px-2.5 lg:max-w-[260px]"
                >
                  <span className="truncate">{activeModuleShort}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${
                      moduleMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </HintTooltip>

              {moduleMenuOpen && (
                <div
                  role="menu"
                  data-testid="header-module-menu"
                  aria-label="Übungswelt wechseln"
                  className="absolute left-0 top-full z-50 mt-1.5 w-72 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg"
                >
                  <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Übungswelt wechseln
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    data-testid="switch-module-l1"
                    onClick={() =>
                      handleModuleSwitch(
                        "prompt-werkstatt-tierwelt",
                        "Übungswelt 1 · Tierwelt",
                        `#/?goal=${encodeURIComponent(ws.goalId)}&tool=${encodeURIComponent(ws.toolMode)}`
                      )
                    }
                    className={`flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      !isL2Active ? "bg-secondary/70 font-semibold" : "hover:bg-muted"
                    }`}
                  >
                    <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-brand-ink" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          Übungswelt 1 · Tierwelt
                        </span>
                        {!isL2Active && <Check className="h-3.5 w-3.5 shrink-0 text-brand-ink" />}
                      </div>
                      <p className="text-[11px] font-normal text-muted-foreground">
                        Einstieg (L1) · 80 öffentliche Wissensartikel
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    data-testid="switch-module-l2"
                    onClick={() =>
                      handleModuleSwitch(
                        "context-engineering-projekt",
                        "Übungswelt 2 · Kernbank 2026",
                        `#/m/context-engineering-projekt?goal=${encodeURIComponent(ws.goalId)}&tool=${encodeURIComponent(ws.toolMode)}`
                      )
                    }
                    className={`mt-0.5 flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      isL2Active ? "bg-secondary/70 font-semibold" : "hover:bg-muted"
                    }`}
                  >
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-ink" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          Übungswelt 2 · Kernbank 2026
                        </span>
                        {isL2Active && <Check className="h-3.5 w-3.5 shrink-0 text-brand-ink" />}
                      </div>
                      <p className="text-[11px] font-normal text-muted-foreground">
                        Finance-Praxis (L2) · 72 SLA-, Budget- &amp; Runbook-Doks
                      </p>
                    </div>
                  </button>

                  <div className="my-1 border-t" />
                  <a
                    role="menuitem"
                    href="#/hub"
                    onClick={() => setModuleMenuOpen(false)}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <LayoutGrid className="h-3.5 w-3.5 text-brand-ink" />
                    <span>Alle Module öffnen (#/hub)</span>
                  </a>
                </div>
              )}
            </div>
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
                const toolHint =
                  mode.id === "web"
                    ? "Browser-Chats ohne Installation (ChatGPT, Claude, Gemini, M365 Copilot). Ein Klick passt alle Prompts & Kopierpakete sofort an."
                    : mode.id === "desktop"
                      ? "Desktop-Apps & Projektordner (Claude Desktop/Cowork, ChatGPT/Claude Projects, Gemini Gems). Passt Anleitungen sofort auf Ordner & Uploads an."
                      : mode.id === "ide"
                        ? "KI-Code-Editoren (Google Antigravity, Cursor, Windsurf, VS Code Copilot). Passt Anleitungen auf @-Dateireferenzen & lokale Regeln an."
                        : "Terminal- & CLI-Agenten (Claude Code, Codex CLI, Gemini CLI, OpenCode). Passt alle Schritte auf Befehle & lokale MCP-Tools an.";
                return (
                  <HintTooltip key={mode.id} content={toolHint} side="bottom">
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        ws.setToolMode(mode.id);
                        ws.setSetupConfirmed(true);
                      }}
                      className={`min-h-[36px] rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors sm:px-2.5 sm:text-xs ${
                        isActive
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="md:hidden">{shortTiny}</span>
                      <span className="hidden md:inline">{desktopShort}</span>
                    </button>
                  </HintTooltip>
                );
              })}
            </div>

            {/* Slides Deck & Quick-Nav (Ctrl+K) */}
            <a
              href={moduleId === DEFAULT_MODULE_ID ? "#/slides" : `#/m/${moduleId}/slides`}
              data-testid="header-slides-link"
              className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:h-9 sm:w-auto sm:gap-1.5 sm:px-2.5"
              title="Web-Präsentation (39 Folien) öffnen"
              aria-label="Folien — Web-Präsentation öffnen"
            >
              <Presentation className="h-3.5 w-3.5 text-brand-ink" />
              <span className="hidden xl:inline">Folien</span>
            </a>

            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="quick-nav-trigger"
              onClick={() => setQuickNavOpen(true)}
              className="hidden h-9 gap-1.5 px-2.5 text-xs sm:inline-flex"
              title="Schnellnavigation öffnen (Strg+K)"
            >
              <Command className="h-3.5 w-3.5 text-brand-ink" />
              <span className="hidden md:inline">Schnellstart</span>
              <kbd className="rounded border bg-muted px-1 font-mono text-[10px] text-muted-foreground">
                ⌘K
              </kbd>
            </Button>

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
              otherGoalsSummary={ws.otherGoalsSummary}
              onSelectGoal={(g) => ws.selectGoal(g, false)}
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
              <HintTooltip
                side="right"
                content={
                  ws.goalId === "prompting"
                    ? "Der Grundlagen-Pfad: In Schritt 01–03 erlebst du den Unterschied zwischen ungefiltertem Chat, Prompt-Methoden und quellenbasierten KI-Regeln."
                    : `Dein eigener Deep-Dive-Pfad „${GOAL_LABELS[ws.goalId]}“: Schritt 01 (Start), Schritt 02 (Fundament & Bauplan) und Schritt 03 (Großer WOW-Wurf).`
                }
              >
                <div
                  tabIndex={0}
                  className="cursor-help px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground underline decoration-dotted underline-offset-4"
                >
                  {trackLabels.section02Header}
                </div>
              </HintTooltip>
              {ws.ahaSteps.map((s) => {
                const Icon = STEP_ICONS[s.id];
                const isActive = s.id === ws.step;
                const dyn = getDynamicStepText(s.id, s.label, s.short);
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
                    <span className="min-w-0 flex-1 truncate">{dyn.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <HintTooltip
                side="right"
                content={
                  ws.goalId === "rag"
                    ? "Dein Abschluss im RAG-Pfad: 4.1 RAG-Check, 4.2 Sicherheit & Prompt-Injection, 4.3 Hausregel & Spickzettel, 4.4 Kern-Labor (Suche, Claim-Check & Vault-Lint)."
                    : `Dein Abschluss für ${ws.activeGoalTrack.shortLabel}: 4.1 Praxis-Check, 4.2 Sicherheit & Anonymisierung, 4.3 Hausregel & Spickzettel, 4.4 Faktenprüfer.`
                }
              >
                <div
                  tabIndex={0}
                  className="cursor-help px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground underline decoration-dotted underline-offset-4"
                >
                  {trackLabels.section04Header}
                </div>
              </HintTooltip>
              {ws.praxisSteps.map((s) => {
                const Icon = STEP_ICONS[s.id];
                const isActive = s.id === ws.step;
                const dyn = getDynamicStepText(s.id, s.label, s.short);
                return (
                  <div key={s.id} className="space-y-1">
                    <button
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
                      <span className="min-w-0 flex-1 truncate">{dyn.label}</span>
                    </button>

                    {/* FB-022: Visible indented 4.1 - 4.4 (+ 4.5) sub-chapters */}
                    <div
                      data-testid="sidebar-step4-chapters"
                      className="ml-4 space-y-0.5 border-l border-border/80 pl-2.5"
                    >
                      {visibleStep04Chapters.map((chap) => {
                        const chapActive = ws.step === "paths" && step04Section === chap.id;
                        return (
                          <button
                            key={chap.id}
                            type="button"
                            data-testid={`sidebar-chapter-${chap.id}`}
                            aria-current={chapActive ? "location" : undefined}
                            onClick={() => goToStep04Section(chap.id)}
                            className={`flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                              chapActive
                                ? "bg-secondary/80 font-semibold text-foreground"
                                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                            }`}
                          >
                            <span
                              className={`font-mono text-[10px] ${
                                chapActive ? "font-bold text-brand-ink" : "text-muted-foreground"
                              }`}
                            >
                              {chap.num}
                            </span>
                            <span className="min-w-0 flex-1 truncate">{chap.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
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
            <div className="border-t pt-2 text-[10px] leading-snug text-muted-foreground">
              Eigenes Tempo · lokal gespeichert · daheim weitermachen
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
                      stageFolders={ws.stageFolders}
                      unitPlural={ws.unitPlural}
                      unitSlug={ws.unitSlug}
                      dataBadgeLabel={ws.dataBadgeLabel}
                      dataKpiLabel={ws.dataKpiLabel}
                      noUploadMode={ws.noUploadMode}
                      onToggleNoUploadMode={ws.setNoUploadMode}
                      onSelectGoal={(id) => ws.selectGoal(id, false)}
                      onSelectToolMode={(m) => ws.setToolMode(m)}
                      onContinueToMethods={() => {
                        ws.setSetupConfirmed(true);
                        ws.goToStep("methods");
                      }}
                      onJumpToGoalLab={() => {
                        ws.setSetupConfirmed(true);
                        ws.goToStep("paths");
                      }}
                      onOpenHelp={() => ws.setHelpOpen(true)}
                      ensureCorpusIndex={ensureCorpusIndex}
                    />
                  )}

                  {ws.step === "methods" &&
                    (ws.goalId === "prompting" ? (
                      <Step02Methods
                        data={data}
                        moduleId={moduleId}
                        toolMode={ws.toolMode}
                        noUploadMode={ws.noUploadMode}
                        methodsExpressPack={ws.methodsExpressPack}
                        stageFolders={ws.stageFolders}
                        onMarkMethodsExplored={() => ws.setMethodsExplored(true)}
                      />
                    ) : (
                      <TrackChapterStep
                        chapter={2}
                        data={data}
                        moduleId={moduleId}
                        goalId={ws.goalId}
                        activeGoalTrack={ws.activeGoalTrack}
                        toolMode={ws.toolMode}
                        currentToolModeSpec={ws.currentToolModeSpec}
                        stagesExpressPack={ws.stagesExpressPack}
                        stagePacks={ws.stagePacks}
                        stageFolders={ws.stageFolders}
                        unitPlural={ws.unitPlural}
                        unitSlug={ws.unitSlug}
                        unitUpper={ws.unitUpper}
                        expressPackCount={ws.expressPackCount}
                        selectedPresetId={activeScenarioState.presetId}
                        customTopic={activeScenarioState.customTopic}
                        onSelectPreset={(preset) =>
                          setScenarioByGoal((prev) => ({
                            ...prev,
                            [ws.goalId]: {
                              presetId: preset ? preset.id : null,
                              customTopic: preset ? "" : prev[ws.goalId].customTopic,
                            },
                          }))
                        }
                        onCustomTopicChange={(val) =>
                          setScenarioByGoal((prev) => ({
                            ...prev,
                            [ws.goalId]: {
                              presetId: val.trim() ? null : prev[ws.goalId].presetId,
                              customTopic: val,
                            },
                          }))
                        }
                        onResetScenario={() =>
                          setScenarioByGoal((prev) => ({
                            ...prev,
                            [ws.goalId]: { presetId: null, customTopic: "" },
                          }))
                        }
                        selectedAppFeatures={selectedAppFeatures}
                        onToggleAppFeature={(id) =>
                          setSelectedAppFeatures((prev) =>
                            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                          )
                        }
                        appVibeId={appVibeId}
                        onSelectAppVibe={setAppVibeId}
                        storyArcId={storyArcId}
                        onSelectStoryArc={setStoryArcId}
                        corpusIndex={corpusIndex}
                        ensureCorpusIndex={ensureCorpusIndex}
                        onMarkChapterDone={() => ws.setMethodsExplored(true)}
                        onJumpToStep04Section={goToStep04Section}
                      />
                    ))}

                  {ws.step === "stages" &&
                    (ws.goalId === "prompting" ? (
                      <Step03Stages
                        data={data}
                        moduleId={moduleId}
                        toolMode={ws.toolMode}
                        noUploadMode={ws.noUploadMode}
                        currentToolModeSpec={ws.currentToolModeSpec}
                        activeStageIdx={ws.activeStageIdx}
                        setActiveStageIdx={ws.setActiveStageIdx}
                        currentStage={ws.currentStage}
                        currentModeNote={ws.currentModeNote}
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
                        showGraphEarly={ws.showGraphEarly}
                        setShowGraphEarly={ws.setShowGraphEarly}
                        graphSelectedSlug={ws.graphSelectedSlug}
                        corpusIndex={corpusIndex}
                        ensureCorpusIndex={ensureCorpusIndex}
                      />
                    ) : (
                      <TrackChapterStep
                        chapter={3}
                        data={data}
                        moduleId={moduleId}
                        goalId={ws.goalId}
                        activeGoalTrack={ws.activeGoalTrack}
                        toolMode={ws.toolMode}
                        currentToolModeSpec={ws.currentToolModeSpec}
                        stagesExpressPack={ws.stagesExpressPack}
                        stagePacks={ws.stagePacks}
                        stageFolders={ws.stageFolders}
                        unitPlural={ws.unitPlural}
                        unitSlug={ws.unitSlug}
                        unitUpper={ws.unitUpper}
                        expressPackCount={ws.expressPackCount}
                        selectedPresetId={activeScenarioState.presetId}
                        customTopic={activeScenarioState.customTopic}
                        onSelectPreset={(preset) =>
                          setScenarioByGoal((prev) => ({
                            ...prev,
                            [ws.goalId]: {
                              presetId: preset ? preset.id : null,
                              customTopic: preset ? "" : prev[ws.goalId].customTopic,
                            },
                          }))
                        }
                        onCustomTopicChange={(val) =>
                          setScenarioByGoal((prev) => ({
                            ...prev,
                            [ws.goalId]: {
                              presetId: val.trim() ? null : prev[ws.goalId].presetId,
                              customTopic: val,
                            },
                          }))
                        }
                        onResetScenario={() =>
                          setScenarioByGoal((prev) => ({
                            ...prev,
                            [ws.goalId]: { presetId: null, customTopic: "" },
                          }))
                        }
                        selectedAppFeatures={selectedAppFeatures}
                        onToggleAppFeature={(id) =>
                          setSelectedAppFeatures((prev) =>
                            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                          )
                        }
                        appVibeId={appVibeId}
                        onSelectAppVibe={setAppVibeId}
                        storyArcId={storyArcId}
                        onSelectStoryArc={setStoryArcId}
                        corpusIndex={corpusIndex}
                        ensureCorpusIndex={ensureCorpusIndex}
                        onMarkChapterDone={() => ws.setDebugSolved(true)}
                        onJumpToStep04Section={goToStep04Section}
                      />
                    ))}

                  {ws.step === "paths" && (
                    <Step04GoalLab
                      data={data}
                      moduleId={moduleId}
                      goalTracks={ws.goalTracks}
                      activeGoalTrack={ws.activeGoalTrack}
                      goalId={ws.goalId}
                      onStartTrackFromBeginning={(nextGoalId) => {
                        ws.selectGoal(nextGoalId, false);
                        setStep04Section("lab");
                        ws.goToStep("methods", nextGoalId);
                        toast.success(
                          `Neuer Pfad gestartet: ${GOAL_LABELS[nextGoalId]} (ab Kapitel 02)`
                        );
                      }}
                      toolMode={ws.toolMode}
                      currentToolModeSpec={ws.currentToolModeSpec}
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
                      setRubricChecked={ws.setRubricChecked}
                      onRulebookChange={ws.handleRulebookChange}
                      rulebookSnapshot={ws.rulebookSnapshot}
                      outcomeGates={ws.outcomeGates}
                      onGoToStep={ws.goToStep}
                      corpusIndex={corpusIndex}
                      ensureCorpusIndex={ensureCorpusIndex}
                      resetEpoch={ws.resetEpoch}
                      activeSection={step04Section}
                      onSelectSection={goToStep04Section}
                      selectedPresetId={activeScenarioState.presetId}
                      customTopic={activeScenarioState.customTopic}
                      onSelectPreset={(preset) =>
                        setScenarioByGoal((prev) => ({
                          ...prev,
                          [ws.goalId]: {
                            presetId: preset ? preset.id : null,
                            customTopic: preset ? "" : prev[ws.goalId].customTopic,
                          },
                        }))
                      }
                      onCustomTopicChange={(val) =>
                        setScenarioByGoal((prev) => ({
                          ...prev,
                          [ws.goalId]: {
                            presetId: val.trim() ? null : prev[ws.goalId].presetId,
                            customTopic: val,
                          },
                        }))
                      }
                      onResetScenario={() =>
                        setScenarioByGoal((prev) => ({
                          ...prev,
                          [ws.goalId]: { presetId: null, customTopic: "" },
                        }))
                      }
                      appFeatureSummary={appFeatureSummary}
                    />
                  )}
                </Suspense>
              </motion.div>
            </AnimatePresence>

            {/* Step Footer Navigation (seamless 4.1 -> 4.2 -> 4.3 -> 4.4 chapter flow on Step 04) */}
            <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t pt-6">
              {(() => {
                if (ws.step === "paths") {
                  const chapIdx = visibleStep04Chapters.findIndex((c) => c.id === step04Section);
                  const prevChap = chapIdx > 0 ? visibleStep04Chapters[chapIdx - 1] : null;
                  const nextChap =
                    chapIdx >= 0 && chapIdx < visibleStep04Chapters.length - 1
                      ? visibleStep04Chapters[chapIdx + 1]
                      : null;
                  return (
                    <>
                      {prevChap ? (
                        <Button
                          type="button"
                          variant="outline"
                          data-testid="footer-prev-chapter"
                          onClick={() => goToStep04Section(prevChap.id)}
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>
                            Zurück zu {prevChap.num}: {prevChap.shortLabel}
                          </span>
                        </Button>
                      ) : ws.prevStep ? (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => ws.goToStep(ws.prevStep!.id)}
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>
                            Zurück:{" "}
                            {
                              getDynamicStepText(
                                ws.prevStep.id,
                                ws.prevStep.label,
                                ws.prevStep.short
                              ).short
                            }
                          </span>
                        </Button>
                      ) : (
                        <div />
                      )}
                      {nextChap ? (
                        <Button
                          type="button"
                          data-testid="footer-next-chapter"
                          onClick={() => goToStep04Section(nextChap.id)}
                        >
                          <span>
                            Weiter zu {nextChap.num}: {nextChap.shortLabel}
                          </span>
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => ws.goToStep("start")}
                        >
                          Zurück zum Einstieg
                        </Button>
                      )}
                    </>
                  );
                }

                return (
                  <>
                    {ws.prevStep ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => ws.goToStep(ws.prevStep!.id)}
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>
                          Zurück:{" "}
                          {
                            getDynamicStepText(ws.prevStep.id, ws.prevStep.label, ws.prevStep.short)
                              .short
                          }
                        </span>
                      </Button>
                    ) : (
                      <div />
                    )}
                    {ws.nextStep ? (
                      <Button
                        type="button"
                        data-testid="footer-next-step"
                        onClick={() => {
                          if (ws.step === "start") ws.setSetupConfirmed(true);
                          ws.goToStep(ws.nextStep!.id);
                        }}
                      >
                        <span>
                          Weiter:{" "}
                          {
                            getDynamicStepText(ws.nextStep.id, ws.nextStep.label, ws.nextStep.short)
                              .short
                          }
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => ws.goToStep("start")}
                      >
                        Zurück zum Einstieg
                      </Button>
                    )}
                  </>
                );
              })()}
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
          const dyn = getDynamicStepText(s.id, s.label, s.short);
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
                {s.num} · {dyn.short}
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

      {/* Quick-Nav Command Dialog (Strg+K) */}
      <Dialog open={quickNavOpen} onOpenChange={setQuickNavOpen}>
        <DialogContent data-testid="quick-nav-dialog" className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Command className="h-4 w-4 text-brand-ink" />
              <span>Schnellnavigation</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Direkt zu einem Schritt, Kapitel (4.1–4.5), Ziel oder zur Web-Präsentation springen.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <Input
              value={quickNavQuery}
              onChange={(e) => setQuickNavQuery(e.target.value)}
              placeholder="Tippe z. B. Folien, 4.4, RAG, Obsidian, Spickzettel…"
              aria-label="Schnellnavigation filtern"
              autoFocus
            />

            <div className="flex items-center justify-between rounded-lg border bg-muted/25 px-3 py-2">
              <label htmlFor="quicknav-noupload" className="cursor-pointer font-medium">
                Ohne Datei-Upload arbeiten (Kompakt-Pakete)
              </label>
              <Switch
                id="quicknav-noupload"
                checked={ws.noUploadMode}
                onCheckedChange={ws.setNoUploadMode}
              />
            </div>

            <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
              {[
                { label: "Schritt 01 · Vorbereitung", action: () => ws.goToStep("start") },
                { label: "Schritt 02 · Methoden (Zero-Shot vs. CO-STAR)", action: () => ws.goToStep("methods") },
                { label: "Schritt 03 · Leitplanken & Fangfragen", action: () => ws.goToStep("stages") },
                ...visibleStep04Chapters.map((c) => ({
                  label: `Kapitel ${c.label} (${c.optional ? "Optional" : "Pflicht"})`,
                  action: () => goToStep04Section(c.id),
                })),
                {
                  label: "Web-Präsentation (virtual7 Master-Deck · #/slides)",
                  action: () => {
                    window.location.hash = moduleId === DEFAULT_MODULE_ID ? "#/slides" : `#/m/${moduleId}/slides`;
                  },
                },
                {
                  label: "Obsidian-Workbench (#/vault)",
                  action: () => {
                    window.location.hash = moduleId === DEFAULT_MODULE_ID ? "#/vault" : `#/m/${moduleId}/vault`;
                  },
                },
                {
                  label: "Alle Module (#/hub)",
                  action: () => {
                    window.location.hash = "#/hub";
                  },
                },
                {
                  label: "Trainer-Bühne (#/beamer)",
                  action: () => {
                    window.location.hash = moduleId === DEFAULT_MODULE_ID ? "#/beamer" : `#/m/${moduleId}/beamer`;
                  },
                },
              ]
                .filter((item) =>
                  quickNavQuery.trim()
                    ? item.label.toLowerCase().includes(quickNavQuery.trim().toLowerCase())
                    : true
                )
                .map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      item.action();
                      setQuickNavOpen(false);
                      setQuickNavQuery("");
                    }}
                    className="flex w-full items-center justify-between rounded-lg border bg-card px-3 py-2 text-left font-medium hover:border-brand-lime hover:bg-secondary/35"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-brand-ink" />
                  </button>
                ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
