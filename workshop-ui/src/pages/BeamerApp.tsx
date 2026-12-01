import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  FolderOpen,
  Globe,
  Hand,
  HelpCircle,
  Layers,
  LayoutGrid,
  Maximize2,
  MessageSquareText,
  Minimize2,
  Minus,
  Monitor,
  Moon,
  Network,
  Pause,
  Play,
  Plus,
  QrCode,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sparkles,
  Sun,
  Swords,
  Terminal,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  BeamerDemoSimulator,
  type DemoQuestionKey,
} from "@/components/BeamerDemoSimulator";
import { CopyButton } from "@/components/CopyButton";
import {
  McpPacketAnimatic,
  type McpPacketAnimaticProps,
} from "@/components/guidance/McpPacketAnimatic";
import type { ObsidianKnowledgeGraphProps } from "@/components/ObsidianKnowledgeGraph";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { StageBackdrop } from "@/components/StageBackdrop";
import { Virtual7Logo } from "@/components/Virtual7Logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  clearPersistedBeamerState,
  createBeamerChannel,
  readPersistedBeamerState,
  writePersistedBeamerState,
  type BeamerChannelHandle,
  type BeamerSyncCommand,
  type BeamerSyncState,
} from "@/lib/beamerSync";
import {
  DEFAULT_MODULE_ID,
  fetchCatalog,
  fetchModuleData,
  fetchModuleSearchIndex,
} from "@/lib/moduleLoader";
import { normalizeLiveFacilitatorConfig } from "@/lib/normalizeFacilitator";
import { computePhaseGroupMinutes, scalePhasesExact } from "@/lib/scalePhases";
import {
  isSoundMuted,
  playOneMinuteChime,
  playStageGong,
  playTestGong,
  setSoundMuted,
  toggleSoundMuted,
  unlockAudioContext,
} from "@/lib/soundFx";
import type {
  BeamerStageMode,
  CorpusSearchIndex,
  EventOverlaySpec,
  ModuleCatalogEntry,
  PhaseItem,
  ToolMode,
  VaultArticle,
  WorkshopDataset,
} from "@/types/workshop";

const LazyObsidianKnowledgeGraph = lazy(() =>
  import("@/components/ObsidianKnowledgeGraph").then((m) => ({
    default: m.ObsidianKnowledgeGraph as ComponentType<
      ObsidianKnowledgeGraphProps & { darkMode?: boolean }
    >,
  }))
);

const LazyWarmupSlide = lazy(() =>
  import("@/components/beamer/BeamerWarmupSlide").then((m) => ({
    default: m.BeamerWarmupSlide,
  }))
);

const LazyLiveFactCheckTab = lazy(() =>
  import("@/components/beamer/BeamerLiveFactCheckTab").then((m) => ({
    default: m.BeamerLiveFactCheckTab,
  }))
);

const LazyPromptBattleView = lazy(() =>
  import("@/components/beamer/BeamerPromptBattleView").then((m) => ({
    default: m.BeamerPromptBattleView,
  }))
);

const McpPacketAnimaticExtended = McpPacketAnimatic as ComponentType<
  McpPacketAnimaticProps & {
    articles?: VaultArticle[];
    searchIndex?: CorpusSearchIndex | null;
  }
>;

type DemoSubTab = "stages" | "methods" | "layers" | "graph" | "mcp" | "live";

const DEMO_QUESTION_CYCLE: DemoQuestionKey[] = ["q3", "q4", "q2", "q1"];
const DEMO_TAB_ORDER: DemoSubTab[] = ["stages", "methods", "layers", "graph", "mcp", "live"];

const DEFAULT_RAG_SLUGS = [
  { slug: "anemonenfische", note: "Start · [[anemonenfische]]: Geringer Sialinsäure-Anteil schützt vor Nesselzellen" },
  { slug: "seeanemonen", note: "Sprung 1/5 · [[seeanemonen]]: 7 von 10 Symbioseanemonen in Stichodactylidae" },
  { slug: "symbiose", note: "Sprung 2/5 · [[symbiose]]: Ektosymbiose (Clownfisch) vs. Endosymbiose (Koralle)" },
  { slug: "steinkorallen", note: "Sprung 3/5 · [[steinkorallen]]: Riffbildung bei 20–29 °C mit Zooxanthellen" },
  { slug: "korallenbleiche", note: "Sprung 4/5 · [[korallenbleiche]]: Ab ~29 °C Abstoßung, Tod binnen ~8 Wochen" },
  { slug: "korallenriff", note: "Sprung 5/5 · [[korallenriff]]: Synthese komplett · 70–90 % Wellenschutz" },
];

const STAGE_MODE_LABELS: Record<BeamerStageMode, string> = {
  warmup: "Warm-Up",
  stage: "Bühne (Stage)",
  demo: "Keynote-Demo",
  qr: "QR-Beitritt",
  outro: "Abschluss (Outro)",
};

const DEMO_TAB_LABELS: Record<DemoSubTab, string> = {
  stages: "Stufe 1 → 2 → 3",
  methods: "4 Prompt-Methoden",
  layers: "5 Ebenen",
  graph: "Wissens-Graph",
  mcp: "MCP-Fluss",
  live: "Live-Check",
};

const TOOL_MODE_CARDS: { id: ToolMode; label: string; icon: typeof Globe }[] = [
  { id: "web", label: "Web-Chat", icon: Globe },
  { id: "desktop", label: "Desktop & Ordner", icon: FolderOpen },
  { id: "ide", label: "IDE & Editor", icon: Code2 },
  { id: "agent", label: "Code-Agent", icon: Terminal },
];

const DEFAULT_NEUTRAL_OUTRO_BANNER = "72h-Anker & eigene Team-Regel für den nächsten Werktag";

function openPresenterWindow(href: string) {
  if (typeof window === "undefined") return;
  const win = window.open(href, "v7-beamer-presenter");
  if (win) {
    win.opener = null;
    win.focus();
  }
}

const OUTRO_PROMPTS = [
  {
    num: "01",
    title: "What? · Aha-Kern",
    prompt:
      "Was hat dich heute am meisten überrascht: CO-STAR/RISEN, die Fangfrage [Nicht in Quelle] oder der Kontext-Check?",
  },
  {
    num: "02",
    title: "So What? · Ziel-Labor",
    prompt:
      "Welche Regel oder Struktur aus deinem Labor hat Halluzinationen zuverlässig gestoppt?",
  },
  {
    num: "03",
    title: "Now What? · Montagmorgen",
    prompt:
      "2×2-Matrix & 72h-Anker: Welchen EINEN wiederkehrenden Task testest du innerhalb von 72 Stunden ab Montag? (Heute war Stunde 1 von 10.)",
  },
];

const OUTRO_TAKEAWAYS = [
  {
    title: "Kontext schlägt Magie",
    detail:
      "Dasselbe Modell liefert völlig andere Qualität, sobald Zielgruppe, Format und Quellen klar vorgegeben sind.",
  },
  {
    title: "Guardrails stoppen Halluzinationen",
    detail:
      "Verbindliche Regeln + Quellenpflicht zwingen die KI zu belegbaren Aussagen – oder einem ehrlichen „[Nicht in Quelle]“.",
  },
  {
    title: "Stunde 1 von 10",
    detail:
      "Verlässliche KI-Routine entsteht in ~10 Praxisstunden — heute war Stunde 1 von 10.",
  },
];

interface LanInterfaceEntry {
  address: string;
  name: string;
  kind: "lan" | "vpn" | "virtual" | "other";
}

interface LanInfoResponse {
  host?: string;
  port?: number;
  isLanBound?: boolean;
  lanUrls?: string[];
  interfaces?: LanInterfaceEntry[];
}

function renderInlineCode(text: string) {
  const parts = String(text || "").split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
      <code key={idx} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

/**
 * Renders markdown pipe tables (e.g. RISEN+CoT comparison table) as clean styled HTML tables
 * instead of raw `| ... |` pipe text on the projector.
 */
function renderStructuredExcerpt(excerpt: string) {
  const lines = String(excerpt || "").split(/\r?\n/);
  const blocks: Array<{ kind: "text"; lines: string[] } | { kind: "table"; headers: string[]; rows: string[][] }> = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (line.startsWith("|") && line.endsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i++;
      }
      if (tableLines.length >= 2) {
        const parseCells = (row: string) =>
          row
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => c.trim());
        const headers = parseCells(tableLines[0]);
        const isSep = /^[\s|:-]+$/.test(tableLines[1]);
        const bodyRows = tableLines.slice(isSep ? 2 : 1).map(parseCells);
        blocks.push({ kind: "table", headers, rows: bodyRows });
      } else {
        blocks.push({ kind: "text", lines: tableLines });
      }
    } else {
      const textLines: string[] = [];
      while (i < lines.length && !(lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|"))) {
        textLines.push(lines[i]);
        i++;
      }
      blocks.push({ kind: "text", lines: textLines });
    }
  }

  return (
    <div className="space-y-3">
      {blocks.map((blk, bIdx) => {
        if (blk.kind === "table") {
          return (
            <div key={bIdx} className="overflow-x-auto rounded-xl border bg-card">
              <table className="w-full border-collapse text-left text-[clamp(1rem,1.25vw,1.25rem)]">
                <thead>
                  <tr className="border-b bg-muted/70">
                    {blk.headers.map((h, hIdx) => (
                      <th key={hIdx} className="px-4 py-2.5 font-display font-bold text-foreground">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {blk.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b last:border-b-0">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-2.5 align-top leading-snug ${
                            cIdx === 0 ? "font-bold text-brand-ink" : "text-foreground"
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        const content = blk.lines.join("\n").trim();
        if (!content) return null;
        return (
          <div
            key={bIdx}
            className="whitespace-pre-wrap break-words font-sans text-[clamp(1.1rem,1.35vw,1.38rem)] font-medium leading-snug text-foreground"
          >
            {content}
          </div>
        );
      })}
    </div>
  );
}

function formatMMSS(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatWallClock(): string {
  return (
    new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr"
  );
}

function formatPhasePillLabel(phase: PhaseItem, isScaled: boolean): string {
  let label = (phase.timeRange || "").replace(/\s*·\s*\d+\s*Min\.?/gi, "").trim();
  if (isScaled && /\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2}/.test(label)) {
    label = "";
  }
  return label
    ? `Phase ${phase.number} · ${label} (${phase.durationMin} Min.)`
    : `Phase ${phase.number} (${phase.durationMin} Min.)`;
}

function formatScaledHeadline(headline: string, durationMin: number, isScaled: boolean): string {
  if (!isScaled) return headline;
  return headline.replace(/^\d+\s*Min\./i, `${durationMin} Min.`);
}

function cleanLayerLabel(label: string): string {
  return label.replace(/Harness\s*\(Skills\s*\+\s*Guardrails\)/i, "Regeln & Skills");
}

export function BeamerApp({ moduleId = DEFAULT_MODULE_ID }: { moduleId?: string }) {
  const [data, setData] = useState<WorkshopDataset | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setData(null);
    setLoadError(null);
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
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
        <p className="text-lg font-bold text-destructive">{loadError}</p>
        <a
          href="#/hub"
          className="inline-flex h-9 items-center rounded-lg border bg-card px-4 text-sm font-medium hover:bg-muted"
        >
          Zur Modul-Übersicht (Hub)
        </a>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6 text-sm text-muted-foreground">
        Trainer-Bühne wird geladen…
      </div>
    );
  }

  return <BeamerAppInner key={moduleId} data={data} moduleId={moduleId} />;
}

function BeamerAppInner({
  data,
  moduleId,
}: {
  data: WorkshopDataset;
  moduleId: string;
}) {
  const prefersReduced = useReducedMotion();
  const persistedInit = useMemo(() => readPersistedBeamerState(moduleId), [moduleId]);
  const isFinance = moduleId === "context-engineering-projekt";

  const [darkBeamer, setDarkBeamer] = useState<boolean>(() => Boolean(persistedInit?.darkBeamer));
  const [stageMode, setStageMode] = useState<BeamerStageMode>(
    () => persistedInit?.stageMode || "stage"
  );
  const [blankScreen, setBlankScreen] = useState<boolean>(
    () => Boolean(persistedInit?.blankScreen)
  );
  const [helpBannerVisible, setHelpBannerVisible] = useState<boolean>(
    () => Boolean(persistedInit?.helpBannerVisible)
  );

  const [overlayOpen, setOverlayOpen] = useState<boolean>(false);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  const [speakerNotesOpen, setSpeakerNotesOpen] = useState<boolean>(false);
  const [qrMode, setQrMode] = useState<"online" | "local">(() =>
    persistedInit?.qrMode === "local" ? "local" : "online"
  );
  const [qrView, setQrView] = useState<"qr" | "overview">(() =>
    persistedInit?.qrView === "overview" ? "overview" : "qr"
  );
  const [qrModeExplicit, setQrModeExplicit] = useState<boolean>(() =>
    Boolean(persistedInit?.qrModeExplicit)
  );
  const [lanInfo, setLanInfo] = useState<LanInfoResponse | null>(null);
  const [selectedLanUrl, setSelectedLanUrl] = useState<string>(
    () => persistedInit?.selectedLanUrl || ""
  );
  const [customLanUrl, setCustomLanUrl] = useState<string>(
    () => persistedInit?.customLanUrl || ""
  );
  const [outroView, setOutroView] = useState<"debrief" | "battle">(() =>
    persistedInit?.outroView === "battle" ? "battle" : "debrief"
  );
  const [warmupRoundIdx, setWarmupRoundIdx] = useState<number>(() =>
    typeof persistedInit?.warmupRoundIdx === "number" ? persistedInit.warmupRoundIdx : 0
  );
  const [warmupRevealed, setWarmupRevealed] = useState<Record<number, boolean>>(() =>
    persistedInit?.warmupRevealed && typeof persistedInit.warmupRevealed === "object"
      ? persistedInit.warmupRevealed
      : {}
  );
  const [catalogModules, setCatalogModules] = useState<ModuleCatalogEntry[]>([]);
  const [moduleSearchIndex, setModuleSearchIndex] = useState<CorpusSearchIndex | null>(null);

  const qrModeExplicitRef = useRef(qrModeExplicit);
  const selectedLanUrlRef = useRef(selectedLanUrl);
  qrModeExplicitRef.current = qrModeExplicit;
  selectedLanUrlRef.current = selectedLanUrl;

  const baseTotalDuration = useMemo(
    () => data.phases.reduce((sum, p) => sum + p.durationMin, 0) || 60,
    [data.phases]
  );

  const [durationPreset, setDurationPreset] = useState<number>(() => {
    const fromShared = persistedInit?.overlay?.durationPresetMin;
    if (typeof fromShared === "number" && Number.isFinite(fromShared) && fromShared >= 15) {
      return fromShared;
    }
    return baseTotalDuration;
  });

  const scaledPhases = useMemo(
    () => scalePhasesExact(data.phases, durationPreset || baseTotalDuration),
    [data.phases, durationPreset, baseTotalDuration]
  );

  const phaseGroupMins = useMemo(
    () => computePhaseGroupMinutes(scaledPhases),
    [scaledPhases]
  );

  useEffect(() => {
    fetchCatalog()
      .then((cat) => setCatalogModules(cat.modules || []))
      .catch(() => undefined);
  }, []);

  // Fetch /api/lan-info whenever not on GitHub Pages so Offline-LAN QR picks real LAN IP automatically
  useEffect(() => {
    if (typeof window === "undefined") return;
    const host = window.location.hostname;
    if (host.endsWith("github.io")) return;
    let active = true;
    fetch("/api/lan-info")
      .then((r) => {
        const ct = (r.headers.get("content-type") || "").toLowerCase();
        if (!r.ok || !ct.includes("application/json")) return null;
        return r.json();
      })
      .then((info: LanInfoResponse | null) => {
        if (!active || !info || typeof info.isLanBound !== "boolean") return;
        setLanInfo(info);
        if (info.isLanBound) {
          if (!qrModeExplicitRef.current) {
            setQrMode("local");
          }
          if (info.lanUrls?.length && !selectedLanUrlRef.current) {
            setSelectedLanUrl(info.lanUrls[0]);
          }
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const [overlay, setOverlay] = useState<EventOverlaySpec>(() => {
    const defaults: EventOverlaySpec = {
      unitLabel: data.eventOverlay?.unitLabel || data.meta.cluster,
      timeSlot: data.eventOverlay?.timeSlot || data.meta.timeSlot,
      outroBanner: data.eventOverlay?.outroBanner || DEFAULT_NEUTRAL_OUTRO_BANNER,
      roomHint: data.eventOverlay?.roomHint || "",
    };
    const saved = persistedInit?.overlay;
    if (saved) {
      return {
        unitLabel: saved.unitLabel || defaults.unitLabel,
        timeSlot: saved.timeSlot || defaults.timeSlot,
        outroBanner: saved.outroBanner || defaults.outroBanner,
        roomHint: saved.roomHint ?? defaults.roomHint,
        organizerNote: saved.organizerNote ?? defaults.organizerNote,
      };
    }
    return defaults;
  });

  const updateOverlay = useCallback((patch: Partial<EventOverlaySpec>) => {
    setOverlay((prev) => ({ ...prev, ...patch }));
  }, []);

  const initialPhaseIdx = useMemo(() => {
    const saved = persistedInit?.phaseIdx;
    if (typeof saved === "number" && saved >= 0 && saved < scaledPhases.length) {
      return saved;
    }
    return 0;
  }, [persistedInit?.phaseIdx, scaledPhases.length]);

  const [phaseIdx, setPhaseIdx] = useState<number>(initialPhaseIdx);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    if (
      typeof persistedInit?.secondsLeft === "number" &&
      persistedInit.secondsLeft >= 0 &&
      persistedInit.secondsLeft <= 7200
    ) {
      return persistedInit.secondsLeft;
    }
    return (scaledPhases[initialPhaseIdx]?.durationMin || 10) * 60;
  });
  const [overtimeSeconds, setOvertimeSeconds] = useState<number>(() =>
    typeof persistedInit?.overtimeSeconds === "number" && persistedInit.overtimeSeconds >= 0
      ? persistedInit.overtimeSeconds
      : 0
  );
  const [running, setRunning] = useState<boolean>(false);
  const [resetConfirmPending, setResetConfirmPending] = useState<boolean>(false);
  const [audioMuted, setAudioMuted] = useState<boolean>(() =>
    typeof persistedInit?.audioMuted === "boolean" ? persistedInit.audioMuted : true
  );
  const [solutionOpen, setSolutionOpen] = useState<boolean>(() =>
    Boolean(persistedInit?.solutionOpen)
  );
  const [nowClock, setNowClock] = useState<string>(() => formatWallClock());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Demo progressive Keynote reveal state (Runbook default: q3 Fangfrage)
  const [demoTab, setDemoTab] = useState<DemoSubTab>(
    () => persistedInit?.demoTab || "stages"
  );
  const [demoQuestionKey, setDemoQuestionKey] = useState<DemoQuestionKey>(
    () => persistedInit?.demoQuestionKey || "q3"
  );
  const [demoRevealStep, setDemoRevealStep] = useState<number>(() =>
    typeof persistedInit?.demoRevealStep === "number" ? persistedInit.demoRevealStep : 0
  );
  const [q4Mutated, setQ4Mutated] = useState<boolean>(() => persistedInit?.q4Mutated ?? true);
  const [spotlightMethodIdx, setSpotlightMethodIdx] = useState<number>(() =>
    typeof persistedInit?.spotlightMethodIdx === "number" ? persistedInit.spotlightMethodIdx : 0
  );
  const [methodSpotlightRevealed, setMethodSpotlightRevealed] = useState<boolean>(() =>
    Boolean(persistedInit?.methodSpotlightRevealed)
  );
  const [layerRevealCount, setLayerRevealCount] = useState<number>(() =>
    typeof persistedInit?.layerRevealCount === "number" ? persistedInit.layerRevealCount : 1
  );
  const [mcpMode, setMcpMode] = useState<"search" | "verify">(() =>
    persistedInit?.mcpMode === "verify" ? "verify" : "search"
  );
  const [mcpTriggerPulse, setMcpTriggerPulse] = useState<number>(() =>
    typeof persistedInit?.mcpTriggerPulse === "number" ? persistedInit.mcpTriggerPulse : 0
  );
  const [graphWalkIdx, setGraphWalkIdx] = useState<number | null>(() =>
    persistedInit?.graphWalkIdx !== undefined ? persistedInit.graphWalkIdx : null
  );

  const fired60Ref = useRef<boolean>(false);
  const fired0Ref = useRef<boolean>(false);
  const runningRef = useRef<boolean>(running);
  const secondsLeftRef = useRef<number>(secondsLeft);
  runningRef.current = running;
  secondsLeftRef.current = secondsLeft;

  const activePhase = scaledPhases[phaseIdx] || scaledPhases[0];
  const activeQuestion = useMemo(
    () =>
      data.testQuestions.find((q) => q.id === activePhase.activeQuestionId) ||
      data.testQuestions[0],
    [activePhase.activeQuestionId, data.testQuestions]
  );

  // Lazy-load searchIndex when MCP or Live-Check tab is opened
  useEffect(() => {
    if (stageMode !== "demo") return;
    if (demoTab !== "mcp" && demoTab !== "live") return;
    if (moduleSearchIndex !== null) return;
    let active = true;
    fetchModuleSearchIndex(moduleId)
      .then((idx) => {
        if (active) setModuleSearchIndex(idx);
      })
      .catch(() => {
        if (active) setModuleSearchIndex({});
      });
    return () => {
      active = false;
    };
  }, [demoTab, moduleId, moduleSearchIndex, stageMode]);

  const appHref = moduleId === DEFAULT_MODULE_ID ? "#/" : `#/m/${moduleId}`;
  const cleanPagesBase = `${data.meta.pagesUrl.split("#")[0].replace(/\/$/, "")}/`;
  const onlineJoinUrl =
    moduleId === DEFAULT_MODULE_ID ? cleanPagesBase : `${cleanPagesBase}#/m/${moduleId}`;

  const lanOptions = useMemo(() => {
    if (!lanInfo?.isLanBound) return [] as { url: string; label: string }[];
    const proto = typeof window !== "undefined" ? window.location.protocol : "http:";
    const port =
      lanInfo.port || (typeof window !== "undefined" && window.location.port ? Number(window.location.port) : 3777);
    if (lanInfo.interfaces?.length) {
      return lanInfo.interfaces.map((iface) => {
        const url = `${proto}//${iface.address}:${port}`;
        const tag =
          iface.kind === "vpn"
            ? " · VPN"
            : iface.kind === "virtual"
              ? " · Virtuell"
              : iface.kind === "lan"
                ? " · LAN"
                : "";
        return {
          url,
          label: `${iface.address} (${iface.name}${tag})`,
        };
      });
    }
    return (lanInfo.lanUrls || []).map((url) => ({ url, label: url }));
  }, [lanInfo]);

  const effectiveSelectedLanUrl = useMemo(() => {
    if (!lanInfo?.isLanBound) return "";
    if (selectedLanUrl && lanOptions.some((o) => o.url === selectedLanUrl)) {
      return selectedLanUrl;
    }
    return lanInfo.lanUrls?.[0] || lanOptions[0]?.url || "";
  }, [lanInfo, lanOptions, selectedLanUrl]);

  const defaultLocalJoinUrl = useMemo(() => {
    if (typeof window === "undefined") return onlineJoinUrl;
    const detectedLan = lanInfo?.isLanBound ? effectiveSelectedLanUrl || lanInfo?.lanUrls?.[0] : undefined;
    if (detectedLan) {
      return `${detectedLan.replace(/\/$/, "")}/${appHref}`;
    }
    return `${window.location.origin}${window.location.pathname.replace(/\/beamer\/?.*$/, "/")}${appHref}`;
  }, [appHref, effectiveSelectedLanUrl, lanInfo?.isLanBound, lanInfo?.lanUrls, onlineJoinUrl]);

  const activeLocalJoinUrl = customLanUrl.trim() || defaultLocalJoinUrl;
  const isLoopbackLanUrl =
    /^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\b/i.test(activeLocalJoinUrl);
  const joinUrl = qrMode === "local" ? activeLocalJoinUrl : onlineJoinUrl;
  const outroPrompts = data.animatics?.outroPrompts || OUTRO_PROMPTS;
  const outroTakeaways = data.animatics?.outroTakeaways || OUTRO_TAKEAWAYS;

  const ragWalkSteps = useMemo(
    () => (data.taxonomy?.ragWalkSteps?.length ? data.taxonomy.ragWalkSteps : DEFAULT_RAG_SLUGS),
    [data.taxonomy?.ragWalkSteps]
  );

  // Build canonical BeamerSyncState snapshot
  const buildSnapshot = useCallback(
    (): BeamerSyncState => ({
      moduleId,
      stageMode,
      phaseIdx,
      secondsLeft,
      overtimeSeconds,
      running,
      darkBeamer,
      blankScreen,
      helpBannerVisible,
      audioMuted,
      solutionOpen,
      outroView,
      qrMode,
      qrView,
      qrModeExplicit,
      selectedLanUrl: effectiveSelectedLanUrl || selectedLanUrl,
      customLanUrl,
      warmupRoundIdx,
      warmupRevealed,
      demoTab,
      demoQuestionKey,
      demoRevealStep,
      q4Mutated,
      spotlightMethodIdx,
      methodSpotlightRevealed,
      layerRevealCount,
      mcpMode,
      mcpTriggerPulse,
      graphWalkIdx,
      overlay: {
        unitLabel: overlay.unitLabel || "",
        timeSlot: overlay.timeSlot || "",
        outroBanner: overlay.outroBanner || "",
        organizerNote: overlay.organizerNote || "",
        roomHint: overlay.roomHint || "",
        durationPresetMin: durationPreset,
      },
      updatedAt: Date.now(),
    }),
    [
      audioMuted,
      blankScreen,
      customLanUrl,
      darkBeamer,
      demoQuestionKey,
      demoRevealStep,
      demoTab,
      durationPreset,
      effectiveSelectedLanUrl,
      graphWalkIdx,
      helpBannerVisible,
      layerRevealCount,
      mcpMode,
      mcpTriggerPulse,
      methodSpotlightRevealed,
      moduleId,
      outroView,
      overtimeSeconds,
      overlay,
      phaseIdx,
      q4Mutated,
      qrMode,
      qrView,
      qrModeExplicit,
      running,
      secondsLeft,
      selectedLanUrl,
      solutionOpen,
      spotlightMethodIdx,
      stageMode,
      warmupRevealed,
      warmupRoundIdx,
    ]
  );

  const channelRef = useRef<BeamerChannelHandle | null>(null);
  const buildSnapshotRef = useRef(buildSnapshot);
  buildSnapshotRef.current = buildSnapshot;
  const latestSnapshotRef = useRef<BeamerSyncState | null>(null);
  const lastPersistedAtRef = useRef<number>(0);
  const lastNonTimerKeyRef = useRef<string>("");

  // Sync fullscreen state
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Sync .dark onto document.documentElement
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", darkBeamer);
    return () => {
      root.classList.remove("dark");
    };
  }, [darkBeamer]);

  // Keep soundFx mute state synchronized with persisted/synced audioMuted (no unconditional reset on module switch!)
  useEffect(() => {
    setSoundMuted(audioMuted);
  }, [audioMuted]);

  // Wall-clock refresh
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowClock(formatWallClock());
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Clear Reset confirmation timeout automatically
  useEffect(() => {
    if (!resetConfirmPending) return;
    const t = window.setTimeout(() => setResetConfirmPending(false), 3500);
    return () => window.clearTimeout(t);
  }, [resetConfirmPending]);

  // Countdown + Overtime (+MM:SS) tick
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (secondsLeftRef.current > 0) {
        setSecondsLeft((prev) => Math.max(0, prev - 1));
      } else {
        setOvertimeSeconds((ot) => ot + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  // Edge-triggered Web Audio chimes at 01:00 and 00:00 (continues into Overtime!)
  useEffect(() => {
    if (!running) return;
    if (secondsLeft === 60 && !fired60Ref.current) {
      fired60Ref.current = true;
      if (!audioMuted) {
        playOneMinuteChime();
      }
    }
    if (secondsLeft === 0 && !fired0Ref.current) {
      fired0Ref.current = true;
      if (!audioMuted) {
        playStageGong();
      }
    }
  }, [running, secondsLeft, audioMuted]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = toggleSoundMuted();
    setAudioMuted(nextMuted);
  }, []);

  const toggleRunning = useCallback(() => {
    setResetConfirmPending(false);
    if (!runningRef.current) {
      if (!isSoundMuted()) {
        unlockAudioContext();
      }
      runningRef.current = true;
      setRunning(true);
    } else {
      runningRef.current = false;
      setRunning(false);
    }
  }, []);

  const addOneMinute = useCallback(() => {
    setOvertimeSeconds((ot) => {
      if (ot >= 60) return ot - 60;
      const remainder = 60 - ot;
      setSecondsLeft((prev) => {
        const next = prev + remainder;
        if (next > 60) fired60Ref.current = false;
        if (next > 0) fired0Ref.current = false;
        return next;
      });
      return 0;
    });
  }, []);

  const subOneMinute = useCallback(() => {
    setSecondsLeft((prev) => {
      const next = Math.max(0, prev - 60);
      if (next === 0) fired0Ref.current = true;
      return next;
    });
  }, []);

  const resetPhaseTimer = useCallback(() => {
    setRunning(false);
    setResetConfirmPending(false);
    fired60Ref.current = false;
    fired0Ref.current = false;
    setOvertimeSeconds(0);
    setSecondsLeft(activePhase.durationMin * 60);
  }, [activePhase.durationMin]);

  const requestResetWithGuard = useCallback(() => {
    if (runningRef.current && !resetConfirmPending) {
      setResetConfirmPending(true);
      return;
    }
    resetPhaseTimer();
  }, [resetConfirmPending, resetPhaseTimer]);

  const goPhase = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(scaledPhases.length - 1, idx));
      setPhaseIdx(clamped);
      setRunning(false);
      setResetConfirmPending(false);
      fired60Ref.current = false;
      fired0Ref.current = false;
      setOvertimeSeconds(0);
      setSecondsLeft(scaledPhases[clamped].durationMin * 60);
      setSolutionOpen(false);
    },
    [scaledPhases]
  );

  const applyDurationPreset = useCallback(
    (presetMin: number) => {
      setDurationPreset(presetMin);
      const nextScaled = scalePhasesExact(data.phases, presetMin);
      const scaledMin = nextScaled[phaseIdx]?.durationMin || 10;
      setRunning(false);
      setResetConfirmPending(false);
      fired60Ref.current = false;
      fired0Ref.current = false;
      setOvertimeSeconds(0);
      setSecondsLeft(scaledMin * 60);
    },
    [data.phases, phaseIdx]
  );

  const resetSession = useCallback(() => {
    clearPersistedBeamerState(moduleId, true);
    lastNonTimerKeyRef.current = "";
    lastPersistedAtRef.current = 0;

    const basePhases = scalePhasesExact(data.phases, baseTotalDuration);
    const defaultOutro = data.eventOverlay?.outroBanner || DEFAULT_NEUTRAL_OUTRO_BANNER;
    const defaultOverlay: EventOverlaySpec = {
      unitLabel: data.eventOverlay?.unitLabel || data.meta.cluster,
      timeSlot: data.eventOverlay?.timeSlot || data.meta.timeSlot,
      outroBanner: defaultOutro,
      roomHint: data.eventOverlay?.roomHint || "",
      organizerNote: data.eventOverlay?.organizerNote || "",
    };

    runningRef.current = false;
    fired60Ref.current = false;
    fired0Ref.current = false;
    setRunning(false);
    setResetConfirmPending(false);
    setStageMode("stage");
    setPhaseIdx(0);
    setDurationPreset(baseTotalDuration);
    setSecondsLeft((basePhases[0]?.durationMin || 10) * 60);
    setOvertimeSeconds(0);
    setDarkBeamer(false);
    setBlankScreen(false);
    setHelpBannerVisible(false);
    setAudioMuted(true);
    setSoundMuted(true);
    setSolutionOpen(false);
    setOutroView("debrief");
    setQrModeExplicit(false);
    setQrView("qr");
    setQrMode(lanInfo?.isLanBound ? "local" : "online");
    setSelectedLanUrl(lanInfo?.isLanBound ? lanInfo.lanUrls?.[0] || "" : "");
    setCustomLanUrl("");
    setWarmupRoundIdx(0);
    setWarmupRevealed({});
    setDemoTab("stages");
    setDemoQuestionKey("q3");
    setDemoRevealStep(0);
    setQ4Mutated(true);
    setSpotlightMethodIdx(0);
    setMethodSpotlightRevealed(false);
    setLayerRevealCount(1);
    setMcpMode("search");
    setMcpTriggerPulse(0);
    setGraphWalkIdx(null);
    setOverlay(defaultOverlay);
  }, [baseTotalDuration, data.eventOverlay, data.meta.cluster, data.meta.timeSlot, data.phases, lanInfo, moduleId]);

  // Broadcast live snapshot every state change, throttle localStorage writes during countdown ticks
  useEffect(() => {
    const snap = buildSnapshot();
    latestSnapshotRef.current = snap;
    channelRef.current?.post({ type: "STATE_SNAPSHOT", state: snap });

    const nonTimerKey = JSON.stringify({
      ...snap,
      secondsLeft: 0,
      overtimeSeconds: 0,
      updatedAt: 0,
    });
    const now = Date.now();
    const nonTimerChanged = nonTimerKey !== lastNonTimerKeyRef.current;
    const elapsedSinceWrite = now - lastPersistedAtRef.current;

    if (nonTimerChanged || !snap.running || elapsedSinceWrite >= 10_000) {
      lastNonTimerKeyRef.current = nonTimerKey;
      lastPersistedAtRef.current = now;
      writePersistedBeamerState(moduleId, snap);
    }
  }, [buildSnapshot, moduleId]);

  // Flush latest state on pagehide / beforeunload / unmount
  useEffect(() => {
    const flush = () => {
      if (latestSnapshotRef.current) {
        writePersistedBeamerState(moduleId, latestSnapshotRef.current);
      }
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
      flush();
    };
  }, [moduleId]);

  const advanceDemoReveal = useCallback(() => {
    if (demoTab === "stages") {
      if (demoRevealStep < 3) {
        setDemoRevealStep((prev) => Math.min(3, prev + 1));
      } else {
        const curIdx = DEMO_QUESTION_CYCLE.indexOf(demoQuestionKey);
        const nextKey = DEMO_QUESTION_CYCLE[(curIdx + 1) % DEMO_QUESTION_CYCLE.length];
        setDemoQuestionKey(nextKey);
        // Runbook requirement: reset to 0 on next question (NO Stage 1 spoiler!)
        setDemoRevealStep(0);
      }
      return;
    }
    if (demoTab === "methods") {
      if (!methodSpotlightRevealed) {
        setMethodSpotlightRevealed(true);
      } else {
        setSpotlightMethodIdx((prev) => (prev + 1) % Math.max(1, data.promptMethods.length));
        setMethodSpotlightRevealed(false);
      }
      return;
    }
    if (demoTab === "layers") {
      setLayerRevealCount((prev) =>
        prev >= data.architectureLayers.length ? 1 : prev + 1
      );
      return;
    }
    if (demoTab === "graph") {
      setGraphWalkIdx((prev) => {
        if (prev === null) return 0;
        return (prev + 1) % ragWalkSteps.length;
      });
      return;
    }
    if (demoTab === "mcp") {
      setMcpTriggerPulse((n) => n + 1);
    }
  }, [
    data.architectureLayers.length,
    data.promptMethods.length,
    demoQuestionKey,
    demoRevealStep,
    demoTab,
    methodSpotlightRevealed,
    ragWalkSteps.length,
  ]);

  const retreatDemoReveal = useCallback(() => {
    if (demoTab === "stages") {
      if (demoRevealStep > 0) {
        setDemoRevealStep((prev) => Math.max(0, prev - 1));
      } else {
        const curIdx = DEMO_QUESTION_CYCLE.indexOf(demoQuestionKey);
        const prevKey =
          DEMO_QUESTION_CYCLE[(curIdx - 1 + DEMO_QUESTION_CYCLE.length) % DEMO_QUESTION_CYCLE.length];
        setDemoQuestionKey(prevKey);
        setDemoRevealStep(0);
      }
      return;
    }
    if (demoTab === "methods") {
      setSpotlightMethodIdx(
        (prev) => (prev - 1 + Math.max(1, data.promptMethods.length)) % Math.max(1, data.promptMethods.length)
      );
      setMethodSpotlightRevealed(false);
      return;
    }
    if (demoTab === "layers") {
      setLayerRevealCount((prev) => Math.max(1, prev - 1));
      return;
    }
    if (demoTab === "graph") {
      setGraphWalkIdx((prev) => {
        if (prev === null) return 0;
        return (prev - 1 + ragWalkSteps.length) % ragWalkSteps.length;
      });
    }
  }, [data.promptMethods.length, demoQuestionKey, demoRevealStep, demoTab, ragWalkSteps.length]);

  const handleSyncCommandRef = useRef<(msg: BeamerSyncCommand) => void>(() => undefined);
  handleSyncCommandRef.current = (msg: BeamerSyncCommand) => {
    if (msg.type !== "COMMAND") return;
    if (msg.action === "REQUEST_SYNC") {
      channelRef.current?.post({ type: "STATE_SNAPSHOT", state: buildSnapshotRef.current() });
      return;
    }

    const applyPatch = (p?: Partial<BeamerSyncState>) => {
      if (!p) return;
      if (p.stageMode) setStageMode(p.stageMode);
      if (typeof p.phaseIdx === "number") goPhase(p.phaseIdx);
      if (p.demoTab) setDemoTab(p.demoTab);
      if (p.demoQuestionKey) setDemoQuestionKey(p.demoQuestionKey);
      if (typeof p.demoRevealStep === "number") setDemoRevealStep(p.demoRevealStep);
      if (typeof p.q4Mutated === "boolean") setQ4Mutated(p.q4Mutated);
      if (typeof p.darkBeamer === "boolean") setDarkBeamer(p.darkBeamer);
      if (typeof p.blankScreen === "boolean") setBlankScreen(p.blankScreen);
      if (typeof p.helpBannerVisible === "boolean") setHelpBannerVisible(p.helpBannerVisible);
      if (typeof p.audioMuted === "boolean") setAudioMuted(p.audioMuted);
      if (typeof p.solutionOpen === "boolean") setSolutionOpen(p.solutionOpen);
      if (p.outroView) setOutroView(p.outroView);
      if (p.qrMode) setQrMode(p.qrMode);
      if (p.qrView) setQrView(p.qrView);
      if (typeof p.qrModeExplicit === "boolean") setQrModeExplicit(p.qrModeExplicit);
      if (p.selectedLanUrl !== undefined) setSelectedLanUrl(p.selectedLanUrl);
      if (p.customLanUrl !== undefined) setCustomLanUrl(p.customLanUrl);
      if (typeof p.warmupRoundIdx === "number") setWarmupRoundIdx(p.warmupRoundIdx);
      if (p.warmupRevealed && typeof p.warmupRevealed === "object") {
        setWarmupRevealed(p.warmupRevealed);
      }
      if (typeof p.spotlightMethodIdx === "number") setSpotlightMethodIdx(p.spotlightMethodIdx);
      if (typeof p.methodSpotlightRevealed === "boolean") {
        setMethodSpotlightRevealed(p.methodSpotlightRevealed);
      }
      if (typeof p.layerRevealCount === "number") setLayerRevealCount(p.layerRevealCount);
      if (p.mcpMode) setMcpMode(p.mcpMode);
      if (typeof p.mcpTriggerPulse === "number") setMcpTriggerPulse(p.mcpTriggerPulse);
      if (p.graphWalkIdx !== undefined) setGraphWalkIdx(p.graphWalkIdx);
      if (p.overlay) {
        setOverlay((prev) => ({ ...prev, ...p.overlay }));
        if (typeof p.overlay.durationPresetMin === "number") {
          applyDurationPreset(p.overlay.durationPresetMin);
        }
      }
    };

    switch (msg.action) {
      case "TOGGLE_RUN":
        toggleRunning();
        break;
      case "PREV_PHASE":
        goPhase(phaseIdx - 1);
        break;
      case "NEXT_PHASE":
        goPhase(phaseIdx + 1);
        break;
      case "ADD_MIN":
        addOneMinute();
        break;
      case "SUB_MIN":
        subOneMinute();
        break;
      case "RESET_TIMER":
        resetPhaseTimer();
        break;
      case "TOGGLE_THEME":
        setDarkBeamer((v) => !v);
        break;
      case "TOGGLE_BLANK":
        setBlankScreen((v) => !v);
        break;
      case "TOGGLE_HELP_BANNER":
        setHelpBannerVisible((v) => !v);
        break;
      case "TOGGLE_MUTE":
        handleToggleMute();
        break;
      case "TOGGLE_SOLUTION":
        setSolutionOpen((v) => !v);
        break;
      case "SET_OUTRO_VIEW":
        if (msg.payload?.outroView) setOutroView(msg.payload.outroView);
        break;
      case "SET_QR_MODE":
        if (msg.payload?.qrMode) {
          setQrMode(msg.payload.qrMode);
          setQrModeExplicit(true);
        }
        break;
      case "SET_QR_VIEW":
        if (msg.payload?.qrView) {
          setQrView(msg.payload.qrView);
        }
        break;
      case "SET_LAN_URL":
        if (msg.payload?.selectedLanUrl !== undefined) setSelectedLanUrl(msg.payload.selectedLanUrl);
        if (msg.payload?.customLanUrl !== undefined) setCustomLanUrl(msg.payload.customLanUrl);
        break;
      case "SET_DURATION_PRESET":
        if (typeof msg.payload?.overlay?.durationPresetMin === "number") {
          applyDurationPreset(msg.payload.overlay.durationPresetMin);
        }
        break;
      case "SWITCH_MODULE":
        if (msg.payload?.moduleId && msg.payload.moduleId !== moduleId) {
          const nextId = msg.payload.moduleId;
          window.location.hash =
            nextId === DEFAULT_MODULE_ID ? "#/beamer" : `#/m/${nextId}/beamer`;
        }
        break;
      case "RESET_SESSION":
        resetSession();
        break;
      case "WARMUP_ACTION":
        if (msg.warmupAction) {
          const wa = msg.warmupAction;
          if (wa.type === "SET_ROUND") {
            setWarmupRoundIdx(wa.roundIdx);
            setWarmupRevealed({});
          } else if (wa.type === "TOGGLE_STATEMENT") {
            setWarmupRevealed((prev) => ({ ...prev, [wa.idx]: !prev[wa.idx] }));
          } else if (wa.type === "REVEAL_ALL") {
            const next: Record<number, boolean> = {};
            for (let i = 0; i < wa.count; i++) next[i] = true;
            setWarmupRevealed(next);
          } else if (wa.type === "RESET") {
            setWarmupRevealed({});
          }
        }
        break;
      case "DEMO_ACTION":
        if (msg.demoAction) {
          const da = msg.demoAction;
          if (da.type === "ADVANCE") advanceDemoReveal();
          else if (da.type === "RETREAT") retreatDemoReveal();
          else if (da.type === "SET_METHOD") {
            setStageMode("demo");
            setDemoTab("methods");
            setSpotlightMethodIdx(da.idx);
            setMethodSpotlightRevealed(false);
          } else if (da.type === "TOGGLE_METHOD_REVEAL") {
            setStageMode("demo");
            setDemoTab("methods");
            setMethodSpotlightRevealed((v) => !v);
          } else if (da.type === "SET_LAYER_COUNT") {
            setStageMode("demo");
            setDemoTab("layers");
            setLayerRevealCount(da.count);
          } else if (da.type === "MCP_TRIGGER") {
            setStageMode("demo");
            setDemoTab("mcp");
            setMcpTriggerPulse((n) => n + 1);
          } else if (da.type === "SET_MCP_MODE") {
            setStageMode("demo");
            setDemoTab("mcp");
            setMcpMode(da.mode);
          } else if (da.type === "GRAPH_STEP") {
            setStageMode("demo");
            setDemoTab("graph");
            setGraphWalkIdx(da.idx);
          }
        }
        break;
      case "PATCH_STATE":
        applyPatch(msg.payload);
        break;
      case "TEST_GONG":
        playTestGong();
        break;
    }
  };

  // Stable BroadcastChannel lifecycle (no 1-Hz teardown/recreation!)
  useEffect(() => {
    const ch = createBeamerChannel((msg) => {
      handleSyncCommandRef.current(msg);
    });
    channelRef.current = ch;
    ch.post({ type: "STATE_SNAPSHOT", state: buildSnapshotRef.current() });
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, [moduleId]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen?.()
        .then(() => setIsFullscreen(true))
        .catch(() => undefined);
    } else {
      document
        .exitFullscreen?.()
        .then(() => setIsFullscreen(false))
        .catch(() => undefined);
    }
  }, []);

  // Global keyboard & presentation clicker shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (blankScreen) {
        if (e.key === "Escape" || e.key === "b" || e.key === "B" || e.key === ".") {
          e.preventDefault();
          setBlankScreen(false);
        }
        return;
      }

      if (overlayOpen) {
        if (e.key === "Escape") {
          e.preventDefault();
          setOverlayOpen(false);
        }
        return;
      }

      if (shortcutsOpen) {
        if (e.key === "Escape" || e.key === "?") {
          e.preventDefault();
          setShortcutsOpen(false);
        }
        return;
      }

      if (solutionOpen) {
        if (e.key === "Escape" || e.key === "s" || e.key === "S") {
          e.preventDefault();
          setSolutionOpen(false);
        }
        return;
      }

      if (e.shiftKey && e.code.startsWith("Digit")) {
        const idx = Number(e.code.replace("Digit", "")) - 1;
        if (idx >= 0 && idx < DEMO_TAB_ORDER.length) {
          e.preventDefault();
          setStageMode("demo");
          setDemoTab(DEMO_TAB_ORDER[idx]);
          return;
        }
      }

      if (e.key === "0") {
        setStageMode("warmup");
      } else if (e.key === "1") {
        setStageMode("stage");
      } else if (e.key === "2") {
        setStageMode("demo");
      } else if (e.key === "3") {
        setStageMode("qr");
      } else if (e.key === "4") {
        setStageMode("outro");
      } else if (e.key === "b" || e.key === "B" || e.key === ".") {
        e.preventDefault();
        setBlankScreen(true);
      } else if (e.key === "t" || e.key === "T") {
        setDarkBeamer((v) => !v);
      } else if (e.key === "m" || e.key === "M") {
        handleToggleMute();
      } else if (e.key === "p" || e.key === "P") {
        setSpeakerNotesOpen((v) => !v);
      } else if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      } else if (e.key === "r" || e.key === "R") {
        requestResetWithGuard();
      } else if (e.key === "+" || e.key === "=") {
        addOneMinute();
      } else if (e.key === "-") {
        subOneMinute();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (stageMode === "demo") {
          if (demoTab === "methods") {
            const count = Math.max(1, data.promptMethods.length);
            if (spotlightMethodIdx < count - 1) {
              setSpotlightMethodIdx((prev) => prev + 1);
              setMethodSpotlightRevealed(false);
            } else {
              setDemoTab("layers");
            }
          } else {
            const cur = DEMO_TAB_ORDER.indexOf(demoTab);
            const nextTab = DEMO_TAB_ORDER[(cur + 1) % DEMO_TAB_ORDER.length];
            setDemoTab(nextTab);
            if (nextTab === "methods") {
              setSpotlightMethodIdx(0);
              setMethodSpotlightRevealed(false);
            }
          }
        } else if (stageMode === "stage") {
          goPhase(phaseIdx + 1);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (stageMode === "demo") {
          if (demoTab === "methods") {
            if (spotlightMethodIdx > 0) {
              setSpotlightMethodIdx((prev) => prev - 1);
              setMethodSpotlightRevealed(false);
            } else {
              setDemoTab("stages");
            }
          } else {
            const cur = DEMO_TAB_ORDER.indexOf(demoTab);
            const prevTab = DEMO_TAB_ORDER[(cur - 1 + DEMO_TAB_ORDER.length) % DEMO_TAB_ORDER.length];
            setDemoTab(prevTab);
            if (prevTab === "methods") {
              setSpotlightMethodIdx(Math.max(0, data.promptMethods.length - 1));
              setMethodSpotlightRevealed(false);
            }
          }
        } else if (stageMode === "stage") {
          goPhase(phaseIdx - 1);
        }
      } else if (e.key === "PageDown") {
        e.preventDefault();
        if (stageMode === "demo") {
          advanceDemoReveal();
        } else if (stageMode === "stage") {
          goPhase(phaseIdx + 1);
        }
      } else if (e.key === "PageUp") {
        e.preventDefault();
        if (stageMode === "demo") {
          retreatDemoReveal();
        } else if (stageMode === "stage") {
          goPhase(phaseIdx - 1);
        }
      } else if ((e.key === "s" || e.key === "S") && stageMode === "stage") {
        e.preventDefault();
        setSolutionOpen((v) => !v);
      } else if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        if (stageMode === "demo") {
          advanceDemoReveal();
        } else if (stageMode === "stage") {
          toggleRunning();
        }
      } else if ((e.key === "n" || e.key === "N") && stageMode === "demo") {
        e.preventDefault();
        advanceDemoReveal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    addOneMinute,
    advanceDemoReveal,
    blankScreen,
    data.promptMethods.length,
    demoTab,
    goPhase,
    handleToggleMute,
    overlayOpen,
    phaseIdx,
    requestResetWithGuard,
    retreatDemoReveal,
    shortcutsOpen,
    solutionOpen,
    spotlightMethodIdx,
    stageMode,
    subOneMinute,
    toggleFullscreen,
    toggleRunning,
  ]);

  const totalPhaseSec = Math.max(1, activePhase.durationMin * 60);
  const elapsedPct = Math.min(
    100,
    Math.max(0, ((totalPhaseSec - secondsLeft) / totalPhaseSec) * 100)
  );
  const remainingPct = Math.max(0, Math.min(100, (secondsLeft / totalPhaseSec) * 100));
  const isFinalMinute = secondsLeft > 0 && secondsLeft <= 60;
  const isTimeUp = secondsLeft === 0;
  const validatorThresholdSec = Math.min(7 * 60, Math.round(totalPhaseSec * 0.3));
  const isValidatorMilestone =
    activePhase.phaseGroup === "praxis-pfad" && secondsLeft <= validatorThresholdSec;

  // Progress ring geometry
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - remainingPct / 100);

  const presenterHref =
    moduleId === DEFAULT_MODULE_ID
      ? "#/beamer-presenter"
      : `#/m/${moduleId}/beamer-presenter`;

  const currentPhaseGroupBadge = (() => {
    if (activePhase.phaseGroup === "demo") return `${phaseGroupMins.demo} Min. Keynote-Demo`;
    if (activePhase.phaseGroup === "aha-kern") {
      return `${phaseGroupMins["aha-kern"]} Min. gemeinsamer Aha-Kern`;
    }
    if (activePhase.phaseGroup === "praxis-pfad") {
      return `${phaseGroupMins["praxis-pfad"]} Min. freier Praxis-Pfad`;
    }
    return `${phaseGroupMins.debrief} Min. Debrief & Transfer`;
  })();

  const activeMethod =
    data.promptMethods[spotlightMethodIdx % Math.max(1, data.promptMethods.length)] ||
    data.promptMethods[0];

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      {/* Slim Trainer Header */}
      <header className="relative flex min-h-14 flex-wrap items-center justify-between gap-1.5 border-b bg-card/90 px-3 py-2 backdrop-blur-md sm:px-4 xl:flex-nowrap xl:py-1.5 2xl:gap-2 2xl:px-5">
        {/* Left Brand + Inline Module Switcher + Room Hint */}
        <div className="flex min-w-0 shrink items-center gap-2">
          <Virtual7Logo compact className="shrink-0 text-foreground" />
          <span
            data-testid="beamer-mobile-module-pill"
            className="inline-flex max-w-[165px] items-center gap-1 truncate rounded-md border bg-muted/60 px-2 py-0.5 text-[11px] font-semibold text-foreground sm:hidden"
          >
            <span className="font-mono text-brand-ink">[{data.level || "L1"}]</span>
            <span className="truncate">{data.meta.domainLabel || data.meta.title}</span>
          </span>
          {catalogModules.length > 1 ? (
            <div className="hidden min-w-0 items-center gap-2 sm:flex">
              <select
                aria-label="Aktives Workshop-Modul wechseln"
                value={moduleId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  window.location.hash =
                    nextId === DEFAULT_MODULE_ID ? "#/beamer" : `#/m/${nextId}/beamer`;
                }}
                className="h-8 max-w-[130px] truncate rounded-lg border bg-muted/60 px-2 text-xs font-semibold text-foreground 2xl:max-w-[225px]"
              >
                {catalogModules.map((m) => (
                  <option key={m.id} value={m.id}>
                    [{m.level}] {m.domainLabel || m.title}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <span className="hidden truncate text-sm font-semibold tracking-tight text-muted-foreground 2xl:inline">
              {overlay.unitLabel || data.meta.cluster} · {data.meta.title}
            </span>
          )}
        </div>

        {/* Center 5-Mode Switcher (0 Warm-Up .. 4 Outro) */}
        <nav
          aria-label="Trainer-Bühne Modi"
          className="no-scrollbar inline-flex max-w-full shrink-0 flex-wrap items-center gap-1 rounded-xl border bg-muted/85 p-1 sm:flex-nowrap sm:overflow-x-auto"
        >
          {(
            [
              {
                id: "warmup",
                num: "0",
                label: "Warm-Up",
                tip: "Ankommens-Folie mit Einstiegsfrage und Raum-Timer (Taste 0).",
              },
              {
                id: "stage",
                num: "1",
                label: "Stage",
                tip: "Großer Phasen-Countdown mit aktuellem Auftrag für die Teilnehmenden (Taste 1).",
              },
              {
                id: "demo",
                num: "2",
                label: "Demo",
                tip: "Interaktive Keynote-Demo: Stufen 1–3, Prompt-Methoden, Wissens-Graph & Live-Check (Taste 2).",
              },
              {
                id: "qr",
                num: "3",
                label: "QR Join",
                tip: "Großer QR-Code und Direkt-URL zum sofortigen Mitmachen auf Laptop oder Smartphone (Taste 3).",
              },
              {
                id: "outro",
                num: "4",
                label: "Outro",
                tip: "Abschlussrunde für den Montagmorgen-Transfer und optionaler Beispiel-Vergleich (Taste 4).",
              },
            ] as { id: BeamerStageMode; num: string; label: string; tip: string }[]
          ).map((m) => {
            const active = stageMode === m.id;
            return (
              <HintTooltip key={m.id} content={m.tip} side="bottom">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setStageMode(m.id);
                  }}
                  className={`whitespace-nowrap rounded-lg px-2 py-1 text-xs font-bold transition-colors 2xl:px-3 2xl:text-sm ${
                    active
                      ? "bg-brand-lime text-brand-obsidian shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="num-tabular mr-1 font-mono opacity-75">{m.num}</span>
                  {m.label}
                </button>
              </HintTooltip>
            );
          })}
        </nav>

        {/* Right Compact Stage Controls */}
        <div className="flex shrink-0 flex-wrap items-center gap-1 xl:flex-nowrap 2xl:gap-1.5">
          {/* Compact timer badge outside Stage mode */}
          {stageMode !== "stage" && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                setStageMode("stage");
              }}
              title="Zurück zu Stage-Countdown (1)"
              className={`num-tabular hidden items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-xs font-bold sm:inline-flex ${
                isTimeUp || (isFinalMinute && running)
                  ? "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:text-rose-400"
                  : "bg-muted/70 text-foreground"
              }`}
            >
              <span>{formatMMSS(secondsLeft)}</span>
              {overtimeSeconds > 0 && (
                <span className="text-rose-600 dark:text-rose-400">
                  +{formatMMSS(overtimeSeconds)}
                </span>
              )}
            </button>
          )}

          {/* Phase Stepper */}
          <div className="hidden items-center gap-0.5 rounded-lg border bg-muted/70 p-0.5 md:inline-flex">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              disabled={phaseIdx === 0}
              onClick={(e) => {
                e.currentTarget.blur();
                goPhase(phaseIdx - 1);
              }}
              className="h-7 w-7"
              aria-label="Vorherige Phase"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="num-tabular px-1.5 font-mono text-xs font-bold">
              {phaseIdx + 1}/{scaledPhases.length}
            </span>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              disabled={phaseIdx === scaledPhases.length - 1}
              onClick={(e) => {
                e.currentTarget.blur();
                goPhase(phaseIdx + 1);
              }}
              className="h-7 w-7"
              aria-label="Nächste Phase"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Audio Mute Toggle (M) */}
          <Button
            type="button"
            size="sm"
            variant={audioMuted ? "outline" : "accent"}
            aria-pressed={!audioMuted}
            aria-label={audioMuted ? "Stumm (M) — Gong einschalten" : "Gong aktiv (M) — stummschalten"}
            onClick={(e) => {
              e.currentTarget.blur();
              handleToggleMute();
            }}
            className="h-8 shrink-0 gap-1.5 px-2 2xl:px-2.5"
            title="Bühnen-Gong stumm / aktiv (M)"
          >
            {audioMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span className="hidden text-xs font-bold 2xl:inline">
              {audioMuted ? "Stumm (M)" : "Gong aktiv (M)"}
            </span>
          </Button>

          {/* 1-Click Test Gong (always visible for T-10 soundcheck incl. 1280x720) */}
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label="Gong testen"
            onClick={(e) => {
              e.currentTarget.blur();
              playTestGong();
            }}
            className="inline-flex h-8 shrink-0 gap-1 px-2 text-xs font-semibold"
            title="Gong testen (T-10 Soundcheck)"
          >
            <Volume2 className="h-3.5 w-3.5 text-brand-ink" />
            <span className="hidden sm:inline">Gong testen</span>
          </Button>

          {/* Daylight / Dark Toggle (T) */}
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={(e) => {
              e.currentTarget.blur();
              setDarkBeamer((v) => !v);
            }}
            className="h-8 w-8 shrink-0"
            aria-label={darkBeamer ? "Tageslicht-Modus (T)" : "Dunkel-Modus (T)"}
            title="Tageslicht / Dunkelmodus (T)"
          >
            {darkBeamer ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          {/* Dual-Screen Presenter Console 1-click button */}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.currentTarget.blur();
              openPresenterWindow(presenterHref);
            }}
            className="hidden h-8 shrink-0 gap-1 px-2 text-xs font-bold lg:inline-flex"
            title="Private Dual-Screen Presenter-Konsole in neuem Fenster öffnen"
          >
            <Monitor className="h-3.5 w-3.5 text-brand-ink" />
            <span className="hidden 2xl:inline">Presenter-</span>
            <span>Konsole</span>
          </Button>

          {/* Fullscreen */}
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={(e) => {
              e.currentTarget.blur();
              toggleFullscreen();
            }}
            className="hidden h-8 w-8 shrink-0 sm:inline-flex"
            aria-label="Vollbild"
            title="Vollbild umschalten (F)"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>

          {/* Speaker Notes Toggle (P) */}
          <Button
            type="button"
            size="icon"
            variant={speakerNotesOpen ? "accent" : "outline"}
            aria-pressed={speakerNotesOpen}
            onClick={(e) => {
              e.currentTarget.blur();
              setSpeakerNotesOpen((v) => !v);
            }}
            className="h-8 w-8 shrink-0"
            aria-label="Sprechernotizen umschalten (P)"
            title="Sprechernotizen für Moderation (P)"
          >
            <MessageSquareText className="h-4 w-4" />
          </Button>

          {/* Keyboard Cheat-Sheet (?) */}
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={(e) => {
              e.currentTarget.blur();
              setShortcutsOpen(true);
            }}
            className="hidden h-8 w-8 shrink-0 sm:inline-flex"
            aria-label="Tastenkürzel anzeigen (?)"
            title="Alle Tastenkürzel (?)"
          >
            <HelpCircle className="h-4 w-4" />
          </Button>

          {/* Session Overlay Settings */}
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={(e) => {
              e.currentTarget.blur();
              setOverlayOpen(true);
            }}
            className="h-8 w-8 shrink-0"
            aria-label="Session-Overlay anpassen"
            title="Live-Session Overlay (Cluster, Zeitfenster, Dauer-Preset, Banner)"
          >
            <Settings2 className="h-4 w-4" />
          </Button>

          {/* Hub Link */}
          <a
            href="#/hub"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-card text-foreground transition-colors hover:bg-muted 2xl:w-auto 2xl:gap-1.5 2xl:px-2.5"
            aria-label="Hub · Alle Workshop-Module"
            title="Alle Module (Hub)"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-brand-ink" />
            <span className="hidden text-xs font-semibold 2xl:inline">Hub</span>
          </a>

          {/* Return link to Participant Workshop App */}
          <a
            href={appHref}
            onClick={(e) => {
              if (window.location.pathname.startsWith("/beamer")) {
                e.preventDefault();
                const rootPath = window.location.pathname.replace(/\/beamer\/?.*$/, "/");
                window.history.replaceState(null, "", `${rootPath}${appHref}`);
                window.dispatchEvent(new HashChangeEvent("hashchange"));
              }
            }}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border bg-card px-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted 2xl:gap-1.5 2xl:px-2.5"
            title="Zur Workshop-App"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="sr-only 2xl:not-sr-only">Workshop-</span>
            <span className="hidden sm:inline">App</span>
          </a>
        </div>

        {/* Hairline Top Progress Line */}
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-muted">
          <div
            className="h-full bg-brand-lime transition-all duration-500"
            style={{ width: `${elapsedPct}%` }}
          />
        </div>
      </header>

      {/* Single-Surface Projection Workspace */}
      <main
        className={`relative flex min-h-0 min-w-0 flex-1 flex-col justify-between p-3 sm:p-5 lg:px-6 lg:py-3 2xl:px-10 2xl:py-6 ${
          stageMode === "stage" || stageMode === "qr" || stageMode === "warmup"
            ? "stage-atmosphere"
            : ""
        }`}
      >
        {(stageMode === "stage" || stageMode === "qr" || stageMode === "warmup") && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <StageBackdrop className="absolute -right-28 -top-24 h-[460px] w-[460px] opacity-25 dark:opacity-40" />
          </div>
        )}

        {/* MODE 0: WARM-UP */}
        {stageMode === "warmup" && (
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center text-base text-muted-foreground">
                Warm-Up wird geladen…
              </div>
            }
          >
            <LazyWarmupSlide
              moduleId={moduleId}
              title={data.meta.title}
              unitLabel={overlay.unitLabel || data.meta.cluster}
              roomHint={overlay.roomHint}
              joinUrl={joinUrl}
              liveFacilitatorConfig={data.liveFacilitatorConfig}
              activeSetIdx={warmupRoundIdx}
              onActiveSetIdxChange={setWarmupRoundIdx}
              revealedMap={warmupRevealed}
              onRevealedMapChange={setWarmupRevealed}
              onJumpToQr={() => setStageMode("qr")}
              onJumpToDemo={() => setStageMode("demo")}
            />
          </Suspense>
        )}

        {/* MODE 1: STAGE / AKTUELLE PHASE */}
        {stageMode === "stage" && (
          <motion.div
            key={`stage-${activePhase.id}`}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.12 }}
            className="relative z-10 mx-auto flex w-full max-w-[1260px] flex-1 flex-col justify-between gap-2.5 2xl:gap-4"
          >
            {/* Optional Help / Tandem Banner toggled by Trainer */}
            {helpBannerVisible && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-amber-500 bg-amber-500/15 px-4 py-2 text-sm font-bold text-foreground sm:text-base 2xl:px-5 2xl:py-3 2xl:text-lg">
                <div className="flex items-center gap-2.5">
                  <Users className="h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300 2xl:h-6 2xl:w-6" />
                  <span>
                    Hilfe gewünscht oder kein KI-Zugang? Kurz Hand heben / Tandem fragen — wir kommen direkt zum Platz!
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setHelpBannerVisible(false);
                  }}
                >
                  Ausblenden
                </Button>
              </div>
            )}

            {/* Min-48 / 7-Min-Remaining Validator Milestone Banner */}
            {isValidatorMilestone && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-brand-lime bg-brand-lime/20 px-4 py-2 text-sm font-bold text-foreground sm:text-base 2xl:px-5 2xl:py-3 2xl:text-lg">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-ink 2xl:h-6 2xl:w-6" />
                  <span>
                    Qualitäts-Check ({Math.ceil(secondsLeft / 60)} Min. Rest): Zwischenstand jetzt in Kapitel 4.1 im 3-Schritt-Qualitäts-Check prüfen!
                  </span>
                </div>
              </div>
            )}

            {/* Upper Hero: Giant Countdown + Phase Headline */}
            <div className="grid items-center gap-3 lg:grid-cols-12 2xl:gap-5">
              {/* Giant Countdown Focal Block */}
              <div className="card-elevated flex flex-wrap items-center justify-between gap-3 rounded-3xl border bg-card p-3.5 lg:col-span-5 2xl:gap-4 2xl:p-5">
                <div className="flex items-center gap-3 2xl:gap-4">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center 2xl:h-28 2xl:w-28">
                    <svg
                      viewBox="0 0 112 112"
                      className="h-full w-full -rotate-90"
                      aria-hidden="true"
                    >
                      <circle
                        cx="56"
                        cy="56"
                        r={ringRadius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        className="text-muted"
                      />
                      <circle
                        cx="56"
                        cy="56"
                        r={ringRadius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringOffset}
                        className={
                          isFinalMinute || isTimeUp
                            ? "text-rose-600 transition-all duration-500 dark:text-rose-400"
                            : "text-brand-lime transition-all duration-500"
                        }
                      />
                    </svg>
                    <span className="num-tabular absolute font-mono text-xs font-bold text-muted-foreground 2xl:text-sm">
                      {Math.round(remainingPct)}%
                    </span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink sm:text-sm">
                        Etappen-Timer
                      </span>
                      {isTimeUp && overtimeSeconds === 0 && (
                        <Badge variant="danger">Zeit abgelaufen</Badge>
                      )}
                      {overtimeSeconds > 0 && (
                        <Badge variant="danger" className="num-tabular font-mono text-sm font-extrabold">
                          +{formatMMSS(overtimeSeconds)}
                        </Badge>
                      )}
                      {isFinalMinute && running && (
                        <Badge variant="warning">Letzte Minute</Badge>
                      )}
                    </div>
                    <div
                      className={`num-tabular mt-1 font-mono text-[clamp(2.5rem,4.6vw,5.5rem)] font-extrabold leading-none tracking-tight ${
                        isTimeUp || (isFinalMinute && running)
                          ? "text-rose-700 dark:text-rose-400"
                          : "text-foreground"
                      }`}
                    >
                      {formatMMSS(secondsLeft)}
                    </div>
                  </div>
                </div>

                {/* Timer Controls (-1m, Start/Pause, +1m, Reset with 2-click confirm) */}
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={running ? "outline" : "accent"}
                    aria-label={running ? "Pause — Timer anhalten (Space)" : "Start — Timer starten (Space)"}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      toggleRunning();
                    }}
                    className="gap-1.5 text-sm font-bold"
                  >
                    {running ? (
                      <>
                        <Pause className="h-4 w-4" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        <span>Start</span>
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label="1m abziehen"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      subOneMinute();
                    }}
                    className="gap-1 font-mono text-sm font-bold"
                  >
                    <Minus className="h-3.5 w-3.5" />
                    <span>1m</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label="1m hinzufügen"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      addOneMinute();
                    }}
                    className="gap-1 font-mono text-sm font-bold"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>1m</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={resetConfirmPending ? "destructive" : "outline"}
                    aria-label="Zurücksetzen"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      requestResetWithGuard();
                    }}
                    className="gap-1 font-semibold"
                  >
                    <RotateCcw className="h-4 w-4" />
                    {resetConfirmPending && <span className="text-xs">Wirklich?</span>}
                  </Button>
                </div>
              </div>

              {/* Phase Headline & Key Takeaway */}
              <div className="space-y-3 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="num-tabular rounded-full bg-brand-lime px-3.5 py-1 font-mono text-xs font-extrabold uppercase tracking-wider text-brand-obsidian sm:text-sm">
                    {formatPhasePillLabel(activePhase, durationPreset !== baseTotalDuration)}
                  </span>
                  <Badge variant="outline" className="text-xs font-semibold sm:text-sm">
                    {currentPhaseGroupBadge}
                  </Badge>
                  <Badge variant="secondary" className="text-xs font-semibold sm:text-sm">
                    {data.meta.title}
                  </Badge>
                  {overlay.unitLabel && (
                    <Badge variant="outline" className="text-xs font-semibold sm:text-sm">
                      {overlay.unitLabel}
                    </Badge>
                  )}
                  {overlay.timeSlot && (
                    <Badge variant="outline" className="text-xs font-semibold sm:text-sm">
                      {overlay.timeSlot}
                    </Badge>
                  )}
                  {overlay.roomHint && (
                    <Badge variant="secondary" className="text-xs font-bold sm:text-sm">
                      {overlay.roomHint}
                    </Badge>
                  )}
                </div>

                <h1 className="font-display text-[clamp(1.6rem,2.7vw,3.15rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-foreground">
                  {formatScaledHeadline(
                    activePhase.beamerHeadline,
                    activePhase.durationMin,
                    durationPreset !== baseTotalDuration
                  )}
                </h1>

                <p className="text-[clamp(1rem,1.3vw,1.5rem)] font-medium leading-snug text-muted-foreground">
                  {activePhase.keyTakeaway}
                </p>
              </div>
            </div>

            {/* Middle Focus: 4-Column Werkzeug-Hilfe Cues (10m legible >= 18-22px) */}
            <div className="grid gap-2.5 border-y py-2.5 md:grid-cols-2 xl:grid-cols-4 2xl:gap-4 2xl:py-4">
              {TOOL_MODE_CARDS.map((tool) => {
                const Icon = tool.icon;
                const cueText =
                  activePhase.modeCues[tool.id] || activePhase.modeCues.agent || "";
                return (
                  <div
                    key={tool.id}
                    className="space-y-1.5 rounded-xl border bg-card/60 p-3 2xl:space-y-2 2xl:p-4"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-brand-ink sm:text-sm">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{tool.label}</span>
                    </div>
                    <p className="text-[clamp(0.95rem,1.18vw,1.38rem)] font-medium leading-snug text-foreground">
                      {renderInlineCode(cueText)}
                    </p>
                  </div>
                );
              })}
            </div>

            {activePhase.phaseGroup === "praxis-pfad" && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-lime/40 bg-secondary/35 px-4 py-2 text-xs sm:text-sm 2xl:py-2.5 2xl:text-base">
                <span className="font-bold text-brand-ink">4 Ziele wählbar in Schritt 01 &amp; 04:</span>
                <div className="flex flex-wrap gap-2">
                  {["1 · Besser Prompten", "2 · App bauen", "3 · Präsentation bauen", "4 · KI im Alltag"].map(
                    (g) => (
                      <Badge key={g} variant="outline" className="bg-card text-xs font-semibold 2xl:text-sm">
                        {g}
                      </Badge>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Bottom Anchor: Active Test Question Spotlight */}
            <div
              className={`card-elevated rounded-2xl border bg-card p-3.5 2xl:p-5 ${
                activeQuestion.isTrap
                  ? "border-l-4 border-l-rose-600"
                  : "border-l-4 border-l-brand-lime"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <Badge variant={activeQuestion.isTrap ? "danger" : "lime"} className="text-xs sm:text-sm">
                    Testfrage {activeQuestion.number} · {activeQuestion.type}
                  </Badge>
                  {activeQuestion.isTrap && (
                    <Badge
                      variant="outline"
                      className="border-rose-600/40 bg-rose-500/10 font-mono text-xs text-rose-700 dark:text-rose-300 sm:text-sm"
                    >
                      0 Treffer in {data.vaultArticles.length} Dateien
                    </Badge>
                  )}
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant={solutionOpen ? "accent" : "outline"}
                  className="shrink-0 whitespace-nowrap text-sm font-bold"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setSolutionOpen((v) => !v);
                  }}
                >
                  <Eye className="h-4 w-4" />
                  <span>{solutionOpen ? "Lösung schließen (S)" : "Lösung (S)"}</span>
                </Button>
              </div>

              <p className="mt-1.5 font-display text-[clamp(1.1rem,1.45vw,1.75rem)] font-bold leading-snug text-foreground 2xl:mt-2.5">
                „{activeQuestion.question}“
              </p>

              <p className="mt-1 text-sm font-medium text-muted-foreground sm:text-base 2xl:mt-2 2xl:text-lg">
                <strong className="text-foreground">Beobachtung: </strong>
                {renderInlineCode(activeQuestion.whatToWatch)}
              </p>
            </div>
          </motion.div>
        )}

        {/* MODE 2: DEMO (PROGRESSIVE KEYNOTE REVEAL + SPOTLIGHT + GRAPH + MCP + LIVE-CHECK) */}
        {stageMode === "demo" && (
          <motion.div
            key="mode-demo"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.12 }}
            className="relative z-10 mx-auto flex w-full max-w-[1260px] flex-1 flex-col justify-between gap-2.5 2xl:gap-4"
          >
            {/* Demo Header & Sub-Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 2xl:gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink sm:text-sm">
                  Keynote-Demo · Progressive Enthüllung (Space / N / PageDown)
                </div>
                <h1 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl 2xl:text-3xl">
                  Warum Struktur, Regeln &amp; Wissen alles verändern
                </h1>
              </div>

              <div
                role="tablist"
                aria-label="Demo Stationen"
                className="no-scrollbar inline-flex max-w-full flex-wrap gap-1 rounded-xl border bg-muted p-1 sm:flex-nowrap sm:overflow-x-auto"
              >
                {(
                  [
                    {
                      id: "stages",
                      label: "Stufe 1 → 2 → 3",
                      tip: "Vergleicht dieselbe Frage über alle 3 Ausbaustufen: Chaos → Regeln → Vernetzte Wissensbasis.",
                    },
                    {
                      id: "methods",
                      label: "4 Prompt-Methoden",
                      tip: "Zeigt Zero-Shot, CO-STAR, Few-Shot und RISEN im direkten Vorher/Nachher-Vergleich.",
                    },
                    {
                      id: "layers",
                      label: "5 Ebenen",
                      tip: "Architektur-Überblick: Modell, Prompt, Regeln/Skills, Wissensbasis und Werkzeug-Anbindung.",
                    },
                    {
                      id: "graph",
                      label: "Wissens-Graph",
                      tip: "Interaktives Netz aller Artikel und [[Querverweise]] in Großbild-Ansicht.",
                    },
                    {
                      id: "mcp",
                      label: "MCP-Fluss",
                      tip: "Animierter Datenfluss zwischen KI-Client und lokalem Wissens-Werkzeug (Suche, Faktencheck, Lint).",
                    },
                    {
                      id: "live",
                      label: "Live-Check",
                      tip: "Echter Faktenprüfer für Fragen direkt aus dem Publikum — markiert Belege und Lücken live.",
                    },
                  ] as { id: DemoSubTab; label: string; tip: string }[]
                ).map((tab) => {
                  const active = demoTab === tab.id;
                  return (
                    <HintTooltip key={tab.id} content={tab.tip} side="bottom">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setDemoTab(tab.id);
                        }}
                        className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                          active
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {tab.label}
                      </button>
                    </HintTooltip>
                  );
                })}
              </div>
            </div>

            {/* Sub-tab 1: Stufe 1 -> 2 -> 3 Simulator */}
            {demoTab === "stages" && (
              <BeamerDemoSimulator
                questionKey={demoQuestionKey}
                onSelectQuestion={(nextKey) => {
                  setDemoQuestionKey(nextKey);
                  setDemoRevealStep(0);
                }}
                revealStep={demoRevealStep}
                onRevealStepChange={setDemoRevealStep}
                q4Mutated={q4Mutated}
                onToggleQ4Mutated={() => setQ4Mutated((v) => !v)}
                questions={data.testQuestions}
                demoScenarios={data.animatics?.demoScenarios}
              />
            )}

            {/* Sub-tab 2: 4 Prompt-Methoden — 1-at-a-time Spotlight Comparator */}
            {demoTab === "methods" && activeMethod && (
              <div className="flex flex-1 flex-col justify-between gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-5 py-3.5">
                  <div className="min-w-0 flex-1 text-base font-semibold text-foreground sm:text-lg">
                    Aufgabe:{" "}
                    <span className="text-muted-foreground">{data.promptComparisonTask}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex flex-wrap gap-1 rounded-xl border bg-muted p-1">
                      {data.promptMethods.map((m, idx) => {
                        const active = idx === spotlightMethodIdx % data.promptMethods.length;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              setSpotlightMethodIdx(idx);
                              setMethodSpotlightRevealed(false);
                            }}
                            className={`rounded-lg px-3 py-1.5 text-sm font-bold transition-colors ${
                              active
                                ? "bg-brand-lime text-brand-obsidian shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {m.name.split("(")[0].trim()}
                          </button>
                        );
                      })}
                    </div>

                    <div className="inline-flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        aria-label="Vorherige Methode"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setSpotlightMethodIdx(
                            (prev) =>
                              (prev - 1 + data.promptMethods.length) % data.promptMethods.length
                          );
                          setMethodSpotlightRevealed(false);
                        }}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        aria-label="Nächste Methode"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setSpotlightMethodIdx((prev) => (prev + 1) % data.promptMethods.length);
                          setMethodSpotlightRevealed(false);
                        }}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Big 10m-Readable Spotlight Card */}
                <div className="card-elevated flex flex-1 flex-col justify-between gap-4 rounded-3xl border border-t-4 border-t-brand-lime bg-card p-5 2xl:gap-5 2xl:p-6">
                  <div className="grid gap-5 lg:grid-cols-12">
                    {/* Left: Method Anatomy */}
                    <div className="space-y-4 lg:col-span-5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Badge variant="lime" className="text-sm font-extrabold">
                          {activeMethod.badge}
                        </Badge>
                        <Badge variant="outline" className="font-mono text-sm">
                          {activeMethod.structuredComparison.formatTag}
                        </Badge>
                      </div>

                      <h2 className="font-display text-[clamp(1.6rem,2.5vw,2.4rem)] font-extrabold leading-tight text-foreground">
                        {activeMethod.name}
                      </h2>

                      <p className="text-[clamp(1.125rem,1.4vw,1.4rem)] font-medium leading-snug text-muted-foreground">
                        {activeMethod.bestFor}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {activeMethod.components.map((c) => (
                          <Badge key={c} variant="secondary" className="px-3 py-1 text-sm font-semibold">
                            {c}
                          </Badge>
                        ))}
                      </div>

                      <div className="space-y-2 rounded-2xl border bg-muted/35 p-4 text-base sm:text-lg">
                        <p className="font-medium text-foreground">
                          <strong className="text-brand-ink">Wirkung: </strong>
                          {activeMethod.strength}
                        </p>
                        <p className="font-medium text-muted-foreground">
                          <strong className="text-rose-600 dark:text-rose-400">Risiko: </strong>
                          {activeMethod.risk}
                        </p>
                      </div>
                    </div>

                    {/* Right: Revealable Output Excerpt (with rendered HTML table!) */}
                    <div className="flex flex-col justify-between lg:col-span-7">
                      {methodSpotlightRevealed ? (
                        <div className="flex flex-1 flex-col justify-between gap-4 rounded-2xl border-2 border-brand-lime/55 bg-secondary/35 p-5">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold uppercase tracking-wider text-brand-ink">
                                {activeMethod.structuredComparison.label || "Ergebnis-Ausschnitt"}
                              </span>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.currentTarget.blur();
                                  setMethodSpotlightRevealed(false);
                                }}
                              >
                                Verdecken
                              </Button>
                            </div>
                            {renderStructuredExcerpt(activeMethod.structuredComparison.excerpt)}
                          </div>

                          <div className="border-t pt-3 text-base font-bold text-brand-ink sm:text-lg">
                            {activeMethod.expectedSnippet}
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            setMethodSpotlightRevealed(true);
                          }}
                          className="flex min-h-[240px] flex-1 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-brand-lime/60 bg-muted/35 p-6 text-center transition-colors hover:bg-secondary/40 2xl:min-h-[280px]"
                        >
                          <Eye className="h-10 w-10 text-brand-ink" />
                          <div className="font-display text-2xl font-extrabold text-foreground">
                            Ergebnis-Ausschnitt aufdecken
                          </div>
                          <p className="text-base font-medium text-muted-foreground sm:text-lg">
                            Space / N / Klick deckt die formatierte Ausgabe auf · ← / → wechselt die Methode
                          </p>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Sub-tab 3: 5 Ebenen (Thick Block Architecture Stack) */}
            {demoTab === "layers" && (
              <div className="flex flex-1 flex-col justify-between gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-base font-semibold text-muted-foreground">
                    <Layers className="h-5 w-5 text-brand-ink" />
                    <span>
                      Von der flüchtigen Einzelfrage zur verbindlichen System-Architektur (
                      {layerRevealCount}/{data.architectureLayers.length} aufgedeckt)
                    </span>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setLayerRevealCount((c) =>
                        c >= data.architectureLayers.length ? 1 : data.architectureLayers.length
                      );
                    }}
                  >
                    {layerRevealCount >= data.architectureLayers.length
                      ? "Auf Ebene 1 zurück"
                      : `Alle ${data.architectureLayers.length} Ebenen zeigen`}
                  </Button>
                </div>

                <div className="grid flex-1 gap-3">
                  {data.architectureLayers.map((l, idx) => {
                    const revealed = idx < layerRevealCount;
                    const powerPct = (idx + 1) * 20;
                    return (
                      <button
                        key={l.layer}
                        type="button"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setLayerRevealCount(idx + 1);
                        }}
                        className={`card-elevated grid w-full items-center gap-3 rounded-2xl border-2 px-5 py-4 text-left transition-all md:grid-cols-12 ${
                          revealed
                            ? "border-brand-lime/55 bg-card"
                            : "border-dashed border-border bg-muted/40 opacity-65 hover:opacity-100"
                        }`}
                      >
                        <div className="md:col-span-3">
                          <div className="font-display text-lg font-extrabold text-foreground sm:text-xl">
                            {cleanLayerLabel(l.layer)}
                          </div>
                          <div className="text-base font-semibold text-brand-ink">
                            {l.analogy}
                          </div>
                        </div>

                        <div className="text-base font-medium text-muted-foreground sm:text-lg md:col-span-3">
                          <span className="block text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
                            Durchsetzung
                          </span>
                          {revealed ? l.authority : "Space / N / Klick aufdecken"}
                        </div>

                        <div className="text-base font-medium text-foreground sm:text-lg md:col-span-4">
                          <span className="block text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
                            Beispiel · {l.persistence}
                          </span>
                          {revealed ? renderInlineCode(l.example) : "…"}
                        </div>

                        <div className="flex items-center gap-2.5 md:col-span-2">
                          <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-brand-lime transition-all duration-300"
                              style={{ width: `${powerPct}%` }}
                            />
                          </div>
                          <span className="num-tabular font-mono text-base font-extrabold text-foreground">
                            {powerPct}%
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sub-tab 4: Embedded Projector-Scale ObsidianKnowledgeGraph */}
            {demoTab === "graph" && (
              <div className="flex flex-1 flex-col gap-3">
                {graphWalkIdx !== null && ragWalkSteps[graphWalkIdx] && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-lime bg-secondary/45 px-4 py-2 text-base font-bold text-foreground">
                    <span>{ragWalkSteps[graphWalkIdx].note}</span>
                    <span className="font-mono text-sm text-brand-ink">
                      Space / N: Nächster Sprung ({graphWalkIdx + 1}/{ragWalkSteps.length})
                    </span>
                  </div>
                )}
                <Suspense
                  fallback={
                    <div className="flex min-h-[420px] items-center justify-center rounded-2xl border bg-card text-base text-muted-foreground">
                      Wissens-Graph wird geladen…
                    </div>
                  }
                >
                  <LazyObsidianKnowledgeGraph
                    articles={data.vaultArticles}
                    vaultIndexMarkdown={data.stages[2]?.indexMd}
                    taxonomy={data.taxonomy}
                    unitLabel={isFinance ? "Dokumente" : "Artikel"}
                    moduleId={moduleId}
                    darkMode={darkBeamer}
                    externalSelectedSlug={
                      graphWalkIdx !== null ? ragWalkSteps[graphWalkIdx]?.slug : undefined
                    }
                    projectorMode
                  />
                </Suspense>
              </div>
            )}

            {/* Sub-tab 5: Embedded Projector-Scale McpPacketAnimatic */}
            {demoTab === "mcp" && (
              <div className="flex flex-1 flex-col justify-center gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-5 py-3.5">
                  <div className="flex items-center gap-2 text-lg font-bold text-foreground">
                    <Network className="h-5 w-5 text-brand-ink" />
                    <span>Lokaler MCP-Server: Schmale Werkzeuge statt Raten (Space / N sendet Paket)</span>
                  </div>
                  <div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border bg-muted p-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setMcpMode("search");
                      }}
                      className={`max-w-full whitespace-normal rounded-lg px-3 py-1.5 text-left font-mono text-sm font-bold transition-colors ${
                        mcpMode === "search"
                          ? "bg-brand-lime text-brand-obsidian"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {data.animatics?.mcpPacket?.searchToolName || "search_vault"}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setMcpMode("verify");
                      }}
                      className={`max-w-full whitespace-normal rounded-lg px-3 py-1.5 text-left font-mono text-sm font-bold transition-colors ${
                        mcpMode === "verify"
                          ? "bg-brand-lime text-brand-obsidian"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {data.animatics?.mcpPacket?.verifyToolName || "verify_claim"}
                    </button>
                  </div>
                </div>

                <McpPacketAnimaticExtended
                  projectorMode
                  defaultView="klartext"
                  toolMode="agent"
                  mode={mcpMode}
                  triggerPulse={mcpTriggerPulse}
                  spec={data.animatics?.mcpPacket}
                  articleCount={data.vaultArticles.length}
                  articles={data.vaultArticles}
                  searchIndex={moduleSearchIndex}
                  className="dark:!border-border"
                />
              </div>
            )}

            {/* Sub-tab 6: Real Live-Check & lintVault Auditor (Shift+6) */}
            {demoTab === "live" && (
              <Suspense
                fallback={
                  <div className="flex min-h-[360px] items-center justify-center rounded-2xl border bg-card text-base text-muted-foreground">
                    Live-Prüflabor wird geladen…
                  </div>
                }
              >
                <LazyLiveFactCheckTab
                  moduleId={moduleId}
                  vaultArticles={data.vaultArticles}
                  starterArticles={data.starterArticles}
                  labPresets={data.labPresets}
                  indexMarkdown={data.stages.find((s) => s.indexMd)?.indexMd ?? data.stages[2]?.indexMd}
                />
              </Suspense>
            )}
          </motion.div>
        )}

        {/* MODE 3: QR JOIN (RESPONSIVE 340–460PX QR + LAN-AUTO + LOOPBACK WARNING + ROOM HINT) */}
        {stageMode === "qr" && (
          <motion.div
            key="mode-qr"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.12 }}
            className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center gap-5 rounded-3xl bg-[radial-gradient(circle_at_30%_50%,rgba(169,194,63,0.14),transparent_60%)] p-4 sm:p-6"
          >
            {/* Top Mode Switch: QR-Join vs Intro Overview & Obsidian Tour */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Beitritts- und Intro-Ansicht wählen"
                className="inline-flex rounded-xl border bg-muted p-1 text-xs sm:text-sm"
              >
                <HintTooltip content="Zeigt den großen QR-Code und den Beitritts-Link für alle Teilnehmenden.">
                  <button
                    type="button"
                    data-testid="beamer-qr-tab-join"
                    aria-pressed={qrView === "qr"}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setQrView("qr");
                    }}
                    className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                      qrView === "qr"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    QR-Code &amp; Beitritt
                  </button>
                </HintTooltip>
                <HintTooltip content="Zeigt die 5-Minuten-Intro-Folie: Ablauf, 4 Bedien-Tipps, 3-Wege-RAG und Obsidian-Reader-Kurztour.">
                  <button
                    type="button"
                    data-testid="beamer-qr-tab-overview"
                    aria-pressed={qrView === "overview"}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setQrView("overview");
                    }}
                    className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                      qrView === "overview"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Intro: Überblick, Bedienung &amp; Obsidian
                  </button>
                </HintTooltip>
              </div>

              <a
                href={
                  moduleId === DEFAULT_MODULE_ID
                    ? "#/vault"
                    : `#/m/${encodeURIComponent(moduleId)}/vault`
                }
                target="_blank"
                rel="noopener noreferrer"
                data-testid="beamer-intro-open-vault"
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-lime/60 bg-card px-3.5 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-secondary sm:text-sm"
              >
                <BookOpen className="h-4 w-4 text-brand-ink" />
                <span>Obsidian-Reader live öffnen ({data.vaultArticles.length})</span>
                <ExternalLink className="h-3.5 w-3.5 text-brand-ink" />
              </a>
            </div>

            {qrView === "overview" ? (
              <div
                data-testid="beamer-intro-overview"
                className="grid gap-4 lg:grid-cols-3"
              >
                {/* Col 1: So läuft der Workshop */}
                <div className="card-elevated flex flex-col justify-between gap-3 rounded-2xl border bg-card p-5">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-ink">
                      <Compass className="h-4 w-4" />
                      <span>1 · So läuft der Workshop (01 → 04)</span>
                    </div>
                    <h2 className="font-display text-xl font-extrabold text-foreground sm:text-2xl">
                      Dein Ablauf in 4 klaren Schritten
                    </h2>
                    <ol className="space-y-2.5 text-sm leading-snug text-foreground/90">
                      <li>
                        <strong className="font-mono text-brand-ink">01 · Start:</strong> Eines von{" "}
                        <strong>5 Zielen</strong> (<em>Prompten, App, Präsentation, Alltag, RAG</em>)
                        &amp; dein Werkzeug wählen. Oben jederzeit zwischen{" "}
                        <strong>Tierwelt (80)</strong> &amp; <strong>Kernbank (72)</strong> wechseln.
                      </li>
                      <li>
                        <strong className="font-mono text-brand-ink">02–03 · Aha-Kern:</strong>{" "}
                        Offene <code>1 → 2 → 3</code>-Schritte inkl. Schutzregeln &amp;{" "}
                        <strong>3-Wege-RAG</strong> (<em>Stichwort vs. Vektor vs. Graph</em>).
                      </li>
                      <li>
                        <strong className="font-mono text-brand-ink">04 · Abschluss:</strong>{" "}
                        Qualitäts-Check (4.1), Anonymisierung (4.2), Spickzettel-Export (4.3) &amp;{" "}
                        Browser-Labor (4.4).
                      </li>
                    </ol>
                  </div>
                  <div className="rounded-xl border bg-muted/45 px-3 py-2 text-xs text-muted-foreground">
                    <strong>Kein Vorwissen nötig:</strong> Alle Texte, Vorlagen &amp; Übungen sind
                    sofort kopierbar.
                  </div>
                </div>

                {/* Col 2: 4 Usability-Tipps */}
                <div className="card-elevated flex flex-col justify-between gap-3 rounded-2xl border bg-card p-5">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-ink">
                      <Sparkles className="h-4 w-4" />
                      <span>2 · 4 Bedien-Tipps für ruhiges Arbeiten</span>
                    </div>
                    <h2 className="font-display text-xl font-extrabold text-foreground sm:text-2xl">
                      So klappt es sofort am Platz
                    </h2>
                    <ul className="space-y-2.5 text-sm leading-snug text-foreground/90">
                      <li>
                        <strong>Split-Screen:</strong> Links Workshop-App, rechts dein KI-Tool
                        (oder ohne Login direkt im Labor in Schritt 4.4).
                      </li>
                      <li>
                        <strong>Weg A (Datei zuerst):</strong> <code>.md</code>-Wissensdatei einmal
                        über <strong>+ / 📎</strong> anhängen — danach nur noch reine Prompts
                        kopieren.
                      </li>
                      <li>
                        <strong>Frischer Chat:</strong> Vor jeder neuen Übung <code>+ Neuer Chat</code>{" "}
                        klicken, damit alte Regeln im Fokus bleiben.
                      </li>
                      <li>
                        <strong>M365 &amp; Kopieren:</strong> Bei M365 Copilot den Schalter{" "}
                        <code>M365-Safe</code> aktivieren; dein Stand speichert automatisch lokal.
                      </li>
                    </ul>
                  </div>
                  <div className="rounded-xl border bg-muted/45 px-3 py-2 text-xs text-muted-foreground">
                    <strong>Tipp:</strong> Bei Fragen kurz Hand heben oder zu zweit auf einen Screen
                    schauen.
                  </div>
                </div>

                {/* Col 3: Obsidian-Ansicht in 30 Sekunden */}
                <div className="card-elevated flex flex-col justify-between gap-3 rounded-2xl border-2 border-brand-lime/55 bg-card p-5">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-ink">
                      <Network className="h-4 w-4" />
                      <span>3 · Obsidian-Ansicht in 30 Sekunden</span>
                    </div>
                    <h2 className="font-display text-xl font-extrabold text-foreground sm:text-2xl">
                      Selbst lesen, prüfen &amp; vernetzen
                    </h2>
                    <ul className="space-y-2.5 text-sm leading-snug text-foreground/90">
                      <li>
                        <strong>Schnellsuche (<code>Strg+K</code>):</strong> Alle{" "}
                        <strong>{data.vaultArticles.length} Dokumente</strong> sekundenschnell nach
                        Titel, Tag oder Stichwort öffnen.
                      </li>
                      <li>
                        <strong>Viel Platz zum Lesen:</strong> Seitenleisten mit den Symbolen oben
                        links/rechts einklappen — ideal für breite Tabellen.
                      </li>
                      <li>
                        <strong>Inspektor rechts (3 Tabs):</strong> <em>Graph</em> (lokal + Vollbild{" "}
                        <code>Alle {data.vaultArticles.length}</code>), <em>Links</em> (Backlinks
                        mit Textauszug) &amp; <em>Inhalt</em> (Gliederung).
                      </li>
                      <li>
                        <strong>Vor &amp; Zurück (<code>← / →</code>):</strong> Klicks auf Links
                        zurückverfolgen &amp; oben rechts zwischen Hell/Dunkel wechseln.
                      </li>
                    </ul>
                  </div>
                  <div className="rounded-xl border border-brand-lime/45 bg-secondary/45 px-3 py-2 text-xs font-medium text-foreground">
                    <strong>Ideal für den Check:</strong> Jede KI-Zahl oder Verknüpfung selbst im
                    Originaldokument nachsehen.
                  </div>
                </div>
              </div>
            ) : (
            <div className="flex flex-col items-center justify-center gap-8 lg:flex-row lg:gap-14">
            {/* Giant High-Contrast QR Frame (340-460px, ISO margin=4 quiet zone) */}
            <div className="relative max-w-full shrink-0">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-2.5 -top-2.5 h-7 w-7 rounded-tl-2xl border-l-[3px] border-t-[3px] border-brand-lime"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-2.5 -top-2.5 h-7 w-7 rounded-tr-2xl border-r-[3px] border-t-[3px] border-brand-lime"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2.5 -left-2.5 h-7 w-7 rounded-bl-2xl border-b-[3px] border-l-[3px] border-brand-lime"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2.5 -right-2.5 h-7 w-7 rounded-br-2xl border-b-[3px] border-r-[3px] border-brand-lime"
              />
              <div className="lime-glow rounded-3xl bg-white p-4 shadow-2xl ring-2 ring-brand-lime/50 sm:p-5">
                <QrCodeSvg
                  value={joinUrl}
                  margin={4}
                  className="w-[min(82vw,46dvh,clamp(300px,34vw,460px))]"
                />
              </div>
            </div>

            {/* Clean Join URL, LAN Controls & 3 Onboarding Steps (NO git clone clutter) */}
            <div className="min-w-0 max-w-xl flex-1 space-y-4 text-center lg:text-left 2xl:space-y-5">
              <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                <div className="inline-flex items-center gap-2 rounded-full border border-brand-lime/45 bg-brand-lime/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.1em] text-brand-ink sm:text-sm">
                  <QrCode className="h-4 w-4" />
                  {data.meta.title} · {overlay.unitLabel || data.meta.cluster}
                  {overlay.timeSlot ? ` · ${overlay.timeSlot}` : ""}
                </div>
                {overlay.roomHint && (
                  <Badge variant="lime" className="text-xs font-extrabold sm:text-sm">
                    {overlay.roomHint}
                  </Badge>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                <div
                  role="group"
                  aria-label="QR-Verbindungsmodus wählen"
                  className="inline-flex rounded-xl border bg-muted p-1 text-xs sm:text-sm"
                >
                  <HintTooltip content="Erzeugt den QR-Code für die öffentliche Online-App auf GitHub Pages — funktioniert in jedem WLAN und Mobilfunknetz.">
                    <button
                      type="button"
                      aria-pressed={qrMode === "online"}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setQrMode("online");
                        setQrModeExplicit(true);
                      }}
                      className={`rounded-lg px-3 py-1 font-bold ${
                        qrMode === "online"
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground"
                      }`}
                    >
                      GitHub Pages
                    </button>
                  </HintTooltip>
                  <HintTooltip content="Erzeugt den QR-Code für den lokalen Backup-Server im Raum-WLAN (erfordert Start mit --lan).">
                    <button
                      type="button"
                      aria-pressed={qrMode === "local"}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setQrMode("local");
                        setQrModeExplicit(true);
                      }}
                      className={`rounded-lg px-3 py-1 font-bold ${
                        qrMode === "local"
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground"
                      }`}
                    >
                      Lokal / Offline-LAN
                    </button>
                  </HintTooltip>
                </div>
              </div>

              <h1 className="font-display text-[clamp(2rem,3.5vw,3.5rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground">
                Scannen &amp; direkt starten
              </h1>

              {/* Primary Join URL */}
              <div className="card-elevated flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3.5">
                <span className="wrap-safe font-mono text-base font-bold text-brand-ink sm:text-xl">
                  {joinUrl}
                </span>
                <CopyButton text={joinUrl} label="URL" />
              </div>

              {/* Loopback Warning Banner + NIC Selector + Custom LAN URL Override in local mode */}
              {qrMode === "local" && (
                <div className="space-y-3 text-left">
                  {lanOptions.length > 0 && (
                    <label className="block space-y-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Netzwerk-Adapter (LAN-IP)
                      </span>
                      <select
                        aria-label="Netzwerk-Adapter (LAN-IP) wählen"
                        value={effectiveSelectedLanUrl}
                        onChange={(e) => {
                          e.currentTarget.blur();
                          setSelectedLanUrl(e.target.value);
                        }}
                        className="h-9 w-full rounded-lg border bg-card px-2.5 font-mono text-xs font-semibold text-foreground"
                      >
                        {lanOptions.map((opt) => (
                          <option key={opt.url} value={opt.url}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {isLoopbackLanUrl && (
                    <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-500 bg-amber-500/15 p-4 text-sm font-medium text-foreground sm:text-base">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
                      <div>
                        <strong className="font-bold">Loopback-Adresse aktiv:</strong> Smartphones und andere Laptops können{" "}
                        <code className="rounded bg-card px-1.5 py-0.5 font-mono text-xs">127.0.0.1</code> /{" "}
                        <code className="rounded bg-card px-1.5 py-0.5 font-mono text-xs">localhost</code> nicht scannen. Starte lokal mit{" "}
                        <code className="rounded bg-card px-1.5 py-0.5 font-mono text-xs">
                          start-beamer.bat --lan
                        </code>{" "}
                        (bzw. <code className="rounded bg-card px-1.5 py-0.5 font-mono text-xs">./start-beamer.sh --lan</code>) oder trage unten eure Raum-IP ein.
                      </div>
                    </div>
                  )}
                  <label className="block space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Benutzerdefinierte LAN-URL (optional)
                    </span>
                    <Input
                      value={customLanUrl}
                      onChange={(e) => setCustomLanUrl(e.target.value)}
                      placeholder={defaultLocalJoinUrl}
                      className="font-mono text-sm"
                    />
                  </label>
                </div>
              )}

              {/* 3 Onboarding Cards */}
              <div className="grid gap-3 text-left sm:grid-cols-3">
                {[
                  {
                    n: "01",
                    t: "QR scannen, Ziel (5 Pfade) & Werkzeug wählen — Split-Screen öffnen",
                  },
                  {
                    n: "02",
                    t: `Obsidian-Reader (${data.vaultArticles.length} Dok.) & 3-Wege-RAG live testen`,
                  },
                  {
                    n: "03",
                    t: `${phaseGroupMins.total} Min. · Aha-Kern + Ziel-Labor + Qualitäts-Check`,
                  },
                ].map((st) => (
                  <div key={st.n} className="card-elevated rounded-xl border bg-card/90 p-3.5">
                    <div className="num-tabular font-mono text-xs font-bold text-brand-ink">
                      {st.n}
                    </div>
                    <div className="mt-1 text-sm font-semibold leading-snug text-foreground sm:text-base">
                      {st.t}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            </div>
            )}
          </motion.div>
        )}

        {/* MODE 4: OUTRO / DEBRIEF & PROMPT BATTLE SHOWDOWN */}
        {stageMode === "outro" && (
          <motion.div
            key="mode-outro"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.12 }}
            className="relative z-10 mx-auto flex w-full max-w-[1240px] flex-1 flex-col justify-between gap-3 2xl:gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 rounded-full border border-brand-lime/45 bg-brand-lime/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.1em] text-brand-ink sm:text-sm">
                    <Hand className="h-3.5 w-3.5" />
                    Moderierter Abschluss · {overlay.unitLabel || data.meta.cluster}
                  </div>
                  {overlay.roomHint && (
                    <Badge variant="outline" className="text-xs font-bold sm:text-sm">
                      {overlay.roomHint}
                    </Badge>
                  )}
                </div>
                <h1 className="font-display text-[clamp(1.85rem,3.2vw,3.1rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-foreground">
                  {outroView === "battle"
                    ? "Side-by-Side Prompt Battle & Hallucination Bounty"
                    : "Was nehmt ihr in den Montagmorgen mit?"}
                </h1>
              </div>

              {/* Showdown Toggle */}
              <div
                role="group"
                aria-label="Outro-Ansicht wählen"
                className="inline-flex rounded-xl border bg-muted p-1"
              >
                <HintTooltip content="Zeigt die gemeinsamen Leitfragen für die Abschlussrunde und den Transfer in den Montagmorgen.">
                  <button
                    type="button"
                    aria-pressed={outroView === "debrief"}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setOutroView("debrief");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-bold transition-colors ${
                      outroView === "debrief"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Hand className="h-4 w-4 text-brand-ink" />
                    <span>Abschlussrunde</span>
                  </button>
                </HintTooltip>
                <HintTooltip content="Optionaler Side-by-Side-Vergleich zweier KI-Antworten aus dem Publikum inkl. Halluzinations-Check.">
                  <button
                    type="button"
                    aria-pressed={outroView === "battle"}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setOutroView("battle");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-bold transition-colors ${
                      outroView === "battle"
                        ? "bg-brand-lime text-brand-obsidian shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Swords className="h-4 w-4" />
                    <span>Optional: Beispiel-Vergleich</span>
                  </button>
                </HintTooltip>
              </div>
            </div>

            {outroView === "battle" ? (
              <Suspense
                fallback={
                  <div className="flex flex-1 items-center justify-center text-base text-muted-foreground">
                    Prompt-Battle wird geladen…
                  </div>
                }
              >
                <LazyPromptBattleView
                  moduleId={moduleId}
                  hallucinationPrompt={
                    normalizeLiveFacilitatorConfig(data.liveFacilitatorConfig).hallucinationBounty
                      ?.prompt
                  }
                />
              </Suspense>
            ) : (
              <>
                {/* 3 Moderated Hand-Raise Debrief Prompts (W³) */}
                <div className="grid gap-3 md:grid-cols-3 2xl:gap-4">
                  {outroPrompts.map((item) => (
                    <div
                      key={item.num}
                      className="card-elevated flex flex-col justify-between rounded-2xl border border-t-4 border-t-brand-lime bg-card p-4 2xl:p-5"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="num-tabular font-mono text-2xl font-extrabold text-brand-ink">
                            {item.num}
                          </span>
                          <Badge variant="lime" className="text-xs sm:text-sm">
                            {item.title}
                          </Badge>
                        </div>
                        <p className="text-[clamp(1.15rem,1.45vw,1.45rem)] font-semibold leading-snug text-foreground">
                          {item.prompt}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 3 Key Take-aways */}
                <div className="grid gap-3 md:grid-cols-3 2xl:gap-4">
                  {outroTakeaways.map((tk) => (
                    <div
                      key={tk.title}
                      className="flex items-start gap-3 rounded-2xl border bg-muted/55 p-3 2xl:p-4"
                    >
                      <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700 dark:text-emerald-400" />
                      <div>
                        <h2 className="font-display text-lg font-bold text-foreground sm:text-xl">
                          {tk.title}
                        </h2>
                        <p className="mt-1 text-base font-medium leading-snug text-muted-foreground">
                          {tk.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Unit-Programm / Ausblick Banner */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-brand-lime bg-brand-lime/15 px-5 py-3 2xl:gap-4 2xl:px-6 2xl:py-4">
                  <div className="flex items-center gap-3">
                    <Compass className="h-7 w-7 shrink-0 text-brand-ink" />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-[0.1em] text-brand-ink sm:text-sm">
                        Ausblick{overlay.roomHint ? ` · ${overlay.roomHint}` : ""}
                      </div>
                      <div className="font-display text-xl font-extrabold text-foreground sm:text-2xl">
                        {overlay.outroBanner ||
                          data.eventOverlay?.outroBanner ||
                          DEFAULT_NEUTRAL_OUTRO_BANNER}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="gap-1.5 bg-card px-3 py-1.5 text-sm font-bold">
                      <Flame className="h-4 w-4 text-brand-ink" />
                      <span>Stunde 1 von 10</span>
                    </Badge>
                    <Badge variant="lime" className="px-4 py-1.5 text-sm font-extrabold">
                      {data.transferBridge.length}-Rollen Transfer-Brücke aktiv
                    </Badge>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </main>

      {/* Blank Screen Overlay (B or .) */}
      {blankScreen && (
        <div
          role="dialog"
          aria-label="Fokus-Pause (Blank Screen)"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background/98 p-8 text-center backdrop-blur-md"
        >
          <EyeOff className="h-12 w-12 text-brand-ink" />
          <div className="space-y-2">
            <h2 className="font-display text-3xl font-extrabold text-foreground sm:text-5xl">
              Kurze Fokus-Pause
            </h2>
            <p className="text-lg font-medium text-muted-foreground sm:text-xl">
              Blick nach vorn — weiter geht’s in wenigen Sekunden
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={(e) => {
              e.currentTarget.blur();
              setBlankScreen(false);
            }}
            className="gap-2 font-bold"
          >
            <Eye className="h-5 w-5" />
            <span>Bühne wieder zeigen (B / .)</span>
          </Button>
        </div>
      )}

      {/* Optional Speaker Notes Cue Bar (P) */}
      {speakerNotesOpen && (
        <aside
          data-testid="beamer-speaker-notes"
          className="border-t border-brand-lime/50 bg-secondary/40 px-4 py-2.5 text-sm lg:px-6"
        >
          <div className="mx-auto flex max-w-[1260px] flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <div className="font-bold uppercase tracking-wider text-brand-ink">
                Moderation-Hinweis ({STAGE_MODE_LABELS[stageMode]} · Phase {activePhase.number})
              </div>
              <p className="text-foreground">
                {stageMode === "warmup"
                  ? "Optionales Warm-Up: Kontext-Effekt kurz einordnen und die 3 Aussagen per Handzeichen abfragen (oder direkt zu Demo wechseln)."
                  : stageMode === "stage"
                    ? `Kernaussage: „${activePhase.keyTakeaway}“ · Danach Timer starten oder Lösung einblenden.`
                    : stageMode === "demo"
                      ? `Aktiver Tab: ${DEMO_TAB_LABELS[demoTab]} · Mit Klick oder Leertaste schrittweise aufdecken.`
                      : stageMode === "qr"
                        ? "Alle öffnen den Link am Laptop (App links, eigenes KI-Tool rechts) und wählen Ziel + Werkzeug."
                        : "Kurze Abschlussrunde: 2–3 Ergebnisse zeigen, was nehmen wir mit? (Optional: Beispiel-Vergleich oben rechts)."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.currentTarget.blur();
                  openPresenterWindow(presenterHref);
                }}
              >
                <Monitor className="mr-1.5 h-4 w-4" />
                Presenter-Konsole
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setSpeakerNotesOpen(false);
                }}
              >
                Schließen (P)
              </Button>
            </div>
          </div>
        </aside>
      )}

      {/* Bottom Timeline & Shortcut Bar (10m legible, zero clipping at 1107px) */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t bg-card/90 px-3 py-1.5 text-sm text-muted-foreground lg:px-5 2xl:py-2.5">
        <div className="no-scrollbar flex min-w-0 flex-1 flex-wrap items-center gap-1 overflow-x-auto">
          {scaledPhases.map((p, idx) => {
            const active = idx === phaseIdx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  goPhase(idx);
                  setStageMode("stage");
                }}
                className={`shrink-0 whitespace-nowrap rounded-lg px-2 py-1 text-left text-xs font-semibold transition-colors xl:px-2.5 xl:text-sm ${
                  active
                    ? "bg-brand-lime text-brand-obsidian"
                    : "hover:bg-muted hover:text-foreground"
                }`}
              >
                <span className="num-tabular mr-1 font-mono">{p.number}. </span>
                {p.title}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              setShortcutsOpen(true);
            }}
            className="hidden font-mono text-xs hover:text-foreground xl:inline"
          >
            0–4 Modi · B Pause · T Licht/Dunkel · M Gong · P Notizen · ? Kürzel
          </button>
          <span className="num-tabular font-mono text-base font-bold text-foreground">
            {nowClock}
          </span>
        </div>
      </footer>

      {/* Verified Solution Dialog (S) */}
      <Dialog open={solutionOpen} onOpenChange={setSolutionOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
              <span>Verifizierte Lösung · Testfrage {activeQuestion.number}</span>
            </DialogTitle>
            <DialogDescription className="text-base font-medium text-foreground">
              „{activeQuestion.question}“
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-xl border bg-muted/45 p-4 text-base leading-relaxed text-foreground">
              {renderInlineCode(activeQuestion.solutionSummary)}
            </div>

            {activeQuestion.webChatSolution && (
              <div className="flex items-start gap-2.5 rounded-xl border border-brand-lime/40 bg-secondary/35 p-3.5 text-sm font-medium text-foreground">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-ink" />
                <span>{renderInlineCode(activeQuestion.webChatSolution)}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Quellen:
              </span>
              {activeQuestion.targetDocs.length > 0 ? (
                activeQuestion.targetDocs.map((doc) => (
                  <Badge key={doc} variant="secondary" className="font-mono text-xs">
                    {doc}
                  </Badge>
                ))
              ) : (
                <Badge variant="danger">
                  0 Treffer in {data.vaultArticles.length} Dateien (Negativtest)
                </Badge>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Live-Session Overlay Settings Dialog (persisted via beamerSync.ts) */}
      <Dialog open={overlayOpen} onOpenChange={setOverlayOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Settings2 className="h-5 w-5 text-brand-ink" />
              <span>Session-Overlay für diesen Termin</span>
            </DialogTitle>
            <DialogDescription>
              Passt Cluster-Name, Zeitfenster, Raum und Dauer-Preset dauerhaft in diesem Browser an (verändert keine Repo-Dateien).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-sm">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-muted-foreground">Cluster / Gruppe</span>
              <Input
                value={overlay.unitLabel || ""}
                onChange={(e) => updateOverlay({ unitLabel: e.target.value })}
                placeholder={data.meta.cluster}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-muted-foreground">Zeitfenster</span>
              <Input
                value={overlay.timeSlot || ""}
                onChange={(e) => updateOverlay({ timeSlot: e.target.value })}
                placeholder={data.meta.timeSlot}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-muted-foreground">
                Raum / Call-Hinweis (optional)
              </span>
              <Input
                value={overlay.roomHint || ""}
                onChange={(e) => updateOverlay({ roomHint: e.target.value })}
                placeholder="z. B. Raum Mannheim / Teams-Link"
              />
            </label>
            <div className="space-y-1">
              <span className="text-xs font-semibold text-muted-foreground">
                Dauer-Preset (skaliert alle Timer proportional)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[30, 45, 60, 90].map((minVal) => (
                  <button
                    key={minVal}
                    type="button"
                    aria-pressed={durationPreset === minVal}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      applyDurationPreset(minVal);
                    }}
                    className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                      durationPreset === minVal
                        ? "border-brand-lime bg-secondary/70 text-foreground"
                        : "bg-muted/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {minVal} Min.
                  </button>
                ))}
              </div>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-muted-foreground">
                Abschluss-Banner (Outro)
              </span>
              <Input
                value={overlay.outroBanner || ""}
                onChange={(e) => updateOverlay({ outroBanner: e.target.value })}
                placeholder={data.eventOverlay?.outroBanner || DEFAULT_NEUTRAL_OUTRO_BANNER}
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    const defaults: EventOverlaySpec = {
                      unitLabel: data.eventOverlay?.unitLabel || data.meta.cluster,
                      timeSlot: data.eventOverlay?.timeSlot || data.meta.timeSlot,
                      outroBanner:
                        data.eventOverlay?.outroBanner || DEFAULT_NEUTRAL_OUTRO_BANNER,
                      roomHint: data.eventOverlay?.roomHint || "",
                    };
                    setOverlay(defaults);
                    applyDurationPreset(baseTotalDuration);
                  }}
                >
                  Zurücksetzen
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    resetSession();
                    setOverlayOpen(false);
                  }}
                >
                  Session neu starten
                </Button>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setOverlayOpen(false);
                }}
              >
                Übernehmen
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Keyboard Shortcut Cheat-Sheet Modal (?) */}
      <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
        <DialogContent className="max-w-lg" data-testid="beamer-shortcuts-dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <HelpCircle className="h-5 w-5 text-brand-ink" />
              <span>Trainer-Bühne · Alle Tastenkürzel</span>
            </DialogTitle>
            <DialogDescription>
              Schnellsteuerung für Bühne &amp; Funk-Clicker — ohne Maus zwischen Warm-Up, Demo, Timer und QR wechseln.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              ["0 / 1 / 2 / 3 / 4", "Warm-Up / Stage / Demo / QR / Outro"],
              ["Shift + 1..6", "Direkt zu Demo-Tab 1–6 (inkl. Live-Check)"],
              ["Space", "Timer Start/Pause (Stage) oder Schritt aufdecken (Demo)"],
              ["N / PageDown / PageUp", "Demo-Schritte vor/zurück · Stage-Phasen (in 0/3/4 gesperrt)"],
              ["← / →", "Phasen wechseln (Stage) bzw. Demo-Tabs & Methoden"],
              ["+ / - / R", "+1 Min. / -1 Min. / Reset (2× bei Lauf)"],
              ["B / . · S · P", "Blank Screen / Lösung (Stage) / Notizen"],
              ["T / M / F", "Hell-Dunkel / Gong stumm·aktiv / Vollbild"],
            ].map(([key, desc]) => (
              <div key={key} className="rounded-lg border bg-muted/35 p-2.5">
                <div className="font-mono font-bold text-brand-ink">{key}</div>
                <div className="mt-0.5 text-muted-foreground">{desc}</div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
