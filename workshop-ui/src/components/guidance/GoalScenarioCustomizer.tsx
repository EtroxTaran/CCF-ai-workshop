import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Input } from "@/components/ui/input";
import type { GoalCustomizerConfig, GoalScenarioPreset } from "@/types/workshop";

export interface GoalScenarioCustomizerProps {
  config: GoalCustomizerConfig;
  selectedPresetId: string | null;
  customTopic: string;
  onSelectPreset: (preset: GoalScenarioPreset | null) => void;
  onCustomTopicChange: (value: string) => void;
  onReset: () => void;
}

export function GoalScenarioCustomizer({
  config,
  selectedPresetId,
  customTopic,
  onSelectPreset,
  onCustomTopicChange,
  onReset,
}: GoalScenarioCustomizerProps) {
  const isCustomized = selectedPresetId !== null || customTopic.trim().length > 0;

  return (
    <div
      data-testid="goal-scenario-customizer"
      className="space-y-3 rounded-2xl border border-brand-lime/45 bg-secondary/25 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-brand-ink" />
          <h3 className="font-display text-sm font-bold text-foreground">{config.heading}</h3>
          <Badge variant={isCustomized ? "lime" : "outline"} className="text-[10px]">
            {isCustomized ? "Aktiv angepasst" : "Optional · Live-Anpassung"}
          </Badge>
        </div>
        {isCustomized && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            data-testid="goal-customizer-reset"
            onClick={onReset}
            className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Zurücksetzen</span>
          </Button>
        )}
      </div>

      <div
        role="group"
        aria-label="Thema oder Format anpassen"
        className="flex flex-wrap items-center gap-1.5"
      >
        {config.presets.map((preset) => {
          const isSelected = selectedPresetId === preset.id && !customTopic.trim();
          return (
            <HintTooltip key={preset.id} content={preset.promptContext}>
              <button
                type="button"
                aria-pressed={isSelected}
                data-testid={`goal-preset-${preset.id}`}
                onClick={() => onSelectPreset(isSelected ? null : preset)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-card text-foreground hover:border-brand-lime hover:bg-secondary/60"
                }`}
              >
                {preset.label}
              </button>
            </HintTooltip>
          );
        })}
      </div>

      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
        <Input
          type="text"
          value={customTopic}
          onChange={(e) => onCustomTopicChange(e.target.value)}
          placeholder={config.placeholder}
          aria-label={config.heading}
          data-testid="goal-customizer-input"
          className="h-9 bg-card text-xs"
        />
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">{config.helperText}</p>
    </div>
  );
}
