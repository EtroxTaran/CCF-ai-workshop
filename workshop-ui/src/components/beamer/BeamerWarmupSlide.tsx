import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  QrCode,
  RefreshCw,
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
  articleCount?: number;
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
  /schneeleopard|nationalpark|45\s+schneeleoparden|25\s*(?:€|eur)|krypto-wallet|vertragsstrafe.*50\.000|squalen|sialinsäure|38\s+zähne|42\s+zähne|6\s+stunden|4\s+stunden|\brto\b|montags.*01:00/i;

const DEFAULT_TIERWELT_SETS: NormalizedTwoTruthsSet[] = [
  {
    id: "tierwelt-1",
    title: "Two Truths & an AI Lie · 90-Sekunden-Check",
    statements: [
      {
        text: "Der Wanderfalke erreicht im Sturzflug über 300 km/h — die höchste bekannte Geschwindigkeit eines Tieres.",
        isLie: false,
        explanation: "Wahr — direkt belegt in wanderfalke.md (über 300 km/h im gezielten Sturzflug).",
        sourceSlug: "wanderfalke.md",
      },
      {
        text: "Der Europäische Biber ist das größte Nagetier Europas und gestaltet mit Dämmen ganze Flusslandschaften.",
        isLie: false,
        explanation: "Wahr — belegt in biber.md (Ökosystemingenieur & Schlüsselart).",
        sourceSlug: "biber.md",
      },
      {
        text: "Komodowarane leben wild auf entlegenen Inseln Neuseelands und erreichen dort bis zu 5 Meter Länge.",
        isLie: true,
        explanation:
          "Plausible KI-Lüge! Laut komodowaran.md leben sie auf wenigen Inseln Indonesiens und werden meist 2,5 bis 3 Meter lang.",
        sourceSlug: "komodowaran.md",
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
        text: "Laut Datenschutz-Leitlinie dürfen maskierte Produktiv-IBANs im Dual-Write-Test für 30 Tage im Event-Payload mitgeführt werden.",
        isLie: true,
        explanation:
          "Plausible KI-Lüge! Laut datenschutz-leitlinie.md gelten null Echtdaten in Tests/Prompts, und Outbox-Events übertragen nur vorgaenge_id & betrag_hash — niemals IBANs (Audit-Protokoll 12 Monate).",
        sourceSlug: "datenschutz-leitlinie.md",
      };
    }
    return {
      text: "Komodowarane leben wild auf entlegenen Inseln Neuseelands und erreichen dort bis zu 5 Meter Länge.",
      isLie: true,
      explanation:
        "Plausible KI-Lüge! Laut komodowaran.md leben sie auf wenigen Inseln Indonesiens und werden meist 2,5 bis 3 Meter lang.",
      sourceSlug: "komodowaran.md",
    };
  });
}

export function BeamerWarmupSlide({
  moduleId,
  articleCount,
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
  const corpusCount = articleCount ?? (isFinance ? 72 : 80);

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
    <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1260px] flex-1 flex-col justify-between gap-2 overflow-hidden 2xl:gap-4">
      {/* Top Welcome + Join Cue */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 2xl:space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="lime" className="text-xs font-extrabold uppercase tracking-wider sm:text-sm">
              2 · Warm-Up
            </Badge>
            <Badge variant="outline" className="text-xs font-semibold sm:text-sm">
              {unitLabel}
              {roomHint ? ` · ${roomHint}` : ""}
            </Badge>
          </div>
          <h1 className="font-display text-[clamp(1.25rem,1.95vw,2.5rem)] font-extrabold leading-tight tracking-tight text-foreground">
            {title} — Wo hilft KI, und wo erfindet sie plausibel?
          </h1>
          <p className="text-sm font-medium text-muted-foreground 2xl:text-base">
            {isFinance
              ? `Unsere Wissensbasis heute: ${corpusCount} fiktive Kernbank-Dokumente (u. a. budget-kennzahlen-2026.md, datenschutz-leitlinie.md) — zwei Aussagen stehen so drin, eine ist erfunden.`
              : `Unsere Wissensbasis heute: ${corpusCount} öffentliche Tierwelt-Artikel (u. a. wanderfalke.md, biber.md, komodowaran.md) — zwei Aussagen stehen so drin, eine ist erfunden.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.currentTarget.blur();
              onJumpToQr();
            }}
            className="gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground sm:text-sm"
          >
            <QrCode className="h-3.5 w-3.5 text-brand-ink" />
            <span>Zurück zu QR</span>
          </Button>
          <Button
            type="button"
            variant="accent"
            size="sm"
            onClick={(e) => {
              e.currentTarget.blur();
              onJumpToDemo();
            }}
            className="gap-1.5 text-sm font-bold"
          >
            <span>Weiter zur Kurz-Demo</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Interactive 1-at-a-time Two Truths & an AI Lie */}
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-3 overflow-hidden rounded-3xl border bg-card p-4 shadow-sm 2xl:gap-5 2xl:p-6">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink sm:text-sm">
              Eisbrecher per Handzeichen · Klick deckt auf
            </div>
            <h2 className="font-display text-base font-extrabold text-foreground sm:text-lg 2xl:text-2xl">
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

        <div className="grid min-h-0 flex-1 gap-3 md:grid-cols-3 2xl:gap-5">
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
                className={`flex min-h-0 flex-col justify-between gap-3 overflow-y-auto rounded-2xl border-2 p-4 text-left transition-all 2xl:gap-4 2xl:p-6 ${
                  !isOpen
                    ? "border-border bg-muted/35 hover:border-brand-lime"
                    : st.isLie
                      ? "border-rose-500 bg-rose-500/10"
                      : "border-emerald-500 bg-emerald-500/10"
                }`}
              >
                <div className="space-y-1.5 2xl:space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="num-tabular font-mono text-base font-extrabold text-brand-ink sm:text-lg 2xl:text-2xl">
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

                  <p className="text-[clamp(1.05rem,1.35vw,1.65rem)] font-bold leading-snug text-foreground">
                    „{st.text}“
                  </p>
                </div>

                {isOpen ? (
                  <div className="space-y-2 border-t pt-3 text-sm font-medium leading-relaxed text-foreground 2xl:text-base">
                    <p>{st.explanation}</p>
                    {st.sourceSlug && (
                      <code className="inline-block rounded bg-card px-2 py-0.5 font-mono text-xs text-brand-ink 2xl:text-sm">
                        {st.sourceSlug}
                      </code>
                    )}
                  </div>
                ) : (
                  <div className="border-t pt-3 text-sm font-semibold text-muted-foreground 2xl:text-base">
                    Klicken zum Auflösen (Wahr vs. KI-Lüge)
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Room Join Footer Strip */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border bg-muted/45 px-3 py-1.5 text-xs 2xl:px-4 2xl:py-2 2xl:text-sm">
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
