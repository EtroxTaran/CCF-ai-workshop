import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  QrCode,
  RefreshCw,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  normalizeLiveFacilitatorConfig,
  type NormalizedTwoTruthsSet,
  type NormalizedTwoTruthsStatement,
} from "@/lib/normalizeFacilitator";
import type { LiveFacilitatorConfig } from "@/types/workshop";

interface BeamerWarmupSlideProps {
  moduleId?: string;
  title: string;
  unitLabel: string;
  roomHint?: string;
  joinUrl: string;
  liveFacilitatorConfig?: LiveFacilitatorConfig;
  activeSetIdx?: number;
  onActiveSetIdxChange?: (idx: number) => void;
  revealedMap?: Record<number, boolean>;
  onRevealedMapChange?: (next: Record<number, boolean>) => void;
  onJumpToQr: () => void;
  onJumpToDemo: () => void;
}

const Q3_SPOILER_RX =
  /schneeleopard|nationalpark|45\s+schneeleoparden|25\s*(?:€|eur)|krypto-wallet|vertragsstrafe.*50\.000/i;

const DEFAULT_TIERWELT_SETS: NormalizedTwoTruthsSet[] = [
  {
    id: "tierwelt-1",
    title: "Two Truths & an AI Lie · Runde 1 (Arktis & Ozean)",
    statements: [
      {
        text: "Das Fell des Eisbären gefriert im Eiswasser nicht, weil sein Talg kein Squalen enthält und dadurch stark wasserabweisend wirkt.",
        isLie: false,
        explanation: "Wahr — direkt belegt in eisbaer.md (Squalen-freier Talg).",
        sourceSlug: "eisbaer.md",
      },
      {
        text: "Wie die meisten Bären besitzen ausgewachsene Eisbären genau 38 Zähne und eine rosa Haut unter dem Fell.",
        isLie: true,
        explanation:
          "KI-Halluzination! Eisbären haben 42 Zähne und schwarze Haut — im Zweifel immer direkt mit der Datei abgleichen.",
        sourceSlug: "eisbaer.md",
      },
      {
        text: "Anemonenfische schützen sich durch eine Schleimschicht mit besonders geringem Sialinsäure-Anteil vor den Nesselzellen der Seeanemone.",
        isLie: false,
        explanation: "Wahr — belegt in anemonenfische.md und seeanemonen.md.",
        sourceSlug: "anemonenfische.md",
      },
    ],
  },
  {
    id: "tierwelt-2",
    title: "Two Truths & an AI Lie · Runde 2 (Riff & Gebirge)",
    statements: [
      {
        text: "Steinkorallen brauchen optimal 20–29 °C; bei Wärmestress stoßen sie Zooxanthellen ab und sterben ohne Rückkehr nach ca. 8 Wochen.",
        isLie: false,
        explanation: "Wahr — belegt in steinkorallen.md & korallenbleiche.md.",
        sourceSlug: "korallenbleiche.md",
      },
      {
        text: "Korallenriffe absorbieren laut unserem Korpus 70–90 % der Wellenenergie und schützen damit Küsten vor Sturmfluten.",
        isLie: false,
        explanation: "Wahr — direkt in korallenbleiche.md dokumentiert.",
        sourceSlug: "korallenbleiche.md",
      },
      {
        text: "Alpenmurmeltiere halten einen 11-monatigen Tiefschlaf bei −4 °C Körpertemperatur.",
        isLie: true,
        explanation: "KI-Halluzination! Übertriebene Werte — bitte immer mit Originaldatei abgleichen.",
        sourceSlug: "alpenmurmeltier.md",
      },
    ],
  },
];

function sanitizeWarmupStatements(
  statements: NormalizedTwoTruthsStatement[],
  isFinance: boolean
): NormalizedTwoTruthsStatement[] {
  return statements.map((st) => {
    if (!Q3_SPOILER_RX.test(st.text) && !Q3_SPOILER_RX.test(st.explanation)) {
      return st;
    }
    if (isFinance) {
      return {
        text: "Im aktuellen SLA-Betriebsmodell (v3.0) gilt für das Zahlungs-Gateway ein RTO-Ziel von 6 Stunden sowie ein Wartungsfenster montags von 01:00 bis 04:00 Uhr.",
        isLie: true,
        explanation:
          "KI-Halluzination / Veraltet! Laut sla-betriebsmodell.md (v3.0, 01.07.2026) gelten 4 Stunden RTO und Sonntags 02:00–05:00 Uhr.",
        sourceSlug: "sla-betriebsmodell.md",
      };
    }
    return {
      text: "Wie die meisten Bären besitzen ausgewachsene Eisbären genau 38 Zähne und eine rosa Haut unter dem Fell.",
      isLie: true,
      explanation:
        "KI-Halluzination! Eisbären haben 42 Zähne und schwarze Haut — im Zweifel immer direkt mit der Datei abgleichen.",
      sourceSlug: "eisbaer.md",
    };
  });
}

export function BeamerWarmupSlide({
  moduleId,
  title,
  unitLabel,
  roomHint,
  joinUrl,
  liveFacilitatorConfig,
  activeSetIdx,
  onActiveSetIdxChange,
  revealedMap,
  onRevealedMapChange,
  onJumpToQr,
  onJumpToDemo,
}: BeamerWarmupSlideProps) {
  const isFinance =
    moduleId === "context-engineering-projekt" ||
    Boolean(liveFacilitatorConfig?.bcgStat) ||
    Boolean(liveFacilitatorConfig?.twoTruthsAndALie);

  const normalized = useMemo(
    () => normalizeLiveFacilitatorConfig(liveFacilitatorConfig),
    [liveFacilitatorConfig]
  );

  const sets = useMemo<NormalizedTwoTruthsSet[]>(() => {
    const baseSets =
      normalized.twoTruthsSets.length > 0 ? normalized.twoTruthsSets : DEFAULT_TIERWELT_SETS;
    return baseSets.map((set) => ({
      ...set,
      statements: sanitizeWarmupStatements(set.statements, isFinance),
    }));
  }, [isFinance, normalized.twoTruthsSets]);

  const [internalSetIdx, setInternalSetIdx] = useState(0);
  const [internalRevealed, setInternalRevealed] = useState<Record<number, boolean>>({});
  const setIdx = typeof activeSetIdx === "number" ? activeSetIdx : internalSetIdx;
  const revealed = revealedMap ?? internalRevealed;

  const updateSetIdx = (next: number) => {
    if (onActiveSetIdxChange) {
      onActiveSetIdxChange(next);
    } else {
      setInternalSetIdx(next);
    }
  };

  const updateRevealed = (next: Record<number, boolean>) => {
    if (onRevealedMapChange) {
      onRevealedMapChange(next);
    } else {
      setInternalRevealed(next);
    }
  };

  const activeSet = sets[setIdx % sets.length] || sets[0];
  const allRevealed = activeSet.statements.every((_, i) => revealed[i]);

  const bcg = normalized.bcg || {
    kind: "frontier" as const,
    headline: "BCG-Studie (758 Consultants): Die „Jagged Frontier“ der KI",
    insideFrontier: "+40 % höhere Qualität innerhalb der KI-Grenze",
    outsideFrontier: "−19 pp schlechtere Ergebnisse außerhalb der Grenze (blindes Vertrauen)",
    source: "Dell’Acqua et al. / BCG (758 Consultants) — Kontext & Prüfung entscheiden",
  };

  const statSegments = useMemo(() => {
    if (bcg.kind !== "stat" || !bcg.stat) return [];
    return bcg.stat
      .split(/\s*·\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
  }, [bcg.kind, bcg.stat]);

  function toggleStatement(idx: number) {
    updateRevealed({ ...revealed, [idx]: !revealed[idx] });
  }

  function revealAllOrReset() {
    if (allRevealed) {
      updateRevealed({});
    } else {
      const next: Record<number, boolean> = {};
      activeSet.statements.forEach((_, idx) => {
        next[idx] = true;
      });
      updateRevealed(next);
    }
  }

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-[1260px] flex-1 flex-col justify-between gap-2 2xl:gap-5">
      {/* Top Welcome + Join Cue */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 2xl:space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="lime" className="text-xs font-extrabold uppercase tracking-wider sm:text-sm">
              0 · Warm-Up &amp; Ankommen
            </Badge>
            <Badge variant="outline" className="text-xs font-semibold sm:text-sm">
              {unitLabel}
              {roomHint ? ` · ${roomHint}` : ""}
            </Badge>
          </div>
          <h1 className="font-display text-[clamp(1.35rem,2.1vw,2.75rem)] font-extrabold leading-tight tracking-tight text-foreground">
            {title} — Wo hilft KI, und wo erfindet sie plausibel?
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.currentTarget.blur();
              onJumpToQr();
            }}
            className="gap-2 text-sm font-bold"
          >
            <QrCode className="h-4 w-4 text-brand-ink" />
            <span>QR-Code zeigen (3)</span>
          </Button>
          <Button
            type="button"
            variant="accent"
            size="sm"
            onClick={(e) => {
              e.currentTarget.blur();
              onJumpToDemo();
            }}
            className="gap-2 text-sm font-bold"
          >
            <Sparkles className="h-4 w-4" />
            <span>Zur Keynote-Demo (2)</span>
          </Button>
        </div>
      </div>

      {/* Empirical Context / BCG Banner */}
      <div className="grid gap-2.5 rounded-3xl border-2 border-brand-lime/55 bg-card p-3 shadow-sm lg:grid-cols-12 2xl:gap-4 2xl:p-5">
        <div className="space-y-1 lg:col-span-5 2xl:space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink sm:text-sm">
            {bcg.kind === "frontier"
              ? "Warum wir heute hier sind · BCG-Studie"
              : "Warum wir heute hier sind"}
          </div>
          <h2 className="font-display text-[clamp(1.05rem,1.45vw,1.65rem)] font-extrabold leading-snug text-foreground">
            {bcg.headline}
          </h2>
          {bcg.source && (
            <p className="text-xs font-medium text-muted-foreground sm:text-sm 2xl:text-base">
              {bcg.source}
            </p>
          )}
        </div>

        {bcg.kind === "frontier" ? (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-7 2xl:gap-3">
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-2.5 2xl:gap-3 2xl:p-4">
              <TrendingUp className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700 dark:text-emerald-400 2xl:h-7 2xl:w-7" />
              <div>
                <div className="font-mono text-[clamp(1.25rem,1.9vw,2.2rem)] font-extrabold leading-none text-emerald-700 dark:text-emerald-300">
                  +40 % Qualität
                </div>
                <p className="mt-1 text-xs font-semibold leading-snug text-foreground sm:text-sm 2xl:mt-1.5 2xl:text-lg">
                  {bcg.insideFrontier}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-2.5 2xl:gap-3 2xl:p-4">
              <TrendingDown className="mt-0.5 h-6 w-6 shrink-0 text-rose-700 dark:text-rose-400 2xl:h-7 2xl:w-7" />
              <div>
                <div className="font-mono text-[clamp(1.25rem,1.9vw,2.2rem)] font-extrabold leading-none text-rose-700 dark:text-rose-300">
                  −19 pp Risiko
                </div>
                <p className="mt-1 text-xs font-semibold leading-snug text-foreground sm:text-sm 2xl:mt-1.5 2xl:text-lg">
                  {bcg.outsideFrontier}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-center gap-2 lg:col-span-7 2xl:gap-3">
            {statSegments.length > 0 && (
              <div
                className={`grid gap-2 2xl:gap-3 ${
                  statSegments.length >= 3
                    ? "sm:grid-cols-3"
                    : statSegments.length > 1
                      ? "sm:grid-cols-2"
                      : ""
                }`}
              >
                {statSegments.map((seg, sIdx) => (
                  <div
                    key={sIdx}
                    className={`rounded-2xl border p-2.5 2xl:p-4 ${
                      sIdx === 0
                        ? "border-emerald-500/40 bg-emerald-500/10"
                        : "border-brand-lime/50 bg-secondary/40"
                    }`}
                  >
                    <div className="text-sm font-extrabold leading-snug text-foreground 2xl:text-lg">
                      {seg}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {bcg.note && (
              <div className="rounded-xl border bg-muted/40 px-3 py-1.5 text-xs font-medium leading-snug text-foreground 2xl:px-4 2xl:py-2.5 2xl:text-base">
                {bcg.note}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Interactive 1-at-a-time Two Truths & an AI Lie */}
      <div className="flex flex-1 flex-col justify-between gap-2 rounded-3xl border bg-card p-3 shadow-sm 2xl:gap-4 2xl:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink sm:text-sm">
              Eisbrecher per Handzeichen · Klick deckt auf
            </div>
            <h2 className="font-display text-lg font-extrabold text-foreground 2xl:text-2xl">
              {activeSet.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {sets.length > 1 && (
              <div className="inline-flex items-center gap-1 rounded-xl border bg-muted p-1">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  aria-label="Vorherige Runde"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    updateRevealed({});
                    updateSetIdx((setIdx - 1 + sets.length) % sets.length);
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="num-tabular px-2 font-mono text-sm font-bold">
                  Runde {(setIdx % sets.length) + 1}/{sets.length}
                </span>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  aria-label="Nächste Runde"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    updateRevealed({});
                    updateSetIdx((setIdx + 1) % sets.length);
                  }}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            <Button
              type="button"
              size="sm"
              variant={allRevealed ? "outline" : "accent"}
              onClick={(e) => {
                e.currentTarget.blur();
                revealAllOrReset();
              }}
              className="gap-1.5 text-sm font-bold"
            >
              {allRevealed ? (
                <>
                  <RefreshCw className="h-4 w-4" />
                  <span>Neu verdecken</span>
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  <span>Alle 3 auflösen</span>
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="grid flex-1 gap-2.5 md:grid-cols-3 2xl:gap-4">
          {activeSet.statements.map((st, idx) => {
            const isOpen = Boolean(revealed[idx]);
            return (
              <button
                key={`${activeSet.id}-${idx}`}
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  toggleStatement(idx);
                }}
                className={`flex flex-col justify-between gap-2 rounded-2xl border-2 p-3 text-left transition-all 2xl:gap-4 2xl:p-5 ${
                  !isOpen
                    ? "border-border bg-muted/35 hover:border-brand-lime"
                    : st.isLie
                      ? "border-rose-500 bg-rose-500/10"
                      : "border-emerald-500 bg-emerald-500/10"
                }`}
              >
                <div className="space-y-1.5 2xl:space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="num-tabular font-mono text-lg font-extrabold text-brand-ink 2xl:text-2xl">
                      0{idx + 1}
                    </span>
                    {!isOpen ? (
                      <Badge variant="outline" className="text-xs sm:text-sm">
                        Handzeichen · Klick
                      </Badge>
                    ) : st.isLie ? (
                      <Badge variant="danger" className="gap-1 text-xs sm:text-sm">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        KI-Lüge / Halluzination
                      </Badge>
                    ) : (
                      <Badge variant="success" className="gap-1 text-xs sm:text-sm">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Wahr · Belegt
                      </Badge>
                    )}
                  </div>

                  <p className="text-[clamp(0.95rem,1.15vw,1.45rem)] font-semibold leading-snug text-foreground">
                    „{st.text}“
                  </p>
                </div>

                {isOpen ? (
                  <div className="space-y-1 border-t pt-2 text-xs font-medium leading-snug text-foreground 2xl:space-y-1.5 2xl:pt-3 2xl:text-base">
                    <p>{st.explanation}</p>
                    {st.sourceSlug && (
                      <code className="inline-block rounded bg-card px-2 py-0.5 font-mono text-xs text-brand-ink 2xl:text-sm">
                        {st.sourceSlug}
                      </code>
                    )}
                  </div>
                ) : (
                  <div className="border-t pt-2 text-xs font-semibold text-muted-foreground 2xl:pt-3 2xl:text-base">
                    Klicken zum Auflösen (Wahr vs. KI-Lüge)
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Room Join Footer Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-muted/45 px-3 py-1.5 text-xs 2xl:px-4 2xl:py-2.5 2xl:text-base">
        <span className="font-semibold text-foreground">
          Laptops schon öffnen:{" "}
          <span className="font-mono font-bold text-brand-ink">{joinUrl}</span>
        </span>
        <span className="text-muted-foreground">
          Am besten im Split-Screen neben eurem KI-Werkzeug
        </span>
      </div>
    </div>
  );
}
