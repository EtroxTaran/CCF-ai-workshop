import { CheckCircle2, Circle, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { OutcomeGateStatus } from "@/components/guidance/WorkshopSummaryExport";
import { GOAL_LABELS } from "@/data/goalTracks";
import type { GoalId, WorkshopStepId } from "@/types/workshop";

export const PENDING_STEP4_TAB_KEY = "v7-pending-step4-tab";
export const STEP4_TAB_EVENT = "v7-step4-tab";

export interface OutcomeGatesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  confirmReset: boolean;
  setConfirmReset: (v: boolean) => void;
  outcomeGates: OutcomeGateStatus[];
  completedCount: number;
  progressPct: number;
  goalId: GoalId;
  otherGoalsSummary?: Array<{ goalId: GoalId; label: string; completed: number; total: number }>;
  onSelectGoal?: (goal: GoalId) => void;
  onGoToStep: (step: WorkshopStepId) => void;
  onResetProgress: () => void;
}

export function OutcomeGatesDrawer({
  open,
  onOpenChange,
  confirmReset,
  setConfirmReset,
  outcomeGates,
  completedCount,
  progressPct,
  goalId,
  otherGoalsSummary,
  onSelectGoal,
  onGoToStep,
  onResetProgress,
}: OutcomeGatesDrawerProps) {
  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) setConfirmReset(false);
      }}
    >
      <SheetTrigger asChild>
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-tour="checklist-trigger"
          className="num-tabular h-10 shrink-0 gap-1 px-2 text-xs sm:h-9 sm:gap-1.5 sm:px-2.5"
          aria-label={`Nachweise ${completedCount}/${outcomeGates.length} öffnen`}
          title="Ergebnis-Nachweise & Fortschritt öffnen"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
          <span>
            <span className="hidden sm:inline">Nachweise </span>
            {completedCount}/{outcomeGates.length}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Ergebnis-Nachweise · {GOAL_LABELS[goalId]} ({completedCount}/{outcomeGates.length})</SheetTitle>
          <SheetDescription>
            Nachweise werden pro Ziel getrennt gezählt ({progressPct} % für „{GOAL_LABELS[goalId]}“).
          </SheetDescription>
        </SheetHeader>
        <div className="mt-5 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span>Validierungs-Fortschritt</span>
              <span className="num-tabular font-mono text-brand-ink">{progressPct} %</span>
            </div>
            <Progress value={progressPct} />
          </div>

          <div className="space-y-2">
            {outcomeGates.map((gate, gIdx) => {
              const targetStep: WorkshopStepId =
                gIdx === 0
                  ? "start"
                  : gIdx === 1
                    ? "methods"
                    : gIdx === 2
                      ? "stages"
                      : "paths";
              return (
                <div
                  key={gate.id}
                  className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-sm ${
                    gate.passed ? "border-emerald-500/40 bg-emerald-500/5" : ""
                  }`}
                >
                  <div className="flex flex-1 items-start gap-2.5">
                    {gate.passed ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-foreground">{gate.label}</span>
                        <Badge
                          variant={gate.passed ? "success" : "outline"}
                          className="text-[10px]"
                        >
                          {gate.passed ? "Nachgewiesen" : "Offen · Auto"}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">{gate.detail}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const targetTab =
                        gate.id === "gate-rulebook"
                          ? "rulebook"
                          : gate.id === "gate-validator" || gate.id === "gate-rubric"
                            ? "lab"
                            : null;
                      if (targetTab && typeof window !== "undefined") {
                        try {
                          sessionStorage.setItem(PENDING_STEP4_TAB_KEY, targetTab);
                        } catch {
                          // ignore sessionStorage errors
                        }
                        window.dispatchEvent(
                          new CustomEvent<{ tab: string }>(STEP4_TAB_EVENT, {
                            detail: { tab: targetTab },
                          })
                        );
                      }
                      onGoToStep(targetStep);
                      onOpenChange(false);
                    }}
                    className="shrink-0 rounded-md border bg-card px-2 py-1 font-mono text-[11px] font-semibold text-brand-ink hover:bg-secondary"
                  >
                    Öffnen →
                  </button>
                </div>
              );
            })}
          </div>

          {otherGoalsSummary && otherGoalsSummary.length > 0 && (
            <div className="space-y-1.5 rounded-xl border bg-muted/20 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Weitere bereits bearbeitete Ziele
              </div>
              <div className="space-y-1">
                {otherGoalsSummary.map((item) => (
                  <div key={item.goalId} className="flex items-center justify-between text-xs">
                    <span className="font-medium">{item.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-muted-foreground">
                        {item.completed}/{item.total}
                      </span>
                      {onSelectGoal && (
                        <button
                          type="button"
                          onClick={() => onSelectGoal(item.goalId)}
                          className="rounded border bg-card px-1.5 py-0.5 text-[10px] font-semibold text-brand-ink hover:bg-secondary"
                        >
                          Wechseln
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Separator />
          {!confirmReset ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full gap-2 text-muted-foreground"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Fortschritt zurücksetzen</span>
            </Button>
          ) : (
            <div className="space-y-2 rounded-xl border border-destructive/40 bg-destructive/5 p-3">
              <p className="text-xs font-medium text-foreground">
                Wirklich alles zurücksetzen?
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetProgress();
                  }}
                >
                  Ja, zurücksetzen
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setConfirmReset(false)}
                >
                  Abbrechen
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
