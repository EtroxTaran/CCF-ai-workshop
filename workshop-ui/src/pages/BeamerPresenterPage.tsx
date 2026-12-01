import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  LayoutGrid,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  QrCode,
  Radio,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Sun,
  Swords,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Virtual7Logo } from "@/components/Virtual7Logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import {
  clearPersistedBeamerState,
  createBeamerChannel,
  readPersistedBeamerState,
  writePersistedBeamerState,
  type BeamerChannelHandle,
  type BeamerSyncAction,
  type BeamerSyncCommand,
  type BeamerSyncState,
  type DemoSyncAction,
  type WarmupSyncAction,
} from "@/lib/beamerSync";
import { DEFAULT_MODULE_ID, fetchCatalog, fetchModuleData } from "@/lib/moduleLoader";
import { normalizeLiveFacilitatorConfig } from "@/lib/normalizeFacilitator";
import { computePhaseGroupMinutes, scalePhasesExact } from "@/lib/scalePhases";
import type {
  BeamerStageMode,
  ModuleCatalogEntry,
  PhaseItem,
  WorkshopDataset,
} from "@/types/workshop";

const DEFAULT_NEUTRAL_OUTRO_BANNER = "72h-Anker & eigene Team-Regel für den nächsten Werktag";
const DEFAULT_RAG_COUNT = 6;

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

function formatMMSS(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function openBeamerStageWindow(hash: string) {
  if (typeof window === "undefined") return;
  const w = window.open(hash, "v7-beamer-stage");
  if (w) {
    w.opener = null;
    w.focus();
  }
}

const MODE_OPTIONS: { id: BeamerStageMode; num: string; label: string }[] = [
  { id: "warmup", num: "0", label: "Warm-Up" },
  { id: "stage", num: "1", label: "Stage" },
  { id: "demo", num: "2", label: "Demo" },
  { id: "qr", num: "3", label: "QR Join" },
  { id: "outro", num: "4", label: "Outro" },
];

const DEMO_TABS: { id: BeamerSyncState["demoTab"]; label: string; hotkey: string }[] = [
  { id: "stages", label: "Stufe 1→2→3", hotkey: "Shift+1" },
  { id: "methods", label: "4 Methoden", hotkey: "Shift+2" },
  { id: "layers", label: "5 Ebenen", hotkey: "Shift+3" },
  { id: "graph", label: "Graph", hotkey: "Shift+4" },
  { id: "mcp", label: "MCP-Fluss", hotkey: "Shift+5" },
  { id: "live", label: "Live-Check", hotkey: "Shift+6" },
];

const DEMO_QUESTIONS: { id: BeamerSyncState["demoQuestionKey"]; label: string }[] = [
  { id: "q3", label: "Q3 · Fangfrage" },
  { id: "q4", label: "Q4 · Kontext" },
  { id: "q2", label: "Q2 · Vernetzt" },
  { id: "q1", label: "Q1 · Detail" },
];

const ROOM_TRIAGE_CARDS = [
  {
    title: "VPN / Firewall blockiert ChatGPT oder Claude.ai",
    action:
      "Auf M365 Copilot oder Google Gemini ausweichen — ODER 100 % lokal im In-Browser-Faktenprüfer & Output-Validator in Schritt 04 arbeiten (kein Login nötig).",
  },
  {
    title: "Teilnehmer:in hat keinen KI-Account",
    action:
      "Einfach zu zweit auf einen Bildschirm schauen oder direkt mit dem eingebauten Browser-Faktenprüfer in Schritt 04 arbeiten.",
  },
  {
    title: "Raum-WLAN blockiert GitHub Pages",
    action:
      "Lokal start-beamer.bat --lan (bzw. ./start-beamer.sh --lan) starten → in 3: QR Join auf „Lokal / Offline-LAN“ umschalten.",
  },
  {
    title: "KI halluziniert trotzdem auf Stufe 2",
    action:
      "Perfekter Lernmoment! Prüfen: (1) frischer Chat gestartet? (2) Steht „Kein Vorwissen ergänzen“ oben? (3) Regel kurz nachschärfen.",
  },
  {
    title: "Breite Tabellen im Obsidian-Reader abgeschnitten?",
    action:
      "Oben links & rechts im Obsidian-Reader (#/vault) beide Seitenleisten einklappen — mit Strg+K springt man sofort in jedes Dokument, rechts unter ‚Inhalt‘ in jede Überschrift.",
  },
  {
    title: "Suche vs. Vektor vs. Graph im Raum erklären",
    action:
      "In Schritt 02 (RAG-Track) oder Kapitel 4.4 auf ‚3-Wege-RAG‘ klicken: Vektor-Aha zeigt Bedeutungsbrücken (z. B. Totalausfall ≈ RTO), Graph-Aha zeigt Sprungketten, Fangfrage liefert ehrlich [Nicht in Quelle].",
  },
];

const INTRO_CHECKLIST_ITEMS = [
  { id: "split", label: "Split-Screen erklären: Links App, rechts KI-Chat (oder ohne Login in 4.4)" },
  { id: "goals", label: "5 Ziele + L1 (80) ↔ L2 (72) Übungswelt oben im Header zeigen" },
  { id: "wega", label: "Weg A betonen: .md einmal anhängen + vor jeder neuen Übung „+ Neuer Chat“" },
  { id: "obsidian", label: "30-Sek.-Obsidian-Tour: Strg+K, Seitenleisten einklappen, Tabs Graph / Links / Inhalt" },
  { id: "rag3", label: "3-Wege-RAG kurz zeigen: Stichwort vs. Vektor (%) vs. Graph-Sprünge" },
];

function buildDefaultBeamerState(
  moduleId: string,
  data: WorkshopDataset | null,
  scaledPhases: PhaseItem[],
  persisted?: Partial<BeamerSyncState> | null
): BeamerSyncState {
  const p = persisted || {};
  const phaseIdx =
    typeof p.phaseIdx === "number" && p.phaseIdx >= 0 && p.phaseIdx < Math.max(1, scaledPhases.length)
      ? p.phaseIdx
      : 0;
  const fallbackSec = (scaledPhases[phaseIdx]?.durationMin || 10) * 60;
  return {
    moduleId,
    stageMode: p.stageMode || "stage",
    phaseIdx,
    secondsLeft: typeof p.secondsLeft === "number" ? p.secondsLeft : fallbackSec,
    overtimeSeconds: typeof p.overtimeSeconds === "number" ? p.overtimeSeconds : 0,
    running: Boolean(p.running),
    darkBeamer: Boolean(p.darkBeamer),
    blankScreen: Boolean(p.blankScreen),
    helpBannerVisible: Boolean(p.helpBannerVisible),
    audioMuted: typeof p.audioMuted === "boolean" ? p.audioMuted : true,
    solutionOpen: Boolean(p.solutionOpen),
    outroView: p.outroView === "battle" ? "battle" : "debrief",
    qrMode: p.qrMode === "local" ? "local" : "online",
    qrView: p.qrView === "overview" ? "overview" : "qr",
    qrModeExplicit: Boolean(p.qrModeExplicit),
    selectedLanUrl: p.selectedLanUrl || "",
    customLanUrl: p.customLanUrl || "",
    warmupRoundIdx: typeof p.warmupRoundIdx === "number" ? p.warmupRoundIdx : 0,
    warmupRevealed:
      p.warmupRevealed && typeof p.warmupRevealed === "object" ? p.warmupRevealed : {},
    demoTab: p.demoTab || "stages",
    demoQuestionKey: p.demoQuestionKey || "q3",
    demoRevealStep: typeof p.demoRevealStep === "number" ? p.demoRevealStep : 0,
    q4Mutated: p.q4Mutated ?? true,
    spotlightMethodIdx: typeof p.spotlightMethodIdx === "number" ? p.spotlightMethodIdx : 0,
    methodSpotlightRevealed: Boolean(p.methodSpotlightRevealed),
    layerRevealCount: typeof p.layerRevealCount === "number" ? p.layerRevealCount : 1,
    mcpMode: p.mcpMode === "verify" ? "verify" : "search",
    mcpTriggerPulse: typeof p.mcpTriggerPulse === "number" ? p.mcpTriggerPulse : 0,
    graphWalkIdx: p.graphWalkIdx !== undefined ? p.graphWalkIdx : null,
    overlay: {
      unitLabel: p.overlay?.unitLabel || data?.eventOverlay?.unitLabel || data?.meta.cluster || "",
      timeSlot: p.overlay?.timeSlot || data?.eventOverlay?.timeSlot || data?.meta.timeSlot || "",
      outroBanner:
        p.overlay?.outroBanner ||
        data?.eventOverlay?.outroBanner ||
        DEFAULT_NEUTRAL_OUTRO_BANNER,
      organizerNote: p.overlay?.organizerNote || data?.eventOverlay?.organizerNote || "",
      roomHint: p.overlay?.roomHint || data?.eventOverlay?.roomHint || "",
      durationPresetMin: p.overlay?.durationPresetMin ?? null,
    },
    updatedAt: p.updatedAt || Date.now(),
  };
}

export function BeamerPresenterPage({ moduleId }: { moduleId: string }) {
  const safeModuleId = moduleId || DEFAULT_MODULE_ID;
  const [data, setData] = useState<WorkshopDataset | null>(null);
  const [catalog, setCatalog] = useState<ModuleCatalogEntry[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [liveState, setLiveState] = useState<BeamerSyncState | null>(() => {
    const p = readPersistedBeamerState(safeModuleId);
    if (!p) return null;
    return buildDefaultBeamerState(safeModuleId, null, [], p);
  });
  const [resetArmed, setResetArmed] = useState(false);
  const [introChecks, setIntroChecks] = useState<Record<string, boolean>>({});
  const [channelConnected, setChannelConnected] = useState(false);
  const [lanInfo, setLanInfo] = useState<LanInfoResponse | null>(null);

  const channelRef = useRef<BeamerChannelHandle | null>(null);
  const safeModuleIdRef = useRef(safeModuleId);
  safeModuleIdRef.current = safeModuleId;

  // Fetch /api/lan-info whenever not on GitHub Pages so Offline-LAN NIC selector stays available in Presenter too
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hostname.endsWith("github.io")) return;
    let active = true;
    fetch("/api/lan-info")
      .then((r) => {
        const ct = (r.headers.get("content-type") || "").toLowerCase();
        if (!r.ok || !ct.includes("application/json")) return null;
        return r.json();
      })
      .then((info: LanInfoResponse | null) => {
        if (active && info && typeof info.isLanBound === "boolean") {
          setLanInfo(info);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  // StrictMode-safe channel lifecycle (created inside useEffect, never inside useMemo)
  useEffect(() => {
    const ch = createBeamerChannel((msg: BeamerSyncCommand) => {
      if (msg.type !== "STATE_SNAPSHOT") return;
      setChannelConnected(true);
      const incomingMod = msg.state.moduleId;
      if (incomingMod && incomingMod !== safeModuleIdRef.current) {
        setLiveState(msg.state);
        window.location.hash =
          incomingMod === DEFAULT_MODULE_ID
            ? "#/beamer-presenter"
            : `#/m/${incomingMod}/beamer-presenter`;
        return;
      }
      setLiveState(msg.state);
    });
    channelRef.current = ch;
    ch.post({ type: "COMMAND", action: "REQUEST_SYNC" });
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, [safeModuleId]);

  useEffect(() => {
    let active = true;
    setLoadError(null);
    fetchModuleData(safeModuleId)
      .then((loaded) => {
        if (active) setData(loaded);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : "Modul nicht gefunden.");
      });
    fetchCatalog()
      .then((cat) => {
        if (active) setCatalog(cat.modules || []);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [safeModuleId]);

  useEffect(() => {
    if (!resetArmed) return;
    const t = window.setTimeout(() => setResetArmed(false), 3500);
    return () => window.clearTimeout(t);
  }, [resetArmed]);

  const baseTotalDuration = useMemo(
    () => (data ? data.phases.reduce((sum, p) => sum + p.durationMin, 0) || 60 : 60),
    [data]
  );

  const scaledPhases = useMemo(() => {
    if (!data) return [];
    const target = liveState?.overlay?.durationPresetMin || baseTotalDuration;
    return scalePhasesExact(data.phases, target);
  }, [baseTotalDuration, data, liveState?.overlay?.durationPresetMin]);

  const groupMins = useMemo(() => computePhaseGroupMinutes(scaledPhases), [scaledPhases]);

  const runbookBlocks = useMemo(() => {
    const pad = (n: number) => String(Math.max(0, Math.round(n))).padStart(2, "0");
    const demoTotal = groupMins.demo;
    const warmupMin = Math.max(1, Math.round(demoTotal * 0.3));
    const demoMin = Math.max(1, demoTotal - warmupMin);
    const ahaEnd = demoTotal + groupMins["aha-kern"];
    const praxisMin = groupMins["praxis-pfad"];
    const praxisEnd = ahaEnd + praxisMin;
    const validatorRestMin = Math.max(1, Math.round(Math.min(7, praxisMin * 0.3)));
    const validatorCueAt = Math.max(ahaEnd + 1, praxisEnd - validatorRestMin);
    const debriefEnd = praxisEnd + groupMins.debrief;

    return [
      {
        id: "warmup",
        badge: `Min. 00–${pad(warmupMin)} (${warmupMin} Min.) · 0: Optionales Warm-Up`,
        title: "Ankommen & kurzer Kontext-Aufhänger (optional mit Ratespiel)",
        script:
          "„Alle öffnen den Workshop-Link neben ihrem KI-Tool. Optionales Extra auf 0: Warm-Up: Welche dieser 3 Aussagen hat die KI erfunden? Kurzes Handzeichen — oder direkt mit 2: Demo loslegen.“",
      },
      {
        id: "demo",
        badge: `Min. ${pad(warmupMin)}–${pad(demoTotal)} (${demoMin} Min.) · 2: Demo (Q3 → Q4 → Live-Check)`,
        title: "Fangfrage zuerst, dann Kontext-Check & Vault-Prüfung",
        script:
          "„Startet auf Q3 (Fangfrage): Stufe 1 rät frei → Stufe 2 sagt [Nicht in Quelle] → Stufe 3 nutzt das Inhaltsverzeichnis (_index.md). Danach Q4 (lokaler Wert schlägt Trainingswissen) und optional Tab 6 Live-Check.“",
      },
      {
        id: "aha",
        badge: `Min. ${pad(demoTotal)}–${pad(ahaEnd)} (${groupMins["aha-kern"]} Min.) · Phase 2: Gemeinsamer Aha-Kern`,
        title: "Alle testen denselben Fall (Roh-Prompt vs. klare Regeln)",
        script:
          "„Alle probieren im gleichen Beispiel erst einen vagen Roh-Prompt, dann eine klare Struktur (CO-STAR) mit der Fangfrage und lösen das kleine Regel-Rätsel in Schritt 03.“",
      },
      {
        id: "praxis",
        badge: `Min. ${pad(ahaEnd)}–${pad(praxisEnd)} (${praxisMin} Min.) · Phase 3: Praxis-Teil`,
        title: `Eigenes Ziel wählen & umsetzen (Hinweis bei Min. ${validatorCueAt})`,
        script: `„Jeder wählt in Kapitel 4.1 ein Ziel (Besser Prompten, App bauen, Präsentation bauen oder KI im Alltag) und arbeitet in seinem KI-Tool. Bei Fragen einfach kurz Hand heben oder Tandem fragen. ${validatorRestMin} Min. vor Schluss (Min. ${validatorCueAt}): Ergebnis in Kapitel 4.1 im 3-Schritt-Qualitäts-Check prüfen & kurz den Fake-Datei-Test zeigen!“`,
      },
      {
        id: "debrief",
        badge: `Min. ${pad(praxisEnd)}–${pad(debriefEnd)} (${groupMins.debrief} Min.) · 4: Abschlussrunde`,
        title: "2–3 Ergebnisse kurz zeigen, Sicherheit (4.2) & Spickzettel (4.3)",
        script:
          "„Kurz in die Runde schauen: Was hat gut geklappt, wo musste man nachsteuern? In Kapitel 4.2 kurz Sicherheit & Anonymisierung (× 0,73) ansprechen, dann in Kapitel 4.3 ‚Mein Spickzettel & Regel-Vorlage‘ über ‚Alles kopieren‘ oder als .md sichern und 1 Aufgabe für Montagmorgen mitnehmen.“",
      },
    ];
  }, [groupMins]);

  const sendCommand = useCallback(
    (
      action: Exclude<BeamerSyncAction, "REQUEST_SYNC">,
      options?: {
        payload?: Partial<BeamerSyncState>;
        warmupAction?: WarmupSyncAction;
        demoAction?: DemoSyncAction;
      }
    ) => {
      const payload = options?.payload;
      channelRef.current?.post({
        type: "COMMAND",
        action,
        ...(payload ? { payload } : {}),
        ...(options?.warmupAction ? { warmupAction: options.warmupAction } : {}),
        ...(options?.demoAction ? { demoAction: options.demoAction } : {}),
      });

      if (action === "TEST_GONG" || action === "SWITCH_MODULE") {
        return;
      }

      if (action === "RESET_SESSION") {
        clearPersistedBeamerState(safeModuleId, true);
        const freshBase = buildDefaultBeamerState(safeModuleId, data, scalePhasesExact(data?.phases || [], baseTotalDuration));
        freshBase.qrMode = lanInfo?.isLanBound ? "local" : "online";
        freshBase.selectedLanUrl = lanInfo?.isLanBound ? lanInfo.lanUrls?.[0] || "" : "";
        setLiveState(freshBase);
        return;
      }

      // Optimistically mirror into local state & storage even on cold start (liveState === null)
      setLiveState((prev) => {
        const base =
          prev || buildDefaultBeamerState(safeModuleId, data, scaledPhases, readPersistedBeamerState(safeModuleId));
        const next: BeamerSyncState = {
          ...base,
          ...(payload || {}),
          overlay: {
            ...base.overlay,
            ...(payload?.overlay || {}),
          },
          updatedAt: Date.now(),
        };
        if (action === "TOGGLE_THEME") next.darkBeamer = !base.darkBeamer;
        if (action === "TOGGLE_BLANK") next.blankScreen = !base.blankScreen;
        if (action === "TOGGLE_HELP_BANNER") next.helpBannerVisible = !base.helpBannerVisible;
        if (action === "TOGGLE_MUTE") next.audioMuted = !base.audioMuted;
        if (action === "TOGGLE_SOLUTION") next.solutionOpen = !base.solutionOpen;
        if (action === "TOGGLE_RUN") next.running = !base.running;
        if (action === "ADD_MIN") {
          if (base.overtimeSeconds >= 60) {
            next.overtimeSeconds = base.overtimeSeconds - 60;
          } else {
            next.secondsLeft = base.secondsLeft + (60 - base.overtimeSeconds);
            next.overtimeSeconds = 0;
          }
        }
        if (action === "SUB_MIN") next.secondsLeft = Math.max(0, base.secondsLeft - 60);
        if (action === "PREV_PHASE") {
          const prevIdx = Math.max(0, base.phaseIdx - 1);
          next.phaseIdx = prevIdx;
          next.running = false;
          next.overtimeSeconds = 0;
          next.secondsLeft = (scaledPhases[prevIdx]?.durationMin || 10) * 60;
          next.solutionOpen = false;
        }
        if (action === "NEXT_PHASE") {
          const nextIdx = Math.min(Math.max(0, scaledPhases.length - 1), base.phaseIdx + 1);
          next.phaseIdx = nextIdx;
          next.running = false;
          next.overtimeSeconds = 0;
          next.secondsLeft = (scaledPhases[nextIdx]?.durationMin || 10) * 60;
          next.solutionOpen = false;
        }
        if (action === "RESET_TIMER") {
          next.running = false;
          next.overtimeSeconds = 0;
          next.secondsLeft = (scaledPhases[base.phaseIdx]?.durationMin || 10) * 60;
        }
        if (action === "SET_OUTRO_VIEW" && payload?.outroView) {
          next.outroView = payload.outroView;
        }
        if (action === "SET_QR_MODE" && payload?.qrMode) {
          next.qrMode = payload.qrMode;
          next.qrModeExplicit = true;
        }
        if (action === "SET_QR_VIEW" && payload?.qrView) {
          next.qrView = payload.qrView;
        }
        if (action === "SET_LAN_URL") {
          if (payload?.selectedLanUrl !== undefined) next.selectedLanUrl = payload.selectedLanUrl;
          if (payload?.customLanUrl !== undefined) next.customLanUrl = payload.customLanUrl;
        }
        if (action === "SET_DURATION_PRESET" && typeof payload?.overlay?.durationPresetMin === "number") {
          const presetMin = payload.overlay.durationPresetMin;
          next.overlay.durationPresetMin = presetMin;
          if (data) {
            const nextScaled = scalePhasesExact(data.phases, presetMin);
            next.secondsLeft = (nextScaled[base.phaseIdx]?.durationMin || 10) * 60;
          }
          next.running = false;
          next.overtimeSeconds = 0;
        }
        if (action === "WARMUP_ACTION" && options?.warmupAction) {
          const wa = options.warmupAction;
          if (wa.type === "SET_ROUND") {
            next.warmupRoundIdx = wa.roundIdx;
            next.warmupRevealed = {};
          } else if (wa.type === "TOGGLE_STATEMENT") {
            next.warmupRevealed = {
              ...base.warmupRevealed,
              [wa.idx]: !base.warmupRevealed[wa.idx],
            };
          } else if (wa.type === "REVEAL_ALL") {
            const all: Record<number, boolean> = {};
            for (let i = 0; i < wa.count; i++) all[i] = true;
            next.warmupRevealed = all;
          } else if (wa.type === "RESET") {
            next.warmupRevealed = {};
          }
        }
        if (action === "DEMO_ACTION" && options?.demoAction) {
          const da = options.demoAction;
          const ragLen = data?.taxonomy?.ragWalkSteps?.length || DEFAULT_RAG_COUNT;
          const methodsLen = Math.max(1, data?.promptMethods.length || 4);
          const layersLen = Math.max(1, data?.architectureLayers.length || 5);
          if (da.type === "SET_METHOD") {
            next.stageMode = "demo";
            next.demoTab = "methods";
            next.spotlightMethodIdx = da.idx;
            next.methodSpotlightRevealed = false;
          } else if (da.type === "TOGGLE_METHOD_REVEAL") {
            next.stageMode = "demo";
            next.demoTab = "methods";
            next.methodSpotlightRevealed = !base.methodSpotlightRevealed;
          } else if (da.type === "SET_LAYER_COUNT") {
            next.stageMode = "demo";
            next.demoTab = "layers";
            next.layerRevealCount = da.count;
          } else if (da.type === "MCP_TRIGGER") {
            next.stageMode = "demo";
            next.demoTab = "mcp";
            next.mcpTriggerPulse = base.mcpTriggerPulse + 1;
          } else if (da.type === "SET_MCP_MODE") {
            next.stageMode = "demo";
            next.demoTab = "mcp";
            next.mcpMode = da.mode;
          } else if (da.type === "GRAPH_STEP") {
            next.stageMode = "demo";
            next.demoTab = "graph";
            next.graphWalkIdx = da.idx;
          } else if (da.type === "ADVANCE") {
            if (base.demoTab === "stages") {
              if (base.demoRevealStep < 3) {
                next.demoRevealStep = base.demoRevealStep + 1;
              } else {
                const cycle: BeamerSyncState["demoQuestionKey"][] = ["q3", "q4", "q2", "q1"];
                next.demoQuestionKey = cycle[(cycle.indexOf(base.demoQuestionKey) + 1) % cycle.length];
                next.demoRevealStep = 0;
              }
            } else if (base.demoTab === "methods") {
              if (!base.methodSpotlightRevealed) next.methodSpotlightRevealed = true;
              else {
                next.spotlightMethodIdx = (base.spotlightMethodIdx + 1) % methodsLen;
                next.methodSpotlightRevealed = false;
              }
            } else if (base.demoTab === "layers") {
              next.layerRevealCount = base.layerRevealCount >= layersLen ? 1 : base.layerRevealCount + 1;
            } else if (base.demoTab === "graph") {
              next.graphWalkIdx = base.graphWalkIdx === null ? 0 : (base.graphWalkIdx + 1) % ragLen;
            } else if (base.demoTab === "mcp") {
              next.mcpTriggerPulse = base.mcpTriggerPulse + 1;
            }
          } else if (da.type === "RETREAT") {
            if (base.demoTab === "stages") {
              if (base.demoRevealStep > 0) {
                next.demoRevealStep = base.demoRevealStep - 1;
              } else {
                const cycle: BeamerSyncState["demoQuestionKey"][] = ["q3", "q4", "q2", "q1"];
                next.demoQuestionKey =
                  cycle[(cycle.indexOf(base.demoQuestionKey) - 1 + cycle.length) % cycle.length];
                next.demoRevealStep = 0;
              }
            } else if (base.demoTab === "methods") {
              next.spotlightMethodIdx = (base.spotlightMethodIdx - 1 + methodsLen) % methodsLen;
              next.methodSpotlightRevealed = false;
            } else if (base.demoTab === "layers") {
              next.layerRevealCount = Math.max(1, base.layerRevealCount - 1);
            } else if (base.demoTab === "graph") {
              next.graphWalkIdx =
                base.graphWalkIdx === null ? 0 : (base.graphWalkIdx - 1 + ragLen) % ragLen;
            }
          }
        }
        writePersistedBeamerState(safeModuleId, next);
        return next;
      });
    },
    [baseTotalDuration, data, lanInfo, safeModuleId, scaledPhases]
  );

  const effectiveState: BeamerSyncState = useMemo(
    () =>
      liveState ||
      buildDefaultBeamerState(safeModuleId, data, scaledPhases, readPersistedBeamerState(safeModuleId)),
    [data, liveState, safeModuleId, scaledPhases]
  );

  const effectiveStateRef = useRef(effectiveState);
  effectiveStateRef.current = effectiveState;
  const sendCommandRef = useRef(sendCommand);
  sendCommandRef.current = sendCommand;

  // Keyboard & presentation clicker shortcuts matching Stage rules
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

      const st = effectiveStateRef.current;
      const send = sendCommandRef.current;

      if (e.shiftKey && e.code.startsWith("Digit")) {
        const idx = Number(e.code.replace("Digit", "")) - 1;
        if (idx >= 0 && idx < DEMO_TABS.length) {
          e.preventDefault();
          send("PATCH_STATE", {
            payload: { stageMode: "demo", demoTab: DEMO_TABS[idx].id },
          });
          return;
        }
      }

      if (e.key === "0") {
        send("PATCH_STATE", { payload: { stageMode: "warmup" } });
      } else if (e.key === "1") {
        send("PATCH_STATE", { payload: { stageMode: "stage" } });
      } else if (e.key === "2") {
        send("PATCH_STATE", { payload: { stageMode: "demo" } });
      } else if (e.key === "3") {
        send("PATCH_STATE", { payload: { stageMode: "qr" } });
      } else if (e.key === "4") {
        send("PATCH_STATE", { payload: { stageMode: "outro" } });
      } else if (e.key === "b" || e.key === "B" || e.key === ".") {
        e.preventDefault();
        send("TOGGLE_BLANK");
      } else if (e.key === "t" || e.key === "T") {
        send("TOGGLE_THEME");
      } else if (e.key === "m" || e.key === "M") {
        send("TOGGLE_MUTE");
      } else if (e.key === "s" || e.key === "S") {
        if (st.stageMode === "stage") {
          e.preventDefault();
          send("TOGGLE_SOLUTION");
        }
      } else if (e.key === "r" || e.key === "R") {
        if (st.running && !resetArmed) {
          setResetArmed(true);
        } else {
          setResetArmed(false);
          send("RESET_TIMER");
        }
      } else if (e.key === "+" || e.key === "=") {
        send("ADD_MIN");
      } else if (e.key === "-") {
        send("SUB_MIN");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (st.stageMode === "demo") {
          const methodsLen = Math.max(1, data?.promptMethods.length || 4);
          if (st.demoTab === "methods") {
            if (st.spotlightMethodIdx < methodsLen - 1) {
              send("DEMO_ACTION", {
                demoAction: { type: "SET_METHOD", idx: st.spotlightMethodIdx + 1 },
              });
            } else {
              send("PATCH_STATE", { payload: { demoTab: "layers" } });
            }
          } else {
            const cur = DEMO_TABS.findIndex((t) => t.id === st.demoTab);
            const nextTab = DEMO_TABS[(cur + 1) % DEMO_TABS.length].id;
            send("PATCH_STATE", {
              payload: {
                demoTab: nextTab,
                ...(nextTab === "methods"
                  ? { spotlightMethodIdx: 0, methodSpotlightRevealed: false }
                  : {}),
              },
            });
          }
        } else if (st.stageMode === "stage") {
          send("NEXT_PHASE");
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (st.stageMode === "demo") {
          const methodsLen = Math.max(1, data?.promptMethods.length || 4);
          if (st.demoTab === "methods") {
            if (st.spotlightMethodIdx > 0) {
              send("DEMO_ACTION", {
                demoAction: { type: "SET_METHOD", idx: st.spotlightMethodIdx - 1 },
              });
            } else {
              send("PATCH_STATE", { payload: { demoTab: "stages" } });
            }
          } else {
            const cur = DEMO_TABS.findIndex((t) => t.id === st.demoTab);
            const prevTab = DEMO_TABS[(cur - 1 + DEMO_TABS.length) % DEMO_TABS.length].id;
            send("PATCH_STATE", {
              payload: {
                demoTab: prevTab,
                ...(prevTab === "methods"
                  ? { spotlightMethodIdx: methodsLen - 1, methodSpotlightRevealed: false }
                  : {}),
              },
            });
          }
        } else if (st.stageMode === "stage") {
          send("PREV_PHASE");
        }
      } else if (e.key === "PageDown") {
        e.preventDefault();
        if (st.stageMode === "demo") {
          send("DEMO_ACTION", { demoAction: { type: "ADVANCE" } });
        } else if (st.stageMode === "stage") {
          send("NEXT_PHASE");
        }
      } else if (e.key === "PageUp") {
        e.preventDefault();
        if (st.stageMode === "demo") {
          send("DEMO_ACTION", { demoAction: { type: "RETREAT" } });
        } else if (st.stageMode === "stage") {
          send("PREV_PHASE");
        }
      } else if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        if (st.stageMode === "stage") {
          send("TOGGLE_RUN");
        } else if (st.stageMode === "demo") {
          send("DEMO_ACTION", { demoAction: { type: "ADVANCE" } });
        }
      } else if ((e.key === "n" || e.key === "N") && st.stageMode === "demo") {
        e.preventDefault();
        send("DEMO_ACTION", { demoAction: { type: "ADVANCE" } });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [data?.promptMethods.length, resetArmed]);

  const warmupSets = useMemo(
    () => (data ? normalizeLiveFacilitatorConfig(data.liveFacilitatorConfig).twoTruthsSets : []),
    [data]
  );

  const lanOptions = useMemo(() => {
    if (!lanInfo?.isLanBound) return [] as { url: string; label: string }[];
    const proto = typeof window !== "undefined" ? window.location.protocol : "http:";
    const port =
      lanInfo.port ||
      (typeof window !== "undefined" && window.location.port ? Number(window.location.port) : 3777);
    if (lanInfo.interfaces?.length) {
      return lanInfo.interfaces.map((iface) => ({
        url: `${proto}//${iface.address}:${port}`,
        label: `${iface.address} (${iface.name}${
          iface.kind === "vpn" ? " · VPN" : iface.kind === "virtual" ? " · Virtuell" : ""
        })`,
      }));
    }
    return (lanInfo.lanUrls || []).map((url) => ({ url, label: url }));
  }, [lanInfo]);

  if (loadError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-foreground">
        <p className="text-base font-bold text-destructive">{loadError}</p>
        <a href="#/beamer" className="rounded-lg border px-4 py-2 text-sm font-semibold">
          Zur Trainer-Bühne
        </a>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background p-6 text-sm text-muted-foreground">
        Presenter-Konsole wird geladen…
      </div>
    );
  }

  const activePhase = scaledPhases[effectiveState.phaseIdx] || scaledPhases[0];
  const nextPhase = scaledPhases[effectiveState.phaseIdx + 1] || null;
  const targetQuestionId =
    effectiveState.stageMode === "demo"
      ? effectiveState.demoQuestionKey
      : activePhase?.activeQuestionId;
  const activeQuestion =
    data.testQuestions.find((q) => q.id === targetQuestionId) || data.testQuestions[0];

  const totalScheduleSec = scaledPhases.reduce((s, p) => s + p.durationMin * 60, 0) || 3600;
  const completedBeforeSec = scaledPhases
    .slice(0, effectiveState.phaseIdx)
    .reduce((s, p) => s + p.durationMin * 60, 0);
  const activeElapsedSec = activePhase
    ? Math.max(0, activePhase.durationMin * 60 - effectiveState.secondsLeft)
    : 0;
  const totalElapsedPct = Math.min(
    100,
    Math.round(((completedBeforeSec + activeElapsedSec) / totalScheduleSec) * 100)
  );

  const beamerHash = safeModuleId === DEFAULT_MODULE_ID ? "#/beamer" : `#/m/${safeModuleId}/beamer`;
  const activeDurationPreset = effectiveState.overlay.durationPresetMin || baseTotalDuration;
  const activeWarmupSet = warmupSets[effectiveState.warmupRoundIdx % Math.max(1, warmupSets.length)];

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* Private Trainer Header */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b bg-card/95 px-4 py-2.5 backdrop-blur-md lg:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <Virtual7Logo compact className="text-foreground" />
          <Badge variant="lime" className="font-mono text-xs font-extrabold">
            PRESENTER-KONSOLE (PRIVAT)
          </Badge>
          <Badge variant={channelConnected ? "success" : "outline"} className="gap-1 text-xs">
            <Radio className="h-3.5 w-3.5" />
            <span>{channelConnected ? "Live mit Beamer gekoppelt" : "Warte auf #/beamer-Tab"}</span>
          </Badge>
          {catalog.length > 1 && (
            <select
              aria-label="Modul in Presenter-Konsole wechseln"
              value={safeModuleId}
              onChange={(e) => {
                const nextId = e.target.value;
                sendCommand("SWITCH_MODULE", { payload: { moduleId: nextId } });
                window.location.hash =
                  nextId === DEFAULT_MODULE_ID
                    ? "#/beamer-presenter"
                    : `#/m/${nextId}/beamer-presenter`;
              }}
              className="h-8 rounded-lg border bg-muted/60 px-2 text-xs font-semibold"
            >
              {catalog.map((m) => (
                <option key={m.id} value={m.id}>
                  [{m.level}] {m.domainLabel || m.title}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <HintTooltip
            side="bottom"
            content="Schaltet den akustischen Phasen-Gong auf der Trainer-Bühne stumm oder aktiv (Tastenkürzel: M)."
          >
            <Button
              type="button"
              size="sm"
              variant={effectiveState.audioMuted ? "outline" : "accent"}
              aria-pressed={!effectiveState.audioMuted}
              onClick={(e) => {
                e.currentTarget.blur();
                sendCommand("TOGGLE_MUTE");
              }}
              className="gap-1 font-semibold"
            >
              {effectiveState.audioMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
              <span>{effectiveState.audioMuted ? "Stumm (M)" : "Gong aktiv (M)"}</span>
            </Button>
          </HintTooltip>
          <HintTooltip
            side="bottom"
            content="Spielt den Phasen-Gong einmalig zum Lautstärke-Check auf dem verbundenen Beamer ab."
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.currentTarget.blur();
                sendCommand("TEST_GONG");
              }}
              className="gap-1 font-semibold"
            >
              <Volume2 className="h-4 w-4 text-brand-ink" />
              <span>Gong testen</span>
            </Button>
          </HintTooltip>
          <HintTooltip
            side="bottom"
            content="Wechselt das Farbschema der Trainer-Bühne zwischen hellem Tageslicht-Modus und dunklem Raum-Modus."
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-pressed={effectiveState.darkBeamer}
              onClick={(e) => {
                e.currentTarget.blur();
                sendCommand("TOGGLE_THEME");
              }}
              className="gap-1 font-semibold"
            >
              {effectiveState.darkBeamer ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span>{effectiveState.darkBeamer ? "Tageslicht" : "Dunkel"}</span>
            </Button>
          </HintTooltip>
          <HintTooltip
            side="bottom"
            content="Setzt Timer, aktive Phase und Demo-Stand auf der Trainer-Bühne komplett auf Anfang zurück."
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.currentTarget.blur();
                sendCommand("RESET_SESSION");
              }}
              className="gap-1 font-semibold text-rose-700 hover:bg-rose-500/10 dark:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Session neu starten</span>
            </Button>
          </HintTooltip>
          <HintTooltip
            side="bottom"
            content="Öffnet die synchronisierte Publikums-Ansicht (#/beamer) in einem eigenen Fenster für den Projektor."
          >
            <Button
              type="button"
              size="sm"
              variant="accent"
              onClick={(e) => {
                e.currentTarget.blur();
                openBeamerStageWindow(beamerHash);
              }}
              className="gap-1 font-bold"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Beamer öffnen</span>
            </Button>
          </HintTooltip>
          <a
            href="#/hub"
            className="inline-flex h-8 items-center gap-1 rounded-lg border bg-card px-2.5 text-xs font-semibold hover:bg-muted"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Hub</span>
          </a>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1400px] gap-5 p-4 lg:grid-cols-12 lg:p-6">
        {/* LEFT COLUMN (5 cols): Live Timer, Remote Stage Controls & Mode Switches */}
        <section className="space-y-4 lg:col-span-5">
          {/* Mirrored Countdown & Overtime */}
          <div className="card-elevated space-y-4 rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-ink">
                Beamer-Timer · Phase {effectiveState.phaseIdx + 1}/{scaledPhases.length}
              </span>
              <Badge variant={effectiveState.running ? "success" : "outline"} className="text-xs">
                {effectiveState.running ? "Läuft live" : "Pausiert"}
              </Badge>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div className="flex items-baseline gap-3">
                <span
                  className={`num-tabular font-mono text-5xl font-extrabold leading-none ${
                    effectiveState.secondsLeft === 0
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-foreground"
                  }`}
                >
                  {formatMMSS(effectiveState.secondsLeft)}
                </span>
                {effectiveState.overtimeSeconds > 0 && (
                  <Badge variant="danger" className="num-tabular font-mono text-base font-extrabold">
                    +{formatMMSS(effectiveState.overtimeSeconds)} Overtime
                  </Badge>
                )}
              </div>

              <div className="text-right text-xs text-muted-foreground">
                <div>Gesamt-Fortschritt: {totalElapsedPct} %</div>
                <div>Format: {groupMins.total} Min.</div>
              </div>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-brand-lime transition-all duration-300"
                style={{ width: `${totalElapsedPct}%` }}
              />
            </div>

            {/* Direct Stage Transport Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={effectiveState.running ? "outline" : "accent"}
                onClick={(e) => {
                  e.currentTarget.blur();
                  sendCommand("TOGGLE_RUN");
                }}
                className="gap-1.5 font-bold"
              >
                {effectiveState.running ? (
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
                onClick={(e) => {
                  e.currentTarget.blur();
                  sendCommand("SUB_MIN");
                }}
                className="gap-1 font-mono font-bold"
              >
                <Minus className="h-3.5 w-3.5" />
                <span>1m</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.currentTarget.blur();
                  sendCommand("ADD_MIN");
                }}
                className="gap-1 font-mono font-bold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>1m</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant={resetArmed ? "destructive" : "outline"}
                onClick={(e) => {
                  e.currentTarget.blur();
                  if (effectiveState.running && !resetArmed) {
                    setResetArmed(true);
                    return;
                  }
                  setResetArmed(false);
                  sendCommand("RESET_TIMER");
                }}
                className="gap-1 font-semibold"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{resetArmed ? "Wirklich reset?" : "Reset"}</span>
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={effectiveState.phaseIdx === 0}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sendCommand("PREV_PHASE");
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Vorherige</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={effectiveState.phaseIdx >= scaledPhases.length - 1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sendCommand("NEXT_PHASE");
                  }}
                >
                  <span>Nächste Phase</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant={effectiveState.solutionOpen ? "accent" : "outline"}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sendCommand("TOGGLE_SOLUTION");
                  }}
                  className="gap-1"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Lösung (S)</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={effectiveState.blankScreen ? "accent" : "outline"}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sendCommand("TOGGLE_BLANK");
                  }}
                  className="gap-1"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Blank (B)</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={effectiveState.helpBannerVisible ? "accent" : "outline"}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sendCommand("TOGGLE_HELP_BANNER");
                  }}
                  className="gap-1"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Hilfe-Banner</span>
                </Button>
              </div>
            </div>

            {/* Duration Presets */}
            <div className="flex flex-wrap items-center gap-1.5 border-t pt-3">
              <span className="text-xs font-semibold text-muted-foreground">Dauer-Preset:</span>
              {[30, 45, 60, 90].map((minVal) => (
                <button
                  key={minVal}
                  type="button"
                  aria-pressed={activeDurationPreset === minVal}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sendCommand("SET_DURATION_PRESET", {
                      payload: {
                        overlay: { ...effectiveState.overlay, durationPresetMin: minVal },
                      },
                    });
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    activeDurationPreset === minVal
                      ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                      : "bg-muted/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {minVal} Min.
                </button>
              ))}
            </div>
          </div>

          {/* Remote Beamer Mode & Sub-Mode Controls */}
          <div className="card-elevated space-y-3 rounded-2xl border bg-card p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-brand-ink">
              Bühnen-Modus fernsteuern
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MODE_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sendCommand("PATCH_STATE", { payload: { stageMode: m.id } });
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                    effectiveState.stageMode === m.id
                      ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                      : "bg-muted/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m.num} · {m.label}
                </button>
              ))}
            </div>

            {/* Warm-Up Remote Controls */}
            {effectiveState.stageMode === "warmup" && (
              <div className="space-y-2 border-t pt-3">
                <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Warm-Up · Two Truths fernsteuern
                </div>
                {warmupSets.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    {warmupSets.map((ws, idx) => (
                      <button
                        key={ws.id}
                        type="button"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          sendCommand("WARMUP_ACTION", {
                            warmupAction: { type: "SET_ROUND", roundIdx: idx },
                          });
                        }}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                          effectiveState.warmupRoundIdx % warmupSets.length === idx
                            ? "border-brand-lime bg-secondary text-foreground"
                            : "bg-muted/40 text-muted-foreground"
                        }`}
                      >
                        Runde {idx + 1}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-1.5">
                  {[0, 1, 2].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        sendCommand("WARMUP_ACTION", {
                          warmupAction: { type: "TOGGLE_STATEMENT", idx },
                        });
                      }}
                      className={`rounded-md border px-2.5 py-1 font-mono text-xs font-bold ${
                        effectiveState.warmupRevealed[idx]
                          ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                          : "bg-muted/40 text-muted-foreground"
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      const count = activeWarmupSet?.statements.length || 3;
                      const allOpen = Array.from({ length: count }).every(
                        (_, i) => effectiveState.warmupRevealed[i]
                      );
                      sendCommand("WARMUP_ACTION", {
                        warmupAction: allOpen ? { type: "RESET" } : { type: "REVEAL_ALL", count },
                      });
                    }}
                    className="ml-auto rounded-md border bg-muted/50 px-2.5 py-1 text-xs font-semibold hover:border-brand-lime"
                  >
                    Alle auflösen / Verdecken
                  </button>
                </div>
              </div>
            )}

            {/* Demo Remote Controls */}
            <div className="space-y-2 border-t pt-3">
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Demo-Tab &amp; Frage
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("PATCH_STATE", {
                        payload: { stageMode: "demo", demoTab: t.id },
                      });
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      effectiveState.stageMode === "demo" && effectiveState.demoTab === t.id
                        ? "border-brand-lime bg-secondary text-foreground"
                        : "bg-muted/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_QUESTIONS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("PATCH_STATE", {
                        payload: {
                          stageMode: "demo",
                          demoTab: "stages",
                          demoQuestionKey: q.id,
                          demoRevealStep: 0,
                        },
                      });
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      effectiveState.demoQuestionKey === q.id
                        ? "border-brand-lime bg-brand-lime/20 text-foreground"
                        : "bg-muted/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground">Reveal:</span>
                {[0, 1, 2, 3].map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("PATCH_STATE", {
                        payload: {
                          stageMode: "demo",
                          demoTab: "stages",
                          demoRevealStep: step,
                        },
                      });
                    }}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs font-bold ${
                      effectiveState.demoRevealStep === step
                        ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                        : "bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    {step}/3
                  </button>
                ))}
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sendCommand("PATCH_STATE", {
                      payload: { q4Mutated: !effectiveState.q4Mutated },
                    });
                  }}
                  className="ml-auto rounded-md border bg-muted/50 px-2.5 py-1 text-xs font-semibold hover:border-brand-lime"
                >
                  Q4: {effectiveState.q4Mutated ? "Mutiert (Test)" : "Original"}
                </button>
              </div>

              {/* Demo Tabs 2-5 Sub-Controls */}
              {effectiveState.stageMode === "demo" && effectiveState.demoTab === "methods" && (
                <div className="flex flex-wrap items-center gap-1.5 border-t pt-2">
                  {data.promptMethods.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        sendCommand("DEMO_ACTION", {
                          demoAction: { type: "SET_METHOD", idx },
                        });
                      }}
                      className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                        effectiveState.spotlightMethodIdx % data.promptMethods.length === idx
                          ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                          : "bg-muted/40 text-muted-foreground"
                      }`}
                    >
                      {m.name.split("(")[0].trim()}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("DEMO_ACTION", {
                        demoAction: { type: "TOGGLE_METHOD_REVEAL" },
                      });
                    }}
                    className="ml-auto rounded-md border bg-muted/50 px-2.5 py-1 text-xs font-semibold hover:border-brand-lime"
                  >
                    {effectiveState.methodSpotlightRevealed
                      ? "Ergebnis verdecken"
                      : "Ergebnis aufdecken"}
                  </button>
                </div>
              )}

              {effectiveState.stageMode === "demo" && effectiveState.demoTab === "layers" && (
                <div className="flex flex-wrap items-center gap-1.5 border-t pt-2">
                  <span className="text-xs font-semibold text-muted-foreground">Ebenen:</span>
                  {data.architectureLayers.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        sendCommand("DEMO_ACTION", {
                          demoAction: { type: "SET_LAYER_COUNT", count: idx + 1 },
                        });
                      }}
                      className={`rounded-md border px-2.5 py-1 font-mono text-xs font-bold ${
                        effectiveState.layerRevealCount === idx + 1
                          ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                          : "bg-muted/40 text-muted-foreground"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              )}

              {effectiveState.stageMode === "demo" && effectiveState.demoTab === "graph" && (
                <div className="flex flex-wrap items-center gap-2 border-t pt-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      const ragLen = data.taxonomy?.ragWalkSteps?.length || DEFAULT_RAG_COUNT;
                      const nextIdx =
                        effectiveState.graphWalkIdx === null
                          ? 0
                          : (effectiveState.graphWalkIdx + 1) % ragLen;
                      sendCommand("DEMO_ACTION", {
                        demoAction: { type: "GRAPH_STEP", idx: nextIdx },
                      });
                    }}
                  >
                    Graph-Walk {effectiveState.graphWalkIdx === null ? "starten" : "weiter"}
                  </Button>
                  {effectiveState.graphWalkIdx !== null && (
                    <span className="font-mono text-xs text-muted-foreground">
                      Sprung {effectiveState.graphWalkIdx + 1}/
                      {data.taxonomy?.ragWalkSteps?.length || DEFAULT_RAG_COUNT}
                    </span>
                  )}
                </div>
              )}

              {effectiveState.stageMode === "demo" && effectiveState.demoTab === "mcp" && (
                <div className="flex flex-wrap items-center gap-1.5 border-t pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("DEMO_ACTION", {
                        demoAction: { type: "SET_MCP_MODE", mode: "search" },
                      });
                    }}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                      effectiveState.mcpMode === "search"
                        ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                        : "bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    search_vault
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("DEMO_ACTION", {
                        demoAction: { type: "SET_MCP_MODE", mode: "verify" },
                      });
                    }}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                      effectiveState.mcpMode === "verify"
                        ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                        : "bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    verify_claim
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    variant="accent"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("DEMO_ACTION", { demoAction: { type: "MCP_TRIGGER" } });
                    }}
                    className="ml-auto"
                  >
                    Paket senden
                  </Button>
                </div>
              )}
            </div>

            {/* QR Join Controls */}
            {effectiveState.stageMode === "qr" && (
              <div className="space-y-2 border-t pt-3">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <QrCode className="h-3.5 w-3.5 text-brand-ink" />
                  <span>Intro-Folie, QR-Modus &amp; LAN-Adapter</span>
                </div>
                <div className="flex flex-wrap gap-1.5 border-b pb-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("SET_QR_VIEW", { payload: { qrView: "qr" } });
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      (effectiveState.qrView || "qr") === "qr"
                        ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                        : "bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    QR-Code
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("SET_QR_VIEW", { payload: { qrView: "overview" } });
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      effectiveState.qrView === "overview"
                        ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                        : "bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    Intro-Überblick &amp; Obsidian
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("SET_QR_MODE", { payload: { qrMode: "online" } });
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      effectiveState.qrMode === "online"
                        ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                        : "bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    GitHub Pages
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("SET_QR_MODE", { payload: { qrMode: "local" } });
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      effectiveState.qrMode === "local"
                        ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                        : "bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    Lokal / Offline-LAN
                  </button>
                </div>
                {effectiveState.qrMode === "local" && lanOptions.length > 0 && (
                  <select
                    aria-label="Netzwerk-Adapter in Konsole wählen"
                    value={effectiveState.selectedLanUrl || lanOptions[0].url}
                    onChange={(e) =>
                      sendCommand("SET_LAN_URL", {
                        payload: { selectedLanUrl: e.target.value },
                      })
                    }
                    className="h-8 w-full rounded-lg border bg-muted/60 px-2 font-mono text-xs font-semibold"
                  >
                    {lanOptions.map((opt) => (
                      <option key={opt.url} value={opt.url}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {/* Outro Toggle */}
            {effectiveState.stageMode === "outro" && (
              <div className="space-y-2 border-t pt-3">
                <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Outro-Ansicht
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("SET_OUTRO_VIEW", { payload: { outroView: "debrief" } });
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      effectiveState.outroView === "debrief"
                        ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                        : "bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    Abschlussrunde
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sendCommand("SET_OUTRO_VIEW", { payload: { outroView: "battle" } });
                    }}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      effectiveState.outroView === "battle"
                        ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                        : "bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <Swords className="h-3.5 w-3.5" />
                    <span>Optional: Beispiel-Vergleich</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Private Moderation & Coaching Compass */}
          <div
            data-testid="presenter-coaching-guide"
            className="card-elevated space-y-3 rounded-2xl border border-brand-lime/45 bg-card p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-ink">
                <Sparkles className="h-4 w-4" />
                <span>Moderations- &amp; Begleit-Kompass (Nur für dich)</span>
              </div>
              <Badge variant="outline" className="font-mono text-[10px]">
                {Object.values(introChecks).filter(Boolean).length}/{INTRO_CHECKLIST_ITEMS.length} Intro
              </Badge>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                5-Minuten-Intro Checkliste
              </div>
              {INTRO_CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(introChecks[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                      checked
                        ? "border-brand-lime/55 bg-secondary/45 text-muted-foreground line-through"
                        : "bg-muted/25 text-foreground hover:bg-muted/45"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setIntroChecks((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="mt-0.5 h-3.5 w-3.5 accent-[#8DA62A]"
                    />
                    <span>{item.label}</span>
                  </label>
                );
              })}
            </div>

            <div className="grid gap-2 border-t pt-2.5 text-[11px] sm:grid-cols-2">
              <div className="rounded-xl border bg-muted/25 p-2.5">
                <div className="font-bold text-foreground">4 Runden im Raum (Praxis)</div>
                <ul className="mt-1 space-y-1 text-muted-foreground">
                  <li><strong>Min. 26:</strong> Start-Hürden lösen (Split-Screen / Weg A)</li>
                  <li><strong>Min. 32:</strong> „+ Neuer Chat?“ + Regel oben? prüfen</li>
                  <li><strong>Min. 40:</strong> Obsidian Backlinks &amp; 3-Wege-RAG zeigen</li>
                  <li><strong>Min. 44:</strong> Qualitäts-Check (4.1) + Spickzettel (4.3)</li>
                </ul>
              </div>
              <div className="rounded-xl border bg-muted/25 p-2.5">
                <div className="font-bold text-foreground">3 goldene Coaching-Regeln</div>
                <ul className="mt-1 space-y-1 text-muted-foreground">
                  <li><strong>1.</strong> Hände weg von fremder Tastatur — nur Fragen stellen</li>
                  <li><strong>2.</strong> Ohne Account sofort zu zweit oder in 4.4 starten</li>
                  <li><strong>3.</strong> Halluzination auf Stufe 2? Super Lernmoment zeigen!</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Private Room Disaster & Troubleshooting Tips */}
          <div className="card-elevated space-y-3 rounded-2xl border border-amber-500/40 bg-card p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              <ShieldAlert className="h-4 w-4" />
              <span>Störungs-Playbook &amp; Tipps (Nur hier sichtbar)</span>
            </div>
            <div className="space-y-2.5">
              {ROOM_TRIAGE_CARDS.map((card) => (
                <div key={card.title} className="rounded-xl border bg-muted/35 p-3">
                  <div className="text-xs font-bold text-foreground">{card.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{card.action}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN (7 cols): Current & Next Phase Script + Solutions + Full Runbook */}
        <section className="space-y-4 lg:col-span-7">
          {/* Current & Next Phase Cue */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card-elevated space-y-2.5 rounded-2xl border-2 border-brand-lime/60 bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="lime" className="text-xs font-extrabold">
                  JETZT · Phase {activePhase?.number} ({activePhase?.durationMin} Min.)
                </Badge>
                <span className="font-mono text-xs text-muted-foreground">
                  {activePhase?.timeRange}
                </span>
              </div>
              <h2 className="font-display text-lg font-extrabold text-foreground">
                {activePhase?.title}
              </h2>
              <p className="text-sm font-semibold text-brand-ink">
                „{activePhase?.keyTakeaway}“
              </p>
              <div className="space-y-1 border-t pt-2 text-xs text-muted-foreground">
                <div>
                  <strong className="text-foreground">Web: </strong>
                  {activePhase?.modeCues.web}
                </div>
                <div>
                  <strong className="text-foreground">IDE/Agent: </strong>
                  {activePhase?.modeCues.agent}
                </div>
              </div>
            </div>

            <div className="card-elevated space-y-2.5 rounded-2xl border bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className="text-xs font-bold">
                  DANACH · {nextPhase ? `Phase ${nextPhase.number}` : "Abschluss"}
                </Badge>
                {nextPhase && (
                  <span className="font-mono text-xs text-muted-foreground">
                    {nextPhase.durationMin} Min.
                  </span>
                )}
              </div>
              <h2 className="font-display text-lg font-bold text-foreground">
                {nextPhase ? nextPhase.title : "Abschluss, Prompt-Vergleich & Montagmorgen-Plan"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {nextPhase
                  ? nextPhase.keyTakeaway
                  : "Spickzettel & eigene Regel-Vorlage sichern und 1 konkrete Aufgabe für den Montagmorgen-Plan festlegen!"}
              </p>
            </div>
          </div>

          {/* Active Question Trainer Solution */}
          {activeQuestion && (
            <div className="card-elevated space-y-2 rounded-2xl border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-ink">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Trainer-Lösung · Testfrage {activeQuestion.number}</span>
                </div>
                {activeQuestion.isTrap && (
                  <Badge variant="danger" className="text-xs">
                    Fangfrage · [Nicht in Quelle]
                  </Badge>
                )}
              </div>
              <p className="text-sm font-bold text-foreground">„{activeQuestion.question}“</p>
              <p className="rounded-xl border bg-muted/40 p-3 text-sm leading-relaxed text-foreground">
                {activeQuestion.solutionSummary}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-brand-ink" />
                <span>Beobachtung: {activeQuestion.whatToWatch}</span>
              </div>
            </div>
          )}

          {/* Complete Runbook 2.0 Word-for-Word Cue Cards */}
          <div className="card-elevated space-y-3 rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-ink">
                <BellRing className="h-4 w-4" />
                <span>Vollständiges Runbook-Skript (Wort-für-Wort Moderation)</span>
              </div>
              <a
                href={beamerHash}
                onClick={(e) => {
                  e.preventDefault();
                  openBeamerStageWindow(beamerHash);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>#/beamer</span>
              </a>
            </div>

            <div className="space-y-2.5">
              {runbookBlocks.map((blk) => (
                <div key={blk.id} className="rounded-xl border bg-muted/30 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold text-brand-ink">
                      {blk.badge}
                    </span>
                    <span className="text-xs font-bold text-foreground">{blk.title}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground">{blk.script}</p>
                </div>
              ))}
            </div>

            {safeModuleId === "context-engineering-projekt" && (
              <div className="rounded-xl border border-brand-lime/40 bg-secondary/35 p-3.5 text-xs leading-relaxed text-foreground">
                <div className="flex items-center gap-1.5 font-bold text-brand-ink">
                  <AlertTriangle className="h-4 w-4" />
                  <span>L2 Kernbank 2026 Quick-Checks:</span>
                </div>
                <p className="mt-1">
                  Budget: <strong>1.800.000 EUR</strong> · Ist Q1–Q3: <strong>1.260.000 EUR</strong>{" "}
                  (70,0 %) · Abweichung <strong>+25.000 EUR</strong> aus AP-06 · Vault-Lint:{" "}
                  <code>lieferanten-mail-notiz.md</code> (14.04., <strong>6h RTO</strong>) vs.{" "}
                  <code>sla-betriebsmodell.md</code> (01.07., <strong>4h RTO</strong>).
                </p>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <HelpCircle className="h-3.5 w-3.5 shrink-0" />
              <span>
                Alle Änderungen werden live per BroadcastChannel &amp; localStorage an #/beamer übertragen.
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
