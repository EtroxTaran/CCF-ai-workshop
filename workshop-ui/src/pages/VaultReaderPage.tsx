import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Code2,
  Crosshair,
  FileText,
  Folder,
  FolderOpen,
  Link2,
  ListTree,
  Map as MapIcon,
  Maximize2,
  Moon,
  Network,
  PanelLeft,
  PanelRight,
  Search,
  Sun,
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
import { VaultLocalGraph } from "@/components/vault/VaultLocalGraph";
import {
  VaultMarkdownRenderer,
  extractMarkdownHeadings,
} from "@/components/vault/VaultMarkdownRenderer";
import {
  DEFAULT_MODULE_ID,
  fetchModuleData,
  fetchModuleSearchIndex,
} from "@/lib/moduleLoader";
import type { CorpusSearchIndex, VaultArticle, WorkshopDataset } from "@/types/workshop";

const L2_MODULE_ID = "context-engineering-projekt";
const INDEX_DOC_KEY = "_index";
const THEME_STORAGE_KEY = "v7-vault-theme-v1";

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

function extractBodySnippet(body: string, query: string): string | null {
  const q = query.trim().toLowerCase();
  if (!q || !body) return null;
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  for (const line of lines) {
    const clean = line.trim();
    if (!clean || clean === "---" || clean.startsWith("title:")) continue;
    const idx = clean.toLowerCase().indexOf(q);
    if (idx >= 0) {
      const start = Math.max(0, idx - 26);
      const end = Math.min(clean.length, idx + q.length + 52);
      const prefix = start > 0 ? "…" : "";
      const suffix = end < clean.length ? "…" : "";
      return `${prefix}${clean.slice(start, end).replace(/[#*`]/g, "")}${suffix}`;
    }
  }
  return null;
}

function extractBacklinkSnippet(
  sourceBody: string,
  targetArt: VaultArticle
): string | null {
  if (!sourceBody) return null;
  const lines = sourceBody.replace(/\r\n/g, "\n").split("\n");
  const slugNeedle = targetArt.slug.toLowerCase();
  const titleNeedle = targetArt.title.toLowerCase();
  for (const rawLine of lines) {
    const clean = rawLine.trim();
    if (!clean || clean.startsWith("---")) continue;
    const lower = clean.toLowerCase();
    if (lower.includes(`[[${slugNeedle}`) || lower.includes(titleNeedle)) {
      const plain = clean
        .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_m, t, a) => String(a || t))
        .replace(/[*`#]/g, "")
        .trim();
      return plain.length > 105 ? `${plain.slice(0, 102).trimEnd()}…` : plain;
    }
  }
  return null;
}

function renderHighlightedText(text: string, query: string, highlightCls: string): ReactNode {
  const q = query.trim();
  if (!q) return text;
  const lowerText = text.toLowerCase();
  const lowerQ = q.toLowerCase();
  const idx = lowerText.indexOf(lowerQ);
  if (idx < 0) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className={`rounded px-0.5 ${highlightCls}`}>
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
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
      <main className="flex h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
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
      <div className="flex h-dvh items-center justify-center bg-background p-6 text-sm text-muted-foreground">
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
  const unitSingular = isL2 ? "Dokument" : "Artikel";
  const unitPluralDative = isL2 ? "Dokumenten" : "Artikeln";
  const groupFieldLabel = data.taxonomy?.groupFieldLabel || "Bereich";
  const defaultSlug =
    data.taxonomy?.defaultSelectedSlug || articles[0]?.slug || INDEX_DOC_KEY;

  const bySlug = useMemo(() => {
    const map = new Map<string, VaultArticle>();
    for (const art of articles) map.set(art.slug, art);
    return map;
  }, [articles]);

  const titleToSlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const art of articles) {
      map.set(art.slug.toLowerCase(), art.slug);
      map.set(normSearch(art.title), art.slug);
    }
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

  const initialKey = useMemo(() => resolveInitialDoc(initialDoc), [initialDoc, resolveInitialDoc]);
  const [selectedDoc, setSelectedDoc] = useState<string>(initialKey);
  const [historyStack, setHistoryStack] = useState<string[]>([initialKey]);
  const [historyIdx, setHistoryIdx] = useState<number>(0);

  const [docViewMode, setDocViewMode] = useState<"read" | "raw">("read");
  const [centerMode, setCenterMode] = useState<"doc" | "fullgraph">("doc");
  const [rightTab, setRightTab] = useState<"graph" | "links" | "outline">("graph");
  const [leftOpen, setLeftOpen] = useState<boolean>(true);
  const [rightOpen, setRightOpen] = useState<boolean>(true);
  const [mobilePane, setMobilePane] = useState<"explorer" | "reader" | "graph">("reader");

  const [obsidianTheme, setObsidianTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const isDark = obsidianTheme === "dark";

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});
  const [showYamlProps, setShowYamlProps] = useState<boolean>(false);

  const [quickSwitcherOpen, setQuickSwitcherOpen] = useState<boolean>(false);
  const [quickQuery, setQuickQuery] = useState<string>("");
  const [quickCursor, setQuickCursor] = useState<number>(0);

  const readerScrollRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const quickInputRef = useRef<HTMLInputElement | null>(null);
  const fileButtonRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, obsidianTheme);
    } catch {
      // Ignore storage errors
    }
  }, [obsidianTheme]);

  useEffect(() => {
    if (!initialDoc) return;
    const resolved = resolveInitialDoc(initialDoc);
    setSelectedDoc(resolved);
    setHistoryStack((prev) =>
      prev[historyIdx] === resolved ? prev : [...prev.slice(0, historyIdx + 1), resolved]
    );
  }, [initialDoc, resolveInitialDoc]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reset center reading scroll to top on every document change
  useEffect(() => {
    if (readerScrollRef.current) {
      readerScrollRef.current.scrollTop = 0;
    }
  }, [selectedDoc, centerMode]);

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
      } else if (!bySlug.has(docKey)) {
        return;
      }

      setCenterMode("doc");
      setMobilePane("reader");
      syncUrlDoc(docKey);

      if (docKey !== selectedDoc) {
        setSelectedDoc(docKey);
        setHistoryStack((prev) => {
          const head = prev.slice(0, historyIdx + 1);
          if (head[head.length - 1] === docKey) return head;
          const next = [...head, docKey].slice(-30);
          setHistoryIdx(next.length - 1);
          return next;
        });
      }
    },
    [bySlug, historyIdx, indexMd, selectedDoc, syncUrlDoc]
  );

  const canGoBack = historyIdx > 0;
  const canGoForward = historyIdx < historyStack.length - 1;

  const navigateHistory = useCallback(
    (delta: -1 | 1) => {
      const nextIdx = historyIdx + delta;
      if (nextIdx < 0 || nextIdx >= historyStack.length) return;
      const target = historyStack[nextIdx];
      if (!target) return;
      setHistoryIdx(nextIdx);
      setSelectedDoc(target);
      setCenterMode("doc");
      setMobilePane("reader");
      syncUrlDoc(target);
    },
    [historyIdx, historyStack, syncUrlDoc]
  );

  // Unified outgoing + backlinks graph across both `related` and full-text `[[wikilinks]]`
  const { outgoingMap, backlinksMap } = useMemo(() => {
    const outMap = new Map<string, Set<string>>();
    const inMap = new Map<string, VaultArticle[]>();
    for (const art of articles) {
      outMap.set(art.slug, new Set());
      inMap.set(art.slug, []);
    }

    for (const src of articles) {
      const targets = outMap.get(src.slug)!;
      for (const rel of src.related || []) {
        if (rel !== src.slug && bySlug.has(rel)) targets.add(rel);
      }
      const body = corpusIndex[src.slug] || "";
      const re = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(body)) !== null) {
        const rawTarget = m[1].trim();
        const candidate =
          bySlug.has(rawTarget)
            ? rawTarget
            : titleToSlug.get(rawTarget.toLowerCase()) || titleToSlug.get(normSearch(rawTarget));
        if (candidate && candidate !== src.slug && bySlug.has(candidate)) {
          targets.add(candidate);
        }
      }
      for (const targetSlug of targets) {
        inMap.get(targetSlug)?.push(src);
      }
    }

    return { outgoingMap: outMap, backlinksMap: inMap };
  }, [articles, bySlug, corpusIndex, titleToSlug]);

  // Filtered articles for Left Explorer (Search + Tag filter)
  const filteredArticles = useMemo(() => {
    const qRaw = searchQuery.trim().toLowerCase();
    const qNorm = normSearch(searchQuery.trim());
    return articles.filter((art) => {
      if (activeTagFilter && !art.tags.includes(activeTagFilter)) {
        return false;
      }
      if (!qRaw) return true;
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
  }, [activeTagFilter, articles, corpusIndex, searchQuery]);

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

  const allFoldersCollapsed = useMemo(
    () => folderGroups.length > 0 && folderGroups.every((g) => Boolean(collapsedFolders[g.id])),
    [collapsedFolders, folderGroups]
  );

  const toggleAllFolders = useCallback(() => {
    const nextVal = !allFoldersCollapsed;
    const next: Record<string, boolean> = {};
    for (const g of folderGroups) next[g.id] = nextVal;
    setCollapsedFolders(next);
  }, [allFoldersCollapsed, folderGroups]);

  const revealActiveInExplorer = useCallback(() => {
    setLeftOpen(true);
    setMobilePane("explorer");
    if (selectedDoc !== INDEX_DOC_KEY) {
      const art = bySlug.get(selectedDoc);
      if (art) {
        setCollapsedFolders((prev) => ({ ...prev, [art.category]: false }));
      }
      window.requestAnimationFrame(() => {
        fileButtonRefs.current.get(selectedDoc)?.scrollIntoView({
          block: "nearest",
          behavior: "smooth",
        });
      });
    }
  }, [bySlug, selectedDoc]);

  const isIndexSelected = selectedDoc === INDEX_DOC_KEY;
  const selectedArticle = !isIndexSelected ? bySlug.get(selectedDoc) || articles[0] : undefined;
  const graphSelectedSlug = selectedArticle?.slug || null;

  const activeCategoryLabel = useMemo(() => {
    if (isIndexSelected) return "Übersicht";
    if (!selectedArticle) return "Dokument";
    const found = data.taxonomy?.categories?.find((c) => c.id === selectedArticle.category);
    return found?.plural || found?.label || selectedArticle.category;
  }, [data.taxonomy?.categories, isIndexSelected, selectedArticle]);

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

  const headings = useMemo(
    () => extractMarkdownHeadings(activeBody, true),
    [activeBody]
  );

  const outgoingArticles = useMemo(() => {
    if (!selectedArticle) return [] as VaultArticle[];
    const slugSet = outgoingMap.get(selectedArticle.slug) || new Set<string>();
    return Array.from(slugSet)
      .map((s) => bySlug.get(s))
      .filter((a): a is VaultArticle => Boolean(a))
      .sort((a, b) => a.title.localeCompare(b.title, "de"));
  }, [bySlug, outgoingMap, selectedArticle]);

  const incomingBacklinks = useMemo(() => {
    if (!selectedArticle) return [] as VaultArticle[];
    return [...(backlinksMap.get(selectedArticle.slug) || [])].sort((a, b) =>
      a.title.localeCompare(b.title, "de")
    );
  }, [backlinksMap, selectedArticle]);

  const connectedNeighborArticles = useMemo(() => {
    if (!selectedArticle) return [] as VaultArticle[];
    const seen = new Set<string>();
    const combined: VaultArticle[] = [];
    for (const a of [...outgoingArticles, ...incomingBacklinks]) {
      if (a.slug === selectedArticle.slug || seen.has(a.slug)) continue;
      seen.add(a.slug);
      combined.push(a);
    }
    return combined;
  }, [incomingBacklinks, outgoingArticles, selectedArticle]);

  const connectedSlugs = useMemo(
    () => connectedNeighborArticles.map((a) => a.slug),
    [connectedNeighborArticles]
  );

  // Quick Switcher results (relevance-ranked so exact/title/slug matches win before body mentions)
  const quickResults = useMemo(() => {
    const qRaw = quickQuery.trim().toLowerCase();
    const qNorm = normSearch(quickQuery.trim());
    const scored: {
      key: string;
      title: string;
      subtitle: string;
      badge: string;
      score: number;
    }[] = [];

    if (indexMd) {
      const idxTitleHit =
        !qRaw || "_index.md".includes(qRaw) || "uebersicht".includes(qNorm);
      const idxBodyHit = qRaw ? indexMd.toLowerCase().includes(qRaw) : false;
      if (idxTitleHit || idxBodyHit) {
        scored.push({
          key: INDEX_DOC_KEY,
          title: `Übersichts-Karte (_index.md)`,
          subtitle: "Einstiegskarte & Verzeichnis der Wissensbasis",
          badge: "Index",
          score: !qRaw ? 90 : idxTitleHit ? 65 : 15,
        });
      }
    }

    for (const art of articles) {
      const grp = art.group || art.habitat || "";
      const fullText = corpusIndex[art.slug] || "";
      const titleLower = art.title.toLowerCase();
      const titleNorm = normSearch(art.title);
      const slugLower = art.slug.toLowerCase();

      let score = 0;
      if (!qRaw) {
        score = 50;
      } else if (slugLower === qRaw || titleLower === qRaw || titleNorm === qNorm) {
        score = 100;
      } else if (slugLower.startsWith(qRaw) || titleLower.startsWith(qRaw) || titleNorm.startsWith(qNorm)) {
        score = 85;
      } else if (slugLower.includes(qRaw) || titleLower.includes(qRaw) || titleNorm.includes(qNorm)) {
        score = 70;
      } else if (
        grp.toLowerCase().includes(qRaw) ||
        normSearch(grp).includes(qNorm) ||
        art.tags.some((t) => t.toLowerCase().includes(qRaw) || normSearch(t).includes(qNorm))
      ) {
        score = 45;
      } else if (fullText.toLowerCase().includes(qRaw)) {
        score = 20;
      }

      if (score > 0) {
        const snippet =
          score < 70 && qRaw ? extractBodySnippet(fullText, quickQuery) : null;
        scored.push({
          key: art.slug,
          title: art.title,
          subtitle: snippet || `${grp} · ${art.source_file}`,
          badge: art.category,
          score,
        });
      }
    }

    return scored
      .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "de"))
      .slice(0, 16);
  }, [articles, corpusIndex, indexMd, quickQuery]);

  // Global keyboard shortcuts inside Obsidian Workbench
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickQuery("");
        setQuickCursor(0);
        setQuickSwitcherOpen((prev) => !prev);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key === "\\") {
        e.preventDefault();
        setLeftOpen((prev) => !prev);
        return;
      }

      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        navigateHistory(-1);
        return;
      }

      if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        navigateHistory(1);
        return;
      }

      if (e.key === "Escape" && quickSwitcherOpen) {
        e.preventDefault();
        setQuickSwitcherOpen(false);
        return;
      }

      if (!isInput && e.key === "/") {
        e.preventDefault();
        setLeftOpen(true);
        window.requestAnimationFrame(() => searchInputRef.current?.focus());
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigateHistory, quickSwitcherOpen]);

  useEffect(() => {
    if (quickSwitcherOpen) {
      window.requestAnimationFrame(() => quickInputRef.current?.focus());
    }
  }, [quickSwitcherOpen]);

  const backToWorkshopHref =
    moduleId === DEFAULT_MODULE_ID ? "#/" : `#/m/${encodeURIComponent(moduleId)}`;
  const activeModuleTitle = isL2 ? "Kernbank 2026" : "Tierwelt";

  // Obsidian Theme Tokens (Daylight vs. Obsidian Graphite Dark)
  const ui = isDark
    ? {
        shell: "bg-[#0B0F0A] text-[#F2F4EE]",
        topBar: "border-[#232B20] bg-[#111610] text-[#F2F4EE]",
        sidebar: "border-[#232B20] bg-[#111610] text-[#D3DACD]",
        centerBg: "bg-[#0B0F0A] text-[#F2F4EE]",
        subBar: "border-[#232B20] bg-[#111610]/80 text-[#CBD5C0]",
        muted: "text-[#9FA998]",
        card: "border-[#232B20] bg-[#141A12]",
        input: "border-[#2A3427] bg-[#0B0F0A] text-[#F2F4EE] placeholder:text-[#737C6D]",
        controlGroup: "border-[#232B20] bg-[#0B0F0A]",
        tabActive: "bg-[#1F2A1C] text-[#A9C23F] font-semibold",
        tabIdle: "text-[#9FA998] hover:text-[#F2F4EE]",
        fileActive: "border-l-2 border-[#A9C23F] bg-[#1A2417] text-[#F2F4EE] font-semibold",
        fileIdle: "text-[#CBD5C0] hover:bg-[#171E15] hover:text-[#F2F4EE]",
        iconBtn: "border-[#232B20] bg-[#141A12] text-[#CBD5C0] hover:border-[#A9C23F]/60 hover:text-[#F2F4EE]",
        chip: "border-[#2A3427] bg-[#161D14] text-[#CBD5C0] hover:border-[#A9C23F]/60 hover:text-[#A9C23F]",
        chipActive: "border-[#A9C23F] bg-[#1F2A1C] text-[#A9C23F]",
        mark: "bg-[#A9C23F]/30 text-[#F2F4EE]",
        rawBox: "border-[#232B20] bg-[#111610] text-[#D3DACD]",
        modalBg: "border-[#2A3427] bg-[#111610] text-[#F2F4EE]",
      }
    : {
        shell: "bg-[#FAFAF8] text-foreground",
        topBar: "border-border bg-[#F4F6F0] text-foreground",
        sidebar: "border-border bg-[#F4F6F0] text-foreground",
        centerBg: "bg-white text-foreground",
        subBar: "border-border bg-[#FAFAF8]/95 text-foreground",
        muted: "text-muted-foreground",
        card: "border-border bg-[#FAFAF8]",
        input: "border-border bg-white text-foreground placeholder:text-muted-foreground",
        controlGroup: "border-border bg-[#EAECE5]",
        tabActive: "bg-white text-[#2F3E05] font-semibold shadow-2xs",
        tabIdle: "text-muted-foreground hover:text-foreground",
        fileActive: "border-l-2 border-[#6E8A12] bg-[#E8EFCE] text-[#2F3E05] font-semibold",
        fileIdle: "text-foreground/85 hover:bg-white/80 hover:text-foreground",
        iconBtn: "border-border bg-white text-foreground hover:border-[#8DA62A] hover:bg-[#F5F8E9]",
        chip: "border-border bg-[#F4F6F0] text-foreground/85 hover:border-[#8DA62A] hover:text-[#3F5107]",
        chipActive: "border-[#6E8A12] bg-[#EEF3D8] text-[#2F3E05]",
        mark: "bg-[#D9EA9A] text-[#222E04]",
        rawBox: "border-border bg-[#FAFAF8] text-foreground",
        modalBg: "border-border bg-white text-foreground",
      };

  const backTitle = canGoBack
    ? bySlug.get(historyStack[historyIdx - 1])?.title || "_index.md"
    : "Keine vorherige Notiz";
  const forwardTitle = canGoForward
    ? bySlug.get(historyStack[historyIdx + 1])?.title || "_index.md"
    : "Keine nächste Notiz";

  return (
    <div
      data-testid="vault-reader-page"
      className={`flex h-dvh w-full flex-col overflow-hidden ${ui.shell}`}
    >
      {/* Slim Single-Row Obsidian Titlebar */}
      <header className={`flex h-11 shrink-0 items-center justify-between gap-2 border-b px-2.5 sm:px-3.5 ${ui.topBar}`}>
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <HintTooltip side="bottom" content={leftOpen ? "Explorer links einklappen (Strg+\\)" : "Explorer links einblenden (Strg+\\)"}>
            <button
              type="button"
              data-testid="vault-toggle-left"
              aria-label="Datei-Explorer ein- oder ausblenden"
              aria-pressed={leftOpen}
              onClick={() => setLeftOpen((v) => !v)}
              className={`hidden h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors lg:inline-flex ${ui.iconBtn}`}
            >
              <PanelLeft className="h-3.5 w-3.5" />
            </button>
          </HintTooltip>

          <Virtual7Logo compact className="shrink-0 sm:hidden" />
          <Virtual7Logo className="hidden h-5 shrink-0 sm:block" />
          <Separator orientation="vertical" className="hidden h-4 sm:block" />

          <span
            data-testid="vault-active-module-label"
            className="shrink-0 truncate font-display text-xs font-bold"
          >
            {activeModuleTitle} · {articles.length}
          </span>

          {/* Back / Forward Note History */}
          <div className="flex shrink-0 items-center gap-0.5 pl-1">
            <HintTooltip side="bottom" content={`Zurück: ${backTitle} (Alt+←)`}>
              <button
                type="button"
                data-testid="vault-nav-back"
                disabled={!canGoBack}
                aria-label="Vorherige Notiz in Verlauf öffnen"
                onClick={() => navigateHistory(-1)}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors disabled:opacity-35 ${ui.iconBtn}`}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
            </HintTooltip>
            <HintTooltip side="bottom" content={`Vorwärts: ${forwardTitle} (Alt+→)`}>
              <button
                type="button"
                data-testid="vault-nav-forward"
                disabled={!canGoForward}
                aria-label="Nächste Notiz in Verlauf öffnen"
                onClick={() => navigateHistory(1)}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors disabled:opacity-35 ${ui.iconBtn}`}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </HintTooltip>
          </div>

          {/* Live Breadcrumb */}
          <div className={`hidden min-w-0 items-center gap-1 pl-1 text-xs md:flex ${ui.muted}`}>
            <span className="shrink-0">/</span>
            <span className="shrink-0 font-medium">{activeCategoryLabel}</span>
            <span className="shrink-0">/</span>
            <span className="truncate font-semibold text-current">
              {isIndexSelected ? "_index.md" : selectedArticle?.title}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Quick Switcher (Ctrl+K) */}
          <HintTooltip side="bottom" content="Schnellsuche über alle Dateien & Inhalte öffnen (Strg+K)">
            <button
              type="button"
              data-testid="vault-quick-switcher-btn"
              onClick={() => {
                setQuickQuery("");
                setQuickCursor(0);
                setQuickSwitcherOpen(true);
              }}
              className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs transition-colors ${ui.iconBtn}`}
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Schnell öffnen</span>
              <kbd className={`hidden rounded px-1 font-mono text-[10px] sm:inline ${isDark ? "bg-[#232B20] text-[#CBD5C0]" : "bg-muted text-muted-foreground"}`}>
                Strg+K
              </kbd>
            </button>
          </HintTooltip>

          {/* L1 <-> L2 Switch */}
          <div
            role="group"
            aria-label="Übungswelt im Reader wechseln"
            className={`inline-flex rounded-md border p-0.5 text-[11px] ${ui.controlGroup}`}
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
                className={`inline-flex h-6 items-center gap-1 rounded px-2 transition-colors ${
                  !isL2 ? ui.tabActive : ui.tabIdle
                }`}
              >
                <BookOpen className="h-3 w-3" />
                <span className="hidden sm:inline">Tierwelt (L1)</span>
                <span className="sm:hidden">L1</span>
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
                className={`inline-flex h-6 items-center gap-1 rounded px-2 transition-colors ${
                  isL2 ? ui.tabActive : ui.tabIdle
                }`}
              >
                <Building2 className="h-3 w-3" />
                <span className="hidden sm:inline">Kernbank 2026 (L2)</span>
                <span className="sm:hidden">L2</span>
              </button>
            </HintTooltip>
          </div>

          {/* Obsidian Light/Dark Toggle */}
          <HintTooltip
            side="bottom"
            content={isDark ? "Zum hellen Tageslicht-Design wechseln" : "Zum dunklen Obsidian-Design wechseln"}
          >
            <button
              type="button"
              data-testid="vault-theme-toggle"
              aria-label={isDark ? "Helles Reader-Design aktivieren" : "Dunkles Obsidian-Design aktivieren"}
              aria-pressed={isDark}
              onClick={() => setObsidianTheme((t) => (t === "dark" ? "light" : "dark"))}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${ui.iconBtn}`}
            >
              {isDark ? <Sun className="h-3.5 w-3.5 text-[#A9C23F]" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </HintTooltip>

          {/* Right Sidebar Collapse Toggle */}
          <HintTooltip side="bottom" content={rightOpen ? "Inspektor rechts einklappen" : "Inspektor rechts einblenden"}>
            <button
              type="button"
              data-testid="vault-toggle-right"
              aria-label="Rechten Inspektor ein- oder ausblenden"
              aria-pressed={rightOpen}
              onClick={() => setRightOpen((v) => !v)}
              className={`hidden h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors lg:inline-flex ${ui.iconBtn}`}
            >
              <PanelRight className="h-3.5 w-3.5" />
            </button>
          </HintTooltip>

          <a
            href={backToWorkshopHref}
            data-testid="vault-back-to-workshop"
            className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md border px-2.5 text-xs font-semibold transition-colors ${ui.iconBtn}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Zurück zum Workshop</span>
            <span className="sm:hidden">Workshop</span>
          </a>
        </div>
      </header>

      {/* Mobile / Tablet (< lg) 3-Tab Switcher */}
      <div className={`shrink-0 border-b px-2.5 py-1.5 lg:hidden ${ui.topBar}`}>
        <div
          role="group"
          aria-label="Reader-Bereich wählen"
          className={`grid grid-cols-3 gap-1 rounded-lg border p-0.5 text-xs ${ui.controlGroup}`}
        >
          <HintTooltip content="Öffnet den Datei- und Ordner-Explorer links mit Volltextsuche.">
            <button
              type="button"
              aria-pressed={mobilePane === "explorer"}
              onClick={() => setMobilePane("explorer")}
              className={`inline-flex h-7 items-center justify-center gap-1 rounded-md font-semibold transition-colors ${
                mobilePane === "explorer" ? ui.tabActive : ui.tabIdle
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
              className={`inline-flex h-7 items-center justify-center gap-1 rounded-md font-semibold transition-colors ${
                mobilePane === "reader" ? ui.tabActive : ui.tabIdle
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Lesen</span>
            </button>
          </HintTooltip>
          <HintTooltip content="Zeigt den lokalen Wissens-Graph, Backlinks und die Gliederung.">
            <button
              type="button"
              aria-pressed={mobilePane === "graph"}
              onClick={() => setMobilePane("graph")}
              className={`inline-flex h-7 items-center justify-center gap-1 rounded-md font-semibold transition-colors ${
                mobilePane === "graph" ? ui.tabActive : ui.tabIdle
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span>Inspektor</span>
            </button>
          </HintTooltip>
        </div>
      </div>

      {/* Main 3-Pane Locked Obsidian Workbench */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* LEFT PANE: Collapsible File Explorer */}
        <aside
          data-testid="vault-explorer-pane"
          aria-label="Datei- und Ordner-Explorer"
          className={`${
            mobilePane === "explorer" ? "flex w-full" : "hidden"
          } ${leftOpen ? "lg:flex lg:w-[260px]" : "lg:hidden"} min-h-0 shrink-0 flex-col border-r ${ui.sidebar}`}
        >
          <div className={`space-y-2 border-b p-2.5 ${isDark ? "border-[#232B20]" : "border-border"}`}>
            <div className="flex items-center justify-between gap-1">
              <span className={`text-[11px] font-bold uppercase tracking-[0.08em] ${ui.muted}`}>
                Explorer · {filteredArticles.length}/{articles.length}
              </span>
              <div className="flex items-center gap-1">
                <HintTooltip side="bottom" content="Aktive Datei im Ordnerbaum fokussieren">
                  <button
                    type="button"
                    aria-label="Aktive Datei im Explorer zeigen"
                    onClick={revealActiveInExplorer}
                    className={`inline-flex h-6 w-6 items-center justify-center rounded border transition-colors ${ui.iconBtn}`}
                  >
                    <Crosshair className="h-3 w-3" />
                  </button>
                </HintTooltip>
                <HintTooltip side="bottom" content={allFoldersCollapsed ? "Alle Ordner ausklappen" : "Alle Ordner einklappen"}>
                  <button
                    type="button"
                    aria-label={allFoldersCollapsed ? "Alle Ordner ausklappen" : "Alle Ordner einklappen"}
                    onClick={toggleAllFolders}
                    className={`inline-flex h-6 w-6 items-center justify-center rounded border transition-colors ${ui.iconBtn}`}
                  >
                    {allFoldersCollapsed ? (
                      <ChevronsUpDown className="h-3 w-3" />
                    ) : (
                      <ChevronsDownUp className="h-3 w-3" />
                    )}
                  </button>
                </HintTooltip>
              </div>
            </div>

            <div className="relative">
              <Search className={`pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 ${ui.muted}`} />
              <Input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Suchen (/ für Fokus)…"
                aria-label="Dokumente im Vault durchsuchen"
                className={`h-7.5 pl-8 pr-7 text-xs ${ui.input}`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Suche leeren"
                  className={`absolute right-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded ${ui.muted}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {activeTagFilter && (
              <div className="flex items-center justify-between gap-2 rounded-md border border-[#8DA62A]/40 bg-[#A9C23F]/15 px-2 py-1 text-[11px]">
                <span className="truncate font-mono">Tag: #{activeTagFilter}</span>
                <button
                  type="button"
                  onClick={() => setActiveTagFilter(null)}
                  aria-label="Tag-Filter aufheben"
                  className="shrink-0 rounded p-0.5 hover:bg-black/10"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}

            {/* Slim Pinned _index.md */}
            {indexMd && (
              <button
                type="button"
                data-testid="vault-pinned-index"
                onClick={() => handleSelectDoc(INDEX_DOC_KEY)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                  isIndexSelected ? ui.fileActive : ui.fileIdle
                }`}
              >
                <MapIcon className="h-3.5 w-3.5 shrink-0 text-[#8DA62A]" />
                <span className="font-mono text-[11px] font-semibold">_index.md</span>
                <span className={`ml-auto truncate text-[10px] ${ui.muted}`}>Einstiegskarte</span>
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2">
            {folderGroups.length === 0 ? (
              <div className={`rounded-xl border border-dashed p-4 text-center text-xs ${ui.card} ${ui.muted}`}>
                0 Treffer für „{searchQuery || activeTagFilter}“ — genau hier greift{" "}
                <strong className="text-current">[Nicht in Quelle]</strong>!
              </div>
            ) : (
              folderGroups.map((grp) => {
                const isCollapsed = Boolean(collapsedFolders[grp.id]) && !searchQuery.trim() && !activeTagFilter;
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
                      className={`flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-xs font-semibold transition-colors ${ui.fileIdle}`}
                    >
                      {isCollapsed ? (
                        <ChevronRight className={`h-3.5 w-3.5 shrink-0 ${ui.muted}`} />
                      ) : (
                        <ChevronDown className={`h-3.5 w-3.5 shrink-0 ${ui.muted}`} />
                      )}
                      {isCollapsed ? (
                        <Folder className="h-3.5 w-3.5 shrink-0 text-[#8DA62A]" />
                      ) : (
                        <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[#8DA62A]" />
                      )}
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: grp.color }}
                      />
                      <span className="min-w-0 flex-1 truncate">{grp.label}</span>
                      <span className={`font-mono text-[10px] ${ui.muted}`}>{grp.items.length}</span>
                    </button>

                    {!isCollapsed && (
                      <div className={`ml-2.5 space-y-0.5 border-l pl-1.5 ${isDark ? "border-[#232B20]" : "border-border/80"}`}>
                        {grp.items.map((art) => {
                          const active = !isIndexSelected && selectedArticle?.slug === art.slug;
                          const bodySnippet =
                            searchQuery.trim() &&
                            !art.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
                              ? extractBodySnippet(corpusIndex[art.slug] || "", searchQuery)
                              : null;
                          return (
                            <button
                              key={art.slug}
                              ref={(el) => {
                                fileButtonRefs.current.set(art.slug, el);
                              }}
                              type="button"
                              title={art.title}
                              data-testid={`vault-file-${art.slug}`}
                              onClick={() => handleSelectDoc(art.slug)}
                              className={`flex w-full flex-col gap-0.5 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                                active ? ui.fileActive : ui.fileIdle
                              }`}
                            >
                              <span className="line-clamp-2 leading-snug">
                                {renderHighlightedText(art.title, searchQuery, ui.mark)}
                              </span>
                              {bodySnippet && (
                                <span className={`line-clamp-1 text-[10px] ${ui.muted}`}>
                                  {renderHighlightedText(bodySnippet, searchQuery, ui.mark)}
                                </span>
                              )}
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

        {/* CENTER PANE: Generous Editorial Reading Canvas OR Full-Canvas Graph */}
        <main
          data-testid="vault-reader-pane"
          className={`${
            mobilePane === "reader" ? "flex" : "hidden"
          } min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex ${ui.centerBg}`}
        >
          {centerMode === "fullgraph" ? (
            <>
              <div className={`flex h-10 shrink-0 items-center justify-between gap-2 border-b px-4 ${ui.subBar}`}>
                <div className="flex min-w-0 items-center gap-2 text-xs font-semibold">
                  <Network className="h-4 w-4 shrink-0 text-[#8DA62A]" />
                  <span className="truncate">
                    Gesamt-Wissensgraph · {activeModuleTitle} ({articles.length} {unitPlural})
                  </span>
                </div>
                <button
                  type="button"
                  data-testid="vault-exit-fullgraph"
                  onClick={() => setCenterMode("doc")}
                  className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors ${ui.iconBtn}`}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Zurück zum Dokument</span>
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                <ObsidianKnowledgeGraph
                  articles={articles}
                  vaultIndexMarkdown={indexMd}
                  taxonomy={data.taxonomy}
                  unitLabel={unitPlural}
                  moduleId={moduleId}
                  corpusIndex={corpusIndex}
                  darkMode={isDark}
                  externalSelectedSlug={selectedArticle?.slug}
                  onSelectSlug={(slug) => {
                    handleSelectDoc(slug);
                  }}
                />
              </div>
            </>
          ) : (
            <>
              {/* Sticky Document Sub-Toolbar */}
              <div className={`flex h-10 shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-6 ${ui.subBar}`}>
                <div className="flex min-w-0 items-center gap-2">
                  <code className={`truncate rounded px-1.5 py-0.5 font-mono text-[11px] ${isDark ? "bg-[#171E15] text-[#CBD5C0]" : "bg-muted text-muted-foreground"}`}>
                    {isIndexSelected ? "_index.md" : selectedArticle?.source_file}
                  </code>
                  {!isIndexSelected && selectedArticle?.status && (() => {
                    const normStatus = selectedArticle.status.toLowerCase();
                    const isBinding = /verbindlich|aktiv|freigegeben|final/.test(normStatus);
                    const isWarning = /entwurf|veraltet|notiz|vorab|archiv/.test(normStatus);
                    const statusToneClass = isWarning
                      ? "border-amber-500/45 bg-amber-500/15 text-amber-800 dark:text-amber-200"
                      : isBinding
                        ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200"
                        : isDark
                          ? "border-[#2A3427] bg-[#161D14] text-[#CBD5C0]"
                          : "border-border bg-muted/60 text-muted-foreground";
                    return (
                      <span
                        data-testid="vault-doc-status-pill"
                        className={`hidden shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium sm:inline-flex ${statusToneClass}`}
                      >
                        {selectedArticle.status}
                      </span>
                    );
                  })()}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <div
                    role="group"
                    aria-label="Dokument-Ansicht wählen"
                    className={`inline-flex rounded-md border p-0.5 text-[11px] ${ui.controlGroup}`}
                  >
                    <HintTooltip content="Formatiertes Dokument mit Überschriften, Tabellen und klickbaren Verknüpfungen.">
                      <button
                        type="button"
                        data-testid="vault-view-read"
                        aria-pressed={docViewMode === "read"}
                        onClick={() => setDocViewMode("read")}
                        className={`inline-flex h-6 items-center gap-1 rounded px-2 transition-colors ${
                          docViewMode === "read" ? ui.tabActive : ui.tabIdle
                        }`}
                      >
                        <BookOpen className="h-3 w-3" />
                        <span>Lesemodus</span>
                      </button>
                    </HintTooltip>
                    <HintTooltip content="Zeigt den unveränderten Markdown-Quelltext inklusive YAML-Kopfbereich.">
                      <button
                        type="button"
                        data-testid="vault-view-raw"
                        aria-pressed={docViewMode === "raw"}
                        onClick={() => setDocViewMode("raw")}
                        className={`inline-flex h-6 items-center gap-1 rounded px-2 transition-colors ${
                          docViewMode === "raw" ? ui.tabActive : ui.tabIdle
                        }`}
                      >
                        <Code2 className="h-3 w-3" />
                        <span>Quelltext (.md)</span>
                      </button>
                    </HintTooltip>
                  </div>

                  <CopyButton
                    text={activeRawMarkdown}
                    label="Kopieren"
                    variant="outline"
                    className={`h-7 px-2 text-[11px] ${ui.iconBtn}`}
                  />

                  <HintTooltip content={`Öffnet den gesamten ${articles.length}-Dokumente-Graph groß in der Mitte.`}>
                    <button
                      type="button"
                      data-testid="vault-open-fullgraph"
                      onClick={() => setCenterMode("fullgraph")}
                      className={`hidden h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition-colors sm:inline-flex ${ui.iconBtn}`}
                    >
                      <Maximize2 className="h-3 w-3" />
                      <span>Graph</span>
                    </button>
                  </HintTooltip>
                </div>
              </div>

              {/* Independent Scrollable Reading Canvas */}
              <div ref={readerScrollRef} className="min-h-0 flex-1 overflow-y-auto">
                <article className="mx-auto w-full max-w-[820px] space-y-6 px-5 py-7 sm:px-10">
                  <header className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="lime" className="text-[11px]">
                        {isIndexSelected ? "Übersichts-Karte" : activeCategoryLabel}
                      </Badge>
                      {!isIndexSelected && selectedArticle && (selectedArticle.group || selectedArticle.habitat) && (
                        <span className={`text-xs font-medium ${ui.muted}`}>
                          {groupFieldLabel}: {selectedArticle.group || selectedArticle.habitat}
                        </span>
                      )}
                    </div>

                    <h1
                      data-testid="vault-doc-title"
                      className="font-display text-2xl font-extrabold tracking-tight leading-tight sm:text-[32px]"
                    >
                      {isIndexSelected
                        ? `Übersichts-Karte (_index.md) · ${activeModuleTitle}`
                        : selectedArticle?.title}
                    </h1>

                    {/* Sleek Obsidian Properties Strip (Clickable Tags + Collapsible YAML) */}
                    {!isIndexSelected && selectedArticle && (
                      <div className={`space-y-2 border-b pb-4 ${isDark ? "border-[#232B20]" : "border-border"}`}>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          {selectedArticle.tags.map((tag) => {
                            const activeTag = activeTagFilter === tag;
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => {
                                  setActiveTagFilter((prev) => (prev === tag ? null : tag));
                                  setLeftOpen(true);
                                }}
                                title={`Explorer nach #${tag} filtern`}
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                                  activeTag ? ui.chipActive : ui.chip
                                }`}
                              >
                                <Tag className="h-2.5 w-2.5" />
                                <span>#{tag}</span>
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            onClick={() => setShowYamlProps((v) => !v)}
                            className={`ml-auto inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] transition-colors ${ui.muted} hover:text-current`}
                          >
                            <span>{showYamlProps ? "Eigenschaften ausblenden" : "Eigenschaften"}</span>
                            <ChevronDown
                              className={`h-3 w-3 transition-transform ${showYamlProps ? "rotate-180" : ""}`}
                            />
                          </button>
                        </div>

                        {showYamlProps && (
                          <div className={`rounded-xl border p-3 font-mono text-[11px] ${ui.rawBox}`}>
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-y-1">
                              <span className={ui.muted}>Quelle</span>
                              <span className="truncate">{selectedArticle.source_file}</span>
                              <span className={ui.muted}>Kategorie</span>
                              <span>{selectedArticle.category}</span>
                              <span className={ui.muted}>{groupFieldLabel}</span>
                              <span>{selectedArticle.group || selectedArticle.habitat || "—"}</span>
                              <span className={ui.muted}>Status</span>
                              <span>{selectedArticle.status || "—"}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </header>

                  {/* Body: Reading View (No duplicate H1!) OR Line-Numbered Raw View */}
                  <div data-testid="vault-doc-body">
                    {docViewMode === "raw" ? (
                      <div className={`overflow-x-auto rounded-2xl border p-4 font-mono text-xs leading-relaxed ${ui.rawBox}`}>
                        {activeRawMarkdown.split("\n").map((line, lIdx) => (
                          <div key={lIdx} className="flex gap-4 whitespace-pre">
                            <span className={`w-7 shrink-0 select-none text-right opacity-45`}>
                              {lIdx + 1}
                            </span>
                            <span>{line || " "}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <VaultMarkdownRenderer
                        content={activeBody}
                        articles={articles}
                        onSelectSlug={handleSelectDoc}
                        darkMode={isDark}
                        stripLeadingH1
                      />
                    )}
                  </div>

                  {/* Footer Link Cards (Outgoing & Incoming Backlinks) */}
                  {!isIndexSelected && selectedArticle && (
                    <section className={`grid gap-4 border-t pt-6 sm:grid-cols-2 ${isDark ? "border-[#232B20]" : "border-border"}`}>
                      <div
                        data-testid="vault-outgoing-links"
                        className={`space-y-2.5 rounded-2xl border p-4 ${ui.card}`}
                      >
                        <div className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${ui.muted}`}>
                          <Link2 className="h-3.5 w-3.5 text-[#8DA62A]" />
                          <span>Ausgehende Verknüpfungen ({outgoingArticles.length})</span>
                        </div>
                        {outgoingArticles.length === 0 ? (
                          <p className={`text-xs ${ui.muted}`}>
                            Keine ausgehenden Verknüpfungen hinterlegt.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {outgoingArticles.map((target) => (
                              <button
                                key={target.slug}
                                type="button"
                                onClick={() => handleSelectDoc(target.slug)}
                                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-left text-xs font-medium transition-colors ${ui.chip}`}
                              >
                                <span>{target.title}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div
                        data-testid="vault-incoming-backlinks"
                        className={`space-y-2.5 rounded-2xl border p-4 ${ui.card}`}
                      >
                        <div className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${ui.muted}`}>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#8DA62A]" />
                          <span>Eingehende Backlinks ({incomingBacklinks.length})</span>
                        </div>
                        {incomingBacklinks.length === 0 ? (
                          <p className={`text-xs ${ui.muted}`}>
                            Noch keine eingehenden Verweise aus anderen {unitPluralDative}.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {incomingBacklinks.map((src) => (
                              <button
                                key={src.slug}
                                type="button"
                                onClick={() => handleSelectDoc(src.slug)}
                                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-left text-xs font-medium transition-colors ${ui.chip}`}
                              >
                                <span>{src.title}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </section>
                  )}
                </article>
              </div>
            </>
          )}
        </main>

        {/* RIGHT PANE: Tabbed Obsidian Inspector (Graph | Links | Gliederung) */}
        <aside
          data-testid="vault-graph-pane"
          aria-label="Inspektor mit Graph, Backlinks und Gliederung"
          className={`${
            mobilePane === "graph" ? "flex w-full" : "hidden"
          } ${rightOpen ? "lg:flex lg:w-[320px] xl:w-[340px]" : "lg:hidden"} min-h-0 shrink-0 flex-col border-l ${ui.sidebar}`}
        >
          {/* 3-Tab Inspector Header */}
          <div className={`flex h-10 shrink-0 items-center border-b px-2 ${isDark ? "border-[#232B20]" : "border-border"}`}>
            <div
              role="group"
              aria-label="Inspektor-Ansicht wählen"
              className={`grid w-full grid-cols-3 gap-0.5 rounded-md border p-0.5 text-[11px] ${ui.controlGroup}`}
            >
              <HintTooltip side="bottom" content="Zeigt den lokalen Wissens-Graph rund um das aktive Dokument.">
                <button
                  type="button"
                  data-testid="vault-right-tab-graph"
                  aria-pressed={rightTab === "graph"}
                  onClick={() => setRightTab("graph")}
                  className={`inline-flex h-6 items-center justify-center gap-1 rounded transition-colors ${
                    rightTab === "graph" ? ui.tabActive : ui.tabIdle
                  }`}
                >
                  <Network className="h-3 w-3" />
                  <span>Graph</span>
                </button>
              </HintTooltip>
              <HintTooltip side="bottom" content="Listet alle eingehenden Backlinks mit Textauszug sowie ausgehende Verknüpfungen.">
                <button
                  type="button"
                  data-testid="vault-right-tab-links"
                  aria-pressed={rightTab === "links"}
                  onClick={() => setRightTab("links")}
                  className={`inline-flex h-6 items-center justify-center gap-1 rounded transition-colors ${
                    rightTab === "links" ? ui.tabActive : ui.tabIdle
                  }`}
                >
                  <Link2 className="h-3 w-3" />
                  <span>Links ({connectedNeighborArticles.length})</span>
                </button>
              </HintTooltip>
              <HintTooltip side="bottom" content="Inhaltsverzeichnis des aktuellen Dokuments zum direkten Anspringen.">
                <button
                  type="button"
                  data-testid="vault-right-tab-outline"
                  aria-pressed={rightTab === "outline"}
                  onClick={() => setRightTab("outline")}
                  className={`inline-flex h-6 items-center justify-center gap-1 rounded transition-colors ${
                    rightTab === "outline" ? ui.tabActive : ui.tabIdle
                  }`}
                >
                  <ListTree className="h-3 w-3" />
                  <span>Inhalt ({headings.length})</span>
                </button>
              </HintTooltip>
            </div>
          </div>

          {/* Right Tab Content */}
          {rightTab === "graph" && (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <VaultLocalGraph
                articles={articles}
                selectedSlug={graphSelectedSlug}
                isIndexSelected={isIndexSelected}
                connectedSlugs={connectedSlugs}
                taxonomy={data.taxonomy}
                unitSingular={unitSingular}
                unitPluralDative={unitPluralDative}
                darkMode={isDark}
                onSelectSlug={handleSelectDoc}
                onOpenFullGraph={() => {
                  setCenterMode("fullgraph");
                  setMobilePane("reader");
                }}
              />

              {/* Scrollable Quick-Jump Neighbor List underneath Local Graph */}
              <div className="min-h-0 flex-1 overflow-y-auto p-3">
                <div className={`mb-2 text-[10px] font-bold uppercase tracking-[0.08em] ${ui.muted}`}>
                  {isIndexSelected ? "Empfohlene Einstiegs-Hubs" : "Direkte Verbindungen"}
                </div>
                {isIndexSelected ? (
                  <div className="space-y-1">
                    {articles.slice(0, 8).map((art) => (
                      <button
                        key={art.slug}
                        type="button"
                        onClick={() => handleSelectDoc(art.slug)}
                        className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${ui.fileIdle}`}
                      >
                        <span className="truncate font-medium">{art.title}</span>
                        <span className={`shrink-0 text-[10px] ${ui.muted}`}>{art.category}</span>
                      </button>
                    ))}
                  </div>
                ) : connectedNeighborArticles.length === 0 ? (
                  <p className={`text-xs ${ui.muted}`}>Keine direkten Verknüpfungen.</p>
                ) : (
                  <div className="space-y-1">
                    {connectedNeighborArticles.map((art) => (
                      <button
                        key={art.slug}
                        type="button"
                        onClick={() => handleSelectDoc(art.slug)}
                        className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${ui.fileIdle}`}
                      >
                        <span className="truncate font-medium">{art.title}</span>
                        <span className={`shrink-0 text-[10px] ${ui.muted}`}>{art.category}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {rightTab === "links" && (
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3">
              <div className="space-y-2">
                <div className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] ${ui.muted}`}>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#8DA62A]" />
                  <span>Eingehende Backlinks ({incomingBacklinks.length})</span>
                </div>
                {isIndexSelected ? (
                  <p className={`text-xs ${ui.muted}`}>
                    Die Übersichts-Karte dient als zentraler Einstieg für alle {articles.length} {unitPlural}.
                  </p>
                ) : incomingBacklinks.length === 0 ? (
                  <p className={`text-xs ${ui.muted}`}>
                    Keine eingehenden Verweise gefunden.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {incomingBacklinks.map((src) => {
                      const snippet = selectedArticle
                        ? extractBacklinkSnippet(corpusIndex[src.slug] || "", selectedArticle)
                        : null;
                      return (
                        <button
                          key={src.slug}
                          type="button"
                          onClick={() => handleSelectDoc(src.slug)}
                          className={`block w-full rounded-lg border p-2.5 text-left transition-colors ${ui.iconBtn}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-semibold">{src.title}</span>
                            <span className={`shrink-0 text-[10px] ${ui.muted}`}>{src.category}</span>
                          </div>
                          {snippet && (
                            <p className={`mt-1 line-clamp-2 text-[11px] leading-snug ${ui.muted}`}>
                              {snippet}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] ${ui.muted}`}>
                  <Link2 className="h-3.5 w-3.5 text-[#8DA62A]" />
                  <span>Ausgehende Links ({outgoingArticles.length})</span>
                </div>
                {outgoingArticles.length === 0 ? (
                  <p className={`text-xs ${ui.muted}`}>Keine ausgehenden Links.</p>
                ) : (
                  <div className="space-y-1">
                    {outgoingArticles.map((target) => (
                      <button
                        key={target.slug}
                        type="button"
                        onClick={() => handleSelectDoc(target.slug)}
                        className={`flex w-full items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors ${ui.iconBtn}`}
                      >
                        <span className="truncate font-medium">{target.title}</span>
                        <span className={`shrink-0 text-[10px] ${ui.muted}`}>{target.category}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {rightTab === "outline" && (
            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
              <div className={`text-[11px] font-bold uppercase tracking-[0.08em] ${ui.muted}`}>
                Gliederung
              </div>
              {headings.length === 0 ? (
                <p className={`text-xs ${ui.muted}`}>
                  Keine Unterüberschriften in diesem Dokument vorhanden.
                </p>
              ) : (
                <nav aria-label="Dokument-Gliederung" className="space-y-0.5">
                  {headings.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => {
                        setCenterMode("doc");
                        setDocViewMode("read");
                        setMobilePane("reader");
                        window.requestAnimationFrame(() => {
                          document.getElementById(h.id)?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                          });
                        });
                      }}
                      style={{ paddingLeft: `${Math.max(0, h.level - 2) * 12 + 8}px` }}
                      className={`block w-full rounded-md py-1.5 pr-2 text-left text-xs leading-snug transition-colors ${ui.fileIdle}`}
                    >
                      {h.text}
                    </button>
                  ))}
                </nav>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Quick Switcher Modal (Ctrl+K / Cmd+K) */}
      {quickSwitcherOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dokument schnell öffnen"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 backdrop-blur-xs"
          onClick={() => setQuickSwitcherOpen(false)}
        >
          <div
            className={`w-full max-w-lg overflow-hidden rounded-2xl border shadow-2xl ${ui.modalBg}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center gap-2 border-b px-3.5 py-2.5 ${isDark ? "border-[#232B20]" : "border-border"}`}>
              <Search className={`h-4 w-4 shrink-0 ${ui.muted}`} />
              <input
                ref={quickInputRef}
                value={quickQuery}
                onChange={(e) => {
                  setQuickQuery(e.target.value);
                  setQuickCursor(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setQuickCursor((c) => Math.min(Math.max(0, quickResults.length - 1), c + 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setQuickCursor((c) => Math.max(0, c - 1));
                  } else if (e.key === "Enter" && quickResults[quickCursor]) {
                    e.preventDefault();
                    handleSelectDoc(quickResults[quickCursor].key);
                    setQuickSwitcherOpen(false);
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    setQuickSwitcherOpen(false);
                  }
                }}
                placeholder="Dokumenttitel, Tag oder Stichwort eingeben…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                type="button"
                aria-label="Schnellsuche schließen"
                onClick={() => setQuickSwitcherOpen(false)}
                className={`rounded p-1 ${ui.muted}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 space-y-1 overflow-y-auto p-2">
              {quickResults.length === 0 ? (
                <div className={`p-6 text-center text-xs ${ui.muted}`}>
                  Keine passenden Einträge für „{quickQuery}“.
                </div>
              ) : (
                quickResults.map((item, idx) => (
                  <button
                    key={item.key}
                    type="button"
                    onMouseEnter={() => setQuickCursor(idx)}
                    onClick={() => {
                      handleSelectDoc(item.key);
                      setQuickSwitcherOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                      idx === quickCursor ? ui.fileActive : ui.fileIdle
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">
                        {renderHighlightedText(item.title, quickQuery, ui.mark)}
                      </div>
                      <div className={`truncate text-[11px] ${ui.muted}`}>{item.subtitle}</div>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${ui.chip}`}>
                      {item.badge}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
