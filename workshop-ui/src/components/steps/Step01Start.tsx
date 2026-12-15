import { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Download,
  ExternalLink,
  FolderArchive,
  HelpCircle,
  Network,
  Terminal,
} from "lucide-react";
import { StageBackdrop } from "@/components/StageBackdrop";
import { GoalToolMatrixChooser } from "@/components/guidance/GoalToolMatrixChooser";
import { REPO_ZIP_URL, WEB_CHAT_LINKS } from "@/components/guidance/HelpFaqSheet";
import { TaskCard } from "@/components/participant/TaskCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Switch } from "@/components/ui/switch";
import { getTrackStepLabels } from "@/data/goalTracks";
import { downloadCorpusBundle } from "@/lib/exportCorpusMd";
import type {
  CorpusSearchIndex,
  GoalId,
  GoalTrackSpec,
  ToolMode,
  WorkshopDataset,
} from "@/types/workshop";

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
  noUploadMode?: boolean;
  onToggleNoUploadMode?: (next: boolean) => void;
  // Optional legacy props kept compatible with existing callers
  onboardingDone?: boolean;
  tourBannerDismissed?: boolean;
  onDismissTourBanner?: () => void;
  onStartTour?: () => void;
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
  noUploadMode = false,
  onToggleNoUploadMode,
  onSelectGoal,
  onSelectToolMode,
  onContinueToMethods,
  onJumpToGoalLab,
  onOpenHelp,
  ensureCorpusIndex,
}: Step01StartProps) {
  const [matrixOpen, setMatrixOpen] = useState(false);
  const [downloadingMd, setDownloadingMd] = useState(false);
  const [vaultDrawerOpen, setVaultDrawerOpen] = useState(false);

  const isL1 = data.level === "L1";
  const activeGoal = goalTracks.find((g) => g.id === goalId) || goalTracks[0];
  const activeTool = data.toolModes.find((m) => m.id === toolMode) || data.toolModes[0];
  const trackLabels = getTrackStepLabels(goalId);
  const vaultRouteHash = isL1 ? "#/vault" : `#/m/${moduleId}/vault`;

  async function handleCleanDownload() {
    setDownloadingMd(true);
    try {
      const idx = await ensureCorpusIndex();
      // Step 01 ALWAYS exports a clean knowledge bundle WITHOUT Stage-2 rules or Stage-3 _index
      downloadCorpusBundle({
        vaultArticles: data.vaultArticles,
        corpusIndex: idx,
        moduleTitle: data.meta.title,
        includeIndex: false,
        includeRules: false,
        filename: `alle-${data.vaultArticles.length}-${unitSlug}-wissensbasis.md`,
        description: `Saubere ${data.vaultArticles.length}-${unitPlural}-Wissensbasis (.md, ohne vorwegnehmende Hausregeln) heruntergeladen.`,
      });
    } finally {
      setDownloadingMd(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Compact 1-Screen Hero */}
      <section className="relative overflow-hidden rounded-3xl border bg-card px-5 py-6 sm:px-7 sm:py-7">
        <StageBackdrop className="absolute -right-24 -top-24 h-[320px] w-[320px] opacity-45" />
        <div className="relative space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <span>Schritt 01 von 4 · Vorbereitung</span>
            <Badge variant="outline" className="font-mono text-[10px] font-normal">
              {dataBadgeLabel} · {data.vaultArticles.length} {unitPlural}
            </Badge>
          </div>

          <h1 className="max-w-2xl font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {data.meta.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Du brauchst keine Vorkenntnisse und keine Installation: Standardpfad übernehmen, eine
            Datei laden und sofort in <strong>Schritt 02</strong> erleben, wie gute Regeln
            KI-Fehler stoppen.
          </p>
        </div>
      </section>

      {/* Default Path Bar + Collapsible 5x4 Matrix */}
      <Collapsible open={matrixOpen} onOpenChange={setMatrixOpen}>
        <Card className="border-brand-lime/45 bg-secondary/20">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-ink">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dein aktiver Pfad</span>
                {goalId === "prompting" && toolMode === "web" && (
                  <Badge variant="lime" className="text-[10px]">
                    Empfohlen
                  </Badge>
                )}
              </div>
              <div className="text-sm font-bold text-foreground sm:text-base">
                {activeGoal.shortLabel} · {activeTool.label}
              </div>
              <p className="text-xs text-muted-foreground">
                {activeGoal.outcomeSummary || activeGoal.audienceHint}
              </p>
            </div>

            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-testid="step1-toggle-matrix"
                className="gap-1.5 bg-card"
              >
                <span>{matrixOpen ? "Auswahl schließen" : "Ziel / Werkzeug ändern"}</span>
                {matrixOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
          </CardContent>
        </Card>

        <CollapsibleContent className="pt-3">
          <GoalToolMatrixChooser
            goalTracks={goalTracks}
            selectedGoalId={goalId}
            onSelectGoal={onSelectGoal}
            toolModes={data.toolModes}
            selectedToolMode={toolMode}
            onSelectToolMode={onSelectToolMode}
            moduleTitle={data.meta.title}
          />
        </CollapsibleContent>
      </Collapsible>

      {/* Single Primary Preparation Action */}
      <TaskCard
        eyebrow="Vorbereitung (ca. 2 Minuten)"
        title={
          toolMode === "web"
            ? "Wissensbasis einmal herunterladen & Browser-Chat öffnen"
            : toolMode === "desktop"
              ? "Übungs-Ordner laden oder Knowledge Folder vorbereiten"
              : toolMode === "ide"
                ? `Ordner ${stageFolders.stufe1}/ im Editor öffnen`
                : `Im Terminal direkt in ${stageFolders.stufe1}/ starten`
        }
        goalSummary={`Saubere Ausgangsbasis mit ${data.vaultArticles.length} ${unitPlural} (ohne vorwegnehmende Hausregeln) für „${activeGoal.shortLabel}“.`}
        badgeLabel={activeTool.label}
        badgeVariant="outline"
        copyOrLoadSlot={
          toolMode === "web" ? (
            <div className="space-y-3">
              {onToggleNoUploadMode && (
                <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/25 px-3 py-2">
                  <label
                    htmlFor="step1-noupload-toggle"
                    className="cursor-pointer text-xs font-medium text-foreground"
                  >
                    Mein Chat erlaubt keinen Datei-Upload → fertige Kopier-Pakete nutzen
                  </label>
                  <Switch
                    id="step1-noupload-toggle"
                    data-testid="step1-noupload-switch"
                    checked={noUploadMode}
                    onCheckedChange={onToggleNoUploadMode}
                    aria-label="Kein Datei-Upload möglich — Kopier-Pakete verwenden"
                  />
                </div>
              )}

              {!noUploadMode ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="accent"
                    disabled={downloadingMd}
                    data-testid="download-clean-corpus-btn"
                    onClick={handleCleanDownload}
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>
                      {isL1
                        ? `Alle ${data.vaultArticles.length} Artikel herunterladen (.md)`
                        : `Alle ${data.vaultArticles.length} Projekt-Dokumente herunterladen (.md)`}
                    </span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={onOpenHelp}
                    className="gap-1.5 text-muted-foreground"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Begriffe &amp; FAQ</span>
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Upload-frei aktiv: In Schritt 02 und 03 stehen direkt kopierbare Kompakt-Pakete
                  (Frage + Textauszug in einem Klick) bereit.
                </p>
              )}

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {WEB_CHAT_LINKS.map((chat) => (
                  <a
                    key={chat.name}
                    href={chat.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg border bg-card px-2.5 py-2 text-xs transition-colors hover:border-brand-lime"
                  >
                    <span className="truncate font-semibold text-foreground">{chat.name}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
                  </a>
                ))}
              </div>
            </div>
          ) : toolMode === "desktop" ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="accent"
                disabled={downloadingMd}
                data-testid="download-clean-corpus-btn"
                onClick={handleCleanDownload}
              >
                <Download className="h-3.5 w-3.5" />
                <span>Wissensbasis als .md laden</span>
              </Button>
              <a
                href={REPO_ZIP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-card px-3 text-xs font-semibold hover:bg-muted"
              >
                <FolderArchive className="h-3.5 w-3.5 text-brand-ink" />
                <span>Übungsordner als ZIP laden</span>
              </a>
            </div>
          ) : toolMode === "ide" ? (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-lg border bg-muted/35 px-3 py-1.5 font-mono text-xs">
                <Code2 className="h-3.5 w-3.5 text-brand-ink" />
                <span>{stageFolders.stufe1}/</span>
              </div>
              <a
                href={REPO_ZIP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-card px-3 text-xs font-semibold hover:bg-muted"
              >
                <FolderArchive className="h-3.5 w-3.5 text-brand-ink" />
                <span>ZIP ohne Git laden</span>
              </a>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/35 px-3 py-2 font-mono text-xs">
              <Terminal className="h-3.5 w-3.5 text-brand-ink" />
              <span>cd {stageFolders.stufe1}</span>
            </div>
          )
        }
        actionInstructions={
          toolMode === "web"
            ? noUploadMode
              ? "Öffne deinen bevorzugten Web-Chat im 2. Browser-Tab (Split-Screen links Workshop, rechts Chat). In Schritt 02 kopierst du den kompletten Text + Prompt."
              : "Lasse die Workshop-App links offen und öffne deinen Web-Chat rechts im 2. Browser-Tab. Hänge die heruntergeladene .md-Datei über „+“ / Büroklammer an — danach kopierst du ab Schritt 02 nur noch den Prompt."
            : toolMode === "desktop"
              ? `Öffne entweder die .md-Datei in einem ChatGPT-/Claude-Project bzw. Gemini Gem oder entpacke das ZIP und öffne zuerst ${stageFolders.stufe1}/. Für Stufe 2 und 3 wechselst du später sauber in den nächsten Ordner.`
              : `Öffne ${stageFolders.stufe1}/ isoliert als Workspace oder Arbeitsverzeichnis (so bleiben Stufe-2-Regeln und Stufe-3-MCP noch bewusst außen vor).`
        }
        successCriteria={
          toolMode === "web"
            ? noUploadMode
              ? "Dein Browser-Chat ist im 2. Tab geöffnet und startklar."
              : "Die .md-Datei ist einmal heruntergeladen und in deinem Chat-Tab bereit."
            : `Der Ordner ${stageFolders.stufe1}/ ist in deinem Werkzeug geöffnet.`
        }
      />

      {/* Single compact 3-rule orientation strip */}
      <div
        data-testid="step1-usability-guide"
        className="grid gap-2 rounded-2xl border bg-muted/20 p-3.5 text-xs sm:grid-cols-3"
      >
        <div>
          <strong className="font-mono text-brand-ink">1. Split-Screen:</strong> Workshop links,
          KI rechts (kein Account nötig für Labor `4.4`).
        </div>
        <div>
          <strong className="font-mono text-brand-ink">2. + Neuer Chat:</strong> Vor jeder neuen
          Übung einen frischen Chat öffnen.
        </div>
        <div>
          <strong className="font-mono text-brand-ink">3. Pflicht &amp; Optional:</strong>{" "}
          Schritt 02–03 + `4.1` &amp; `4.3` sind Kern; Rest nach Bedarf.
        </div>
      </div>

      {/* Primary Next CTA + Subtle Quick Jumps */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-5 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="accent"
            size="lg"
            data-testid="btn-start-next"
            onClick={onContinueToMethods}
            className="gap-2"
          >
            <span>Weiter zu Schritt 02 ({trackLabels.step02.short})</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
          <button
            type="button"
            data-testid="btn-jump-goal-lab"
            onClick={onJumpToGoalLab}
            className="text-xs font-semibold text-brand-ink hover:underline"
          >
            Grundlagen schon bekannt? Direkt zu Schritt 04 →
          </button>
        </div>

        <Collapsible open={vaultDrawerOpen} onOpenChange={setVaultDrawerOpen}>
          <CollapsibleTrigger asChild>
            <button
              type="button"
              data-testid="step1-wiki-preview"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <Network className="h-3.5 w-3.5 text-brand-ink" />
              <span>Wissensbasis vorab im Reader ansehen</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${vaultDrawerOpen ? "rotate-180" : ""}`}
              />
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 w-full rounded-xl border bg-muted/20 p-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted-foreground">
                Alle {data.vaultArticles.length} {unitPlural} mit Querverweisen &amp; Graph durchsuchen:
              </span>
              <a
                href={vaultRouteHash}
                data-testid="step1-open-vault-reader"
                className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-2.5 py-1 font-semibold text-brand-ink hover:border-brand-lime"
              >
                <Network className="h-3.5 w-3.5" />
                <span>Obsidian-Workbench öffnen</span>
              </a>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  );
}
