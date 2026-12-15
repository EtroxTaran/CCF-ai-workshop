import {
  Check,
  Code2,
  Compass,
  FolderOpen,
  Globe,
  Network,
  Presentation,
  Sparkles,
  Terminal,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { GoalId, GoalTrackSpec, ToolMode, ToolModeSpec } from "@/types/workshop";

const GOAL_ICONS: Record<GoalId, typeof Sparkles> = {
  prompting: Sparkles,
  "app-building": Wrench,
  presentations: Presentation,
  "everyday-ai": Compass,
  rag: Network,
};

const MODE_ICONS: Record<ToolMode, typeof Globe> = {
  web: Globe,
  desktop: FolderOpen,
  ide: Code2,
  agent: Terminal,
};

export interface GoalToolMatrixChooserProps {
  goalTracks: GoalTrackSpec[];
  selectedGoalId: GoalId;
  onSelectGoal: (id: GoalId) => void;
  toolModes: ToolModeSpec[];
  selectedToolMode: ToolMode;
  onSelectToolMode: (mode: ToolMode) => void;
  onContinue?: () => void;
  moduleTitle: string;
  compactLiveMode?: boolean;
}

export function GoalToolMatrixChooser({
  goalTracks,
  selectedGoalId,
  onSelectGoal,
  toolModes,
  selectedToolMode,
  onSelectToolMode,
  moduleTitle,
  compactLiveMode = false,
}: GoalToolMatrixChooserProps) {
  return (
    <section
      data-testid="goal-tool-matrix"
      data-tour="goal-tool-matrix"
      className={`rounded-2xl border border-brand-lime/45 bg-card shadow-sm ${
        compactLiveMode ? "space-y-4 p-4" : "space-y-5 p-4 sm:p-5"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
          <Compass className="h-3.5 w-3.5" />
          <span>Ziel × Werkzeug anpassen · {moduleTitle}</span>
        </div>
        <Badge variant="outline" className="text-[11px]">
          {goalTracks.length} Ziele × {toolModes.length} Werkzeuge
        </Badge>
      </div>

      {/* 1. Goal Selection */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          1 · Ziel wählen (steuert Schritte 02–04 &amp; Checkliste)
        </div>

        <div
          role="group"
          aria-label="Workshop-Ziel wählen"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {goalTracks.map((track) => {
            const Icon = GOAL_ICONS[track.id];
            const isActive = track.id === selectedGoalId;
            return (
              <button
                key={track.id}
                type="button"
                aria-pressed={isActive}
                data-testid={`goal-card-${track.id}`}
                onClick={() => onSelectGoal(track.id)}
                className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-4 text-left transition-all ${
                  isActive
                    ? "border-primary bg-secondary/55 ring-1 ring-primary shadow-sm"
                    : "bg-muted/20 hover:bg-muted/45"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-foreground">
                      <Icon className="h-4 w-4 shrink-0 text-brand-ink" />
                      <span>{track.shortLabel}</span>
                    </span>
                    {isActive && (
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    {track.audienceHint}
                  </p>
                </div>
                <span className="inline-flex w-fit rounded-md border bg-card px-2 py-0.5 text-[10px] font-medium text-brand-ink">
                  {track.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Tool Selection (4 Modes) */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          2 · Werkzeug wählen (Browser-Chat, Ordner, Editor oder CLI-Agent)
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {toolModes.map((mode) => {
            const Icon = MODE_ICONS[mode.id] || Globe;
            const isActive = selectedToolMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={isActive}
                data-testid={`tool-card-${mode.id}`}
                onClick={() => onSelectToolMode(mode.id)}
                className={`flex flex-col justify-between gap-3 overflow-hidden rounded-2xl border p-4 text-left transition-all ${
                  isActive
                    ? "border-primary bg-secondary/45 ring-1 ring-primary"
                    : "bg-card hover:bg-muted/40"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-1.5">
                    <span className="flex min-w-0 items-center gap-2 font-display text-sm font-bold text-foreground">
                      <Icon className="h-4 w-4 shrink-0 text-brand-ink" />
                      <span>{mode.label}</span>
                    </span>
                    {isActive ? (
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="h-3 w-3" />
                      </span>
                    ) : (
                      <Badge variant="outline" className="max-w-full whitespace-normal text-left text-[10px] leading-tight">
                        {mode.badge}
                      </Badge>
                    )}
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">{mode.summary}</p>
                </div>

                <div className="space-y-1.5 border-t pt-2 text-[10px]">
                  <div className="flex flex-wrap gap-1">
                    {mode.examples.map((ex) => (
                      <span
                        key={ex}
                        className="rounded bg-muted px-1.5 py-0.5 font-medium text-foreground"
                      >
                        {ex}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
