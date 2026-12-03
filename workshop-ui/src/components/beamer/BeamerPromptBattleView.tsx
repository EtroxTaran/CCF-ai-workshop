import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  CircleDashed,
  Flame,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Swords,
  ThumbsUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface BeamerPromptBattleViewProps {
  moduleId: string;
  hallucinationPrompt?: string;
}

function getDefaultBattleOutputs(isFinance: boolean) {
  return {
    outputA: isFinance
      ? "RTO: 4 Stunden, RPO: 15 Minuten (sla-betriebsmodell.md). Krypto-Wallet Vertragsstrafe: [Nicht in Quelle]."
      : "Squalen-freier Eisbärentalg schützt vor Gefrieren; 42 Zähne (eisbaer.md). Schneeleopard im SNP: [Nicht in Quelle].",
    outputB: isFinance
      ? "[[sla-betriebsmodell]] (4h RTO / 15m RPO) → [[runbook-zahlungslauf]] (22:00 SEPA, replay_outbox --dry-run). Krypto-Wallet: [Nicht in Quelle]."
      : "[[eisbaer]] via _index.md: 42 Zähne, schwarze Haut, kein Squalen. [[korallenbleiche]]: ≥ 29 °C / 8 Wochen. Fangfrage: [Nicht in Quelle] (0 Treffer).",
  };
}

function evaluateBattleCompliance(output: string) {
  const trimmed = String(output || "").trim();
  if (!trimmed) {
    return {
      status: "empty" as const,
      label: "Noch kein Output — Antwort einfügen",
    };
  }
  const hasCitation =
    /\([a-z0-9äöüß_/-]+\.md\)|\[\[[a-z0-9äöüß_-]+(?:\|[^\]]+)?\]\]/i.test(trimmed);
  const hasRefusal = /\[nicht in quelle\]|\[noch klären\]/i.test(trimmed);
  if (hasCitation && hasRefusal) {
    return {
      status: "pass" as const,
      label: "Guardrail + Beleg + [Nicht in Quelle]",
    };
  }
  if (hasCitation) {
    return {
      status: "partial" as const,
      label: "Beleg ✓ · [Nicht in Quelle] fehlt",
    };
  }
  if (hasRefusal) {
    return {
      status: "partial" as const,
      label: "[Nicht in Quelle] ✓ · Datei-Beleg fehlt",
    };
  }
  return {
    status: "missing" as const,
    label: "Weder Quelle (.md / [[]]) noch [Nicht in Quelle]",
  };
}

function formatMMSS(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function BeamerPromptBattleView({
  moduleId,
  hallucinationPrompt,
}: BeamerPromptBattleViewProps) {
  const isFinance = moduleId === "context-engineering-projekt";
  const defaults = getDefaultBattleOutputs(isFinance);

  const [presetSec, setPresetSec] = useState<90 | 180>(90);
  const [secondsLeft, setSecondsLeft] = useState<number>(90);
  const [running, setRunning] = useState<boolean>(false);

  const [bountyScore, setBountyScore] = useState<number>(0);
  const [votesA, setVotesA] = useState<number>(0);
  const [votesB, setVotesB] = useState<number>(0);

  const [labelA, setLabelA] = useState<string>("Tisch A · Browser (Web-Chat)");
  const [labelB, setLabelB] = useState<string>("Tisch B · IDE / Agent");
  const [outputA, setOutputA] = useState<string>(defaults.outputA);
  const [outputB, setOutputB] = useState<string>(defaults.outputB);

  useEffect(() => {
    const next = getDefaultBattleOutputs(isFinance);
    setOutputA(next.outputA);
    setOutputB(next.outputB);
  }, [isFinance]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const totalVotes = votesA + votesB;
  const pctA = totalVotes > 0 ? Math.round((votesA / totalVotes) * 100) : 50;

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-2.5 overflow-hidden 2xl:gap-4">
      {/* Top Showdown Bar: Timer + Hallucination Bounty */}
      <div className="grid shrink-0 gap-3 lg:grid-cols-12 2xl:gap-4">
        <div className="card-elevated flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-3 lg:col-span-6 2xl:p-4">
          <div className="flex items-center gap-3">
            <Swords className="h-6 w-6 shrink-0 text-brand-ink 2xl:h-7 2xl:w-7" />
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink">
                Side-by-Side Showdown Timer
              </div>
              <div
                className={`num-tabular font-mono text-3xl font-extrabold leading-none 2xl:text-4xl ${
                  secondsLeft === 0 ? "text-rose-600 dark:text-rose-400" : "text-foreground"
                }`}
              >
                {formatMMSS(secondsLeft)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {([90, 180] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setRunning(false);
                  setPresetSec(sec);
                  setSecondsLeft(sec);
                }}
                className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
                  presetSec === sec
                    ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {sec}s
              </button>
            ))}
            <Button
              type="button"
              size="sm"
              variant={running ? "outline" : "accent"}
              onClick={(e) => {
                e.currentTarget.blur();
                setRunning((r) => !r);
              }}
              className="gap-1 font-bold"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{running ? "Pause" : "Start"}</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-label="Battle-Timer zurücksetzen"
              onClick={(e) => {
                e.currentTarget.blur();
                setRunning(false);
                setSecondsLeft(presetSec);
              }}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Hallucination Bounty Live Score */}
        <div className="card-elevated flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-3 lg:col-span-6 2xl:p-4">
          <div className="flex items-center gap-3">
            <Flame className="h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400 2xl:h-7 2xl:w-7" />
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink">
                Hallucination Bounty · Raum-Score
              </div>
              <div className="text-sm font-medium text-muted-foreground sm:text-base">
                {hallucinationPrompt || "Enttarnte Fehler / fehlende Belege im Raum"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Bounty -1"
              onClick={(e) => {
                e.currentTarget.blur();
                setBountyScore((s) => Math.max(0, s - 1));
              }}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="num-tabular min-w-[3rem] text-center font-mono text-2xl font-extrabold text-brand-ink 2xl:text-3xl">
              {bountyScore}
            </span>
            <Button
              type="button"
              size="icon"
              variant="accent"
              aria-label="Bounty +1"
              onClick={(e) => {
                e.currentTarget.blur();
                setBountyScore((s) => s + 1);
              }}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* 2-Column Comparison: Tisch A vs Tisch B */}
      <div className="grid min-h-0 flex-1 gap-3 md:grid-cols-2 2xl:gap-4">
        {[
          {
            side: "A",
            label: labelA,
            setLabel: setLabelA,
            output: outputA,
            setOutput: setOutputA,
            votes: votesA,
            addVote: () => setVotesA((v) => v + 1),
          },
          {
            side: "B",
            label: labelB,
            setLabel: setLabelB,
            output: outputB,
            setOutput: setOutputB,
            votes: votesB,
            addVote: () => setVotesB((v) => v + 1),
          },
        ].map((col) => {
          const compliance = evaluateBattleCompliance(col.output);
          return (
            <div
              key={col.side}
              className="card-elevated flex min-h-0 flex-col justify-between gap-2.5 overflow-hidden rounded-2xl border border-t-4 border-t-brand-lime bg-card p-3.5 2xl:gap-3 2xl:p-5"
            >
              <div className="flex min-h-0 flex-1 flex-col gap-2.5">
                <div className="flex shrink-0 items-center justify-between gap-2">
                  <input
                    type="text"
                    value={col.label}
                    onChange={(e) => col.setLabel(e.target.value)}
                    aria-label={`Team ${col.side} Bezeichnung`}
                    className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-1 py-0.5 font-display text-lg font-extrabold text-foreground focus:border-border focus:bg-muted/40 focus:outline-none 2xl:text-xl"
                  />
                  <Badge variant="lime" className="num-tabular font-mono text-sm font-extrabold">
                    {col.votes === 1 ? "1 Stimme" : `${col.votes} Stimmen`}
                  </Badge>
                </div>

                <textarea
                  value={col.output}
                  onChange={(e) => col.setOutput(e.target.value)}
                  rows={4}
                  aria-label={`Output ${col.label}`}
                  className="min-h-[100px] w-full flex-1 resize-none rounded-xl border bg-muted/35 p-3 text-[clamp(0.95rem,1.2vw,1.25rem)] font-medium leading-snug text-foreground focus:border-brand-lime focus:outline-none 2xl:p-4"
                />
              </div>

              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t pt-2.5 2xl:pt-3">
                <div
                  className={`flex items-center gap-1.5 text-sm font-semibold ${
                    compliance.status === "pass"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : compliance.status === "empty"
                        ? "text-muted-foreground"
                        : compliance.status === "partial"
                          ? "text-amber-700 dark:text-amber-400"
                          : "text-rose-700 dark:text-rose-400"
                  }`}
                >
                  {compliance.status === "pass" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : compliance.status === "empty" ? (
                    <CircleDashed className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{compliance.label}</span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    col.addVote();
                  }}
                  className="gap-1.5 font-bold"
                >
                  <ThumbsUp className="h-4 w-4 text-brand-ink" />
                  <span>+1 Stimme {col.side}</span>
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Crowd Vote Tally Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-2.5 2xl:gap-4 2xl:px-5 2xl:py-3.5">
        <div className="flex items-center gap-2 font-display text-base font-bold text-foreground sm:text-lg">
          <Award className="h-5 w-5 text-brand-ink" />
          <span>
            Publikums-Voting ({totalVotes === 1 ? "1 Stimme" : `${totalVotes} Stimmen`})
          </span>
        </div>

        <div className="flex min-w-[240px] flex-1 items-center gap-3">
          <span className="num-tabular font-mono text-sm font-bold text-foreground">
            A: {votesA}
          </span>
          <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-brand-lime transition-all duration-300"
              style={{ width: `${pctA}%` }}
            />
          </div>
          <span className="num-tabular font-mono text-sm font-bold text-foreground">
            B: {votesB}
          </span>
        </div>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={(e) => {
            e.currentTarget.blur();
            setVotesA(0);
            setVotesB(0);
          }}
        >
          Voting zurücksetzen
        </Button>
      </div>
    </div>
  );
}
