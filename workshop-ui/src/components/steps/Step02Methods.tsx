import { ArchitectureLayerStack } from "@/components/ArchitectureLayerStack";
import { PromptMethodComparator } from "@/components/PromptMethodComparator";
import { AudioGuideChip } from "@/components/guidance/AudioGuideChip";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { Separator } from "@/components/ui/separator";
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
  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
          <span>Schritt 02 · Aha-Kern 1</span>
          <GlossaryTip id="costar" label="CO-STAR?" />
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
        <AudioGuideChip
          clipId="step-02"
          moduleId={moduleId}
          audioGuides={data.audioGuides}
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
