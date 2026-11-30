import { useId } from "react";
import { CalendarCheck2, CheckCircle2, Download, ShieldCheck } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MondayPlanSnapshot } from "@/components/guidance/MondayWorkflowAuditCard";
import { downloadMarkdownFile } from "@/lib/exportCorpusMd";
import type { RulebookFormat } from "@/lib/outputValidator";
import type { GoalId, ToolMode } from "@/types/workshop";

const RULEBOOK_FORMAT_LABELS: Record<RulebookFormat, string> = {
  "agents-md": "AGENTS.md / CLI",
  "custom-instructions": "Projects / Gems / Custom Instructions",
  "ide-rules": "Antigravity / Cursor / Windsurf / VS Code",
};

const QUADRANT_LABELS: Record<MondayPlanSnapshot["quadrant"], string> = {
  delegate: "Delegieren (Niedrige Urteilskraft · Ad-hoc)",
  collaborate: "Kollaborieren (Hohe Urteilskraft · Ad-hoc)",
  sparring: "Sparring (Hohe Urteilskraft · Wiederkehrend)",
  automate: "Automatisieren / Skript (Niedrige Urteilskraft · Wiederkehrend)",
};

export interface OutcomeGateStatus {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface ValidatedOutputSummary {
  input: string;
  score: number;
  maxScore: number;
  passed: boolean;
  summary?: string;
  isDemoResult?: boolean;
}

export interface WorkshopSummaryExportProps {
  moduleId: string;
  moduleTitle: string;
  goalId: GoalId;
  goalTitle: string;
  toolMode: ToolMode;
  toolLabel: string;
  gates: OutcomeGateStatus[];
  generatedAgentsMd?: string;
  generatedTrapQuestion?: string;
  generatedRuleFormat?: RulebookFormat;
  mondayPlan?: MondayPlanSnapshot | null;
  validatedOutput?: ValidatedOutputSummary | null;
  onResetToStart: () => void;
}

export function WorkshopSummaryExport({
  moduleTitle,
  goalId,
  goalTitle,
  toolLabel,
  gates,
  generatedAgentsMd,
  generatedTrapQuestion,
  generatedRuleFormat = "agents-md",
  mondayPlan = null,
  validatedOutput = null,
  onResetToStart,
}: WorkshopSummaryExportProps) {
  const headingId = useId();
  const passedCount = gates.filter((g) => g.passed).length;
  const gate4 = gates.find((g) => g.id === "gate-validator");
  const gate6 = gates.find((g) => g.id === "gate-rulebook");
  const allCorePassed =
    passedCount >= Math.max(4, gates.length - 1) &&
    (gate4 ? gate4.passed : true) &&
    (gate6 ? gate6.passed : true);
  const ruleFormatLabel = RULEBOOK_FORMAT_LABELS[generatedRuleFormat] || "AGENTS.md / CLI";

  function buildSpickzettelMarkdown() {
    const lines = [
      `# Mein KI-Spickzettel & Regel-Vorlage (${goalTitle})`,
      "",
      `- **Übungswelt:** ${moduleTitle}`,
      `- **Werkzeug:** ${toolLabel}`,
      `- **Zielformat Hausregel:** ${ruleFormatLabel} (\`${generatedRuleFormat}\`)`,
      "",
    ];

    lines.push(`## 1. Meine Hausregel (${ruleFormatLabel})`, "");
    if (generatedAgentsMd && generatedAgentsMd.trim()) {
      lines.push("```markdown", generatedAgentsMd.trim(), "```", "");
    } else {
      lines.push(
        "1. Nutze ausschließlich Informationen aus den bereitgestellten Unterlagen — kein Vorwissen ergänzen.",
        "2. Belege jede Zahl und Aussage mit dem exakten Dateinamen (datei.md).",
        "3. Markiere fehlende Angaben zwingend mit „[Nicht in Quelle]“ bzw. „[Noch klären]“.",
        ""
      );
    }

    lines.push("## 2. Meine Test-Fangfrage (Negativtest vor dem Alltagseinsatz)", "");
    if (generatedTrapQuestion && generatedTrapQuestion.trim()) {
      lines.push(`> ${generatedTrapQuestion.trim()}`, "");
    } else {
      lines.push(
        "> Frage die KI vorab nach einer Zahl oder Klausel, die sicher NICHT in deinen Unterlagen steht — sie muss „[Nicht in Quelle]“ melden.",
        ""
      );
    }

    lines.push("## 3. Mein Montagmorgen-Plan (72h-Anker)", "");
    if (mondayPlan) {
      lines.push(
        `- **Modus:** ${QUADRANT_LABELS[mondayPlan.quadrant] || mondayPlan.quadrant}`,
        `- **Wann (Trigger in 72h):** ${mondayPlan.trigger || "—"}`,
        `- **3-Min.-Routine:** ${mondayPlan.microHabit || "—"}`,
        `- **Prüf-Stopp (Leitplanke):** ${mondayPlan.guardrail || "—"}`,
        ""
      );
    } else {
      lines.push(
        "1. Dokumente oder Meeting-Notizen vor dem Upload anonymisieren (Platzhalter + lokaler Faktor).",
        "2. Klare Struktur (CO-STAR / SCQA / Mini-Spec) + Quellenpflicht vorgeben.",
        "3. Immer eine Fangfrage testen und im frischen Chat gegenprüfen.",
        ""
      );
    }

    if (validatedOutput && validatedOutput.input.trim() && !validatedOutput.isDemoResult) {
      lines.push(
        "## 4. Mein geprüfter Entwurf (Optional)",
        "",
        "```markdown",
        validatedOutput.input.trim(),
        "```",
        ""
      );
    }

    return lines.join("\n");
  }

  const spickzettelText = buildSpickzettelMarkdown();

  return (
    <section
      data-testid="workshop-summary-export"
      aria-labelledby={headingId}
      className="space-y-4 rounded-2xl border border-brand-lime/50 bg-secondary/35 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge aria-live="polite" variant={allCorePassed ? "success" : "outline"}>
              {allCorePassed
                ? "Workshop-Ziel validiert & bereit für Montag!"
                : `${passedCount} von ${gates.length} Checks erfüllt (Details oben im Header)`}
            </Badge>
          </div>
          <h2 id={headingId} className="font-display text-lg font-bold text-foreground">
            Mein Spickzettel &amp; Regel-Vorlage
          </h2>
          <p className="text-xs text-muted-foreground">
            Enthält nur das, was du am Montagmorgen wirklich brauchst: deine Hausregel, deine
            Test-Fangfrage, deinen Montagmorgen-Plan und optional deinen geprüften Entwurf — direkt
            fertig für OneNote, Teams, Custom Instructions oder <code>AGENTS.md</code>.
          </p>
        </div>

        <Badge variant="outline" className="gap-1 text-[11px]">
          <ShieldCheck className="h-3 w-3 text-emerald-600" aria-hidden="true" />
          <span>100 % lokal · 0 PII</span>
        </Badge>
      </div>

      {/* Clean 1-line summary (full 6-gate breakdown lives in Header OutcomeGatesDrawer) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-foreground">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>
            <strong>Enthalten:</strong> Hausregel ({ruleFormatLabel}) · Test-Fangfrage ·
            Montagmorgen-Plan
            {validatedOutput && validatedOutput.input.trim() && !validatedOutput.isDemoResult
              ? " · geprüfter Entwurf"
              : ""}
          </span>
        </div>
        <span className="font-mono text-[11px] font-semibold text-brand-ink">
          {passedCount}/{gates.length} erledigt
        </span>
      </div>

      {mondayPlan && (
        <div className="space-y-1.5 rounded-xl border border-brand-lime/40 bg-card p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <CalendarCheck2 className="h-3.5 w-3.5 text-brand-ink" />
              <span>Mein Montagmorgen-Plan (72h-Anker)</span>
            </span>
            <Badge variant="outline" className="text-[10px]">
              {QUADRANT_LABELS[mondayPlan.quadrant] || mondayPlan.quadrant}
            </Badge>
          </div>
          <div className="grid gap-2 text-[11px] text-muted-foreground sm:grid-cols-3">
            <div>
              <strong className="text-foreground">Trigger: </strong>
              {mondayPlan.trigger || "—"}
            </div>
            <div>
              <strong className="text-foreground">3-Min.-Routine: </strong>
              {mondayPlan.microHabit || "—"}
            </div>
            <div>
              <strong className="text-foreground">Leitplanke: </strong>
              {mondayPlan.guardrail || "—"}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <CopyButton
            text={spickzettelText}
            label="Alles kopieren"
            toastMessage="Spickzettel & Regel-Vorlage in die Zwischenablage kopiert!"
            variant="default"
            data-testid="copy-spickzettel-btn"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="export-takeaway-md"
            onClick={() =>
              downloadMarkdownFile(
                `mein-ki-spickzettel-${goalId}.md`,
                spickzettelText,
                "Spickzettel (.md) gespeichert!"
              )
            }
          >
            <Download className="h-3.5 w-3.5" />
            <span>Als .md speichern</span>
          </Button>
        </div>

        <Button type="button" size="sm" variant="ghost" onClick={onResetToStart}>
          Zurück zum Einstieg
        </Button>
      </div>
    </section>
  );
}
