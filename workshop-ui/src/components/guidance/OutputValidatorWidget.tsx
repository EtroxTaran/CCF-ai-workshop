import { useState } from "react";
import { AlertTriangle, CheckCircle2, ClipboardCheck, ShieldAlert, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  getValidatorSample,
  validateParticipantOutput,
  type ModuleValidationContext,
  type OutputValidationResult,
} from "@/lib/outputValidator";
import type { CorpusSearchIndex, GoalId, VaultArticle } from "@/types/workshop";

export interface ValidatorDraftSnapshot {
  input: string;
  result: OutputValidationResult | null;
  isDemoResult: boolean;
  lastDemoSample?: string | null;
}

export interface OutputValidatorWidgetProps {
  moduleId?: string;
  goalId: GoalId;
  goalTitle: string;
  ctx: ModuleValidationContext;
  corpusArticles?: VaultArticle[];
  corpusSearchIndex?: CorpusSearchIndex | null;
  savedPassed?: boolean;
  savedScore?: number;
  onValidated: (result: OutputValidationResult & { isDemo?: boolean }) => void;
  onDraftChange?: (draft: ValidatorDraftSnapshot) => void;
}

export function validatorStorageKey(moduleId: string, goalId: GoalId): string {
  return `v7-validator-output-v1:${moduleId || "default"}:${goalId}`;
}

export function readStoredValidatorDraft(
  moduleId: string,
  goalId: GoalId
): ValidatorDraftSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(validatorStorageKey(moduleId, goalId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ValidatorDraftSnapshot>;
    if (typeof parsed.input !== "string") return null;
    return {
      input: parsed.input,
      result: parsed.result ?? null,
      isDemoResult: Boolean(parsed.isDemoResult),
      lastDemoSample: typeof parsed.lastDemoSample === "string" ? parsed.lastDemoSample : null,
    };
  } catch {
    return null;
  }
}

export function OutputValidatorWidget({
  moduleId,
  goalId,
  goalTitle,
  ctx,
  corpusArticles,
  corpusSearchIndex,
  savedPassed = false,
  savedScore,
  onValidated,
  onDraftChange,
}: OutputValidatorWidgetProps) {
  const effectiveModuleId = moduleId || ctx.moduleId || "default";
  const [initialDraft] = useState<ValidatorDraftSnapshot | null>(() =>
    readStoredValidatorDraft(effectiveModuleId, goalId)
  );
  const [input, setInput] = useState(() => initialDraft?.input ?? "");
  const [result, setResult] = useState<OutputValidationResult | null>(
    () => initialDraft?.result ?? null
  );
  const [isDemoResult, setIsDemoResult] = useState<boolean>(
    () => initialDraft?.isDemoResult ?? false
  );
  const [lastDemoSample, setLastDemoSample] = useState<string | null>(
    () => initialDraft?.lastDemoSample ?? null
  );
  const [demoBlockedWarning, setDemoBlockedWarning] = useState(false);

  const mergedCtx: ModuleValidationContext = {
    ...ctx,
    articles:
      (corpusArticles as unknown as Record<string, unknown>[] | undefined) ?? ctx.articles,
    searchIndex: corpusSearchIndex ?? ctx.searchIndex,
  };

  function persistDraft(next: ValidatorDraftSnapshot) {
    try {
      localStorage.setItem(validatorStorageKey(effectiveModuleId, goalId), JSON.stringify(next));
    } catch {
      // ignore localStorage errors
    }
    onDraftChange?.(next);
  }

  function isUnmodifiedDemoSample(text: string): boolean {
    const trimmed = text.trim();
    if (!trimmed) return false;
    if (lastDemoSample && trimmed === lastDemoSample) return true;
    const passSample = getValidatorSample(goalId, "pass", mergedCtx).trim();
    const failSample = getValidatorSample(goalId, "fail", mergedCtx).trim();
    return trimmed === passSample || trimmed === failSample;
  }

  function runCheck(textToCheck = input, explicitDemo = false, explicitSampleText?: string) {
    const matchesDemo =
      explicitDemo ||
      (explicitSampleText !== undefined
        ? textToCheck.trim() === explicitSampleText.trim()
        : isUnmodifiedDemoSample(textToCheck));
    const res = validateParticipantOutput(goalId, textToCheck, mergedCtx);
    setResult(res);
    setIsDemoResult(matchesDemo);
    setDemoBlockedWarning(!explicitDemo && matchesDemo);
    const nextDemoSample =
      explicitSampleText !== undefined ? explicitSampleText.trim() : lastDemoSample;
    persistDraft({
      input: textToCheck,
      result: res,
      isDemoResult: matchesDemo,
      lastDemoSample: nextDemoSample,
    });
    onValidated({ ...res, isDemo: matchesDemo });
  }

  const contradictionFindings = result
    ? result.checks.filter((c) => !c.passed && /widerspruch/i.test(c.detail))
    : [];

  return (
    <section
      data-testid="output-validator"
      className="rounded-2xl border border-brand-lime/45 bg-card p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>Ergebnis-Prüfung (Output-Validator · 100 % lokal)</span>
          </div>
          <h3 className="font-display text-lg font-bold text-foreground">
            Prüfe dein KI-Ergebnis für: {goalTitle}
          </h3>
          <p className="text-xs text-muted-foreground">
            Kopiere die Antwort (oder Spec / Folien-Blueprint / HTML-Auszug) aus deinem KI-Tool
            hier hinein. Der Prüfer kontrolliert echte Quellenbelege, Lücken-Ehrlichkeit und
            Ziel-Kriterien — komplett lokal im Browser.
          </p>
        </div>

        <div className="flex flex-col items-end gap-1">
          <Badge
            variant={
              result
                ? result.passed
                  ? "success"
                  : "warning"
                : savedPassed
                  ? "success"
                  : "outline"
            }
            className="text-xs"
          >
            {result
              ? `${result.score}/${result.maxScore} Kriterien`
              : savedPassed
                ? `Bestanden (${savedScore ?? "✓"})`
                : "Noch nicht geprüft"}
          </Badge>
          {savedPassed && result && !result.passed && (
            <span className="text-[11px] font-medium text-muted-foreground">
              Nachweis bereits früher erfüllt
            </span>
          )}
        </div>
      </div>

      <Textarea
        value={input}
        onChange={(e) => {
          const val = e.target.value;
          setInput(val);
          setDemoBlockedWarning(false);
          persistDraft({
            input: val,
            result,
            isDemoResult,
            lastDemoSample,
          });
        }}
        rows={6}
        placeholder="Füge hier deine generierte KI-Antwort, Mini-Spezifikation, Folien-Gliederung oder dein Aktionsprotokoll ein…"
        aria-label="KI-Ergebnis zum Prüfen einfügen"
        data-testid="validator-textarea"
        className="font-mono text-xs"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => runCheck(input, false)}
            data-testid="validator-run-btn"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Ergebnis prüfen</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="validator-sample-fail"
            onClick={() => {
              const sample = getValidatorSample(goalId, "fail", mergedCtx);
              setInput(sample);
              setLastDemoSample(sample.trim());
              runCheck(sample, true, sample);
            }}
          >
            Schwaches Beispiel testen
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="validator-sample-pass"
            onClick={() => {
              const sample = getValidatorSample(goalId, "pass", mergedCtx);
              setInput(sample);
              setLastDemoSample(sample.trim());
              runCheck(sample, true, sample);
            }}
          >
            Starkes Beispiel testen
          </Button>
        </div>
      </div>

      {result && (
        <div
          data-testid="validator-result"
          aria-live="polite"
          className={`space-y-3 rounded-xl border p-4 text-xs ${
            result.passed
              ? "border-emerald-500/45 bg-emerald-500/10"
              : "border-amber-500/45 bg-amber-500/10"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-foreground">
              {result.passed ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-amber-600" />
              )}
              <span>{result.summary}</span>
            </div>
            {isDemoResult && (
              <Badge variant="warning" className="text-[11px]">
                Demo-Vorschau (zählt nicht als Nachweis 4)
              </Badge>
            )}
          </div>
          {demoBlockedWarning && (
            <div className="rounded-lg border border-amber-500/45 bg-amber-500/15 px-3 py-2 text-[11px] font-medium text-amber-900 dark:text-amber-200">
              Unverändertes Demo-Beispiel erkannt — füge bitte dein eigenes KI-Ergebnis ein (oder
              passe den Text sichtbar an), um Nachweis 4 freizuschalten.
            </div>
          )}

          {contradictionFindings.length > 0 && (
            <div className="rounded-lg border border-rose-500/50 bg-rose-500/15 p-3 text-xs text-rose-900 dark:text-rose-200">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
                <span>Echter Widerspruch zur Wissensbasis erkannt</span>
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[11px]">
                {contradictionFindings.map((c) => (
                  <li key={c.id}>{c.detail}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid gap-2 sm:grid-cols-2">
            {result.checks.map((c) => {
              const isRequired = Boolean((c as { required?: boolean }).required);
              return (
                <div
                  key={c.id}
                  className={`rounded-lg border bg-card p-3 space-y-1 ${
                    c.passed ? "border-emerald-500/35" : "border-rose-500/35"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-semibold text-foreground">
                      {c.passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                      )}
                      <span>{c.label}</span>
                    </div>
                    {isRequired && (
                      <Badge
                        variant="outline"
                        className="shrink-0 px-1.5 py-0 text-[10px] font-medium"
                      >
                        Pflicht
                      </Badge>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">{c.detail}</p>
                  {!c.passed && c.fixPrompt && (
                    <div className="flex items-center justify-between gap-2 rounded bg-muted/50 px-2 py-1 text-[10px]">
                      <span className="text-foreground">Korrektur-Tipp: {c.fixPrompt}</span>
                      <CopyButton text={c.fixPrompt} label="Tipp" className="h-6 shrink-0 px-2 text-[10px]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {result.nextStepTip && (
            <div className="rounded-lg border bg-card/85 px-3 py-2 text-[11px] text-foreground">
              <span className="font-semibold text-brand-ink">Nächster Schritt: </span>
              <span>{result.nextStepTip}</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
