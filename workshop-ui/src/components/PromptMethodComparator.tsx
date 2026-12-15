import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { M365SafeToggle } from "@/components/guidance/M365SafeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import {
  compactToCharLimit,
  compactToM365Limit,
  MAX_SAFE_CLIPBOARD_CHARS,
} from "@/lib/compactPacks";
import { useM365CompactMode } from "@/hooks/useWorkshopState";
import type { ExpressPackage, PromptMethod, ToolMode } from "@/types/workshop";

interface PromptMethodComparatorProps {
  task: string;
  methods: PromptMethod[];
  toolMode: ToolMode;
  noUploadMode?: boolean;
  expressPackage: ExpressPackage;
  stage1Folder?: string;
  onCopyPrompt?: () => void;
}

const ANATOMY_KEYS = [
  "Context",
  "Objective",
  "Style",
  "Tone",
  "Audience",
  "Response",
  "Beispiel 1",
  "Beispiel 2",
  "Aufgabe",
  "Role",
  "Instructions",
  "Steps",
  "End Goal",
  "Narrowing",
];

function matchComponentKey(line: string): string | null {
  for (const key of ANATOMY_KEYS) {
    if (line.startsWith(`${key}:`)) return key;
  }
  return null;
}

const SHORT_TAB_LABELS: Record<string, { title: string; sub: string }> = {
  "zero-shot": { title: "1 · Zero-Shot", sub: "Baseline" },
  costar: { title: "2 · CO-STAR", sub: "Business" },
  "few-shot": { title: "3 · Few-Shot", sub: "Schema" },
  "risen-cot": { title: "4 · RISEN + CoT", sub: "Analyse" },
};

export function PromptMethodComparator({
  task,
  methods,
  toolMode,
  noUploadMode = false,
  expressPackage,
  stage1Folder = "stufe-1-chaos",
  onCopyPrompt,
}: PromptMethodComparatorProps) {
  const prefersReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(methods[1]?.id || methods[0]?.id);
  const [showAdvancedMethods, setShowAdvancedMethods] = useState<boolean>(false);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [pinnedPart, setPinnedPart] = useState<string | null>(null);
  const [m365Compact, setM365Compact] = useM365CompactMode();
  const [methodsMarked, setMethodsMarked] = useState<boolean>(false);

  const markExplored = () => {
    setMethodsMarked(true);
    onCopyPrompt?.();
  };

  const active = useMemo(
    () => methods.find((m) => m.id === selectedId) || methods[0],
    [methods, selectedId]
  );

  const effectivePrompt = active.prompt;

  // Prompt ALWAYS at the very top of the copied bundle!
  // Bei Zero-Shot bewusst neutral ohne strikte Guardrails, damit der Aha-Effekt im Vergleich funktioniert.
  const compactBundle = useMemo(() => {
    const raw =
      active.id === "zero-shot"
        ? `${effectivePrompt}\n\n---\nHINTERGRUNDTEXTE:\n\n${expressPackage.content}`
        : expressPackage.promptHeaderTemplate
            .replace("{{PROMPT}}", effectivePrompt)
            .replace("{{TEXTS}}", expressPackage.content);
    return m365Compact
      ? compactToM365Limit(raw)
      : compactToCharLimit(raw, MAX_SAFE_CLIPBOARD_CHARS);
  }, [expressPackage, active.id, effectivePrompt, m365Compact]);

  const activeHighlight = pinnedPart ?? hoveredPart;
  const promptLines = useMemo(() => effectivePrompt.split("\n"), [effectivePrompt]);

  function isLineHighlighted(line: string, key: string | null): boolean {
    if (!activeHighlight) return false;
    const normPart = activeHighlight.toLowerCase();
    if (key && normPart.includes(key.toLowerCase())) return true;
    if (normPart.includes("beispiele") && (key === "Beispiel 1" || key === "Beispiel 2")) return true;
    if (normPart.includes("cot") && (key === "Steps" || line.toLowerCase().includes("schritt"))) return true;
    if (normPart.includes("aufgabe")) return key === "Aufgabe" || promptLines.length === 1;
    return false;
  }

  function isTargetLineHighlighted(line: string): boolean {
    if (!activeHighlight) return false;
    const normPart = activeHighlight.toLowerCase();
    const normLine = line.toLowerCase();
    if (normPart.includes("response") || normPart.includes("format") || normPart.includes("schema")) {
      return normLine.includes("|") || normLine.includes("•") || normLine.includes("quelle") || normLine.includes(".md");
    }
    if (normPart.includes("narrowing") || normPart.includes("regel") || normPart.includes("lücke")) {
      return normLine.includes("[nicht in quelle]") || normLine.includes("fehlt");
    }
    if (normPart.includes("context") || normPart.includes("objective") || normPart.includes("goal")) {
      return normLine.includes(".md");
    }
    if (normPart.includes("beispiel")) {
      return normLine.includes("|") || /\d/.test(normLine);
    }
    return true;
  }

  const structuredLines = useMemo(
    () => active.structuredComparison.excerpt.split("\n").filter(Boolean),
    [active.structuredComparison.excerpt]
  );

  const visibleMethods = useMemo(() => {
    if (showAdvancedMethods) return methods;
    const basics = methods.filter((m) => m.id === "zero-shot" || m.id === "costar");
    return basics.length > 0 ? basics : methods.slice(0, 2);
  }, [methods, showAdvancedMethods]);

  const approxCharsLabel = `~${Math.max(100, Math.round(compactBundle.length / 100) * 100).toLocaleString("de-DE")} Zeichen`;

  return (
    <div className="space-y-4">
      {/* Shared Benchmark Task + M365 Safe Switch if Web */}
      <div className="flex flex-col gap-3 rounded-2xl border bg-secondary/35 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              Test-Frage ({toolMode === "web" && noUploadMode ? "Kompakt-Paket" : `${expressPackage.sources.length} Quellen`})
            </div>
            <p className="text-sm font-semibold leading-snug text-foreground sm:text-base">
              „{task}“
            </p>
          </div>
          {toolMode === "web" && (
            <M365SafeToggle
              active={m365Compact}
              onToggle={() => setM365Compact(!m365Compact)}
              className="py-1"
            />
          )}
          {toolMode !== "web" && (
            <span className="rounded-md border bg-card px-2 py-1 font-mono text-[11px] text-muted-foreground">
              Ordner: {stage1Folder}/
            </span>
          )}
        </div>
      </div>

      {/* Method Switcher (Default: Zero-Shot vs CO-STAR; Advanced Few-Shot/RISEN optional) */}
      <div className="space-y-2">
        <div
          role="group"
          aria-label="Prompt-Methode wählen"
          className={`grid gap-1.5 rounded-xl border bg-muted/60 p-1.5 ${
            visibleMethods.length <= 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"
          }`}
        >
          {visibleMethods.map((m) => {
            const isActive = m.id === active.id;
            const short = SHORT_TAB_LABELS[m.id] || { title: m.name, sub: m.badge };
            const methodTip =
              m.id === "zero-shot"
                ? "Ohne Vorgaben: direkte Frage — schnell, aber oft vage und ohne Quellenbeleg."
                : m.id === "costar"
                  ? "CO-STAR: klare 6-Punkte-Struktur (Kontext, Ziel, Stil, Ton, Zielgruppe, Format)."
                  : m.id === "few-shot"
                    ? "Few-Shot: zeigt 2 Musterbeispiele vorab für festes Tabellen-/Datenformat."
                    : "RISEN + Chain-of-Thought: Rolle, Schritte, Endziel und strikte Grenzen.";
            return (
              <HintTooltip key={m.id} content={methodTip}>
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setSelectedId(m.id);
                    setHoveredPart(null);
                    setPinnedPart(null);
                    markExplored();
                  }}
                  className={`relative min-w-0 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors sm:text-sm ${
                    isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="prompt-method-pill"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      className="absolute inset-0 rounded-lg bg-card shadow-sm ring-1 ring-border"
                    />
                  )}
                  <span className="relative z-10 block font-semibold leading-tight">
                    {short.title}
                  </span>
                  <span className="relative z-10 mt-0.5 block text-[11px] text-muted-foreground">
                    {short.sub}
                  </span>
                </button>
              </HintTooltip>
            );
          })}
        </div>

        {methods.length > 2 && (
          <div className="flex justify-end">
            <button
              type="button"
              data-testid="step2-more-methods-toggle"
              onClick={() => {
                if (showAdvancedMethods && (selectedId === "few-shot" || selectedId === "risen-cot")) {
                  setSelectedId(methods[1]?.id || methods[0]?.id);
                }
                setShowAdvancedMethods((v) => !v);
              }}
              className="text-xs font-semibold text-brand-ink hover:underline"
            >
              {showAdvancedMethods
                ? "Nur Basis-Vergleich (Zero-Shot & CO-STAR) zeigen"
                : "+ Weitere Methoden zur Vertiefung (Few-Shot, RISEN + CoT)"}
            </button>
          </div>
        )}
      </div>

      {/* Method Card (immediate synchronous swap so controls never detach during exit animations) */}
      <div
        key={active.id}
        className="card-elevated overflow-hidden rounded-2xl border bg-card"
      >
          {/* Method Header + 3 Actions */}
          <div className="space-y-3 border-b p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold">{active.name}</h3>
                  <Badge variant="secondary">{active.badge}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{active.bestFor}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CopyButton
                  text={effectivePrompt}
                  label="Prompt kopieren"
                  toastMessage={`${active.name} (reiner Prompt) in Zwischenablage kopiert`}
                  variant={noUploadMode ? "outline" : "accent"}
                  data-testid="step2-copy-prompt-btn"
                  onCopy={markExplored}
                />
                <CopyButton
                  text={compactBundle}
                  label={`Ohne Upload: Kompakt-Paket (${approxCharsLabel})`}
                  toastMessage={`Prompt + Kompakt-Texte (${active.name}) kopiert`}
                  variant={noUploadMode ? "accent" : "outline"}
                  data-testid="step2-copy-bundle-btn"
                  onCopy={markExplored}
                />
                <Button
                  type="button"
                  size="sm"
                  variant={methodsMarked ? "secondary" : "outline"}
                  data-testid="mark-methods-explored-btn"
                  onClick={markExplored}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>
                    {methodsMarked ? "Methoden geprüft" : "Methoden & Vergleich geprüft"}
                  </span>
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-muted-foreground">
                Bausteine (klicken/fahren zeigt Wirkung in der Ziel-Struktur):
              </span>
              {active.components.map((comp) => {
                const isPinned = pinnedPart === comp;
                const isHot = activeHighlight === comp;
                return (
                  <button
                    key={comp}
                    type="button"
                    aria-pressed={isPinned}
                    onMouseEnter={() => setHoveredPart(comp)}
                    onMouseLeave={() => setHoveredPart(null)}
                    onClick={() => {
                      setPinnedPart((prev) => (prev === comp ? null : comp));
                      markExplored();
                    }}
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                      isHot
                        ? "border-brand-lime bg-brand-lime font-semibold text-brand-obsidian"
                        : "bg-muted/60 text-foreground hover:bg-secondary"
                    }`}
                  >
                    {comp}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Formatted Structural Prompt Canvas */}
          <div className="bg-muted/25 p-5">
            <div className="space-y-1.5 rounded-xl border bg-card p-4 font-mono text-xs leading-relaxed sm:text-[13px]">
              {promptLines.map((line, i) => {
                if (!line.trim()) return <div key={i} className="h-2" />;
                const key = matchComponentKey(line);
                const hot = isLineHighlighted(line, key);
                const rest = key ? line.slice(key.length + 1).trimStart() : line;
                return (
                  <div
                    key={i}
                    className={`wrap-safe rounded-md px-2 py-1 transition-colors ${
                      hot ? "bg-secondary ring-1 ring-brand-lime/70" : ""
                    }`}
                  >
                    {key ? (
                      <>
                        <span className="mr-2 inline-block rounded bg-secondary px-1.5 py-0.5 font-semibold text-brand-ink">
                          {key}:
                        </span>
                        <span className="whitespace-pre-wrap text-foreground">{rest}</span>
                      </>
                    ) : (
                      <span className="whitespace-pre-wrap text-foreground">{line}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Strength / Risk Summary */}
          <div className="grid gap-4 border-t bg-muted/15 px-5 py-3.5 text-sm md:grid-cols-2">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <span className="font-semibold">Stärke: </span>
                <span className="text-muted-foreground">{active.strength}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <span className="font-semibold">Grenze: </span>
                <span className="text-muted-foreground">{active.risk}</span>
              </div>
            </div>
          </div>

          {/* Side-by-Side Output Comparison: Unstrukturierter Fließtext vs. Saubere Ziel-Struktur */}
          <div className="space-y-3 border-t p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-brand-ink">
                <Sparkles className="h-3.5 w-3.5" />
                Ausgabe-Vergleich: Unstrukturierter Fließtext vs. Saubere Ziel-Struktur
              </div>
              {activeHighlight && (
                <span className="rounded-full bg-brand-lime px-2 py-0.5 font-mono text-[10px] font-bold text-brand-obsidian">
                  Fokus: {activeHighlight}
                </span>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* Left: Unstrukturierter Fließtext */}
              <div className="space-y-2.5 rounded-xl border border-rose-300/60 bg-rose-50/50 p-4 text-xs dark:border-rose-500/30 dark:bg-rose-500/10">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-rose-800 dark:text-rose-300">
                    Unstrukturierter Fließtext
                  </span>
                  <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-800 dark:text-rose-200">
                    {active.unstructuredComparison.label}
                  </span>
                </div>
                <p className="leading-relaxed text-foreground/90">
                  {active.unstructuredComparison.excerpt}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {active.unstructuredComparison.issues.map((issue) => (
                    <span
                      key={issue}
                      className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-800 dark:bg-rose-500/20 dark:text-rose-300"
                    >
                      {issue}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right: Saubere Ziel-Struktur with animated line mapping */}
              <div
                className={`space-y-2.5 rounded-xl border p-4 text-xs ${
                  active.id === "zero-shot"
                    ? "border-amber-400/60 bg-amber-50/40 dark:border-amber-500/35 dark:bg-amber-500/10"
                    : "border-[#A9C23F]/60 bg-secondary/30"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`font-semibold ${
                      active.id === "zero-shot"
                        ? "text-amber-900 dark:text-amber-200"
                        : "text-brand-ink"
                    }`}
                  >
                    {active.id === "zero-shot" ? "Ohne Ziel-Struktur (Baseline)" : "Saubere Ziel-Struktur"}
                  </span>
                  <Badge
                    variant={active.id === "zero-shot" ? "warning" : "lime"}
                    className="font-mono text-[10px]"
                  >
                    {active.structuredComparison.formatTag}
                  </Badge>
                </div>
                <div className="text-[11px] font-medium text-muted-foreground">
                  {active.structuredComparison.label}
                </div>
                <div className="space-y-1 rounded-lg border bg-card p-2.5 font-mono text-[11px] leading-relaxed">
                  {structuredLines.map((line, idx) => {
                    const mapped = isTargetLineHighlighted(line);
                    return (
                      <motion.div
                        key={`${active.id}-${idx}`}
                        animate={
                          mapped && !prefersReduced
                            ? { x: [0, 3, 0] }
                            : { x: 0 }
                        }
                        transition={{ duration: prefersReduced ? 0 : 0.25 }}
                        className={`wrap-safe rounded px-1.5 py-0.5 transition-colors ${
                          mapped
                            ? "bg-secondary/90 ring-1 ring-brand-lime/70 font-medium text-foreground"
                            : "text-foreground/85"
                        }`}
                      >
                        {line}
                      </motion.div>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {active.structuredComparison.highlights.map((hl) => {
                    const isZeroMetric = /^0\s/i.test(hl.trim());
                    const isNegativeOrBaseline = active.id === "zero-shot" || isZeroMetric;
                    return (
                      <span
                        key={hl}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isZeroMetric
                            ? "bg-rose-500/15 text-rose-800 dark:text-rose-300"
                            : isNegativeOrBaseline
                              ? "bg-amber-500/15 text-amber-900 dark:text-amber-200"
                              : "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                        }`}
                      >
                        {isZeroMetric ? "✗" : isNegativeOrBaseline ? "–" : "✓"} {hl}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
}
