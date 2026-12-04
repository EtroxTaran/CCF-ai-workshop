import { useState } from "react";
import {
  ArrowRight,
  Code2,
  Compass,
  Download,
  ExternalLink,
  FileText,
  FolderArchive,
  HelpCircle,
  Network,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { ObsidianKnowledgeGraph } from "@/components/ObsidianKnowledgeGraph";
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
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { getTrackStepLabels } from "@/data/goalTracks";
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
  onJumpToGoalLab: () => void;
  onOpenHelp: () => void;
  ensureCorpusIndex: () => Promise<CorpusSearchIndex>;
}

export function Step01Start({
  data,
  moduleId,
  goalTracks,
  goalId,
  toolMode,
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
  onJumpToGoalLab,
  onOpenHelp,
  ensureCorpusIndex,
}: Step01StartProps) {
  const [showWebCliHelp, setShowWebCliHelp] = useState(false);
  const isL1 = data.level !== "L2" && data.level !== "L3";
  const isLargeCorpus = data.vaultArticles.length > 20;
  const activeToolSpec = data.toolModes.find((m) => m.id === toolMode) || data.toolModes[0];
  const activeGoalTrack = goalTracks.find((g) => g.id === goalId) || goalTracks[0];
  const trackLabels = getTrackStepLabels(goalId);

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
                {data.meta.level || "L1"} · Eigenes Tempo ·{" "}
                <span className="whitespace-nowrap">{dataBadgeLabel}</span>
              </span>
            </div>

            <h1 className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-4xl">
              {isL1 ? (
                <>
                  Tierwelt &amp; Ökosysteme:{" "}
                  <span className="text-[#A9C23F]">
                    Vom ungefilterten Chat zum verlässlichen KI-System.
                  </span>
                </>
              ) : (
                <>
                  {data.meta.title}:{" "}
                  <span className="text-[#A9C23F]">
                    Kontext, Leitplanken &amp; Belege in der Praxis.
                  </span>
                </>
              )}
            </h1>

            <p className="editorial-measure line-clamp-2 text-xs leading-relaxed text-[#D3DACD] sm:text-sm lg:line-clamp-none lg:text-base">
              {data.meta.subtitle ||
                "Erlebe in 4 klaren Schritten, wie aus vagen Antworten belegte Ergebnisse werden."}
            </p>

            {/* Compact KPI row (no truncation at 1107px) */}
            <div className="grid grid-cols-2 gap-1.5 pt-0.5 sm:gap-2.5 xl:grid-cols-4 lg:pt-1">
              {[
                {
                  val: "4 Schritte",
                  lbl: "Eigenes Tempo",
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
                  className="min-w-0 rounded-xl border border-white/10 bg-white/[0.04] p-2 lg:p-2.5"
                >
                  <div className="num-tabular font-display text-sm font-extrabold leading-tight text-[#A9C23F] sm:text-base lg:text-lg">
                    {kpi.val}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-tight text-[#9FA998]">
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

      {/* FB-006: Crystal-clear Step 01 Orientation Box */}
      <section
        data-testid="step01-orientation"
        className="space-y-2 rounded-2xl border border-brand-lime/55 bg-secondary/35 p-4"
      >
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
          <span>Schritt 01 von 4 · Vorbereitung (hier noch kein Prompt nötig)</span>
          <GlossaryTip id="workshop-levels" label="L1 / L2?" />
        </div>
        <ol className="grid gap-2 text-xs text-foreground sm:grid-cols-3">
          <li className="rounded-xl border bg-card/85 px-3 py-2">
            <strong className="font-mono text-brand-ink">1.</strong>{" "}
            <strong>Ziel wählen</strong> — passt deine eigenen Kapitel 02, 03 &amp; 04 an.
          </li>
          <li className="rounded-xl border bg-card/85 px-3 py-2">
            <strong className="font-mono text-brand-ink">2.</strong>{" "}
            <strong>Werkzeug wählen</strong> —{" "}
            {toolMode === "web"
              ? "im Web-Chat einfach deinen Chat im 2. Tab öffnen."
              : toolMode === "desktop"
                ? "Projektordner oder Chat-Projekt öffnen."
                : toolMode === "ide"
                  ? "Übungsordner im Editor öffnen."
                  : "Terminal im Übungsordner starten."}
          </li>
          <li className="rounded-xl border bg-card/85 px-3 py-2">
            <strong className="font-mono text-brand-ink">3.</strong>{" "}
            <strong>Weiter zu {trackLabels.step02.label}</strong> — dort startet deine erste echte
            Übung.
          </li>
        </ol>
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

      {/* Dual-Axis Goal x Tool Matrix + Plain-Language Confirmation Strip + FB-017 Direct Goal Jump */}
      <div className="space-y-3">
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

        <div className="space-y-2.5 rounded-2xl border border-brand-lime/45 bg-secondary/25 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <strong className="text-foreground">Deine aktuelle Auswahl: </strong>
              <span className="text-muted-foreground">
                {activeGoalTrack.shortLabel} ({activeGoalTrack.badge}) mit{" "}
                <strong className="text-foreground">{activeToolSpec.label}</strong> —{" "}
                {activeToolSpec.examples.slice(0, 3).join(", ")}.
              </span>
            </div>
            <Badge variant="lime" className="shrink-0 text-[10px]">
              3 volle Kapitel (02 · 03 · 04)
            </Badge>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-lime/25 pt-2.5">
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              {goalId === "prompting" ? (
                <>
                  Dein Pfad startet mit <strong>{trackLabels.step02.label}</strong> →{" "}
                  <strong>{trackLabels.step03.label}</strong> →{" "}
                  <strong>Schritt 04 (4.1–4.4)</strong>.
                </>
              ) : (
                <>
                  Dein eigener Deep-Dive-Pfad „
                  <strong className="text-foreground">{activeGoalTrack.shortLabel}</strong>“ startet
                  direkt in <strong>{trackLabels.step02.label}</strong> →{" "}
                  <strong>{trackLabels.step03.label}</strong> →{" "}
                  <strong>Feinschliff, Sicherheit, Hausregel &amp; Faktenprüfer (4.1–4.4)</strong>.
                </>
              )}
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="btn-jump-goal-lab"
              onClick={onJumpToGoalLab}
              className="shrink-0 text-xs"
            >
              <span>
                {goalId === "prompting"
                  ? `Grundlagen schon bekannt? Direkt zu Schritt 04`
                  : `Direkt zu Feinschliff, Sicherheit & Check (4.1–4.4)`}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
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

      {/* Collapsible Usability & Obsidian Quick-Guide */}
      <Accordion
        type="single"
        collapsible
        data-testid="step1-usability-guide"
        className="rounded-2xl border bg-card px-4 sm:px-5"
      >
        <AccordionItem value="usability-guide" className="border-none">
          <AccordionTrigger className="py-3 font-display text-xs font-semibold text-foreground sm:text-sm">
            <span className="flex flex-wrap items-center gap-2 text-left">
              <Compass className="h-4 w-4 shrink-0 text-brand-ink" />
              <span>Kurz-Guide: So arbeitest du im Workshop &amp; im Obsidian-Reader (4 Tipps)</span>
            </span>
          </AccordionTrigger>
          <AccordionContent className="grid gap-2.5 pb-4 text-xs sm:grid-cols-2">
            <div className="rounded-xl border bg-muted/25 p-3">
              <div className="font-bold text-foreground">1 · Split-Screen &amp; eigenes Tempo</div>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                Lasse diese Seite links offen und dein KI-Werkzeug rechts daneben — oder teste
                ohne eigenes Konto direkt im lokalen Labor (Kapitel 4.4). Dein Fortschritt wird
                lokal im Browser gespeichert.
              </p>
            </div>
            <div className="rounded-xl border bg-muted/25 p-3">
              <div className="font-bold text-foreground">2 · Weg A &amp; „+ Neuer Chat“</div>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                Wissensdatei (<code>.md</code>) einmal anhängen, bei M365 Copilot ggf.{" "}
                <code>M365-Safe</code> aktivieren — und vor neuen Übungen immer einen frischen Chat
                starten, damit Regeln nicht vergessen werden.
              </p>
            </div>
            <div className="rounded-xl border bg-muted/25 p-3">
              <div className="font-bold text-foreground">3 · Obsidian-Reader (#/vault) nutzen</div>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                Mit Taste <code>/</code> (oder <code>Alt+K</code>) blitzschnell suchen, Seitenleisten für breite Tabellen
                einklappen, rechts zwischen <em>Graph</em> (lokal + Vollbild), <em>Links</em>{" "}
                (Backlinks mit Auszug) und <em>Inhalt</em> (Gliederung) wechseln.
              </p>
            </div>
            <div className="rounded-xl border bg-muted/25 p-3">
              <div className="font-bold text-foreground">4 · 3-Wege-RAG &amp; Qualitäts-Check</div>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                Vergleiche <em>Stichwort</em>, <em>Vektor (%)</em> &amp; <em>Graph</em> live im
                RAG-Pfad oder Kapitel 4.4 und prüfe eigene Entwürfe am Ende über Schritt 4.1–4.3.
              </p>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Mode-Specific Quick Start: Open Numbered 1-2-3 Workflows */}
      {toolMode === "web" && (
        <section className="space-y-4 rounded-2xl border border-brand-lime/40 bg-secondary/25 p-4 sm:p-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <FileText className="h-3.5 w-3.5" />
              <span>Weg A (Standard im Web-Chat) · 1 → 2 → 3</span>
            </div>
            <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
              <li>
                Lasse diese Workshop-Seite im <strong className="text-foreground">1. Tab</strong>{" "}
                offen und öffne genau einen Chat unten im{" "}
                <strong className="text-foreground">2. Browser-Tab</strong> (kostenloser Account
                genügt).
              </li>
              <li>
                Lade einmal die <strong className="text-foreground">.md-Wissensdatei</strong>{" "}
                herunter und hänge sie im Web-Chat über <strong>„+“</strong> / Büroklammer (📎) an.
                Ab Schritt 02 kopierst du dann immer nur noch den klaren, reinen Prompt!
              </li>
              <li>
                Klicke anschließend auf{" "}
                <strong className="text-foreground">„Weiter: {trackLabels.step02.short}“</strong> —
                hier in Schritt 01 brauchst du noch keinen Prompt.
              </li>
            </ol>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card/85 p-3">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              data-testid="download-clean-corpus-btn"
              onClick={async () => {
                const idx = await ensureCorpusIndex();
                downloadCorpusBundle({
                  vaultArticles: data.vaultArticles,
                  corpusIndex: idx,
                  moduleTitle: data.meta.title,
                  indexMd: data.stages[2]?.indexMd,
                  chatRulesTemplate: data.chatRulesTemplate,
                  filename: `alle-${data.vaultArticles.length}-${unitSlug}-wissensbasis.md`,
                });
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {isL1
                  ? `Alle ${data.vaultArticles.length} Artikel laden (~475 KB .md)`
                  : `Alle ${data.vaultArticles.length} Projekt-Dokumente laden (~320 KB .md)`}
              </span>
            </Button>
            {isLargeCorpus && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                data-testid="download-compact-corpus-btn"
                onClick={() =>
                  downloadMarkdownFile(
                    `kompakt-paket-${data.starterArticles.length}-${unitSlug}.md`,
                    buildStarterBundleMarkdown(data.starterArticles, data.meta.title),
                    `Kompakt-Paket (${data.starterArticles.length} ${unitPlural}, .md) heruntergeladen — ideal für M365 Copilot!`
                  )
                }
              >
                <Download className="h-3.5 w-3.5" />
                <span>
                  Kompakt-Paket ({data.starterArticles.length} {unitPlural} · ideal für M365 Copilot)
                </span>
              </Button>
            )}
            <Button type="button" size="sm" variant="outline" onClick={onOpenHelp}>
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Begriffe &amp; FAQ</span>
            </Button>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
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

          <Accordion type="single" collapsible className="rounded-xl border bg-card px-4">
            <AccordionItem value="md-background" className="border-none">
              <AccordionTrigger className="py-2.5 text-xs font-semibold text-foreground">
                Weg B (Fallback ohne Datei-Upload) &amp; Hintergrund: Was ist eine .md-Datei?
              </AccordionTrigger>
              <AccordionContent className="space-y-3 pb-3 text-xs leading-relaxed text-muted-foreground">
                <p>
                  <strong className="text-foreground">
                    Weg B (Fallback ohne Datei-Upload, z. B. manche Firmen-Chats):
                  </strong>{" "}
                  Wenn dein Browser-Chat keine Dateien hochladen darf, findest du ab Schritt 02
                  direkt neben jedem <strong>„Prompt kopieren“</strong>-Button den Zweit-Button{" "}
                  <strong className="text-foreground">„Ohne Upload: Kompakt-Paket“</strong> —
                  damit kopierst du Prompt und kompakte Quelltexte in einem Rutsch.
                </p>
                <p>
                  <code>.md</code> steht für <strong className="text-foreground">Markdown</strong>{" "}
                  — ganz normaler Text mit <code>#</code>-Überschriften. Du musst die Datei auf
                  deinem PC <strong className="text-foreground">nicht öffnen</strong>: Klicke in
                  ChatGPT, Claude, Gemini oder Copilot auf <strong>„+“</strong> / Büroklammer (📎)
                  und lade sie direkt hoch.
                </p>
                <p className="text-[11px]">
                  <strong className="text-foreground">Hinweis für Firmen-Chats:</strong> M365
                  Copilot begrenzt direkte Chat-Eingaben oft auf ca. <strong>4.000 Zeichen</strong>{" "}
                  (nutze bei Weg B unseren <strong>M365-Safe ≤ 3.800 Z.</strong>-Modus in Schritt
                  02–04) und Datei-Uploads je nach Kontext auf ca. <strong>30.000 Zeichen</strong>.
                  ChatGPT zitiert bei einer einzigen großen Sammeldatei oft nur den Dateinamen —
                  hier helfen Fokus-Pakete oder getrennte <code>=== slug.md ===</code>-Köpfe. Das
                  reine Wissens-Paket enthält keinerlei <code>.bat</code>/<code>.sh</code>-Skripte.
                </p>
                <AudioGuideChip
                  clipId="what-is-markdown"
                  moduleId={moduleId}
                  audioGuides={data.audioGuides}
                  toolMode={toolMode}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      )}

      {toolMode === "desktop" && (
        <section className="space-y-3 rounded-2xl border border-brand-lime/40 bg-secondary/25 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
                <span>Desktop &amp; Ordner vorbereiten · 1 → 2 → 3</span>
                <GlossaryTip id="git-zip" label="Git vs. ZIP?" />
              </div>
              <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
                <li>
                  <strong className="text-foreground">Weg A (Claude Cowork / lokaler Ordner):</strong>{" "}
                  „Alle Ordner (.zip)“ laden, entpacken (Windows: Rechtsklick → „Alle
                  extrahieren…“) und z. B. <code>{stageFolders.stufe2}/</code> als Ordner öffnen.
                </li>
                <li>
                  <strong className="text-foreground">
                    Weg B (ChatGPT / Claude Projects oder Gemini Gems):
                  </strong>{" "}
                  „Alle {data.vaultArticles.length} {unitPlural} (.md)“ laden und in den Knowledge
                  Folder hochladen.
                </li>
                <li>
                  Weiter zu <strong className="text-foreground">Schritt 02 &amp; 03</strong> — dort
                  kopierst du bei Bedarf die passenden Projekt-Regeln und startest die Testfragen.
                </li>
              </ol>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={data.meta.zipUrl || REPO_ZIP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-secondary px-3 text-xs font-semibold text-secondary-foreground shadow-sm hover:bg-secondary/80"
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
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  downloadMarkdownFile(
                    `fokus-korpus-${data.starterArticles.length}-${unitSlug}.md`,
                    buildStarterBundleMarkdown(data.starterArticles, data.meta.title),
                    `${data.starterArticles.length} Fokus-${unitPlural} (.md) heruntergeladen — einfach per + / 📎 im Chat hochladen!`
                  )
                }
              >
                <FileText className="h-3.5 w-3.5" />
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

          <Accordion type="single" collapsible className="border-t pt-1">
            <AccordionItem value="md-background" className="border-none">
              <AccordionTrigger className="py-2 text-xs font-semibold text-foreground">
                Hintergrund: Was ist eine .md-Datei? &amp; Hinweise für Firmen-Chats
              </AccordionTrigger>
              <AccordionContent className="space-y-3 pb-1 text-xs leading-relaxed text-muted-foreground">
                <p>
                  <code>.md</code> steht für <strong className="text-foreground">Markdown</strong>{" "}
                  — ganz normaler Text mit <code>#</code>-Überschriften. Du musst die Datei auf
                  deinem PC <strong className="text-foreground">nicht öffnen</strong>: Lade sie
                  einfach in den Knowledge Folder oder per <strong>„+“</strong> / Büroklammer (📎)
                  in deinen Chat hoch.
                </p>
                <AudioGuideChip
                  clipId="what-is-markdown"
                  moduleId={moduleId}
                  audioGuides={data.audioGuides}
                  toolMode={toolMode}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      )}

      {toolMode === "ide" && (
        <section className="space-y-3 rounded-2xl border border-brand-lime/40 bg-secondary/25 p-4 sm:p-5">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <Code2 className="h-3.5 w-3.5" />
              <span>IDE &amp; Editor vorbereiten · 1 → 2 → 3</span>
              <GlossaryTip id="workspace-rules-skills" label="Workspace-Regeln?" />
            </div>
            <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
              <li>
                Repository klonen oder als ZIP entpacken (über „Hilfe → Schnellstart &amp; .md“).
              </li>
              <li>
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
                damit lokale <code>AGENTS.md</code>, <code>.agents/skills/</code> und MCP sauber
                isoliert greifen.
              </li>
              <li>
                Weiter zu <strong className="text-foreground">Schritt 02</strong> — im Editor-Chat
                referenzierst du Dateien gezielt per <code>@</code> (Antigravity/Cursor/Windsurf)
                bzw. <code>#file:</code> (VS Code Copilot).
              </li>
            </ol>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card/80 px-3 py-2">
            <code className="font-mono text-xs font-semibold text-foreground">
              code {stageFolders.stufe3}
            </code>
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
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              <Terminal className="h-3.5 w-3.5" />
              <span>Code-Agent im Terminal vorbereiten · 1 → 2 → 3</span>
              <GlossaryTip id="workspace-rules-skills" label="AGENTS.md & Skills?" />
              <GlossaryTip id="opencode" label="OpenCode?" />
            </div>
            <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
              <li>
                Klone das Repository und wechsle direkt in <code>{stageFolders.stufe3}/</code>
                {stageFolders.stufe2 !== stageFolders.stufe3 && (
                  <>
                    {" "}
                    (bzw. für Stufe 2 ohne MCP in <code>{stageFolders.stufe2}/</code>)
                  </>
                )}
                .
              </li>
              <li>
                Starte deinen CLI-Agenten (z. B. <code>claude</code>, <code>codex</code>,{" "}
                <code>gemini</code> oder kostenlos per <code>opencode</code> + OpenRouter).
              </li>
              <li>
                Weiter zu <strong className="text-foreground">Schritt 02 &amp; 03</strong> —
                prüfe im Terminal die geladenen Regeln sowie in Stufe 3 die MCP-Tools{" "}
                <code>search_vault</code> und <code>verify_claim</code>.
              </li>
            </ol>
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
          <Accordion type="single" collapsible className="rounded-xl border bg-card px-4">
            <AccordionItem value="mcp-tip" className="border-none">
              <AccordionTrigger className="py-2.5 text-xs font-semibold text-foreground">
                Hintergrund: Vorkonfigurierte MCP-Dateien &amp; globales Setup
              </AccordionTrigger>
              <AccordionContent className="space-y-2 pb-3 text-xs leading-relaxed text-muted-foreground">
                <p>
                  Im Root oder in <code>{stageFolders.stufe3}/</code> sind <code>.mcp.json</code>,{" "}
                  <code>opencode.json</code>, <code>.gemini/settings.json</code> und{" "}
                  <code>.codex/config.toml</code> bereits vorkonfiguriert.
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 p-2.5">
                  <code className="wrap-safe font-mono text-[11px] text-foreground">
                    {data.mcpConfigs.setupCommand}
                  </code>
                  <CopyButton text={data.mcpConfigs.setupCommand} label="MCP-Setup kopieren" />
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      )}

      {/* FB-026 + FB-031: Expandable MD-Wiki & Knowledge Graph Preview + 1-Click Obsidian Reader */}
      {data.vaultArticles.length > 0 && (
        <div
          data-testid="step1-wiki-preview"
          className="rounded-2xl border border-brand-lime/40 bg-card px-4 sm:px-5"
        >
          <Accordion type="single" collapsible>
            <AccordionItem value="wiki-preview" className="border-none">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <AccordionTrigger className="flex-1 py-3.5 text-left hover:no-underline">
                  <div className="space-y-0.5 pr-3">
                    <div className="flex flex-wrap items-center gap-2 font-display text-sm font-bold text-foreground">
                      <Network className="h-4 w-4 shrink-0 text-brand-ink" />
                      <span>Deine Datenbasis auf einen Blick (MD-Wiki &amp; Wissens-Graph)</span>
                      <Badge variant="lime" className="text-[10px]">
                        {data.vaultArticles.length} {unitPlural}
                      </Badge>
                    </div>
                    <p className="text-xs font-normal text-muted-foreground">
                      Schau dir in 5 Sekunden an, welche Themen und Verknüpfungen in deiner Datenbasis
                      stecken — ohne rohes Markdown durchlesen zu müssen.
                    </p>
                  </div>
                </AccordionTrigger>
                <a
                  href={
                    isL1
                      ? "#/vault"
                      : `#/m/${encodeURIComponent(moduleId)}/vault`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="step1-open-vault-reader"
                  className="mb-2 inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-brand-lime/60 bg-secondary/45 px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-lime hover:bg-secondary sm:mb-0"
                >
                  <span>Im Obsidian-Reader (eigener Tab) öffnen</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
                </a>
              </div>
              <AccordionContent className="pb-4 pt-1">
                <ObsidianKnowledgeGraph
                  articles={data.vaultArticles}
                  vaultIndexMarkdown={data.stages[2]?.indexMd}
                  taxonomy={data.taxonomy}
                  unitLabel={unitPlural}
                  moduleId={moduleId}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      )}

      {toolMode === "web" && !showWebCliHelp && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-3 text-xs">
          <span className="text-muted-foreground">
            Kein eigenes KI-Abo? Alle 4 Web-Chat-Links im Abschnitt „Weg A (Standard im Web-Chat)“
            bieten kostenlose Einstiege — und der Faktenprüfer in Schritt 04 läuft komplett lokal im
            Browser.
          </span>
          <HintTooltip content="Nur für Entwickler mit Terminal/Git gedacht. Wenn du im Web-Chat (ChatGPT, Claude, Gemini, Copilot) arbeitest, brauchst du diesen Bereich nicht.">
            <button
              type="button"
              data-testid="web-dev-toggle"
              onClick={() => setShowWebCliHelp(true)}
              className="shrink-0 rounded-lg border bg-muted/40 px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-muted"
            >
              Entwickler- &amp; CLI-Optionen (OpenCode/Git/MCP) anzeigen
            </button>
          </HintTooltip>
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
