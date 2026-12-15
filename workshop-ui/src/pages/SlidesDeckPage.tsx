import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Coffee,
  Eye,
  EyeOff,
  Grid2x2,
  Lock,
  Maximize2,
  MessageSquareText,
  Minimize2,
  Monitor,
  Moon,
  PencilLine,
  PlayCircle,
  Presentation,
  RotateCcw,
  ShieldAlert,
  Sun,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { Virtual7Logo } from "@/components/Virtual7Logo";
import { Block02Visual } from "@/components/slides/Block02Visuals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getDeckForOptions,
  SLIDE_BLOCK_META,
  SLIDE_FORMATS,
  WORKSHOP_PUBLIC_URL,
  type SlideFormatId,
  type V7SlideSpec,
} from "@/data/v7MasterDeck";
import {
  createSlidesChannel,
  DEFAULT_SLIDES_OVERLAY,
  readSlidesOverlay,
  readSlidesSyncState,
  writeSlidesOverlay,
  writeSlidesSyncState,
  type SlidesSessionOverlay,
  type SlidesSyncState,
} from "@/lib/beamerSync";
import { DEFAULT_MODULE_ID } from "@/lib/moduleLoader";
import { useWebMcpTool } from "@/lib/webMcp";

interface SlidesDeckPageProps {
  moduleId: string;
}

export function SlidesDeckPage({ moduleId }: SlidesDeckPageProps) {
  const safeModuleId = moduleId || DEFAULT_MODULE_ID;

  const [syncState, setSyncState] = useState<SlidesSyncState>(() =>
    readSlidesSyncState(safeModuleId)
  );
  const [overlay, setOverlay] = useState<SlidesSessionOverlay>(() => readSlidesOverlay());
  const [gridOpen, setGridOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [draftOverlay, setDraftOverlay] = useState<SlidesSessionOverlay>(overlay);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const channelRef = useRef<ReturnType<typeof createSlidesChannel> | null>(null);

  const deck = useMemo(
    () =>
      getDeckForOptions({
        format: syncState.format,
        includeReserve: syncState.includeReserve,
        includeFramework: syncState.includeFramework,
      }),
    [syncState.format, syncState.includeFramework, syncState.includeReserve]
  );

  const currentIdx = useMemo(() => {
    const found = deck.findIndex((s) => s.id === syncState.slideId);
    return found >= 0 ? found : 0;
  }, [deck, syncState.slideId]);

  const activeSlide: V7SlideSpec = deck[currentIdx] || deck[0];

  const updateState = useCallback(
    (updater: (prev: SlidesSyncState) => SlidesSyncState) => {
      setSyncState((prev) => {
        const next: SlidesSyncState = {
          ...updater(prev),
          updatedAt: Date.now(),
        };
        writeSlidesSyncState(safeModuleId, next);
        channelRef.current?.post({
          type: "state",
          moduleId: safeModuleId,
          state: next,
          from: "slides",
        });
        return next;
      });
    },
    [safeModuleId]
  );

  // Sync dark mode on document root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", syncState.darkMode);
    return () => {
      root.classList.remove("dark");
    };
  }, [syncState.darkMode]);

  // Listen to Presenter Console sync channel
  useEffect(() => {
    const channel = createSlidesChannel((msg) => {
      if (msg.type === "request-sync" && msg.moduleId === safeModuleId && msg.from === "presenter") {
        channel.post({
          type: "state",
          moduleId: safeModuleId,
          state: readSlidesSyncState(safeModuleId),
          from: "slides",
        });
        channel.post({
          type: "overlay",
          overlay: readSlidesOverlay(),
          from: "slides",
        });
        return;
      }
      if (msg.type === "state" && msg.moduleId === safeModuleId && msg.from === "presenter") {
        setSyncState(msg.state);
        writeSlidesSyncState(safeModuleId, msg.state);
        return;
      }
      if (msg.type === "overlay" && msg.from === "presenter") {
        setOverlay(msg.overlay);
        setDraftOverlay(msg.overlay);
        writeSlidesOverlay(msg.overlay);
      }
    });
    channelRef.current = channel;
    channel.post({ type: "request-sync", moduleId: safeModuleId, from: "slides" });
    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [safeModuleId]);

  // Keep fullscreen indicator synced
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const goToIndex = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(deck.length - 1, idx));
      const target = deck[clamped];
      if (!target) return;
      updateState((prev) => ({
        ...prev,
        slideId: target.id,
        blankScreen: false,
      }));
    },
    [deck, updateState]
  );

  const goNext = useCallback(() => {
    goToIndex(currentIdx + 1);
  }, [currentIdx, goToIndex]);

  const goPrev = useCallback(() => {
    goToIndex(currentIdx - 1);
  }, [currentIdx, goToIndex]);

  const setFormat = useCallback(
    (format: SlideFormatId) => {
      updateState((prev) => {
        const nextFramework = format === "halbtag";
        const nextDeck = getDeckForOptions({
          format,
          includeReserve: prev.includeReserve,
          includeFramework: nextFramework,
        });
        const keepId = nextDeck.some((s) => s.id === prev.slideId)
          ? prev.slideId
          : nextDeck[0]?.id || "01";
        return {
          ...prev,
          format,
          includeFramework: nextFramework,
          slideId: keepId,
        };
      });
    },
    [updateState]
  );

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      toast.info("Vollbild wird im aktuellen Browserfenster blockiert.");
    }
  }, []);

  // Keyboard & Clicker navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (isTyping || overlayOpen) return;

      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        updateState((p) => ({ ...p, blankScreen: !p.blankScreen }));
      } else if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        updateState((p) => ({ ...p, darkMode: !p.darkMode }));
      } else if (e.key === "g" || e.key === "G") {
        e.preventDefault();
        setGridOpen((v) => !v);
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        setNotesOpen((v) => !v);
      } else if (e.key === "o" || e.key === "O") {
        e.preventDefault();
        setDraftOverlay(overlay);
        setOverlayOpen(true);
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        void toggleFullscreen();
      } else if (e.key === "Escape") {
        setGridOpen(false);
        updateState((p) => (p.blankScreen ? { ...p, blankScreen: false } : p));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, overlay, overlayOpen, toggleFullscreen, updateState]);

  const handleSaveOverlay = useCallback(
    (nextOverlay: SlidesSessionOverlay) => {
      setOverlay(nextOverlay);
      writeSlidesOverlay(nextOverlay);
      channelRef.current?.post({
        type: "overlay",
        overlay: nextOverlay,
        from: "slides",
      });
      setOverlayOpen(false);
      toast.success("Session-Daten lokal für diese Präsentation gespeichert.");
    },
    []
  );

  // WebMCP integration for Slides
  useWebMcpTool({
    name: "slides_get_state",
    description:
      "Liest aktuelles Format, Folien-ID, Folienindex und verfügbare Folien der virtual7 Web-Präsentation aus.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    execute: () => ({
      format: syncState.format,
      slideId: activeSlide.id,
      slideTitle: activeSlide.title,
      index: currentIdx + 1,
      total: deck.length,
      r3Unlocked: syncState.r3Unlocked,
      includeReserve: syncState.includeReserve,
      includeFramework: syncState.includeFramework,
      overlay,
    }),
  });

  useWebMcpTool({
    name: "slides_navigate",
    description: "Wechselt in der virtual7 Web-Präsentation auf eine Folien-ID oder ein Format.",
    inputSchema: {
      type: "object",
      properties: {
        slideId: { type: "string", description: "Folien-ID z. B. '01', '09', '22', 'A1', 'R3', 'C1'" },
        format: { type: "string", enum: ["kompakt", "standard", "halbtag"] },
      },
    },
    execute: (input) => {
      const nextFormat =
        input.format === "kompakt" || input.format === "standard" || input.format === "halbtag"
          ? input.format
          : syncState.format;
      const slideId = typeof input.slideId === "string" ? input.slideId.trim() : "";
      let resolvedSlideId = activeSlide.id;
      updateState((prev) => {
        const needsReserve = slideId.startsWith("R") ? true : prev.includeReserve;
        const needsFramework = slideId === "C1" ? true : prev.includeFramework;
        const nextDeck = getDeckForOptions({
          format: nextFormat,
          includeReserve: needsReserve,
          includeFramework: needsFramework,
        });
        const matched = nextDeck.find((s) => s.id === slideId);
        resolvedSlideId = matched ? matched.id : nextDeck[0]?.id || "01";
        return {
          ...prev,
          format: nextFormat,
          includeReserve: needsReserve,
          includeFramework: needsFramework,
          slideId: resolvedSlideId,
          blankScreen: false,
        };
      });
      return { ok: true, format: nextFormat, slideId: resolvedSlideId };
    },
  });

  const beamerHref =
    safeModuleId === DEFAULT_MODULE_ID ? "#/beamer" : `#/m/${safeModuleId}/beamer`;
  const presenterHref =
    safeModuleId === DEFAULT_MODULE_ID
      ? "#/beamer-presenter"
      : `#/m/${safeModuleId}/beamer-presenter`;
  const appHref = safeModuleId === DEFAULT_MODULE_ID ? "#/" : `#/m/${safeModuleId}`;

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      {/* Compact Presenter Header */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b bg-card/95 px-3 py-2 backdrop-blur-md sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Virtual7Logo compact className="text-foreground" />
          <div className="hidden items-center gap-1.5 sm:flex">
            <Badge variant="outline" className="font-mono text-[11px]">
              Web-Präsentation
            </Badge>
            <span className="text-xs font-semibold text-muted-foreground">
              {SLIDE_BLOCK_META[activeSlide.block].shortLabel}
            </span>
          </div>
          {/* Format Switcher */}
          <div
            role="group"
            aria-label="Workshop-Format wählen"
            className="inline-flex items-center rounded-xl border bg-muted/75 p-0.5"
          >
            {(["kompakt", "standard", "halbtag"] as SlideFormatId[]).map((fmtId) => {
              const preset = SLIDE_FORMATS[fmtId];
              const active = syncState.format === fmtId;
              return (
                <button
                  key={fmtId}
                  type="button"
                  data-testid={`slides-format-${fmtId}`}
                  title={`${preset.label} (${preset.durationLabel}): ${preset.shortDesc}`}
                  aria-pressed={active}
                  onClick={() => setFormat(fmtId)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                    active
                      ? "bg-brand-lime text-brand-obsidian shadow-sm"
                      : "text-foreground/90 hover:bg-background/60"
                  }`}
                >
                  {preset.label}
                  <span className="ml-1 hidden font-mono text-[10px] xl:inline">
                    ({preset.durationLabel})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={syncState.includeReserve ? "accent" : "outline"}
            data-testid="slides-toggle-reserve"
            aria-pressed={syncState.includeReserve}
            onClick={() =>
              updateState((p) => {
                const nextReserve = !p.includeReserve;
                const nextDeck = getDeckForOptions({
                  format: p.format,
                  includeReserve: nextReserve,
                  includeFramework: p.includeFramework,
                });
                const keepId = nextDeck.some((s) => s.id === p.slideId)
                  ? p.slideId
                  : nextDeck[0]?.id || "01";
                return { ...p, includeReserve: nextReserve, slideId: keepId };
              })
            }
            className="h-8 text-xs font-semibold"
          >
            Reserve R1–R7
          </Button>

          <Button
            type="button"
            size="sm"
            variant={syncState.includeFramework ? "accent" : "outline"}
            data-testid="slides-toggle-framework"
            aria-pressed={syncState.includeFramework}
            onClick={() =>
              updateState((p) => ({ ...p, includeFramework: !p.includeFramework }))
            }
            className="hidden h-8 text-xs font-semibold sm:inline-flex"
          >
            Rahmen C1
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="slides-open-overlay"
            onClick={() => {
              setDraftOverlay(overlay);
              setOverlayOpen(true);
            }}
            className="h-8 gap-1 text-xs font-semibold"
          >
            <PencilLine className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Session-Daten</span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant={gridOpen ? "accent" : "outline"}
            data-testid="slides-toggle-grid"
            aria-pressed={gridOpen}
            onClick={() => setGridOpen((v) => !v)}
            className="h-8 gap-1 text-xs font-semibold"
          >
            <Grid2x2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Übersicht</span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant={notesOpen ? "accent" : "outline"}
            data-testid="slides-toggle-notes"
            aria-pressed={notesOpen}
            onClick={() => setNotesOpen((v) => !v)}
            className="h-8 gap-1 text-xs font-semibold"
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Notizen</span>
          </Button>

          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label={syncState.darkMode ? "Tageslicht-Modus (T)" : "Dunkel-Modus (T)"}
            onClick={() => updateState((p) => ({ ...p, darkMode: !p.darkMode }))}
            className="h-8 w-8"
          >
            {syncState.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Button
            type="button"
            size="icon"
            variant={syncState.blankScreen ? "accent" : "outline"}
            aria-label="Blank Screen (B)"
            onClick={() => updateState((p) => ({ ...p, blankScreen: !p.blankScreen }))}
            className="h-8 w-8"
          >
            <EyeOff className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label={isFullscreen ? "Vollbild beenden (F)" : "Vollbild (F)"}
            onClick={() => void toggleFullscreen()}
            className="hidden h-8 w-8 sm:inline-flex"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>

          <a
            href={presenterHref}
            data-testid="slides-open-presenter-link"
            className="hidden items-center gap-1 rounded-lg border bg-card px-2.5 py-1.5 text-xs font-bold text-foreground hover:bg-muted lg:inline-flex"
            title="Private Dual-Screen Presenter-Konsole öffnen"
          >
            <Monitor className="h-3.5 w-3.5 text-brand-ink" />
            <span>Konsole</span>
          </a>

          <a
            href={beamerHref}
            data-testid="slides-open-beamer-link"
            className="hidden items-center gap-1 rounded-lg border bg-card px-2.5 py-1.5 text-xs font-bold text-foreground hover:bg-muted xl:inline-flex"
          >
            <PlayCircle className="h-3.5 w-3.5 text-brand-ink" />
            <span>Beamer-Bühne</span>
          </a>

          <a
            href={appHref}
            data-testid="slides-open-app-link"
            className="inline-flex items-center gap-1 rounded-lg bg-brand-lime px-2.5 py-1.5 text-xs font-extrabold text-brand-obsidian hover:brightness-95"
          >
            <span>Werkstatt-App</span>
          </a>
        </div>
      </header>

      {/* Main 16:9 Stage */}
      <main className="relative flex flex-1 flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
        {syncState.blankScreen ? (
          <button
            type="button"
            onClick={() => updateState((p) => ({ ...p, blankScreen: false }))}
            className="flex min-h-[420px] w-full max-w-5xl flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed bg-neutral-950 p-10 text-neutral-300"
          >
            <Eye className="h-8 w-8 text-brand-lime" />
            <span className="text-lg font-bold">Leinwand ausgeblendet (Taste B)</span>
            <span className="text-xs text-neutral-400">
              Klicken oder erneut Taste B / Esc drücken, um zurückzukehren.
            </span>
          </button>
        ) : gridOpen ? (
          <div
            data-testid="slides-overview-grid"
            className="w-full max-w-6xl space-y-4 rounded-3xl border bg-card p-5 shadow-lg"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div>
                <h1 className="font-display text-lg font-extrabold text-foreground">
                  Folien-Übersicht ({SLIDE_FORMATS[syncState.format].label} · {deck.length} Folien)
                </h1>
                <p className="text-xs text-muted-foreground">
                  {SLIDE_FORMATS[syncState.format].shortDesc}
                </p>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => setGridOpen(false)}>
                Zurück zur aktuellen Folie
              </Button>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {deck.map((slide, idx) => {
                const isCurrent = slide.id === activeSlide.id;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      goToIndex(idx);
                      setGridOpen(false);
                    }}
                    className={`flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition-all ${
                      isCurrent
                        ? "border-brand-lime bg-brand-lime/15 shadow-sm"
                        : "bg-background hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1 text-[11px] font-bold text-muted-foreground">
                      <span className="font-mono text-brand-ink">Folie {slide.numberLabel}</span>
                      {slide.hasSpoilerGuard && <Lock className="h-3 w-3 text-amber-600" />}
                    </div>
                    <div className="line-clamp-2 text-xs font-extrabold text-foreground">
                      {slide.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <article
            data-testid={`slide-card-${activeSlide.id}`}
            className={`relative flex w-full max-w-6xl flex-col justify-between overflow-hidden rounded-3xl border-2 shadow-xl ${
              activeSlide.layout === "section"
                ? "border-brand-lime bg-brand-obsidian text-white"
                : "border-border bg-card text-foreground"
            }`}
            style={{ minHeight: "min(72vh, 660px)" }}
          >
            {/* Top slide strip */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 border-b px-6 py-3 text-xs ${
                activeSlide.layout === "section"
                  ? "border-white/15 text-neutral-300"
                  : "border-border bg-muted/35 text-muted-foreground"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                <Presentation className="h-4 w-4 text-brand-lime" />
                <span>{activeSlide.blockTitle}</span>
                {activeSlide.kicker && (
                  <>
                    <span>·</span>
                    <span className="text-brand-ink dark:text-brand-lime">
                      {activeSlide.kicker}
                    </span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                {activeSlide.optional && (
                  <Badge variant="outline" className="text-[11px]">
                    Optional
                  </Badge>
                )}
                {syncState.showDurationHints && activeSlide.durationHint && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                    <Clock className="h-3 w-3" />
                    {activeSlide.durationHint}
                  </span>
                )}
                <Badge className="bg-brand-lime font-mono text-[11px] font-extrabold text-brand-obsidian">
                  Folie {activeSlide.numberLabel}
                </Badge>
              </div>
            </div>

            {/* Slide Main Body */}
            <div className="flex flex-1 flex-col justify-center gap-5 p-6 sm:p-10">
              {/* Header */}
              <div className="space-y-2">
                <h1
                  className={`font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl ${
                    activeSlide.layout === "section" ? "text-white" : "text-foreground"
                  }`}
                >
                  {activeSlide.title}
                </h1>
                {activeSlide.subtitle && (
                  <p
                    className={`text-base sm:text-xl ${
                      activeSlide.layout === "section"
                        ? "text-neutral-200"
                        : "text-muted-foreground"
                    }`}
                  >
                    {activeSlide.subtitle}
                  </p>
                )}
              </div>

              {/* Cover Overlay Pills on Slide 01 */}
              {activeSlide.layout === "cover" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-xl border border-brand-lime bg-brand-lime/20 px-3.5 py-1.5 text-sm font-extrabold text-foreground">
                      {overlay.teamOrArea}
                    </span>
                    <span className="rounded-xl border bg-muted px-3.5 py-1.5 text-sm font-semibold text-foreground">
                      {overlay.eventDate}
                    </span>
                    <span className="rounded-xl border bg-muted px-3.5 py-1.5 text-sm font-semibold text-foreground">
                      {overlay.moderation}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftOverlay(overlay);
                        setOverlayOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-dashed px-3 py-1.5 text-xs font-bold text-muted-foreground hover:border-foreground hover:text-foreground"
                    >
                      <PencilLine className="h-3.5 w-3.5" />
                      <span>Anpassen</span>
                    </button>
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    {activeSlide.bullets?.map((b) => (
                      <div
                        key={b}
                        className="rounded-2xl border bg-muted/35 p-4 text-sm font-medium leading-relaxed sm:text-base"
                      >
                        {b}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pause Slide A1 */}
              {activeSlide.layout === "pause" && (
                <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-brand-lime/50 bg-brand-lime/10 p-8 text-center">
                  <Coffee className="h-12 w-12 text-brand-ink" />
                  <div className="font-display text-2xl font-extrabold sm:text-3xl">
                    Weiter geht es um{" "}
                    <span className="rounded-lg bg-brand-lime px-2.5 py-0.5 font-mono text-brand-obsidian">
                      {overlay.pauseUntilTime} Uhr
                    </span>
                    .
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Zeit anpassbar über „Session-Daten“ in der Kopfleiste.
                  </p>
                </div>
              )}

              {/* Check-in Slide 03 */}
              {activeSlide.layout === "checkin" && activeSlide.bullets && (
                <div className="flex flex-wrap gap-2.5">
                  {activeSlide.bullets.map((word) => (
                    <span
                      key={word}
                      className="rounded-2xl border-2 border-border bg-muted/45 px-5 py-3 font-display text-lg font-bold text-foreground sm:text-xl"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              )}

              {/* Section Divider Slide */}
              {activeSlide.layout === "section" && activeSlide.bullets && (
                <ul className="space-y-3 text-base text-neutral-100 sm:text-xl">
                  {activeSlide.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-3">
                      <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-lime" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Interactive Block 02 Visuals (Slides 09, 10, 13, 15) */}
              {activeSlide.visualId && <Block02Visual visualId={activeSlide.visualId} />}

              {/* Spoiler Guard for R3 */}
              {activeSlide.hasSpoilerGuard && !syncState.r3Unlocked ? (
                <div
                  data-testid="slides-r3-shield"
                  className="flex flex-col items-center gap-4 rounded-2xl border-2 border-amber-500/60 bg-amber-500/10 p-8 text-center"
                >
                  <ShieldAlert className="h-12 w-12 text-amber-600 dark:text-amber-300" />
                  <div className="space-y-1.5">
                    <h2 className="font-display text-xl font-extrabold text-foreground">
                      Spoiler-Schutz aktiv (Reserve-Folie R3)
                    </h2>
                    <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                      Diese Folie enthält konkrete Testwerte und Fangfragen-Lösungen für L1 &amp;
                      L2. Erst <strong>nach</strong> Abschluss der eigenen Übung für das gemeinsame
                      Trainer-Debriefing einblenden.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="accent"
                    data-testid="slides-r3-unlock"
                    onClick={() => updateState((p) => ({ ...p, r3Unlocked: true }))}
                    className="gap-2 font-extrabold"
                  >
                    <Unlock className="h-4 w-4" />
                    <span>Für Trainer-Debriefing entsperren</span>
                  </Button>
                </div>
              ) : (
                <>
                  {/* Column Layouts */}
                  {activeSlide.columns && activeSlide.columns.length > 0 && (
                    <div
                      className={`grid gap-3.5 ${
                        activeSlide.columns.length === 2
                          ? "md:grid-cols-2"
                          : activeSlide.columns.length === 3
                            ? "md:grid-cols-3"
                            : activeSlide.columns.length === 4 && activeSlide.layout === "compass"
                              ? "md:grid-cols-2"
                              : activeSlide.columns.length === 4
                                ? "md:grid-cols-2 lg:grid-cols-2"
                                : "md:grid-cols-3"
                      }`}
                    >
                      {activeSlide.columns.map((col) => {
                        const toneClasses =
                          col.tone === "positive"
                            ? "border-emerald-600/50 bg-emerald-500/10"
                            : col.tone === "negative"
                              ? "border-rose-500/50 bg-rose-500/10"
                              : col.tone === "accent"
                                ? "border-brand-lime bg-brand-lime/15"
                                : "border-border bg-muted/35";
                        return (
                          <div
                            key={col.heading}
                            className={`flex flex-col justify-between rounded-2xl border-2 p-4 sm:p-5 ${toneClasses}`}
                          >
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="font-display text-base font-extrabold text-foreground sm:text-lg">
                                  {col.heading}
                                </h2>
                                {col.badge && (
                                  <Badge variant="outline" className="font-mono text-[11px]">
                                    {col.badge}
                                  </Badge>
                                )}
                              </div>
                              <ul className="space-y-1.5 text-sm leading-relaxed text-foreground sm:text-base">
                                {col.items.map((item) => (
                                  <li key={item}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {activeSlide.hasSpoilerGuard && syncState.r3Unlocked && (
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => updateState((p) => ({ ...p, r3Unlocked: false }))}
                        className="gap-1.5 text-xs"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Spoiler-Schutz wieder aktivieren</span>
                      </Button>
                    </div>
                  )}
                </>
              )}

              {/* QR Start / Conclusion Layout (Slides 22, 24) */}
              {activeSlide.layout === "qr-start" && (
                <div className="grid items-center gap-6 md:grid-cols-[1.35fr_auto]">
                  <ul className="space-y-3 text-base leading-relaxed text-foreground sm:text-lg">
                    {activeSlide.bullets?.map((item) => (
                      <li
                        key={item}
                        className="rounded-2xl border bg-muted/35 px-4 py-3 font-medium"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-brand-lime bg-white p-5 text-neutral-900 shadow-sm">
                    <QrCodeSvg value={WORKSHOP_PUBLIC_URL} size={172} margin={2} />
                    <a
                      href={WORKSHOP_PUBLIC_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="max-w-[230px] break-all text-center font-mono text-xs font-bold text-neutral-900 underline"
                    >
                      {WORKSHOP_PUBLIC_URL}
                    </a>
                  </div>
                </div>
              )}

              {/* Editable Framework Slide C1 */}
              {activeSlide.isEditableFramework && (
                <div className="space-y-3">
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-2xl border-2 bg-muted/35 p-4">
                      <div className="text-xs font-extrabold uppercase text-brand-ink">
                        1 · Freigegebene Werkzeuge
                      </div>
                      {activeSlide.bullets?.[0] && (
                        <div className="mt-1 text-xs font-semibold text-muted-foreground">
                          {activeSlide.bullets[0]}
                        </div>
                      )}
                      <p className="mt-2 text-sm leading-relaxed text-foreground">
                        {overlay.localToolsNote}
                      </p>
                    </div>
                    <div className="rounded-2xl border-2 bg-muted/35 p-4">
                      <div className="text-xs font-extrabold uppercase text-brand-ink">
                        2 · KI-Richtlinie &amp; Datenschutz
                      </div>
                      {activeSlide.bullets?.[1] && (
                        <div className="mt-1 text-xs font-semibold text-muted-foreground">
                          {activeSlide.bullets[1]}
                        </div>
                      )}
                      <p className="mt-2 text-sm leading-relaxed text-foreground">
                        {overlay.policyLinkOrNote}
                      </p>
                    </div>
                    <div className="rounded-2xl border-2 bg-muted/35 p-4">
                      <div className="text-xs font-extrabold uppercase text-brand-ink">
                        3 · Ansprechperson &amp; Rückfragen
                      </div>
                      {activeSlide.bullets?.[2] && (
                        <div className="mt-1 text-xs font-semibold text-muted-foreground">
                          {activeSlide.bullets[2]}
                        </div>
                      )}
                      <p className="mt-2 text-sm leading-relaxed text-foreground">
                        {overlay.contactPerson}
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      size="sm"
                      variant="accent"
                      onClick={() => {
                        setDraftOverlay(overlay);
                        setOverlayOpen(true);
                      }}
                      className="gap-1.5 font-bold"
                    >
                      <PencilLine className="h-3.5 w-3.5" />
                      <span>Rahmenbedingungen lokal eintragen</span>
                    </Button>
                  </div>
                </div>
              )}

              {/* Slide A3 Moderation Line */}
              {activeSlide.id === "A3" && (
                <div className="rounded-xl border border-dashed bg-muted/35 px-4 py-2.5 text-sm font-semibold text-foreground">
                  Moderation &amp; Gastgeber-Rolle: {overlay.moderation}
                </div>
              )}

              {/* Reflection / Interaction Prompt */}
              {activeSlide.interactionPrompt && (
                <div className="rounded-2xl border-2 border-brand-lime/55 bg-brand-lime/15 px-5 py-4 text-base font-semibold leading-relaxed text-foreground sm:text-lg">
                  {activeSlide.interactionPrompt}
                </div>
              )}

              {/* Highlight Rule / Banner */}
              {activeSlide.highlightRule && (
                <div className="rounded-2xl border-2 border-brand-obsidian bg-brand-obsidian px-5 py-3.5 text-sm font-bold text-white sm:text-base">
                  {activeSlide.highlightRule}
                </div>
              )}

              {activeSlide.bannerText && activeSlide.layout !== "qr-start" && (
                <div
                  className={`rounded-2xl border px-5 py-3 text-sm font-semibold sm:text-base ${
                    activeSlide.layout === "section"
                      ? "border-white/20 bg-white/10 text-neutral-100"
                      : "border-border bg-muted/50 text-foreground"
                  }`}
                >
                  {activeSlide.bannerText}
                </div>
              )}
            </div>

            {/* Moderator Notes Panel (collapsible inside slide view) */}
            {notesOpen && (
              <aside
                data-testid="slides-moderator-notes"
                className="border-t bg-amber-500/10 px-6 py-3.5 text-xs leading-relaxed text-foreground sm:text-sm"
              >
                <div className="font-extrabold text-amber-900 dark:text-amber-200">
                  Moderationshinweis (Folie {activeSlide.numberLabel}):
                </div>
                <p className="mt-0.5">{activeSlide.moderatorNote}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  <strong>Kernaussage:</strong> {activeSlide.keyMessage}
                </p>
              </aside>
            )}
          </article>
        )}

        {/* Bottom Navigation Bar */}
        <nav
          aria-label="Folien-Navigation"
          className="mt-4 flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-2.5 shadow-sm"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-testid="slides-prev-btn"
            disabled={currentIdx <= 0}
            onClick={goPrev}
            className="gap-1.5 font-bold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Zurück</span>
          </Button>

          <div className="flex items-center gap-3 text-xs font-semibold text-muted-foreground">
            <span data-testid="slides-counter" className="font-mono font-bold text-foreground">
              Folie {activeSlide.numberLabel} · {currentIdx + 1} / {deck.length}
            </span>
            <span className="hidden md:inline">
              Tasten: ←/→ Weiter · B Blank · T Hell/Dunkel · G Übersicht · P Notizen · O Daten
            </span>
          </div>

          <Button
            type="button"
            variant="accent"
            size="sm"
            data-testid="slides-next-btn"
            disabled={currentIdx >= deck.length - 1}
            onClick={goNext}
            className="gap-1.5 font-extrabold"
          >
            <span>Weiter</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </nav>
      </main>

      {/* Local Session Overlay Dialog */}
      <Dialog open={overlayOpen} onOpenChange={setOverlayOpen}>
        <DialogContent data-testid="slides-overlay-dialog" className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Session-Daten lokal anpassen</DialogTitle>
            <DialogDescription>
              Wird nur lokal in deinem Browser gespeichert (kein Repo-Drift) und aktualisiert Folie
              01, Pause A1, Themenwahl A3 sowie Rahmenbedingungen C1.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 py-2 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="text-xs font-bold text-foreground">Team / Bereich</span>
                <input
                  type="text"
                  data-testid="overlay-input-team"
                  value={draftOverlay.teamOrArea}
                  onChange={(e) =>
                    setDraftOverlay((d) => ({ ...d, teamOrArea: e.target.value }))
                  }
                  className="w-full rounded-xl border bg-background px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-bold text-foreground">Datum</span>
                <input
                  type="text"
                  data-testid="overlay-input-date"
                  value={draftOverlay.eventDate}
                  onChange={(e) =>
                    setDraftOverlay((d) => ({ ...d, eventDate: e.target.value }))
                  }
                  className="w-full rounded-xl border bg-background px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="text-xs font-bold text-foreground">Moderation</span>
                <input
                  type="text"
                  data-testid="overlay-input-moderation"
                  value={draftOverlay.moderation}
                  onChange={(e) =>
                    setDraftOverlay((d) => ({ ...d, moderation: e.target.value }))
                  }
                  className="w-full rounded-xl border bg-background px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-bold text-foreground">Pausen-Ende (A1)</span>
                <input
                  type="text"
                  data-testid="overlay-input-pause"
                  value={draftOverlay.pauseUntilTime}
                  onChange={(e) =>
                    setDraftOverlay((d) => ({ ...d, pauseUntilTime: e.target.value }))
                  }
                  className="w-full rounded-xl border bg-background px-3 py-2 text-sm"
                />
              </label>
            </div>

            <label className="space-y-1">
              <span className="text-xs font-bold text-foreground">
                C1 · Freigegebene Werkzeuge bei uns
              </span>
              <textarea
                rows={2}
                data-testid="overlay-input-tools"
                value={draftOverlay.localToolsNote}
                onChange={(e) =>
                  setDraftOverlay((d) => ({ ...d, localToolsNote: e.target.value }))
                }
                className="w-full rounded-xl border bg-background px-3 py-2 text-sm"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-bold text-foreground">
                C1 · KI-Richtlinie &amp; Datenschutz
              </span>
              <textarea
                rows={2}
                data-testid="overlay-input-policy"
                value={draftOverlay.policyLinkOrNote}
                onChange={(e) =>
                  setDraftOverlay((d) => ({ ...d, policyLinkOrNote: e.target.value }))
                }
                className="w-full rounded-xl border bg-background px-3 py-2 text-sm"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-bold text-foreground">C1 · Ansprechperson</span>
              <input
                type="text"
                data-testid="overlay-input-contact"
                value={draftOverlay.contactPerson}
                onChange={(e) =>
                  setDraftOverlay((d) => ({ ...d, contactPerson: e.target.value }))
                }
                className="w-full rounded-xl border bg-background px-3 py-2 text-sm"
              />
            </label>
          </div>

          <DialogFooter className="flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDraftOverlay({ ...DEFAULT_SLIDES_OVERLAY })}
              className="gap-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Zurücksetzen</span>
            </Button>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setOverlayOpen(false)}>
                Abbrechen
              </Button>
              <Button
                type="button"
                variant="accent"
                data-testid="overlay-save-btn"
                onClick={() => handleSaveOverlay(draftOverlay)}
              >
                Speichern
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
