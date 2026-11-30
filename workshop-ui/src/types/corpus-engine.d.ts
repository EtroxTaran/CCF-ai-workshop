declare module "@shared/corpus-engine.mjs" {
  export function normalize(text: string): string;
  export function tokenize(text: string): string[];
  export function parseFrontmatter(markdown: string): {
    meta: Record<string, string | string[]>;
    body: string;
  };
  export function extractSnippet(body: string, queryTokens?: string[], maxLen?: number): string;
  export function searchCorpus(
    articles: Record<string, unknown>[],
    query: string,
    limitOrOptions?: number | { limit?: number; category?: string }
  ): Array<{
    slug: string;
    title: string;
    category: string;
    habitat?: string;
    group?: string;
    status?: string;
    rel_path?: string;
    source_file?: string;
    wikilink: string;
    related_wikilinks?: string[];
    matched_tokens?: string[];
    score: number;
    snippet: string;
  }>;
  export function verifyClaim(
    articles: Record<string, unknown>[],
    claim: string
  ): {
    claim: string;
    status: "belegt" | "teilweise" | "nicht_belegt" | "widerspruch";
    confidence_label: string;
    matched_token_ratio: number;
    mismatch_reasons?: string[];
    evidence: Array<{
      slug: string;
      title: string;
      category: string;
      habitat?: string;
      group?: string;
      status?: string;
      rel_path?: string;
      source_file?: string;
      wikilink: string;
      related_wikilinks?: string[];
      matched_tokens?: string[];
      score: number;
      snippet: string;
    }>;
  };
  export function lintVault(
    articles: Record<string, unknown>[],
    searchIndex?: Record<string, string>,
    extraMeta?: { indexMarkdown?: string; linkedSlugs?: string[] }
  ): {
    totalArticles: number;
    orphanCount: number;
    orphans: Array<{ slug: string; title: string }>;
    brokenLinkCount: number;
    brokenLinks: Array<{ sourceSlug: string; targetSlug: string }>;
    conflictCount: number;
    conflicts: Array<{
      topicTokens: string[];
      claims: Array<{ slug: string; sentence: string; numbers: string[] }>;
      reason: string;
    }>;
  };
}
