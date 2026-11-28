import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  ExternalLink,
  HelpCircle,
  LayoutGrid,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  Radio,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Sun,
  Users,
  Volume2,
} from "lucide-react";
import { Virtual7Logo } from "@/components/Virtual7Logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  createBeamerChannel,
  readPersistedBeamerState,
  writePersistedBeamerState,
  type BeamerSyncAction,
  type BeamerSyncState,
} from "@/lib/beamerSync";
import { DEFAULT_MODULE_ID, fetchCatalog, fetchModuleData } from "@/lib/moduleLoader";
import { computePhaseGroupMinutes, scalePhasesExact } from "@/lib/scalePhases";
import { playTestGong } from "@/lib/soundFx";
import type { BeamerStageMode, ModuleCatalogEntry, WorkshopDataset } from "@/types/workshop";

function formatMMSS(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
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

const RUNBOOK_BLOCKS = [
  {
    id: "warmup",
    badge: "Min. 00–03 · 0: Warm-Up",
    title: "BCG 758-Consultant Jagged Frontier + Two Truths & an AI Lie",
    script:
      "„KI liefert +40 % bessere Ergebnisse innerhalb ihrer Grenze — aber −19 Prozentpunkte schlechter außerhalb, wenn wir blind vertrauen. Welche dieser 3 Aussagen ist erfunden? Kurzes Handzeichen!“",
  },
  {
    id: "demo",
    badge: "Min. 03–10 · 2: Demo (q3 → q4 → Live-Check)",
    title: "Fangfrage zuerst, dann Kontext-Check & Vault-Audit",
    script:
      "„Startet auf Q3 (Fangfrage): Space zeigt Stufe 1 (rät frei) → Stufe 2 ([Nicht in Quelle]) → Stufe 3 (_index.md). Danach Q4 (lokaler Wert schlägt Trainingswissen), dann Shift+6 für einen spontanen Live-Check + lint_vault!“",
  },
  {
    id: "aha",
    badge: "Min. 10–25 · Phase 2: Aha-Kern",
    title: "Alle am gleichen Fall · Hallucination Bounty + Compound Rule",
    script:
      "„Kein Split im Raum! Erst 4 Min. Hallucination Bounty (wer entlarvt den Fehler zuerst mit Dateiname?), dann Faded Guardrail Template gemeinsam reparieren, am Ende 1 Fehler = 1 dauerhafte Regel formulieren.“",
  },
  {
    id: "praxis",
    badge: "Min. 25–50 · Phase 3: Praxis-Sprint",
    title: "Live Focus Lanes (Browser vs. IDE/Agent) + Min-43/48 Validator-Cue",
    script:
      "„Grüner Zettel = läuft, roter Zettel = stille Hilfe! In 3er-Tischen alle 6 Min. Driver/Architect/Critic rotieren. Bei 7 Min. Restzeit (Min. 43/48): Alle kopieren den Zwischenstand in Schritt 04 in den OutputValidator!“",
  },
  {
    id: "debrief",
    badge: "Min. 50–60 · 4: Outro & Showdown",
    title: "2-Min. Peer Audit + Prompt Battle + W³ + Montag 2×2",
    script:
      "„2 Min. Nachbar-Audit (4 binäre Checks), 3 Min. Side-by-Side Prompt Battle (welcher Guardrail hat gestoppt?), dann What / So What / Now What, 2×2-Matrix & 72h-Commitment: Heute war Stunde 1 von 10!“",
  },
];

const ROOM_TRIAGE_CARDS = [
  {
    title: "VPN / Firewall blockiert ChatGPT oder Claude.ai",
    action:
      "Sofort auf Langdock, M365 Copilot oder Google Gemini ausweichen — ODER 100 % lokal im In-Browser-Faktenprüfer & Output-Validator arbeiten (kein Login nötig).",
  },
  {
    title: "Teilnehmer:in hat keinen KI-Account",
    action:
      "Direkt als Mob-Prompting-Rolle (Architect oder Critic) im 2er/3er-Tandem einbinden + lokalen Faktenprüfer nutzen.",
  },
  {
    title: "Raum-WLAN blockiert GitHub Pages",
    action:
      "Lokal start-beamer.bat --lan (bzw. ./start-beamer.sh --lan) starten → in 3: QR Join auf „Lokal / Offline-LAN“ umschalten.",
  },
  {
    title: "KI halluziniert trotzdem auf Stufe 2",
    action:
      "Perfekter Lernmoment! Prüfen: (1) frischer Chat gestartet? (2) Steht „Kein Vorwissen ergänzen“ oben? (3) Sofort als Compound Rule nachhärten.",
  },
];

export function BeamerPresenterPage({ moduleId }: { moduleId: string }) {
  const safeModuleId = moduleId || DEFAULT_MODULE_ID;
  const [data, setData] = useState<WorkshopDataset | null>(null);
  const [catalog, setCatalog] = useState<ModuleCatalogEntry[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [liveState, setLiveState] = useState<BeamerSyncState | null>(() => {
    const p = readPersistedBeamerState(safeModuleId);
    if (!p) return null;
    return {
      moduleId: safeModuleId,
      stageMode: p.stageMode || "stage",
      phaseIdx: typeof p.phaseIdx === "number" ? p.phaseIdx : 0,
      secondsLeft: typeof p.secondsLeft === "number" ? p.secondsLeft : 600,
      overtimeSeconds: typeof p.overtimeSeconds === "number" ? p.overtimeSeconds : 0,
      running: Boolean(p.running),
      darkBeamer: Boolean(p.darkBeamer),
      blankScreen: Boolean(p.blankScreen),
      helpBannerVisible: Boolean(p.helpBannerVisible),
      demoTab: p.demoTab || "stages",
      demoQuestionKey: p.demoQuestionKey || "q3",
      demoRevealStep: typeof p.demoRevealStep === "number" ? p.demoRevealStep : 0,
      q4Mutated: p.q4Mutated ?? true,
      overlay: {
        unitLabel: p.overlay?.unitLabel || "",
        timeSlot: p.overlay?.timeSlot || "",
        outroBanner: p.overlay?.outroBanner || "",
        organizerNote: p.overlay?.organizerNote || "",
        roomHint: p.overlay?.roomHint || "",
        durationPresetMin: p.overlay?.durationPresetMin ?? null,
      },
      updatedAt: p.updatedAt || Date.now(),
    };
  });
  const [resetArmed, setResetArmed] = useState(false);
  const [channelConnected, setChannelConnected] = useState(false);

  const channel = useMemo(
    () =>
      createBeamerChannel((msg) => {
        if (msg.type === "STATE_SNAPSHOT") {
          setChannelConnected(true);
          if (!msg.state.moduleId || msg.state.moduleId === safeModuleId) {
            setLiveState(msg.state);
          }
        }
      }),
    [safeModuleId]
  );

  useEffect(() => {
    channel.post({ type: "COMMAND", action: "REQUEST_SYNC" });
    return () => {
      channel.close();
    };
  }, [channel]);

  useEffect(() => {
    let active = true;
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

  const scaledPhases = useMemo(() => {
    if (!data) return [];
    const baseTotal = data.phases.reduce((sum, p) => sum + p.durationMin, 0) || 60;
    const target = liveState?.overlay?.durationPresetMin || baseTotal;
    return scalePhasesExact(data.phases, target);
  }, [data, liveState?.overlay?.durationPresetMin]);

  const groupMins = useMemo(() => computePhaseGroupMinutes(scaledPhases), [scaledPhases]);

  const sendCommand = useCallback(
    (action: BeamerSyncAction, payload?: Partial<BeamerSyncState>) => {
      if (action === "TEST_GONG") {
        playTestGong();
      }
      channel.post({ type: "COMMAND", action, payload });

      // Optimistically mirror into local state & storage so console works even standalone
      setLiveState((prev) => {
        if (!prev) return prev;
        const next: BeamerSyncState = {
          ...prev,
          ...payload,
          updatedAt: Date.now(),
        };
        if (action === "TOGGLE_THEME") next.darkBeamer = !prev.darkBeamer;
        if (action === "TOGGLE_BLANK") next.blankScreen = !prev.blankScreen;
        if (action === "TOGGLE_HELP_BANNER") next.helpBannerVisible = !prev.helpBannerVisible;
        if (action === "TOGGLE_RUN") next.running = !prev.running;
        if (action === "ADD_MIN") next.secondsLeft = prev.secondsLeft + 60;
        if (action === "SUB_MIN") next.secondsLeft = Math.max(0, prev.secondsLeft - 60);
        writePersistedBeamerState(safeModuleId, next);
        return next;
      });
    },
    [channel, safeModuleId]
  );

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

  const effectiveState: BeamerSyncState = liveState || {
    moduleId: safeModuleId,
    stageMode: "stage",
    phaseIdx: 0,
    secondsLeft: (scaledPhases[0]?.durationMin || 10) * 60,
    overtimeSeconds: 0,
    running: false,
    darkBeamer: false,
    blankScreen: false,
    helpBannerVisible: false,
    demoTab: "stages",
    demoQuestionKey: "q3",
    demoRevealStep: 0,
    q4Mutated: true,
    overlay: {
      unitLabel: data.eventOverlay?.unitLabel || data.meta.cluster,
      timeSlot: data.eventOverlay?.timeSlot || data.meta.timeSlot,
      outroBanner: data.eventOverlay?.outroBanner || "",
      organizerNote: data.eventOverlay?.organizerNote || "",
      roomHint: data.eventOverlay?.roomHint || "",
      durationPresetMin: null,
    },
    updatedAt: Date.now(),
  };

  const activePhase = scaledPhases[effectiveState.phaseIdx] || scaledPhases[0];
  const nextPhase = scaledPhases[effectiveState.phaseIdx + 1] || null;
  const activeQuestion =
    data.testQuestions.find((q) => q.id === activePhase?.activeQuestionId) ||
    data.testQuestions[0];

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

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* Private Trainer Header */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b bg-card/95 px-4 py-2.5 backdrop-blur-md lg:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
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

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => sendCommand("TEST_GONG")}
            className="gap-1.5 font-semibold"
          >
            <Volume2 className="h-4 w-4 text-brand-ink" />
            <span>Gong testen</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => sendCommand("TOGGLE_THEME")}
            className="gap-1.5 font-semibold"
          >
            {effectiveState.darkBeamer ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>{effectiveState.darkBeamer ? "Tageslicht" : "Dunkel"}</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="accent"
            onClick={() => window.open(beamerHash, "v7-beamer-stage", "noopener")}
            className="gap-1.5 font-bold"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Beamer öffnen</span>
          </Button>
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
                onClick={() => sendCommand("TOGGLE_RUN")}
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
                onClick={() => sendCommand("SUB_MIN")}
                className="gap-1 font-mono font-bold"
              >
                <Minus className="h-3.5 w-3.5" />
                <span>1m</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => sendCommand("ADD_MIN")}
                className="gap-1 font-mono font-bold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>1m</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant={resetArmed ? "destructive" : "outline"}
                onClick={() => {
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
                  onClick={() => sendCommand("PREV_PHASE")}
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Vorherige</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={effectiveState.phaseIdx >= scaledPhases.length - 1}
                  onClick={() => sendCommand("NEXT_PHASE")}
                >
                  <span>Nächste Phase</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant={effectiveState.blankScreen ? "accent" : "outline"}
                  onClick={() => sendCommand("TOGGLE_BLANK")}
                  className="gap-1"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Blank (B)</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={effectiveState.helpBannerVisible ? "accent" : "outline"}
                  onClick={() => sendCommand("TOGGLE_HELP_BANNER")}
                  className="gap-1"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Hilfe-Banner</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Remote Beamer Mode & Demo Controls */}
          <div className="card-elevated space-y-3 rounded-2xl border bg-card p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-brand-ink">
              Bühnen-Modus fernsteuern
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MODE_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => sendCommand("REQUEST_SYNC", { stageMode: m.id })}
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

            <div className="space-y-2 border-t pt-3">
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Demo-Tab &amp; Frage
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      sendCommand("REQUEST_SYNC", { stageMode: "demo", demoTab: t.id })
                    }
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
                    onClick={() =>
                      sendCommand("REQUEST_SYNC", {
                        stageMode: "demo",
                        demoTab: "stages",
                        demoQuestionKey: q.id,
                        demoRevealStep: 0,
                      })
                    }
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
                    onClick={() =>
                      sendCommand("REQUEST_SYNC", {
                        stageMode: "demo",
                        demoTab: "stages",
                        demoRevealStep: step,
                      })
                    }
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
                  onClick={() =>
                    sendCommand("REQUEST_SYNC", { q4Mutated: !effectiveState.q4Mutated })
                  }
                  className="ml-auto rounded-md border bg-muted/50 px-2.5 py-1 text-xs font-semibold hover:border-brand-lime"
                >
                  Q4: {effectiveState.q4Mutated ? "Mutiert (Test)" : "Original"}
                </button>
              </div>
            </div>
          </div>

          {/* Private Room Disaster & Sticky-Note Triage */}
          <div className="card-elevated space-y-3 rounded-2xl border border-amber-500/40 bg-card p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              <ShieldAlert className="h-4 w-4" />
              <span>Störungs-Playbook &amp; Sticky-Note Triage (Nur hier sichtbar)</span>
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
                {nextPhase ? nextPhase.title : "Peer Audit, Prompt Battle & Monday Lock-In"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {nextPhase
                  ? nextPhase.keyTakeaway
                  : "2×2 Workflow Audit Matrix & 72h-Commitment einsammeln — Hour 1 of 10!"}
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
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>#/beamer</span>
              </a>
            </div>

            <div className="space-y-2.5">
              {RUNBOOK_BLOCKS.map((blk) => (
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
