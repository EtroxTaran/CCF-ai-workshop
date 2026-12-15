import { useRef, useState, type DragEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  ShieldAlert,
  Sparkles,
  Upload,
  UserCheck,
  X,
} from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { downloadMarkdownFile } from "@/lib/exportCorpusMd";
import {
  getValidatorSample,
  validateParticipantOutput,
  type ModuleValidationContext,
  type OutputValidationResult,
} from "@/lib/outputValidator";
import type { CorpusSearchIndex, GoalId, VaultArticle } from "@/types/workshop";

const MAX_LOCAL_FILE_BYTES = 256 * 1024;

export const CLEAN_SKEPTICAL_CFO_PROMPT = [
  "Rolle: Du bist ein skeptischer Prüfer (CFO / interne Revision). Deine Aufgabe ist NICHT, mir zuzustimmen.",
  "Prüfe den folgenden Entwurf kritisch auf:",
  "1. Jede Zahl, Frist oder Zusage ohne explizite Quellenangabe (datei.md) → als [UNBELEGT] markieren.",
  "2. Versteckte Annahmen, Schönfärberei oder widersprüchliche Logik.",
  "3. Welche konkrete kritische Rückfrage würde ein Prüfer oder Kunde als Erstes stellen?",
  "Nenne die 3 schwächsten Stellen zuerst — kurz und direkt.",
  "",
  "--- HIER DEINEN ENTWURF EINFÜGEN ---",
  "[Füge hier deine KI-Antwort ein]",
].join("\n");

export interface ValidatorDraftSnapshot {
  input: string;
  result: OutputValidationResult | null;
  isDemoResult: boolean;
  lastDemoSample?: string | null;
  loadedFileName?: string | null;
  humanChecks?: { sendReady: boolean; secondOpinion: boolean };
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
  onHumanCheckChange?: (checks: { sendReady: boolean; secondOpinion: boolean }) => void;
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
      loadedFileName: typeof parsed.loadedFileName === "string" ? parsed.loadedFileName : null,
      humanChecks: parsed.humanChecks
        ? {
            sendReady: Boolean(parsed.humanChecks.sendReady),
            secondOpinion: Boolean(parsed.humanChecks.secondOpinion),
          }
        : undefined,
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
  onHumanCheckChange,
}: OutputValidatorWidgetProps) {
  const effectiveModuleId = moduleId || ctx.moduleId || "default";
  const isL2 = effectiveModuleId === "context-engineering-projekt";
  const worldLabel = isL2 ? "Kernbank 2026" : "Tierwelt";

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
  const [loadedFileName, setLoadedFileName] = useState<string | null>(
    () => initialDraft?.loadedFileName ?? null
  );
  const [humanChecks, setHumanChecks] = useState<{ sendReady: boolean; secondOpinion: boolean }>(
    () => initialDraft?.humanChecks ?? { sendReady: false, secondOpinion: false }
  );
  const [demoBlockedWarning, setDemoBlockedWarning] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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
    const fakeSample = getValidatorSample(goalId, "fake-subtle", mergedCtx).trim();
    return trimmed === passSample || trimmed === failSample || trimmed === fakeSample;
  }

  function runCheck(
    textToCheck = input,
    explicitDemo = false,
    explicitSampleText?: string,
    nextFileName: string | null = loadedFileName
  ) {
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
      loadedFileName: nextFileName,
      humanChecks,
    });
    onValidated({ ...res, isDemo: matchesDemo });
  }

  async function handleLocalFile(file: File | null | undefined) {
    if (!file) return;
    setFileError(null);
    if (file.size > MAX_LOCAL_FILE_BYTES) {
      setFileError(
        `Die Datei „${file.name}“ ist größer als 256 KB. Bitte lade eine kompakte Text- oder Markdown-Datei.`
      );
      return;
    }
    try {
      const content = await file.text();
      setInput(content);
      setLoadedFileName(file.name);
      setDemoBlockedWarning(false);
      runCheck(content, false, undefined, file.name);
    } catch {
      setFileError(`Die Datei „${file.name}“ konnte nicht lokal gelesen werden.`);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) void handleLocalFile(file);
  }

  function toggleHumanCheck(key: "sendReady" | "secondOpinion") {
    const next = { ...humanChecks, [key]: !humanChecks[key] };
    setHumanChecks(next);
    persistDraft({
      input,
      result,
      isDemoResult,
      lastDemoSample,
      loadedFileName,
      humanChecks: next,
    });
    onHumanCheckChange?.(next);
  }

  const contradictionFindings = result
    ? result.checks.filter((c) => !c.passed && /widerspruch/i.test(c.detail))
    : [];
  const failedChecks = result ? result.checks.filter((c) => !c.passed) : [];
  const bundledFixPrompt =
    failedChecks.length > 0
      ? [
          "Überarbeite meinen letzten Entwurf und behebe exakt diese offenen Punkte:",
          ...failedChecks.map((c, idx) => `${idx + 1}. ${c.label}: ${c.fixPrompt || c.detail}`),
          "",
          "Gib die vollständige korrigierte Fassung aus, ohne neue Fakten zu erfinden.",
          "",
          "--- HIER DEINEN ENTWURF EINFÜGEN ---",
          input.trim() ? input.trim() : "[Füge hier deine bisherige KI-Antwort ein]",
        ].join("\n")
      : "";

  const humanCheckCount = Number(humanChecks.sendReady) + Number(humanChecks.secondOpinion);

  return (
    <section
      data-testid="output-validator"
      className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>3-Schritt-Qualitäts-Check (100 % lokal im Browser)</span>
            <GlossaryTip id="definition-of-done" label="Was wird geprüft?" />
          </div>
          <h3 className="font-display text-lg font-bold text-foreground">
            Prüfe dein KI-Ergebnis für: {goalTitle}
          </h3>
          <p className="text-xs text-muted-foreground">
            Prüft 100 % lokal im Browser (0 API-Aufrufe, 0 Upload) echte Dateinamen aus{" "}
            <strong className="text-foreground">{worldLabel}</strong>, <code>[Nicht in Quelle]</code>
            , Zahlen-/Negations-Widersprüche und Format — ersetzt aber kein menschliches
            4-Augen-Urteil.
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
              Ergebnis-Check bereits früher bestanden
            </span>
          )}
        </div>
      </div>

      {/* Open 1-2-3 Doing Strip */}
      <ol className="grid gap-1.5 rounded-xl border bg-muted/25 p-2.5 text-[11px] text-muted-foreground sm:grid-cols-3">
        <li>
          <strong className="font-mono text-brand-ink">1.</strong> KI-Antwort einfügen oder lokale
          Datei (<code>.md</code>/<code>.txt</code>) laden bzw. reinziehen.
        </li>
        <li>
          <strong className="font-mono text-brand-ink">2.</strong> Auf{" "}
          <strong className="text-foreground">„Ergebnis prüfen“</strong> klicken (oder erst mit{" "}
          <strong className="text-foreground">Fake-Antwort</strong> testen).
        </li>
        <li>
          <strong className="font-mono text-brand-ink">3.</strong> Bei Rot/Gelb den{" "}
          <strong className="text-foreground">Nachbesserungs-Prompt</strong> kopieren + kurzen
          Mensch-Check machen.
        </li>
      </ol>

      {/* Declarative WebMCP Form + Drag & Drop */}
      <form
        toolname="workshop_validate_output"
        tooldescription="Prüft eine KI-Antwort deterministisch auf echte Quellen-Zitate, ehrliches [Nicht in Quelle] und Widersprüche zur Wissensbasis."
        onSubmit={(e) => {
          e.preventDefault();
          runCheck(input, false);
        }}
        className="space-y-3"
      >
        <div
          onDragOver={(e) => {
          e.preventDefault();
          if (!isDragging) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative rounded-xl transition-colors ${
          isDragging ? "ring-2 ring-brand-lime bg-secondary/30" : ""
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.txt,.html,.htm,.json"
          data-testid="validator-file-input"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleLocalFile(file);
            e.target.value = "";
          }}
        />
        {loadedFileName && (
          <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-brand-lime/45 bg-secondary/35 px-3 py-1.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <FileText className="h-3.5 w-3.5 text-brand-ink" />
              <span>Lokal geladen:</span>
              <code className="font-mono text-[11px] text-brand-ink">{loadedFileName}</code>
            </span>
            <button
              type="button"
              aria-label="Dateiname-Hinweis entfernen"
              onClick={() => setLoadedFileName(null)}
              className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        <Textarea
          name="outputText"
          toolparamdescription="Vollständiger Antwort-Entwurf der KI zum Qualitäts-Check"
          value={input}
          onChange={(e) => {
            const val = e.target.value;
            setInput(val);
            setDemoBlockedWarning(false);
            setFileError(null);
            persistDraft({
              input: val,
              result,
              isDemoResult,
              lastDemoSample,
              loadedFileName,
              humanChecks,
            });
          }}
          rows={6}
          placeholder="Füge hier deine KI-Antwort ein — oder ziehe eine lokale .md / .txt / .html Datei direkt in dieses Feld (100 % lokal im Browser)…"
          aria-label="KI-Ergebnis zum Prüfen einfügen"
          data-testid="validator-textarea"
          className="font-mono text-xs"
        />
        {fileError && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300">
            {fileError}
          </p>
        )}
      </div>

      {/* Primary Action + Local File Upload + Fake-File Live Test */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="submit"
            size="sm"
            data-testid="validator-run-btn"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Ergebnis prüfen</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="validator-upload-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Datei laden (.md / .txt)</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="validator-sample-fake"
            onClick={() => {
              const sample = getValidatorSample(goalId, "fake-subtle", mergedCtx);
              setInput(sample);
              setLoadedFileName(null);
              setLastDemoSample(sample.trim());
              runCheck(sample, true, sample, null);
            }}
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            <span>Fake-Antwort testen (2 versteckte Fehler)</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            data-testid="validator-sample-fail"
            onClick={() => {
              const sample = getValidatorSample(goalId, "fail", mergedCtx);
              setInput(sample);
              setLoadedFileName(null);
              setLastDemoSample(sample.trim());
              runCheck(sample, true, sample, null);
            }}
          >
            Schwaches Beispiel
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            data-testid="validator-sample-pass"
            onClick={() => {
              const sample = getValidatorSample(goalId, "pass", mergedCtx);
              setInput(sample);
              setLoadedFileName(null);
              setLastDemoSample(sample.trim());
              runCheck(sample, true, sample, null);
            }}
          >
            Starkes Beispiel
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          <button
            type="button"
            data-testid="validator-download-fake-md"
            onClick={() => {
              const sample = getValidatorSample(goalId, "fake-subtle", mergedCtx);
              downloadMarkdownFile(
                `fake-antwort-test-${goalId}.md`,
                sample,
                "Fake-Testdatei (.md) heruntergeladen — ziehe sie jetzt oben ins Prüffeld!"
              );
            }}
            className="inline-flex items-center gap-1 font-medium text-brand-ink underline-offset-2 hover:underline"
          >
            <Download className="h-3 w-3" />
            <span>oder als Fake-Datei (.md) laden &amp; reinziehen</span>
          </button>
          <span aria-hidden="true">·</span>
          <span>Dateien bleiben zu 100 % auf deinem Gerät (kein Server-Upload).</span>
        </div>
      </div>
      </form>

      {/* Automated Traffic-Light Scorecard */}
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
                Demo-Vorschau (zählt noch nicht als eigenes Ergebnis)
              </Badge>
            )}
          </div>
          {demoBlockedWarning && (
            <div className="rounded-lg border border-amber-500/45 bg-amber-500/15 px-3 py-2 text-[11px] font-medium text-amber-900 dark:text-amber-200">
              Unverändertes Demo-Beispiel erkannt — füge bitte dein eigenes KI-Ergebnis ein (oder
              passe den Text sichtbar an), damit der Ergebnis-Check zählt.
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
                  className={`space-y-1 rounded-lg border bg-card p-3 ${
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
                </div>
              );
            })}
          </div>

          {/* Closed feedback loop: 1 prominent bundled fix prompt when any check fails */}
          {failedChecks.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/45 bg-card p-3">
              <div className="min-w-0 space-y-0.5">
                <div className="font-semibold text-foreground">
                  Direkt im KI-Chat nachbessern ({failedChecks.length} offene Punkte gebündelt)
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Kopiere den fertigen Korrektur-Auftrag in deinen Chat und prüfe die verbesserte
                  Antwort erneut.
                </p>
              </div>
              <CopyButton
                text={bundledFixPrompt}
                label="Nachbesserungs-Prompt kopieren"
                variant="default"
                data-testid="validator-copy-fix-prompt"
              />
            </div>
          )}

          {result.nextStepTip && failedChecks.length === 0 && (
            <div className="rounded-lg border bg-card/85 px-3 py-2 text-[11px] text-foreground">
              <span className="font-semibold text-brand-ink">Nächster Schritt: </span>
              <span>{result.nextStepTip}</span>
            </div>
          )}
        </div>
      )}

      {/* Optional 30-Sec Human Check (2 real judgment questions — replaces redundant manual checklists) */}
      <div
        data-testid="human-check-card"
        className="space-y-3 rounded-xl border bg-muted/25 p-4 text-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 font-semibold text-foreground">
            <UserCheck className="h-4 w-4 text-brand-ink" />
            <span>Optionaler 30-Sek.-Mensch-Check (2 echte Urteilsfragen)</span>
            <GlossaryTip id="sycophancy" label="Warum zweiter Chat?" />
          </div>
          <Badge variant={humanCheckCount === 2 ? "success" : "outline"} className="text-[10px]">
            {humanCheckCount}/2 geprüft
          </Badge>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <label
            className={`flex cursor-pointer items-start gap-2.5 rounded-lg border bg-card p-3 transition-colors ${
              humanChecks.sendReady ? "border-emerald-500/45 bg-emerald-500/5" : "hover:bg-muted/40"
            }`}
          >
            <input
              type="checkbox"
              checked={humanChecks.sendReady}
              onChange={() => toggleHumanCheck("sendReady")}
              className="mt-0.5 h-4 w-4 accent-[#A9C23F]"
            />
            <span className="space-y-0.5">
              <span className="block font-semibold text-foreground">
                1. Würdest du das so an Kollegen oder Kunden schicken?
              </span>
              <span className="block text-[11px] text-muted-foreground">
                Ton, Verständlichkeit und fachliche Vollständigkeit mit eigenen Augen geprüft.
              </span>
            </span>
          </label>

          <label
            className={`flex cursor-pointer items-start gap-2.5 rounded-lg border bg-card p-3 transition-colors ${
              humanChecks.secondOpinion
                ? "border-emerald-500/45 bg-emerald-500/5"
                : "hover:bg-muted/40"
            }`}
          >
            <input
              type="checkbox"
              checked={humanChecks.secondOpinion}
              onChange={() => toggleHumanCheck("secondOpinion")}
              className="mt-0.5 h-4 w-4 accent-[#A9C23F]"
            />
            <span className="space-y-0.5">
              <span className="block font-semibold text-foreground">
                2. Zweite Meinung im frischen Chat geholt?
              </span>
              <span className="block text-[11px] text-muted-foreground">
                Im neuen Chat als skeptischer Prüfer gegen den Ja-Sager-Effekt getestet.
              </span>
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
          <span className="text-[11px] text-muted-foreground">
            Tipp: Öffne einen <strong>frischen Chat</strong> und nutze diesen Gegenprüfer-Prompt:
          </span>
          <CopyButton
            text={CLEAN_SKEPTICAL_CFO_PROMPT}
            label="Skeptischen Prüfer-Prompt kopieren"
            variant="outline"
            data-testid="copy-skeptical-cfo-prompt"
          />
        </div>
      </div>
    </section>
  );
}
