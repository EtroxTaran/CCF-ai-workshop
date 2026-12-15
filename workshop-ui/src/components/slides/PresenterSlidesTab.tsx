import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Lock,
  Presentation,
  Save,
  ShieldAlert,
  Unlock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getDeckForOptions,
  SLIDE_FORMATS,
  type SlideFormatId,
  type V7SlideSpec,
} from "@/data/v7MasterDeck";
import {
  createSlidesChannel,
  readSlidesOverlay,
  readSlidesSyncState,
  writeSlidesOverlay,
  writeSlidesSyncState,
  type SlidesSessionOverlay,
  type SlidesSyncState,
} from "@/lib/beamerSync";
import { DEFAULT_MODULE_ID } from "@/lib/moduleLoader";

export function PresenterSlidesTab({ moduleId }: { moduleId: string }) {
  const safeModuleId = moduleId || DEFAULT_MODULE_ID;
  const [syncState, setSyncState] = useState<SlidesSyncState>(() =>
    readSlidesSyncState(safeModuleId)
  );
  const [overlay, setOverlay] = useState<SlidesSessionOverlay>(() => readSlidesOverlay());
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
        const next: SlidesSyncState = { ...updater(prev), updatedAt: Date.now() };
        writeSlidesSyncState(safeModuleId, next);
        channelRef.current?.post({
          type: "state",
          moduleId: safeModuleId,
          state: next,
          from: "presenter",
        });
        return next;
      });
    },
    [safeModuleId]
  );

  useEffect(() => {
    const ch = createSlidesChannel((msg) => {
      if (msg.type === "request-sync" && msg.moduleId === safeModuleId && msg.from === "slides") {
        ch.post({
          type: "state",
          moduleId: safeModuleId,
          state: readSlidesSyncState(safeModuleId),
          from: "presenter",
        });
        ch.post({
          type: "overlay",
          overlay: readSlidesOverlay(),
          from: "presenter",
        });
        return;
      }
      if (msg.type === "state" && msg.moduleId === safeModuleId && msg.from === "slides") {
        setSyncState(msg.state);
        writeSlidesSyncState(safeModuleId, msg.state);
        return;
      }
      if (msg.type === "overlay" && msg.from === "slides") {
        setOverlay(msg.overlay);
        writeSlidesOverlay(msg.overlay);
      }
    });
    channelRef.current = ch;
    ch.post({ type: "request-sync", moduleId: safeModuleId, from: "presenter" });
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, [safeModuleId]);

  const goToIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(deck.length - 1, idx));
    const target = deck[clamped];
    if (!target) return;
    updateState((p) => ({ ...p, slideId: target.id, blankScreen: false }));
  };

  const slidesHref =
    safeModuleId === DEFAULT_MODULE_ID ? "#/slides" : `#/m/${safeModuleId}/slides`;

  return (
    <div
      id="presenter-panel-slides"
      role="tabpanel"
      aria-labelledby="presenter-tab-slides"
      data-testid="presenter-panel-slides"
      className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12"
    >
      {/* Left: Format, Controls & Slide Selector */}
      <section className="flex min-h-0 flex-col gap-3 overflow-y-auto rounded-2xl border bg-card p-4 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <div className="flex items-center gap-2">
            <Presentation className="h-4 w-4 text-brand-ink" />
            <h2 className="font-display text-base font-extrabold text-foreground">
              Master-Deck Steuerung ({deck.length} Folien)
            </h2>
          </div>
          <a
            href={slidesHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-brand-lime px-2.5 py-1 text-xs font-extrabold text-brand-obsidian hover:brightness-95"
          >
            <span>Folien-Fenster öffnen</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Format */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-muted-foreground">Workshop-Format:</div>
          <div className="grid grid-cols-3 gap-2">
            {(["kompakt", "standard", "halbtag"] as SlideFormatId[]).map((fmtId) => {
              const preset = SLIDE_FORMATS[fmtId];
              const active = syncState.format === fmtId;
              return (
                <button
                  key={fmtId}
                  type="button"
                  data-testid={`presenter-slides-format-${fmtId}`}
                  aria-pressed={active}
                  onClick={() =>
                    updateState((p) => {
                      const nextDeck = getDeckForOptions({
                        format: fmtId,
                        includeReserve: p.includeReserve,
                        includeFramework: p.includeFramework,
                      });
                      const keepId = nextDeck.some((s) => s.id === p.slideId)
                        ? p.slideId
                        : nextDeck[0]?.id || "01";
                      return { ...p, format: fmtId, slideId: keepId };
                    })
                  }
                  className={`rounded-xl border p-2 text-left transition-colors ${
                    active
                      ? "border-brand-lime bg-brand-lime/20 text-foreground"
                      : "bg-muted/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <div className="text-xs font-extrabold">{preset.label}</div>
                  <div className="font-mono text-[10px]">{preset.durationLabel}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Zusatzmodule & R3 Spoiler Lock */}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={syncState.includeReserve ? "accent" : "outline"}
            onClick={() => updateState((p) => ({ ...p, includeReserve: !p.includeReserve }))}
          >
            Reserve R1–R7
          </Button>
          <Button
            type="button"
            size="sm"
            variant={syncState.includeFramework ? "accent" : "outline"}
            onClick={() => updateState((p) => ({ ...p, includeFramework: !p.includeFramework }))}
          >
            Rahmenbedingungen C1
          </Button>
          <Button
            type="button"
            size="sm"
            variant={syncState.r3Unlocked ? "destructive" : "outline"}
            onClick={() => updateState((p) => ({ ...p, r3Unlocked: !p.r3Unlocked }))}
            className="gap-1.5"
          >
            {syncState.r3Unlocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
            <span>{syncState.r3Unlocked ? "R3 wieder sperren" : "R3 Debriefing entsperren"}</span>
          </Button>
        </div>

        {/* Slide List */}
        <div className="grid max-h-[320px] gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {deck.map((slide, idx) => {
            const active = slide.id === activeSlide.id;
            return (
              <button
                key={slide.id}
                type="button"
                data-testid={`presenter-slide-item-${slide.id}`}
                onClick={() => goToIndex(idx)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                  active
                    ? "border-brand-lime bg-brand-lime/20 font-bold text-foreground"
                    : "bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                <span className="truncate">
                  <span className="mr-1.5 font-mono text-brand-ink">{slide.numberLabel}</span>
                  {slide.title}
                </span>
                {slide.hasSpoilerGuard && (
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Right: Synced Speaker Notes + Quick Session Overlay */}
      <section className="flex min-h-0 flex-col gap-3 overflow-y-auto rounded-2xl border bg-card p-4 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <div>
            <Badge className="bg-brand-lime font-mono text-[11px] font-extrabold text-brand-obsidian">
              Folie {activeSlide.numberLabel} ({currentIdx + 1}/{deck.length})
            </Badge>
            <h3 className="mt-1 font-display text-lg font-extrabold text-foreground">
              {activeSlide.title}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={currentIdx <= 0}
              onClick={() => goToIndex(currentIdx - 1)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant="accent"
              data-testid="presenter-slides-next-btn"
              disabled={currentIdx >= deck.length - 1}
              onClick={() => goToIndex(currentIdx + 1)}
              className="gap-1 font-bold"
            >
              <span>Nächste</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-sm leading-relaxed">
          <div className="text-xs font-extrabold uppercase tracking-wide text-amber-900 dark:text-amber-200">
            Moderationshinweis (Synchronisiert):
          </div>
          <p className="mt-1 font-medium text-foreground">{activeSlide.moderatorNote}</p>
        </div>

        <div className="rounded-xl border bg-muted/35 p-3.5 text-xs leading-relaxed">
          <div className="font-bold text-foreground">Kernaussage auf der Folie:</div>
          <p className="mt-1 text-muted-foreground">{activeSlide.keyMessage}</p>
        </div>

        {/* Quick Session Overlay Fields */}
        <div className="space-y-2.5 rounded-xl border bg-muted/20 p-3.5">
          <div className="text-xs font-extrabold text-foreground">
            Session-Overlay live aktualisieren (Folie 01, A1, A3, C1)
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <Input
              aria-label="Team oder Bereich"
              placeholder="Team / Bereich"
              value={overlay.teamOrArea}
              onChange={(e) => setOverlay((o) => ({ ...o, teamOrArea: e.target.value }))}
              className="h-8 text-xs"
            />
            <Input
              aria-label="Datum"
              placeholder="Datum"
              value={overlay.eventDate}
              onChange={(e) => setOverlay((o) => ({ ...o, eventDate: e.target.value }))}
              className="h-8 text-xs"
            />
            <Input
              aria-label="Pausenende Uhrzeit"
              placeholder="Pause bis HH:MM"
              value={overlay.pauseUntilTime}
              onChange={(e) => setOverlay((o) => ({ ...o, pauseUntilTime: e.target.value }))}
              className="h-8 text-xs"
            />
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              writeSlidesOverlay(overlay);
              channelRef.current?.post({ type: "overlay", overlay, from: "presenter" });
            }}
            className="gap-1.5 text-xs font-bold"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Overlay an Folien senden</span>
          </Button>
        </div>
      </section>
    </div>
  );
}
