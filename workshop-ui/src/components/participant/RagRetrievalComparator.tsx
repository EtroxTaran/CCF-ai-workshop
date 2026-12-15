import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  GitFork,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Input } from "@/components/ui/input";
import { offlineCompareRetrieval } from "@/lib/offlineSearch";
import type {
  CorpusSearchIndex,
  RetrievalComparisonResult,
  RetrievalHit,
  WorkshopDataset,
} from "@/types/workshop";

export interface RagRetrievalComparatorProps {
  data: WorkshopDataset;
  corpusIndex: CorpusSearchIndex | null;
  ensureCorpusIndex: () => Promise<CorpusSearchIndex>;
  compact?: boolean;
}

type PresetKind = "Stichwort" | "Vektor-Aha" | "Graph-Aha" | "Fangfrage";

interface ComparatorPreset {
  id: string;
  kind: PresetKind;
  query: string;
  tooltip: string;
  isDefault?: boolean;
}

const PRESETS_L2: ComparatorPreset[] = [
  {
    id: "l2-keyword",
    kind: "Stichwort",
    query: "SEPA Batch Outbox",
    tooltip: "Exakte Fachbegriffe im Text — hier treffen alle 3 Suchwege ins Schwarze.",
  },
  {
    id: "l2-vector-aha",
    kind: "Vektor-Aha",
    query: "Wie lange darf das System nach einem Totalausfall stillstehen?",
    tooltip: "Alltagsfrage ohne das Wort ‚RTO‘ — nur Vektor & Graph verstehen die Bedeutung.",
    isDefault: true,
  },
  {
    id: "l2-graph-aha",
    kind: "Graph-Aha",
    query: "Welche Folgen hat ein Ausfall im nächtlichen Zahlungslauf für Budget und Go-Live?",
    tooltip: "Verbindet Runbook, Budget und Meilensteine über [[Wikilink]]-Sprünge.",
  },
  {
    id: "l2-trap",
    kind: "Fangfrage",
    query: "Krypto-Wallet Gebührenmodell",
    tooltip: "Absichtliche Wissenslücke — alle seriösen Suchwege müssen 0 Treffer melden.",
  },
];

const PRESETS_L1: ComparatorPreset[] = [
  {
    id: "l1-keyword",
    kind: "Stichwort",
    query: "Anemonenfische Sialinsäure",
    tooltip: "Exakte Fachbegriffe im Artikel — hier liefert schon die Stichwortsuche Top-Treffer.",
  },
  {
    id: "l1-vector-aha",
    kind: "Vektor-Aha",
    query: "Warum erfriert ein Eisbär nicht im Eiswasser?",
    tooltip: "Umschriebene Frage ohne Fachwort ‚Squalen‘ oder ‚Talg‘ — Vektor findet das Konzept.",
  },
  {
    id: "l1-graph-aha",
    kind: "Graph-Aha",
    query: "Was passiert mit Clownfischen, wenn sich das Meer erwärmt?",
    tooltip: "Verbindet Clownfische/Anemonenfische über [[Wikilinks]] mit Korallenriff & Erwärmung.",
    isDefault: true,
  },
  {
    id: "l1-trap",
    kind: "Fangfrage",
    query: "Schneeleopard Nationalpark",
    tooltip: "Absichtliche Fangfrage außerhalb der Wissensbasis — zeigt ehrliches [Nicht in Quelle].",
  },
];

const PRESET_BADGE_VARIANT: Record<PresetKind, "outline" | "lime" | "secondary" | "warning"> = {
  Stichwort: "outline",
  "Vektor-Aha": "lime",
  "Graph-Aha": "secondary",
  Fangfrage: "warning",
};

function yieldToPaint(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 16);
  });
}

function getArticleFullText(
  hit: RetrievalHit,
  idx: CorpusSearchIndex | null,
  data: WorkshopDataset
): string {
  const fromIdx = idx?.[hit.slug];
  if (fromIdx) return fromIdx;
  const fromVault = data.vaultArticles.find((a) => a.slug === hit.slug);
  return fromVault?.summary || hit.snippet || "";
}

export function RagRetrievalComparator({
  data,
  corpusIndex,
  ensureCorpusIndex,
  compact = false,
}: RagRetrievalComparatorProps) {
  const isL2 =
    data.level === "L2" ||
    data.level === "L3" ||
    data.moduleId === "context-engineering-projekt";

  const moduleKey = data.moduleId || data.meta?.moduleId || (isL2 ? "l2" : "l1");

  const vaultBaseHref =
    data.moduleId && data.moduleId !== "prompt-werkstatt-tierwelt"
      ? `#/m/${encodeURIComponent(data.moduleId)}/vault`
      : "#/vault";

  const unitLabel = isL2 ? "Dokumente" : "Artikel";
  const presets = isL2 ? PRESETS_L2 : PRESETS_L1;
  const defaultPreset = presets.find((p) => p.isDefault) ?? presets[0];

  const [query, setQuery] = useState<string>(defaultPreset.query);
  const [comparison, setComparison] = useState<RetrievalComparisonResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [emptyHint, setEmptyHint] = useState<boolean>(false);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [loadedIndex, setLoadedIndex] = useState<CorpusSearchIndex | null>(corpusIndex);

  const cacheRef = useRef<Map<string, RetrievalComparisonResult>>(new Map());
  const runIdRef = useRef<number>(0);
  const ensureCorpusIndexRef = useRef(ensureCorpusIndex);
  const corpusIndexRef = useRef(corpusIndex);
  ensureCorpusIndexRef.current = ensureCorpusIndex;
  corpusIndexRef.current = corpusIndex;

  useEffect(() => {
    if (corpusIndex) {
      setLoadedIndex(corpusIndex);
    }
  }, [corpusIndex]);

  const executeComparison = useCallback(
    async (rawQuery: string) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) {
        setEmptyHint(true);
        return;
      }
      setEmptyHint(false);
      const currentRunId = ++runIdRef.current;
      setIsLoading(true);

      try {
        const idx =
          corpusIndexRef.current ??
          loadedIndex ??
          (await ensureCorpusIndexRef.current());
        if (runIdRef.current !== currentRunId) return;
        setLoadedIndex(idx);

        const cacheKey = `${moduleKey}::${Object.keys(idx).length}::${trimmed}`;
        const cached = cacheRef.current.get(cacheKey);
        if (cached) {
          setComparison(cached);
          setIsLoading(false);
          return;
        }

        await yieldToPaint();
        if (runIdRef.current !== currentRunId) return;

        const result = offlineCompareRetrieval(
          trimmed,
          data.vaultArticles,
          data.starterArticles,
          5,
          idx
        );
        if (runIdRef.current !== currentRunId) return;

        cacheRef.current.set(cacheKey, result);
        setComparison(result);
      } finally {
        if (runIdRef.current === currentRunId) {
          setIsLoading(false);
        }
      }
    },
    [loadedIndex, moduleKey, data.vaultArticles, data.starterArticles]
  );

  // Auto-run the module's default preset on mount and whenever the module changes
  useEffect(() => {
    setQuery(defaultPreset.query);
    setExpandedCards({});
    setEmptyHint(false);
    void executeComparison(defaultPreset.query);
  }, [moduleKey, defaultPreset.query, data.vaultArticles]);

  const keywordSlugSet = useMemo(
    () => new Set((comparison?.keyword ?? []).map((h) => h.slug)),
    [comparison?.keyword]
  );
  const vectorSlugSet = useMemo(
    () => new Set((comparison?.vector ?? []).map((h) => h.slug)),
    [comparison?.vector]
  );
  const graphOnlySlugSet = useMemo(
    () => new Set(comparison?.diff.graphOnlySlugs ?? []),
    [comparison?.diff.graphOnlySlugs]
  );

  const vectorNewVsKeywordCount = useMemo(() => {
    if (!comparison) return 0;
    return comparison.vector.filter((h) => !keywordSlugSet.has(h.slug)).length;
  }, [comparison, keywordSlugSet]);

  const graphBridgeCount = useMemo(() => {
    if (!comparison) return 0;
    return comparison.graph.filter((h) => h.viaBridge).length;
  }, [comparison]);

  const isTrapResult = useMemo(() => {
    if (!comparison) return false;
    const trapPreset = presets.find((p) => p.kind === "Fangfrage");
    const matchesTrapPreset =
      trapPreset && comparison.query.trim().toLowerCase() === trapPreset.query.toLowerCase();
    return Boolean(
      matchesTrapPreset ||
        (comparison.vector.length === 0 && comparison.graph.length === 0)
    );
  }, [comparison, presets]);

  const togglePreview = useCallback(
    async (colKey: string, slug: string) => {
      const cardId = `${colKey}:${slug}`;
      if (!loadedIndex) {
        const idx = await ensureCorpusIndex();
        setLoadedIndex(idx);
      }
      setExpandedCards((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
    },
    [ensureCorpusIndex, loadedIndex]
  );

  const activeIdx = loadedIndex ?? corpusIndex;

  const titleBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const art of data.vaultArticles) map.set(art.slug, art.title);
    return map;
  }, [data.vaultArticles]);

  const formatSnippet = useCallback(
    (raw: string) =>
      String(raw || "")
        .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (_m, _slug, label) => String(label).trim())
        .replace(/\[\[([^\]]+)\]\]/g, (_m, slug) => {
          const clean = String(slug).trim();
          return titleBySlug.get(clean) || clean;
        })
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/`+/g, ""),
    [titleBySlug]
  );

  return (
    <section
      data-testid="rag-retrieval-comparator"
      className={`space-y-4 rounded-2xl border border-brand-lime/45 bg-card ${
        compact ? "p-4" : "p-4 sm:p-6"
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b pb-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <GitFork className="h-3.5 w-3.5" />
            <span>3-Wege-RAG-Vergleich · Live im Browser</span>
          </div>
          <h3 className="font-display text-base font-bold text-foreground sm:text-lg">
            Stichwort vs. Bedeutung (Vektor) vs. Verknüpfung (Graph)
          </h3>
          <p className="text-xs text-muted-foreground">
            Teste dieselbe Frage in allen 3 Suchmethoden gleichzeitig über deine{" "}
            {data.vaultArticles.length} {unitLabel} — sofort sichtbar, warum eine Methode allein oft
            etwas übersieht.
          </p>
        </div>
        <Badge variant="outline" className="font-mono text-[11px]">
          {data.vaultArticles.length} {unitLabel}
        </Badge>
      </div>

      {/* 4 Curated Aha-Presets */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold text-muted-foreground">
          1-Klick Aha-Beispiele ({isL2 ? "Kernbank 2026" : "Tierwelt"}):
        </div>
        <div
          role="group"
          aria-label="Beispiel-Abfragen für den 3-Wege-RAG-Vergleich"
          className="flex flex-wrap gap-2"
        >
          {presets.map((preset) => {
            const isActive = query.trim().toLowerCase() === preset.query.toLowerCase();
            return (
              <HintTooltip key={preset.id} content={preset.tooltip}>
                <button
                  type="button"
                  aria-pressed={isActive}
                  data-testid={`rag-preset-${preset.id}`}
                  onClick={() => {
                    setQuery(preset.query);
                    setExpandedCards({});
                    void executeComparison(preset.query);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-left text-xs transition-colors ${
                    isActive
                      ? "border-primary bg-primary/10 font-semibold text-foreground"
                      : "border-border bg-muted/35 text-foreground hover:border-brand-lime hover:bg-secondary/50"
                  }`}
                >
                  <Badge
                    variant={PRESET_BADGE_VARIANT[preset.kind]}
                    className="px-1.5 py-0 text-[10px]"
                  >
                    {preset.kind}
                  </Badge>
                  <span className="max-w-[260px] truncate">{preset.query}</span>
                </button>
              </HintTooltip>
            );
          })}
        </div>
      </div>

      {/* Query Input + Submit (Declarative WebMCP enabled) */}
      <form
        toolname="rag_compare_modes"
        tooldescription={`Vergleicht Stichwort-, semantische Vektor- und [[Wikilink]]-Graph-Suche über alle ${data.vaultArticles.length} ${unitLabel}.`}
        onSubmit={(e) => {
          e.preventDefault();
          setExpandedCards({});
          void executeComparison(query);
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <Input
          data-testid="rag-compare-input"
          name="query"
          aria-label="Suchfrage für 3-Wege-RAG-Vergleich"
          toolparamdescription="Suchfrage oder Fachbegriff für den 3-Wege-RAG-Vergleich"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (emptyHint) setEmptyHint(false);
          }}
          placeholder="Eigene Frage oder Fachbegriff eingeben…"
        />
        <Button
          type="submit"
          data-testid="rag-compare-submit"
          disabled={isLoading}
          className="shrink-0"
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Search className="h-3.5 w-3.5" />
          )}
          <span>3 Modi vergleichen</span>
        </Button>
      </form>

      {emptyHint && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200"
        >
          Bitte gib zuerst eine Frage ein oder wähle eines der 4 Aha-Beispiele oben.
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div
          data-testid="rag-compare-loading"
          className="flex items-center gap-2.5 rounded-xl border bg-muted/30 px-4 py-3 text-xs text-muted-foreground"
        >
          <Loader2 className="h-4 w-4 animate-spin text-brand-ink" />
          <span>
            Vergleiche Stichwort-, Vektor- und Graph-Suche über alle {data.vaultArticles.length}{" "}
            {unitLabel}…
          </span>
        </div>
      )}

      {/* Diff & Takeaway Banner */}
      {comparison && !isLoading && (
        <div
          data-testid="rag-compare-diff-banner"
          className="space-y-2 rounded-xl border border-brand-lime/50 bg-secondary/35 p-3.5 text-xs"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="lime" className="text-[11px]">
              <Sparkles className="h-3 w-3" />
              <span>Aha-Bilanz</span>
            </Badge>
            <Badge variant="outline" className="bg-card text-[11px]">
              +{vectorNewVsKeywordCount} neu im Vektor
            </Badge>
            <Badge variant="outline" className="bg-card text-[11px]">
              +{comparison.diff.graphOnlySlugs.length} nur über Graph ({graphBridgeCount} Sprünge)
            </Badge>
            <Badge variant="outline" className="bg-card text-[11px]">
              {comparison.diff.sharedSlugs.length} gemeinsam bestätigt
            </Badge>
          </div>
          <p className="leading-relaxed font-medium text-foreground">{comparison.diff.takeaway}</p>
        </div>
      )}

      {/* 3-Column Comparison Grid */}
      {comparison && !isLoading && (
        <div
          data-testid="rag-compare-columns"
          className="grid gap-4 lg:grid-cols-3"
        >
          {/* COLUMN 1: KEYWORD */}
          <div
            data-testid="rag-col-keyword"
            className="flex flex-col space-y-3 rounded-xl border bg-muted/20 p-3.5"
          >
            <div className="space-y-1 border-b pb-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-sm font-bold text-foreground">
                  1 · Normale Suche (Stichwort)
                </h4>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {comparison.keyword.length} Treffer
                </Badge>
              </div>
              <p className="text-[11px] leading-snug text-muted-foreground">
                Sucht nur nach exakt gleichen Wörtern &amp; Wortstämmen.
              </p>
            </div>

            {comparison.keyword.length === 0 ? (
              <div className="rounded-lg border border-dashed bg-card p-3 text-xs">
                {isTrapResult ? (
                  <div className="space-y-1">
                    <div className="font-semibold text-amber-800 dark:text-amber-300">
                      0 Treffer — [Nicht in Quelle]
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Das gesuchte Thema existiert in keinem der {data.vaultArticles.length}{" "}
                      {unitLabel}.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="font-semibold text-foreground">
                      Blind für Synonyme: Das genaue Suchwort fehlt im Text.
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Schau rechts in Spalte 2 &amp; 3, wie Bedeutungssuche und Querverweise das
                      Thema trotzdem finden.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {comparison.keyword.map((hit) => {
                  const cardId = `keyword:${hit.slug}`;
                  const isExpanded = Boolean(expandedCards[cardId]);
                  const fullText = getArticleFullText(hit, activeIdx, data);
                  return (
                    <div
                      key={hit.slug}
                      className="space-y-2 rounded-lg border bg-card p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-1.5">
                        <div>
                          <div className="font-display text-sm font-bold text-foreground">
                            {hit.title}
                          </div>
                          <div className="font-mono text-[11px] text-brand-ink">
                            ({hit.slug}.md)
                          </div>
                        </div>
                        <Badge variant="outline" className="font-mono text-[10px]">
                          Relevanz {hit.score}
                        </Badge>
                      </div>

                      <p
                        className={`text-[11px] leading-relaxed text-foreground/90 ${
                          compact ? "line-clamp-3" : ""
                        }`}
                      >
                        {formatSnippet(hit.snippet)}
                      </p>

                      {hit.matched_tokens && hit.matched_tokens.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-[10px] font-semibold text-muted-foreground">
                            Trefferwörter:
                          </span>
                          {hit.matched_tokens.slice(0, 5).map((tok) => (
                            <Badge
                              key={tok}
                              variant="secondary"
                              className="px-1.5 py-0 font-mono text-[10px]"
                            >
                              {tok}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => void togglePreview("keyword", hit.slug)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-ink hover:underline"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="h-3 w-3" />
                              <span>Vorschau schließen</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3 w-3" />
                              <span>Vorschau</span>
                            </>
                          )}
                        </button>
                        <a
                          href={`${vaultBaseHref}?doc=${encodeURIComponent(hit.slug)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-ink hover:underline"
                        >
                          <span>Im Vault lesen</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>

                      {isExpanded && fullText && (
                        <div className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-md border bg-muted/30 p-2.5 font-mono text-[10px] leading-relaxed text-foreground">
                          {fullText}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* COLUMN 2: VECTOR */}
          <div
            data-testid="rag-col-vector"
            className="flex flex-col space-y-3 rounded-xl border border-brand-lime/45 bg-secondary/15 p-3.5"
          >
            <div className="space-y-1 border-b pb-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-sm font-bold text-foreground">
                  2 · Vektor-Suche (Bedeutung)
                </h4>
                <Badge variant="lime" className="font-mono text-[10px]">
                  {comparison.vector.length} Treffer
                </Badge>
              </div>
              <p className="text-[11px] leading-snug text-muted-foreground">
                Findet sinnverwandte Themen &amp; Konzepte — auch ohne identisches Wort.
              </p>
            </div>

            {comparison.vector.length === 0 ? (
              <div className="rounded-lg border border-dashed bg-card p-3 text-xs">
                <div className="font-semibold text-amber-800 dark:text-amber-300">
                  0 Treffer — [Nicht in Quelle]
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Kernbegriff ist in der Wissensbasis unbekannt — keine erzwungenen Zufallstreffer.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {comparison.vector.map((hit) => {
                  const cardId = `vector:${hit.slug}`;
                  const isExpanded = Boolean(expandedCards[cardId]);
                  const fullText = getArticleFullText(hit, activeIdx, data);
                  const isNewVsKeyword = !keywordSlugSet.has(hit.slug);
                  const pct = Math.min(100, Math.max(0, hit.similarityPct ?? Math.round(hit.score)));

                  return (
                    <div
                      key={hit.slug}
                      className={`space-y-2 rounded-lg border bg-card p-3 text-xs ${
                        isNewVsKeyword ? "border-brand-lime/70 ring-1 ring-brand-lime/30" : ""
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-1.5">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-display text-sm font-bold text-foreground">
                              {hit.title}
                            </span>
                            {isNewVsKeyword && (
                              <Badge variant="lime" className="px-1.5 py-0 text-[10px]">
                                Neu im Vektor
                              </Badge>
                            )}
                          </div>
                          <div className="font-mono text-[11px] text-brand-ink">
                            ({hit.slug}.md)
                          </div>
                        </div>
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {pct} %
                        </Badge>
                      </div>

                      {/* Similarity bar */}
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                        aria-hidden="true"
                      >
                        <div
                          className="h-full rounded-full bg-brand-lime transition-all"
                          style={{ width: `${Math.max(8, pct)}%` }}
                        />
                      </div>

                      {hit.matchedConcepts && hit.matchedConcepts.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {hit.matchedConcepts.slice(0, 3).map((concept) => (
                            <Badge
                              key={concept}
                              variant="secondary"
                              className="px-1.5 py-0 text-[10px]"
                            >
                              {concept}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <p
                        className={`text-[11px] leading-relaxed text-foreground/90 ${
                          compact ? "line-clamp-3" : ""
                        }`}
                      >
                        {formatSnippet(hit.snippet)}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => void togglePreview("vector", hit.slug)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-ink hover:underline"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="h-3 w-3" />
                              <span>Vorschau schließen</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3 w-3" />
                              <span>Vorschau</span>
                            </>
                          )}
                        </button>
                        <a
                          href={`${vaultBaseHref}?doc=${encodeURIComponent(hit.slug)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-ink hover:underline"
                        >
                          <span>Im Vault lesen</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>

                      {isExpanded && fullText && (
                        <div className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-md border bg-muted/30 p-2.5 font-mono text-[10px] leading-relaxed text-foreground">
                          {fullText}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* COLUMN 3: GRAPH */}
          <div
            data-testid="rag-col-graph"
            className="flex flex-col space-y-3 rounded-xl border border-emerald-500/35 bg-emerald-500/5 p-3.5"
          >
            <div className="space-y-1 border-b pb-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-sm font-bold text-foreground">
                  3 · Graph-Verbindungen (<code>[[Wikilinks]]</code>)
                </h4>
                <Badge variant="success" className="font-mono text-[10px]">
                  {comparison.graph.length} Treffer
                </Badge>
              </div>
              <p className="text-[11px] leading-snug text-muted-foreground">
                Springt über Verweise (1–2 Hops) von Startdokument zu Ursachen &amp; Folgen.
              </p>
            </div>

            {comparison.graph.length === 0 ? (
              <div className="rounded-lg border border-dashed bg-card p-3 text-xs">
                <div className="font-semibold text-amber-800 dark:text-amber-300">
                  0 Treffer — [Nicht in Quelle]
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Kein belastbarer Startknoten im Wissensnetz gefunden.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {comparison.graph.map((hit) => {
                  const cardId = `graph:${hit.slug}`;
                  const isExpanded = Boolean(expandedCards[cardId]);
                  const fullText = getArticleFullText(hit, activeIdx, data);
                  const isNewOverGraph =
                    graphOnlySlugSet.has(hit.slug) ||
                    (!keywordSlugSet.has(hit.slug) && !vectorSlugSet.has(hit.slug));
                  const hopLabel =
                    hit.hop === 2
                      ? isNewOverGraph
                        ? "+2 Sprünge · Neu über Graph"
                        : "+2 Sprünge"
                      : hit.hop === 1 || hit.viaBridge
                        ? isNewOverGraph
                          ? "+1 Sprung · Neu über Graph"
                          : "+1 Sprung"
                        : "Startknoten";

                  return (
                    <div
                      key={hit.slug}
                      className={`space-y-2 rounded-lg border bg-card p-3 text-xs ${
                        hit.viaBridge || isNewOverGraph
                          ? "border-emerald-500/55 ring-1 ring-emerald-500/20"
                          : ""
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-1.5">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-display text-sm font-bold text-foreground">
                              {hit.title}
                            </span>
                            <Badge
                              variant={hit.viaBridge || isNewOverGraph ? "success" : "outline"}
                              className="px-1.5 py-0 text-[10px]"
                            >
                              {hopLabel}
                            </Badge>
                          </div>
                          <div className="font-mono text-[11px] text-brand-ink">
                            ({hit.slug}.md)
                          </div>
                        </div>
                      </div>

                      {hit.pathTitles && hit.pathTitles.length > 1 && (
                        <div className="rounded-md border border-emerald-500/25 bg-emerald-500/5 px-2 py-1 text-[11px] font-medium text-emerald-900 dark:text-emerald-200">
                          {hit.pathTitles.join(" → ")}
                        </div>
                      )}

                      {hit.explanation && (
                        <p className="text-[11px] text-muted-foreground">
                          {formatSnippet(hit.explanation)}
                        </p>
                      )}

                      <p
                        className={`text-[11px] leading-relaxed text-foreground/90 ${
                          compact ? "line-clamp-2" : ""
                        }`}
                      >
                        {formatSnippet(hit.snippet)}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => void togglePreview("graph", hit.slug)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-ink hover:underline"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="h-3 w-3" />
                              <span>Vorschau schließen</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3 w-3" />
                              <span>Vorschau</span>
                            </>
                          )}
                        </button>
                        <a
                          href={`${vaultBaseHref}?doc=${encodeURIComponent(hit.slug)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-ink hover:underline"
                        >
                          <span>Im Vault lesen</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>

                      {isExpanded && fullText && (
                        <div className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-md border bg-muted/30 p-2.5 font-mono text-[10px] leading-relaxed text-foreground">
                          {fullText}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Collapsible Cheat Sheet */}
      <Accordion type="single" collapsible className="rounded-xl border bg-muted/20 px-4">
        <AccordionItem value="when-which" className="border-b-0">
          <AccordionTrigger
            data-testid="rag-cheatsheet-trigger"
            className="py-2.5 text-xs font-semibold text-foreground hover:no-underline"
          >
            Wann nutze ich welche Methode? (Spickzettel · Hybrid-RAG)
          </AccordionTrigger>
          <AccordionContent className="space-y-3 text-xs">
            <div className="grid gap-2.5 sm:grid-cols-3">
              <div className="rounded-lg border bg-card p-3">
                <div className="font-display font-bold text-foreground">
                  1 · Stichwortsuche
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  Ideal für exakte Codes, Dokument-IDs, Namen oder Fehlermeldungen (z. B.{" "}
                  <code>SEPA Batch Outbox</code> oder <code>AP-06</code>).
                </p>
              </div>
              <div className="rounded-lg border bg-card p-3">
                <div className="font-display font-bold text-foreground">
                  2 · Vektor-Suche (Bedeutung)
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  Ideal für Alltagsfragen in eigenen Worten, wenn man das genaue Fachwort im Text
                  nicht kennt (z. B. <em>„Totalausfall“</em> findet <code>RTO 4 Stunden</code>).
                </p>
              </div>
              <div className="rounded-lg border bg-card p-3">
                <div className="font-display font-bold text-foreground">
                  3 · Graph-Verbindungen
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  Ideal für Wirkungsketten über mehrere Dokumente: Von der Ursache über{" "}
                  <code>[[Wikilinks]]</code> direkt zu Budget, Runbooks oder Meilensteinen.
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-brand-lime/45 bg-secondary/35 px-3 py-2 text-[11px] leading-relaxed text-foreground">
              <strong>Merksatz · Hybrid-RAG:</strong> Starke Wissens-Systeme kombinieren alle drei
              Wege — exakte Stichwort-Treffer + semantische Vektor-Suche +{" "}
              <code>[[Wikilink]]</code>-Graph für Zusammenhänge über Dokumentgrenzen hinweg.
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
