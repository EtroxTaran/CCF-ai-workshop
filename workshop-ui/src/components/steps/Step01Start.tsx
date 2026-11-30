import { useState } from "react";
import {
  ArrowRight,
  Building2,
  Clock,
  Code2,
  Compass,
  Download,
  ExternalLink,
  FileText,
  FolderArchive,
  HelpCircle,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { StageBackdrop } from "@/components/StageBackdrop";
import { AudioGuideChip } from "@/components/guidance/AudioGuideChip";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { GoalToolMatrixChooser } from "@/components/guidance/GoalToolMatrixChooser";
import { WEB_CHAT_LINKS, REPO_ZIP_URL } from "@/components/guidance/HelpFaqSheet";
import { HeroBeforeAfterAnimatic } from "@/components/guidance/HeroBeforeAfterAnimatic";
import { ToolHotspotGuide } from "@/components/guidance/ToolHotspotGuide";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GOAL_LABELS } from "@/data/goalTracks";
import {
  buildAllArticlesMarkdown,
  buildStarterBundleMarkdown,
  downloadCorpusBundle,
  downloadMarkdownFile,
} from "@/lib/exportCorpusMd";
import type {
  CorpusSearchIndex,
  GoalId,
  GoalTrackSpec,
  PhaseItem,
  ToolMode,
  WorkshopDataset,
} from "@/types/workshop";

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

export interface Step01StartProps {
  data: WorkshopDataset;
  moduleId: string;
  goalTracks: GoalTrackSpec[];
  goalId: GoalId;
  toolMode: ToolMode;
  durationPreset: "self" | number;
  setDurationPreset: (p: "self" | number) => void;
  durationLabel: string;
  isSelfPaced: boolean;
  scaledPhases: PhaseItem[];
  ahaMinutesTotal: number;
  praxisMinutesTotal: number;
  stageFolders: { stufe1: string; stufe2: string; stufe3: string };
  unitPlural: string;
  unitSlug: string;
  dataBadgeLabel: string;
  dataKpiLabel: string;
  onboardingDone: boolean;
  tourBannerDismissed: boolean;
  onDismissTourBanner: () => void;
  onStartTour: () => void;
  onSelectGoal: (id: GoalId) => void;
  onSelectToolMode: (m: ToolMode) => void;
  onContinueToMethods: () => void;
  onOpenHelp: () => void;
  ensureCorpusIndex: () => Promise<CorpusSearchIndex>;
}

export function Step01Start({
  data,
  moduleId,
  goalTracks,
  goalId,
  toolMode,
  durationPreset,
  setDurationPreset,
  durationLabel,
  isSelfPaced,
  scaledPhases,
  ahaMinutesTotal,
  praxisMinutesTotal,
  stageFolders,
  unitPlural,
  unitSlug,
  dataBadgeLabel,
  dataKpiLabel,
  onboardingDone,
  tourBannerDismissed,
  onDismissTourBanner,
  onStartTour,
  onSelectGoal,
  onSelectToolMode,
  onContinueToMethods,
  onOpenHelp,
  ensureCorpusIndex,
}: Step01StartProps) {
  const [matrixViewMode, setMatrixViewMode] = useState<"focus" | "all">("focus");
  const [showWebCliHelp, setShowWebCliHelp] = useState(false);
  const isL1 = data.level !== "L2" && data.level !== "L3";
  const activeToolSpec = data.toolModes.find((m) => m.id === toolMode) || data.toolModes[0];
  const activeGoalTrack = goalTracks.find((g) => g.id === goalId) || goalTracks[0];

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Compact Hero at <1024px so GoalToolMatrixChooser sits near the fold; full Keynote split on lg+ */}
      <section className="stage-atmosphere relative overflow-hidden rounded-3xl border border-[#232B20] bg-[#0B0F0A] p-4 text-[#F2F4EE] shadow-xl sm:p-6 lg:p-8">
        <StageBackdrop className="absolute -right-24 -top-20 h-[360px] w-[360px] opacity-65" />
        <div className="relative z-10 grid gap-5 lg:grid-cols-12 lg:items-center lg:gap-6">
          <div className="space-y-2.5 lg:col-span-7 lg:space-y-4">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#A9C23F]/35 bg-[#A9C23F]/15 px-3 py-1 text-xs font-semibold text-[#A9C23F]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>
                {data.meta.level || "L1"} · {durationLabel} ·{" "}
                <span className="whitespace-nowrap">{dataBadgeLabel}</span>
              </span>
            </div>

            <h1 className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-4xl">
              Vom ungefilterten Chat zum{" "}
              <span className="text-[#A9C23F]">verlässlichen KI-System.</span>
            </h1>

            <p className="editorial-measure line-clamp-2 text-xs leading-relaxed text-[#D3DACD] sm:text-sm lg:line-clamp-none lg:text-base">
              {data.meta.subtitle ||
                "Erlebe in 4 klaren Schritten, wie aus vagen Antworten belegte Ergebnisse werden."}
            </p>

            {/* Compact KPI row */}
            <div className="grid grid-cols-4 gap-1.5 pt-0.5 sm:gap-2.5 lg:pt-1">
              {[
                {
                  val: durationLabel,
                  lbl: isSelfPaced ? "Eigenes Tempo" : "Zeit-Format",
                },
                {
                  val: `${data.starterArticles.length}`,
                  lbl: `Fokus-${unitPlural}`,
                },
                {
                  val: `${data.vaultArticles.length}`,
                  lbl: dataKpiLabel,
                },
                { val: "0", lbl: "Vertraulich" },
              ].map((kpi) => (
                <div
                  key={kpi.lbl}
                  className="rounded-xl border border-white/10 bg-white/[0.04] p-2 lg:p-2.5"
                >
                  <div className="num-tabular truncate font-display text-sm font-extrabold text-[#A9C23F] sm:text-base lg:text-xl">
                    {kpi.val}
                  </div>
                  <div className="mt-0.5 truncate text-[10px] leading-snug text-[#9FA998] lg:text-[11px]">
                    {kpi.lbl}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:col-span-5 lg:block">
            <HeroBeforeAfterAnimatic
              spec={data.animatics?.heroBeforeAfter}
              articleCount={data.vaultArticles.length}
            />
          </div>
        </div>
      </section>

      {/* Non-ambushing explicit Orientation Tour trigger + AudioGuide */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <AudioGuideChip
          clipId="step-01"
          moduleId={moduleId}
          audioGuides={data.audioGuides}
          toolMode={toolMode}
        />

        {!onboardingDone && !tourBannerDismissed && (
          <div className="flex items-center gap-1.5 rounded-xl border border-brand-lime/50 bg-secondary/35 px-3 py-1.5 text-xs">
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-brand-ink"
            >
              <Compass className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
              <span>30-Sekunden-Orientierung starten</span>
            </button>
            <button
              type="button"
              aria-label="Orientierungs-Hinweis ausblenden"
              onClick={onDismissTourBanner}
              className="rounded-md p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 1-Click Quick-Switch to Finance-Praxis L2 when viewing L1, and back to L1 when viewing L2 */}
      {isL1 ? (
        <div
          data-testid="l2-quick-switch"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-lime/55 bg-secondary/30 p-4 sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="lime" className="gap-1 font-mono text-[11px]">
                <Building2 className="h-3 w-3" />
                <span>L2 · Finance-Praxis</span>
              </Badge>
              <span className="font-display text-sm font-bold text-foreground">
                Finance-Praxis: Kernbank 2026 (L2)
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Direkt in die 12 synthetischen Projekt-, SLA-, Budget- &amp; Runbook-Dokumente
              wechseln (SEPA, RTO/RPO, Anonymisierung &amp; Vault-Lint).
            </p>
          </div>
          <a
            href={`#/m/context-engineering-projekt?goal=${encodeURIComponent(goalId)}`}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90"
          >
            <span>Zu Kernbank 2026 (L2)</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      ) : (
        <div
          data-testid="l1-quick-switch"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-lime/45 bg-secondary/25 p-4 sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="gap-1 font-mono text-[11px]">
                <span>L1 · Grundlagen-Modul</span>
              </Badge>
              <span className="font-display text-sm font-bold text-foreground">
                Tierwelt &amp; Ökosysteme (L1)
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Zurück zum kompakten Einstiegsmodul mit 68 öffentlichen Wissensartikeln — gewähltes
              Werkzeug und Zeit-Format bleiben erhalten.
            </p>
          </div>
          <a
            href={`#/?goal=${encodeURIComponent(goalId)}`}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border bg-card px-3.5 text-xs font-semibold text-foreground shadow-sm hover:bg-muted"
          >
            <span>Zurück zu Tierwelt (L1)</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {/* Live-Workshop Focus vs All 4x4 Paths Toggle + Dual-Axis Goal x Tool Matrix */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-brand-ink" />
            <span className="font-semibold text-foreground">Ansicht:</span>
            <span className="text-muted-foreground">
              {matrixViewMode === "focus"
                ? `Live-Fokus auf ${GOAL_LABELS[goalId]} × ${activeToolSpec.shortLabel}`
                : "Alle 16 Ziel × Werkzeug-Kombinationen im Überblick"}
            </span>
          </div>
          <div
            role="group"
            aria-label="Matrix-Ansicht wählen"
            className="inline-flex rounded-lg border bg-muted p-0.5"
          >
            <button
              type="button"
              aria-pressed={matrixViewMode === "focus"}
              onClick={() => setMatrixViewMode("focus")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                matrixViewMode === "focus"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Live-Workshop (Fokus)
            </button>
            <button
              type="button"
              aria-pressed={matrixViewMode === "all"}
              onClick={() => setMatrixViewMode("all")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors ${
                matrixViewMode === "all"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid className="h-3 w-3" />
              <span>Alle 4×4 Pfade</span>
            </button>
          </div>
        </div>

        <GoalToolMatrixChooser
          goalTracks={goalTracks}
          selectedGoalId={goalId}
          onSelectGoal={onSelectGoal}
          toolModes={data.toolModes}
          selectedToolMode={toolMode}
          onSelectToolMode={onSelectToolMode}
          onContinue={onContinueToMethods}
          moduleTitle={data.meta.title}
        />

        {matrixViewMode === "focus" ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-lime/40 bg-secondary/25 px-4 py-2.5 text-xs">
            <div className="min-w-0">
              <strong className="text-foreground">Aktiver Fokus-Pfad: </strong>
              <span className="text-muted-foreground">
                {activeGoalTrack.shortLabel} ({activeGoalTrack.badge}) mit{" "}
                <strong className="text-foreground">{activeToolSpec.label}</strong> —{" "}
                {activeToolSpec.examples.slice(0, 3).join(", ")}.
              </span>
            </div>
            <Badge variant="lime" className="shrink-0 text-[10px]">
              {activeGoalTrack.steps.length} Schritte in Schritt 04
            </Badge>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border bg-card p-4 text-xs">
            <div className="mb-2.5 font-display text-sm font-bold text-foreground">
              Alle 4 × 4 Ziel-Werkzeug-Pfade (1 Klick zum Auswählen)
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {goalTracks.map((g) => (
                <div key={g.id} className="space-y-1.5 rounded-xl border bg-muted/20 p-3">
                  <div className="font-display text-xs font-bold text-foreground">
                    {g.shortLabel}
                  </div>
                  <div className="space-y-1">
                    {data.toolModes.map((tm) => {
                      const isCurrent = g.id === goalId && tm.id === toolMode;
                      return (
                        <button
                          key={`${g.id}-${tm.id}`}
                          type="button"
                          onClick={() => {
                            onSelectGoal(g.id);
                            onSelectToolMode(tm.id);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg border px-2 py-1 text-left text-[11px] transition-colors ${
                            isCurrent
                              ? "border-brand-lime bg-secondary/70 font-semibold text-foreground"
                              : "bg-card text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <span>{tm.shortLabel}</span>
                          <span className="font-mono text-[10px] text-brand-ink">
                            {isCurrent ? "Aktiv" : "Wählen"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Compact Before/After Animatic on mobile/tablet (<lg) below Matrix so Matrix stays near fold */}
      <div className="lg:hidden">
        <Accordion type="single" collapsible className="rounded-2xl border bg-[#0B0F0A] px-4 text-[#F2F4EE]">
          <AccordionItem value="hero-animatic" className="border-none">
            <AccordionTrigger className="font-display text-xs font-semibold text-[#A9C23F]">
              Vorher / Nachher Live-Vergleich ansehen (Ohne vs. Mit Regeln)
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <HeroBeforeAfterAnimatic
                spec={data.animatics?.heroBeforeAfter}
                articleCount={data.vaultArticles.length}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Visibly Surfaced Zeit-Format Preset Selector + Scaled Schedule */}
      <section className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <Clock className="h-3.5 w-3.5" />
            <span>Zeit-Format wählen</span>
          </div>
          <span className="text-xs text-muted-foreground">
            {isSelfPaced
              ? "Eigenes Tempo (alle Schritte ohne Zeitdruck)"
              : `${durationLabel} · ${ahaMinutesTotal} Min. Aha-Kern + ${praxisMinutesTotal} Min. Ziel-Labor`}
          </span>
        </div>

        <div
          role="group"
          aria-label="Zeit-Format"
          data-testid="duration-preset-bar"
          className="flex flex-wrap items-center gap-1.5"
        >
          {([...(data.durationPresets || [30, 45, 60, 90]), "self"] as const).map((preset) => {
            const active = preset === durationPreset;
            const label = preset === "self" ? "Selbstlernen" : `${preset} Min.`;
            return (
              <button
                key={String(preset)}
                type="button"
                aria-pressed={active}
                onClick={() => setDurationPreset(preset)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-brand-lime bg-secondary/70 font-semibold text-foreground shadow-sm"
                    : "bg-muted/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <Accordion type="single" collapsible className="border-t pt-2">
          <AccordionItem value="schedule" className="border-none">
            <AccordionTrigger className="py-1.5 font-display text-xs font-semibold text-foreground">
              Ablaufplan ansehen ({scaledPhases.length} Phasen · {durationLabel})
            </AccordionTrigger>
            <AccordionContent className="pt-2">
              <div className="divide-y">
                {scaledPhases.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-3">
                        {!isSelfPaced && (
                          <span className="num-tabular font-mono text-xs font-semibold text-brand-ink">
                            {p.timeRange}
                          </span>
                        )}
                        <span className="text-sm font-semibold">
                          {p.number}. {p.title}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {p.modeCues[toolMode] || p.modeCues.agent}
                      </div>
                    </div>
                    <Badge variant="outline" className="w-fit shrink-0 text-[11px]">
                      {p.durationMin} Min.
                    </Badge>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* Mode-Specific Quick Start */}
      {toolMode === "web" && (
        <section className="space-y-3 rounded-2xl border border-brand-lime/40 bg-secondary/25 p-4 sm:p-5">
          <div className="space-y-0.5">
            <div className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              Schritt 1b · Kostenlosen KI-Chat im 2. Browser-Tab öffnen
            </div>
            <p className="text-xs text-muted-foreground">
              Lasse diese Workshop-Seite offen und öffne genau einen Chat im zweiten Tab
              (kostenloser Account genügt):
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {WEB_CHAT_LINKS.map((chat) => (
              <a
                key={chat.name}
                href={chat.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl border bg-card px-3 py-2.5 text-xs transition-colors hover:border-brand-lime hover:bg-secondary/40"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-foreground">{chat.name}</div>
                  <div className="text-[11px] text-muted-foreground">{chat.note}</div>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
              </a>
            ))}
          </div>
        </section>
      )}

      {toolMode === "desktop" && (
        <section className="space-y-3 rounded-2xl border border-brand-lime/40 bg-secondary/25 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                <span>Ohne Terminal starten · Ordner, Projects &amp; Gems</span>
                <GlossaryTip id="git-zip" label="Git vs. ZIP?" />
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                <strong className="text-foreground">Claude Cowork:</strong> ZIP herunterladen,
                entpacken (Windows: Rechtsklick → „Alle extrahieren…“) und danach z. B.{" "}
                <code>{stageFolders.stufe2}/</code> als Ordner öffnen.{" "}
                <strong className="text-foreground">
                  Langdock Assistants / ChatGPT &amp; Claude Projects / Gemini Gems:
                </strong>{" "}
                Lade „Alle {data.vaultArticles.length} {unitPlural} (.md)“ in den Knowledge Folder
                hoch — die passenden Regeln zum Kopieren folgen in Schritt 02 und 03.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={data.meta.zipUrl || REPO_ZIP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90"
              >
                <FolderArchive className="h-3.5 w-3.5" />
                <span>Alle Ordner (.zip)</span>
              </a>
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
                <span>
                  Alle {data.vaultArticles.length} {unitPlural} (.md)
                </span>
              </Button>
            </div>
          </div>
        </section>
      )}

      {toolMode === "ide" && (
        <section className="space-y-3 rounded-2xl border border-brand-lime/40 bg-secondary/25 p-4 sm:p-5">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <Code2 className="h-3.5 w-3.5" />
              <span>
                IDE &amp; Editor · Google Antigravity / Cursor / Windsurf / VS Code Copilot
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {stageFolders.stufe2 === stageFolders.stufe3 ? (
                <>
                  Öffne direkt den Modul-Ordner <code>{stageFolders.stufe2}/</code> als eigenes
                  Workspace-Fenster,
                </>
              ) : (
                <>
                  Öffne immer einen einzelnen Stufen-Ordner (z. B.{" "}
                  <code>{stageFolders.stufe2}/</code> oder <code>{stageFolders.stufe3}/</code>)
                  direkt als Workspace-Fenster,
                </>
              )}{" "}
              damit lokale <code>AGENTS.md</code>, <code>.agents/skills/</code> und lokale
              MCP-Konfigs sauber isoliert greifen. Im Chat referenzierst du Dateien gezielt (
              <code>@</code> in Antigravity/Cursor/Windsurf, <code>#file:</code> in VS Code
              Copilot).
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card/80 px-3 py-2">
            <div className="min-w-0 space-y-0.5 text-xs">
              <div>
                <code className="font-mono font-semibold text-foreground">
                  code {stageFolders.stufe3}
                </code>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Voraussetzung: Repository geklont oder als ZIP entpackt (über „Alle Ordner
                (.zip)“ bzw. Hilfe → Schnellstart).
              </p>
            </div>
            <CopyButton
              text={`code ${stageFolders.stufe3}`}
              label="code-Befehl kopieren"
              variant="outline"
            />
          </div>
        </section>
      )}

      {toolMode === "agent" && (
        <section className="space-y-3 rounded-2xl border border-brand-lime/40 bg-secondary/25 p-4 sm:p-5">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <Terminal className="h-3.5 w-3.5" />
              <span>Code-Agent · Claude Code / Codex CLI / Gemini CLI / OpenCode</span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Klone das Repository, wechsle direkt in <code>{stageFolders.stufe3}/</code>
              {stageFolders.stufe2 !== stageFolders.stufe3 && (
                <>
                  {" "}
                  (bzw. für Stufe 2 in <code>{stageFolders.stufe2}/</code>)
                </>
              )}{" "}
              und prüfe bei Bedarf die lokalen MCP-Tools (<code>search_vault</code>,{" "}
              <code>verify_claim</code>).
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card/80 px-3 py-2">
            <code className="wrap-safe font-mono text-xs text-foreground">
              {`git clone ${data.meta.repoUrl} && cd CCF-ai-workshop/${stageFolders.stufe3}`}
            </code>
            <CopyButton
              text={`git clone ${data.meta.repoUrl} && cd CCF-ai-workshop/${stageFolders.stufe3}`}
              label="Befehl kopieren"
              variant="outline"
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            MCP-Tipp: Im Root oder in <code>{stageFolders.stufe3}/</code> sind{" "}
            <code>.mcp.json</code>, <code>opencode.json</code>, <code>.gemini/settings.json</code>{" "}
            und <code>.codex/config.toml</code> bereits vorkonfiguriert (global via{" "}
            <code>{data.mcpConfigs.setupCommand}</code>).
          </p>
        </section>
      )}

      {toolMode !== "agent" && toolMode !== "ide" && (
        <section className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                <FileText className="h-3.5 w-3.5" />
                <span>Was ist eigentlich eine .md-Datei?</span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                <code>.md</code> steht für <strong className="text-foreground">Markdown</strong> —
                ganz normaler Text mit <code>#</code>-Überschriften. Du musst die Datei auf deinem
                PC <strong className="text-foreground">nicht öffnen</strong>: Klicke in ChatGPT,
                Claude, Gemini oder Copilot auf <strong>„+“</strong> / Büroklammer (📎) und lade
                sie direkt hoch — oder nutze einfach unsere{" "}
                <strong className="text-foreground">„Kompakt-Paket kopieren“</strong>-Buttons.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="default"
                onClick={() =>
                  downloadMarkdownFile(
                    `fokus-korpus-${data.starterArticles.length}-${unitSlug}.md`,
                    buildStarterBundleMarkdown(data.starterArticles, data.meta.title),
                    `${data.starterArticles.length} Fokus-${unitPlural} (.md) heruntergeladen — einfach per + / 📎 im Chat hochladen!`
                  )
                }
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
                data-testid="download-clean-corpus-btn"
                onClick={async () => {
                  const idx = await ensureCorpusIndex();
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
              <Button type="button" size="sm" variant="outline" onClick={onOpenHelp}>
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Alle Begriffe &amp; FAQ öffnen</span>
              </Button>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            <strong>Hinweis für Firmen-Chats:</strong> M365 Copilot begrenzt direkte Chat-Eingaben
            oft auf ca. <strong>4.000 Zeichen</strong> (nutze dafür unseren{" "}
            <strong>M365-Safe ≤ 3.800 Z.</strong>-Modus in Schritt 02–04) und Datei-Uploads je nach
            Kontext auf ca. <strong>30.000 Zeichen</strong>. ChatGPT zitiert bei einer einzigen
            großen Sammeldatei oft nur den Dateinamen — hier helfen Fokus-Pakete oder getrennte{" "}
            <code>=== slug.md ===</code>-Köpfe. Das reine Wissens-Paket enthält keinerlei{" "}
            <code>.bat</code>/<code>.sh</code>-Skripte.
          </p>
          <AudioGuideChip
            clipId="what-is-markdown"
            moduleId={moduleId}
            audioGuides={data.audioGuides}
            toolMode={toolMode}
          />
        </section>
      )}

      {toolMode === "web" && !showWebCliHelp && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-3 text-xs">
          <span className="text-muted-foreground">
            Kein eigenes KI-Abo? Alle 4 Web-Chat-Hubs oben bieten kostenlose Einstiege — und der
            Faktenprüfer in Schritt 04 läuft komplett lokal im Browser.
          </span>
          <button
            type="button"
            data-testid="web-dev-toggle"
            onClick={() => setShowWebCliHelp(true)}
            className="shrink-0 rounded-lg border bg-muted/40 px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-muted"
          >
            Entwickler- &amp; CLI-Optionen (OpenCode/Git/MCP) anzeigen
          </button>
        </div>
      )}

      {(toolMode === "agent" || (toolMode === "web" && showWebCliHelp)) && (
        <div className="space-y-2">
          {toolMode === "web" && (
            <div className="flex justify-end">
              <button
                type="button"
                data-testid="web-dev-toggle"
                onClick={() => setShowWebCliHelp(false)}
                className="rounded-lg border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
              >
                Entwickler- &amp; CLI-Optionen ausblenden
              </button>
            </div>
          )}
          <Accordion
            type="single"
            collapsible
            data-testid="free-help-accordion"
            className="rounded-2xl border bg-card px-5"
          >
          <AccordionItem value="opencode" className="border-none">
            <AccordionTrigger className="font-display text-sm font-semibold">
              <span className="flex flex-wrap items-center gap-2 text-left">
                <span>{data.openCodeHelp.title}</span>
                {toolMode === "web" && (
                  <Badge variant="lime" className="text-[10px]">
                    Kostenlos starten
                  </Badge>
                )}
              </span>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 pb-4 text-xs leading-relaxed">
              <p className="text-muted-foreground">{data.openCodeHelp.summary}</p>
              <ol className="list-decimal space-y-1.5 pl-4 text-foreground">
                {data.openCodeHelp.steps.map((st, i) => (
                  <li key={i}>{renderInlineRichText(st)}</li>
                ))}
              </ol>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/40 p-3">
                <code className="font-mono text-xs text-foreground">
                  {data.openCodeHelp.commandSnippet}
                </code>
                <CopyButton text={data.openCodeHelp.commandSnippet} label="Befehl kopieren" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/40 p-3">
                <code className="wrap-safe font-mono text-xs text-foreground">
                  {data.mcpConfigs.setupCommand}
                </code>
                <CopyButton text={data.mcpConfigs.setupCommand} label="MCP-Setup kopieren" />
              </div>
              <p className="text-[11px] text-muted-foreground">{data.openCodeHelp.note}</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        </div>
      )}

      <ToolHotspotGuide
        toolMode={toolMode}
        spec={data.animatics?.toolHotspots}
        articleCount={data.vaultArticles.length}
        stageFolders={stageFolders}
      />
    </div>
  );
}
