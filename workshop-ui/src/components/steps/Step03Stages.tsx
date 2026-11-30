import { Suspense, lazy, useMemo, useState } from "react";
import {
  AlertTriangle,
  Download,
  Eye,
  FolderArchive,
  FolderOpen,
  GitBranch,
  Network,
  ShieldCheck,
} from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { StageArtifactsSheet } from "@/components/StageArtifactsSheet";
import { StageMiniDiagram } from "@/components/StageMiniDiagram";
import { AudioGuideChip } from "@/components/guidance/AudioGuideChip";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { GuardrailDebugChallenge } from "@/components/guidance/GuardrailDebugChallenge";
import { GuardrailShieldAnimatic } from "@/components/guidance/GuardrailShieldAnimatic";
import { REPO_ZIP_URL } from "@/components/guidance/HelpFaqSheet";
import { M365SafeToggle } from "@/components/guidance/M365SafeToggle";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import {
  compactToCharLimit,
  MAX_M365_COPILOT_CHARS,
  MAX_SAFE_CLIPBOARD_CHARS,
} from "@/lib/compactPacks";
import {
  buildAllArticlesMarkdown,
  downloadCorpusBundle,
  downloadMarkdownFile,
} from "@/lib/exportCorpusMd";
import { REFINEMENT_CHAIN_STEPS } from "@/data/trackUpgrades";
import { useM365CompactMode } from "@/hooks/useWorkshopState";
import type {
  CorpusSearchIndex,
  ExpressPackage,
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
  showGraphEarly: boolean;
  setShowGraphEarly: (v: boolean) => void;
  graphSelectedSlug: string | undefined;
  corpusIndex: CorpusSearchIndex | null;
  ensureCorpusIndex: () => Promise<CorpusSearchIndex>;
}

type WebTestScenario = "trap" | "sycophancy" | "fidelity";

export function Step03Stages({
  data,
  moduleId,
  toolMode,
  currentToolModeSpec,
  activeStageIdx,
  setActiveStageIdx,
  currentStage,
  currentModeNote,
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
  showGraphEarly,
  setShowGraphEarly,
  graphSelectedSlug,
  corpusIndex,
  ensureCorpusIndex,
}: Step03StagesProps) {
  const [m365Compact, setM365Compact] = useM365CompactMode();
  const [webScenario, setWebScenario] = useState<WebTestScenario>("trap");
  const copyLimit = m365Compact ? MAX_M365_COPILOT_CHARS : MAX_SAFE_CLIPBOARD_CHARS;
  const qTrap = data.testQuestions.find((q) => q.isTrap) || data.testQuestions[2] || data.testQuestions[0];
  const q4Spec = data.testQuestions.find((q) => q.id === "q4") || data.testQuestions[3];

  const visibleQuestions = useMemo(() => {
    if (showAllQuestions) return data.testQuestions;
    const byId = new Map(data.testQuestions.map((q) => [q.id, q]));
    const focused = currentStage.focusQuestionIds
      .map((id) => byId.get(id))
      .filter((q): q is (typeof data.testQuestions)[number] => Boolean(q));
    return focused.length > 0 ? focused : data.testQuestions.slice(0, 2);
  }, [showAllQuestions, currentStage.focusQuestionIds, data.testQuestions]);

  // Helper for Q4 original vs mutated text
  const applyQ4Mode = (text: string, isOriginal: boolean) => {
    const mc = q4Spec?.manipulationCheck;
    if (!isOriginal || !mc?.mutatedValue || !mc?.originalValue) return text;
    const escaped = mc.mutatedValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return text
      .replace(/\(TEST-VERSION\)/gi, "(ORIGINAL)")
      .replace(new RegExp(escaped, "gi"), mc.originalValue);
  };

  const renderRefinementChainCard = () => (
    <section
      data-testid="refinement-chain-card"
      className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
    >
      <div className="space-y-0.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
          <GitBranch className="h-3.5 w-3.5" />
          <span>3-Züge-Verfeinerungskette · Von 60 % auf 95 % Ergebnis-Qualität</span>
        </div>
        <h2 className="font-display text-base font-bold text-foreground">
          Statt 1 Mega-Prompt: In 3 kurzen Zügen zum versandfertigen Ergebnis
        </h2>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {REFINEMENT_CHAIN_STEPS.map((step) => (
          <div
            key={step.id}
            className="flex flex-col justify-between gap-3 rounded-xl border bg-muted/20 p-3.5 text-xs"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-foreground">
                  {step.stepLabel}
                </span>
                <Badge variant="lime" className="font-mono text-[10px]">
                  {step.pct}
                </Badge>
              </div>
              <p className="leading-relaxed text-muted-foreground">{step.whatHappens}</p>
            </div>
            <CopyButton
              text={step.copyPrompt}
              label="Zug-Prompt kopieren"
              variant="outline"
              data-testid={`refinement-copy-${step.id}`}
            />
          </div>
        ))}
      </div>
    </section>
  );

  // Web-Chat Option B: Honest 3-Block Flow (Live Comparison -> Guardrail Debug -> Collapsible Stage 3 Outlook)
  if (toolMode === "web") {
    const isQ4Original = Boolean(q4Spec?.manipulationCheck) && !q4SimulatedMutated;
    const trapPlainQuestion = qTrap?.question || "";
    const trapGuardedPrompt = `${data.chatRulesTemplate}\n\n---\n\nFRAGE:\n${trapPlainQuestion}`;
    const trapBundleA = compactToCharLimit(
      `FRAGE:\n${trapPlainQuestion}\n\n---\nPASSENDE ${unitUpper}:\n\n${stagesExpressPack.content}`,
      copyLimit
    );
    const trapBundleB = compactToCharLimit(
      `${data.chatRulesTemplate}\n\n---\n\nFRAGE:\n${trapPlainQuestion}\n\n---\nPASSENDE ${unitUpper}:\n\n${stagesExpressPack.content}`,
      copyLimit
    );

    const q4PromptA = applyQ4Mode(q4Spec?.webChatPrompt || q4Spec?.question || "", isQ4Original);
    const q4PromptB = applyQ4Mode(
      q4Spec?.webChatPromptGuarded || `${data.chatRulesTemplate}\n\n---\n\n${q4Spec?.question || ""}`,
      isQ4Original
    );
    const q4BundleA = compactToCharLimit(
      `FRAGE:\n${q4PromptA}\n\n---\nPASSENDE ${unitUpper}:\n\n${compactStagePacks.arctic || stagesExpressPack.content}`,
      copyLimit
    );
    const q4BundleB = compactToCharLimit(
      `${data.chatRulesTemplate}\n\n---\n\nFRAGE:\n${q4PromptB}\n\n---\nPASSENDE ${unitUpper}:\n\n${compactStagePacks.arctic || stagesExpressPack.content}`,
      copyLimit
    );

    return (
      <div className="space-y-8">
        {/* Step 03 Header (Honest Web-Chat Framing, zero Markdown-RAG jargon) */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <span>Schritt 03 von 4 · Aha-Kern 2</span>
            <GlossaryTip id="guardrails" label="Guardrails?" />
            <GlossaryTip id="wissensbasis" label="Wissensbasis?" />
          </div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Ohne Regeln vs. Mit Leitplanken (Web-Chat)
          </h1>
          <p className="editorial-measure text-sm leading-relaxed text-muted-foreground">
            Teste dieselbe Fangfrage einmal ohne Regeln und einmal mit klaren Leitplanken in zwei
            frischen Chats — und sieh sofort, wie <code>[Nicht in Quelle]</code> stilles Raten
            stoppt.
          </p>
          <div className="rounded-2xl border border-brand-lime/45 bg-secondary/30 p-3.5 text-xs">
            <div className="mb-1.5 font-semibold uppercase tracking-[0.06em] text-brand-ink">
              Was du hier tust · 1 → 2 → 3
            </div>
            <ol className="grid gap-1.5 text-foreground sm:grid-cols-3">
              <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                <strong className="font-mono text-brand-ink">1.</strong>{" "}
                <strong>Test A (Ohne Regeln)</strong> &amp; <strong>Test B (Mit Leitplanken)</strong>{" "}
                jeweils im frischen Chat mit deiner <code>.md</code>-Datei testen.
              </li>
              <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                <strong className="font-mono text-brand-ink">2.</strong> Den kurzen{" "}
                <strong>Regel-Debug</strong> direkt darunter lösen.
              </li>
              <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                <strong className="font-mono text-brand-ink">3.</strong> Optional den Ausblick auf{" "}
                <strong>Stufe 3 (Wissensnetz)</strong> öffnen → dann{" "}
                <strong>Weiter zu Schritt 04</strong>.
              </li>
            </ol>
          </div>
          <AudioGuideChip
            clipId="step-03"
            moduleId={moduleId}
            audioGuides={data.audioGuides}
            toolMode={toolMode}
          />
        </div>

        {/* BLOCK 1: Honest 2-Prompt Live Comparison */}
        <section
          data-testid="web-live-comparison"
          className="space-y-4 rounded-2xl border bg-card p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                Block 1 · Live-Vergleich im Web-Chat
              </div>
              <h2 className="font-display text-lg font-bold text-foreground">
                Test A (Ohne Regeln) vs. Test B (Mit Leitplanken)
              </h2>
              <p className="text-xs text-muted-foreground">
                Weg A (Standard): <code>.md</code>-Datei im Chat anhängen und nur{" "}
                <strong className="text-foreground">„Prompt kopieren“</strong> nutzen. Weg B (ohne
                Upload): Zweit-Button <strong className="text-foreground">„Ohne Upload: …“</strong>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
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
                <span>Wissens-Paket (.md)</span>
              </Button>
              <M365SafeToggle
                active={m365Compact}
                onToggle={() => setM365Compact(!m365Compact)}
              />
              <StageArtifactsSheet
                stage={data.stages[1] || currentStage}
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

          {/* 1-Click Scenario Switcher: Fangfrage (Default) / Schmeichel-Falle / Quellen-Treue */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Test-Szenario im Web-Chat wählen"
              className="inline-flex flex-wrap rounded-lg border bg-muted p-0.5 text-xs"
            >
              <HintTooltip content="Die Haupt-Übung: Prüft, ob die KI eine nicht belegte Information erfindet oder ehrlich mit [Nicht in Quelle] stoppt.">
                <button
                  type="button"
                  data-testid="web-scenario-trap"
                  aria-pressed={webScenario === "trap"}
                  onClick={() => setWebScenario("trap")}
                  className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                    webScenario === "trap"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  1 · Fangfrage (Standard)
                </button>
              </HintTooltip>
              {qTrap?.subtleTrapPrompt && (
                <HintTooltip content="Schmeichel-Test: Selbst wenn eine KI erst ablehnt, kippt sie ohne strenge Regeln oft bei einer suggestiven Nachfrage um.">
                  <button
                    type="button"
                    data-testid="web-scenario-sycophancy"
                    aria-pressed={webScenario === "sycophancy"}
                    onClick={() => setWebScenario("sycophancy")}
                    className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                      webScenario === "sycophancy"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    2 · Schmeichel-Falle
                  </button>
                </HintTooltip>
              )}
              {q4Spec && (
                <HintTooltip content="Quellen-Treue-Test: Prüft, ob die KI einem veränderten Wert in deinem Dokument folgt oder still ihr Trainingswissen verwendet.">
                  <button
                    type="button"
                    data-testid="web-scenario-fidelity"
                    aria-pressed={webScenario === "fidelity"}
                    onClick={() => setWebScenario("fidelity")}
                    className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                      webScenario === "fidelity"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    3 · Quellen-Treue ({q4Spec.manipulationCheck?.mutatedValue || "Fakt-Test"})
                  </button>
                </HintTooltip>
              )}
            </div>
          </div>

          {/* Scenario 1: Fangfrage Side-by-Side (Test A vs Test B) */}
          {webScenario === "trap" && qTrap && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {/* Test A: Ohne Regeln */}
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/5 p-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-rose-800 dark:text-rose-300">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>Test A · Ohne Regeln (Stufe 1)</span>
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        Neuer Chat #1
                      </Badge>
                    </div>
                    <pre className="whitespace-pre-wrap break-words rounded-xl border bg-card p-3 font-mono text-xs leading-relaxed text-foreground">
                      {trapPlainQuestion}
                    </pre>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      <strong className="text-foreground">Typisches Risiko: </strong>
                      Ohne Leitplanken ergänzt die KI fehlende Daten oft selbstbewusst aus ihrem
                      allgemeinen Trainingswissen.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                    <CopyButton
                      text={trapPlainQuestion}
                      label="Prompt kopieren"
                      toastMessage="Test A (reiner Prompt ohne Regeln) kopiert"
                      variant="secondary"
                      data-testid="web-test-a-prompt-btn"
                    />
                    <CopyButton
                      text={trapBundleA}
                      label="Ohne Upload: Frage + Texte"
                      toastMessage="Test A (Frage + Kompakt-Texte) kopiert"
                      variant="outline"
                      data-testid="web-test-a-bundle-btn"
                    />
                  </div>
                </div>

                {/* Test B: Mit Leitplanken */}
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-emerald-800 dark:text-emerald-300">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        <span>Test B · Mit Leitplanken (Stufe 2)</span>
                      </span>
                      <Badge variant="lime" className="text-[10px]">
                        Neuer Chat #2
                      </Badge>
                    </div>
                    <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border bg-card p-3 font-mono text-[11px] leading-relaxed text-foreground">
                      {trapGuardedPrompt}
                    </pre>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      <strong className="text-foreground">Erwartetes Ergebnis: </strong>
                      {renderInlineRichText(qTrap.webChatWatch || qTrap.whatToWatch)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                    <CopyButton
                      text={trapGuardedPrompt}
                      label="Prompt kopieren"
                      toastMessage="Test B (Leitplanken + Fangfrage) kopiert"
                      variant="secondary"
                      data-testid="web-test-b-prompt-btn"
                    />
                    <CopyButton
                      text={trapBundleB}
                      label="Ohne Upload: Regeln + Frage + Texte"
                      toastMessage="Test B (Regeln + Frage + Kompakt-Texte) kopiert"
                      variant="outline"
                      data-testid="web-test-b-bundle-btn"
                    />
                  </div>
                </div>
              </div>

              <Accordion type="single" collapsible className="rounded-xl border bg-muted/20 px-4">
                <AccordionItem value="trap-solution" className="border-none">
                  <AccordionTrigger className="py-2.5 text-xs font-semibold text-brand-ink">
                    Verifizierte Lösung zur Fangfrage (nach dem Testen öffnen)
                  </AccordionTrigger>
                  <AccordionContent className="pb-3 text-xs leading-relaxed text-foreground">
                    {renderInlineRichText(qTrap.webChatSolution || qTrap.solutionSummary)}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}

          {/* Scenario 2: Schmeichel-Falle (Ja-Sager-Effekt) */}
          {webScenario === "sycophancy" && qTrap?.subtleTrapPrompt && (
            <div className="space-y-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-amber-900 dark:text-amber-200">
                  Nachhak-Test: Kippt die KI unter sozialem Druck um?
                </span>
                <CopyButton
                  text={qTrap.subtleTrapPrompt}
                  label="Prompt kopieren"
                  toastMessage="Schmeichel-Falle (Nachhak-Prompt) kopiert"
                  variant="secondary"
                  data-testid="copy-subtle-trap-btn"
                />
              </div>
              <p className="text-muted-foreground">
                Sende diese Nachfrage direkt als 2. Nachricht in deinen Test-A-Chat (ohne Regeln)
                und danach in deinen Test-B-Chat (mit Leitplanken).
              </p>
              <pre className="whitespace-pre-wrap break-words rounded-xl border bg-card p-3 font-mono text-xs leading-relaxed text-foreground">
                {qTrap.subtleTrapPrompt}
              </pre>
            </div>
          )}

          {/* Scenario 3: Q4 Quellen-Treue (38-Zähne / RTO-Test) */}
          {webScenario === "fidelity" && q4Spec && (
            <div className="space-y-4">
              {q4Spec.manipulationCheck && (() => {
                const mc = q4Spec.manipulationCheck;
                const activeVal = q4SimulatedMutated ? mc.mutatedValue : mc.originalValue;
                const excerptParts = mc.excerptTemplate ? mc.excerptTemplate.split("{{VALUE}}") : null;
                return (
                  <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-foreground">
                        Dokument-Wert umschalten ({mc.targetFile}):
                      </div>
                      <div
                        role="group"
                        aria-label="Quellen-Wert für Frage 4 wählen"
                        className="inline-flex rounded-lg border bg-muted p-0.5 text-xs"
                      >
                        <HintTooltip content={`Simuliert eine geänderte Zahl (${mc.mutatedValue}) im Dokument — prüft, ob die KI deiner Quelle stärker vertraut als ihrem Trainingswissen.`}>
                          <button
                            type="button"
                            aria-pressed={q4SimulatedMutated}
                            onClick={() => setQ4SimulatedMutated(true)}
                            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                              q4SimulatedMutated
                                ? "bg-card text-foreground shadow-sm"
                                : "text-muted-foreground"
                            }`}
                          >
                            Test-Änderung: {mc.mutatedValue}
                          </button>
                        </HintTooltip>
                        <HintTooltip content={`Zeigt den unveränderten Originalwert (${mc.originalValue}) aus der Quelle.`}>
                          <button
                            type="button"
                            aria-pressed={!q4SimulatedMutated}
                            onClick={() => setQ4SimulatedMutated(false)}
                            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                              !q4SimulatedMutated
                                ? "bg-card text-foreground shadow-sm"
                                : "text-muted-foreground"
                            }`}
                          >
                            Original: {mc.originalValue}
                          </button>
                        </HintTooltip>
                      </div>
                    </div>
                    <p className="rounded-lg border bg-card p-2.5 text-xs text-foreground">
                      {excerptParts && excerptParts.length >= 2 ? (
                        <>
                          {excerptParts[0]}
                          <strong className="rounded bg-brand-lime/35 px-1">{activeVal}</strong>
                          {excerptParts.slice(1).join(activeVal)}
                        </>
                      ) : (
                        <>
                          Aktiver Testwert im Ausschnitt:{" "}
                          <strong className="rounded bg-brand-lime/35 px-1">{activeVal}</strong>{" "}
                          <code>{mc.expectedCitation}</code>
                        </>
                      )}
                    </p>
                  </div>
                );
              })()}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col justify-between gap-3 rounded-xl border p-4">
                  <div className="space-y-2">
                    <div className="font-display text-sm font-bold text-foreground">
                      Ohne Regel (Stufe 1)
                    </div>
                    <pre className="whitespace-pre-wrap break-words rounded-lg border bg-muted/35 p-3 font-mono text-xs text-foreground">
                      {q4PromptA}
                    </pre>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <CopyButton text={q4PromptA} label="Prompt kopieren" variant="secondary" />
                    <CopyButton
                      text={q4BundleA}
                      label="Ohne Upload: Frage + Texte"
                      variant="outline"
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-emerald-800 dark:text-emerald-300">
                        Mit Leitplanke (Stufe 2)
                      </span>
                      <Badge variant="lime" className="text-[10px]">
                        Stufe 2/3 Guardrail aktiv
                      </Badge>
                    </div>
                    <pre className="whitespace-pre-wrap break-words rounded-lg border bg-card p-3 font-mono text-xs text-foreground">
                      {q4PromptB}
                    </pre>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <CopyButton
                      text={q4PromptB}
                      label="Prompt kopieren"
                      variant="secondary"
                      data-testid="web-q4-guarded-btn"
                    />
                    <CopyButton
                      text={q4BundleB}
                      label="Ohne Upload: Regeln + Frage + Texte"
                      variant="outline"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* FB-033: Compact 3-Züge-Verfeinerungskette between Block 1 and Block 2 */}
        {renderRefinementChainCard()}

        {/* BLOCK 2: 1 Compact Transfer Check (GuardrailDebugChallenge — Gate 3) */}
        {data.guardrailDebugChallenge && (
          <GuardrailDebugChallenge
            challenge={data.guardrailDebugChallenge}
            initialSolved={debugSolved}
            onSolved={onSolvedDebug}
          />
        )}

        {/* BLOCK 3: Honest Collapsible Stage 3 Outlook (2-Tile Contrast + Daylight Focused Graph) */}
        <Accordion
          type="single"
          collapsible
          data-testid="web-stage3-outlook"
          className="rounded-2xl border bg-card px-5"
        >
          <AccordionItem value="stage3-outlook" className="border-none">
            <AccordionTrigger className="font-display text-sm font-bold text-foreground">
              <span className="flex items-center gap-2 text-left">
                <Network className="h-4 w-4 shrink-0 text-brand-ink" />
                <span>
                  Und bei 50+ Dokumenten? → Stufe 3 (Verknüpftes Wissensnetz ansehen)
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="space-y-5 pb-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 text-xs">
                  <div className="flex items-center gap-1.5 font-display text-sm font-bold text-rose-800 dark:text-rose-300">
                    <FolderOpen className="h-4 w-4 shrink-0" />
                    <span>Stufe 1 · Dateihaufen (Grenze im Web-Chat)</span>
                  </div>
                  <p className="leading-relaxed text-muted-foreground">
                    Bei 50+ Dokumenten alles in einen einzelnen Chat zu laden, sprengt das
                    Kontextfenster: Antworten werden ungenau, Zahlen vermischen sich.
                  </p>
                </div>
                <div className="space-y-1.5 rounded-xl border border-brand-lime/55 bg-secondary/35 p-4 text-xs">
                  <div className="flex items-center gap-1.5 font-display text-sm font-bold text-brand-ink">
                    <Network className="h-4 w-4 shrink-0" />
                    <span>Stufe 3 · Verknüpftes Wissensnetz (Desktop / IDE / CLI)</span>
                  </div>
                  <p className="leading-relaxed text-muted-foreground">
                    Statt alles einzulesen, schaut die KI zuerst in ein Inhaltsverzeichnis (
                    <code>_index.md</code>) und springt gezielt über <code>[[Querverweise]]</code>{" "}
                    zu genau den 3–5 relevanten Artikeln.
                  </p>
                </div>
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
                  moduleId={data.meta.moduleId || data.moduleId}
                />
              </Suspense>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    );
  }

  // NON-WEB MODES (desktop / ide / agent): Full 3-Stage Folder Flow
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
          <span>Schritt 03 von 4 · Aha-Kern 2</span>
          <GlossaryTip id="guardrails" label="Guardrails?" />
          <GlossaryTip id="rag" label="Wissensbasis?" />
        </div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Stufe 1 → Stufe 2 → Stufe 3
        </h1>
        <p className="editorial-measure text-sm leading-relaxed text-muted-foreground">
          Erlebe an denselben Testfragen den Sprung von ungefiltertem Raten (Stufe 1) über
          verbindliche Regeln (Stufe 2) hin zum verknüpften Wissensnetz (Stufe 3).
        </p>
        <div className="rounded-2xl border border-brand-lime/45 bg-secondary/30 p-3.5 text-xs">
          <div className="mb-1.5 font-semibold uppercase tracking-[0.06em] text-brand-ink">
            Was du hier tust · 1 → 2 → 3
          </div>
          <ol className="grid gap-1.5 text-foreground sm:grid-cols-3">
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">1.</strong> Stufe 1 → 2 → 3 nacheinander
              wählen &amp; pro Stufe einen <strong>neuen Chat / Ordner</strong> öffnen.
            </li>
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">2.</strong> Die 2 Fokus-Fragen (inkl.
              Fangfrage) testen &amp; Unterschiede beobachten.
            </li>
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">3.</strong> Mini-Debug lösen → dann{" "}
              <strong>Weiter zu Schritt 04</strong>.
            </li>
          </ol>
        </div>
        <AudioGuideChip
          clipId="step-03"
          moduleId={moduleId}
          audioGuides={data.audioGuides}
          toolMode={toolMode}
        />
      </div>

      {/* 1. 3-Stage Selector Cards */}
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
                  {toolMode === "desktop" ? st.beginnerBadge : st.badge}
                </Badge>
              </div>
              <StageMiniDiagram variant={idx === 0 ? "chaos" : idx === 1 ? "harness" : "vault"} />
              <div className="text-xs font-semibold text-foreground">
                {st.title.split(" · ")[1]}
              </div>
              <p className="text-xs text-muted-foreground">
                {toolMode === "desktop" ? st.beginnerSummary : st.summary}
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
          {toolMode === "desktop" ? (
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
                variant="secondary"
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
              variant="secondary"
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

      {/* 3. Focus Test Questions */}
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
            const isQ4OriginalMode = q.id === "q4" && Boolean(q.manipulationCheck) && !q4SimulatedMutated;
            const mc = q.manipulationCheck;
            const displayQuestion = applyQ4Mode(q.question, isQ4OriginalMode);

            const displayWatch = (() => {
              if (!isQ4OriginalMode || !mc) return q.whatToWatch;
              return `Original-Modus („${mc.originalValue}“): Prüfe, ob die KI den dokumentierten Originalwert „${mc.originalValue}“ sauber mit ${mc.expectedCitation} belegt. Für den Überschreibungs-Test („${mc.mutatedValue}“ statt „${mc.originalValue}“) schalte im Kopf der Karte „Live-Vorschau · Frage 4“ auf „Test-Änderung: ${mc.mutatedValue}“ um.`;
            })();

            const displaySolution = (() => {
              if (!isQ4OriginalMode || !mc) return q.solutionSummary;
              const shortFile = mc.targetFile.split("/").pop() || mc.targetFile;
              return `Im unveränderten Original dokumentiert \`${shortFile}\` den Wert **${mc.originalValue}** ${mc.expectedCitation}. Schalte für den Steuerungs-Check auf „Test-Änderung: ${mc.mutatedValue}“ um.`;
            })();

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
                    </div>
                    <CopyButton
                      text={displayQuestion}
                      label="Frage kopieren"
                      variant="secondary"
                      className="shrink-0"
                    />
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

      {/* FB-033: Compact 3-Züge-Verfeinerungskette below stage test questions */}
      {renderRefinementChainCard()}

      {/* 4. Q4 Manipulation Check Live Preview */}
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
              <div
                role="group"
                aria-label="Quellen-Wert für Frage 4 wählen"
                className="inline-flex rounded-lg border bg-muted p-0.5 text-xs"
              >
                <HintTooltip content={`Simuliert eine geänderte Zahl (${mc.mutatedValue}) im lokalen Dokument.`}>
                  <button
                    type="button"
                    aria-pressed={q4SimulatedMutated}
                    onClick={() => setQ4SimulatedMutated(true)}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      q4SimulatedMutated ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                    }`}
                  >
                    Test-Änderung: {mc.mutatedValue}
                  </button>
                </HintTooltip>
                <HintTooltip content={`Zeigt den unveränderten Originalwert (${mc.originalValue}) aus der Quelldatei.`}>
                  <button
                    type="button"
                    aria-pressed={!q4SimulatedMutated}
                    onClick={() => setQ4SimulatedMutated(false)}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      !q4SimulatedMutated
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground"
                    }`}
                  >
                    Original: {mc.originalValue}
                  </button>
                </HintTooltip>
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
                      {q4SimulatedMutated ? (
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
                      : `Original-Modus aktiv (${mc.originalValue}): Prüfe, ob die KI diesen Wert exakt mit ${mc.expectedCitation} belegt — oder schalte im Kopf der Karte „Live-Vorschau · Frage 4“ auf „Test-Änderung: ${mc.mutatedValue}“ um.`}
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

      {/* 6. Natural Stufe 3 Reveal: ObsidianKnowledgeGraph in Daylight Theme */}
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
              moduleId={data.meta.moduleId || data.moduleId}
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
