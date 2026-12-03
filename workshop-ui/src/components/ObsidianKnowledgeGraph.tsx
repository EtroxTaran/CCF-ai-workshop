import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from "d3-force";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  FileText,
  Focus,
  Link2,
  List,
  Minus,
  Network,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Square,
  X,
} from "lucide-react";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { Badge } from "@/components/ui/badge";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Input } from "@/components/ui/input";
import { VaultMarkdownRenderer } from "@/components/vault/VaultMarkdownRenderer";
import { DEFAULT_MODULE_ID, fetchModuleSearchIndex } from "@/lib/moduleLoader";
import type {
  CategoryTaxonomyItem,
  CorpusSearchIndex,
  ModuleTaxonomy,
  VaultArticle,
} from "@/types/workshop";

const DEFAULT_RAG_WALK_STEPS: { slug: string; note: string }[] = [
  {
    slug: "anemonenfische",
    note: "Start · [[anemonenfische]]: Geringer Sialinsäure-Anteil schützt vor Nesselzellen",
  },
  {
    slug: "seeanemonen",
    note: "Sprung 1/5 · [[seeanemonen]]: 7 von 10 Symbioseanemonen in Stichodactylidae",
  },
  {
    slug: "symbiose",
    note: "Sprung 2/5 · [[symbiose]]: Ektosymbiose (Clownfisch) vs. Endosymbiose (Koralle)",
  },
  {
    slug: "steinkorallen",
    note: "Sprung 3/5 · [[steinkorallen]]: Riffbildung bei 20–29 °C mit Zooxanthellen",
  },
  {
    slug: "korallenbleiche",
    note: "Sprung 4/5 · [[korallenbleiche]]: Ab ~29 °C Abstoßung, Tod binnen ~8 Wochen",
  },
  {
    slug: "korallenriff",
    note: "Sprung 5/5 · [[korallenriff]]: Synthese komplett · 70–90 % Wellenschutz",
  },
];

const DEFAULT_CATEGORIES: CategoryTaxonomyItem[] = [
  { id: "lebensraum", label: "Lebensraum", plural: "Räume", color: "#A9C23F", radius: 11 },
  { id: "konzept", label: "Konzept", plural: "Konzepte", color: "#34D399", radius: 7.5 },
  { id: "tierart", label: "Tierart", plural: "Arten", color: "#CBD5C0", radius: 5.5 },
];

export interface ObsidianKnowledgeGraphProps {
  articles: VaultArticle[];
  vaultIndexMarkdown?: string;
  taxonomy?: ModuleTaxonomy;
  unitLabel?: string;
  moduleId?: string;
  corpusIndex?: CorpusSearchIndex | null;
  darkMode?: boolean;
  projectorMode?: boolean;
  compactRightPane?: boolean;
  externalSelectedSlug?: string;
  onSelectArticle?: (article: VaultArticle) => void;
  onSelectSlug?: (slug: string) => void;
}

interface GraphNode extends SimulationNodeDatum {
  slug: string;
  title: string;
  category: string;
  habitat: string;
  degree: number;
  x: number;
  y: number;
}

interface GraphLink extends SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
}

const WIDTH = 760;
const HEIGHT = 500;

const DEFAULT_HABITAT_ANCHORS: Record<string, [number, number]> = {
  Arktis: [0.25, 0.24],
  Korallenriff: [0.77, 0.25],
  "Tropischer Regenwald": [0.8, 0.72],
  Alpen: [0.22, 0.75],
  Savanne: [0.5, 0.84],
  Übergreifend: [0.5, 0.48],
};

function computeAnchors(
  articles: VaultArticle[],
  customAnchors?: Record<string, [number, number]>
): Record<string, { x: number; y: number }> {
  const source = customAnchors || DEFAULT_HABITAT_ANCHORS;
  const out: Record<string, { x: number; y: number }> = {};
  for (const [k, [rx, ry]] of Object.entries(source)) {
    out[k] = { x: WIDTH * rx, y: HEIGHT * ry };
  }
  const missingGroups = [
    ...new Set(articles.map((a) => a.group || a.habitat || "Allgemein").filter((g) => !out[g])),
  ];
  missingGroups.forEach((grp, idx) => {
    const angle = (idx / Math.max(missingGroups.length, 1)) * Math.PI * 2;
    out[grp] = {
      x: WIDTH * (0.5 + Math.cos(angle) * 0.26),
      y: HEIGHT * (0.5 + Math.sin(angle) * 0.26),
    };
  });
  if (!out["Übergreifend"]) {
    out["Übergreifend"] = { x: WIDTH * 0.5, y: HEIGHT * 0.5 };
  }
  return out;
}

function normSearch(text: string): string {
  return String(text || "")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

function getSlug(endpoint: string | GraphNode): string {
  return typeof endpoint === "string" ? endpoint : endpoint.slug;
}

export function ObsidianKnowledgeGraph({
  articles,
  vaultIndexMarkdown,
  taxonomy,
  unitLabel = "Artikel",
  moduleId,
  corpusIndex,
  darkMode = false,
  projectorMode = false,
  compactRightPane = false,
  externalSelectedSlug,
  onSelectArticle,
  onSelectSlug,
}: ObsidianKnowledgeGraphProps) {
  const prefersReduced = useReducedMotion();
  const resolvedModuleId = moduleId || DEFAULT_MODULE_ID;
  const categoryDefs = taxonomy?.categories?.length ? taxonomy.categories : DEFAULT_CATEGORIES;
  const primaryCategoryId = categoryDefs[0]?.id || "lebensraum";
  const ragWalkSteps = taxonomy?.ragWalkSteps?.length ? taxonomy.ragWalkSteps : DEFAULT_RAG_WALK_STEPS;
  const defaultSlug = taxonomy?.defaultSelectedSlug || articles[0]?.slug || "anemonenfische";
  const groupFieldLabel = taxonomy?.groupFieldLabel || "Bereich";

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [graphScope, setGraphScope] = useState<"focus" | "all">("focus");
  const [viewMode, setViewMode] = useState<"graph" | "list" | "index">("graph");
  const [selectedSlug, setSelectedSlug] = useState<string>(defaultSlug);
  const [rovingSlug, setRovingSlug] = useState<string>(defaultSlug);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [trail, setTrail] = useState<string[]>([defaultSlug]);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [showMeta, setShowMeta] = useState<boolean>(false);
  const [showRawYaml, setShowRawYaml] = useState<boolean>(false);
  const [showFullText, setShowFullText] = useState<boolean>(false);
  const [loadedCorpusIndex, setLoadedCorpusIndex] = useState<CorpusSearchIndex | null>(
    corpusIndex ?? null
  );
  const [loadingFullText, setLoadingFullText] = useState<boolean>(false);
  const [ragWalkIdx, setRagWalkIdx] = useState<number | null>(null);
  const [ragWalkPlaying, setRagWalkPlaying] = useState<boolean>(false);
  const [dragPositions, setDragPositions] = useState<Record<string, { x: number; y: number }>>({});

  useEffect(() => {
    if (corpusIndex) {
      setLoadedCorpusIndex(corpusIndex);
    }
  }, [corpusIndex]);

  useEffect(() => {
    setLoadedCorpusIndex(corpusIndex ?? null);
  }, [resolvedModuleId, corpusIndex]);

  useEffect(() => {
    if (!showFullText || loadedCorpusIndex) return;
    let active = true;
    setLoadingFullText(true);
    fetchModuleSearchIndex(resolvedModuleId)
      .then((idx) => {
        if (active) setLoadedCorpusIndex(idx);
      })
      .catch(() => {
        if (active) setLoadedCorpusIndex({});
      })
      .finally(() => {
        if (active) setLoadingFullText(false);
      });
    return () => {
      active = false;
    };
  }, [showFullText, loadedCorpusIndex, resolvedModuleId]);
  const dragStartRef = useRef<{
    slug: string;
    startClientX: number;
    startClientY: number;
    exceeded: boolean;
  } | null>(null);
  const panningRef = useRef<{
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);
  const movedDuringDragRef = useRef<boolean>(false);
  const rafIdRef = useRef<number | null>(null);
  const pendingDragRef = useRef<{ slug: string; pt: { x: number; y: number } } | null>(null);
  const pendingPanRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const nodeRefs = useRef<Map<string, SVGGElement | null>>(new Map());

  const categoryColor = (catId: string) => {
    const raw = categoryDefs.find((c) => c.id === catId)?.color || "#CBD5C0";
    if (!darkMode && raw.toUpperCase() === "#CBD5C0") return "#5E6B56";
    return raw;
  };

  const nodeBaseRadius = (node: GraphNode): number => {
    const foundIdx = categoryDefs.findIndex((c) => c.id === node.category);
    if (foundIdx === 0) return categoryDefs[0]?.radius ?? 11;
    if (foundIdx === 1) return categoryDefs[1]?.radius ?? 7.5;
    if (foundIdx >= 2 && categoryDefs[foundIdx]?.radius) {
      return categoryDefs[foundIdx].radius!;
    }
    return 4.5 + Math.min(3, node.degree * 0.28);
  };

  const bySlug = useMemo(() => {
    const map = new Map<string, VaultArticle>();
    for (const a of articles) map.set(a.slug, a);
    return map;
  }, [articles]);

  useEffect(() => {
    if (!bySlug.has(selectedSlug)) {
      const next = bySlug.has(defaultSlug) ? defaultSlug : articles[0]?.slug || defaultSlug;
      setSelectedSlug(next);
      setTrail([next]);
    }
  }, [articles, bySlug, defaultSlug, selectedSlug]);

  useEffect(() => {
    if (!externalSelectedSlug) return;
    const art = bySlug.get(externalSelectedSlug);
    if (!art) return;
    setRagWalkPlaying(false);
    setSelectedSlug(externalSelectedSlug);
    setTrail((prev) =>
      prev[prev.length - 1] === externalSelectedSlug
        ? prev
        : [...prev.slice(-4), externalSelectedSlug]
    );
  }, [externalSelectedSlug, bySlug]);

  useEffect(() => {
    if (ragWalkIdx === null) return;
    const step = ragWalkSteps[ragWalkIdx];
    if (step) {
      setSelectedSlug(step.slug);
      setTrail(ragWalkSteps.slice(0, ragWalkIdx + 1).map((s) => s.slug));
      const art = bySlug.get(step.slug);
      if (art) onSelectArticle?.(art);
    }
    if (!ragWalkPlaying) return;
    const timer = window.setTimeout(
      () => {
        if (ragWalkIdx + 1 < ragWalkSteps.length) {
          setRagWalkIdx(ragWalkIdx + 1);
        } else {
          setRagWalkPlaying(false);
        }
      },
      prefersReduced ? 2200 : 1600
    );
    return () => window.clearTimeout(timer);
  }, [ragWalkIdx, ragWalkPlaying, prefersReduced, bySlug, onSelectArticle, ragWalkSteps]);

  function clientToSvg(clientX: number, clientY: number): { x: number; y: number } | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const mapped = pt.matrixTransform(ctm.inverse());
    return {
      x: Math.max(24, Math.min(WIDTH - 24, mapped.x)),
      y: Math.max(24, Math.min(HEIGHT - 24, mapped.y)),
    };
  }

  // Compute deterministic settled force layout once per module corpus
  const { layoutNodes, layoutLinks, neighborsMap } = useMemo(() => {
    if (articles.length === 0) {
      return {
        layoutNodes: [] as GraphNode[],
        layoutLinks: [] as GraphLink[],
        neighborsMap: new Map<string, Set<string>>(),
      };
    }
    const anchors = computeAnchors(articles, taxonomy?.graphAnchors);
    const slugSet = new Set(articles.map((a) => a.slug));
    const edgeSeen = new Set<string>();
    const rawLinks: GraphLink[] = [];
    const degreeCount = new Map<string, number>();
    const adj = new Map<string, Set<string>>();

    for (const a of articles) adj.set(a.slug, new Set());

    for (const a of articles) {
      for (const target of a.related) {
        if (!slugSet.has(target) || target === a.slug) continue;
        const pair = a.slug < target ? `${a.slug}::${target}` : `${target}::${a.slug}`;
        if (edgeSeen.has(pair)) continue;
        edgeSeen.add(pair);
        rawLinks.push({ source: a.slug, target });
        degreeCount.set(a.slug, (degreeCount.get(a.slug) || 0) + 1);
        degreeCount.set(target, (degreeCount.get(target) || 0) + 1);
        adj.get(a.slug)?.add(target);
        adj.get(target)?.add(a.slug);
      }
    }

    const nodes: GraphNode[] = articles.map((a) => {
      const grp = a.group || a.habitat || "Übergreifend";
      const anchor = anchors[grp] || anchors["Übergreifend"];
      return {
        slug: a.slug,
        title: a.title,
        category: a.category,
        habitat: grp,
        degree: degreeCount.get(a.slug) || 1,
        x: anchor.x + ((a.slug.charCodeAt(0) % 7) - 3) * 14,
        y: anchor.y + ((a.slug.charCodeAt(a.slug.length - 1) % 7) - 3) * 14,
      };
    });

    const sim = forceSimulation<GraphNode>(nodes)
      .force(
        "link",
        forceLink<GraphNode, GraphLink>(rawLinks)
          .id((d) => d.slug)
          .distance((l) => {
            const s = getSlug(l.source);
            const t = getSlug(l.target);
            const sCat = bySlug.get(s)?.category;
            const tCat = bySlug.get(t)?.category;
            return sCat === primaryCategoryId || tCat === primaryCategoryId ? 56 : 40;
          })
          .strength(0.32)
      )
      .force("charge", forceManyBody().strength(-120))
      .force("center", forceCenter(WIDTH / 2, HEIGHT / 2))
      .force("x", forceX<GraphNode>((d) => (anchors[d.habitat] || anchors["Übergreifend"]).x).strength(0.08))
      .force("y", forceY<GraphNode>((d) => (anchors[d.habitat] || anchors["Übergreifend"]).y).strength(0.08))
      .force("collide", forceCollide<GraphNode>((d) => nodeBaseRadius(d) + 14))
      .stop();

    for (let i = 0; i < 150; i += 1) {
      sim.tick();
    }

    for (const n of nodes) {
      n.x = Math.max(36, Math.min(WIDTH - 36, n.x));
      n.y = Math.max(32, Math.min(HEIGHT - 32, n.y));
    }

    return { layoutNodes: nodes, layoutLinks: rawLinks, neighborsMap: adj };
  }, [articles, bySlug, taxonomy?.graphAnchors, primaryCategoryId]);

  const walkedSlugs = useMemo(
    () =>
      ragWalkIdx !== null
        ? new Set(ragWalkSteps.slice(0, ragWalkIdx + 1).map((x) => x.slug))
        : null,
    [ragWalkIdx, ragWalkSteps]
  );

  const matchingSlugs = useMemo(() => {
    const qRaw = query.trim().toLowerCase();
    const qNorm = normSearch(query.trim());
    const matched = new Set<string>();
    for (const a of articles) {
      if (category !== "all" && a.category !== category) continue;
      const grp = a.group || a.habitat || "";
      if (
        !qRaw ||
        a.title.toLowerCase().includes(qRaw) ||
        normSearch(a.title).includes(qNorm) ||
        a.slug.toLowerCase().includes(qRaw) ||
        grp.toLowerCase().includes(qRaw) ||
        normSearch(grp).includes(qNorm) ||
        a.summary.toLowerCase().includes(qRaw) ||
        normSearch(a.summary).includes(qNorm) ||
        a.tags.some((t) => t.toLowerCase().includes(qRaw) || normSearch(t).includes(qNorm))
      ) {
        matched.add(a.slug);
      }
    }
    return matched;
  }, [articles, category, query]);

  const filteredList = useMemo(
    () => articles.filter((a) => matchingSlugs.has(a.slug)),
    [articles, matchingSlugs]
  );

  const selected = bySlug.get(selectedSlug) ?? articles[0];
  const focusSlug = hoveredSlug || selectedSlug;
  const focusNeighbors = neighborsMap.get(focusSlug) || new Set<string>();
  const selectedNeighbors = neighborsMap.get(selectedSlug) || new Set<string>();
  const isFiltering = query.trim().length > 0 || category !== "all";

  // Deterministic radial ego-layout for "focus" mode (~5-8 uncluttered nodes, 0 label overlap)
  const { activeNodes, activeLinks } = useMemo(() => {
    if (graphScope === "all") {
      return { activeNodes: layoutNodes, activeLinks: layoutLinks };
    }
    const nodeBySlug = new Map(layoutNodes.map((n) => [n.slug, n]));
    const centerBase = nodeBySlug.get(selectedSlug) || layoutNodes[0];
    if (!centerBase) {
      return { activeNodes: [] as GraphNode[], activeLinks: [] as GraphLink[] };
    }

    const neighborSlugs = Array.from(selectedNeighbors).filter((s) => nodeBySlug.has(s));
    const egoNodes: GraphNode[] = [
      { ...centerBase, x: WIDTH / 2, y: HEIGHT / 2 },
    ];
    const count = neighborSlugs.length;
    const rx = count > 8 ? 245 : 215;
    const ry = count > 8 ? 178 : 160;
    neighborSlugs.forEach((slug, idx) => {
      const base = nodeBySlug.get(slug)!;
      const angle = -Math.PI / 2 + (idx / Math.max(count, 1)) * Math.PI * 2;
      egoNodes.push({
        ...base,
        x: WIDTH / 2 + Math.cos(angle) * rx,
        y: HEIGHT / 2 + Math.sin(angle) * ry,
      });
    });

    const egoMap = new Map(egoNodes.map((n) => [n.slug, n]));
    const egoLinks: GraphLink[] = [];
    for (const link of layoutLinks) {
      const sSlug = getSlug(link.source);
      const tSlug = getSlug(link.target);
      const sNode = egoMap.get(sSlug);
      const tNode = egoMap.get(tSlug);
      if (sNode && tNode) {
        egoLinks.push({ source: sNode, target: tNode });
      }
    }
    return { activeNodes: egoNodes, activeLinks: egoLinks };
  }, [graphScope, layoutNodes, layoutLinks, selectedSlug, selectedNeighbors]);

  const trapSampleTerm = useMemo(() => {
    const isL2 = articles.some(
      (a) => a.slug === "sla-betriebsmodell" || a.slug === "budget-kennzahlen-2026"
    );
    return isL2 ? "Krypto-Wallet" : "Schneeleopard";
  }, [articles]);

  const visibleLabelSlugs = useMemo(() => {
    if (graphScope === "focus") {
      return new Set(activeNodes.map((n) => n.slug));
    }
    const placed: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const visible = new Set<string>();

    const priorityScore = (n: GraphNode) => {
      if (n.slug === hoveredSlug) return 6;
      if (n.slug === selectedSlug) return 5;
      if (walkedSlugs?.has(n.slug)) return 4;
      if (n.category === primaryCategoryId) return 3;
      if (focusNeighbors.has(n.slug)) return 2;
      if (isFiltering && matchingSlugs.has(n.slug) && matchingSlugs.size <= 16) return 1;
      return 0;
    };

    const candidates = activeNodes
      .map((n) => ({ n, prio: priorityScore(n) }))
      .filter((c) => c.prio > 0)
      .sort((a, b) => b.prio - a.prio);

    for (const { n, prio } of candidates) {
      const nx = dragPositions[n.slug]?.x ?? n.x;
      const ny = dragPositions[n.slug]?.y ?? n.y;
      const r = nodeBaseRadius(n) + (n.slug === selectedSlug || n.slug === hoveredSlug ? 2 : 0);
      const labelW = Math.max(26, n.title.length * 6.3 + 8);
      const box = { x1: nx + r + 4, y1: ny - 8, x2: nx + r + 4 + labelW, y2: ny + 7 };
      const collides =
        prio < 5 &&
        placed.some((p) => !(box.x2 < p.x1 || box.x1 > p.x2 || box.y2 < p.y1 || box.y1 > p.y2));
      if (!collides) {
        visible.add(n.slug);
        placed.push(box);
      }
    }
    return visible;
  }, [
    graphScope,
    activeNodes,
    dragPositions,
    selectedSlug,
    hoveredSlug,
    walkedSlugs,
    focusNeighbors,
    isFiltering,
    matchingSlugs,
    primaryCategoryId,
  ]);

  function resetFilters() {
    setQuery("");
    setCategory("all");
  }

  function selectNode(slug: string) {
    const art = bySlug.get(slug);
    if (!art) return;
    setSelectedSlug(slug);
    setRovingSlug(slug);
    setDragPositions({});
    setTrail((prev) => (prev[prev.length - 1] === slug ? prev : [...prev.slice(-4), slug]));
    onSelectArticle?.(art);
    onSelectSlug?.(slug);
  }

  function resetView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function clampPan(nextX: number, nextY: number) {
    const maxX = WIDTH * 0.45;
    const maxY = HEIGHT * 0.45;
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  }

  function focusNeighborByArrow(currentSlug: string, key: string) {
    const ordered = activeNodes;
    if (!ordered.length) return;
    const idx = ordered.findIndex((n) => n.slug === currentSlug);
    if (idx < 0) return;
    const delta = key === "ArrowRight" || key === "ArrowDown" ? 1 : -1;
    const nextIdx = (idx + delta + ordered.length) % ordered.length;
    const nextNode = ordered[nextIdx];
    if (!nextNode) return;
    setRovingSlug(nextNode.slug);
    setHoveredSlug(nextNode.slug);
    window.requestAnimationFrame(() => {
      nodeRefs.current.get(nextNode.slug)?.focus();
    });
  }

  function handlePlayPause() {
    setViewMode("graph");
    if (ragWalkIdx === null) {
      setRagWalkIdx(0);
      setRagWalkPlaying(true);
      return;
    }
    if (ragWalkPlaying) {
      setRagWalkPlaying(false);
    } else {
      if (ragWalkIdx >= ragWalkSteps.length - 1) setRagWalkIdx(0);
      setRagWalkPlaying(true);
    }
  }

  function handlePrevStep() {
    setViewMode("graph");
    setRagWalkPlaying(false);
    setRagWalkIdx((i) => (i === null ? 0 : Math.max(0, i - 1)));
  }

  function handleNextStep() {
    setViewMode("graph");
    setRagWalkPlaying(false);
    setRagWalkIdx((i) => (i === null ? 0 : Math.min(ragWalkSteps.length - 1, i + 1)));
  }

  const viewW = WIDTH / zoom;
  const viewH = HEIGHT / zoom;
  const viewX = (WIDTH - viewW) / 2 + pan.x;
  const viewY = (HEIGHT - viewH) / 2 + pan.y;

  const canvasHeightClass = compactRightPane
    ? "h-[360px] lg:h-[460px]"
    : projectorMode
      ? "h-[320px] sm:h-[360px] lg:h-[min(42dvh,380px)] 2xl:h-[min(50dvh,500px)]"
      : "h-[360px] sm:h-[460px] lg:h-[510px]";

  const vaultBaseHref =
    resolvedModuleId === DEFAULT_MODULE_ID
      ? "#/vault"
      : `#/m/${encodeURIComponent(resolvedModuleId)}/vault`;
  const vaultDocHref = selected
    ? `${vaultBaseHref}?doc=${encodeURIComponent(selected.slug)}`
    : vaultBaseHref;
  const fullTextBody = selected
    ? loadedCorpusIndex?.[selected.slug] || selected.summary || ""
    : "";

  const walkTotalJumps = Math.max(1, ragWalkSteps.length - 1);
  const activeRovingSlug = activeNodes.some((n) => n.slug === rovingSlug)
    ? rovingSlug
    : activeNodes[0]?.slug || selectedSlug;

  // Theme tokens (Daylight default vs Obsidian Dark)
  const theme = darkMode
    ? {
        root: "border-[#232B20] bg-[#0B0F0A] text-[#F2F4EE] shadow-xl",
        toolbar: "border-[#232B20] bg-[#111610]",
        titleText: "text-[#F2F4EE]",
        mutedText: "text-[#9FA998]",
        controlBox: "border-[#232B20] bg-[#0B0F0A]",
        iconTile: "bg-[#A9C23F]/15 text-[#A9C23F]",
        accentBadge: "border-[#A9C23F]/40 bg-[#1B2419] text-[#A9C23F]",
        playIdle: "bg-[#1B2419] text-[#A9C23F] hover:bg-[#243021]",
        navBtn: "text-[#9FA998] hover:bg-[#1B2419] hover:text-[#F2F4EE]",
        input: "border-[#232B20] bg-[#0B0F0A] text-[#F2F4EE] placeholder:text-[#737C6D]",
        tabActive: "bg-[#1B2419] text-[#A9C23F]",
        tabIdle: "text-[#9FA998] hover:text-[#F2F4EE]",
        canvasBg: "bg-[radial-gradient(circle_at_50%_45%,rgba(169,194,63,0.07),transparent_65%)]",
        overlayPill: "border-[#232B20] bg-[#111610]/90 text-[#9FA998]",
        emptyCard: "border-[#232B20] bg-[#111610]/95 text-[#F2F4EE]",
        listItemSel: "border-[#A9C23F] bg-[#1B2419] text-[#F2F4EE]",
        listItemIdle: "border-[#232B20] bg-[#111610] text-[#D3DACD] hover:border-[#3A4634]",
        listTag: "border-[#232B20] text-[#9FA998]",
        indexPre: "border-[#232B20] bg-[#111610] text-[#D3DACD]",
        inspector: "border-[#232B20] bg-[#111610]",
        trailChip: "bg-[#171E15] text-[#D3DACD] hover:text-[#A9C23F]",
        metaBox: "border-[#232B20] bg-[#0B0F0A]",
        metaPre: "text-[#CBD5C0]",
        summaryText: "text-[#D3DACD]",
        linkAccent: "text-[#A9C23F]",
        linkChip:
          "border-[#232B20] bg-[#171E15] text-[#A9C23F] hover:border-[#A9C23F] hover:bg-[#1B2419]",
        edgeDefault: "rgba(159, 169, 152, 0.20)",
        edgeActive: "#A9C23F",
        labelActive: "#FFFFFF",
        labelIdle: "#D3DACD",
        labelHalo: "#0B0F0A",
      }
    : {
        root: "border-border bg-[#FAFAF8] text-[#0B0F0A] shadow-sm",
        toolbar: "border-border bg-[#F2F4EE]/85",
        titleText: "text-[#0B0F0A]",
        mutedText: "text-[#4D5748]",
        controlBox: "border-border bg-white",
        iconTile: "bg-[#A9C23F]/25 text-[#495C0A]",
        accentBadge: "border-[#8DA62A]/50 bg-[#EEF3D8] text-[#3F5107]",
        playIdle: "bg-[#EEF3D8] text-[#3F5107] hover:bg-[#E2EAC0]",
        navBtn: "text-[#4D5748] hover:bg-[#EEF3D8] hover:text-[#0B0F0A]",
        input: "border-border bg-white text-[#0B0F0A] placeholder:text-[#687362]",
        tabActive: "bg-[#EEF3D8] text-[#3F5107] font-semibold",
        tabIdle: "text-[#4D5748] hover:text-[#0B0F0A]",
        canvasBg:
          "bg-[radial-gradient(circle_at_50%_45%,rgba(169,194,63,0.12),transparent_65%)] bg-[#FAFAF8]",
        overlayPill: "border-border bg-white/95 text-[#4D5748] shadow-sm",
        emptyCard: "border-border bg-white/95 text-[#0B0F0A]",
        listItemSel: "border-[#8DA62A] bg-[#EEF3D8] text-[#0B0F0A]",
        listItemIdle: "border-border bg-white text-[#1C2418] hover:border-[#A9C23F]",
        listTag: "border-border text-[#4D5748]",
        indexPre: "border-border bg-white text-[#1C2418]",
        inspector: "border-border bg-white",
        trailChip: "bg-[#F2F4EE] text-[#1C2418] hover:text-[#495C0A]",
        metaBox: "border-border bg-[#F7F8F4]",
        metaPre: "text-[#1C2418]",
        summaryText: "text-[#2B3328]",
        linkAccent: "text-[#495C0A]",
        linkChip:
          "border-border bg-[#F7F8F4] text-[#3F5107] hover:border-[#8DA62A] hover:bg-[#EEF3D8]",
        edgeDefault: "rgba(11, 15, 10, 0.18)",
        edgeActive: "#6E8A12",
        labelActive: "#0B0F0A",
        labelIdle: "#1C2418",
        labelHalo: "#FAFAF8",
      };

  if (!articles.length || !selected) {
    return (
      <div
        className={`flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-2xl border p-6 text-center ${theme.root}`}
      >
        <Network className={`h-6 w-6 ${theme.linkAccent}`} />
        <div className={`font-display text-sm font-bold ${theme.titleText}`}>
          0 {unitLabel} im Wissens-Graph geladen
        </div>
        <p className={`max-w-sm text-xs ${theme.mutedText}`}>
          Keine verknüpften Dokumente vorhanden. Lade ein Modul mit Wissensartikeln, um den
          interaktiven Wissens-Graph anzuzeigen.
        </p>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden rounded-2xl border ${theme.root}`}>
      {/* Clean 2-Row Graph Toolbar */}
      <div className={`${projectorMode ? "space-y-2 border-b px-3.5 py-2.5" : "space-y-3 border-b p-4"} ${theme.toolbar}`}>
        {/* Row 1: 1-Sentence Purpose + Fokus/Alle Toggle + Graph/Liste/Index Toggle */}
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${theme.iconTile}`}
            >
              <Network className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div
                className={`font-display font-bold ${theme.titleText} ${
                  projectorMode ? "text-lg sm:text-xl" : "text-sm sm:text-base"
                }`}
              >
                Interaktive Wissenskarte · {articles.length} {unitLabel} &amp; {layoutLinks.length}{" "}
                Querverweise
              </div>
              <div className={`text-xs ${theme.mutedText}`}>
                So folgt eine KI gezielt <code>[[Wikilinks]]</code> statt alle {articles.length}{" "}
                {unitLabel} blind zu durchsuchen.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {viewMode === "graph" && (
              <div
                role="group"
                aria-label="Graph-Ausschnitt wählen"
                className={`inline-flex items-center rounded-lg border p-1 ${theme.controlBox}`}
              >
                <HintTooltip content="Zeigt nur den gewählten Artikel und seine direkten [[Wikilink]]-Nachbarn im klaren Stern-Layout ohne Text-Überlagerung.">
                  <button
                    type="button"
                    data-testid="graph-scope-focus"
                    aria-pressed={graphScope === "focus"}
                    onClick={() => {
                      setGraphScope("focus");
                      setDragPositions({});
                      resetView();
                    }}
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                      graphScope === "focus" ? theme.tabActive : theme.tabIdle
                    }`}
                  >
                    <Focus className="h-3.5 w-3.5" />
                    <span>Fokus-Netz</span>
                  </button>
                </HintTooltip>
                <HintTooltip content={`Zeigt alle ${articles.length} Artikel gleichzeitig im Gesamtnetz — der aktive Artikel und seine Nachbarn bleiben im Spotlight.`}>
                  <button
                    type="button"
                    data-testid="graph-scope-all"
                    aria-pressed={graphScope === "all"}
                    onClick={() => {
                      setGraphScope("all");
                      setDragPositions({});
                      resetView();
                    }}
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                      graphScope === "all" ? theme.tabActive : theme.tabIdle
                    }`}
                  >
                    <Network className="h-3.5 w-3.5" />
                    <span>Alle {articles.length}</span>
                  </button>
                </HintTooltip>
              </div>
            )}

            {!compactRightPane && (
              <div
                role="group"
                aria-label="Darstellung der Wissensbasis wählen"
                className={`flex items-center rounded-lg border p-1 ${theme.controlBox}`}
              >
                <HintTooltip content="Interaktives Wissensnetz: Zeigt Artikel als Knoten und ihre [[Querverweise]] als Verbindungslinien.">
                  <button
                    type="button"
                    aria-pressed={viewMode === "graph"}
                    onClick={() => setViewMode("graph")}
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                      viewMode === "graph" ? theme.tabActive : theme.tabIdle
                    }`}
                  >
                    <Network className="h-3.5 w-3.5" />
                    <span>Graph</span>
                  </button>
                </HintTooltip>
                <HintTooltip content="Durchsuchbare Kartenliste aller Artikel mit Kategorie, Kurzfassung und Anzahl der Verknüpfungen.">
                  <button
                    type="button"
                    aria-pressed={viewMode === "list"}
                    onClick={() => setViewMode("list")}
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                      viewMode === "list" ? theme.tabActive : theme.tabIdle
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    <span>Liste</span>
                  </button>
                </HintTooltip>
                {vaultIndexMarkdown && (
                  <HintTooltip content="Zentrales Inhaltsverzeichnis (_index.md) der Wissensbasis — dient Mensch und KI als Wegweiser zu den passenden Quellen.">
                    <button
                      type="button"
                      aria-pressed={viewMode === "index"}
                      onClick={() => setViewMode("index")}
                      className={`inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                        viewMode === "index" ? theme.tabActive : theme.tabIdle
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Übersicht (_index.md)</span>
                    </button>
                  </HintTooltip>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Row 2: 3 Clickable Example Path Pills + Compact Search */}
        {!compactRightPane && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`text-[11px] font-semibold ${theme.mutedText}`}>Beispiel-Pfade:</span>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
                handlePlayPause();
              }}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                ragWalkIdx !== null
                  ? "border-[#A9C23F] bg-[#A9C23F] text-[#0B0F0A]"
                  : theme.playIdle
              }`}
            >
              {ragWalkPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>Suchpfad ({walkTotalJumps} Sprünge)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setRagWalkPlaying(false);
                setRagWalkIdx(null);
                setViewMode("graph");
                selectNode(defaultSlug);
              }}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${theme.controlBox} ${theme.navBtn}`}
            >
              <Compass className="h-3 w-3 text-[#6E8A12]" />
              <span>Fokus-Artikel</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRagWalkPlaying(false);
                setRagWalkIdx(null);
                setCategory("all");
                setViewMode("graph");
                setQuery(trapSampleTerm);
              }}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                query === trapSampleTerm
                  ? "border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  : `${theme.controlBox} ${theme.navBtn}`
              }`}
            >
              <ShieldAlert className="h-3 w-3 text-rose-500" />
              <span>Fangfrage ({trapSampleTerm})</span>
            </button>
          </div>

          <div className="relative min-w-[210px] flex-1 sm:w-64 sm:flex-none">
            <Search
              className={`pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 ${theme.mutedText}`}
            />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim() && graphScope === "focus") {
                  setGraphScope("all");
                }
              }}
              placeholder={`Dokument / ${groupFieldLabel} suchen…`}
              className={`h-8 pl-8 pr-20 text-xs ${theme.input}`}
            />
            <span
              className={`pointer-events-none absolute right-7 top-1/2 -translate-y-1/2 font-mono text-[10px] ${theme.mutedText}`}
            >
              {filteredList.length}/{articles.length}
            </span>
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Suche zurücksetzen"
                className={`absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded ${theme.mutedText}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        )}

        {/* Category Filters: shown ONLY in "all" scope or "list" view to avoid clutter */}
        {(graphScope === "all" || viewMode === "list") && viewMode !== "index" && (
          <div
            role="group"
            aria-label="Kategorie filtern"
            className={`no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border p-1 ${theme.controlBox}`}
          >
            {[
              {
                id: "all",
                label: `Alle ${articles.length}`,
                tip: `Zeigt alle ${articles.length} Artikel der Wissensbasis ohne Kategorie-Filter an.`,
              },
              ...categoryDefs.map((c) => {
                const count = articles.filter((a) => a.category === c.id).length;
                return {
                  id: c.id,
                  label: `${c.plural} ${count}`,
                  tip: `Filtert Graph und Liste auf die ${count} Artikel der Kategorie „${c.plural}“.`,
                };
              }),
            ].map((f) => (
              <HintTooltip key={f.id} content={f.tip}>
                <button
                  type="button"
                  aria-pressed={category === f.id}
                  onClick={() => setCategory(f.id)}
                  className={`min-h-[32px] shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    category === f.id ? "bg-[#A9C23F] text-[#0B0F0A]" : theme.tabIdle
                  }`}
                >
                  {f.label}
                </button>
              </HintTooltip>
            ))}
          </div>
        )}
      </div>

      {/* Main Split: 8-col Interactive Graph/List/Index + 4-col Inspector (or 12-col in compactRightPane) */}
      <div className="grid lg:grid-cols-12">
        <div className={`relative min-w-0 ${compactRightPane ? "lg:col-span-12" : "lg:col-span-8"}`}>
          <div
            className={
              viewMode === "graph" ? `relative w-full ${theme.canvasBg} ${canvasHeightClass}` : "hidden"
            }
          >
            {/* Legend + Zoom/Pan Controls */}
            <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-2 text-[11px]">
              {categoryDefs.map((c) => (
                <span
                  key={c.id}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 ${theme.overlayPill}`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: categoryColor(c.id) }}
                  />
                  {c.label}
                </span>
              ))}
            </div>

            <div
              className={`absolute bottom-3 right-3 z-10 flex items-center gap-1 rounded-lg border p-1 ${theme.overlayPill}`}
            >
              {(zoom > 1 || pan.x !== 0 || pan.y !== 0) && (
                <div className="flex items-center gap-0.5 border-r pr-1">
                  <button
                    type="button"
                    onClick={() => setPan((p) => clampPan(p.x - 60 / zoom, p.y))}
                    className={`inline-flex h-8 w-7 items-center justify-center rounded text-xs font-bold ${theme.navBtn}`}
                    aria-label="Nach links verschieben"
                    title="Nach links verschieben"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => setPan((p) => clampPan(p.x, p.y - 50 / zoom))}
                    className={`inline-flex h-8 w-7 items-center justify-center rounded text-xs font-bold ${theme.navBtn}`}
                    aria-label="Nach oben verschieben"
                    title="Nach oben verschieben"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => setPan((p) => clampPan(p.x, p.y + 50 / zoom))}
                    className={`inline-flex h-8 w-7 items-center justify-center rounded text-xs font-bold ${theme.navBtn}`}
                    aria-label="Nach unten verschieben"
                    title="Nach unten verschieben"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => setPan((p) => clampPan(p.x + 60 / zoom, p.y))}
                    className={`inline-flex h-8 w-7 items-center justify-center rounded text-xs font-bold ${theme.navBtn}`}
                    aria-label="Nach rechts verschieben"
                    title="Nach rechts verschieben"
                  >
                    →
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.2).toFixed(2))))}
                className={`inline-flex h-9 w-9 items-center justify-center rounded ${theme.navBtn}`}
                title="Herauszoomen"
                aria-label="Herauszoomen"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={resetView}
                className={`inline-flex h-9 items-center gap-1 rounded px-2 text-[11px] font-medium ${theme.navBtn}`}
                title="Ansicht zurücksetzen"
                aria-label="Ansicht zurücksetzen"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))))}
                className={`inline-flex h-9 w-9 items-center justify-center rounded ${theme.navBtn}`}
                title="Heranzoomen"
                aria-label="Heranzoomen"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <svg
              ref={svgRef}
              viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
              className={`h-full w-full select-none ${
                zoom > 1 ? "touch-none" : "touch-pan-y"
              } ${isPanning ? "cursor-grabbing" : "cursor-grab"}`}
              role="img"
              aria-label="Interaktiver Obsidian Wissens-Graph"
              onPointerDown={(e) => {
                // Only pan on touch when zoomed in so 1x touch scroll never traps vertical page scroll
                if (e.pointerType !== "mouse" && zoom <= 1) return;
                panningRef.current = {
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  startPanX: pan.x,
                  startPanY: pan.y,
                };
                setIsPanning(true);
              }}
              onPointerMove={(e) => {
                const dragStart = dragStartRef.current;
                if (dragStart) {
                  if (!dragStart.exceeded) {
                    if (
                      Math.hypot(
                        e.clientX - dragStart.startClientX,
                        e.clientY - dragStart.startClientY
                      ) < 5
                    ) {
                      return;
                    }
                    dragStart.exceeded = true;
                    movedDuringDragRef.current = true;
                  }
                  const pt = clientToSvg(e.clientX, e.clientY);
                  if (!pt) return;
                  pendingDragRef.current = { slug: dragStart.slug, pt };
                  if (rafIdRef.current === null) {
                    rafIdRef.current = window.requestAnimationFrame(() => {
                      rafIdRef.current = null;
                      const dragUpdate = pendingDragRef.current;
                      pendingDragRef.current = null;
                      if (dragUpdate) {
                        setDragPositions((prev) => ({ ...prev, [dragUpdate.slug]: dragUpdate.pt }));
                      }
                      const panUpdate = pendingPanRef.current;
                      pendingPanRef.current = null;
                      if (panUpdate) {
                        setPan(panUpdate);
                      }
                    });
                  }
                  return;
                }
                const panState = panningRef.current;
                if (panState && svgRef.current) {
                  const rect = svgRef.current.getBoundingClientRect();
                  if (rect.width > 0 && rect.height > 0) {
                    const dxSvg = ((e.clientX - panState.startClientX) / rect.width) * viewW;
                    const dySvg = ((e.clientY - panState.startClientY) / rect.height) * viewH;
                    pendingPanRef.current = clampPan(
                      panState.startPanX - dxSvg,
                      panState.startPanY - dySvg
                    );
                    if (rafIdRef.current === null) {
                      rafIdRef.current = window.requestAnimationFrame(() => {
                        rafIdRef.current = null;
                        const dragUpdate = pendingDragRef.current;
                        pendingDragRef.current = null;
                        if (dragUpdate) {
                          setDragPositions((prev) => ({
                            ...prev,
                            [dragUpdate.slug]: dragUpdate.pt,
                          }));
                        }
                        const panUpdate = pendingPanRef.current;
                        pendingPanRef.current = null;
                        if (panUpdate) {
                          setPan(panUpdate);
                        }
                      });
                    }
                  }
                }
              }}
              onPointerUp={() => {
                if (rafIdRef.current !== null) {
                  window.cancelAnimationFrame(rafIdRef.current);
                  rafIdRef.current = null;
                }
                const dragUpdate = pendingDragRef.current;
                pendingDragRef.current = null;
                if (dragUpdate) {
                  setDragPositions((prev) => ({ ...prev, [dragUpdate.slug]: dragUpdate.pt }));
                }
                const panUpdate = pendingPanRef.current;
                pendingPanRef.current = null;
                if (panUpdate) {
                  setPan(panUpdate);
                }
                dragStartRef.current = null;
                panningRef.current = null;
                setIsPanning(false);
              }}
              onPointerCancel={() => {
                if (rafIdRef.current !== null) {
                  window.cancelAnimationFrame(rafIdRef.current);
                  rafIdRef.current = null;
                }
                pendingDragRef.current = null;
                pendingPanRef.current = null;
                dragStartRef.current = null;
                panningRef.current = null;
                movedDuringDragRef.current = false;
                setIsPanning(false);
              }}
              onPointerLeave={() => {
                if (rafIdRef.current !== null) {
                  window.cancelAnimationFrame(rafIdRef.current);
                  rafIdRef.current = null;
                }
                pendingDragRef.current = null;
                pendingPanRef.current = null;
                dragStartRef.current = null;
                panningRef.current = null;
                setIsPanning(false);
              }}
            >
              <defs>
                <filter id="v7-lime-glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3.2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {/* Edges */}
              <g>
                {activeLinks.map((link, idx) => {
                  const s = link.source as GraphNode;
                  const t = link.target as GraphNode;
                  const sx = dragPositions[s.slug]?.x ?? s.x;
                  const sy = dragPositions[s.slug]?.y ?? s.y;
                  const tx = dragPositions[t.slug]?.x ?? t.x;
                  const ty = dragPositions[t.slug]?.y ?? t.y;

                  const inRagWalk =
                    walkedSlugs !== null && walkedSlugs.has(s.slug) && walkedSlugs.has(t.slug);
                  const touchesFocus = s.slug === focusSlug || t.slug === focusSlug;
                  const touchesSelected = s.slug === selectedSlug || t.slug === selectedSlug;
                  const matchesFilter =
                    !isFiltering || (matchingSlugs.has(s.slug) && matchingSlugs.has(t.slug));
                  let stroke = theme.edgeDefault;
                  let strokeWidth = 0.9;
                  let opacity = graphScope === "all" ? 0.1 : 0.25;

                  if (!matchesFilter) {
                    opacity = 0.06;
                  } else if (inRagWalk || touchesFocus || (graphScope === "focus" && touchesSelected)) {
                    stroke = theme.edgeActive;
                    strokeWidth = inRagWalk ? 2.2 : 1.8;
                    opacity = 0.92;
                  } else if (graphScope === "all") {
                    opacity = 0.1;
                  }

                  return (
                    <line
                      key={idx}
                      x1={sx}
                      y1={sy}
                      x2={tx}
                      y2={ty}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      opacity={opacity}
                      filter={inRagWalk ? "url(#v7-lime-glow)" : undefined}
                      style={{ transition: "opacity 160ms ease, stroke 160ms ease" }}
                    />
                  );
                })}
              </g>

              {/* Nodes (Roving tabIndex: only 1 active tab stop in the SVG!) */}
              <g>
                {activeNodes.map((node) => {
                  const nx = dragPositions[node.slug]?.x ?? node.x;
                  const ny = dragPositions[node.slug]?.y ?? node.y;
                  const isWalked = walkedSlugs !== null && walkedSlugs.has(node.slug);
                  const isSelected = node.slug === selectedSlug;
                  const isHovered = node.slug === hoveredSlug;
                  const isNeighbor = focusNeighbors.has(node.slug);
                  const matchesFilter = matchingSlugs.has(node.slug);

                  const dimByWalk = ragWalkIdx !== null && !isWalked && !isNeighbor;
                  const dimByHover = hoveredSlug !== null && !isHovered && !isNeighbor;
                  const dimByFilter = isFiltering && !matchesFilter;
                  const dimBySpotlightAll =
                    graphScope === "all" && !isSelected && !isHovered && !isNeighbor && !isWalked;
                  const opacity = dimByFilter
                    ? 0.12
                    : dimByWalk
                      ? 0.16
                      : dimByHover
                        ? 0.18
                        : dimBySpotlightAll
                          ? 0.22
                          : 1;

                  const r =
                    nodeBaseRadius(node) +
                    (graphScope === "focus" ? (isSelected ? 4 : 2) : isSelected || isHovered ? 2 : 0);
                  const showLabel = visibleLabelSlugs.has(node.slug);
                  const baseFontSize =
                    graphScope === "focus"
                      ? isSelected
                        ? 13
                        : 11.5
                      : node.category === primaryCategoryId
                        ? 11.5
                        : 10;
                  const isRovingFocus = node.slug === activeRovingSlug;
                  const nearLeftEdge = nx < 195;
                  const nearRightEdge = nx > WIDTH - 195;
                  const placeBelowInFocus =
                    (graphScope === "focus" && isSelected) ||
                    (graphScope === "focus" && !isSelected && (nearLeftEdge || nearRightEdge));
                  const placeLeftInFocus =
                    !placeBelowInFocus &&
                    ((graphScope === "focus" && !isSelected && nx < WIDTH / 2 - 40) ||
                      nearRightEdge);

                  return (
                    <g
                      key={node.slug}
                      ref={(el) => {
                        nodeRefs.current.set(node.slug, el);
                      }}
                      tabIndex={isRovingFocus ? 0 : -1}
                      role="button"
                      aria-label={`${node.title} (${node.category})`}
                      transform={`translate(${nx}, ${ny})`}
                      onMouseEnter={() => setHoveredSlug(node.slug)}
                      onMouseLeave={() => setHoveredSlug(null)}
                      onFocus={() => {
                        setRovingSlug(node.slug);
                        setHoveredSlug(node.slug);
                      }}
                      onBlur={() => setHoveredSlug(null)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setRagWalkPlaying(false);
                          setRagWalkIdx(null);
                          selectNode(node.slug);
                          return;
                        }
                        if (
                          e.key === "ArrowRight" ||
                          e.key === "ArrowDown" ||
                          e.key === "ArrowLeft" ||
                          e.key === "ArrowUp"
                        ) {
                          e.preventDefault();
                          focusNeighborByArrow(node.slug, e.key);
                        }
                      }}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        dragStartRef.current = {
                          slug: node.slug,
                          startClientX: e.clientX,
                          startClientY: e.clientY,
                          exceeded: false,
                        };
                        movedDuringDragRef.current = false;
                      }}
                      onClick={() => {
                        if (movedDuringDragRef.current) {
                          movedDuringDragRef.current = false;
                          return;
                        }
                        setRagWalkPlaying(false);
                        setRagWalkIdx(null);
                        selectNode(node.slug);
                      }}
                      style={{ cursor: "grab", opacity, transition: "opacity 160ms ease" }}
                    >
                      {(isSelected || isWalked || node.category === primaryCategoryId) && (
                        <circle
                          r={r + 4.5}
                          fill="none"
                          stroke={theme.edgeActive}
                          strokeOpacity={isSelected || isWalked ? 0.9 : 0.35}
                          strokeWidth={isSelected || isWalked ? 2 : 1}
                          filter={isSelected || isWalked ? "url(#v7-lime-glow)" : undefined}
                        />
                      )}
                      <circle
                        r={r}
                        fill={isSelected || isWalked ? "#A9C23F" : categoryColor(node.category)}
                        stroke={!darkMode ? "#0B0F0A" : undefined}
                        strokeOpacity={!darkMode ? 0.22 : undefined}
                        strokeWidth={!darkMode ? 0.8 : undefined}
                      />
                      {showLabel && (
                        <text
                          x={placeBelowInFocus ? 0 : placeLeftInFocus ? -(r + 7) : r + 6}
                          y={placeBelowInFocus ? r + 18 : 4}
                          textAnchor={
                            placeBelowInFocus ? "middle" : placeLeftInFocus ? "end" : "start"
                          }
                          fill={
                            isSelected || isHovered || isWalked
                              ? theme.labelActive
                              : theme.labelIdle
                          }
                          fontSize={projectorMode ? baseFontSize + 2 : baseFontSize}
                          fontWeight={
                            isSelected || isWalked || node.category === primaryCategoryId ? 700 : 500
                          }
                          fontFamily="Inter, system-ui, sans-serif"
                          style={{
                            pointerEvents: "none",
                            paintOrder: "stroke",
                            stroke: theme.labelHalo,
                            strokeWidth: 3.5,
                            strokeLinejoin: "round",
                          }}
                        >
                          {node.title}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>

            {isFiltering && matchingSlugs.size === 0 && (
              <div className="absolute inset-0 z-10 flex items-center justify-center p-4">
                <div
                  className={`rounded-2xl border px-5 py-4 text-center shadow-xl ${theme.emptyCard}`}
                >
                  <div className="font-display text-sm font-bold">
                    0 Treffer im Wissens-Graph
                  </div>
                  <p className={`mt-1 text-xs ${theme.mutedText}`}>
                    Keine Dateien für „{query || category}“ gefunden — genau hier greift{" "}
                    <strong>[Nicht in Quelle]</strong> statt Raten!
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-3 rounded-lg bg-[#A9C23F] px-3 py-1.5 text-xs font-semibold text-[#0B0F0A]"
                  >
                    Filter zurücksetzen
                  </button>
                </div>
              </div>
            )}

            {/* Contextual RAG Walk Bar (ONLY visible when a walk is active) */}
            {ragWalkIdx !== null && ragWalkSteps[ragWalkIdx] && (
              <div
                className={`absolute bottom-3 left-3 z-10 flex max-w-[calc(100%-10.5rem)] flex-wrap items-center gap-2 rounded-xl border border-[#A9C23F]/60 px-3 py-2 text-xs shadow-lg ${theme.emptyCard}`}
              >
                <div className="inline-flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={handlePlayPause}
                    aria-label={ragWalkPlaying ? "Pause" : "Weiter"}
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-md ${
                      ragWalkPlaying ? "bg-[#A9C23F] text-[#0B0F0A]" : theme.playIdle
                    }`}
                  >
                    {ragWalkPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={ragWalkIdx === 0}
                    aria-label="Vorheriger Schritt"
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-md disabled:opacity-40 ${theme.navBtn}`}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    disabled={ragWalkIdx >= ragWalkSteps.length - 1}
                    aria-label="Nächster Schritt"
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-md disabled:opacity-40 ${theme.navBtn}`}
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRagWalkPlaying(false);
                      setRagWalkIdx(null);
                    }}
                    aria-label="Suchpfad beenden"
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-md ${theme.navBtn}`}
                  >
                    <Square className="h-3 w-3" />
                  </button>
                </div>
                <span className="min-w-0 flex-1 font-medium leading-snug">
                  {ragWalkSteps[ragWalkIdx].note}
                </span>
              </div>
            )}
          </div>

          <div
            className={
              viewMode === "list"
                ? `overflow-y-auto p-3 ${canvasHeightClass}`
                : "hidden"
            }
          >
            {filteredList.length === 0 ? (
              <div
                className={`flex h-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-6 text-center ${
                  darkMode ? "border-[#232B20]" : "border-border"
                }`}
              >
                <div className={`font-display text-sm font-bold ${theme.titleText}`}>
                  0 Treffer gefunden
                </div>
                <p className={`max-w-sm text-xs ${theme.mutedText}`}>
                  Keine Datei im {articles.length}-{unitLabel}-Vault passt zu „{query || category}“.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-1 rounded-lg bg-[#A9C23F] px-3 py-1.5 text-xs font-semibold text-[#0B0F0A]"
                >
                  Filter zurücksetzen
                </button>
              </div>
            ) : (
              <div className="grid gap-1.5 sm:grid-cols-2">
                {filteredList.map((art) => {
                  const isSel = art.slug === selected.slug;
                  return (
                    <button
                      key={art.slug}
                      type="button"
                      onClick={() => selectNode(art.slug)}
                      className={`flex min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        isSel ? theme.listItemSel : theme.listItemIdle
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold">{art.title}</div>
                        <div className={`truncate text-[11px] ${theme.mutedText}`}>
                          {art.habitat}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${theme.listTag}`}
                      >
                        {art.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {vaultIndexMarkdown && (
            <div
              className={
                viewMode === "index"
                  ? `overflow-y-auto p-4 ${canvasHeightClass}`
                  : "hidden"
              }
            >
              <pre
                className={`whitespace-pre-wrap break-words rounded-xl border p-4 font-mono text-xs leading-relaxed ${theme.indexPre}`}
              >
                {vaultIndexMarkdown}
              </pre>
            </div>
          )}
        </div>

        {/* Right 4-col Didactic Article Inspector (h4.font-display FIRST for E2E!) */}
        {!compactRightPane && (
        <div
          className={`flex min-w-0 flex-col justify-between gap-4 border-t p-5 lg:col-span-4 lg:border-l lg:border-t-0 ${theme.inspector}`}
        >
          <div className="space-y-3.5">
            {/* Title First */}
            <div className="space-y-1.5">
              <h4
                className={`wrap-safe font-display font-bold ${theme.titleText} ${
                  projectorMode ? "text-2xl" : "text-xl"
                }`}
              >
                {selected.title}
              </h4>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="lime" className="text-[11px]">
                  {selected.category}
                </Badge>
                <span className={`text-xs ${theme.mutedText}`}>{selected.habitat}</span>
              </div>
            </div>

            {/* 1-Line "So liest die KI diesen Artikel" Box */}
            <div className={`rounded-xl border px-3 py-2 text-[11px] leading-snug ${theme.accentBadge}`}>
              <strong>So liest die KI diesen Artikel:</strong> Erst <code>_index.md</code> → dann{" "}
              <code>{selected.source_file}</code> → bei Bedarf gezielt{" "}
              <strong>{selected.related.length} Querverweise</strong>.
            </div>

            {/* Summary OR Inline Full-Text Reader */}
            <div className="space-y-2">
              {showFullText ? (
                <div
                  data-testid="inspector-fulltext-body"
                  className={`max-h-[320px] overflow-y-auto rounded-xl border p-3 ${theme.metaBox}`}
                >
                  {loadingFullText && !loadedCorpusIndex ? (
                    <p className={`text-xs ${theme.mutedText}`}>
                      Volltext wird geladen…
                    </p>
                  ) : (
                    <VaultMarkdownRenderer
                      content={fullTextBody}
                      articles={articles}
                      onSelectSlug={(slug) => selectNode(slug)}
                      darkMode={darkMode}
                      compact
                    />
                  )}
                </div>
              ) : (
                <p
                  className={`leading-relaxed ${theme.summaryText} ${
                    projectorMode ? "text-sm" : "text-xs"
                  }`}
                >
                  {String(selected.summary || "").replace(/\*\*/g, "")}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <HintTooltip content="Schaltet direkt im Inspektor zwischen Kurzfassung und dem vollständigen Markdown-Dokument inkl. klickbarer [[Wikilinks]] um.">
                  <button
                    type="button"
                    data-testid="inspector-fulltext-toggle"
                    aria-pressed={showFullText}
                    onClick={() => setShowFullText((v) => !v)}
                    className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                      showFullText ? theme.tabActive : `${theme.controlBox} ${theme.navBtn}`
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>
                      {showFullText ? "Kurzfassung" : "Vollständiges Dokument lesen"}
                    </span>
                  </button>
                </HintTooltip>

                <a
                  href={vaultDocHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="inspector-open-vault-reader"
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${theme.linkChip}`}
                >
                  <span>Im Obsidian-Reader (eigener Tab) öffnen</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>
            </div>

            {/* Clickable [[Wikilinks]] Directly Below Summary */}
            <div className="space-y-2 pt-1">
              <div
                className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${theme.mutedText}`}
              >
                <Link2 className={`h-3.5 w-3.5 ${theme.linkAccent}`} />
                Verknüpfte {unitLabel} ({selected.related.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selected.related.map((relSlug) => {
                  const target = bySlug.get(relSlug);
                  if (!target) return null;
                  return (
                    <button
                      key={relSlug}
                      type="button"
                      onClick={() => selectNode(relSlug)}
                      className={`wrap-safe rounded-lg border px-2.5 py-1 text-left font-mono text-[11px] font-medium transition-colors ${theme.linkChip}`}
                    >
                      [[{target.title}]]
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Breadcrumb Trail */}
            {trail.length > 1 && (
              <div className={`flex flex-wrap items-center gap-1 text-[11px] ${theme.mutedText}`}>
                <span className="shrink-0 uppercase tracking-wider">Pfad:</span>
                {trail.map((step, i) => {
                  const n = bySlug.get(step);
                  return (
                    <span key={`${step}-${i}`} className="inline-flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => selectNode(step)}
                        className={`rounded px-1.5 py-0.5 font-mono ${theme.trailChip}`}
                      >
                        {n?.title || step}
                      </button>
                      {i < trail.length - 1 && (
                        <ArrowRight className={`h-3 w-3 ${theme.linkAccent}`} />
                      )}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Collapsed YAML / Metadata (showMeta default false) */}
          <div className={`rounded-xl border p-2.5 text-xs ${theme.metaBox}`}>
            <button
              type="button"
              aria-expanded={showMeta}
              onClick={() => setShowMeta((v) => !v)}
              className="flex w-full items-center justify-between gap-2 text-left"
            >
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${theme.mutedText}`}
                >
                  Steckbrief &amp; YAML-Metadaten
                </span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${theme.mutedText} ${
                  showMeta ? "rotate-180" : ""
                }`}
              />
            </button>

            {showMeta && (
              <div className="mt-2.5 space-y-2 border-t pt-2.5">
                <div className="flex items-center justify-between gap-2">
                  <GlossaryTip id="yaml" label="YAML?" />
                  <button
                    type="button"
                    onClick={() => setShowRawYaml((s) => !s)}
                    className={`shrink-0 font-mono text-[10px] hover:underline ${theme.linkAccent}`}
                  >
                    {showRawYaml ? "Übersicht" : "Quelltext (YAML)"}
                  </button>
                </div>
                {showRawYaml ? (
                  <pre
                    className={`overflow-x-auto whitespace-pre font-mono text-[11px] ${theme.metaPre}`}
                  >
                    {[
                      "---",
                      `title: "${selected.title}"`,
                      `category: ${selected.category}`,
                      `${groupFieldLabel.toLowerCase()}: "${selected.habitat}"`,
                      `status: "${selected.status}"`,
                      `source_file: "${selected.source_file}"`,
                      `tags: [${selected.tags.join(", ")}]`,
                      "---",
                    ].join("\n")}
                  </pre>
                ) : (
                  <div className="grid grid-cols-[54px_minmax(0,1fr)] gap-x-2.5 gap-y-1.5 text-[11px]">
                    <div className={theme.mutedText}>Status</div>
                    <div className={`font-medium ${theme.titleText}`}>{selected.status}</div>
                    <div className={theme.mutedText}>Quelle</div>
                    <div className={`break-all font-mono ${theme.linkAccent}`}>
                      {selected.source_file}
                    </div>
                    <div className={theme.mutedText}>Tags</div>
                    <div className={`font-mono ${theme.metaPre}`}>{selected.tags.join(" · ")}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
