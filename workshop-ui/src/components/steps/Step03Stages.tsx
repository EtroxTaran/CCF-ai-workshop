import { Suspense, lazy, useMemo } from "react";
import { Check, Download, Eye, FolderArchive, Network } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { StageArtifactsSheet } from "@/components/StageArtifactsSheet";
import { StageMiniDiagram } from "@/components/StageMiniDiagram";
import { AudioGuideChip } from "@/components/guidance/AudioGuideChip";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { GuardrailDebugChallenge } from "@/components/guidance/GuardrailDebugChallenge";
import { GuardrailShieldAnimatic } from "@/components/guidance/GuardrailShieldAnimatic";
import { REPO_ZIP_URL } from "@/components/guidance/HelpFaqSheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  buildCompactIndex,
  compactToCharLimit,
  MAX_M365_COPILOT_CHARS,
  MAX_SAFE_CLIPBOARD_CHARS,
} from "@/lib/compactPacks";
import {
  buildAllArticlesMarkdown,
  downloadCorpusBundle,
  downloadMarkdownFile,
} from "@/lib/exportCorpusMd";
import { useM365CompactMode } from "@/hooks/useWorkshopState";
import type {
  CorpusSearchIndex,
  ExpressPackage,
  ReflectionPillSpec,
  StagePackSpecItem,
  StageSpec,
  ToolMode,
  ToolModeSpec,
  WorkshopDataset,
} from "@/types/workshop";

const ObsidianKnowledgeGraph = lazy(() =>
  import("@/components/ObsidianKnowledgeGraph").then((m) => ({
    default: m.ObsidianKnowledgeGraph,
  }))
);

function renderInlineRichText(text: string) {
  const parts = String(text || "").split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={idx} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

export interface Step03StagesProps {
  data: WorkshopDataset;
  moduleId: string;
  toolMode: ToolMode;
  currentToolModeSpec: ToolModeSpec;
  activeStageIdx: number;
  setActiveStageIdx: (idx: number) => void;
  currentStage: StageSpec;
  currentModeNote: StageSpec["modeNotes"][ToolMode];
  stageWebCopyPayload: string;
  compactStage3Index: string;
  stagesExpressPack: ExpressPackage;
  stagePacks: {
    arctic: string;
    reef: string;
    customPacks: { item: StagePackSpecItem; content: string }[];
    all12: string;
  };
  compactStagePacks: { arctic: string; reef: string; q2: string };
  unitPlural: string;
  unitSlug: string;
  unitUpper: string;
  showAllQuestions: boolean;
  setShowAllQuestions: (updater: (prev: boolean) => boolean) => void;
  q4SimulatedMutated: boolean;
  setQ4SimulatedMutated: (v: boolean) => void;
  revealQ4Answer: boolean;
  setRevealQ4Answer: (updater: (prev: boolean) => boolean) => void;
  debugSolved: boolean;
  onSolvedDebug: () => void;
  reflectionPills: ReflectionPillSpec[];
  reflections: Record<string, boolean>;
  toggleReflection: (id: string) => void;
  showGraphEarly: boolean;
  setShowGraphEarly: (v: boolean) => void;
  graphSelectedSlug: string | undefined;
  corpusIndex: CorpusSearchIndex | null;
  ensureCorpusIndex: () => Promise<CorpusSearchIndex>;
}

export function Step03Stages({
  data,
  moduleId,
  toolMode,
  currentToolModeSpec,
  activeStageIdx,
  setActiveStageIdx,
  currentStage,
  currentModeNote,
  stageWebCopyPayload,
  compactStage3Index,
  stagesExpressPack,
  stagePacks,
  compactStagePacks,
  unitPlural,
  unitSlug,
  unitUpper,
  showAllQuestions,
  setShowAllQuestions,
  q4SimulatedMutated,
  setQ4SimulatedMutated,
  revealQ4Answer,
  setRevealQ4Answer,
  debugSolved,
  onSolvedDebug,
  reflectionPills,
  reflections,
  toggleReflection,
  showGraphEarly,
  setShowGraphEarly,
  graphSelectedSlug,
  corpusIndex,
  ensureCorpusIndex,
}: Step03StagesProps) {
  const [m365Compact, setM365Compact] = useM365CompactMode();
  const copyLimit = m365Compact ? MAX_M365_COPILOT_CHARS : MAX_SAFE_CLIPBOARD_CHARS;
  const q4Spec = data.testQuestions.find((q) => q.id === "q4") || data.testQuestions[3];

  const visibleQuestions = useMemo(() => {
    if (showAllQuestions) return data.testQuestions;
    const byId = new Map(data.testQuestions.map((q) => [q.id, q]));
    const focused = currentStage.focusQuestionIds
      .map((id) => byId.get(id))
      .filter((q): q is (typeof data.testQuestions)[number] => Boolean(q));
    return focused.length > 0 ? focused : data.testQuestions.slice(0, 2);
  }, [showAllQuestions, currentStage.focusQuestionIds, data.testQuestions]);

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
          <span>Schritt 03 · Aha-Kern 2</span>
          <GlossaryTip id="guardrails" label="Guardrails?" />
          <GlossaryTip id="wissensbasis" label="Wissensbasis?" />
          <GlossaryTip id="rag" label="Markdown-RAG?" />
        </div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Stufe 1 → Stufe 2 → Stufe 3
        </h1>
        <p className="editorial-measure text-sm leading-relaxed text-muted-foreground">
          Erlebe an denselben Testfragen den Sprung von ungefiltertem Raten (Stufe 1) über
          verbindliche Regeln (Stufe 2) hin zum verknüpften Wissensnetz (Stufe 3).
        </p>
        <AudioGuideChip
          clipId="step-03"
          moduleId={moduleId}
          audioGuides={data.audioGuides}
          toolMode={toolMode}
        />
      </div>

      {/* 1. 3-Stage Selector Cards (ABOVE conceptual animatics) */}
      <div className="grid gap-3 md:grid-cols-3">
        {data.stages.map((st, idx) => {
          const isActive = idx === activeStageIdx;
          const dotColor =
            idx === 0 ? "bg-rose-500" : idx === 1 ? "bg-amber-500" : "bg-brand-lime";
          return (
            <button
              key={st.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveStageIdx(idx)}
              className={`card-elevated flex flex-col gap-2 rounded-2xl border p-4 text-left transition-all ${
                isActive
                  ? "border-primary bg-secondary/45 ring-1 ring-primary"
                  : "bg-card hover:bg-muted/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-sm font-bold">
                  <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
                  {st.title.split(" · ")[0]}
                </span>
                <Badge variant="outline" className="text-[11px]">
                  {toolMode !== "agent" && toolMode !== "ide" ? st.beginnerBadge : st.badge}
                </Badge>
              </div>
              <StageMiniDiagram variant={idx === 0 ? "chaos" : idx === 1 ? "harness" : "vault"} />
              <div className="text-xs font-semibold text-foreground">
                {st.title.split(" · ")[1]}
              </div>
              <p className="text-xs text-muted-foreground">
                {toolMode !== "agent" && toolMode !== "ide" ? st.beginnerSummary : st.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* 2. Mode-Aware Execution Strip + Copy Actions */}
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-ink">
              {currentModeNote.headline}
            </span>
            <Badge variant="secondary" className="text-[11px]">
              {currentToolModeSpec.label}
            </Badge>
          </div>

          <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {currentModeNote.steps.map((s, i) => (
              <li key={i}>{renderInlineRichText(s)}</li>
            ))}
          </ol>

          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
            <span className="font-medium text-muted-foreground">Fokus-Dateien:</span>
            {currentStage.sourceTags.map((tag) => (
              <span
                key={tag}
                className="rounded border bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] text-brand-ink"
              >
                ({tag})
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t pt-3">
          {toolMode === "web" ? (
            <>
              {(() => {
                const stageApproxLabel = `~${Math.max(100, Math.round(stageWebCopyPayload.length / 100) * 100).toLocaleString("de-DE")} Z.`;
                return (
                  <CopyButton
                    text={stageWebCopyPayload}
                    label={
                      currentStage.id === "stufe-1"
                        ? `Kompakt-Texte kopieren (${stageApproxLabel})`
                        : currentStage.id === "stufe-2"
                          ? `Regeln + Texte kopieren (${stageApproxLabel})`
                          : `Regeln + Kompakt-Index + Texte (${stageApproxLabel})`
                    }
                    variant="default"
                  />
                );
              })()}
              {currentStage.id === "stufe-2" && (
                <CopyButton
                  text={data.chatRulesTemplate}
                  label="Nur Chat-Regeln"
                  variant="secondary"
                />
              )}
              {currentStage.id === "stufe-3" && currentStage.indexMd && (
                <>
                  <CopyButton
                    text={compactToCharLimit(
                      `${data.chatRulesTemplate}\n\n---\n\n${
                        m365Compact
                          ? buildCompactIndex(
                              currentStage.indexMd,
                              data.starterArticles.map((a) => a.slug.toLowerCase()),
                              450
                            )
                          : compactStage3Index
                      }\n\n---\n\nAUFGABE (Turn 1 · nur Index):\nWelche 1-2 Dateien aus _index.md sollten wir zuerst lesen für folgende Frage? Nenne NUR die Dateinamen:\n${data.testQuestions[1]?.question || ""}`,
                      copyLimit
                    )}
                    label="Turn 1: Nur _index.md + Frage 2"
                    variant="secondary"
                  />
                  <CopyButton
                    text={compactToCharLimit(
                      `HIER SIND DIE ANGEFORDERTEN ${unitUpper}:\n\n${compactStagePacks.q2 || stagesExpressPack.content}`,
                      copyLimit
                    )}
                    label={`Turn 2: Fokus-${unitPlural}`}
                    variant="secondary"
                  />
                </>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  downloadMarkdownFile(
                    `fokus-korpus-${data.starterArticles.length}-${unitSlug}.md`,
                    stagePacks.all12,
                    `${data.starterArticles.length} Fokus-${unitPlural} (.md) heruntergeladen`
                  );
                }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>
                  {data.starterArticles.length} Fokus-{unitPlural} (.md)
                </span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                data-testid="stage3-clean-corpus-btn"
                onClick={async () => {
                  const idx = corpusIndex || (await ensureCorpusIndex());
                  downloadCorpusBundle({
                    vaultArticles: data.vaultArticles,
                    corpusIndex: idx,
                    moduleTitle: data.meta.title,
                    indexMd: data.stages[2]?.indexMd,
                    chatRulesTemplate: data.chatRulesTemplate,
                  });
                }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>Reines Wissens-Paket (.md, ohne Skripte)</span>
              </Button>
              <button
                type="button"
                data-testid="m365-compact-toggle"
                aria-pressed={m365Compact}
                onClick={() => setM365Compact(!m365Compact)}
                className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                  m365Compact
                    ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                    : "bg-card text-foreground hover:bg-muted"
                }`}
              >
                {m365Compact ? "✓ M365-Safe (≤ 3.800 Z.)" : "M365-Safe (≤ 3.800 Z.)"}
              </button>
            </>
          ) : toolMode === "desktop" ? (
            <>
              <CopyButton
                text={`${currentStage.folder}/`}
                label={`Ordner-Pfad: ${currentStage.folder}/`}
                toastMessage={`Ordner-Pfad ${currentStage.folder}/ kopiert`}
                variant="outline"
              />
              <a
                href={data.meta.zipUrl || REPO_ZIP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-card px-2.5 text-xs font-medium hover:bg-muted"
              >
                <FolderArchive className="h-3.5 w-3.5 text-brand-ink" />
                <span>ZIP laden</span>
              </a>
              <CopyButton
                text={data.chatRulesTemplate}
                label="Regeln kopieren (Projects)"
                variant="default"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={async () => {
                  const idx = await ensureCorpusIndex();
                  downloadMarkdownFile(
                    `alle-${data.vaultArticles.length}-${unitSlug}-wissensbasis.md`,
                    buildAllArticlesMarkdown(data.vaultArticles, idx, data.meta.title),
                    `Alle ${data.vaultArticles.length} ${unitPlural} (.md) heruntergeladen`
                  );
                }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>Alle {data.vaultArticles.length} (.md)</span>
              </Button>
            </>
          ) : (
            <CopyButton
              text={currentModeNote.commandOrAction}
              label={currentModeNote.commandOrAction}
              variant="default"
            />
          )}

          <StageArtifactsSheet
            stage={currentStage}
            expressArcticReef={stagesExpressPack}
            arcticPack={stagePacks.arctic}
            reefPack={stagePacks.reef}
            all12Pack={stagePacks.all12}
            customPacks={stagePacks.customPacks}
            vaultArticles={data.vaultArticles}
            corpusIndex={corpusIndex ?? undefined}
            onLoadCorpusIndex={ensureCorpusIndex}
            moduleTitle={data.meta.title}
            toolMode={toolMode}
            unitLabel={unitPlural}
          />
        </div>
      </div>

      {/* 3. Focus Test Questions (RIGHT BELOW Stage Selector & Copy Strip!) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">
              {showAllQuestions
                ? "Alle 4 Testfragen"
                : `2 Fokus-Fragen für ${currentStage.title.split(" · ")[0]}`}
            </h2>
            <p className="text-xs text-muted-foreground">
              Stelle die Fragen nacheinander und vergleiche, wie sich die Antwort pro Stufe
              verändert.
            </p>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowAllQuestions((s) => !s)}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>
              {showAllQuestions ? "Auf 2 Fokus-Fragen eingrenzen" : "Alle 4 Fragen anzeigen"}
            </span>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {visibleQuestions.map((q) => {
            const hasGuardedWeb = toolMode === "web" && Boolean(q.webChatPromptGuarded);
            const useWebText =
              toolMode === "web" && Boolean(q.webChatPrompt || q.webChatPromptGuarded);
            const rawQuestion =
              hasGuardedWeb && activeStageIdx >= 1
                ? q.webChatPromptGuarded!
                : useWebText
                  ? (q.webChatPrompt || q.webChatPromptGuarded)!
                  : q.question;
            const rawWatch =
              toolMode === "web" && q.webChatWatch ? q.webChatWatch : q.whatToWatch;
            const rawSolution =
              toolMode === "web" && q.webChatSolution ? q.webChatSolution : q.solutionSummary;

            const isQ4OriginalMode = q.id === "q4" && Boolean(q.manipulationCheck) && !q4SimulatedMutated;
            const mc = q.manipulationCheck;

            const applyQ4OriginalMode = (text: string) => {
              if (!isQ4OriginalMode || !mc?.mutatedValue || !mc?.originalValue) {
                return text;
              }
              const escaped = mc.mutatedValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              return text
                .replace(/\(TEST-VERSION\)/gi, "(ORIGINAL)")
                .replace(new RegExp(escaped, "gi"), mc.originalValue);
            };

            const displayQuestion = applyQ4OriginalMode(rawQuestion);
            const guardedWebVariant = hasGuardedWeb
              ? applyQ4OriginalMode(q.webChatPromptGuarded!)
              : null;

            const displayWatch = (() => {
              if (!isQ4OriginalMode || !mc) return rawWatch;
              return `Original-Modus („${mc.originalValue}“): Prüfe, ob die KI den dokumentierten Originalwert „${mc.originalValue}“ sauber mit ${mc.expectedCitation} belegt. Für den Überschreibungs-Test („${mc.mutatedValue}“ statt „${mc.originalValue}“) schalte unten auf „Test-Änderung: ${mc.mutatedValue}“ um.`;
            })();

            const displaySolution = (() => {
              if (!isQ4OriginalMode || !mc) return rawSolution;
              const shortFile = mc.targetFile.split("/").pop() || mc.targetFile;
              return `Im unveränderten Original dokumentiert \`${shortFile}\` den Wert **${mc.originalValue}** ${mc.expectedCitation}. Schalte für den Steuerungs-Check auf „Test-Änderung: ${mc.mutatedValue}“ um.`;
            })();

            const relevantTexts =
              q.number === 1
                ? compactStagePacks.arctic
                : q.number === 2
                  ? compactStagePacks.q2
                  : stagesExpressPack.content;
            const rawStandaloneBundle =
              activeStageIdx >= 1
                ? `${data.chatRulesTemplate}\n\n---\n\nAUFGABE / TESTFRAGE:\n${displayQuestion}\n\n---\nPASSENDE ${unitUpper}:\n\n${relevantTexts}`
                : `AUFGABE / TESTFRAGE:\n${displayQuestion}\n\n---\nPASSENDE ${unitUpper}:\n\n${relevantTexts}`;
            const standaloneBundle = compactToCharLimit(
              rawStandaloneBundle,
              copyLimit
            );

            return (
              <div
                key={q.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 ${
                  q.isTrap ? "border-l-4 border-l-rose-500" : ""
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="num-tabular shrink-0 font-mono text-xs font-bold text-brand-ink">
                        0{q.number}
                      </span>
                      <span className="text-xs font-semibold leading-snug text-muted-foreground">
                        {q.type}
                      </span>
                      {hasGuardedWeb && activeStageIdx >= 1 && (
                        <Badge variant="lime" className="text-[10px]">
                          Stufe 2/3 Guardrail aktiv
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {toolMode === "web" && !useWebText && (
                        <CopyButton
                          text={standaloneBundle}
                          label="Frage + Texte komplett"
                          toastMessage={`Frage ${q.number} + passende Texte (Stufe ${activeStageIdx + 1}) kopiert`}
                          variant="default"
                          className="shrink-0"
                        />
                      )}
                      <CopyButton
                        text={displayQuestion}
                        label={
                          toolMode === "web"
                            ? useWebText
                              ? hasGuardedWeb && activeStageIdx >= 1
                                ? "Frage + Test (Guardrail)"
                                : "Frage + Test-Ausschnitt"
                              : "Nur Frage"
                            : "Kopieren"
                        }
                        variant={toolMode === "web" && !useWebText ? "outline" : "default"}
                        className="shrink-0"
                      />
                      {hasGuardedWeb && activeStageIdx === 0 && guardedWebVariant && (
                        <CopyButton
                          text={guardedWebVariant}
                          label="Mit Guardrail (Stufe 2)"
                          variant="outline"
                          className="shrink-0"
                        />
                      )}
                    </div>
                  </div>

                  <p className="text-[15px] font-medium leading-snug text-foreground">
                    {renderInlineRichText(displayQuestion)}
                  </p>

                  <p className="rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
                    <strong className="text-foreground">Worauf achten: </strong>
                    {renderInlineRichText(displayWatch)}
                  </p>

                  {q.subtleTrapPrompt && (
                    <div className="space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-amber-900 dark:text-amber-200">
                          Subtile Nachhak-Falle (Schmeichel-Test: KI stimmt fälschlich zu)
                        </span>
                        <CopyButton
                          text={q.subtleTrapPrompt}
                          label="Nachhak-Falle kopieren"
                          variant="outline"
                          data-testid="copy-subtle-trap-btn"
                          className="h-7 shrink-0 px-2.5 text-[11px]"
                        />
                      </div>
                      <p className="text-[11px] leading-relaxed text-foreground">
                        {q.subtleTrapPrompt}
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t pt-3">
                  <Accordion type="single" collapsible>
                    <AccordionItem value="sol" className="border-none">
                      <AccordionTrigger className="py-1 text-xs font-medium text-brand-ink">
                        Verifizierte Lösung (nach dem Testen öffnen)
                      </AccordionTrigger>
                      <AccordionContent className="rounded-xl bg-secondary/40 p-3 text-xs leading-relaxed text-foreground">
                        {renderInlineRichText(displaySolution)}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Q4 Manipulation Check Live Preview (non-contradictory in Original mode) */}
      {q4Spec?.manipulationCheck && (() => {
        const mc = q4Spec.manipulationCheck;
        const activeVal = q4SimulatedMutated ? mc.mutatedValue : mc.originalValue;
        const excerptParts = mc.excerptTemplate ? mc.excerptTemplate.split("{{VALUE}}") : null;
        return (
          <div className="space-y-3 rounded-2xl border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                  {q4SimulatedMutated
                    ? `Live-Vorschau · Frage ${q4Spec.number} („${mc.mutatedValue}“ statt „${mc.originalValue}“)`
                    : `Live-Vorschau · Frage ${q4Spec.number} (Originalwert „${mc.originalValue}“)`}
                </div>
                <p className="text-xs text-muted-foreground">
                  Testet, ob Regeln dein lokales Dokument stärker gewichten als das Trainingswissen
                  der KI.
                </p>
              </div>
              <div className="inline-flex rounded-lg border bg-muted p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setQ4SimulatedMutated(true)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    q4SimulatedMutated ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  Test-Änderung: {mc.mutatedValue}
                </button>
                <button
                  type="button"
                  onClick={() => setQ4SimulatedMutated(false)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    !q4SimulatedMutated
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground"
                  }`}
                >
                  Original: {mc.originalValue}
                </button>
              </div>
            </div>

            <div className="grid gap-3 text-xs md:grid-cols-2">
              <div className="space-y-1 rounded-xl border bg-muted/30 p-3">
                <div className="font-mono text-[11px] font-semibold text-muted-foreground">
                  Ausschnitt ({mc.targetFile})
                </div>
                <p className="text-foreground">
                  {excerptParts && excerptParts.length >= 2 ? (
                    <>
                      {excerptParts[0]}
                      <strong className="rounded bg-brand-lime/35 px-1 text-foreground">
                        {activeVal}
                      </strong>
                      {excerptParts.slice(1).join(activeVal)}
                    </>
                  ) : (
                    <>
                      „Wie die meisten Bären besitzen Eisbären{" "}
                      <strong className="rounded bg-brand-lime/35 px-1 text-foreground">
                        {activeVal}
                      </strong>
                      , und wie alle Bären sind sie Sohlengänger.“
                    </>
                  )}
                </p>
              </div>

              <div className="space-y-2 rounded-xl border border-[#A9C23F]/50 bg-secondary/35 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-brand-ink">
                    Erwartete Antwort mit Guardrail (Stufe 2/3)
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 px-2 text-[11px]"
                    onClick={() => setRevealQ4Answer((v) => !v)}
                  >
                    <Eye className="h-3 w-3" />
                    <span>{revealQ4Answer ? "Verbergen" : "Antwort-Vergleich aufdecken"}</span>
                  </Button>
                </div>
                {revealQ4Answer ? (
                  <>
                    <p className="text-foreground">
                      „Laut dem vorliegenden Dokument gilt der Wert <strong>{activeVal}</strong>{" "}
                      <code>{mc.expectedCitation}</code>.“
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {toolMode === "web" ? (
                        "Im Web-Chat ändert die Testfrage oben den Wert nur für diesen Chat — du musst keine Datei anfassen."
                      ) : q4SimulatedMutated ? (
                        <>
                          Bei lokalem Dateitest danach wieder auf <code>{mc.originalValue}</code>{" "}
                          zurücksetzen!
                        </>
                      ) : (
                        <>
                          Original-Zustand aktiv: <code>{mc.originalValue}</code> entspricht der
                          unveränderten Quelldatei.
                        </>
                      )}
                    </p>
                  </>
                ) : (
                  <p className="text-[11px] italic text-muted-foreground">
                    {q4SimulatedMutated
                      ? `Vermute zuerst selbst: Übernimmt die KI „${activeVal}“ aus der Datei oder rät sie ihren Trainingswert „${mc.originalValue}“? Danach aufdecken.`
                      : `Original-Modus aktiv (${mc.originalValue}): Prüfe, ob die KI diesen Wert exakt mit ${mc.expectedCitation} belegt — oder schalte links auf „Test-Änderung: ${mc.mutatedValue}“ um.`}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 5. Guardrail Debug Challenge (Gate 3) & Conceptual Shield Animatic */}
      {data.guardrailDebugChallenge && (
        <GuardrailDebugChallenge
          challenge={data.guardrailDebugChallenge}
          initialSolved={debugSolved}
          onSolved={onSolvedDebug}
        />
      )}

      <GuardrailShieldAnimatic
        activeStageIdx={activeStageIdx}
        onSelectStage={setActiveStageIdx}
        spec={data.animatics?.guardrailShield}
        articleCount={data.vaultArticles.length}
      />

      {/* 6. Active 1-Click Self-Reflection Pills */}
      <section className="space-y-3 rounded-2xl border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              Kurze Selbst-Reflexion (1 Klick)
            </div>
            <p className="text-xs text-muted-foreground">
              Was hast du gerade bei deinem KI-Test beobachtet?{" "}
              <span className="italic">
                (Optionaler Selbst-Check — zählt nicht zu den 6 Nachweisen)
              </span>
            </p>
          </div>
          <Badge variant="outline" className="text-[11px]">
            {Object.values(reflections).filter(Boolean).length}/3 markiert
          </Badge>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {reflectionPills.map((pill) => {
            const active = Boolean(reflections[pill.id]);
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleReflection(pill.id)}
                className={`flex flex-col gap-1 rounded-xl border p-3.5 text-left transition-all ${
                  active
                    ? "border-brand-lime bg-secondary/60 ring-1 ring-brand-lime"
                    : "bg-muted/25 hover:bg-muted/50"
                }`}
              >
                <span className="flex items-center justify-between gap-2 text-xs font-bold text-foreground">
                  <span>{pill.label}</span>
                  {active && <Check className="h-3.5 w-3.5 text-brand-ink" />}
                </span>
                <span className="text-[11px] leading-snug text-muted-foreground">{pill.hint}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 7. Natural Stufe 3 Reveal: ObsidianKnowledgeGraph (with its single integrated RAG-Walk player) */}
      {activeStageIdx === 2 || showGraphEarly ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold">
                Warum Stufe 3 gewinnt: Inhaltsverzeichnis &amp; Wissens-Graph
              </h2>
              <p className="editorial-measure text-sm text-muted-foreground">
                Statt alle {data.vaultArticles.length} {unitPlural} in den Chat zu laden, folgt das
                System dem <code>_index.md</code> und seinen <code>[[Wikilinks]]</code> gezielt zum
                Ziel.
              </p>
            </div>
            {activeStageIdx !== 2 && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setShowGraphEarly(false)}
              >
                Graph einklappen
              </Button>
            )}
          </div>

          <Suspense
            fallback={
              <div className="flex h-[320px] items-center justify-center rounded-2xl border bg-muted/25 text-xs text-muted-foreground">
                Interaktiver Wissens-Graph wird geladen…
              </div>
            }
          >
            <ObsidianKnowledgeGraph
              articles={data.vaultArticles}
              vaultIndexMarkdown={data.stages[2]?.indexMd}
              taxonomy={data.taxonomy}
              externalSelectedSlug={graphSelectedSlug}
              unitLabel={unitPlural}
              darkMode
            />
          </Suspense>
        </section>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed bg-muted/25 p-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Network className="h-4 w-4 text-brand-ink" />
              <span>
                Vorschau auf Stufe 3: Interaktiver {data.vaultArticles.length}-{unitPlural}
                -Wissens-Graph
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Öffnet sich automatisch bei Stufe 3 — oder jederzeit per Klick aufrufen.
            </p>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={() => setShowGraphEarly(true)}>
            Graph jetzt ansehen
          </Button>
        </div>
      )}
    </div>
  );
}
