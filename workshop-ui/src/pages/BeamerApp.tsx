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
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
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
  Settings,
  Settings2,
  ShieldCheck,
  Sparkles,
  Sun,
  Swords,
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
  STORY_STEP_ORDER,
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
const EXTRA_DEMO_TABS: { id: Exclude<DemoSubTab, "stages">; label: string; hotkey: string; tip: string }[] = [
  {
    id: "methods",
    label: "4 Prompt-Methoden",
    hotkey: "Shift+2",
    tip: "Zeigt Zero-Shot, CO-STAR, Few-Shot und RISEN im direkten Vorher/Nachher-Vergleich.",
  },
  {
    id: "layers",
    label: "5 Ebenen",
    hotkey: "Shift+3",
    tip: "Architektur-Überblick: Modell, Prompt, Regeln/Skills, Wissensbasis und Werkzeug-Anbindung.",
  },
  {
    id: "graph",
    label: "Wissens-Graph",
    hotkey: "Shift+4",
    tip: "Interaktives Netz aller Artikel und [[Querverweise]] in Großbild-Ansicht.",
  },
  {
    id: "mcp",
    label: "MCP-Fluss",
    hotkey: "Shift+5",
    tip: "Animierter Datenfluss zwischen KI-Client und lokalem Wissens-Werkzeug.",
  },
  {
    id: "live",
    label: "Live-Check",
    hotkey: "Shift+6",
    tip: "Echter Faktenprüfer für Fragen direkt aus dem Publikum — markiert Belege und Lücken live.",
  },
];

const DEFAULT_RAG_SLUGS = [
  { slug: "anemonenfische", note: "Start · [[anemonenfische]]: Geringer Sialinsäure-Anteil schützt vor Nesselzellen" },
  { slug: "seeanemonen", note: "Sprung 1/5 · [[seeanemonen]]: 7 von 10 Symbioseanemonen in Stichodactylidae" },
  { slug: "symbiose", note: "Sprung 2/5 · [[symbiose]]: Ektosymbiose (Clownfisch) vs. Endosymbiose (Koralle)" },
  { slug: "steinkorallen", note: "Sprung 3/5 · [[steinkorallen]]: Riffbildung bei 20–29 °C mit Zooxanthellen" },
  { slug: "korallenbleiche", note: "Sprung 4/5 · [[korallenbleiche]]: Ab ~29 °C Abstoßung, Tod binnen ~8 Wochen" },
  { slug: "korallenriff", note: "Sprung 5/5 · [[korallenriff]]: Synthese komplett · 70–90 % Wellenschutz" },
];

const STORY_STEP_META: Record<BeamerStageMode, { num: string; label: string; tip: string }> = {
  qr: {
    num: "1",
    label: "Ankommen",
    tip: "QR-Code & Beitritt plus Kurz-Überblick (Taste 1).",
  },
  warmup: {
    num: "2",
    label: "Warm-Up",
    tip: "90-Sekunden-Ratespiel (2 Wahrheiten & 1 KI-Lüge) als Einstieg (Taste 2 / 0).",
  },
  demo: {
    num: "3",
    label: "Demo",
    tip: "Keynote-Demo: Stufe 1 → 2 → 3 & Zusatz-Demos (Taste 3).",
  },
  stage: {
    num: "4",
    label: "Sprint",
    tip: "Hands-On Sprint Dashboard mit Etappen-Timer, 5 Zielen & Ecken-QR (Taste 4).",
  },
  outro: {
    num: "5",
    label: "Abschluss",
    tip: "Gemeinsame Abschlussrunde & Montagmorgen-Transfer (Taste 5).",
  },
};

const STAGE_MODE_LABELS: Record<BeamerStageMode, string> = {
  qr: "1 · Ankommen",
  warmup: "2 · Warm-Up",
  demo: "3 · Demo",
  stage: "4 · Sprint",
  outro: "5 · Abschluss",
};

const ROOM_MODE_BADGES: Record<BeamerStageMode, string> = {
  qr: "ANKOMMEN · Link öffnen, dann kurz nach vorn schauen",
  warmup: "🎯 WARM-UP · 90 Sek. kurz mitraten",
  demo: "👀 ZUSCHAUEN · Blick nach vorn (7 Min.)",
  stage: "💻 SELBST MACHEN · Euer Bildschirm: Schritt 01 → 04 (eigenes Tempo)",
  outro: "💬 GEMEINSAM · Laptops kurz ruhen lassen (10 Min.)",
};

const FOOTER_AUDIENCE_CUES: Record<BeamerStageMode, string> = {
  qr: "Euer Bildschirm: Link öffnen, Ziel (5 Pfade) & Werkzeug wählen",
  warmup: "Euer Bildschirm: Kurz nach vorn schauen — gleich starten wir gemeinsam",
  demo: "Euer Bildschirm: Blick nach vorn — Regeln & Quellen-Check im Vergleich",
  stage: "Euer Bildschirm: Schritt 01 → 04 im eigenen Tempo + Qualitäts-Check 4.1",
  outro: "Euer Bildschirm: Kapitel 4.3 Spickzettel sichern („Alles kopieren“ / .md)",
};

const DEMO_TAB_LABELS: Record<DemoSubTab, string> = {
  stages: "Stufe 1 → 2 → 3",
  methods: "4 Prompt-Methoden",
  layers: "5 Ebenen",
  graph: "Wissens-Graph",
  mcp: "MCP-Fluss",
  live: "Live-Check",
};

const SPRINT_GOALS = [
  { id: "prompting", label: "1 · Prompten", detail: "CO-STAR, RISEN & Fangfrage" },
  { id: "app-building", label: "2 · App bauen", detail: "Vom Zielbild zum Prototyp" },
  { id: "presentations", label: "3 · Präsentation", detail: "Klare Story & Folienstruktur" },
  { id: "everyday-ai", label: "4 · KI im Alltag", detail: "E-Mail, Protokoll & Briefing" },
  { id: "rag", label: "5 · RAG & Wissensbasis", detail: "Suche, Vektor, Graph & Zitate", highlight: true },
];

const GOLDEN_RULES = [
  {
    title: "Split-Screen",
    detail: "Links Workshop-App, rechts KI-Chat (oder Labor 4.4)",
  },
  {
    title: "Weg A: .md einmal",
    detail: "Wissensdatei per + / 📎 anhängen, dann nur Prompts",
  },
  {
    title: "+ Neuer Chat",
    detail: "Vor jeder neuen Übung frischen Chat starten",
  },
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
    <div className="space-y-2.5">
      {blocks.map((blk, bIdx) => {
        if (blk.kind === "table") {
          return (
            <div key={bIdx} className="overflow-x-auto rounded-xl border bg-card">
              <table className="w-full border-collapse text-left text-[clamp(0.95rem,1.15vw,1.18rem)]">
                <thead>
                  <tr className="border-b bg-muted/70">
                    {blk.headers.map((h, hIdx) => (
                      <th key={hIdx} className="px-3 py-2 font-display font-bold text-foreground">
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
                          className={`px-3 py-2 align-top leading-snug ${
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
            className="whitespace-pre-wrap break-words font-sans text-[clamp(1rem,1.25vw,1.3rem)] font-medium leading-snug text-foreground"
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

function cleanLayerLabel(label: string): string {
  return label.replace(/Harness\s*\(Skills\s*\+\s*Guardrails\)/i, "Regeln & Skills");
}

export function BeamerApp({ moduleId = DEFAULT_MODULE_ID }: { moduleId?: string }) {
  const [data, setData] = useState<WorkshopDataset | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const pendingModuleSwitchRef = useRef<{ targetModuleId: string; stageMode: BeamerStageMode } | null>(
    null
  );

  const handleModuleSwitch = useCallback(
    (nextId: string, currentStageMode: BeamerStageMode) => {
      if (!nextId || nextId === moduleId) return;
      pendingModuleSwitchRef.current = { targetModuleId: nextId, stageMode: currentStageMode };
      window.location.hash =
        nextId === DEFAULT_MODULE_ID ? "#/beamer" : `#/m/${nextId}/beamer`;
    },
    [moduleId]
  );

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

  const preservedStageMode =
    pendingModuleSwitchRef.current?.targetModuleId === moduleId
      ? pendingModuleSwitchRef.current.stageMode
      : undefined;

  return (
    <BeamerAppInner
      key={moduleId}
      data={data}
      moduleId={moduleId}
      preservedStageMode={preservedStageMode}
      onSwitchModule={handleModuleSwitch}
    />
  );
}

function BeamerAppInner({
  data,
  moduleId,
  preservedStageMode,
  onSwitchModule,
}: {
  data: WorkshopDataset;
  moduleId: string;
  preservedStageMode?: BeamerStageMode;
  onSwitchModule: (nextId: string, currentStageMode: BeamerStageMode) => void;
}) {
  const prefersReduced = useReducedMotion();
  const persistedInit = useMemo(() => readPersistedBeamerState(moduleId), [moduleId]);
  const isFinance = moduleId === "context-engineering-projekt";

  const [darkBeamer, setDarkBeamer] = useState<boolean>(() => Boolean(persistedInit?.darkBeamer));
  const [stageMode, setStageMode] = useState<BeamerStageMode>(() => {
    if (preservedStageMode && STORY_STEP_ORDER.includes(preservedStageMode)) {
      return preservedStageMode;
    }
    if (persistedInit?.stageMode && STORY_STEP_ORDER.includes(persistedInit.stageMode)) {
      return persistedInit.stageMode;
    }
    return "qr";
  });
  const [blankScreen, setBlankScreen] = useState<boolean>(
    () => Boolean(persistedInit?.blankScreen)
  );
  const [helpBannerVisible, setHelpBannerVisible] = useState<boolean>(
    () => Boolean(persistedInit?.helpBannerVisible)
  );

  const [overlayOpen, setOverlayOpen] = useState<boolean>(false);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  const [speakerNotesOpen, setSpeakerNotesOpen] = useState<boolean>(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState<boolean>(false);
  const [demoExtrasOpen, setDemoExtrasOpen] = useState<boolean>(false);

  const toolsMenuRef = useRef<HTMLDivElement | null>(null);
  const demoExtrasRef = useRef<HTMLDivElement | null>(null);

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

  // Close header settings & demo extras popovers on outside click
  useEffect(() => {
    if (!toolsMenuOpen && !demoExtrasOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (toolsMenuOpen && toolsMenuRef.current && target && !toolsMenuRef.current.contains(target)) {
        setToolsMenuOpen(false);
      }
      if (demoExtrasOpen && demoExtrasRef.current && target && !demoExtrasRef.current.contains(target)) {
        setDemoExtrasOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [demoExtrasOpen, toolsMenuOpen]);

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

  // Keep soundFx mute state synchronized with persisted/synced audioMuted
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
    setStageMode("qr");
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
    setToolsMenuOpen(false);
    setDemoExtrasOpen(false);
    setSpeakerNotesOpen(false);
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

  const enterDemoDefault = useCallback(() => {
    setStageMode("demo");
    setDemoTab("stages");
    setDemoQuestionKey("q3");
    setDemoRevealStep(0);
    setDemoExtrasOpen(false);
  }, []);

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

  const handleStepNext = useCallback(() => {
    if (stageMode === "qr") {
      setStageMode("warmup");
      return;
    }
    if (stageMode === "warmup") {
      enterDemoDefault();
      return;
    }
    if (stageMode === "demo") {
      if (demoTab === "stages") {
        if (demoRevealStep < 3) {
          setDemoRevealStep((prev) => Math.min(3, prev + 1));
          return;
        }
        if (demoQuestionKey === "q3") {
          setDemoQuestionKey("q4");
          setDemoRevealStep(0);
          return;
        }
        setStageMode("stage");
        return;
      }
      if (demoTab === "methods") {
        if (!methodSpotlightRevealed) {
          setMethodSpotlightRevealed(true);
          return;
        }
        if (spotlightMethodIdx < Math.max(1, data.promptMethods.length) - 1) {
          setSpotlightMethodIdx((prev) => prev + 1);
          setMethodSpotlightRevealed(false);
          return;
        }
        setStageMode("stage");
        return;
      }
      if (demoTab === "layers") {
        if (layerRevealCount < data.architectureLayers.length) {
          setLayerRevealCount((prev) => prev + 1);
          return;
        }
        setStageMode("stage");
        return;
      }
      if (demoTab === "graph") {
        if (graphWalkIdx === null) {
          setGraphWalkIdx(0);
          return;
        }
        if (graphWalkIdx < ragWalkSteps.length - 1) {
          setGraphWalkIdx((prev) => (prev === null ? 0 : prev + 1));
          return;
        }
        setStageMode("stage");
        return;
      }
      setStageMode("stage");
      return;
    }
    if (stageMode === "stage") {
      setStageMode("outro");
    }
  }, [
    data.architectureLayers.length,
    data.promptMethods.length,
    demoQuestionKey,
    demoRevealStep,
    demoTab,
    enterDemoDefault,
    graphWalkIdx,
    layerRevealCount,
    methodSpotlightRevealed,
    ragWalkSteps.length,
    spotlightMethodIdx,
    stageMode,
  ]);

  const handleStepPrev = useCallback(() => {
    if (stageMode === "outro") {
      setStageMode("stage");
      return;
    }
    if (stageMode === "stage") {
      setStageMode("demo");
      return;
    }
    if (stageMode === "demo") {
      if (demoTab === "stages") {
        if (demoRevealStep > 0) {
          setDemoRevealStep((prev) => Math.max(0, prev - 1));
          return;
        }
        if (demoQuestionKey === "q4") {
          setDemoQuestionKey("q3");
          setDemoRevealStep(3);
          return;
        }
        setStageMode("warmup");
        return;
      }
      if (demoTab === "methods") {
        if (methodSpotlightRevealed) {
          setMethodSpotlightRevealed(false);
          return;
        }
        if (spotlightMethodIdx > 0) {
          setSpotlightMethodIdx((prev) => prev - 1);
          return;
        }
        setStageMode("warmup");
        return;
      }
      if (demoTab === "layers") {
        if (layerRevealCount > 1) {
          setLayerRevealCount((prev) => prev - 1);
          return;
        }
        setStageMode("warmup");
        return;
      }
      if (demoTab === "graph") {
        if (graphWalkIdx !== null && graphWalkIdx > 0) {
          setGraphWalkIdx((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
          return;
        }
        if (graphWalkIdx === 0) {
          setGraphWalkIdx(null);
          return;
        }
        setStageMode("warmup");
        return;
      }
      setStageMode("warmup");
      return;
    }
    if (stageMode === "warmup") {
      setStageMode("qr");
    }
  }, [
    demoQuestionKey,
    demoRevealStep,
    demoTab,
    graphWalkIdx,
    layerRevealCount,
    methodSpotlightRevealed,
    spotlightMethodIdx,
    stageMode,
  ]);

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
      case "STEP_NEXT":
        handleStepNext();
        break;
      case "STEP_PREV":
        handleStepPrev();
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
          onSwitchModule(msg.payload.moduleId, stageMode);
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

      if (e.key === "Escape" && (toolsMenuOpen || demoExtrasOpen)) {
        e.preventDefault();
        setToolsMenuOpen(false);
        setDemoExtrasOpen(false);
        return;
      }

      if (e.shiftKey && e.code.startsWith("Digit")) {
        const idx = Number(e.code.replace("Digit", "")) - 1;
        if (idx >= 0 && idx < DEMO_TAB_ORDER.length) {
          e.preventDefault();
          setStageMode("demo");
          setDemoTab(DEMO_TAB_ORDER[idx]);
          setDemoExtrasOpen(false);
          return;
        }
      }

      if (e.key === "0") {
        setStageMode("warmup");
      } else if (e.key === "1") {
        setStageMode("qr");
      } else if (e.key === "2") {
        setStageMode("warmup");
      } else if (e.key === "3") {
        setStageMode("demo");
      } else if (e.key === "4") {
        setStageMode("stage");
      } else if (e.key === "5") {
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
    demoExtrasOpen,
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
    toolsMenuOpen,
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

  const activeMethod =
    data.promptMethods[spotlightMethodIdx % Math.max(1, data.promptMethods.length)] ||
    data.promptMethods[0];

  const isMethodBadgeDuplicate = Boolean(
    activeMethod &&
      activeMethod.name
        .split("(")[0]
        .trim()
        .toLowerCase()
        .includes(activeMethod.badge.trim().toLowerCase())
  );

  const activeExtraDemo = EXTRA_DEMO_TABS.find((t) => t.id === demoTab);
  const currentStoryIdx = STORY_STEP_ORDER.indexOf(stageMode);
  const isAtStoryStart = currentStoryIdx <= 0;
  const isAtStoryEnd =
    stageMode === "outro" && currentStoryIdx === STORY_STEP_ORDER.length - 1;

  const sprintCheckpointIdx =
    isValidatorMilestone || remainingPct <= 30
      ? 2
      : elapsedPct >= 33 || phaseIdx >= 2
        ? 1
        : 0;

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background text-foreground">
      {/* Slim 1-Line Projector Header */}
      <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-card/90 px-3 backdrop-blur-md sm:px-4 2xl:px-6">
        {/* Left: Brand + Full-Text Module Switcher */}
        <div className="flex min-w-0 shrink-0 items-center gap-2">
          <Virtual7Logo compact className="shrink-0 text-foreground" />
          <span
            data-testid="beamer-mobile-module-pill"
            className="inline-flex max-w-[165px] items-center gap-1 truncate rounded-md border bg-muted/60 px-2 py-0.5 text-[11px] font-semibold text-foreground sm:hidden"
          >
            <span className="font-mono text-brand-ink">[{data.level || "L1"}]</span>
            <span className="truncate">{data.meta.domainLabel || data.meta.title}</span>
          </span>
          {catalogModules.length > 1 ? (
            <div className="hidden min-w-0 items-center sm:flex">
              <select
                aria-label="Aktives Workshop-Modul wechseln"
                value={moduleId}
                onChange={(e) => {
                  e.currentTarget.blur();
                  onSwitchModule(e.target.value, stageMode);
                }}
                className="h-8 min-w-[185px] max-w-[250px] rounded-lg border bg-muted/60 px-2.5 text-xs font-semibold text-foreground sm:min-w-[205px]"
              >
                {catalogModules.map((m) => (
                  <option key={m.id} value={m.id}>
                    [{m.level}] {m.domainLabel || m.title} ({m.articleCount})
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

        {/* Center: Chronological 5-Step Storyline (1 Ankommen -> 5 Abschluss) */}
        <nav
          aria-label="Trainer-Bühne Modi"
          className="no-scrollbar inline-flex min-w-0 items-center gap-1 overflow-x-auto rounded-xl border bg-muted/85 p-1"
        >
          {STORY_STEP_ORDER.map((modeId) => {
            const meta = STORY_STEP_META[modeId];
            const active = stageMode === modeId;
            return (
              <HintTooltip key={modeId} content={meta.tip} side="bottom">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setStageMode(modeId);
                  }}
                  className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-bold transition-colors 2xl:px-3 2xl:text-sm ${
                    active
                      ? "bg-brand-lime text-brand-obsidian shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="num-tabular mr-1 font-mono opacity-75">{meta.num}</span>
                  {meta.label}
                </button>
              </HintTooltip>
            );
          })}
        </nav>

        {/* Right: Max 4 Clean Controls (Timer Pill, Weiter ->, Konsole, Settings Popover) */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* 1. Compact Timer Pill (Play/Pause without changing stageMode!) */}
          <HintTooltip
            content={
              running
                ? `Timer pausieren (${formatMMSS(secondsLeft)})`
                : `Timer starten (${formatMMSS(secondsLeft)})`
            }
            side="bottom"
          >
            <button
              type="button"
              aria-label={running ? "Timer pausieren" : "Timer starten"}
              aria-pressed={running}
              onClick={(e) => {
                e.currentTarget.blur();
                toggleRunning();
              }}
              className={`num-tabular hidden items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold transition-colors sm:inline-flex ${
                isTimeUp || (isFinalMinute && running)
                  ? "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:text-rose-400"
                  : running
                    ? "border-brand-lime bg-brand-lime/20 text-foreground"
                    : "bg-muted/70 text-foreground hover:bg-muted"
              }`}
            >
              {running ? (
                <Pause className="h-3.5 w-3.5 text-brand-ink" />
              ) : (
                <Play className="h-3.5 w-3.5 text-brand-ink" />
              )}
              <span>{formatMMSS(secondsLeft)}</span>
              {overtimeSeconds > 0 && (
                <span className="text-rose-600 dark:text-rose-400">
                  +{formatMMSS(overtimeSeconds)}
                </span>
              )}
            </button>
          </HintTooltip>

          {/* 2. Prominent Primary Next Button */}
          <Button
            type="button"
            size="sm"
            variant="accent"
            disabled={isAtStoryEnd}
            onClick={(e) => {
              e.currentTarget.blur();
              handleStepNext();
            }}
            className="h-8 shrink-0 gap-1 whitespace-nowrap px-2.5 text-xs font-extrabold sm:px-3"
          >
            <span>{isAtStoryEnd ? "Ende" : "Weiter"}</span>
            {!isAtStoryEnd && <ArrowRight className="h-3.5 w-3.5" />}
          </Button>

          {/* 3. Presenter Console */}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.currentTarget.blur();
              openPresenterWindow(presenterHref);
            }}
            className="hidden h-8 shrink-0 gap-1 whitespace-nowrap px-2.5 text-xs font-bold lg:inline-flex"
            title="Private Dual-Screen Presenter-Konsole in neuem Fenster öffnen"
          >
            <Monitor className="h-3.5 w-3.5 text-brand-ink" />
            <span>Konsole</span>
          </Button>

          {/* 4. Consolidated Settings & Tools Popover */}
          <div ref={toolsMenuRef} className="relative">
            <Button
              type="button"
              size="icon"
              variant={toolsMenuOpen ? "accent" : "outline"}
              aria-label="Einstellungen und Werkzeuge"
              aria-expanded={toolsMenuOpen}
              aria-haspopup="menu"
              onClick={(e) => {
                e.currentTarget.blur();
                setToolsMenuOpen((v) => !v);
              }}
              className="h-8 w-8 shrink-0"
            >
              <Settings className="h-4 w-4" />
            </Button>

            {toolsMenuOpen && (
              <div
                role="dialog"
                aria-label="Einstellungen und Werkzeuge"
                className="card-elevated absolute right-0 top-10 z-50 w-80 space-y-3 rounded-2xl border bg-card p-3.5 text-xs shadow-xl"
              >
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="font-display text-sm font-extrabold text-foreground">
                    Bühnen-Werkzeuge
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    Phase {activePhase.number}/{scaledPhases.length}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant={blankScreen ? "accent" : "outline"}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setBlankScreen((v) => !v);
                      setToolsMenuOpen(false);
                    }}
                    className="h-8 justify-start gap-1.5 text-xs font-semibold"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Blank Screen (B)</span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label={darkBeamer ? "Tageslicht-Modus (T)" : "Dunkel-Modus (T)"}
                    aria-pressed={darkBeamer}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setDarkBeamer((v) => !v);
                    }}
                    className="h-8 justify-start gap-1.5 text-xs font-semibold"
                  >
                    {darkBeamer ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                    <span>{darkBeamer ? "Tageslicht (T)" : "Dunkel (T)"}</span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant={audioMuted ? "outline" : "accent"}
                    aria-pressed={!audioMuted}
                    aria-label={
                      audioMuted
                        ? "Stumm (M) — Gong einschalten"
                        : "Gong aktiv (M) — stummschalten"
                    }
                    onClick={(e) => {
                      e.currentTarget.blur();
                      handleToggleMute();
                    }}
                    className="h-8 justify-start gap-1.5 text-xs font-semibold"
                  >
                    {audioMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    <span>{audioMuted ? "Stumm (M)" : "Gong aktiv (M)"}</span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label="Gong testen"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      playTestGong();
                    }}
                    className="h-8 justify-start gap-1.5 text-xs font-semibold"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-brand-ink" />
                    <span>Gong testen</span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant={speakerNotesOpen ? "accent" : "outline"}
                    aria-pressed={speakerNotesOpen}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setSpeakerNotesOpen((v) => !v);
                      setToolsMenuOpen(false);
                    }}
                    className="h-8 justify-start gap-1.5 text-xs font-semibold"
                  >
                    <MessageSquareText className="h-3.5 w-3.5" />
                    <span>Notizen (P)</span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      toggleFullscreen();
                    }}
                    className="h-8 justify-start gap-1.5 text-xs font-semibold"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-3.5 w-3.5" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" />
                    )}
                    <span>Vollbild (F)</span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant={helpBannerVisible ? "accent" : "outline"}
                    aria-pressed={helpBannerVisible}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setHelpBannerVisible((v) => !v);
                    }}
                    className="h-8 justify-start gap-1.5 text-xs font-semibold"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>Hilfe-Banner</span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setShortcutsOpen(true);
                      setToolsMenuOpen(false);
                    }}
                    className="h-8 justify-start gap-1.5 text-xs font-semibold"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Tastenkürzel (?)</span>
                  </Button>
                </div>

                <div className="space-y-1.5 border-t pt-2.5">
                  <div className="font-semibold text-muted-foreground">
                    Zeitformat (skaliert alle Timer proportional)
                  </div>
                  <div
                    role="group"
                    aria-label="Zeitformat wählen"
                    className="grid grid-cols-4 gap-1"
                  >
                    {[30, 45, 60, 90].map((minVal) => (
                      <HintTooltip
                        key={minVal}
                        content={`Skaliert alle Workshop-Timer proportional auf ${minVal} Minuten Gesamtdauer.`}
                      >
                        <button
                          type="button"
                          aria-pressed={durationPreset === minVal}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            applyDurationPreset(minVal);
                          }}
                          className={`rounded-lg border py-1 font-mono text-xs font-bold transition-colors ${
                            durationPreset === minVal
                              ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                              : "bg-muted/40 text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {minVal}m
                        </button>
                      </HintTooltip>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 border-t pt-2.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label="Session-Overlay anpassen"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setOverlayOpen(true);
                      setToolsMenuOpen(false);
                    }}
                    className="h-8 justify-start gap-1.5 text-xs font-semibold"
                  >
                    <Settings2 className="h-3.5 w-3.5 text-brand-ink" />
                    <span>Overlay…</span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      resetSession();
                    }}
                    className="h-8 justify-start gap-1.5 border-rose-500/40 text-xs font-semibold text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Neu starten</span>
                  </Button>
                </div>

                <div className="flex items-center justify-between gap-2 border-t pt-2.5">
                  <a
                    href="#/hub"
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border bg-muted/40 px-2.5 font-semibold text-foreground transition-colors hover:bg-muted"
                  >
                    <LayoutGrid className="h-3.5 w-3.5 text-brand-ink" />
                    <span>Hub</span>
                  </a>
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
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border bg-muted/40 px-2.5 font-semibold text-foreground transition-colors hover:bg-muted"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Teilnehmer-App</span>
                  </a>
                </div>
              </div>
            )}
          </div>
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
        className={`relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden px-4 py-2 2xl:px-8 2xl:py-4 ${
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

        {/* Top Room-Mode Cue Bar (on every step) */}
        <div className="relative z-10 mx-auto mb-1.5 flex w-full max-w-[1280px] shrink-0 flex-wrap items-center justify-between gap-2">
          <div
            data-testid="beamer-room-badge"
            className="inline-flex items-center gap-2 rounded-full border border-brand-lime/55 bg-card/90 px-3 py-0.5 text-xs font-extrabold tracking-wide text-foreground shadow-sm sm:text-sm"
          >
            <span className="font-mono text-brand-ink">{STAGE_MODE_LABELS[stageMode]}</span>
            <span className="text-muted-foreground">·</span>
            <span>{ROOM_MODE_BADGES[stageMode]}</span>
          </div>

          <div className="hidden items-center gap-1.5 sm:flex">
            {overlay.unitLabel && (
              <Badge variant="outline" className="bg-card/80 text-xs font-semibold">
                {overlay.unitLabel}
              </Badge>
            )}
            {overlay.timeSlot && (
              <Badge variant="outline" className="bg-card/80 text-xs font-semibold">
                {overlay.timeSlot}
              </Badge>
            )}
            {overlay.roomHint && (
              <Badge variant="lime" className="text-xs font-extrabold">
                {overlay.roomHint}
              </Badge>
            )}
          </div>
        </div>

        {/* STEP 1: ANKOMMEN (QR JOIN & KURZ-ÜBERBLICK) */}
        {stageMode === "qr" && (
          <motion.div
            key="mode-qr"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.12 }}
            className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1280px] flex-1 flex-col justify-between gap-3 overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_30%_50%,rgba(169,194,63,0.12),transparent_60%)] p-3 sm:p-4"
          >
            {/* Top Switch: QR-Code & Beitritt vs Kurz-Überblick & Obsidian */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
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
                    className={`rounded-lg px-3 py-1 font-bold transition-colors ${
                      qrView === "qr"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    QR-Code &amp; Beitritt
                  </button>
                </HintTooltip>
                <HintTooltip content="Zeigt den knappen Kurz-Überblick: Ablauf 01 → 04, 3 Goldene Regeln & Obsidian-Workbench.">
                  <button
                    type="button"
                    data-testid="beamer-qr-tab-overview"
                    aria-pressed={qrView === "overview"}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setQrView("overview");
                    }}
                    className={`rounded-lg px-3 py-1 font-bold transition-colors ${
                      qrView === "overview"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Kurz-Überblick &amp; Obsidian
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-lime/60 bg-card px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-secondary sm:text-sm"
              >
                <BookOpen className="h-4 w-4 text-brand-ink" />
                <span>Obsidian-Reader live öffnen ({data.vaultArticles.length})</span>
                <ExternalLink className="h-3.5 w-3.5 text-brand-ink" />
              </a>
            </div>

            {qrView === "overview" ? (
              <div
                data-testid="beamer-intro-overview"
                className="grid min-h-0 flex-1 items-stretch gap-4 lg:grid-cols-3"
              >
                {/* Card 1: Wissensbasis zuerst */}
                <div className="card-elevated flex flex-col justify-between gap-3 rounded-2xl border bg-card p-5 2xl:p-7">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-ink sm:text-sm">
                      <Compass className="h-4 w-4" />
                      <span>1. Unsere Wissensbasis ({data.vaultArticles.length} Dateien)</span>
                    </div>
                    <h2 className="font-display text-2xl font-extrabold leading-tight text-foreground 2xl:text-3xl">
                      {moduleId === "context-engineering-projekt"
                        ? "72 fiktive Kernbank-Dokus"
                        : `${data.vaultArticles.length} Tierwelt-Artikel im Vault`}
                    </h2>
                    <p className="text-base font-medium leading-relaxed text-foreground/90 sm:text-lg 2xl:text-xl">
                      Jede Demo &amp; Übung prüft heute genau diese Dateien — was fehlt, muss die KI mit <code>[Nicht in Quelle]</code> ablehnen.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(moduleId === "context-engineering-projekt"
                      ? ["sla-betriebsmodell.md", "budget-kennzahlen-2026.md", "datenschutz-leitlinie.md"]
                      : ["eisbaer.md", "anemonenfische.md", "korallenriff.md"]
                    ).map((docName) => (
                      <Badge key={docName} variant="secondary" className="font-mono text-xs font-bold">
                        {docName}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Card 2: Ablauf & 3 Regeln */}
                <div className="card-elevated flex flex-col justify-between gap-3 rounded-2xl border bg-card p-5 2xl:p-7">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-ink sm:text-sm">
                      <Sparkles className="h-4 w-4" />
                      <span>2. Ablauf (01 → 04) &amp; 3 Regeln</span>
                    </div>
                    <h2 className="font-display text-2xl font-extrabold leading-tight text-foreground 2xl:text-3xl">
                      5 Ziele · Ruhig arbeiten am Platz
                    </h2>
                    <p className="text-base font-medium leading-relaxed text-foreground/90 sm:text-lg 2xl:text-xl">
                      Split-Screen öffnen · Weg A: <code>.md</code> einmal anhängen · Vor jeder neuen Übung <code>+ Neuer Chat</code>.
                    </p>
                  </div>
                  <div className="rounded-xl border bg-muted/45 px-3 py-2 text-xs font-semibold text-muted-foreground sm:text-sm">
                    Ohne KI-Login? Direkt im Browser-Labor (4.4) mitarbeiten.
                  </div>
                </div>

                {/* Card 3: Obsidian-Workbench */}
                <div className="card-elevated flex flex-col justify-between gap-3 rounded-2xl border-2 border-brand-lime/55 bg-card p-5 2xl:p-7">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-ink sm:text-sm">
                      <Network className="h-4 w-4" />
                      <span>3. Obsidian-Workbench</span>
                    </div>
                    <h2 className="font-display text-2xl font-extrabold leading-tight text-foreground 2xl:text-3xl">
                      Lesen, Graph &amp; Tabellen
                    </h2>
                    <p className="text-base font-medium leading-relaxed text-foreground/90 sm:text-lg 2xl:text-xl">
                      Taste <code>/</code> (oder <code>Alt+K</code>) öffnet die Schnellsuche · Graph zeigt Vernetzung · Leisten einklappen für breite Tabellen.
                    </p>
                  </div>
                  <div className="rounded-xl border border-brand-lime/45 bg-secondary/45 px-3 py-2 text-xs font-semibold text-foreground sm:text-sm">
                    Jede KI-Zahl selbst im Originaldokument nachsehen.
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-5 overflow-hidden lg:flex-row lg:gap-10">
                {/* High-Contrast QR Frame */}
                <div className="relative max-w-full shrink-0">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-2 -top-2 h-6 w-6 rounded-tl-2xl border-l-[3px] border-t-[3px] border-brand-lime"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-2 -top-2 h-6 w-6 rounded-tr-2xl border-r-[3px] border-t-[3px] border-brand-lime"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-2 -left-2 h-6 w-6 rounded-bl-2xl border-b-[3px] border-l-[3px] border-brand-lime"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-2 -right-2 h-6 w-6 rounded-br-2xl border-b-[3px] border-r-[3px] border-brand-lime"
                  />
                  <div className="lime-glow rounded-3xl bg-white p-3.5 shadow-2xl ring-2 ring-brand-lime/50 sm:p-4">
                    <QrCodeSvg
                      value={joinUrl}
                      margin={4}
                      className="w-[min(76vw,40dvh,clamp(250px,30vw,410px))]"
                    />
                  </div>
                </div>

                {/* Clean Join URL, LAN Controls & 3 Compact Start Tiles */}
                <div className="flex min-h-0 min-w-0 max-w-xl flex-1 flex-col justify-center gap-2.5 overflow-y-auto pr-1 text-center lg:text-left 2xl:gap-4">
                  <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                    <div className="inline-flex items-center gap-2 rounded-full border border-brand-lime/45 bg-brand-lime/15 px-3 py-0.5 text-xs font-bold uppercase tracking-[0.08em] text-brand-ink">
                      <QrCode className="h-3.5 w-3.5" />
                      <span>
                        {data.meta.title} · {overlay.unitLabel || data.meta.cluster}
                      </span>
                    </div>

                    <div
                      role="group"
                      aria-label="QR-Verbindungsmodus wählen"
                      className="inline-flex rounded-xl border bg-muted p-0.5 text-xs"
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
                          className={`rounded-lg px-2.5 py-1 font-bold ${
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
                          className={`rounded-lg px-2.5 py-1 font-bold ${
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

                  <h1 className="font-display text-[clamp(1.75rem,3vw,3rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground">
                    Scannen &amp; direkt starten
                  </h1>

                  {/* Primary Join URL */}
                  <div className="card-elevated flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-3.5 py-2.5">
                    <span className="wrap-safe font-mono text-sm font-bold text-brand-ink sm:text-base 2xl:text-lg">
                      {joinUrl}
                    </span>
                    <CopyButton text={joinUrl} label="URL" />
                  </div>

                  {/* Compact Local LAN Controls (fits 1280x720 with zero vertical overflow) */}
                  {qrMode === "local" && (
                    <div className="space-y-2 text-left">
                      <div className={`grid gap-2 ${lanOptions.length > 0 ? "sm:grid-cols-2" : ""}`}>
                        {lanOptions.length > 0 && (
                          <label className="block space-y-0.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                              Netzwerk-Adapter (LAN-IP)
                            </span>
                            <select
                              aria-label="Netzwerk-Adapter (LAN-IP) wählen"
                              value={effectiveSelectedLanUrl}
                              onChange={(e) => {
                                e.currentTarget.blur();
                                setSelectedLanUrl(e.target.value);
                              }}
                              className="h-8 w-full rounded-lg border bg-card px-2 font-mono text-xs font-semibold text-foreground"
                            >
                              {lanOptions.map((opt) => (
                                <option key={opt.url} value={opt.url}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                        <label className="block space-y-0.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            Benutzerdefinierte LAN-URL (optional)
                          </span>
                          <Input
                            value={customLanUrl}
                            onChange={(e) => setCustomLanUrl(e.target.value)}
                            placeholder={defaultLocalJoinUrl}
                            className="h-8 font-mono text-xs"
                          />
                        </label>
                      </div>
                      {isLoopbackLanUrl && (
                        <div className="flex items-start gap-2 rounded-xl border-2 border-amber-500 bg-amber-500/15 px-3 py-2 text-xs font-medium text-foreground">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
                          <span>
                            <strong className="font-bold">Loopback-Adresse aktiv:</strong>{" "}
                            <code>127.0.0.1</code> / <code>localhost</code> ist nur lokal erreichbar. Starte mit{" "}
                            <code>start-beamer.bat --lan</code> (bzw. <code>./start-beamer.sh --lan</code>) oder trage eure Raum-IP ein.
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 3 Compact Start Tiles */}
                  <div className="grid gap-2 text-left sm:grid-cols-3">
                    {[
                      {
                        n: "01 · WISSENSBASIS",
                        t:
                          moduleId === "context-engineering-projekt"
                            ? `${data.vaultArticles.length} fiktive Kernbank-Dokus (z. B. sla-betriebsmodell.md, budget-kennzahlen-2026.md)`
                            : `${data.vaultArticles.length} öffentliche Tierwelt-Artikel (z. B. eisbaer.md, korallenriff.md)`,
                      },
                      {
                        n: "02 · MITMACHEN",
                        t: "QR scannen, Ziel (5 Pfade) & Werkzeug wählen — Split-Screen öffnen",
                      },
                      {
                        n: "03 · ABLAUF",
                        t: `Erst 5 Min. Demo zuschauen — dann ${phaseGroupMins.total} Min. Paket im eigenen Tempo testen`,
                      },
                    ].map((st) => (
                      <div key={st.n} className="card-elevated rounded-xl border bg-card/90 p-2.5 2xl:p-3.5">
                        <div className="num-tabular font-mono text-[11px] font-bold text-brand-ink">
                          {st.n}
                        </div>
                        <div className="mt-0.5 text-xs font-semibold leading-snug text-foreground sm:text-sm">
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

        {/* STEP 2: WARM-UP */}
        {stageMode === "warmup" && (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Suspense
              fallback={
                <div className="flex flex-1 items-center justify-center text-base text-muted-foreground">
                  Warm-Up wird geladen…
                </div>
              }
            >
              <LazyWarmupSlide
                moduleId={moduleId}
                articleCount={data.vaultArticles.length}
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
                onJumpToDemo={enterDemoDefault}
              />
            </Suspense>
          </div>
        )}

        {/* STEP 3: DEMO (CORE STAGES + DROPDOWN FOR 5 EXTRA DEMOS) */}
        {stageMode === "demo" && (
          <motion.div
            key="mode-demo"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.12 }}
            className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1280px] flex-1 flex-col gap-2.5 overflow-hidden"
          >
            {/* Clean Demo Bar */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                {demoTab === "stages" ? (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-display text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
                      Kern-Demo: Stufe 1 → 2 → 3
                    </h1>
                    <Badge variant="outline" className="font-mono text-xs font-bold">
                      Datengrundlage:{" "}
                      {moduleId === "context-engineering-projekt"
                        ? `${data.vaultArticles.length} fiktive Kernbank-Dokus`
                        : `${data.vaultArticles.length} Tierwelt-Artikel`}
                    </Badge>
                    <a
                      href={
                        moduleId === DEFAULT_MODULE_ID
                          ? "#/vault"
                          : `#/m/${encodeURIComponent(moduleId)}/vault`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-brand-lime/55 bg-card px-2 py-0.5 text-xs font-bold text-foreground transition-colors hover:bg-secondary"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-brand-ink" />
                      <span>Obsidian ↗</span>
                    </a>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setDemoTab("stages");
                      }}
                      className="h-8 gap-1.5 font-bold"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Zurück zur Kern-Demo</span>
                    </Button>
                    <div
                      role="tab"
                      aria-selected="true"
                      className="inline-flex items-center gap-2 rounded-xl border border-brand-lime/55 bg-card px-3 py-1 text-sm font-extrabold text-foreground"
                    >
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-ink">
                        Zusatz-Demo:
                      </span>
                      <span>{activeExtraDemo?.label || DEMO_TAB_LABELS[demoTab]}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Compact Zusatz-Demos Dropdown/Popover */}
              <div ref={demoExtrasRef} className="relative">
                <Button
                  type="button"
                  size="sm"
                  variant={demoTab !== "stages" || demoExtrasOpen ? "accent" : "outline"}
                  aria-expanded={demoExtrasOpen}
                  aria-haspopup="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setDemoExtrasOpen((v) => !v);
                  }}
                  className="h-8 gap-1.5 whitespace-nowrap font-bold"
                >
                  <span>Zusatz-Demos</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </Button>

                {demoExtrasOpen && (
                  <div
                    role="tablist"
                    aria-label="Zusatz-Demos wählen"
                    className="card-elevated absolute right-0 top-10 z-50 w-72 space-y-1 rounded-2xl border bg-card p-2 shadow-xl"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={demoTab === "stages"}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setDemoTab("stages");
                        setDemoExtrasOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors ${
                        demoTab === "stages"
                          ? "bg-brand-lime text-brand-obsidian"
                          : "text-foreground hover:bg-muted"
                      }`}
                    >
                      <span>Kern-Demo: Stufe 1 → 2 → 3</span>
                      <span className="font-mono text-[11px] opacity-75">Shift+1</span>
                    </button>
                    <div className="my-1 border-t" />
                    {EXTRA_DEMO_TABS.map((tab) => {
                      const active = demoTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            setDemoTab(tab.id);
                            setDemoExtrasOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors ${
                            active
                              ? "bg-brand-lime text-brand-obsidian"
                              : "text-foreground hover:bg-muted"
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span className="font-mono text-[11px] opacity-75">{tab.hotkey}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Active Demo Content Wrapper (strict 0-overflow) */}
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              {/* Sub-tab 1: Stufe 1 -> 2 -> 3 Simulator */}
              {demoTab === "stages" && (
                <BeamerDemoSimulator
                  moduleId={moduleId}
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
                  articleCount={data.vaultArticles.length}
                />
              )}

              {/* Sub-tab 2: 4 Prompt-Methoden — 1-at-a-time Spotlight Comparator */}
              {demoTab === "methods" && activeMethod && (
                <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden">
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-2.5">
                    <div className="min-w-0 flex-1 text-sm font-semibold text-foreground sm:text-base">
                      Aufgabe:{" "}
                      <span className="text-muted-foreground">{data.promptComparisonTask}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        role="group"
                        aria-label="Prompt-Methode wählen"
                        className="inline-flex flex-wrap gap-1 rounded-xl border bg-muted p-1"
                      >
                        {data.promptMethods.map((m, idx) => {
                          const active = idx === spotlightMethodIdx % data.promptMethods.length;
                          return (
                            <HintTooltip key={m.id} content={m.bestFor} side="bottom">
                              <button
                                type="button"
                                aria-pressed={active}
                                onClick={(e) => {
                                  e.currentTarget.blur();
                                  setSpotlightMethodIdx(idx);
                                  setMethodSpotlightRevealed(false);
                                }}
                                className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-bold transition-colors sm:text-sm ${
                                  active
                                    ? "bg-brand-lime text-brand-obsidian shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                {m.name.split("(")[0].trim()}
                              </button>
                            </HintTooltip>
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
                          className="h-8 w-8"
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
                          className="h-8 w-8"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Big 10m-Readable Spotlight Card (bounded & scrollable internally on 720p) */}
                  <div className="card-elevated min-h-0 flex-1 overflow-y-auto rounded-3xl border border-t-4 border-t-brand-lime bg-card p-4 2xl:p-6">
                    <div className="grid gap-4 lg:grid-cols-12">
                      {/* Left: Method Anatomy */}
                      <div className="space-y-3 lg:col-span-5">
                        <div className="flex flex-wrap items-center gap-2">
                          {!isMethodBadgeDuplicate && (
                            <Badge variant="lime" className="whitespace-nowrap text-xs font-extrabold sm:text-sm">
                              {activeMethod.badge}
                            </Badge>
                          )}
                          <Badge variant="outline" className="whitespace-nowrap font-mono text-xs sm:text-sm">
                            {activeMethod.structuredComparison.formatTag}
                          </Badge>
                        </div>

                        <h2 className="font-display text-[clamp(1.4rem,2.2vw,2.2rem)] font-extrabold leading-tight text-foreground">
                          {activeMethod.name}
                        </h2>

                        <p className="text-[clamp(1rem,1.25vw,1.3rem)] font-medium leading-snug text-muted-foreground">
                          {activeMethod.bestFor}
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {activeMethod.components.map((c) => (
                            <Badge key={c} variant="secondary" className="whitespace-nowrap px-2.5 py-0.5 text-xs font-semibold sm:text-sm">
                              {c}
                            </Badge>
                          ))}
                        </div>

                        <div className="space-y-1.5 rounded-2xl border bg-muted/35 p-3 text-sm sm:text-base">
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

                      {/* Right: Revealable Output Excerpt */}
                      <div className="flex flex-col justify-between lg:col-span-7">
                        {methodSpotlightRevealed ? (
                          <div className="flex flex-1 flex-col justify-between gap-3 rounded-2xl border-2 border-brand-lime/55 bg-secondary/35 p-4">
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-brand-ink sm:text-sm">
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

                            <div className="border-t pt-2.5 text-sm font-bold text-brand-ink sm:text-base">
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
                            className="flex min-h-[210px] flex-1 flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-brand-lime/60 bg-muted/35 p-5 text-center transition-colors hover:bg-secondary/40 2xl:min-h-[260px]"
                          >
                            <Eye className="h-9 w-9 text-brand-ink" />
                            <div className="font-display text-xl font-extrabold text-foreground sm:text-2xl">
                              Ergebnis-Ausschnitt aufdecken
                            </div>
                            <p className="text-sm font-medium text-muted-foreground sm:text-base">
                              Space / N / Klick deckt die formatierte Ausgabe auf · ← / → wechselt die Methode
                            </p>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab 3: 5 Ebenen (Tightened for 0-overflow at 1280x720) */}
              {demoTab === "layers" && (
                <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground sm:text-base">
                      <Layers className="h-4 w-4 text-brand-ink" />
                      <span>
                        Von der flüchtigen Einzelfrage zur System-Architektur ({layerRevealCount}/
                        {data.architectureLayers.length} aufgedeckt)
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

                  <div className="grid min-h-0 flex-1 gap-2 overflow-y-auto pr-0.5">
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
                          className={`card-elevated grid w-full items-center gap-2 rounded-2xl border-2 px-4 py-2 text-left transition-all md:grid-cols-12 2xl:py-3.5 ${
                            revealed
                              ? "border-brand-lime/55 bg-card"
                              : "border-dashed border-border bg-muted/40 opacity-65 hover:opacity-100"
                          }`}
                        >
                          <div className="md:col-span-3">
                            <div className="font-display text-base font-extrabold text-foreground sm:text-lg">
                              {cleanLayerLabel(l.layer)}
                            </div>
                            <div className="text-xs font-semibold text-brand-ink sm:text-sm">
                              {l.analogy}
                            </div>
                          </div>

                          <div className="text-xs font-medium text-muted-foreground sm:text-sm md:col-span-3">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">
                              Durchsetzung
                            </span>
                            {revealed ? l.authority : "Space / N / Klick aufdecken"}
                          </div>

                          <div className="text-xs font-medium text-foreground sm:text-sm md:col-span-4">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">
                              Beispiel · {l.persistence}
                            </span>
                            {revealed ? renderInlineCode(l.example) : "…"}
                          </div>

                          <div className="flex items-center gap-2 md:col-span-2">
                            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-brand-lime transition-all duration-300"
                                style={{ width: `${powerPct}%` }}
                              />
                            </div>
                            <span className="num-tabular font-mono text-sm font-extrabold text-foreground">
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
                <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
                  {graphWalkIdx !== null && ragWalkSteps[graphWalkIdx] && (
                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-lime bg-secondary/45 px-4 py-1.5 text-sm font-bold text-foreground">
                      <span>{ragWalkSteps[graphWalkIdx].note}</span>
                      <span className="font-mono text-xs text-brand-ink">
                        Space / N: Nächster Sprung ({graphWalkIdx + 1}/{ragWalkSteps.length})
                      </span>
                    </div>
                  )}
                  <Suspense
                    fallback={
                      <div className="flex min-h-[360px] items-center justify-center rounded-2xl border bg-card text-base text-muted-foreground">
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
                <div className="flex min-h-0 flex-1 flex-col justify-center gap-3 overflow-y-auto">
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-2.5">
                    <div className="flex items-center gap-2 text-base font-bold text-foreground sm:text-lg">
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
                        className={`max-w-full whitespace-normal rounded-lg px-3 py-1 text-left font-mono text-xs font-bold transition-colors sm:text-sm ${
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
                        className={`max-w-full whitespace-normal rounded-lg px-3 py-1 text-left font-mono text-xs font-bold transition-colors sm:text-sm ${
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
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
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
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* STEP 4: HANDS-ON SPRINT DASHBOARD */}
        {stageMode === "stage" && (
          <motion.div
            key={`stage-${activePhase.id}`}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.12 }}
            className="relative z-10 mx-auto grid min-h-0 w-full max-w-[1280px] flex-1 grid-cols-1 gap-3.5 overflow-hidden lg:grid-cols-12"
          >
            {/* Left Column: Giant Etappen-Timer + 3-Checkpoint Progress Rail + Alerts */}
            <div className="flex min-h-0 flex-col justify-between gap-2.5 lg:col-span-5">
              {/* Giant Etappen-Timer Card */}
              <div
                data-testid="beamer-timer-card"
                className="card-elevated flex flex-col justify-between gap-3 rounded-3xl border bg-card p-3.5 2xl:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="num-tabular rounded-full bg-brand-lime px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase tracking-wider text-brand-obsidian">
                      {formatPhasePillLabel(activePhase, durationPreset !== baseTotalDuration)}
                    </span>
                    {isTimeUp && overtimeSeconds === 0 && (
                      <Badge variant="danger">Zeit abgelaufen</Badge>
                    )}
                    {overtimeSeconds > 0 && (
                      <Badge variant="danger" className="num-tabular font-mono text-xs font-extrabold">
                        +{formatMMSS(overtimeSeconds)}
                      </Badge>
                    )}
                    {isFinalMinute && running && (
                      <Badge variant="warning">Letzte Minute</Badge>
                    )}
                  </div>

                  {/* Compact Phase Stepper inside Timer Card */}
                  <div className="inline-flex items-center gap-0.5 rounded-lg border bg-muted/70 p-0.5">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      disabled={phaseIdx === 0}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        goPhase(phaseIdx - 1);
                      }}
                      className="h-6 w-6"
                      aria-label="Vorherige Phase"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Button>
                    <span className="num-tabular px-1 font-mono text-xs font-bold">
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
                      className="h-6 w-6"
                      aria-label="Nächste Phase"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center 2xl:h-24 2xl:w-24">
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

                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink">
                      Etappen-Timer · Hands-On Sprint
                    </div>
                    <div
                      className={`num-tabular mt-0.5 font-mono text-[clamp(2.35rem,4.2vw,4.75rem)] font-extrabold leading-none tracking-tight ${
                        isTimeUp || (isFinalMinute && running)
                          ? "text-rose-700 dark:text-rose-400"
                          : "text-foreground"
                      }`}
                    >
                      {formatMMSS(secondsLeft)}
                    </div>
                    <div className="mt-1 truncate text-xs font-semibold text-muted-foreground">
                      {activePhase.title}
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

              {/* Dynamic 3-Checkpoint Progress Rail */}
              <div className="card-elevated rounded-2xl border bg-card/90 p-3 2xl:p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-ink">
                    Orientierung im Sprint
                  </span>
                  <Badge variant="outline" className="font-mono text-[11px] font-bold">
                    {phaseGroupMins["aha-kern"] + phaseGroupMins["praxis-pfad"]} Min. Praxis
                  </Badge>
                </div>
                <div className="space-y-1.5">
                  {[
                    { idx: 0, n: "01", text: "Start: Schritt 01 + .md anhängen", targetPhase: 1 },
                    { idx: 1, n: "02", text: "Eigenes Tempo: Schritte 02 → 03", targetPhase: 2 },
                    { idx: 2, n: "03", text: "Qualitäts-Check 4.1 & Spickzettel 4.3", targetPhase: 3 },
                  ].map((cp) => {
                    const isCurrent = sprintCheckpointIdx === cp.idx;
                    const isDone = sprintCheckpointIdx > cp.idx;
                    return (
                      <button
                        key={cp.n}
                        type="button"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          goPhase(cp.targetPhase);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-1.5 text-left text-xs font-bold transition-colors sm:text-sm ${
                          isCurrent
                            ? "border-brand-lime bg-brand-lime/20 text-foreground"
                            : isDone
                              ? "border-emerald-500/35 bg-emerald-500/10 text-foreground"
                              : "bg-muted/35 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <span className="num-tabular font-mono text-xs font-extrabold text-brand-ink">
                          {cp.n}
                        </span>
                        <span className="flex-1 truncate">{cp.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Trainer Banners */}
              {isValidatorMilestone && (
                <div className="flex items-center gap-2 rounded-2xl border-2 border-brand-lime bg-brand-lime/20 px-3.5 py-2 text-xs font-bold text-foreground sm:text-sm">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-ink" />
                  <span>
                    Validator-Meilenstein ({Math.ceil(secondsLeft / 60)} Min. Rest): Zwischenstand jetzt in Kapitel 4.1 prüfen!
                  </span>
                </div>
              )}

              {helpBannerVisible && (
                <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-amber-500 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-foreground sm:text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
                    <span>Hilfe oder kein KI-Zugang? Hand heben / Tandem fragen!</span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setHelpBannerVisible(false);
                    }}
                    className="h-7 px-2 text-xs"
                  >
                    Ausblenden
                  </Button>
                </div>
              )}
            </div>

            {/* Right Column: Alle 5 Ziele + 3 Goldene Regeln + Corner QR & Testfrage/Lösung */}
            <div className="flex min-h-0 flex-col justify-between gap-2 2xl:gap-2.5 lg:col-span-7">
              {/* Alle 5 Ziele (Schritt 01 -> 04) */}
              <div className="card-elevated rounded-2xl border bg-card p-3 2xl:p-4">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-brand-ink">
                      Alle 5 Ziele wählbar (Schritt 01 → 04)
                    </div>
                    <h1 className="font-display text-lg font-extrabold leading-tight text-foreground sm:text-xl">
                      Hands-On Sprint · {data.meta.title}
                    </h1>
                  </div>
                  <Badge variant="lime" className="text-xs font-extrabold">
                    {data.vaultArticles.length} Dateien bereit
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 2xl:gap-2">
                  {SPRINT_GOALS.map((g) => (
                    <div
                      key={g.id}
                      className={`rounded-xl border px-2.5 py-1.5 2xl:px-3 2xl:py-2 ${
                        g.highlight
                          ? "border-brand-lime/70 bg-secondary/45"
                          : "bg-muted/35"
                      }`}
                    >
                      <div className="text-xs font-extrabold text-foreground sm:text-sm">
                        {g.label}
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium text-muted-foreground sm:text-xs">
                        {g.detail}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Goldene Bedien-Regeln */}
              <div className="card-elevated rounded-2xl border bg-card p-3 2xl:p-4">
                <div className="mb-1.5 text-xs font-bold uppercase tracking-wider text-brand-ink">
                  3 Goldene Bedien-Regeln am Platz
                </div>
                <div className="grid gap-1.5 sm:grid-cols-3 2xl:gap-2">
                  {GOLDEN_RULES.map((rule) => (
                    <div key={rule.title} className="rounded-xl border bg-muted/40 p-2 2xl:p-2.5">
                      <div className="text-xs font-extrabold text-foreground sm:text-sm">
                        {rule.title}
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium leading-snug text-muted-foreground sm:text-xs">
                        {rule.detail}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Row: Compact Corner QR + Testfrage / Lösung (NO Beobachtung spoiler!) */}
              <div className="grid gap-2 sm:grid-cols-12 2xl:gap-2.5">
                {/* Corner QR for latecomers */}
                <div className="card-elevated flex items-center gap-3 rounded-2xl border bg-card p-2.5 sm:col-span-5 2xl:p-3">
                  <div className="shrink-0 rounded-xl bg-white p-1.5 ring-1 ring-brand-lime/50">
                    <QrCodeSvg value={joinUrl} margin={2} className="w-[68px] 2xl:w-[76px]" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-brand-ink">
                      Ecken-QR · Nachzügler
                    </div>
                    <div className="break-all font-mono text-[11px] font-semibold leading-tight text-foreground line-clamp-2">
                      {joinUrl}
                    </div>
                    <CopyButton text={joinUrl} label="Link" />
                  </div>
                </div>

                {/* Testfrage Spotlight (NO Beobachtung spoiler!) */}
                <div
                  className={`card-elevated flex flex-col justify-between gap-1.5 rounded-2xl border bg-card p-2.5 sm:col-span-7 2xl:gap-2 2xl:p-3 ${
                    activeQuestion.isTrap
                      ? "border-l-4 border-l-rose-600"
                      : "border-l-4 border-l-brand-lime"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={activeQuestion.isTrap ? "danger" : "lime"} className="text-xs">
                        Testfrage {activeQuestion.number} · {activeQuestion.type}
                      </Badge>
                      {activeQuestion.isTrap && (
                        <Badge
                          variant="outline"
                          className="border-rose-600/40 bg-rose-500/10 font-mono text-[11px] text-rose-700 dark:text-rose-300"
                        >
                          0 Treffer in {data.vaultArticles.length} Dateien
                        </Badge>
                      )}
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant={solutionOpen ? "accent" : "outline"}
                      className="h-7 shrink-0 whitespace-nowrap px-2.5 text-xs font-bold"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setSolutionOpen((v) => !v);
                      }}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{solutionOpen ? "Schließen (S)" : "Lösung (S)"}</span>
                    </Button>
                  </div>

                  <p className="font-display text-sm font-bold leading-snug text-foreground 2xl:text-base">
                    „{activeQuestion.question}“
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* STEP 5: ABSCHLUSS / DEBRIEF & OPTIONAL PROMPT BATTLE */}
        {stageMode === "outro" && (
          <motion.div
            key="mode-outro"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.12 }}
            className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1280px] flex-1 flex-col justify-between gap-2.5 overflow-hidden"
          >
            <div className="flex shrink-0 flex-wrap items-end justify-between gap-2">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-brand-ink">
                  <Hand className="h-3.5 w-3.5" />
                  <span>Moderierter Abschluss · {overlay.unitLabel || data.meta.cluster}</span>
                </div>
                <h1 className="font-display text-[clamp(1.5rem,2.7vw,2.6rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-foreground">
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
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-colors sm:text-sm ${
                      outroView === "debrief"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Hand className="h-3.5 w-3.5 text-brand-ink" />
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
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-colors sm:text-sm ${
                      outroView === "battle"
                        ? "bg-brand-lime text-brand-obsidian shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Swords className="h-3.5 w-3.5" />
                    <span>Optional: Beispiel-Vergleich</span>
                  </button>
                </HintTooltip>
              </div>
            </div>

            {outroView === "battle" ? (
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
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
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col justify-between gap-2.5 overflow-y-auto">
                {/* 3 Moderated Debrief Cards */}
                <div className="grid gap-2.5 md:grid-cols-3 2xl:gap-4">
                  {outroPrompts.map((item) => (
                    <div
                      key={item.num}
                      className="card-elevated flex flex-col justify-between rounded-2xl border border-t-4 border-t-brand-lime bg-card p-3.5 2xl:p-5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="num-tabular font-mono text-xl font-extrabold text-brand-ink">
                            {item.num}
                          </span>
                          <Badge variant="lime" className="text-xs">
                            {item.title}
                          </Badge>
                        </div>
                        <p className="text-[clamp(1rem,1.25vw,1.35rem)] font-semibold leading-snug text-foreground">
                          {item.prompt}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 3 Concise Key Take-aways */}
                <div className="grid gap-2.5 md:grid-cols-3 2xl:gap-4">
                  {outroTakeaways.map((tk) => (
                    <div
                      key={tk.title}
                      className="flex items-start gap-2.5 rounded-2xl border bg-muted/55 p-3 2xl:p-4"
                    >
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                      <div>
                        <h2 className="font-display text-base font-bold text-foreground sm:text-lg">
                          {tk.title}
                        </h2>
                        <p className="mt-0.5 text-xs font-medium leading-snug text-muted-foreground sm:text-sm">
                          {tk.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Ausblick Banner + Kapitel 4.3 Spickzettel Reminder */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-brand-lime bg-brand-lime/15 px-4 py-2.5 2xl:px-6 2xl:py-3.5">
                  <div className="flex items-center gap-3">
                    <Compass className="h-6 w-6 shrink-0 text-brand-ink" />
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-brand-ink sm:text-xs">
                        Ausblick{overlay.roomHint ? ` · ${overlay.roomHint}` : ""}
                      </div>
                      <div className="font-display text-base font-extrabold text-foreground sm:text-xl">
                        {overlay.outroBanner ||
                          data.eventOverlay?.outroBanner ||
                          DEFAULT_NEUTRAL_OUTRO_BANNER}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="gap-1.5 bg-card px-2.5 py-1 text-xs font-bold">
                      <BookOpen className="h-3.5 w-3.5 text-brand-ink" />
                      <span>Kapitel 4.3 Spickzettel („Alles kopieren“ / .md)</span>
                    </Badge>
                    <Badge variant="outline" className="gap-1.5 bg-card px-2.5 py-1 text-xs font-bold">
                      <Flame className="h-3.5 w-3.5 text-brand-ink" />
                      <span>Stunde 1 von 10</span>
                    </Badge>
                    <Badge variant="lime" className="px-3 py-1 text-xs font-extrabold">
                      {data.transferBridge.length}-Rollen Transfer-Brücke
                    </Badge>
                  </div>
                </div>
              </div>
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

      {/* Optional Speaker Notes Cue Bar (P, hidden by default) */}
      {speakerNotesOpen && (
        <aside
          data-testid="beamer-speaker-notes"
          className="fixed inset-x-4 bottom-12 z-40 rounded-2xl border-2 border-brand-lime bg-card/95 px-4 py-2.5 text-sm shadow-xl backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-[1260px] flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-ink">
                Moderation-Hinweis ({STAGE_MODE_LABELS[stageMode]} · Phase {activePhase.number})
              </div>
              <p className="text-foreground">
                {stageMode === "qr"
                  ? "Alle öffnen den Link am Laptop (App links, eigenes KI-Tool rechts) und wählen Ziel + Werkzeug."
                  : stageMode === "warmup"
                    ? "Optionales Warm-Up: Kontext-Effekt kurz einordnen und die 3 Aussagen per Handzeichen abfragen."
                    : stageMode === "demo"
                      ? `Aktive Demo: ${DEMO_TAB_LABELS[demoTab]} · Mit Klick, Space oder Weiter → schrittweise aufdecken.`
                      : stageMode === "stage"
                        ? `Hands-On Sprint: „${activePhase.keyTakeaway}“ · Danach Timer starten oder Lösung (S) zeigen.`
                        : "Kurze Abschlussrunde: 2–3 Ergebnisse zeigen, Kapitel 4.3 Spickzettel sichern lassen."}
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

      {/* Clean 1-Line Footer */}
      <footer className="flex h-10 shrink-0 items-center justify-between gap-3 overflow-hidden whitespace-nowrap border-t bg-card/90 px-4 text-xs sm:text-sm">
        <div className="flex shrink-0 items-center gap-2.5">
          <span className="num-tabular font-mono font-bold text-foreground">
            {nowClock}
          </span>
          <Badge variant="outline" className="hidden font-mono text-[11px] font-bold sm:inline-flex">
            [{data.level || "L1"}] {data.meta.domainLabel || data.meta.title}
          </Badge>
        </div>

        <div className="min-w-0 truncate text-center font-medium text-muted-foreground">
          {FOOTER_AUDIENCE_CUES[stageMode]}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isAtStoryStart}
            onClick={(e) => {
              e.currentTarget.blur();
              handleStepPrev();
            }}
            className="h-7 gap-1 px-2.5 text-xs font-bold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Zurück</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="accent"
            disabled={isAtStoryEnd}
            onClick={(e) => {
              e.currentTarget.blur();
              handleStepNext();
            }}
            className="h-7 gap-1 px-2.5 text-xs font-bold"
          >
            <span>{isAtStoryEnd ? "Ende" : "Weiter"}</span>
            {!isAtStoryEnd && <ArrowRight className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </footer>

      {/* Verified Solution Dialog (S) */}
      <Dialog open={solutionOpen} onOpenChange={setSolutionOpen}>
        <DialogContent className="max-w-2xl" data-testid="beamer-solution-dialog">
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
              Schnellsteuerung für Bühne &amp; Funk-Clicker — ohne Maus zwischen Ankommen, Warm-Up, Demo, Sprint und Abschluss wechseln.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              ["1 / 2 / 3 / 4 / 5", "Ankommen / Warm-Up / Demo / Sprint / Abschluss (0 = Warm-Up)"],
              ["Shift + 1..6", "Direkt zu Demo-Tab 1–6 (inkl. Live-Check)"],
              ["Space", "Timer Start/Pause (Sprint) oder Schritt aufdecken (Demo)"],
              ["N / PageDown / PageUp", "Demo-Schritte vor/zurück · Sprint-Phasen"],
              ["← / →", "Phasen wechseln (Sprint) bzw. Demo-Tabs & Methoden"],
              ["+ / - / R", "+1 Min. / -1 Min. / Reset (2× bei Lauf)"],
              ["B / . · S · P", "Blank Screen / Lösung (Sprint) / Notizen"],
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
