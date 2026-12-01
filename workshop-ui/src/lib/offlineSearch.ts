import * as corpusEngine from "@shared/corpus-engine.mjs";
import { searchCorpus, verifyClaim } from "@shared/corpus-engine.mjs";
import type {
  CorpusSearchIndex,
  EvidenceMatch,
  RetrievalComparisonResult,
  RetrievalHit,
  RetrievalMode,
  StarterArticle,
  VaultArticle,
  VerifyClaimResult,
} from "@/types/workshop";

interface CorpusEngine3ModeExt {
  searchKeywordCorpus: (
    articles: Record<string, unknown>[],
    query: string,
    limitOrOptions?: number | { limit?: number; category?: string }
  ) => Record<string, unknown>[];
  searchVectorCorpus: (
    articles: Record<string, unknown>[],
    query: string,
    limitOrOptions?: number | { limit?: number; category?: string }
  ) => Record<string, unknown>[];
  searchGraphCorpus: (
    articles: Record<string, unknown>[],
    query: string,
    limitOrOptions?: number | { limit?: number; category?: string }
  ) => Record<string, unknown>[];
  compareRetrievalModes: (
    articles: Record<string, unknown>[],
    query: string,
    limitOrOptions?: number | { limit?: number; category?: string }
  ) => {
    query: string;
    limit?: number;
    keyword: Record<string, unknown>[];
    vector: Record<string, unknown>[];
    graph: Record<string, unknown>[];
    diff?: {
      sharedSlugs?: string[];
      vectorOnlySlugs?: string[];
      graphOnlySlugs?: string[];
      keywordOnlySlugs?: string[];
      takeaway?: string;
    };
  };
}

const {
  searchKeywordCorpus,
  searchVectorCorpus,
  searchGraphCorpus,
  compareRetrievalModes,
} = corpusEngine as unknown as CorpusEngine3ModeExt;

const EMPTY_STARTER_ARTICLES: StarterArticle[] = [];
const EMPTY_INDEX: CorpusSearchIndex = {};
const mergedCache = new WeakMap<
  VaultArticle[],
  WeakMap<StarterArticle[], WeakMap<CorpusSearchIndex, Record<string, unknown>[]>>
>();

function mergeArticlesWithIndex(
  vaultArticles: VaultArticle[],
  starterArticles: StarterArticle[] = EMPTY_STARTER_ARTICLES,
  corpusIndex: CorpusSearchIndex = EMPTY_INDEX
): Record<string, unknown>[] {
  let byStarter = mergedCache.get(vaultArticles);
  if (!byStarter) {
    byStarter = new WeakMap();
    mergedCache.set(vaultArticles, byStarter);
  }
  let byIndex = byStarter.get(starterArticles);
  if (!byIndex) {
    byIndex = new WeakMap();
    byStarter.set(starterArticles, byIndex);
  }
  const cached = byIndex.get(corpusIndex);
  if (cached) return cached;

  const starterMap = new Map(starterArticles.map((s) => [s.slug, s]));
  const merged = vaultArticles.map((art) => {
    const starter = starterMap.get(art.slug);
    const body = corpusIndex[art.slug] || starter?.content || art.summary || "";
    const sourceFile = art.source_file || `raw/${art.slug}.md`;
    const relPath = sourceFile.startsWith("corpus/")
      ? sourceFile
      : `wiki/${art.category}/${art.slug}.md`;
    return {
      slug: art.slug,
      title: art.title,
      category: art.category,
      habitat: art.habitat || art.group || "",
      group: art.group || art.habitat || "",
      status: art.status,
      tags: art.tags || [],
      summary: art.summary || "",
      key_points: art.key_points || [],
      related: art.related || [],
      source_file: sourceFile,
      rel_path: relPath,
      body,
    };
  });
  byIndex.set(corpusIndex, merged);
  return merged;
}

/** Search module articles using the shared ESM corpus engine (zero duplication). */
export function offlineSearchVault(
  query: string,
  vaultArticles: VaultArticle[],
  starterArticles: StarterArticle[] = EMPTY_STARTER_ARTICLES,
  limit = 5,
  corpusIndex: CorpusSearchIndex = EMPTY_INDEX
): EvidenceMatch[] {
  const articles = mergeArticlesWithIndex(vaultArticles, starterArticles, corpusIndex);
  return searchCorpus(articles, query, limit).map((m) => ({
    slug: m.slug,
    title: m.title,
    wikilink: m.wikilink,
    rel_path: m.rel_path || `${m.category}/${m.slug}.md`,
    source_file: m.source_file || `raw/${m.slug}.md`,
    snippet: m.snippet,
    matched_tokens: m.matched_tokens,
    score: m.score,
  }));
}

/** Verify a claim against all module articles via the shared ESM corpus engine. */
export function offlineVerifyClaim(
  claim: string,
  vaultArticles: VaultArticle[],
  starterArticles: StarterArticle[] = EMPTY_STARTER_ARTICLES,
  corpusIndex: CorpusSearchIndex = EMPTY_INDEX
): VerifyClaimResult {
  const articles = mergeArticlesWithIndex(vaultArticles, starterArticles, corpusIndex);
  const res = verifyClaim(articles, claim);
  return {
    status: res.status,
    label: res.confidence_label,
    mismatchReasons: res.mismatch_reasons || [],
    evidence: (res.evidence || []).map((ev) => ({
      slug: ev.slug,
      title: ev.title,
      wikilink: ev.wikilink,
      rel_path: ev.rel_path || ev.source_file || `${ev.category}/${ev.slug}.md`,
      source_file: ev.source_file || ev.rel_path || `raw/${ev.slug}.md`,
      snippet: ev.snippet,
      matched_tokens: ev.matched_tokens,
      score: ev.score,
    })),
  };
}

function mapRetrievalHit(raw: Record<string, unknown>, fallbackMode: RetrievalMode): RetrievalHit {
  const category = typeof raw.category === "string" ? raw.category : "artikel";
  const slug = String(raw.slug || "");
  const hopVal = raw.hop === 0 || raw.hop === 1 || raw.hop === 2 ? raw.hop : undefined;
  return {
    slug,
    title: String(raw.title || slug),
    category,
    wikilink: String(raw.wikilink || `[[${slug}]]`),
    rel_path: String(raw.rel_path || `${category}/${slug}.md`),
    source_file: String(raw.source_file || `raw/${slug}.md`),
    snippet: String(raw.snippet || ""),
    matched_tokens: Array.isArray(raw.matched_tokens) ? raw.matched_tokens.map(String) : [],
    score: Number(raw.score) || 0,
    mode: (raw.mode as RetrievalMode) || fallbackMode,
    explanation: String(raw.explanation || ""),
    ...(typeof raw.similarity === "number" ? { similarity: raw.similarity } : {}),
    ...(typeof raw.similarityPct === "number" ? { similarityPct: raw.similarityPct } : {}),
    ...(Array.isArray(raw.matchedConcepts) ? { matchedConcepts: raw.matchedConcepts.map(String) } : {}),
    ...(hopVal !== undefined ? { hop: hopVal } : {}),
    ...(Array.isArray(raw.path) ? { path: raw.path.map(String) } : {}),
    ...(Array.isArray(raw.pathTitles) ? { pathTitles: raw.pathTitles.map(String) } : {}),
    ...(typeof raw.viaBridge === "boolean" ? { viaBridge: raw.viaBridge } : {}),
  };
}

/** Search module articles using a specific retrieval mode (keyword, vector, or graph). */
export function offlineSearchByMode(
  mode: RetrievalMode,
  query: string,
  vaultArticles: VaultArticle[],
  starterArticles: StarterArticle[] = EMPTY_STARTER_ARTICLES,
  limit = 5,
  corpusIndex: CorpusSearchIndex = EMPTY_INDEX
): RetrievalHit[] {
  const articles = mergeArticlesWithIndex(vaultArticles, starterArticles, corpusIndex);
  const rawResults =
    mode === "keyword"
      ? searchKeywordCorpus(articles, query, limit)
      : mode === "vector"
        ? searchVectorCorpus(articles, query, limit)
        : searchGraphCorpus(articles, query, limit);
  return rawResults.map((item) => mapRetrievalHit(item as Record<string, unknown>, mode));
}

/** Compare all 3 retrieval modes (keyword, vector, graph) on the same query. */
export function offlineCompareRetrieval(
  query: string,
  vaultArticles: VaultArticle[],
  starterArticles: StarterArticle[] = EMPTY_STARTER_ARTICLES,
  limit = 5,
  corpusIndex: CorpusSearchIndex = EMPTY_INDEX
): RetrievalComparisonResult {
  const articles = mergeArticlesWithIndex(vaultArticles, starterArticles, corpusIndex);
  const res = compareRetrievalModes(articles, query, limit);
  return {
    query: res.query,
    limit: res.limit,
    keyword: (res.keyword || []).map((item) => mapRetrievalHit(item as Record<string, unknown>, "keyword")),
    vector: (res.vector || []).map((item) => mapRetrievalHit(item as Record<string, unknown>, "vector")),
    graph: (res.graph || []).map((item) => mapRetrievalHit(item as Record<string, unknown>, "graph")),
    diff: {
      sharedSlugs: res.diff?.sharedSlugs || [],
      vectorOnlySlugs: res.diff?.vectorOnlySlugs || [],
      graphOnlySlugs: res.diff?.graphOnlySlugs || [],
      keywordOnlySlugs: res.diff?.keywordOnlySlugs || [],
      takeaway: res.diff?.takeaway || "",
    },
  };
}
