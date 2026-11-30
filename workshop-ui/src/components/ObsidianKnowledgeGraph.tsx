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
  ChevronLeft,
  ChevronRight,
  FileText,
  Link2,
  List,
  Minus,
  Network,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Square,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { CategoryTaxonomyItem, ModuleTaxonomy, VaultArticle } from "@/types/workshop";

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
  darkMode?: boolean;
  projectorMode?: boolean;
  externalSelectedSlug?: string;
  onSelectArticle?: (article: VaultArticle) => void;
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
  darkMode = false,
  projectorMode = false,
  externalSelectedSlug,
  onSelectArticle,
}: ObsidianKnowledgeGraphProps) {
  const prefersReduced = useReducedMotion();
  const categoryDefs = taxonomy?.categories?.length ? taxonomy.categories : DEFAULT_CATEGORIES;
  const primaryCategoryId = categoryDefs[0]?.id || "lebensraum";
  const ragWalkSteps = taxonomy?.ragWalkSteps?.length ? taxonomy.ragWalkSteps : DEFAULT_RAG_WALK_STEPS;
  const defaultSlug = taxonomy?.defaultSelectedSlug || articles[0]?.slug || "anemonenfische";
  const groupFieldLabel = taxonomy?.groupFieldLabel || "Bereich";

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"graph" | "list" | "index">("graph");
  const [selectedSlug, setSelectedSlug] = useState<string>(defaultSlug);
  const [rovingSlug, setRovingSlug] = useState<string>(defaultSlug);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [trail, setTrail] = useState<string[]>([defaultSlug]);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [showRawYaml, setShowRawYaml] = useState<boolean>(false);
  const [ragWalkIdx, setRagWalkIdx] = useState<number | null>(null);
  const [ragWalkPlaying, setRagWalkPlaying] = useState<boolean>(false);
  const [dragPositions, setDragPositions] = useState<Record<string, { x: number; y: number }>>({});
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
  const isFiltering = query.trim().length > 0 || category !== "all";

  const visibleLabelSlugs = useMemo(() => {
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

    const candidates = layoutNodes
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
  }, [layoutNodes, dragPositions, selectedSlug, hoveredSlug, walkedSlugs, focusNeighbors, isFiltering, matchingSlugs]);

  function resetFilters() {
    setQuery("");
    setCategory("all");
  }

  function selectNode(slug: string) {
    const art = bySlug.get(slug);
    if (!art) return;
    setSelectedSlug(slug);
    setRovingSlug(slug);
    setTrail((prev) => (prev[prev.length - 1] === slug ? prev : [...prev.slice(-4), slug]));
    onSelectArticle?.(art);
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
    const ordered = layoutNodes;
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

  const canvasHeightClass = projectorMode
    ? "h-[400px] sm:h-[500px] lg:h-[580px]"
    : "h-[360px] sm:h-[460px] lg:h-[510px]";

  const walkTotalJumps = Math.max(1, ragWalkSteps.length - 1);
  const activeRovingSlug = layoutNodes.some((n) => n.slug === rovingSlug)
    ? rovingSlug
    : layoutNodes[0]?.slug || selectedSlug;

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
      {/* Top Graph Toolbar */}
      <div
        className={`flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between ${theme.toolbar}`}
      >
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
              Interaktive Wissenskarte · {articles.length} {unitLabel} &amp; {layoutLinks.length} Querverweise
            </div>
            <div className={`text-xs ${theme.mutedText}`}>
              Klick folgt Verknüpfungen · Ziehen bewegt Knoten/Ausschnitt · Pfeiltasten wechseln Knoten
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* RAG Walk Controls */}
          <div className={`inline-flex items-center gap-1 rounded-lg border p-1 ${theme.controlBox}`}>
            <button
              type="button"
              onClick={handlePlayPause}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                ragWalkPlaying ? "bg-[#A9C23F] text-[#0B0F0A]" : theme.playIdle
              }`}
            >
              {ragWalkPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>
                {ragWalkPlaying ? "Pause" : ragWalkIdx !== null ? "Weiter" : "Suchpfad"}
              </span>
            </button>
            <button
              type="button"
              onClick={handlePrevStep}
              disabled={ragWalkIdx === 0}
              aria-label="Vorheriger Schritt"
              title="Vorheriger Schritt"
              className={`inline-flex h-9 w-8 items-center justify-center rounded-md disabled:opacity-40 ${theme.navBtn}`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              disabled={ragWalkIdx !== null && ragWalkIdx >= ragWalkSteps.length - 1}
              aria-label="Nächster Schritt"
              title="Nächster Schritt"
              className={`inline-flex h-9 w-8 items-center justify-center rounded-md disabled:opacity-40 ${theme.navBtn}`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            {ragWalkIdx !== null && (
              <button
                type="button"
                onClick={() => {
                  setRagWalkPlaying(false);
                  setRagWalkIdx(null);
                }}
                aria-label="Suchpfad zurücksetzen"
                title="Suchpfad zurücksetzen"
                className={`inline-flex h-9 w-8 items-center justify-center rounded-md ${theme.navBtn}`}
              >
                <Square className="h-3 w-3" />
              </button>
            )}
          </div>

          <span
            className={`num-tabular shrink-0 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold ${theme.accentBadge}`}
          >
            {articles.length} {unitLabel} vs. {walkTotalJumps} Sprünge
            {ragWalkIdx !== null ? ` · ${ragWalkIdx}/${walkTotalJumps}` : ""}
          </span>

          <div className="relative min-w-[190px] flex-1 sm:w-52 sm:flex-none">
            <Search
              className={`pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 ${theme.mutedText}`}
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Dokument / ${groupFieldLabel} suchen…`}
              className={`h-9 pl-8 pr-16 text-xs ${theme.input}`}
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

          <div
            className={`no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border p-1 ${theme.controlBox}`}
          >
            {[
              { id: "all", label: `Alle ${articles.length}` },
              ...categoryDefs.map((c) => ({
                id: c.id,
                label: `${c.plural} ${articles.filter((a) => a.category === c.id).length}`,
              })),
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={category === f.id}
                onClick={() => setCategory(f.id)}
                className={`min-h-[36px] shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  category === f.id ? "bg-[#A9C23F] text-[#0B0F0A]" : theme.tabIdle
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className={`flex items-center rounded-lg border p-1 ${theme.controlBox}`}>
            <button
              type="button"
              aria-pressed={viewMode === "graph"}
              onClick={() => setViewMode("graph")}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                viewMode === "graph" ? theme.tabActive : theme.tabIdle
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span>Graph</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                viewMode === "list" ? theme.tabActive : theme.tabIdle
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Liste</span>
            </button>
            {vaultIndexMarkdown && (
              <button
                type="button"
                aria-pressed={viewMode === "index"}
                onClick={() => setViewMode("index")}
                className={`inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 py-1 font-mono text-xs font-medium ${
                  viewMode === "index" ? theme.tabActive : theme.tabIdle
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>_index.md</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Split: 8-col Interactive Graph/List/Index + 4-col Inspector */}
      <div className="grid lg:grid-cols-12">
        <div className="relative min-w-0 lg:col-span-8">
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
                {layoutLinks.map((link, idx) => {
                  const s = link.source as GraphNode;
                  const t = link.target as GraphNode;
                  const sx = dragPositions[s.slug]?.x ?? s.x;
                  const sy = dragPositions[s.slug]?.y ?? s.y;
                  const tx = dragPositions[t.slug]?.x ?? t.x;
                  const ty = dragPositions[t.slug]?.y ?? t.y;

                  const inRagWalk =
                    walkedSlugs !== null && walkedSlugs.has(s.slug) && walkedSlugs.has(t.slug);
                  const touchesFocus = s.slug === focusSlug || t.slug === focusSlug;
                  const matchesFilter =
                    !isFiltering || (matchingSlugs.has(s.slug) && matchingSlugs.has(t.slug));
                  let stroke = theme.edgeDefault;
                  let strokeWidth = 0.9;
                  let opacity = matchesFilter ? 0.85 : 0.08;

                  if (inRagWalk || touchesFocus) {
                    stroke = theme.edgeActive;
                    strokeWidth = inRagWalk ? 2.2 : 1.8;
                    opacity = 0.95;
                  } else if (hoveredSlug || ragWalkIdx !== null) {
                    opacity = 0.08;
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
                {layoutNodes.map((node) => {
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
                  const opacity = dimByFilter ? 0.12 : dimByWalk ? 0.16 : dimByHover ? 0.18 : 1;

                  const r = nodeBaseRadius(node) + (isSelected || isHovered ? 2 : 0);
                  const showLabel = visibleLabelSlugs.has(node.slug);
                  const baseFontSize = node.category === primaryCategoryId ? 11.5 : 10;
                  const isRovingFocus = node.slug === activeRovingSlug;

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
                          x={r + 5}
                          y={3.5}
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
                    Keine Dateien für „{query || category}“ gefunden (mögliche Fangfrage!).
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

            {ragWalkIdx !== null && ragWalkSteps[ragWalkIdx] && (
              <div
                className={`pointer-events-none absolute bottom-3 left-3 z-10 max-w-[calc(100%-9.5rem)] rounded-xl border border-[#A9C23F]/60 px-3 py-2 text-xs font-medium shadow-lg ${theme.emptyCard}`}
              >
                {ragWalkSteps[ragWalkIdx].note}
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

        {/* Right 4-col Obsidian Article Inspector */}
        <div
          className={`flex min-w-0 flex-col justify-between gap-4 border-t p-5 lg:col-span-4 lg:border-l lg:border-t-0 ${theme.inspector}`}
        >
          <div className="space-y-4">
            {/* Breadcrumb Trail */}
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

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="lime" className="text-[11px]">
                  {selected.category}
                </Badge>
                <span className={`text-xs ${theme.mutedText}`}>{selected.habitat}</span>
              </div>
              <h4
                className={`wrap-safe font-display font-bold ${theme.titleText} ${
                  projectorMode ? "text-2xl" : "text-xl"
                }`}
              >
                {selected.title}
              </h4>
            </div>

            {/* Clean Structured Frontmatter Grid */}
            <div className={`rounded-xl border p-3 text-xs ${theme.metaBox}`}>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                <span
                  className={`shrink-0 font-mono text-[10px] uppercase tracking-wider ${theme.mutedText}`}
                >
                  Steckbrief (Metadaten)
                </span>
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

            <p className={`leading-relaxed ${theme.summaryText} ${projectorMode ? "text-sm" : "text-xs"}`}>
              {String(selected.summary || "").replace(/\*\*/g, "")}
            </p>
          </div>

          {/* Concise Clickable Links */}
          <div
            className={`space-y-2 border-t pt-3 ${darkMode ? "border-[#232B20]" : "border-border"}`}
          >
            <div
              className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${theme.mutedText}`}
            >
              <Link2 className={`h-3.5 w-3.5 ${theme.linkAccent}`} />
              Verknüpfte {unitLabel} (Querverweise)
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
        </div>
      </div>
    </div>
  );
}
