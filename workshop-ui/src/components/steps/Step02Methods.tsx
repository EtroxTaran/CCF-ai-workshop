import { useState } from "react";
import { ChevronDown, Layers, Stethoscope } from "lucide-react";
import { ArchitectureLayerStack } from "@/components/ArchitectureLayerStack";
import { CopyButton } from "@/components/CopyButton";
import { PromptMethodComparator } from "@/components/PromptMethodComparator";
import { TaskCard } from "@/components/participant/TaskCard";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { PROMPT_DOCTOR_SYMPTOMS } from "@/data/trackUpgrades";
import type { ExpressPackage, ToolMode, WorkshopDataset } from "@/types/workshop";

export interface Step02MethodsProps {
  data: WorkshopDataset;
  moduleId: string;
  toolMode: ToolMode;
  noUploadMode?: boolean;
  methodsExpressPack: ExpressPackage;
  stageFolders: { stufe1: string; stufe2: string; stufe3: string };
  onMarkMethodsExplored: () => void;
}

export function Step02Methods({
  data,
  toolMode,
  noUploadMode = false,
  methodsExpressPack,
  stageFolders,
  onMarkMethodsExplored,
}: Step02MethodsProps) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [activeSymptomId, setActiveSymptomId] = useState(PROMPT_DOCTOR_SYMPTOMS[0].id);
  const activeSymptom =
    PROMPT_DOCTOR_SYMPTOMS.find((s) => s.id === activeSymptomId) || PROMPT_DOCTOR_SYMPTOMS[0];

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
          Schritt 02 von 4 · Basis &amp; Aha-Kern 1
        </div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Warum Prompt-Struktur sofort Qualität schafft
        </h1>
        <p className="editorial-measure text-sm leading-relaxed text-muted-foreground">
          Teste zuerst einen losen Roh-Prompt (<strong>Zero-Shot</strong>) und dann eine klare
          Struktur (<strong>CO-STAR</strong>) auf derselben Aufgabe — so siehst du sofort den
          Unterschied bei Struktur und Quellen.
        </p>
      </div>

      <TaskCard
        eyebrow="Übung 02 · Struktur-Vergleich"
        title="Dieselbe Frage zweimal testen: Zero-Shot vs. CO-STAR"
        goalSummary="Erleben, wie klare Rolle, Formatvorgabe und Quellenpflicht aus vagem Fließtext ein prüfbares Ergebnis machen."
        actionInstructions={
          toolMode === "web" ? (
            noUploadMode ? (
              <span>
                Öffne einen frischen Chat (<code>+ Neuer Chat</code>). Kopiere zuerst unter{" "}
                <strong>1 · Zero-Shot</strong> das <strong>Kompakt-Paket</strong>, danach im
                nächsten frischen Chat unter <strong>2 · CO-STAR</strong> und vergleiche beide
                Antworten.
              </span>
            ) : (
              <span>
                Stelle sicher, dass deine <code>.md</code>-Datei aus Schritt 01 im Chat hängt.
                Kopiere unter <strong>1 · Zero-Shot</strong> und danach in einem frischen Chat unter{" "}
                <strong>2 · CO-STAR</strong> jeweils über <strong>„Prompt kopieren“</strong>.
              </span>
            )
          ) : toolMode === "desktop" ? (
            <span>
              Kopiere nacheinander <strong>1 · Zero-Shot</strong> und <strong>2 · CO-STAR</strong>{" "}
              gegen deinen geöffneten Ordner <code>{stageFolders.stufe1}/</code> bzw. dein Projekt.
            </span>
          ) : toolMode === "ide" ? (
            <span>
              Teste im Editor-Chat (mit <code>@</code> / <code>#file:</code> auf{" "}
              <code>{stageFolders.stufe1}/</code>) erst <strong>1 · Zero-Shot</strong>, dann{" "}
              <strong>2 · CO-STAR</strong>.
            </span>
          ) : (
            <span>
              Führe im Terminal-Agenten (Ordner <code>{stageFolders.stufe1}/</code>) nacheinander{" "}
              <strong>1 · Zero-Shot</strong> und <strong>2 · CO-STAR</strong> aus.
            </span>
          )
        }
        successCriteria="Du siehst, dass CO-STAR im Gegensatz zum Roh-Prompt exakte Werte mit (datei.md) belegt und sauber gliedert."
      />

      <PromptMethodComparator
        task={data.promptComparisonTask}
        methods={data.promptMethods}
        toolMode={toolMode}
        noUploadMode={noUploadMode}
        expressPackage={methodsExpressPack}
        stage1Folder={stageFolders.stufe1}
        onCopyPrompt={onMarkMethodsExplored}
      />

      {/* Collapsible Advanced Section: Few-Shot/RISEN notes, Prompt-Doktor & 5 Layers */}
      <Collapsible
        open={advancedOpen}
        onOpenChange={setAdvancedOpen}
        className="rounded-2xl border bg-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Vertiefung (Optional)</span>
            </div>
            <div className="text-sm font-bold text-foreground">
              Prompt-Doktor &amp; 5 Steuerungs-Ebenen (warum System-Regeln überleben)
            </div>
          </div>
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-testid="step2-advanced-toggle"
              className="gap-1.5"
            >
              <span>{advancedOpen ? "Vertiefung ausblenden" : "Vertiefung anzeigen"}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${advancedOpen ? "rotate-180" : ""}`}
              />
            </Button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent className="space-y-8 border-t p-5">
          {/* Compact Prompt-Doktor */}
          <section data-testid="prompt-doctor-card" className="space-y-4 rounded-xl border p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                  <Stethoscope className="h-3.5 w-3.5" />
                  <span>Prompt-Doktor · Schnelle Reparatur</span>
                </div>
                <h2 className="font-display text-base font-bold text-foreground">
                  Antwort passt noch nicht? Symptom wählen → Reparatur-Prompt kopieren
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
                  Schwache Antwort:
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
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
