import { useState } from "react";
import { Stethoscope } from "lucide-react";
import { ArchitectureLayerStack } from "@/components/ArchitectureLayerStack";
import { CopyButton } from "@/components/CopyButton";
import { PromptMethodComparator } from "@/components/PromptMethodComparator";
import { AudioGuideChip } from "@/components/guidance/AudioGuideChip";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Separator } from "@/components/ui/separator";
import { PROMPT_DOCTOR_SYMPTOMS } from "@/data/trackUpgrades";
import type { ExpressPackage, ToolMode, WorkshopDataset } from "@/types/workshop";

export interface Step02MethodsProps {
  data: WorkshopDataset;
  moduleId: string;
  toolMode: ToolMode;
  methodsExpressPack: ExpressPackage;
  stageFolders: { stufe1: string; stufe2: string; stufe3: string };
  onMarkMethodsExplored: () => void;
}

export function Step02Methods({
  data,
  moduleId,
  toolMode,
  methodsExpressPack,
  stageFolders,
  onMarkMethodsExplored,
}: Step02MethodsProps) {
  const [activeSymptomId, setActiveSymptomId] = useState(PROMPT_DOCTOR_SYMPTOMS[0].id);
  const activeSymptom =
    PROMPT_DOCTOR_SYMPTOMS.find((s) => s.id === activeSymptomId) || PROMPT_DOCTOR_SYMPTOMS[0];

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
          <span>Schritt 02 von 4 · Aha-Kern 1</span>
          <GlossaryTip id="guardrails" label="Guardrails?" />
        </div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Prompt-Methoden &amp; Steuerungs-Ebenen
        </h1>
        <p className="editorial-measure text-sm leading-relaxed text-muted-foreground">
          Vergleiche, wie exakt dieselbe Frage durch Methodik (Zero-Shot, CO-STAR, Few-Shot, RISEN
          + CoT) völlig unterschiedliche Ergebnisse erzwingt — und warum System-Regeln im
          Kontext-Fenster überleben.
        </p>
        <div className="rounded-2xl border border-brand-lime/45 bg-secondary/30 p-3.5 text-xs">
          <div className="mb-1.5 font-semibold uppercase tracking-[0.06em] text-brand-ink">
            Was du hier tust · 1 → 2 → 3
          </div>
          <ol className="grid gap-1.5 text-foreground sm:grid-cols-3">
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">1.</strong> Methode wählen (z. B.{" "}
              <strong>Zero-Shot</strong> vs. <strong>CO-STAR</strong>).
            </li>
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">2.</strong>{" "}
              {toolMode === "web" ? (
                <>
                  <strong>Prompt kopieren</strong> &amp; im 2. Tab mit deiner <code>.md</code>-Datei
                  testen (ohne Upload: Kompakt-Paket nutzen).
                </>
              ) : toolMode === "desktop" ? (
                <>
                  <strong>Prompt kopieren</strong> &amp; im Desktop-Projekt oder lokalen Ordner
                  testen (inkl. Fokus-Texte als <code>.md</code>).
                </>
              ) : toolMode === "ide" ? (
                <>
                  <strong>Prompt kopieren</strong> &amp; im Editor-Chat mit{" "}
                  <code>{stageFolders.stufe1}/</code> testen (<code>@</code> / <code>#file:</code>).
                </>
              ) : (
                <>
                  <strong>Prompt kopieren</strong> &amp; direkt im Terminal-Agenten im Ordner{" "}
                  <code>{stageFolders.stufe1}/</code> ausführen.
                </>
              )}
            </li>
            <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
              <strong className="font-mono text-brand-ink">3.</strong> 5 Steuerungs-Ebenen
              anschauen → dann <strong>Weiter zu Schritt 03</strong>.
            </li>
          </ol>
        </div>
        <AudioGuideChip
          clipId="step-02"
          moduleId={moduleId}
          audioGuides={data.audioGuides}
          toolMode={toolMode}
        />
      </div>

      <PromptMethodComparator
        task={data.promptComparisonTask}
        methods={data.promptMethods}
        toolMode={toolMode}
        expressPackage={methodsExpressPack}
        stage1Folder={stageFolders.stufe1}
        onCopyPrompt={onMarkMethodsExplored}
      />

      {/* FB-033: Compact Prompt-Doktor (5 typical answer symptoms -> 1-click fix prompt) */}
      <section
        data-testid="prompt-doctor-card"
        className="space-y-4 rounded-2xl border border-brand-lime/45 bg-card p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <Stethoscope className="h-3.5 w-3.5" />
              <span>Prompt-Doktor · Erste Hilfe bei schwachen KI-Antworten</span>
            </div>
            <h2 className="font-display text-base font-bold text-foreground">
              Antwort passt noch nicht? Symptom klicken → 1-Klick-Reparatur-Prompt kopieren
            </h2>
          </div>
          <CopyButton
            text={activeSymptom.fixPrompt}
            label="Reparatur-Prompt kopieren"
            variant="secondary"
            data-testid="prompt-doctor-copy-btn"
            onCopy={onMarkMethodsExplored}
          />
        </div>

        <div
          role="group"
          aria-label="Antwort-Problem beim Prompt-Doktor wählen"
          className="flex flex-wrap gap-2"
        >
          {PROMPT_DOCTOR_SYMPTOMS.map((symptom) => {
            const isSelected = symptom.id === activeSymptom.id;
            return (
              <HintTooltip key={symptom.id} content={symptom.tooltip}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  data-testid={`prompt-doctor-${symptom.id}`}
                  onClick={() => setActiveSymptomId(symptom.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-muted/35 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                  }`}
                >
                  {symptom.label}
                </button>
              </HintTooltip>
            );
          })}
        </div>

        <div className="grid gap-3 text-xs sm:grid-cols-2">
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
            <div className="mb-1 font-semibold text-rose-800 dark:text-rose-300">
              Typische schwache Antwort:
            </div>
            <p className="italic leading-relaxed text-muted-foreground">
              {activeSymptom.beforeSnippet}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/5 p-3">
            <div className="mb-1 font-semibold text-emerald-800 dark:text-emerald-300">
              Nach dem Reparatur-Prompt:
            </div>
            <p className="leading-relaxed text-foreground">{activeSymptom.afterSnippet}</p>
          </div>
        </div>

        <pre className="whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-3 font-mono text-xs leading-relaxed text-foreground">
          {activeSymptom.fixPrompt}
        </pre>
      </section>

      <Separator />

      <ArchitectureLayerStack
        layers={data.architectureLayers}
        chatRulesTemplate={data.chatRulesTemplate}
        toolMode={toolMode}
        agentsMdTemplate={data.stages[1]?.agentsMd}
        stage2Folder={stageFolders.stufe2}
        stageFolders={stageFolders}
        contextWindowSpec={data.animatics?.contextWindow}
        onCopyTemplate={onMarkMethodsExplored}
      />
    </div>
  );
}
