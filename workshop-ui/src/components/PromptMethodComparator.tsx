import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Download, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { M365SafeToggle } from "@/components/guidance/M365SafeToggle";
import { WebChatWorkflowPlayer } from "@/components/guidance/WalkthroughPlayers";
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
  compactToM365Limit,
  MAX_SAFE_CLIPBOARD_CHARS,
} from "@/lib/compactPacks";
import { downloadMarkdownFile } from "@/lib/exportCorpusMd";
import { useM365CompactMode } from "@/hooks/useWorkshopState";
import type { ExpressPackage, PromptMethod, ToolMode } from "@/types/workshop";

interface PromptMethodComparatorProps {
  task: string;
  methods: PromptMethod[];
  toolMode: ToolMode;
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
  expressPackage,
  stage1Folder = "stufe-1-chaos",
  onCopyPrompt,
}: PromptMethodComparatorProps) {
  const prefersReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(methods[1]?.id || methods[0]?.id);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [pinnedPart, setPinnedPart] = useState<string | null>(null);
  const [reverseBooster, setReverseBooster] = useState<boolean>(false);
  const [m365Compact, setM365Compact] = useM365CompactMode();
  const [methodsMarked, setMethodsMarked] = useState<boolean>(false);

  const markExplored = () => {
    setMethodsMarked(true);
    onCopyPrompt?.();
  };

  const REVERSE_PROMPT_PREFLIGHT =
    "Stelle mir zuerst 5 gezielte Rückfragen zu Ziel, Zielgruppe, fehlenden Kennzahlen und Ausgabeformat, bevor du die eigentliche Antwort schreibst.";

  const active = useMemo(
    () => methods.find((m) => m.id === selectedId) || methods[0],
    [methods, selectedId]
  );

  const effectivePrompt = useMemo(
    () => (reverseBooster ? `${REVERSE_PROMPT_PREFLIGHT}\n\n${active.prompt}` : active.prompt),
    [reverseBooster, active.prompt]
  );

  // Prompt ALWAYS at the very top of the copied bundle!
  // Bei Zero-Shot bewusst neutral ohne strikte Guardrails, damit der Aha-Effekt im Vergleich funktioniert.
  const compactBundle = useMemo(() => {
    const raw =
      active.id === "zero-shot" && !reverseBooster
        ? `${effectivePrompt}\n\n---\nHINTERGRUNDTEXTE:\n\n${expressPackage.content}`
        : expressPackage.promptHeaderTemplate
            .replace("{{PROMPT}}", effectivePrompt)
            .replace("{{TEXTS}}", expressPackage.content);
    return m365Compact
      ? compactToM365Limit(raw)
      : compactToCharLimit(raw, MAX_SAFE_CLIPBOARD_CHARS);
  }, [expressPackage, active.id, effectivePrompt, reverseBooster, m365Compact]);

  function downloadTextsMd() {
    const mdContent = [
      `# ${expressPackage.title}`,
      "",
      `Quellen: ${expressPackage.sources.map((s) => `(${s})`).join(", ")}`,
      "",
      expressPackage.content,
    ].join("\n");
    downloadMarkdownFile(
      "methoden-kompakt-texte.md",
      mdContent,
      `${expressPackage.sources.length} Kompakt-Texte (.md) heruntergeladen`
    );
    markExplored();
  }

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

  const approxCharsLabel = `~${Math.max(100, Math.round(compactBundle.length / 100) * 100).toLocaleString("de-DE")} Zeichen`;

  return (
    <div className="space-y-5">
      {/* Mode-aware guidance */}
      <div className="space-y-2 rounded-2xl border border-brand-lime/40 bg-secondary/45 px-4 py-3 text-xs leading-relaxed text-foreground">
        {toolMode === "web" ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong className="text-brand-ink">Web-Chat Kurzanleitung: </strong>
                <strong>Weg A (Standard):</strong> Hänge die <code>.md</code>-Datei einmal per{" "}
                <strong>+</strong> / 📎 an und klicke dann nur noch auf{" "}
                <strong>„Prompt kopieren“</strong>. <strong>Weg B (ohne Upload):</strong> Nutze{" "}
                <strong>„Ohne Upload: Kompakt-Paket ({approxCharsLabel})“</strong> mit allen{" "}
                {expressPackage.sources.length} Kurztexten.
              </div>
              <M365SafeToggle
                active={m365Compact}
                onToggle={() => setM365Compact(!m365Compact)}
                className="py-1"
              />
            </div>
            <Accordion type="single" collapsible className="border-t border-brand-lime/25 pt-1">
              <AccordionItem value="m365-note" className="border-none">
                <AccordionTrigger className="py-1.5 text-[11px] font-semibold text-foreground">
                  Hintergrund: Hinweise für M365 Copilot &amp; ChatGPT-Uploads
                </AccordionTrigger>
                <AccordionContent className="pb-1 text-[11px] text-muted-foreground">
                  M365 Copilot schneidet Chat-Eingaben oft ab ~4.000 Zeichen (bzw. ~30.000 Z. je
                  Datei-Kontext) — aktiviere dafür <strong>M365-Safe (≤ 3.800 Z.)</strong>. Bei
                  großen Sammel-Uploads zitiert ChatGPT teils nur den Sammel-Dateinamen statt
                  einzelner <code>(datei.md)</code>-Blöcke; unsere Kompakt-Pakete halten die{" "}
                  <code>=== slug.md ===</code>-Köpfe sauber getrennt.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </>
        ) : toolMode === "desktop" ? (
          <>
            <strong className="text-brand-ink">Desktop &amp; Projects Hinweis: </strong>
            Du kannst entweder den Ordner <code>{stage1Folder}/</code> direkt öffnen oder per{" "}
            <strong>„Nur Prompt“</strong> /{" "}
            <strong>„{expressPackage.sources.length} Kompakt-Texte (.md)“</strong> testen.
          </>
        ) : toolMode === "ide" ? (
          <>
            <strong className="text-brand-ink">IDE &amp; Editor Hinweis: </strong>
            Öffne <code>{stage1Folder}/</code> in Google Antigravity, Cursor, Windsurf oder VS Code
            und referenziere Dateien gezielt (<code>@</code> in Antigravity/Cursor/Windsurf,{" "}
            <code>#file:</code> in VS Code Copilot) oder lade das kompakte Testpaket als{" "}
            <code>.md</code>.
          </>
        ) : (
          <>
            <strong className="text-brand-ink">CLI Code-Agent Hinweis: </strong>
            Kopiere per <strong>„Nur Prompt“</strong> direkt in deine CLI im Ordner{" "}
            <code>{stage1Folder}/</code> oder lade das kompakte Testpaket als <code>.md</code>.
          </>
        )}
      </div>

      {/* Shared Benchmark Task + Source Tags */}
      <div className="flex flex-col gap-3 rounded-2xl border bg-secondary/40 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <span>1 Aufgabe · 4 Schreibweisen im Test</span>
              <GlossaryTip id="prompt" label="Prompt?" />
              <GlossaryTip id="halluzination" label="Halluzination?" />
            </div>
            <p className="text-sm font-semibold leading-snug text-foreground sm:text-base">
              „{task}“
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-medium text-muted-foreground">Enthaltene Quellen:</span>
          {expressPackage.sources.map((src) => (
            <span
              key={src}
              className="rounded-md border bg-card px-2 py-0.5 font-mono text-[11px] text-brand-ink"
            >
              ({src})
            </span>
          ))}
        </div>
      </div>

      <WebChatWorkflowPlayer
        toolMode={toolMode}
        sourceCount={expressPackage.sources.length}
        approxCharsLabel={approxCharsLabel}
        sampleSources={expressPackage.sources.slice(0, 2)}
      />

      {/* 4-Method Segmented Switcher */}
      <div
        role="group"
        aria-label="Prompt-Methode wählen"
        className="grid grid-cols-2 gap-1.5 rounded-xl border bg-muted/60 p-1.5 sm:grid-cols-4"
      >
        {methods.map((m) => {
          const isActive = m.id === active.id;
          const short = SHORT_TAB_LABELS[m.id] || { title: m.name, sub: m.badge };
          const methodTip =
            m.id === "zero-shot"
              ? "Ohne Vorgaben oder Beispiele: Direkte Frage an die KI — schnell, aber oft vage und anfällig für erfundene Details."
              : m.id === "costar"
                ? "CO-STAR (Context, Objective, Style, Tone, Audience, Response): Klare 6-Punkte-Struktur für präzise, zielgruppengerechte Texte."
                : m.id === "few-shot"
                  ? "Few-Shot: Zeigt der KI 1–2 konkrete Musterbeispiele vorab, damit Format, Ton und Quellenangabe exakt nachgebaut werden."
                  : "RISEN + Schritt-für-Schritt (Chain-of-Thought): Gibt Rolle, Schritte, Endziel und Leitplanken vor — ideal für komplexe Prüfungen.";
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
                <span className="relative z-10 block font-semibold leading-tight">{short.title}</span>
                <span className="relative z-10 mt-0.5 block text-[11px] text-muted-foreground">
                  {short.sub}
                </span>
              </button>
            </HintTooltip>
          );
        })}
      </div>

      {/* Reverse Prompting 1-Click Quick-Start Booster */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-lime/45 bg-secondary/35 px-4 py-3 text-xs">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 font-semibold text-foreground">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
            <span>Reverse Prompting: „Stelle mir zuerst 5 Fragen“</span>
            <Badge variant="lime" className="text-[10px]">
              2026 Quick-Start Booster
            </Badge>
            <GlossaryTip id="reverse-prompting" label="Reverse Prompting?" />
          </div>
          <p className="text-[11px] text-muted-foreground">
            Statt vage Annahmen der KI zu akzeptieren: Lasse dir vor der Antwort 5 gezielte
            Klärungsfragen stellen — kombinierbar mit CO-STAR, Few-Shot &amp; RISEN.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <HintTooltip content="Stellt dem gewählten Prompt automatisch die Anweisung voran, dir zuerst 5 Rückfragen zu stellen, bevor die KI antwortet.">
            <button
              type="button"
              aria-pressed={reverseBooster}
              onClick={() => {
                setReverseBooster((prev) => !prev);
                markExplored();
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                reverseBooster
                  ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                  : "bg-card text-foreground hover:bg-muted"
              }`}
            >
              {reverseBooster ? "✓ Im Prompt aktiv" : "+ Voranstellen"}
            </button>
          </HintTooltip>
          <CopyButton
            text={REVERSE_PROMPT_PREFLIGHT}
            label="5-Fragen-Booster kopieren"
            variant="outline"
            onCopy={markExplored}
          />
        </div>
      </div>

      {/* Animated Method Stage */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: prefersReduced ? 0 : 0.16 }}
          className="card-elevated overflow-hidden rounded-2xl border bg-card"
        >
          {/* Method Header + 3 Actions */}
          <div className="space-y-3 border-b p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold">{active.name}</h3>
                  <Badge variant="secondary">{active.badge}</Badge>
                  {(active.id === "zero-shot" ||
                    active.id === "costar" ||
                    active.id === "few-shot" ||
                    active.id === "risen-cot") && (
                    <GlossaryTip id={active.id} label="Methode erklärt" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{active.bestFor}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CopyButton
                  text={effectivePrompt}
                  label="Prompt kopieren"
                  toastMessage={`${active.name} (reiner Prompt) in Zwischenablage kopiert`}
                  variant="secondary"
                  data-testid="step2-copy-prompt-btn"
                  onCopy={markExplored}
                />
                <CopyButton
                  text={compactBundle}
                  label={`Ohne Upload: Kompakt-Paket (${approxCharsLabel})`}
                  toastMessage={`Prompt + Kompakt-Texte (${active.name}) für Weg B kopiert`}
                  variant="outline"
                  data-testid="step2-copy-bundle-btn"
                  onCopy={markExplored}
                />
                <Button type="button" size="sm" variant="outline" onClick={downloadTextsMd}>
                  <Download className="h-3.5 w-3.5" />
                  <span>{expressPackage.sources.length} Kompakt-Texte (.md)</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={methodsMarked ? "secondary" : "outline"}
                  data-testid="mark-methods-explored-btn"
                  onClick={markExplored}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>
                    {methodsMarked
                      ? "Methoden geprüft (Nachweis 2)"
                      : "Methoden & Vergleich geprüft (Nachweis 2)"}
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
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
