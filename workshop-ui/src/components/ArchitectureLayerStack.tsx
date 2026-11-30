import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Eye, Layers } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { ContextWindowAnimatic } from "@/components/guidance/ContextWindowAnimatic";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { ToolTranslationMatrix } from "@/components/guidance/ToolTranslationMatrix";
import { TOOL_TRANSLATION_MATRIX } from "@/data/toolTranslationMatrix";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { AnimaticSpecs, ArchitectureLayer, ToolMode } from "@/types/workshop";

interface ArchitectureLayerStackProps {
  layers: ArchitectureLayer[];
  chatRulesTemplate: string;
  toolMode: ToolMode;
  agentsMdTemplate?: string;
  stage2Folder?: string;
  stageFolders?: { stufe1?: string; stufe2?: string; stufe3?: string };
  onCopyTemplate?: () => void;
  contextWindowSpec?: AnimaticSpecs["contextWindow"];
}

function renderInlineCode(text: string) {
  const parts = String(text || "").split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith("`") && part.endsWith("`") && part.length >= 2 ? (
      <code
        key={idx}
        className="rounded bg-muted px-1 py-0.5 font-mono text-[12px] text-foreground"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

export function ArchitectureLayerStack({
  layers,
  chatRulesTemplate,
  toolMode,
  agentsMdTemplate,
  stage2Folder = "stufe-2-skills-guardrails",
  stageFolders,
  onCopyTemplate,
  contextWindowSpec,
}: ArchitectureLayerStackProps) {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState<number>(2);
  const active = layers[activeIdx] || layers[0];
  const usesRepoAgents = toolMode !== "web" && Boolean(agentsMdTemplate);
  const activeTemplate = usesRepoAgents ? agentsMdTemplate! : chatRulesTemplate;
  const resolvedStage2Folder = stageFolders?.stufe2 || stage2Folder;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <Layers className="h-3.5 w-3.5" />
            <span>Steuerungs-Ebenen &amp; Kontext-Fenster</span>
            <GlossaryTip id="priming" label="Priming?" />
            {toolMode !== "web" && <GlossaryTip id="agents-md" label="AGENTS.md?" />}
          </div>
          <h3 className="text-xl font-bold tracking-tight">
            5 Steuerungs-Ebenen auf einen Blick
          </h3>
          <p className="editorial-measure text-sm text-muted-foreground">
            {toolMode === "web"
              ? "In Web-Chats gelten Regeln nur für das aktuelle Fenster — dauerhafte System-Regeln halten Quellenpflicht und Format auch in langen Verläufen stabil."
              : toolMode === "desktop"
                ? "In Claude Cowork lädt AGENTS.md automatisch aus dem entpackten Ordner; in ChatGPT / Claude.ai Projects oder Gemini Gems fügst du die Regeln einmal in die Projekt-Anweisungen ein."
                : toolMode === "ide"
                  ? "In Google Antigravity, Cursor, Windsurf & VS Code steuern AGENTS.md (oder .github/copilot-instructions.md) und gezielte Datei-Referenzen (@ bzw. #file: in VS Code Copilot) jedes Chat- und Code-Ergebnis."
                  : "CLI Code-Agent kombiniert AGENTS.md, Skills und MCP-Werkzeuge zu einem verlässlichen Projekt-System."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton
            text={activeTemplate}
            label={usesRepoAgents ? "AGENTS.md (Stufe 2) kopieren" : "Chat-Basis-Regeln kopieren"}
            toastMessage={
              usesRepoAgents
                ? "AGENTS.md (Stufe 2) in Zwischenablage kopiert"
                : "Chat-Basis-Regeln in Zwischenablage kopiert"
            }
            variant="secondary"
            onCopy={onCopyTemplate}
          />
          <Sheet>
            <SheetTrigger asChild>
              <Button type="button" size="sm" variant="outline">
                <Eye className="h-3.5 w-3.5" />
                <span>{usesRepoAgents ? "System-Regel ansehen" : "Regeltext ansehen"}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="overflow-y-auto">
              <SheetHeader>
                <SheetTitle>
                  {usesRepoAgents
                    ? "AGENTS.md System-Regel (Stufe 2)"
                    : "Chat-Basis-Regeln (am Chat-Start senden)"}
                </SheetTitle>
                <SheetDescription>
                  {usesRepoAgents ? (
                    toolMode === "desktop" ? (
                      <>
                        In Claude Cowork greift diese Regel automatisch aus{" "}
                        <code>{resolvedStage2Folder}/</code>. In ChatGPT / Claude.ai Projects oder Gemini
                        Gems kopierst du den Text einmal in die Projekt-Anweisungen.
                      </>
                    ) : (
                      <>
                        Diese Datei steuert dein Werkzeug automatisch im Ordner{" "}
                        <code>{resolvedStage2Folder}/</code>.
                      </>
                    )
                  ) : (
                    <>
                      Öffne einen neuen Chat im Web-Chat, füge zuerst diesen Text ein und sende
                      danach deine Texte und Fragen.
                    </>
                  )}
                </SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-4">
                <CopyButton
                  text={activeTemplate}
                  label={usesRepoAgents ? "AGENTS.md kopieren" : "Basis-Regeln kopieren"}
                  variant="default"
                  onCopy={onCopyTemplate}
                />
                <pre className="whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-4 font-mono text-xs leading-relaxed">
                  {activeTemplate}
                </pre>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Visible 1-2-3 Doing Strip (pulled out of Sheet so instructions are never hidden) */}
      <div className="rounded-xl border border-brand-lime/40 bg-secondary/25 px-4 py-3 text-xs">
        <div className="mb-1.5 font-semibold uppercase tracking-[0.06em] text-brand-ink">
          So wendest du die Hausregeln an · 1 → 2 → 3
        </div>
        <ol className="grid gap-1.5 text-muted-foreground sm:grid-cols-3">
          {usesRepoAgents ? (
            toolMode === "desktop" ? (
              <>
                <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                  <strong className="font-mono text-brand-ink">1.</strong>{" "}
                  <strong className="text-foreground">Claude Cowork:</strong> Öffne{" "}
                  <code>{resolvedStage2Folder}/</code> (Regel lädt automatisch).
                </li>
                <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                  <strong className="font-mono text-brand-ink">2.</strong>{" "}
                  <strong className="text-foreground">Projects / Gems:</strong> Kopiere{" "}
                  <code>AGENTS.md</code> einmal in die Projekt-Anweisungen.
                </li>
                <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                  <strong className="font-mono text-brand-ink">3.</strong>{" "}
                  <strong className="text-foreground">Prüfen:</strong> Stelle danach deine Fragen in
                  Schritt 03.
                </li>
              </>
            ) : (
              <>
                <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                  <strong className="font-mono text-brand-ink">1.</strong> Öffne{" "}
                  <code>{resolvedStage2Folder}/</code> als eigenen Workspace bzw. im Terminal.
                </li>
                <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                  <strong className="font-mono text-brand-ink">2.</strong> Die lokale{" "}
                  <code>AGENTS.md</code> lädt automatisch bei jedem Chat-Start.
                </li>
                <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                  <strong className="font-mono text-brand-ink">3.</strong> Prüfe die Wirkung direkt
                  an den Fangfragen in Schritt 03.
                </li>
              </>
            )
          ) : (
            <>
              <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                <strong className="font-mono text-brand-ink">1.</strong> Klicke auf{" "}
                <strong className="text-foreground">„Chat-Basis-Regeln kopieren“</strong>.
              </li>
              <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                <strong className="font-mono text-brand-ink">2.</strong> Öffne im 2. Tab{" "}
                <strong className="text-foreground">„+ Neuer Chat“</strong> und sende zuerst die
                Regeln.
              </li>
              <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
                <strong className="font-mono text-brand-ink">3.</strong> Sende danach deine
                Quelltexte &amp; Fragen (oder nutze die Fertig-Pakete in Schritt 03).
              </li>
            </>
          )}
        </ol>
      </div>

      {/* Interactive Split: Left Stack / Right Inspector */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-6">
          {[...layers].reverse().map((layer, revIdx) => {
            const realIdx = layers.length - 1 - revIdx;
            const isSelected = realIdx === activeIdx;
            const powerPct = (realIdx + 1) * 20;
            return (
              <button
                key={layer.layer}
                type="button"
                onClick={() => setActiveIdx(realIdx)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                  isSelected
                    ? "translate-x-1 border-brand-lime bg-secondary/50 shadow-sm"
                    : "bg-card hover:bg-muted/50"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-foreground">{layer.layer}</div>
                  <div className="text-xs leading-snug text-muted-foreground">{layer.analogy}</div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-muted sm:block">
                    <div
                      className="h-full rounded-full bg-brand-lime"
                      style={{ width: `${powerPct}%` }}
                    />
                  </div>
                  <span className="num-tabular font-mono text-[11px] font-semibold text-muted-foreground">
                    {powerPct}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.layer}
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: prefersReduced ? 0 : 0.15 }}
              className="flex h-full flex-col justify-between gap-4 rounded-2xl border bg-card p-6"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="lime">Ebene {activeIdx + 1} von 5</Badge>
                  <span className="text-xs font-medium text-brand-ink">{active.analogy}</span>
                </div>
                <h4 className="text-xl font-bold">{active.layer}</h4>

                <div className="divide-y rounded-xl border bg-muted/25">
                  <div className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                    <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Lebensdauer
                    </span>
                    <span className="text-sm font-medium text-foreground sm:text-right">
                      {active.persistence}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                    <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Durchsetzung
                    </span>
                    <span className="text-sm font-medium text-foreground sm:text-right">
                      {active.authority}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border-l-4 border-l-brand-lime bg-muted/40 p-4">
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Konkret im Workshop
                </div>
                <p className="wrap-safe text-sm leading-relaxed text-foreground">
                  {renderInlineCode(active.example)}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Consolidated 2026 Engineering Principles in ONE expandable Accordion */}
      <Accordion type="single" collapsible className="rounded-2xl border bg-card px-5">
        <AccordionItem value="arch-principles" className="border-none">
          <AccordionTrigger className="font-display text-sm font-semibold">
            Hintergrundwissen: 3 Architektur-Prinzipien (AGENTS.md-Paradox · Smart Zone · Hard Gates)
          </AccordionTrigger>
          <AccordionContent className="pb-4">
            <div className="grid gap-3 md:grid-cols-3">
              <div className="space-y-1.5 rounded-xl border bg-muted/20 p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-ink">
                  <span>ETH Zürich AGENTS.md-Paradox</span>
                  <GlossaryTip id="progressive-disclosure" label="Details" />
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Aufgeblähte Regeldateien (&gt; 100 Zeilen) verschlechtern die Trefferquote und
                  kosten Tokens. Halte Regeln schlank (&lt; 100 Zeilen) und nutze{" "}
                  <strong className="text-foreground">Progressive Disclosure</strong> (
                  <code>_index.md</code> &amp; Skills erst bei Bedarf laden).
                </p>
              </div>

              <div className="space-y-1.5 rounded-xl border bg-muted/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-ink">
                  <span>Smart Zone vs. Dumb Zone</span>
                  <span className="inline-flex items-center gap-1">
                    <GlossaryTip id="context-rot-smart-zone" label="Context Rot" />
                    <GlossaryTip id="rpi-workflow" label="RPI?" />
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Ab ~40 % Kontext-Füllstand setzt{" "}
                  <strong className="text-foreground">Context Rot</strong> ein. Trenne lange
                  Aufgaben per <strong className="text-foreground">RPI</strong> (
                  <em>Research → Plan → Implement</em>) und sichere Ergebnisse in einen frischen
                  Chat.
                </p>
              </div>

              <div className="space-y-1.5 rounded-xl border bg-muted/20 p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-ink">
                  <span>Soft Rules vs. Hard Gates</span>
                  <GlossaryTip id="stop-hook" label="Stop-Hook" />
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Prompt- und <code>AGENTS.md</code>-Regeln bleiben probabilistisch. Verlässliche
                  Qualität entsteht erst durch{" "}
                  <strong className="text-foreground">deterministische Gates</strong>: Stop-Hooks,
                  Typcheck/Tests &amp; MCP (<code>verify_claim</code>).
                </p>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Embedded Context Window Animatic (decoupled from Gate 2 unlock) */}
      <ContextWindowAnimatic spec={contextWindowSpec} />

      {/* Collapsible Tool Translation Matrix */}
      <Accordion type="single" collapsible className="rounded-2xl border bg-card px-5">
        <AccordionItem value="tool-matrix" className="border-none">
          <AccordionTrigger className="font-display text-sm font-semibold">
            Übersetzungsmatrix „Konzept → Dein Tool“ (alle {TOOL_TRANSLATION_MATRIX.length} Ziel-Tools entlang der 5 Ebenen)
          </AccordionTrigger>
          <AccordionContent className="pb-4">
            <ToolTranslationMatrix activeToolMode={toolMode} stageFolders={stageFolders} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
