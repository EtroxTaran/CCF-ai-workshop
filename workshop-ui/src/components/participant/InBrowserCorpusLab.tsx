import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Download, FileWarning, GitFork, Link2Off, SearchCheck, ShieldCheck, Wrench } from "lucide-react";
import { lintVault } from "@shared/corpus-engine.mjs";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { McpPacketAnimatic } from "@/components/guidance/McpPacketAnimatic";
import { RagRetrievalComparator } from "@/components/participant/RagRetrievalComparator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { buildAllArticlesMarkdown, downloadMarkdownFile } from "@/lib/exportCorpusMd";
import { offlineSearchVault, offlineVerifyClaim } from "@/lib/offlineSearch";
import { STEP04_TRACK_CONTEXT } from "@/data/step04TrackContext";
import type {
  CorpusSearchIndex,
  EvidenceMatch,
  GoalId,
  ToolMode,
  VerifyClaimResult,
  WorkshopDataset,
} from "@/types/workshop";

const VERIFY_STATUS_LABELS: Record<VerifyClaimResult["status"], string> = {
  belegt: "Belegt",
  teilweise: "Teilweise belegt",
  widerspruch: "Widerspruch",
  nicht_belegt: "Nicht belegt",
};

function parseWikilink(raw: string, fallbackSlug: string, fallbackTitle?: string) {
  const m = String(raw || "").match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/);
  if (m) return { slug: m[1], title: m[2] || fallbackTitle || m[1] };
  return { slug: fallbackSlug, title: fallbackTitle || fallbackSlug };
}

export interface InBrowserCorpusLabProps {
  data: WorkshopDataset;
  corpusIndex: CorpusSearchIndex | null;
  ensureCorpusIndex: () => Promise<CorpusSearchIndex>;
  toolMode: ToolMode;
  unitPlural: string;
  unitSlug: string;
  resetEpoch: number;
  goalId?: GoalId;
  goalLabel?: string;
}

type LintResult = ReturnType<typeof lintVault>;

export function InBrowserCorpusLab({
  data,
  corpusIndex,
  ensureCorpusIndex,
  toolMode,
  unitPlural,
  unitSlug,
  resetEpoch,
  goalId,
  goalLabel,
}: InBrowserCorpusLabProps) {
  const prefersReduced = useReducedMotion();
  const labCtx = goalId ? STEP04_TRACK_CONTEXT[goalId].corpusLab : null;
  const defaultQuery =
    data.labPresets?.defaultQuery ||
    data.labPresets?.searchPresets?.[0] ||
    "Anemonenfische Seeanemonen Symbiose";
  const defaultVerifyClaim =
    data.labPresets?.verifyDefaultClaim ||
    "Eisbärentalg enthält kein Squalen und verhindert dadurch das Gefrieren des Fells.";

  const [labTab, setLabTab] = useState<"search" | "compare" | "verify" | "lint">(
    () => labCtx?.defaultTab ?? "search"
  );
  useEffect(() => {
    if (labCtx?.defaultTab) {
      setLabTab(labCtx.defaultTab);
    }
  }, [goalId, labCtx?.defaultTab]);
  const [mcpQuery, setMcpQuery] = useState(defaultQuery);
  const [mcpResults, setMcpResults] = useState<EvidenceMatch[] | null>(null);
  const [lastSearchedQuery, setLastSearchedQuery] = useState("");
  const [searchEmptyHint, setSearchEmptyHint] = useState(false);
  const [expandedSearchSlugs, setExpandedSearchSlugs] = useState<Record<string, boolean>>({});

  const [verifyClaim, setVerifyClaim] = useState(defaultVerifyClaim);
  const [verifyOutput, setVerifyOutput] = useState<VerifyClaimResult | null>(null);
  const [verifyEmptyHint, setVerifyEmptyHint] = useState(false);
  const [expandedVerifySlugs, setExpandedVerifySlugs] = useState<Record<string, boolean>>({});

  const [lintResult, setLintResult] = useState<LintResult | null>(null);
  const [mcpActiveHop, setMcpActiveHop] = useState<number>(0);
  const pulseTimersRef = useRef<number[]>([]);

  const clearPulseTimers = useCallback(() => {
    for (const id of pulseTimersRef.current) window.clearTimeout(id);
    pulseTimersRef.current = [];
  }, []);

  useEffect(() => () => clearPulseTimers(), [clearPulseTimers]);

  // Clear ephemeral lab outputs when global progress is reset
  useEffect(() => {
    if (resetEpoch === 0) return;
    clearPulseTimers();
    setMcpQuery(defaultQuery);
    setMcpResults(null);
    setLastSearchedQuery("");
    setSearchEmptyHint(false);
    setExpandedSearchSlugs({});
    setVerifyClaim(defaultVerifyClaim);
    setVerifyOutput(null);
    setVerifyEmptyHint(false);
    setExpandedVerifySlugs({});
    setLintResult(null);
    setMcpActiveHop(0);
  }, [clearPulseTimers, defaultQuery, defaultVerifyClaim, resetEpoch]);

  const searchPresets = useMemo(
    () =>
      data.labPresets?.searchPresets || [
        "Anemonenfische Symbiose",
        "Eisbär Talg Squalen",
        "Korallenbleiche Temperatur",
        "Alpenmurmeltier Winterschlaf",
        "Schneeleopard Nationalpark",
      ],
    [data.labPresets?.searchPresets]
  );

  const isNegativeSearchQuery = useCallback(
    (queryText: string) => {
      const norm = queryText.trim().toLowerCase();
      if (!norm) return false;
      if (norm.includes("nationalpark") || norm.includes("krypto-wallet")) return true;
      const last = searchPresets[searchPresets.length - 1];
      return Boolean(last && last.trim().toLowerCase() === norm);
    },
    [searchPresets]
  );

  function animatePipelinePulse() {
    clearPulseTimers();
    if (prefersReduced) {
      setMcpActiveHop(4);
      return;
    }
    setMcpActiveHop(1);
    pulseTimersRef.current = [
      window.setTimeout(() => setMcpActiveHop(2), 160),
      window.setTimeout(() => setMcpActiveHop(3), 320),
      window.setTimeout(() => setMcpActiveHop(4), 480),
      window.setTimeout(() => setMcpActiveHop(0), 1500),
    ];
  }

  async function runOfflineSearch(customQuery?: string) {
    const q = (customQuery ?? mcpQuery).trim();
    if (customQuery !== undefined) setMcpQuery(customQuery);
    setLabTab("search");
    if (!q) {
      setSearchEmptyHint(true);
      setMcpResults(null);
      return;
    }
    setSearchEmptyHint(false);
    setLastSearchedQuery(q);
    animatePipelinePulse();
    const idx = await ensureCorpusIndex();
    setMcpResults(offlineSearchVault(q, data.vaultArticles, data.starterArticles, 5, idx));
  }

  async function runOfflineVerify(customClaim?: string) {
    const c = (customClaim ?? verifyClaim).trim();
    if (customClaim !== undefined) setVerifyClaim(customClaim);
    setLabTab("verify");
    if (!c) {
      setVerifyEmptyHint(true);
      setVerifyOutput(null);
      return;
    }
    setVerifyEmptyHint(false);
    animatePipelinePulse();
    const idx = await ensureCorpusIndex();
    setVerifyOutput(offlineVerifyClaim(c, data.vaultArticles, data.starterArticles, idx));
  }

  async function runLiveVaultLint() {
    setLabTab("lint");
    animatePipelinePulse();
    const idx = await ensureCorpusIndex();
    const articlesInput = data.vaultArticles.map((art) => ({
      ...art,
      body: idx[art.slug] || art.summary || "",
    }));
    setLintResult(lintVault(articlesInput, idx));
  }

  return (
    <div className="space-y-5">
      <McpPacketAnimatic
        activeHop={mcpActiveHop}
        mode={labTab === "lint" || labTab === "verify" ? "verify" : "search"}
        toolMode={toolMode}
        spec={{
          sampleWikilinks:
            data.animatics?.mcpPacket?.sampleWikilinks ||
            data.starterArticles.slice(0, 2).map((a) => `[[${a.slug}]]`),
          ...data.animatics?.mcpPacket,
          sampleQuery:
            mcpQuery.trim() ||
            data.animatics?.mcpPacket?.sampleQuery ||
            data.labPresets?.defaultQuery ||
            "Anemonenfische Symbiose",
        }}
        articleCount={data.vaultArticles.length}
      />

      {/* 100% Client-Side Corpus Search, Claim Verifier & Vault Lint */}
      <div className="space-y-4 rounded-2xl border bg-card p-4 sm:p-6">
        {labCtx && (
          <div
            data-testid="corpus-lab-track-framing"
            className={`rounded-xl border px-3.5 py-2.5 text-xs ${
              labCtx.isCore
                ? "border-brand-lime bg-secondary/45"
                : "border-border bg-muted/25"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={labCtx.isCore ? "lime" : "outline"} className="text-[10px]">
                {labCtx.badgeLabel}
              </Badge>
              {goalLabel && (
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-ink">
                  Pfad: {goalLabel}
                </span>
              )}
            </div>
            <div className="mt-1 font-display text-sm font-bold text-foreground">
              {labCtx.headline}
            </div>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
              {labCtx.purpose}
            </p>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base font-bold text-foreground">
                Live-Suche, Faktenprüfer &amp; Vault-Lint ({data.vaultArticles.length} {unitPlural})
              </h3>
              <GlossaryTip id="vault-lint" label="Vault-Lint?" />
            </div>
            <p className="text-xs text-muted-foreground">
              Läuft komplett hier im Browser — auch ohne eigenes KI-Konto oder Installation.
            </p>
          </div>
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

        {/* Open 1-2-3 Doing Strip */}
        <ol className="grid gap-1.5 rounded-xl border bg-muted/25 p-2.5 text-[11px] text-muted-foreground sm:grid-cols-3">
          <li>
            <strong className="font-mono text-brand-ink">1.</strong>{" "}
            <strong className="text-foreground">Suchen:</strong> Stichwort wählen und passende
            Dokumente inkl. <code>[[Wikilinks]]</code> prüfen.
          </li>
          <li>
            <strong className="font-mono text-brand-ink">2.</strong>{" "}
            <strong className="text-foreground">Faktenprüfer:</strong> Behauptung auf Beleg,
            Widerspruch oder <code>[Nicht in Quelle]</code> testen.
          </li>
          <li>
            <strong className="font-mono text-brand-ink">3.</strong>{" "}
            <strong className="text-foreground">Vault-Lint:</strong> Gesamte Wissensbasis auf
            Widersprüche &amp; verwaiste Artikel scannen.
          </li>
        </ol>

        <Tabs
          value={labTab}
          onValueChange={(v) => setLabTab(v as "search" | "compare" | "verify" | "lint")}
          className="space-y-4"
        >
          <TabsList className="grid h-auto w-full grid-cols-1 gap-1 p-1 sm:inline-flex sm:w-auto sm:flex-wrap">
            <TabsTrigger
              value="search"
              className="justify-start gap-1.5 px-3 py-2 text-xs sm:text-sm"
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" />
              <span>
                Wissensbasis durchsuchen ({data.vaultArticles.length} {unitPlural})
              </span>
              {toolMode === "agent" && (
                <code className="hidden text-[11px] opacity-70 sm:inline">
                  {data.animatics?.mcpPacket?.searchToolName || "search_vault"}
                </code>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="compare"
              data-testid="lab-tab-compare"
              className="justify-start gap-1.5 px-3 py-2 text-xs sm:text-sm"
            >
              <GitFork className="h-3.5 w-3.5 shrink-0" />
              <span>3-Wege-RAG: Suche · Vektor · Graph</span>
            </TabsTrigger>
            <TabsTrigger
              value="verify"
              className="justify-start gap-1.5 px-3 py-2 text-xs sm:text-sm"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Fakten prüfen</span>
              {toolMode === "agent" && (
                <code className="hidden text-[11px] opacity-70 sm:inline">
                  {data.animatics?.mcpPacket?.verifyToolName || "verify_claim"}
                </code>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="lint"
              className="justify-start gap-1.5 px-3 py-2 text-xs sm:text-sm"
            >
              <SearchCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Vault-Lint</span>
              {toolMode === "agent" && (
                <code className="hidden text-[11px] opacity-70 sm:inline">lint_vault</code>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-4">
            <form
              toolname="corpus_search_articles"
              tooldescription={`Durchsucht alle ${data.vaultArticles.length} ${unitPlural} nach Stichwörtern.`}
              onSubmit={(e) => {
                e.preventDefault();
                runOfflineSearch();
              }}
              className="flex flex-col gap-2 sm:flex-row"
            >
              <Input
                name="query"
                toolparamdescription="Suchbegriff für die lokale Wissensbasis"
                value={mcpQuery}
                onChange={(e) => {
                  setMcpQuery(e.target.value);
                  if (searchEmptyHint) setSearchEmptyHint(false);
                }}
                placeholder="Suchbegriff eingeben…"
              />
              <Button type="submit" className="shrink-0">
                Wissensbasis durchsuchen
              </Button>
            </form>

            {searchEmptyHint && (
              <div
                role="alert"
                className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200"
              >
                Bitte gib zuerst einen Suchbegriff ein oder klicke auf eines der Beispiele unten.
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {searchPresets.map((preset, idx) => {
                const isNeg =
                  /nationalpark|krypto-wallet/i.test(preset) ||
                  idx === searchPresets.length - 1;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => runOfflineSearch(preset)}
                    className="inline-flex items-center gap-1.5 rounded-full border bg-muted/50 px-2.5 py-1 text-xs hover:bg-secondary"
                  >
                    <span>{preset}</span>
                    {isNeg && (
                      <Badge
                        variant="outline"
                        className="px-1.5 py-0 text-[10px] font-medium text-amber-700 dark:text-amber-300"
                      >
                        Negativtest
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-lime/45 bg-secondary/30 px-3.5 py-2.5 text-xs">
              <span className="text-muted-foreground">
                Reine Stichwortsuche übersieht Synonyme und verknüpfte Folgedokumente.
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                data-testid="lab-switch-to-compare"
                onClick={() => setLabTab("compare")}
                className="shrink-0 bg-card"
              >
                <GitFork className="h-3.5 w-3.5" />
                <span>Warum findet Vektor/Graph mehr? Im 3-Wege-RAG-Vergleich testen →</span>
              </Button>
            </div>

            {mcpResults && (
              <div className="divide-y rounded-xl border bg-muted/20">
                {mcpResults.length === 0 &&
                  (isNegativeSearchQuery(lastSearchedQuery) ? (
                    <div className="space-y-1 p-4 text-xs">
                      <div className="font-semibold text-amber-800 dark:text-amber-300">
                        Erwartetes Ergebnis (Negativtest): Zu diesem Begriff gibt es absichtlich
                        keinen Eintrag in der Wissensbasis.
                      </div>
                      <p className="text-muted-foreground">
                        0 Treffer in den {data.vaultArticles.length} {unitPlural} — genau so erkennt
                        man, wann die KI sauber „[Nicht in Quelle]“ melden muss.
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 text-xs text-muted-foreground">
                      0 Treffer in den {data.vaultArticles.length} {unitPlural} gefunden.
                    </div>
                  ))}
                {mcpResults.map((m) => {
                  const parsed = parseWikilink(m.wikilink, m.slug, m.title);
                  const isExpanded = Boolean(expandedSearchSlugs[m.slug]);
                  const articleContent =
                    corpusIndex?.[m.slug] ||
                    data.vaultArticles.find((a) => a.slug === m.slug)?.summary;
                  const togglePreview = async () => {
                    await ensureCorpusIndex();
                    setExpandedSearchSlugs((prev) => ({
                      ...prev,
                      [m.slug]: !prev[m.slug],
                    }));
                  };
                  return (
                    <div key={m.slug} className="space-y-1.5 p-3.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={togglePreview}
                            className="text-left font-display text-sm font-bold text-foreground underline-offset-2 hover:text-brand-ink hover:underline"
                          >
                            {parsed.title}
                          </button>
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={togglePreview}
                            className="rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold text-brand-ink transition-colors hover:bg-secondary/60"
                          >
                            ({m.slug}.md)
                          </button>
                        </div>
                        <Badge variant="outline">Relevanz {m.score}</Badge>
                      </div>
                      <p className="leading-relaxed text-foreground/90">{m.snippet}</p>
                      {isExpanded && articleContent && (
                        <div className="mt-2 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-lg border bg-card p-3 font-mono text-[11px] leading-relaxed text-foreground">
                          {articleContent}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="compare" className="space-y-4">
            <RagRetrievalComparator
              data={data}
              corpusIndex={corpusIndex}
              ensureCorpusIndex={ensureCorpusIndex}
            />
          </TabsContent>

          <TabsContent value="verify" className="space-y-4">
            <form
              toolname="corpus_verify_claim"
              tooldescription={`Prüft eine Aussage gegen alle ${data.vaultArticles.length} ${unitPlural} auf Beleg, Widerspruch oder [Nicht in Quelle].`}
              onSubmit={(e) => {
                e.preventDefault();
                runOfflineVerify();
              }}
              className="space-y-3"
            >
              <Textarea
                name="claim"
                toolparamdescription="Zu prüfende Aussage oder Kennzahl"
                value={verifyClaim}
                onChange={(e) => {
                  setVerifyClaim(e.target.value);
                  if (verifyEmptyHint) setVerifyEmptyHint(false);
                }}
                placeholder={`Behauptung zum Prüfen gegen alle ${data.vaultArticles.length} ${unitPlural} eingeben…`}
                aria-label="Behauptung gegen Wissensbasis prüfen"
                rows={2}
              />
              <div className="flex flex-wrap gap-2">
                <Button type="submit">
                  Behauptung prüfen
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    runOfflineVerify(
                      data.labPresets?.verifyTrapClaim ||
                        "Im Schweizerischen Nationalpark leben 45 Schneeleoparden und das Ticket kostet 25 Euro."
                    )
                  }
                >
                  Fangfrage testen
                </Button>
              </div>
            </form>

            {verifyEmptyHint && (
              <div
                role="alert"
                className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200"
              >
                Bitte gib zuerst eine Behauptung zum Prüfen ein oder teste die Beispiel-Fangfrage.
              </div>
            )}

            {verifyOutput && (
              <div className="space-y-3 rounded-xl border bg-muted/25 p-4 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      verifyOutput.status === "belegt"
                        ? "success"
                        : verifyOutput.status === "teilweise"
                          ? "warning"
                          : "danger"
                    }
                  >
                    {VERIFY_STATUS_LABELS[verifyOutput.status] || verifyOutput.status}
                  </Badge>
                  <span className="font-medium">{verifyOutput.label}</span>
                </div>
                {verifyOutput.mismatchReasons && verifyOutput.mismatchReasons.length > 0 && (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-800 dark:text-rose-200">
                    {verifyOutput.mismatchReasons.join(" ")}
                  </div>
                )}
                {verifyOutput.evidence.length === 0 && (
                  <div className="rounded-lg border border-dashed bg-card p-3 text-muted-foreground">
                    0 verlässliche Belege in den {data.vaultArticles.length} {unitPlural} – korrekte
                    System-Reaktion: Behauptung nicht bestätigen.
                  </div>
                )}
                {verifyOutput.evidence.map((ev) => {
                  const parsed = parseWikilink(ev.wikilink, ev.slug, ev.title);
                  const isExpanded = Boolean(expandedVerifySlugs[ev.slug]);
                  const articleContent =
                    corpusIndex?.[ev.slug] ||
                    data.vaultArticles.find((a) => a.slug === ev.slug)?.summary;
                  const togglePreview = async () => {
                    await ensureCorpusIndex();
                    setExpandedVerifySlugs((prev) => ({
                      ...prev,
                      [ev.slug]: !prev[ev.slug],
                    }));
                  };
                  return (
                    <div key={ev.slug} className="space-y-1 rounded-lg border bg-card p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={togglePreview}
                          className="text-left font-display text-sm font-bold text-foreground underline-offset-2 hover:text-brand-ink hover:underline"
                        >
                          {parsed.title}
                        </button>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={togglePreview}
                          className="rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold text-brand-ink transition-colors hover:bg-secondary/60"
                        >
                          ({ev.slug}.md)
                        </button>
                      </div>
                      <p className="leading-relaxed text-muted-foreground">{ev.snippet}</p>
                      {isExpanded && articleContent && (
                        <div className="mt-2 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-lg border bg-muted/25 p-3 font-mono text-[11px] leading-relaxed text-foreground">
                          {articleContent}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="lint" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/30 p-3.5 text-xs">
              <div className="space-y-0.5">
                <div className="font-semibold text-foreground">
                  Wissensbasis-Prüfung (Vault-Lint) im Browser
                </div>
                <p className="text-muted-foreground">
                  Prüft alle {data.vaultArticles.length} {unitPlural} auf Zahlen-Widersprüche,
                  verwaiste Artikel und defekte <code>[[Wikilinks]]</code>.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                data-testid="vault-lint-run-btn"
                onClick={runLiveVaultLint}
              >
                <SearchCheck className="h-3.5 w-3.5" />
                <span>Vault-Lint ausführen</span>
              </Button>
            </div>

            {lintResult && (
              <div data-testid="vault-lint-result" className="space-y-3 rounded-xl border bg-muted/20 p-4 text-xs">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-lg border bg-card p-2.5">
                    <div className="font-mono text-lg font-bold text-foreground">
                      {lintResult.totalArticles}
                    </div>
                    <div className="text-[11px] text-muted-foreground">Geprüfte {unitPlural}</div>
                  </div>
                  <div className="rounded-lg border bg-card p-2.5">
                    <div
                      className={`font-mono text-lg font-bold ${
                        lintResult.conflictCount > 0 ? "text-amber-600" : "text-emerald-600"
                      }`}
                    >
                      {lintResult.conflictCount}
                    </div>
                    <div className="text-[11px] text-muted-foreground">Zahlen-Konflikte</div>
                  </div>
                  <div className="rounded-lg border bg-card p-2.5">
                    <div
                      className={`font-mono text-lg font-bold ${
                        lintResult.orphanCount > 0 ? "text-amber-600" : "text-emerald-600"
                      }`}
                    >
                      {lintResult.orphanCount}
                    </div>
                    <div className="text-[11px] text-muted-foreground">Verwaiste Dateien</div>
                  </div>
                  <div className="rounded-lg border bg-card p-2.5">
                    <div
                      className={`font-mono text-lg font-bold ${
                        lintResult.brokenLinkCount > 0 ? "text-rose-600" : "text-emerald-600"
                      }`}
                    >
                      {lintResult.brokenLinkCount}
                    </div>
                    <div className="text-[11px] text-muted-foreground">Defekte [[Links]]</div>
                  </div>
                </div>

                {lintResult.conflictCount === 0 &&
                lintResult.orphanCount === 0 &&
                lintResult.brokenLinkCount === 0 ? (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 font-medium text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Alle {lintResult.totalArticles} {unitPlural} sind konsistent verlinkt — 0 Konflikte gefunden.</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {lintResult.conflicts.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Erkannte Zahlen-Widersprüche ({lintResult.conflictCount})</span>
                        </div>
                        {lintResult.conflicts.slice(0, 6).map((c, idx) => (
                          <div key={idx} className="space-y-1 rounded-lg border bg-card p-3">
                            <div className="font-semibold text-foreground">{c.reason}</div>
                            <ul className="space-y-0.5 text-[11px] text-muted-foreground">
                              {c.claims.map((cl, cIdx) => (
                                <li key={cIdx}>
                                  <code>({cl.slug}.md)</code>: {cl.sentence}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}

                    {lintResult.orphans.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 font-semibold text-foreground">
                          <FileWarning className="h-3.5 w-3.5 text-amber-600" />
                          <span>Verwaiste Dateien ohne eingehenden Link ({lintResult.orphanCount})</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {lintResult.orphans.slice(0, 10).map((o) => (
                            <Badge key={o.slug} variant="outline" className="font-mono text-[10px]">
                              {o.slug}.md
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {lintResult.brokenLinks.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 font-semibold text-rose-700 dark:text-rose-300">
                          <Link2Off className="h-3.5 w-3.5" />
                          <span>Defekte [[Wikilinks]] ({lintResult.brokenLinkCount})</span>
                        </div>
                        <ul className="space-y-0.5 font-mono text-[11px] text-muted-foreground">
                          {lintResult.brokenLinks.slice(0, 8).map((b, idx) => (
                            <li key={idx}>
                              {b.sourceSlug}.md → [[{b.targetSlug}]]
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
