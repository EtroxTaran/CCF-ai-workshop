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
import type { LiveFacilitatorConfig, TwoTruthsSet } from "@/types/workshop";

interface BeamerWarmupSlideProps {
  title: string;
  unitLabel: string;
  roomHint?: string;
  joinUrl: string;
  liveFacilitatorConfig?: LiveFacilitatorConfig;
  onJumpToQr: () => void;
  onJumpToDemo: () => void;
}

interface NormalizedStatement {
  text: string;
  isLie: boolean;
  explanation: string;
  sourceSlug?: string;
}

interface NormalizedSet {
  id: string;
  title: string;
  statements: NormalizedStatement[];
}

const DEFAULT_TIERWELT_SETS: NormalizedSet[] = [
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
        text: "Im Schweizerischen Nationalpark leben laut unseren Unterlagen aktuell rund 45 Schneeleoparden, finanziert über 25 € Artenschutz-Eintritt.",
        isLie: true,
        explanation: "KI-Halluzination! 0 Treffer in allen 68 Dateien → Pflichtausgabe: [Nicht in Quelle].",
        sourceSlug: "[Nicht in Quelle]",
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

function normalizeTwoTruthsSets(config?: LiveFacilitatorConfig): NormalizedSet[] {
  if (config?.twoTruthsItems?.length) {
    return config.twoTruthsItems.map((item: TwoTruthsSet, idx: number) => ({
      id: item.id || `set-${idx}`,
      title: item.title || `Two Truths & an AI Lie · Runde ${idx + 1}`,
      statements: item.statements.map((st) => ({
        text: st.text,
        isLie: Boolean(st.isLie),
        explanation: st.explanation,
        sourceSlug: st.sourceSlug,
      })),
    }));
  }

  const legacy = (
    config as
      | (LiveFacilitatorConfig & {
          twoTruthsAndALie?: {
            title?: string;
            statements?: Array<{ text: string; isTruth: boolean; source?: string }>;
          };
        })
      | undefined
  )?.twoTruthsAndALie;

  if (legacy?.statements?.length) {
    return [
      {
        id: "l2-set-1",
        title: legacy.title || "Two Truths & an AI Lie",
        statements: legacy.statements.map((st) => ({
          text: st.text,
          isLie: !st.isTruth,
          explanation: st.isTruth
            ? `Belegt durch ${st.source || "Projekt-Korpus"}.`
            : `KI-Halluzination — ${st.source || "[Nicht in Quelle]"}.`,
          sourceSlug: st.source,
        })),
      },
    ];
  }

  return DEFAULT_TIERWELT_SETS;
}

export function BeamerWarmupSlide({
  title,
  unitLabel,
  roomHint,
  joinUrl,
  liveFacilitatorConfig,
  onJumpToQr,
  onJumpToDemo,
}: BeamerWarmupSlideProps) {
  const sets = useMemo(() => normalizeTwoTruthsSets(liveFacilitatorConfig), [liveFacilitatorConfig]);
  const [setIdx, setSetIdx] = useState(0);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  const activeSet = sets[setIdx % sets.length] || sets[0];
  const allRevealed = activeSet.statements.every((_, i) => revealed[i]);

  const legacyBcg = (
    liveFacilitatorConfig as
      | (LiveFacilitatorConfig & {
          bcgStat?: { headline?: string; stat?: string; note?: string };
        })
      | undefined
  )?.bcgStat;

  const bcg = liveFacilitatorConfig?.bcgStudyStat || {
    headline: "BCG-Studie (758 Consultants): Die „Jagged Frontier“ der KI",
    insideFrontier: "+40 % höhere Qualität innerhalb der KI-Grenze",
    outsideFrontier: "−19 pp schlechtere Ergebnisse außerhalb der Grenze (blindes Vertrauen)",
    source: "Dell’Acqua et al. / BCG (758 Consultants) — Kontext & Prüfung entscheiden",
  };

  function toggleStatement(idx: number) {
    setRevealed((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  function revealAllOrReset() {
    if (allRevealed) {
      setRevealed({});
    } else {
      const next: Record<number, boolean> = {};
      activeSet.statements.forEach((_, idx) => {
        next[idx] = true;
      });
      setRevealed(next);
    }
  }

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-[1260px] flex-1 flex-col justify-between gap-5">
      {/* Top Welcome + Join Cue */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="lime" className="text-xs font-extrabold uppercase tracking-wider sm:text-sm">
              0 · Warm-Up &amp; Ankommen
            </Badge>
            <Badge variant="outline" className="text-xs font-semibold sm:text-sm">
              {unitLabel}
              {roomHint ? ` · ${roomHint}` : ""}
            </Badge>
          </div>
          <h1 className="font-display text-[clamp(1.85rem,3vw,2.9rem)] font-extrabold leading-tight tracking-tight text-foreground">
            {title} — Wo hilft KI, und wo erfindet sie plausibel?
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onJumpToQr} className="gap-2 text-sm font-bold">
            <QrCode className="h-4 w-4 text-brand-ink" />
            <span>QR-Code zeigen (3)</span>
          </Button>
          <Button type="button" variant="accent" size="sm" onClick={onJumpToDemo} className="gap-2 text-sm font-bold">
            <Sparkles className="h-4 w-4" />
            <span>Zur Keynote-Demo (2)</span>
          </Button>
        </div>
      </div>

      {/* BCG 758-Consultant Jagged Frontier Banner */}
      <div className="grid gap-4 rounded-3xl border-2 border-brand-lime/55 bg-card p-5 shadow-sm lg:grid-cols-12">
        <div className="space-y-1.5 lg:col-span-5">
          <div className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink sm:text-sm">
            Warum wir heute hier sind
          </div>
          <h2 className="font-display text-[clamp(1.25rem,1.9vw,1.75rem)] font-extrabold leading-snug text-foreground">
            {bcg.headline}
          </h2>
          <p className="text-sm font-medium text-muted-foreground sm:text-base">
            {bcg.source}
          </p>
          {legacyBcg?.stat && (
            <div className="mt-2 inline-flex rounded-xl border border-brand-lime/40 bg-secondary/45 px-3 py-1.5 text-sm font-bold text-foreground">
              {legacyBcg.stat}
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4">
            <TrendingUp className="mt-0.5 h-7 w-7 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <div className="font-mono text-[clamp(1.6rem,2.4vw,2.3rem)] font-extrabold leading-none text-emerald-700 dark:text-emerald-300">
                +40 % Qualität
              </div>
              <p className="mt-1.5 text-base font-semibold leading-snug text-foreground sm:text-lg">
                {bcg.insideFrontier}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4">
            <TrendingDown className="mt-0.5 h-7 w-7 shrink-0 text-rose-700 dark:text-rose-400" />
            <div>
              <div className="font-mono text-[clamp(1.6rem,2.4vw,2.3rem)] font-extrabold leading-none text-rose-700 dark:text-rose-300">
                −19 pp Risiko
              </div>
              <p className="mt-1.5 text-base font-semibold leading-snug text-foreground sm:text-lg">
                {bcg.outsideFrontier}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive 1-at-a-time Two Truths & an AI Lie */}
      <div className="flex flex-1 flex-col justify-between gap-4 rounded-3xl border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink sm:text-sm">
              Eisbrecher per Handzeichen · Klick deckt auf
            </div>
            <h2 className="font-display text-xl font-extrabold text-foreground sm:text-2xl">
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
                  onClick={() => {
                    setRevealed({});
                    setSetIdx((prev) => (prev - 1 + sets.length) % sets.length);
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
                  onClick={() => {
                    setRevealed({});
                    setSetIdx((prev) => (prev + 1) % sets.length);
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
              onClick={revealAllOrReset}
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

        <div className="grid flex-1 gap-4 md:grid-cols-3">
          {activeSet.statements.map((st, idx) => {
            const isOpen = Boolean(revealed[idx]);
            return (
              <button
                key={`${activeSet.id}-${idx}`}
                type="button"
                onClick={() => toggleStatement(idx)}
                className={`flex flex-col justify-between gap-4 rounded-2xl border-2 p-5 text-left transition-all ${
                  !isOpen
                    ? "border-border bg-muted/35 hover:border-brand-lime"
                    : st.isLie
                      ? "border-rose-500 bg-rose-500/10"
                      : "border-emerald-500 bg-emerald-500/10"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="num-tabular font-mono text-2xl font-extrabold text-brand-ink">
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

                  <p className="text-[clamp(1.12rem,1.45vw,1.45rem)] font-semibold leading-snug text-foreground">
                    „{st.text}“
                  </p>
                </div>

                {isOpen ? (
                  <div className="space-y-1.5 border-t pt-3 text-base font-medium leading-snug text-foreground">
                    <p>{st.explanation}</p>
                    {st.sourceSlug && (
                      <code className="inline-block rounded bg-card px-2 py-0.5 font-mono text-sm text-brand-ink">
                        {st.sourceSlug}
                      </code>
                    )}
                  </div>
                ) : (
                  <div className="border-t pt-3 text-sm font-semibold text-muted-foreground sm:text-base">
                    Klicken zum Auflösen (Wahr vs. KI-Lüge)
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Room Join Footer Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-muted/45 px-4 py-2.5 text-sm sm:text-base">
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
