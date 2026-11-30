import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronRight,
  Code2,
  FileText,
  Folder,
  FolderOpen,
  Link2,
  Map as MapIcon,
  Network,
  Search,
  Tag,
  X,
} from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { ObsidianKnowledgeGraph } from "@/components/ObsidianKnowledgeGraph";
import { Virtual7Logo } from "@/components/Virtual7Logo";
import { Badge } from "@/components/ui/badge";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { VaultMarkdownRenderer } from "@/components/vault/VaultMarkdownRenderer";
import {
  DEFAULT_MODULE_ID,
  fetchModuleData,
  fetchModuleSearchIndex,
} from "@/lib/moduleLoader";
import type { CorpusSearchIndex, VaultArticle, WorkshopDataset } from "@/types/workshop";

const L2_MODULE_ID = "context-engineering-projekt";
const INDEX_DOC_KEY = "_index";

function normSearch(text: string): string {
  return String(text || "")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

function parseDocFromHash(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const rawHash = window.location.hash || "";
  const qIdx = rawHash.indexOf("?");
  if (qIdx < 0) return undefined;
  const params = new URLSearchParams(rawHash.slice(qIdx + 1));
  const doc = params.get("doc");
  return doc ? doc.trim() : undefined;
}

function buildRawMarkdownForArticle(
  art: VaultArticle,
  body: string,
  groupFieldLabel: string
): string {
  const frontmatter = [
    "---",
    `title: "${art.title}"`,
    `category: ${art.category}`,
    `${groupFieldLabel.toLowerCase()}: "${art.group || art.habitat || "Allgemein"}"`,
    `status: "${art.status}"`,
    `source_file: "${art.source_file}"`,
    `tags: [${art.tags.join(", ")}]`,
    "---",
    "",
  ].join("\n");
  return `${frontmatter}${body.trim()}\n`;
}

export function VaultReaderPage({
  moduleId = DEFAULT_MODULE_ID,
  initialDoc,
}: {
  moduleId?: string;
  initialDoc?: string;
}) {
  const [data, setData] = useState<WorkshopDataset | null>(null);
  const [corpusIndex, setCorpusIndex] = useState<CorpusSearchIndex>({});
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setData(null);
    setLoadError(null);
    Promise.all([
      fetchModuleData(moduleId),
      fetchModuleSearchIndex(moduleId).catch(() => ({} as CorpusSearchIndex)),
    ])
      .then(([loadedData, loadedIndex]) => {
        if (!active) return;
        setData(loadedData);
        setCorpusIndex(loadedIndex);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : "Wissensbasis konnte nicht geladen werden."
        );
      });
    return () => {
      active = false;
    };
  }, [moduleId]);

  if (loadError) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
        <p className="text-lg font-bold text-destructive">{loadError}</p>
        <a
          href={moduleId === DEFAULT_MODULE_ID ? "#/" : `#/m/${encodeURIComponent(moduleId)}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-card px-4 text-sm font-medium hover:bg-muted"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Zurück zum Workshop</span>
        </a>
      </main>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background p-6 text-sm text-muted-foreground">
        Obsidian-Vault-Reader wird geladen…
      </div>
    );
  }

  return (
    <VaultReaderInner
      key={moduleId}
      data={data}
      corpusIndex={corpusIndex}
      moduleId={moduleId}
      initialDoc={initialDoc}
    />
  );
}

function VaultReaderInner({
  data,
  corpusIndex,
  moduleId,
  initialDoc,
}: {
  data: WorkshopDataset;
  corpusIndex: CorpusSearchIndex;
  moduleId: string;
  initialDoc?: string;
}) {
  const articles = data.vaultArticles;
  const indexMd = data.stages.find((s) => s.indexMd)?.indexMd || data.stages[2]?.indexMd || "";
  const isL2 = moduleId === L2_MODULE_ID || data.level === "L2" || data.level === "L3";
  const unitPlural = isL2 ? "Dokumente" : "Artikel";
  const groupFieldLabel = data.taxonomy?.groupFieldLabel || "Bereich";
  const defaultSlug =
    data.taxonomy?.defaultSelectedSlug || articles[0]?.slug || INDEX_DOC_KEY;

  const bySlug = useMemo(() => {
    const map = new Map<string, VaultArticle>();
    for (const art of articles) map.set(art.slug, art);
    return map;
  }, [articles]);

  const resolveInitialDoc = useCallback(
    (requested?: string): string => {
      const candidate = requested || parseDocFromHash();
      if (candidate === INDEX_DOC_KEY && indexMd) return INDEX_DOC_KEY;
      if (candidate && bySlug.has(candidate)) return candidate;
      return bySlug.has(defaultSlug) ? defaultSlug : articles[0]?.slug || INDEX_DOC_KEY;
    },
    [articles, bySlug, defaultSlug, indexMd]
  );

  const [selectedDoc, setSelectedDoc] = useState<string>(() => resolveInitialDoc(initialDoc));
  const [docViewMode, setDocViewMode] = useState<"read" | "raw">("read");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});
  const [mobilePane, setMobilePane] = useState<"explorer" | "reader" | "graph">("reader");

  useEffect(() => {
    if (!initialDoc) return;
    const resolved = resolveInitialDoc(initialDoc);
    setSelectedDoc(resolved);
  }, [initialDoc, resolveInitialDoc]);

  const syncUrlDoc = useCallback(
    (docKey: string) => {
      if (typeof window === "undefined") return;
      const baseHash =
        moduleId === DEFAULT_MODULE_ID
          ? "#/vault"
          : `#/m/${encodeURIComponent(moduleId)}/vault`;
      const nextHash = `${baseHash}?doc=${encodeURIComponent(docKey)}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}${nextHash}`
        );
      }
    },
    [moduleId]
  );

  const handleSelectDoc = useCallback(
    (docKey: string) => {
      if (docKey === INDEX_DOC_KEY) {
        if (!indexMd) return;
        setSelectedDoc(INDEX_DOC_KEY);
        syncUrlDoc(INDEX_DOC_KEY);
        setMobilePane("reader");
        return;
      }
      if (!bySlug.has(docKey)) return;
      setSelectedDoc(docKey);
      syncUrlDoc(docKey);
      setMobilePane("reader");
    },
    [bySlug, indexMd, syncUrlDoc]
  );

  // Backlinks: all articles that link to target slug via `related` or `[[slug]]` in full text
  const backlinksMap = useMemo(() => {
    const map = new Map<string, VaultArticle[]>();
    for (const art of articles) map.set(art.slug, []);
    for (const src of articles) {
      const targets = new Set<string>(src.related || []);
      const body = corpusIndex[src.slug] || "";
      const re = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(body)) !== null) {
        const slugCandidate = m[1].trim().toLowerCase();
        if (bySlug.has(slugCandidate)) {
          targets.add(slugCandidate);
        }
      }
      for (const t of targets) {
        if (t === src.slug) continue;
        const list = map.get(t);
        if (list) list.push(src);
      }
    }
    return map;
  }, [articles, bySlug, corpusIndex]);

  // Filtered articles for Left Pane
  const filteredArticles = useMemo(() => {
    const qRaw = searchQuery.trim().toLowerCase();
    const qNorm = normSearch(searchQuery.trim());
    if (!qRaw) return articles;
    return articles.filter((art) => {
      const grp = art.group || art.habitat || "";
      const fullText = corpusIndex[art.slug] || "";
      return (
        art.title.toLowerCase().includes(qRaw) ||
        normSearch(art.title).includes(qNorm) ||
        art.slug.toLowerCase().includes(qRaw) ||
        art.category.toLowerCase().includes(qRaw) ||
        grp.toLowerCase().includes(qRaw) ||
        normSearch(grp).includes(qNorm) ||
        art.summary.toLowerCase().includes(qRaw) ||
        art.tags.some((t) => t.toLowerCase().includes(qRaw) || normSearch(t).includes(qNorm)) ||
        fullText.toLowerCase().includes(qRaw)
      );
    });
  }, [articles, corpusIndex, searchQuery]);

  // Grouped folders by category
  const folderGroups = useMemo(() => {
    const catDefs = data.taxonomy?.categories || [];
    const orderMap = new Map<string, number>();
    const labelMap = new Map<string, string>();
    const colorMap = new Map<string, string>();
    catDefs.forEach((c, idx) => {
      orderMap.set(c.id, idx);
      labelMap.set(c.id, c.plural || c.label || c.id);
      colorMap.set(c.id, c.color);
    });

    const buckets = new Map<string, VaultArticle[]>();
    for (const art of filteredArticles) {
      const key = art.category || "allgemein";
      const list = buckets.get(key) || [];
      list.push(art);
      buckets.set(key, list);
    }

    return Array.from(buckets.entries())
      .sort(([a], [b]) => {
        const oa = orderMap.has(a) ? orderMap.get(a)! : 999;
        const ob = orderMap.has(b) ? orderMap.get(b)! : 999;
        if (oa !== ob) return oa - ob;
        return a.localeCompare(b, "de");
      })
      .map(([catId, items]) => ({
        id: catId,
        label: labelMap.get(catId) || catId.charAt(0).toUpperCase() + catId.slice(1),
        color: colorMap.get(catId) || "#6E8A12",
        items: [...items].sort((a, b) => a.title.localeCompare(b.title, "de")),
      }));
  }, [data.taxonomy?.categories, filteredArticles]);

  const isIndexSelected = selectedDoc === INDEX_DOC_KEY;
  const selectedArticle = !isIndexSelected ? bySlug.get(selectedDoc) || articles[0] : undefined;
  const graphSelectedSlug = selectedArticle?.slug || defaultSlug;

  const activeBody = isIndexSelected
    ? indexMd
    : selectedArticle
      ? corpusIndex[selectedArticle.slug] || selectedArticle.summary || ""
      : "";

  const activeRawMarkdown = isIndexSelected
    ? indexMd
    : selectedArticle
      ? buildRawMarkdownForArticle(selectedArticle, activeBody, groupFieldLabel)
      : "";

  const outgoingArticles = useMemo(() => {
    if (!selectedArticle) return [] as VaultArticle[];
    return selectedArticle.related
      .map((s) => bySlug.get(s))
      .filter((a): a is VaultArticle => Boolean(a));
  }, [bySlug, selectedArticle]);

  const incomingBacklinks = useMemo(() => {
    if (!selectedArticle) return [] as VaultArticle[];
    return backlinksMap.get(selectedArticle.slug) || [];
  }, [backlinksMap, selectedArticle]);

  const backToWorkshopHref =
    moduleId === DEFAULT_MODULE_ID ? "#/" : `#/m/${encodeURIComponent(moduleId)}`;
  const activeModuleTitle = isL2 ? "Kernbank 2026" : "Tierwelt";

  return (
    <div
      data-testid="vault-reader-page"
      className="flex min-h-dvh flex-col bg-[#FAFAF8] text-foreground"
    >
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-14 max-w-[1640px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <Virtual7Logo compact className="shrink-0 sm:hidden" />
            <Virtual7Logo className="hidden h-7 shrink-0 sm:block" />
            <Separator orientation="vertical" className="hidden h-5 sm:block" />
            <div className="flex min-w-0 items-center gap-2">
              <Badge variant="lime" className="shrink-0 text-[11px] font-bold">
                Obsidian-Reader
              </Badge>
              <span
                data-testid="vault-active-module-label"
                className="truncate font-display text-xs font-bold text-foreground sm:text-sm"
              >
                {activeModuleTitle} · {articles.length} {unitPlural}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* L1 <-> L2 Quick-Switch */}
            <div
              role="group"
              aria-label="Übungswelt im Reader wechseln"
              className="inline-flex rounded-lg border bg-muted p-0.5 text-xs"
            >
              <HintTooltip
                side="bottom"
                content="Wechselt zur Übungswelt 1 (Tierwelt · 68 öffentliche Wissensartikel)."
              >
                <button
                  type="button"
                  data-testid="vault-switch-l1"
                  aria-pressed={!isL2}
                  onClick={() => {
                    if (isL2) window.location.hash = "#/vault";
                  }}
                  className={`inline-flex min-h-[32px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    !isL2
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Tierwelt (L1)</span>
                </button>
              </HintTooltip>
              <HintTooltip
                side="bottom"
                content="Wechselt zur Übungswelt 2 (Kernbank 2026 · 48 synthetische Enterprise-Dokumente)."
              >
                <button
                  type="button"
                  data-testid="vault-switch-l2"
                  aria-pressed={isL2}
                  onClick={() => {
                    if (!isL2) window.location.hash = `#/m/${L2_MODULE_ID}/vault`;
                  }}
                  className={`inline-flex min-h-[32px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    isL2
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Kernbank 2026 (L2)</span>
                </button>
              </HintTooltip>
            </div>

            <a
              href={backToWorkshopHref}
              data-testid="vault-back-to-workshop"
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-lime hover:bg-secondary/40"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-brand-ink" />
              <span>Zurück zum Workshop</span>
            </a>
          </div>
        </div>

        {/* Mobile / Tablet (< lg) 3-Tab Switcher */}
        <div className="border-t bg-muted/35 px-3 py-1.5 lg:hidden">
          <div
            role="group"
            aria-label="Reader-Bereich wählen"
            className="grid grid-cols-3 gap-1 rounded-lg border bg-muted p-0.5 text-xs"
          >
            <HintTooltip content="Öffnet den Datei- und Ordner-Explorer links mit Volltextsuche.">
              <button
                type="button"
                aria-pressed={mobilePane === "explorer"}
                onClick={() => setMobilePane("explorer")}
                className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-md px-2 py-1 font-semibold transition-colors ${
                  mobilePane === "explorer"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                <Folder className="h-3.5 w-3.5" />
                <span>Dokumente</span>
              </button>
            </HintTooltip>
            <HintTooltip content="Zeigt das aktuell gewählte Dokument im Volltext-Lesemodus.">
              <button
                type="button"
                aria-pressed={mobilePane === "reader"}
                onClick={() => setMobilePane("reader")}
                className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-md px-2 py-1 font-semibold transition-colors ${
                  mobilePane === "reader"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Lesen</span>
              </button>
            </HintTooltip>
            <HintTooltip content="Zeigt den interaktiven Wissens-Graph mit allen direkten Verknüpfungen.">
              <button
                type="button"
                aria-pressed={mobilePane === "graph"}
                onClick={() => setMobilePane("graph")}
                className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-md px-2 py-1 font-semibold transition-colors ${
                  mobilePane === "graph"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                <Network className="h-3.5 w-3.5" />
                <span>Graph</span>
              </button>
            </HintTooltip>
          </div>
        </div>
      </header>

      {/* Main 3-Pane Obsidian Daylight Workspace */}
      <div className="mx-auto grid w-full max-w-[1640px] flex-1 lg:grid-cols-[275px_minmax(0,1fr)_360px] xl:grid-cols-[295px_minmax(0,1fr)_410px]">
        {/* LEFT PANE: Datei- & Ordner-Explorer */}
        <aside
          data-testid="vault-explorer-pane"
          aria-label="Datei- und Ordner-Explorer"
          className={`${
            mobilePane === "explorer" ? "flex" : "hidden"
          } flex-col border-r bg-[#F4F6F0] lg:sticky lg:top-14 lg:flex lg:h-[calc(100dvh-3.5rem)]`}
        >
          <div className="space-y-2.5 border-b p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                Datei-Explorer
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {filteredArticles.length}/{articles.length}
              </span>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Titel, Kategorie oder Volltext…"
                aria-label="Dokumente im Vault durchsuchen"
                className="h-8 bg-white pl-8 pr-8 text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Suche leeren"
                  className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Pinned _index.md */}
            {indexMd && (
              <button
                type="button"
                data-testid="vault-pinned-index"
                onClick={() => handleSelectDoc(INDEX_DOC_KEY)}
                className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                  isIndexSelected
                    ? "border-[#8DA62A] bg-[#EEF3D8] text-[#2F3E05] shadow-xs"
                    : "border-border bg-white text-foreground hover:border-brand-lime"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-mono text-[11px]">_index.md</div>
                  <div className="truncate text-[10px] font-normal text-muted-foreground">
                    Übersichts-Karte der Wissensbasis
                  </div>
                </div>
              </button>
            )}
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-2.5">
            {folderGroups.length === 0 ? (
              <div className="rounded-xl border border-dashed bg-white/80 p-4 text-center text-xs text-muted-foreground">
                0 Treffer für „{searchQuery}“ — genau hier greift{" "}
                <strong className="text-foreground">[Nicht in Quelle]</strong>!
              </div>
            ) : (
              folderGroups.map((grp) => {
                const isCollapsed = Boolean(collapsedFolders[grp.id]) && !searchQuery.trim();
                return (
                  <div key={grp.id} className="space-y-0.5">
                    <button
                      type="button"
                      aria-expanded={!isCollapsed}
                      onClick={() =>
                        setCollapsedFolders((prev) => ({
                          ...prev,
                          [grp.id]: !prev[grp.id],
                        }))
                      }
                      className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-foreground hover:bg-white/70"
                    >
                      {isCollapsed ? (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      )}
                      {isCollapsed ? (
                        <Folder className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
                      ) : (
                        <FolderOpen className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
                      )}
                      <span className="min-w-0 flex-1 truncate">{grp.label}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {grp.items.length}
                      </span>
                    </button>

                    {!isCollapsed && (
                      <div className="ml-3 space-y-0.5 border-l border-border/80 pl-2">
                        {grp.items.map((art) => {
                          const active = !isIndexSelected && selectedArticle?.slug === art.slug;
                          return (
                            <button
                              key={art.slug}
                              type="button"
                              data-testid={`vault-file-${art.slug}`}
                              onClick={() => handleSelectDoc(art.slug)}
                              className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                                active
                                  ? "bg-[#EEF3D8] font-semibold text-[#2F3E05]"
                                  : "text-foreground/85 hover:bg-white/80 hover:text-foreground"
                              }`}
                            >
                              <FileText
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  active ? "text-[#495C0A]" : "text-muted-foreground"
                                }`}
                              />
                              <span className="min-w-0 flex-1 truncate">{art.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* CENTER PANE: Vollständiges Dokument — Read & Inspect */}
        <main
          data-testid="vault-reader-pane"
          className={`${
            mobilePane === "reader" ? "block" : "hidden"
          } min-w-0 bg-white px-4 py-6 sm:px-8 lg:block lg:px-10`}
        >
          <article className="mx-auto max-w-[760px] space-y-6">
            {/* Document Header */}
            <header className="space-y-3 border-b pb-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="lime" className="text-[11px]">
                    {isIndexSelected ? "Übersichts-Karte" : selectedArticle?.category || "Dokument"}
                  </Badge>
                  <code className="rounded bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                    {isIndexSelected ? "_index.md" : selectedArticle?.source_file}
                  </code>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton
                    text={activeRawMarkdown}
                    label="Quelltext (.md) kopieren"
                    variant="outline"
                  />

                  <div
                    role="group"
                    aria-label="Dokument-Ansicht wählen"
                    className="inline-flex rounded-lg border bg-muted p-0.5 text-xs"
                  >
                    <HintTooltip content="Formatiertes Dokument mit Überschriften, Tabellen und klickbaren [[Wikilinks]].">
                      <button
                        type="button"
                        data-testid="vault-view-read"
                        aria-pressed={docViewMode === "read"}
                        onClick={() => setDocViewMode("read")}
                        className={`inline-flex min-h-[30px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                          docViewMode === "read"
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Lesemodus</span>
                      </button>
                    </HintTooltip>
                    <HintTooltip content="Zeigt den unveränderten Markdown-Quelltext inklusive YAML-Kopfbereich an.">
                      <button
                        type="button"
                        data-testid="vault-view-raw"
                        aria-pressed={docViewMode === "raw"}
                        onClick={() => setDocViewMode("raw")}
                        className={`inline-flex min-h-[30px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                          docViewMode === "raw"
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        <span>Quelltext (.md)</span>
                      </button>
                    </HintTooltip>
                  </div>
                </div>
              </div>

              <h1
                data-testid="vault-doc-title"
                className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
              >
                {isIndexSelected
                  ? `Übersichts-Karte (_index.md) · ${activeModuleTitle}`
                  : selectedArticle?.title}
              </h1>

              {!isIndexSelected && selectedArticle && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {(selectedArticle.group || selectedArticle.habitat) && (
                    <span className="inline-flex items-center gap-1 rounded-full border bg-muted/45 px-2.5 py-0.5 text-muted-foreground">
                      <strong className="text-foreground">{groupFieldLabel}:</strong>{" "}
                      {selectedArticle.group || selectedArticle.habitat}
                    </span>
                  )}
                  {selectedArticle.status && (() => {
                    const normStatus = selectedArticle.status.toLowerCase();
                    const isBinding = /verbindlich|aktiv|freigegeben|final/.test(normStatus);
                    const isWarning = /entwurf|veraltet|notiz|vorab|archiv/.test(normStatus);
                    const statusToneClass = isWarning
                      ? "border-amber-500/45 bg-amber-500/15 text-amber-900 dark:text-amber-200"
                      : isBinding
                        ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200"
                        : "bg-muted/45 text-muted-foreground";
                    return (
                      <span
                        data-testid="vault-doc-status-pill"
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-medium ${statusToneClass}`}
                      >
                        <strong>Status:</strong> {selectedArticle.status}
                      </span>
                    );
                  })()}
                  {selectedArticle.tags.slice(0, 5).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full border bg-secondary/35 px-2 py-0.5 font-mono text-[11px] text-brand-ink"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </header>

            {/* Document Body */}
            <div data-testid="vault-doc-body">
              {docViewMode === "raw" ? (
                <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-2xl border bg-muted/35 p-4 font-mono text-xs leading-relaxed text-foreground">
                  {activeRawMarkdown}
                </pre>
              ) : (
                <VaultMarkdownRenderer
                  content={activeBody}
                  articles={articles}
                  onSelectSlug={handleSelectDoc}
                />
              )}
            </div>

            {/* Footer Link Cards (Outgoing [[Wikilinks]] & Incoming Backlinks) */}
            {!isIndexSelected && selectedArticle && (
              <section className="grid gap-4 border-t pt-6 sm:grid-cols-2">
                <div
                  data-testid="vault-outgoing-links"
                  className="space-y-2.5 rounded-2xl border bg-[#FAFAF8] p-4"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    <Link2 className="h-3.5 w-3.5 text-brand-ink" />
                    <span>Ausgehende Verknüpfungen ({outgoingArticles.length})</span>
                  </div>
                  {outgoingArticles.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Keine ausgehenden Verknüpfungen hinterlegt.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {outgoingArticles.map((target) => (
                        <button
                          key={target.slug}
                          type="button"
                          onClick={() => handleSelectDoc(target.slug)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#3F5107] transition-colors hover:border-[#8DA62A] hover:bg-[#EEF3D8]"
                        >
                          <span>[[{target.title}]]</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  data-testid="vault-incoming-backlinks"
                  className="space-y-2.5 rounded-2xl border bg-[#FAFAF8] p-4"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    <ArrowUpRight className="h-3.5 w-3.5 text-brand-ink" />
                    <span>Eingehende Verweise / Backlinks ({incomingBacklinks.length})</span>
                  </div>
                  {incomingBacklinks.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Noch keine eingehenden Verweise aus anderen Dokumenten.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {incomingBacklinks.map((src) => (
                        <button
                          key={src.slug}
                          type="button"
                          onClick={() => handleSelectDoc(src.slug)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-foreground transition-colors hover:border-[#8DA62A] hover:bg-[#EEF3D8] hover:text-[#3F5107]"
                        >
                          <span>[[{src.title}]]</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}
          </article>
        </main>

        {/* RIGHT PANE: Interaktiver Graph & Verbindungen */}
        <aside
          data-testid="vault-graph-pane"
          aria-label="Interaktiver Graph und Verbindungen"
          className={`${
            mobilePane === "graph" ? "block" : "hidden"
          } border-l bg-[#F4F6F0] p-3 lg:sticky lg:top-14 lg:block lg:h-[calc(100dvh-3.5rem)] lg:overflow-y-auto`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                <Network className="h-3.5 w-3.5 text-brand-ink" />
                <span>Lokaler Graph &amp; Netz</span>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">
                Klick öffnet Dokument
              </span>
            </div>

            <ObsidianKnowledgeGraph
              articles={articles}
              vaultIndexMarkdown={indexMd}
              taxonomy={data.taxonomy}
              unitLabel={unitPlural}
              moduleId={moduleId}
              corpusIndex={corpusIndex}
              compactRightPane
              externalSelectedSlug={graphSelectedSlug}
              onSelectSlug={handleSelectDoc}
            />

            {!isIndexSelected && selectedArticle && (
              <div className="rounded-xl border bg-white p-3 text-xs">
                <div className="font-semibold text-foreground">Aktiver Knoten im Fokus</div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  <strong>{selectedArticle.title}</strong> verweist auf{" "}
                  <strong>{outgoingArticles.length}</strong> weitere {unitPlural} und wird von{" "}
                  <strong>{incomingBacklinks.length}</strong> {unitPlural} referenziert.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
