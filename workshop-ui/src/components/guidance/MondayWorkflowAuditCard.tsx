import { useEffect, useId, useState } from "react";
import { CalendarCheck2, Clock, ShieldCheck } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { STEP04_TRACK_CONTEXT } from "@/data/step04TrackContext";
import type { GoalId } from "@/types/workshop";

export interface MondayPlanSnapshot {
  quadrant: "delegate" | "collaborate" | "sparring" | "automate";
  trigger: string;
  microHabit: string;
  guardrail: string;
}

export interface MondayWorkflowAuditCardProps {
  moduleId: string;
  goalId?: GoalId;
  goalLabel?: string;
  onChange?: (summary: MondayPlanSnapshot) => void;
}

const QUADRANTS: Array<{
  id: MondayPlanSnapshot["quadrant"];
  title: string;
  axes: string;
  example: string;
  defaults: Omit<MondayPlanSnapshot, "quadrant">;
}> = [
  {
    id: "collaborate",
    title: "Kollaborieren",
    axes: "Hohe Urteilskraft · Ad-hoc",
    example: "Vorstands-Deck (SCQA), Fachkonzept-Entwurf, Architektur-ADR",
    defaults: {
      trigger: "Montag 09:00 vor dem Abstimmungs-Termin",
      microHabit: "Mit CO-STAR + 5-Fragen-Reverse-Prompt im frischen Chat starten",
      guardrail: "Quellenpflicht (datei.md) + skeptischer Prüfer vor Versand",
    },
  },
  {
    id: "sparring",
    title: "Sparring",
    axes: "Hohe Urteilskraft · Wiederkehrend",
    example: "Wöchentlicher Risiko-Check, Review gegen Prüfkriterien",
    defaults: {
      trigger: "Jeden Montag & Donnerstag nach Team-Sync",
      microHabit: "Entwurf im frischen Chat als skeptischer CFO / Prüfer redlinen lassen",
      guardrail: "Jede Lücke als [Nicht in Quelle] markieren — kein stilles Raten",
    },
  },
  {
    id: "delegate",
    title: "Delegieren",
    axes: "Niedrige Urteilskraft · Ad-hoc",
    example: "Meeting-Notizen sortieren, E-Mail-Rohtext in Tabelle gießen",
    defaults: {
      trigger: "Direkt nach dem nächsten 30-Min.-Meeting",
      microHabit: "Namen mit [KUNDE_A] maskieren und 5-Bullet-Vorlage nutzen",
      guardrail: "Keine vertraulichen Namen/IBANs + 1 Fangfrage gegentesten",
    },
  },
  {
    id: "automate",
    title: "Automatisieren / Skript",
    axes: "Niedrige Urteilskraft · Wiederkehrend",
    example: "Wochen-Status aus Vorlage, Skill (.agents/skills/) oder Prüfskript",
    defaults: {
      trigger: "Freitag 10:00 für den Wochenbericht",
      microHabit: "Feste Hausregel / Assistant-Vorlage mit Belegpflicht wiederverwenden",
      guardrail: "Deterministischer Check (Format, Zahlen, [Noch klären]) vor Versand",
    },
  },
];

export function MondayWorkflowAuditCard({
  moduleId,
  goalId,
  goalLabel,
  onChange,
}: MondayWorkflowAuditCardProps) {
  const uid = useId();
  const storageKey = `v7-monday-audit-v1:${moduleId}`;
  const mondayPreset = goalId ? STEP04_TRACK_CONTEXT[goalId].monday : null;

  const [initialLoaded] = useState<{ plan: MondayPlanSnapshot; fromStorage: boolean }>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<MondayPlanSnapshot>;
          if (parsed && parsed.quadrant) {
            return {
              fromStorage: true,
              plan: {
                quadrant: parsed.quadrant,
                trigger: String(parsed.trigger || ""),
                microHabit: String(parsed.microHabit || ""),
                guardrail: String(parsed.guardrail || ""),
              },
            };
          }
        }
      } catch {
        // ignore storage errors
      }
    }
    if (mondayPreset) {
      return {
        fromStorage: false,
        plan: {
          quadrant: mondayPreset.recommendedQuadrant,
          trigger: mondayPreset.trigger,
          microHabit: mondayPreset.microHabit,
          guardrail: mondayPreset.guardrail,
        },
      };
    }
    const first = QUADRANTS[0];
    return {
      fromStorage: false,
      plan: {
        quadrant: first.id,
        ...first.defaults,
      },
    };
  });

  const [plan, setPlan] = useState<MondayPlanSnapshot>(initialLoaded.plan);
  const [editedFields, setEditedFields] = useState(initialLoaded.fromStorage);

  useEffect(() => {
    if (!editedFields && mondayPreset) {
      setPlan({
        quadrant: mondayPreset.recommendedQuadrant,
        trigger: mondayPreset.trigger,
        microHabit: mondayPreset.microHabit,
        guardrail: mondayPreset.guardrail,
      });
    }
  }, [goalId, editedFields, mondayPreset]);

  function commitPlan(nextPlan: MondayPlanSnapshot) {
    setPlan(nextPlan);
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextPlan));
    } catch {
      // ignore storage errors
    }
    onChange?.(nextPlan);
  }

  const activeQuadrantMeta = QUADRANTS.find((q) => q.id === plan.quadrant) || QUADRANTS[0];

  const copyCardText = [
    `72h-Montagsanker (Stunde 1 von 10) · Modus: ${activeQuadrantMeta.title}`,
    `- Trigger (Wann?): ${plan.trigger}`,
    `- Mikro-Gewohnheit (3 Min.): ${plan.microHabit}`,
    `- Leitplanke (Stopp-Regel): ${plan.guardrail}`,
  ].join("\n");

  return (
    <section
      data-testid="monday-workflow-audit"
      className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <CalendarCheck2 className="h-3.5 w-3.5" />
            <span>Transfer-Planung (ca. 5 Min.) · Stunde 1 von 10</span>
          </div>
          <h3 className="font-display text-lg font-bold text-foreground">
            Montagmorgen-Audit: Welcher Workflow startet als Erstes?
          </h3>
          <p className="text-xs text-muted-foreground">
            Der Workshop ist <strong>Stunde 1 von 10</strong> auf dem Weg zur sicheren Routine. Wähle
            einen Quadranten (Wiederholung × Urteilskraft) und fixiere deinen 72h-Montagsanker.
          </p>
        </div>

        <Badge variant="lime" className="gap-1 text-xs">
          <Clock className="h-3 w-3" />
          <span>72h-Anker</span>
        </Badge>
      </div>

      {/* 2x2 Matrix (Wiederholung x Urteilskraft) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <span>2×2 Workflow-Matrix · Urteilskraft (Y) × Wiederholung (X)</span>
          <div className="flex flex-wrap items-center gap-2">
            <span>Aktiv: {activeQuadrantMeta.title}</span>
            {mondayPreset && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                data-testid="monday-apply-track-preset"
                onClick={() => {
                  setEditedFields(true);
                  commitPlan({
                    quadrant: mondayPreset.recommendedQuadrant,
                    trigger: mondayPreset.trigger,
                    microHabit: mondayPreset.microHabit,
                    guardrail: mondayPreset.guardrail,
                  });
                }}
                className="h-7 px-2 text-[11px] font-semibold normal-case tracking-normal"
              >
                {goalLabel ? `„${goalLabel}“-Plan übernehmen` : "Pfad-Empfehlung übernehmen"}
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {QUADRANTS.map((q) => {
            const active = plan.quadrant === q.id;
            const isRecommended = mondayPreset?.recommendedQuadrant === q.id;
            return (
              <button
                key={q.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  const nextPlan: MondayPlanSnapshot = editedFields
                    ? { ...plan, quadrant: q.id }
                    : { quadrant: q.id, ...q.defaults };
                  commitPlan(nextPlan);
                }}
                className={`flex flex-col justify-between gap-1.5 rounded-xl border p-3.5 text-left text-xs transition-colors ${
                  active
                    ? "border-brand-lime bg-secondary/50 ring-1 ring-brand-lime"
                    : "bg-muted/25 hover:bg-muted/45"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-display text-sm font-bold text-foreground">
                      {q.title}
                    </span>
                    {isRecommended && goalLabel && (
                      <Badge variant="lime" className="text-[10px]">
                        Empfohlen: {goalLabel}
                      </Badge>
                    )}
                  </div>
                  <span className="rounded bg-card px-2 py-0.5 font-mono text-[10px] text-brand-ink">
                    {q.axes}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">{q.example}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-line 72h-Montagsanker Inputs */}
      <div className="grid gap-3 rounded-xl border bg-muted/25 p-3.5 md:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-trigger`} className="text-xs font-semibold text-foreground">
            1. Trigger (Wann in 72h?)
          </label>
          <Input
            id={`${uid}-trigger`}
            value={plan.trigger}
            onChange={(e) => {
              setEditedFields(true);
              commitPlan({ ...plan, trigger: e.target.value });
            }}
            className="h-9 text-xs"
            placeholder="z. B. Montag 08:30 vor Wochen-Sync"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${uid}-habit`} className="text-xs font-semibold text-foreground">
            2. Mikro-Gewohnheit (3 Min.)
          </label>
          <Input
            id={`${uid}-habit`}
            value={plan.microHabit}
            onChange={(e) => {
              setEditedFields(true);
              commitPlan({ ...plan, microHabit: e.target.value });
            }}
            className="h-9 text-xs"
            placeholder="z. B. Daten maskieren + CO-STAR"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${uid}-guardrail`} className="text-xs font-semibold text-foreground">
            3. Leitplanke (Prüf-Stopp)
          </label>
          <Input
            id={`${uid}-guardrail`}
            value={plan.guardrail}
            onChange={(e) => {
              setEditedFields(true);
              commitPlan({ ...plan, guardrail: e.target.value });
            }}
            className="h-9 text-xs"
            placeholder="z. B. [Nicht in Quelle] + 1 Fangfrage"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>Wird automatisch in deinen Spickzettel (.md) übernommen.</span>
        </span>
        <CopyButton text={copyCardText} label="72h-Montagsanker kopieren" variant="outline" />
      </div>
    </section>
  );
}
