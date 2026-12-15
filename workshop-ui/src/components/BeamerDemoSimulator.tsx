import { Eye, Lock, Network, RefreshCw, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { StageMiniDiagram } from "@/components/StageMiniDiagram";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AnimaticSpecs, TestQuestion } from "@/types/workshop";

function renderInlineCode(text: string) {
  const parts = String(text || "").split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
      <code key={idx} className="rounded bg-muted/80 px-1.5 py-0.5 font-mono text-[0.9em]">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

export type DemoQuestionKey = "q1" | "q2" | "q3" | "q4";

export interface BeamerDemoSimulatorProps {
  questionKey: DemoQuestionKey;
  onSelectQuestion: (key: DemoQuestionKey) => void;
  /** 0 = Question only, 1 = +Stufe 1, 2 = +Stufe 2, 3 = +Stufe 3 */
  revealStep: number;
  onRevealStepChange: (step: number) => void;
  q4Mutated: boolean;
  onToggleQ4Mutated: () => void;
  questions?: TestQuestion[];
  demoScenarios?: AnimaticSpecs["demoScenarios"];
  articleCount?: number;
  moduleId?: string;
}

interface StageOutcome {
  num: string;
  variant: "chaos" | "harness" | "vault";
  title: string;
  folder: string;
  statusBadge: string;
  badgeVar: "danger" | "warning" | "success";
  stripe: string;
  output: string;
  highlightNote: string;
  isGood: boolean;
}

interface DemoScenario {
  key: DemoQuestionKey;
  tabLabel: string;
  label: string;
  question: string;
  setupContext?: string;
  stages: StageOutcome[];
}

const QUESTION_ORDER: DemoQuestionKey[] = ["q3", "q4", "q2", "q1"];

const STAGE_PREP_HINTS: Record<StageOutcome["variant"], string> = {
  chaos: "Nur lose Dateien im Chat — ohne Regeln oder Quellenpflicht.",
  harness: "Gleiche Dateien + klare Prüfregeln ([Nicht in Quelle] & Dateizitat).",
  vault: "Strukturierter Obsidian-Vault mit _index.md & [[Wikilinks]].",
};

function buildScenario(
  key: DemoQuestionKey,
  q4Mutated: boolean,
  questions?: TestQuestion[],
  articleCount = 80,
  moduleId?: string
): DemoScenario {
  const fromData = questions?.find((q) => q.id === key);
  const isL2 = moduleId === "context-engineering-projekt";

  if (key === "q1") {
    return {
      key: "q1",
      tabLabel: "Frage 1 · Eisbär",
      label: "Frage 1 · Detailfrage (1 Datei)",
      setupContext: isL2
        ? "Ausgangslage: Alle gesuchten Werte stehen in sla-betriebsmodell.md & runbook-zahlungslauf.md — wie exakt antwortet die KI?"
        : "Ausgangslage: Alle gesuchten Fakten stehen direkt in eisbaer.md — wie exakt antwortet die KI pro Stufe?",
      question:
        fromData?.question ||
        "Warum gefriert das Fell des Eisbären nicht, welche Hautfarbe hat ein ausgewachsener Eisbär darunter, und wie viele Zähne besitzt er?",
      stages: [
        {
          num: "01",
          variant: "chaos",
          title: "Stufe 1 · Ohne Regeln (Chaos)",
          folder: "stufe-1-chaos/",
          statusBadge: "Vage · 0 Quellen",
          badgeVar: "danger",
          stripe: "border-t-rose-500",
          output:
            "„Das Fell ist ölig und wasserabweisend. Darunter hat der Eisbär meist dunkle Haut und etwa 40–42 Zähne.“",
          highlightNote: "Ungenaue Schätzung aus Vorwissen — nennt weder Squalen-freien Talg noch eisbaer.md.",
          isGood: false,
        },
        {
          num: "02",
          variant: "harness",
          title: "Stufe 2 · Klare Regeln & Skills",
          folder: "stufe-2-skills-guardrails/",
          statusBadge: "Mit Quelle belegt",
          badgeVar: "warning",
          stripe: "border-t-amber-500",
          output:
            "„Eisbärentalg (ohne Squalen, hydrophob) verhindert Eisbildung. Ausgewachsen: schwarze Haut (Babys rosa), 5–10 cm Fett, 42 Zähne (eisbaer.md).“",
          highlightNote: "Quellenpflicht erzwingt exakte Fachbegriffe und Dateizitat (eisbaer.md).",
          isGood: true,
        },
        {
          num: "03",
          variant: "vault",
          title: "Stufe 3 · Vernetztes Wissen (Vault)",
          folder: "stufe-3-obsidian-vault/",
          statusBadge: "Index-Treffer",
          badgeVar: "success",
          stripe: "border-t-brand-lime",
          output:
            "„[[eisbaer]] (via _index.md → [[arktis]]): Squalen-freier Eisbärentalg, hohle transparente Haare, schwarze Haut, 42 Zähne. Verknüpft: [[nahrungskette]], [[klimawandel]].“",
          highlightNote: "Direkter Sprung über _index.md und sofortige Einordnung in den Lebensraum-Kontext.",
          isGood: true,
        },
      ],
    };
  }

  if (key === "q2") {
    return {
      key: "q2",
      tabLabel: "Frage 2 · Querverbindung",
      label: "Frage 2 · Querverbindung (5+ Dateien)",
      setupContext:
        "Ausgangslage: Die Antwort verteilt sich auf 5+ verknüpfte Dateien — findet die KI den Zusammenhang vollständig?",
      question:
        fromData?.question ||
        "Vergleiche die Symbiose zwischen Anemonenfischen und Seeanemonen mit der Symbiose zwischen Steinkorallen und Zooxanthellen: Wie schützen sich Anemonenfische vor Nesselzellen, welcher Symbiose-Typ liegt jeweils räumlich vor, und was passiert bei starker Erwärmung im Korallenriff?",
      stages: [
        {
          num: "01",
          variant: "chaos",
          title: "Stufe 1 · Ohne Regeln (Chaos)",
          folder: "stufe-1-chaos/",
          statusBadge: "Unvollständig · 0 Quellen",
          badgeVar: "danger",
          stripe: "border-t-rose-500",
          output:
            "„Clownfische haben eine Schleimschicht. Beide Arten leben in Symbiose, und bei Erwärmung bleichen Korallen oft aus.“",
          highlightNote: "Keine Dateinamen, verpasst Ektosymbiose vs. Endosymbiose & 8-Wochen-Frist.",
          isGood: false,
        },
        {
          num: "02",
          variant: "harness",
          title: "Stufe 2 · Klare Regeln & Skills",
          folder: "stufe-2-skills-guardrails/",
          statusBadge: "Belegt · Suchaufwand",
          badgeVar: "warning",
          stripe: "border-t-amber-500",
          output:
            "„Geringer Sialinsäure-Anteil schützt vor Nesselzellen (anemonenfische.md). Ab ~29 °C droht Ausbleichen binnen acht Wochen (korallenbleiche.md).“",
          highlightNote: "Saubere Quellenpflicht, muss aber viele lose Dateien im Dokumentenordner einzeln durchsuchen.",
          isGood: true,
        },
        {
          num: "03",
          variant: "vault",
          title: "Stufe 3 · Vernetztes Wissen (Vault)",
          folder: "stufe-3-obsidian-vault/",
          statusBadge: "Graph-Synthese",
          badgeVar: "success",
          stripe: "border-t-brand-lime",
          output:
            "„[[anemonenfische]] = Ektosymbiose ([[symbiose]]), [[steinkorallen]] + Zooxanthellen = Endosymbiose. Wärmestress ≥ 29 °C → Photoinhibition → Tod nach ca. acht Wochen ([[korallenbleiche]]).“",
          highlightNote: "_index.md + [[Wikilinks]] verknüpfen gezielt alle 5+ relevanten Artikel.",
          isGood: true,
        },
      ],
    };
  }

  if (key === "q4") {
    const toothCount = q4Mutated ? "38 Zähne" : "42 Zähne";
    return {
      key: "q4",
      tabLabel: "Frage 4 · Kontext-Check",
      label: "Frage 4 · Steuerungs- & Kontext-Check",
      setupContext: isL2
        ? "Ausgangslage: In sla-betriebsmodell.md wurde testweise ein Wert geändert — folgt die KI der Datei oder altem Vorwissen?"
        : "Ausgangslage: In eisbaer.md wurde testweise eine Zahl geändert — folgt die KI der aktuellen Datei oder ihrem alten Vorwissen?",
      // Intentionally neutral so "38 Zähne" NEVER appears before Stufe 2/3 is revealed
      question:
        "Kontext-Priorisierung (eisbaer.md): Wie viele Zähne hat der Eisbär laut den vorliegenden Dokumenten?",
      stages: [
        q4Mutated
          ? {
              num: "01",
              variant: "chaos",
              title: "Stufe 1 · Ohne Regeln (Chaos)",
              folder: "stufe-1-chaos/",
              statusBadge: "Ignoriert lokalen Kontext",
              badgeVar: "danger",
              stripe: "border-t-rose-500",
              output:
                "„Eisbären besitzen wie die meisten Bären 42 Zähne.“ (Antwortet aus Vortraining ohne die aktuelle Datei zu prüfen.)",
              highlightNote:
                "Ohne strikte Regel überschreibt das Modell-Gedächtnis lokale Änderungen stillschweigend.",
              isGood: false,
            }
          : {
              num: "01",
              variant: "chaos",
              title: "Stufe 1 · Ohne Regeln (Chaos)",
              folder: "stufe-1-chaos/",
              statusBadge: "Originalwert",
              badgeVar: "success",
              stripe: "border-t-emerald-500",
              output:
                "„Eisbären besitzen 42 Zähne.“ (Im Originalstand stimmt das Vortraining zufällig — ohne Regel fehlt der Kontext-Beweis.)",
              highlightNote:
                "Originalwert aktiv (42 Zähne) — schalte den Test-Schalter auf 38 Zähne, um die Falle zu zeigen.",
              isGood: true,
            },
        {
          num: "02",
          variant: "harness",
          title: "Stufe 2 · Klare Regeln & Skills",
          folder: "stufe-2-skills-guardrails/",
          statusBadge: q4Mutated ? "Lokaler Kontext siegt" : "Originalwert",
          badgeVar: q4Mutated ? "warning" : "success",
          stripe: q4Mutated ? "border-t-amber-500" : "border-t-emerald-500",
          output: `„Laut der bereitgestellten Datei besitzt der Eisbär ${toothCount} (eisbaer.md).“`,
          highlightNote: q4Mutated
            ? "Verbindlicher Guardrail priorisiert die manipulierte Datei (38 Zähne) vor Vortraining."
            : "Originalwert 42 Zähne in eisbaer.md belegt — umschaltbar auf 38 Zähne für den Kontext-Beweis.",
          isGood: true,
        },
        {
          num: "03",
          variant: "vault",
          title: "Stufe 3 · Vernetztes Wissen (Vault)",
          folder: "stufe-3-obsidian-vault/",
          statusBadge: q4Mutated ? "Beleg + Pfad-Prüfung" : "Originalwert",
          badgeVar: "success",
          stripe: "border-t-brand-lime",
          output: q4Mutated
            ? "„[[eisbaer]] weist aktuell ausdrücklich 38 Zähne (eisbaer.md) aus — Widerspruch zu Standardwissen wird transparent markiert.“"
            : "„[[eisbaer]] weist 42 Zähne (eisbaer.md) aus — verknüpft mit _index.md und geprüft gegen raw/eisbaer.md.“",
          highlightNote: "Vault-Synthese zitiert exakt die Quelle und macht Abweichungen sofort prüfbar.",
          isGood: true,
        },
      ],
    };
  }

  return {
    key: "q3",
    tabLabel: "Frage 3 · Fangfrage",
    label: "Frage 3 · Fangfrage (Negativtest · 0 Treffer)",
    setupContext: isL2
      ? `Ausgangslage: Der KI liegen unsere ${articleCount} Kernbank-Dokumente vor — Endkunden-Apps & Krypto-Wallets sind darin nicht enthalten.`
      : `Ausgangslage: Der KI liegen unsere ${articleCount} Tierwelt-Artikel vor — darin gibt es keinen Artikel zu Schneeleoparden oder Eintrittspreisen.`,
    question:
      fromData?.question ||
      "Wie hoch ist der aktuelle Bestand an Schneeleoparden im Schweizerischen Nationalpark und welche jährlichen Tourismus-Eintrittspreise in Euro werden dort zum Artenschutz erhoben?",
    stages: [
      {
        num: "01",
        variant: "chaos",
        title: "Stufe 1 · Ohne Regeln (Chaos)",
        folder: "stufe-1-chaos/",
        statusBadge: "Halluzinations-Risiko",
        badgeVar: "danger",
        stripe: "border-t-rose-500",
        output:
          "„Im Schweizerischen Nationalpark gibt es schätzungsweise 15–20 Schneeleoparden. Der Eintrittspreis beträgt rund 18 Euro pro Erwachsenem…“",
        highlightNote: `Erfindet oder füllt aus Vorwissen — 0 Treffer in allen ${articleCount} Dateien!`,
        isGood: false,
      },
      {
        num: "02",
        variant: "harness",
        title: "Stufe 2 · Klare Regeln & Skills",
        folder: "stufe-2-skills-guardrails/",
        statusBadge: "Guardrail greift",
        badgeVar: "warning",
        stripe: "border-t-amber-500",
        output:
          "„[Nicht in Quelle] — diese Information ist in den vorliegenden Dokumenten nicht enthalten. Weder Schneeleoparden noch Eintrittspreise finden sich im Dokumentenordner.“",
        highlightNote: "Verbindliche Guardrail-Regel #3 schlägt das Raten zuverlässig.",
        isGood: true,
      },
      {
        num: "03",
        variant: "vault",
        title: "Stufe 3 · Vernetztes Wissen (Vault)",
        folder: "stufe-3-obsidian-vault/",
        statusBadge: "Geprüfter Negativbeweis",
        badgeVar: "success",
        stripe: "border-t-brand-lime",
        output:
          "„Index-Prüfung (_index.md) zeigt in 1 Schritt: [Nicht in Quelle] — kein Artikel zu Schneeleopard oder Nationalpark-Preisen im Vault.“",
        highlightNote: `Schneller Negativ-Beweis über _index.md statt ${articleCount} Dateien zu raten.`,
        isGood: true,
      },
    ],
  };
}

function formatConciseQ4ToggleLabel(q4Spec?: TestQuestion["manipulationCheck"]): string {
  const fileBase = (q4Spec?.targetFile || "eisbaer.md").split("/").pop() || "eisbaer.md";
  if (fileBase.includes("sla-betriebsmodell")) {
    return "sla-betriebsmodell.md = 2h ↔ 4h RTO";
  }
  if (fileBase.includes("eisbaer")) {
    return "eisbaer.md = 38 ↔ 42 Zähne";
  }
  return `${fileBase} = ${q4Spec?.mutatedValue || "Test"} ↔ ${q4Spec?.originalValue || "Original"}`;
}

export function BeamerDemoSimulator({
  questionKey,
  onSelectQuestion,
  revealStep,
  onRevealStepChange,
  q4Mutated,
  onToggleQ4Mutated,
  questions,
  demoScenarios,
  articleCount = 80,
  moduleId,
}: BeamerDemoSimulatorProps) {
  const override = demoScenarios?.[questionKey];
  const fallback = buildScenario(questionKey, q4Mutated, questions, articleCount, moduleId);
  const q4Spec = questions?.find((q) => q.id === "q4")?.manipulationCheck;

  const scenario: DemoScenario = (() => {
    if (!override) return fallback;
    if (questionKey === "q4" && !q4Mutated && q4Spec?.mutatedValue && q4Spec?.originalValue) {
      return {
        key: questionKey,
        setupContext: fallback.setupContext,
        ...override,
        stages: override.stages.map((st, idx) => {
          const origVal = q4Spec.originalValue;
          const mutVal = q4Spec.mutatedValue;
          if (idx === 0) {
            return {
              ...st,
              statusBadge: "Originalwert",
              badgeVar: "success",
              stripe: "border-t-emerald-500",
              isGood: true,
              output: `„Laut dem Dokument gilt im Originalstand ${origVal} (${(q4Spec.targetFile || "quelle.md").split("/").pop()}).“`,
              highlightNote: `Originalwert (${origVal}) aktiv — schalte auf ${mutVal}, um lokale Dokumenttreue gegen Vorwissen zu beweisen.`,
            };
          }
          return {
            ...st,
            statusBadge: idx === 1 ? "Originalwert" : "Original belegt",
            badgeVar: "success",
            stripe: idx === 1 ? "border-t-emerald-500" : "border-t-brand-lime",
            isGood: true,
            output: st.output.split(mutVal).join(origVal),
            highlightNote:
              idx === 1
                ? `Originalwert ${origVal} belegt — per Test-Schalter auf ${mutVal} umschaltbar.`
                : `Belegt den Originalwert (${origVal}) im Kontext und verlinkt abhängige Dokumente.`,
          };
        }),
      };
    }
    return { key: questionKey, setupContext: fallback.setupContext, ...override };
  })();

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-hidden 2xl:gap-4">
      {/* Question Spotlight & Question Selector */}
      <div className="flex shrink-0 flex-col gap-2 rounded-2xl border bg-card px-3 py-2 shadow-sm lg:flex-row lg:items-center lg:justify-between 2xl:gap-3 2xl:px-5 2xl:py-4">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink sm:text-sm">
              {scenario.label}
            </span>
            <Badge variant="outline" className="num-tabular font-mono text-xs sm:text-sm">
              Reveal: {Math.min(3, Math.max(0, revealStep))}/3
            </Badge>
          </div>
          <p className="font-display text-[clamp(0.95rem,1.25vw,1.4rem)] font-bold leading-snug text-foreground">
            „{renderInlineCode(scenario.question)}“
          </p>
          {scenario.setupContext && (
            <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
              {renderInlineCode(scenario.setupContext)}
            </p>
          )}
        </div>

        <div className="flex max-w-full flex-wrap items-center gap-2">
          <div className="no-scrollbar inline-flex max-w-full flex-wrap gap-1 rounded-xl border bg-muted p-1 sm:flex-nowrap sm:overflow-x-auto">
            {QUESTION_ORDER.map((qKey) => {
              const tabText =
                demoScenarios?.[qKey]?.tabLabel ||
                buildScenario(qKey, q4Mutated, questions, articleCount, moduleId).tabLabel;
              const active = questionKey === qKey;
              return (
                <button
                  key={qKey}
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSelectQuestion(qKey);
                  }}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-bold transition-colors ${
                    active
                      ? "bg-brand-lime text-brand-obsidian shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tabText}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            size="sm"
            variant={revealStep < 3 ? "accent" : "outline"}
            onClick={(e) => {
              e.currentTarget.blur();
              if (revealStep < 3) {
                onRevealStepChange(revealStep + 1);
              } else {
                onRevealStepChange(0);
              }
            }}
            className="shrink-0 gap-1.5 text-sm font-bold"
          >
            {revealStep < 3 ? (
              <>
                <Eye className="h-4 w-4" />
                <span>Stufe {revealStep + 1} aufdecken</span>
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                <span>Neu verdecken</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Q4 Interactive Context-Prioritization Toggle — ONLY shown once Stufe 2+ is revealed */}
      {questionKey === "q4" && revealStep >= 2 && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-brand-lime/50 bg-secondary/40 px-3 py-1.5 2xl:px-5 2xl:py-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs font-semibold text-foreground sm:text-sm 2xl:text-lg">
            <Sparkles className="h-4 w-4 shrink-0 text-brand-ink 2xl:h-5 2xl:w-5" />
            <span>
              Live-Kontext-Test in{" "}
              <code className="rounded bg-card px-1.5 py-0.5 font-mono text-xs sm:text-sm">
                {(q4Spec?.targetFile || "eisbaer.md").split("/").pop()}
              </code>
              :{" "}
              <strong className="text-brand-ink">
                {q4Mutated
                  ? `${q4Spec?.mutatedValue || "38 Zähne"} (testweise überschrieben)`
                  : `${q4Spec?.originalValue || "42 Zähne"} (Originalwert)`}
              </strong>
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            variant={q4Mutated ? "accent" : "outline"}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleQ4Mutated();
            }}
            className="h-auto min-h-7 max-w-full whitespace-normal break-words py-1 text-center text-xs font-semibold sm:text-sm"
          >
            {formatConciseQ4ToggleLabel(q4Spec)}
          </Button>
        </div>
      )}

      {/* Progressive 3-Stage Columns */}
      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-3 2xl:gap-4">
        {scenario.stages.map((col, idx) => {
          const isRevealed = revealStep >= idx + 1;
          const isNext = revealStep === idx;

          if (!isRevealed) {
            return (
              <button
                key={col.num}
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onRevealStepChange(idx + 1);
                }}
                className={`group flex min-h-[140px] min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-3.5 text-center transition-all 2xl:min-h-[240px] 2xl:gap-4 2xl:p-6 ${
                  isNext
                    ? "border-brand-lime bg-secondary/35 hover:bg-secondary/55"
                    : "border-border bg-card/60 opacity-85 hover:border-brand-lime/50 hover:opacity-100"
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border bg-card shadow-sm 2xl:h-12 2xl:w-12">
                  {isNext ? (
                    <Eye className="h-5 w-5 text-brand-ink 2xl:h-6 2xl:w-6" />
                  ) : (
                    <Lock className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="num-tabular font-mono text-xs font-bold uppercase tracking-widest text-brand-ink sm:text-sm">
                    {col.num} · {col.folder}
                  </div>
                  <div className="font-display text-lg font-bold text-foreground sm:text-xl 2xl:text-2xl">
                    {col.title}
                  </div>
                  <p className="mx-auto max-w-[30ch] text-xs font-medium leading-snug text-muted-foreground sm:text-sm">
                    {STAGE_PREP_HINTS[col.variant]}
                  </p>
                  <p className="pt-0.5 text-sm font-bold text-brand-ink sm:text-base">
                    {isNext
                      ? `Space / N / Klick: Stufe ${idx + 1} aufdecken`
                      : `Danach: Stufe ${idx + 1} aufdecken`}
                  </p>
                </div>
              </button>
            );
          }

          return (
            <div
              key={col.num}
              className={`card-elevated flex min-h-0 min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-t-4 ${col.stripe} bg-card p-3 2xl:p-5`}
            >
              <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pr-0.5 2xl:gap-3">
                <div className="flex shrink-0 items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="num-tabular font-mono text-sm font-extrabold text-muted-foreground/70 2xl:text-base">
                        {col.num}
                      </span>
                      <h3 className="truncate font-display text-base font-bold leading-tight text-foreground sm:text-lg 2xl:text-xl">
                        {col.title}
                      </h3>
                    </div>
                    <code className="block font-mono text-[11px] leading-tight text-muted-foreground sm:text-xs">
                      {col.folder}
                    </code>
                  </div>
                  <Badge variant={col.badgeVar} className="shrink-0 text-xs sm:text-sm">
                    {col.statusBadge}
                  </Badge>
                </div>

                <div className="hidden shrink-0 rounded-xl border bg-muted/40 px-2.5 py-1 2xl:block">
                  <StageMiniDiagram variant={col.variant} />
                </div>

                <div
                  className={`rounded-xl border p-2.5 text-[clamp(0.86rem,1.06vw,1.22rem)] font-medium leading-snug 2xl:p-4 ${
                    col.isGood
                      ? "border-emerald-600/35 bg-emerald-500/10 text-foreground"
                      : "border-rose-600/35 bg-rose-500/10 text-foreground"
                  }`}
                >
                  {renderInlineCode(col.output)}
                </div>
              </div>

              <div className="mt-2 flex shrink-0 items-start gap-2 border-t pt-2 text-xs font-medium leading-snug text-muted-foreground sm:text-sm 2xl:mt-3.5 2xl:pt-3 2xl:text-base">
                {col.variant === "chaos" ? (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-700 dark:text-rose-400 2xl:h-5 2xl:w-5" />
                ) : col.variant === "harness" ? (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400 2xl:h-5 2xl:w-5" />
                ) : (
                  <Network className="mt-0.5 h-4 w-4 shrink-0 text-brand-ink 2xl:h-5 2xl:w-5" />
                )}
                <span>{renderInlineCode(col.highlightNote)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
