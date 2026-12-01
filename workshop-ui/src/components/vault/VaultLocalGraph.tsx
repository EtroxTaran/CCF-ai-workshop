import { useMemo, useState } from "react";
import { Focus, Maximize2, Minus, Plus, RotateCcw } from "lucide-react";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import type { CategoryTaxonomyItem, ModuleTaxonomy, VaultArticle } from "@/types/workshop";

export interface VaultLocalGraphProps {
  articles: VaultArticle[];
  selectedSlug: string | null;
  isIndexSelected: boolean;
  connectedSlugs?: string[];
  taxonomy?: ModuleTaxonomy;
  unitSingular?: string;
  unitPluralDative?: string;
  darkMode: boolean;
  onSelectSlug: (slug: string) => void;
  onOpenFullGraph: () => void;
}

const DEFAULT_CATEGORIES: CategoryTaxonomyItem[] = [
  { id: "lebensraum", label: "Lebensraum", plural: "Räume", color: "#A9C23F", radius: 11 },
  { id: "konzept", label: "Konzept", plural: "Konzepte", color: "#34D399", radius: 7.5 },
  { id: "tierart", label: "Tierart", plural: "Arten", color: "#CBD5C0", radius: 5.5 },
];

const VIEW_W = 340;
const VIEW_H = 290;
const CX = VIEW_W / 2;
const CY = VIEW_H / 2;

interface LocalNode {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  x: number;
  y: number;
  r: number;
  isCenter: boolean;
  isIndexNode?: boolean;
  degree: number;
}

function truncateLabel(text: string, maxLen: number): string {
  const s = String(text || "").trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(4, maxLen - 1)).trimEnd()}…`;
}

export function VaultLocalGraph({
  articles,
  selectedSlug,
  isIndexSelected,
  connectedSlugs,
  taxonomy,
  unitSingular = "Dokument",
  unitPluralDative = "Dokumenten",
  darkMode,
  onSelectSlug,
  onOpenFullGraph,
}: VaultLocalGraphProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [panState, setPanState] = useState<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const categoryDefs = taxonomy?.categories?.length ? taxonomy.categories : DEFAULT_CATEGORIES;

  const bySlug = useMemo(() => {
    const map = new Map<string, VaultArticle>();
    for (const art of articles) map.set(art.slug, art);
    return map;
  }, [articles]);

  const degreeMap = useMemo(() => {
    const counts = new Map<string, number>();
    const adj = new Map<string, Set<string>>();
    for (const a of articles) adj.set(a.slug, new Set());
    for (const a of articles) {
      for (const t of a.related) {
        if (!bySlug.has(t) || t === a.slug) continue;
        adj.get(a.slug)?.add(t);
        adj.get(t)?.add(a.slug);
      }
    }
    for (const [slug, set] of adj.entries()) counts.set(slug, set.size);
    return { counts, adj };
  }, [articles, bySlug]);

  const categoryColor = (catId: string) => {
    if (catId === "_index") return "#A9C23F";
    const raw = categoryDefs.find((c) => c.id === catId)?.color || "#CBD5C0";
    if (!darkMode && raw.toUpperCase() === "#CBD5C0") return "#5E6B56";
    return raw;
  };

  const { nodes, edges, totalConnections, hiddenCount } = useMemo(() => {
    if (articles.length === 0) {
      return { nodes: [] as LocalNode[], edges: [] as [string, string][], totalConnections: 0, hiddenCount: 0 };
    }

    // Center Hub for _index.md
    if (isIndexSelected || !selectedSlug || !bySlug.has(selectedSlug)) {
      // Pick top hubs across categories (up to 10)
      const hubs: VaultArticle[] = [];
      const picked = new Set<string>();
      for (const cat of categoryDefs) {
        const bestInCat = articles
          .filter((a) => a.category === cat.id)
          .sort((a, b) => (degreeMap.counts.get(b.slug) || 0) - (degreeMap.counts.get(a.slug) || 0))
          .slice(0, 3);
        for (const item of bestInCat) {
          if (!picked.has(item.slug)) {
            picked.add(item.slug);
            hubs.push(item);
          }
        }
      }
      const maxShown = hubs.slice(0, 10);
      const centerNode: LocalNode = {
        slug: "_index",
        title: "_index.md (Einstiegskarte)",
        shortTitle: "_index.md",
        category: "_index",
        x: CX,
        y: CY,
        r: 12,
        isCenter: true,
        isIndexNode: true,
        degree: maxShown.length,
      };
      const outNodes: LocalNode[] = [centerNode];
      const outEdges: [string, string][] = [];
      maxShown.forEach((hub, idx) => {
        const angle = -Math.PI / 2 + (idx / Math.max(maxShown.length, 1)) * Math.PI * 2;
        outNodes.push({
          slug: hub.slug,
          title: hub.title,
          shortTitle: truncateLabel(hub.title, 16),
          category: hub.category,
          x: CX + Math.cos(angle) * 102,
          y: CY + Math.sin(angle) * 86,
          r: 7,
          isCenter: false,
          degree: degreeMap.counts.get(hub.slug) || 1,
        });
        outEdges.push(["_index", hub.slug]);
      });
      return {
        nodes: outNodes,
        edges: outEdges,
        totalConnections: maxShown.length,
        hiddenCount: Math.max(0, articles.length - maxShown.length),
      };
    }

    const centerArt = bySlug.get(selectedSlug)!;
    const rawNeighbors =
      connectedSlugs && connectedSlugs.length > 0
        ? connectedSlugs
        : Array.from(degreeMap.adj.get(centerArt.slug) || []);
    const uniqueNeighbors = Array.from(new Set(rawNeighbors))
      .filter((s) => s !== centerArt.slug && bySlug.has(s))
      .sort(
        (a, b) =>
          (degreeMap.counts.get(b) || 0) - (degreeMap.counts.get(a) || 0) ||
          a.localeCompare(b, "de")
      );

    const MAX_RING_NODES = 18;
    const visibleSlugs = uniqueNeighbors.slice(0, MAX_RING_NODES);
    const extraHidden = Math.max(0, uniqueNeighbors.length - visibleSlugs.length);

    const outNodes: LocalNode[] = [
      {
        slug: centerArt.slug,
        title: centerArt.title,
        shortTitle: truncateLabel(centerArt.title, 22),
        category: centerArt.category,
        x: CX,
        y: CY,
        r: 11.5,
        isCenter: true,
        degree: uniqueNeighbors.length,
      },
    ];

    if (visibleSlugs.length <= 9) {
      visibleSlugs.forEach((slug, idx) => {
        const art = bySlug.get(slug)!;
        const angle = -Math.PI / 2 + (idx / Math.max(visibleSlugs.length, 1)) * Math.PI * 2;
        outNodes.push({
          slug: art.slug,
          title: art.title,
          shortTitle: truncateLabel(art.title, 16),
          category: art.category,
          x: CX + Math.cos(angle) * 102,
          y: CY + Math.sin(angle) * 84,
          r: 6.5,
          isCenter: false,
          degree: degreeMap.counts.get(art.slug) || 1,
        });
      });
    } else {
      const innerCount = 7;
      const innerSlugs = visibleSlugs.slice(0, innerCount);
      const outerSlugs = visibleSlugs.slice(innerCount);
      innerSlugs.forEach((slug, idx) => {
        const art = bySlug.get(slug)!;
        const angle = -Math.PI / 2 + (idx / innerSlugs.length) * Math.PI * 2;
        outNodes.push({
          slug: art.slug,
          title: art.title,
          shortTitle: truncateLabel(art.title, 14),
          category: art.category,
          x: CX + Math.cos(angle) * 68,
          y: CY + Math.sin(angle) * 56,
          r: 6.5,
          isCenter: false,
          degree: degreeMap.counts.get(art.slug) || 1,
        });
      });
      outerSlugs.forEach((slug, idx) => {
        const art = bySlug.get(slug)!;
        const angle =
          -Math.PI / 2 + Math.PI / Math.max(outerSlugs.length, 1) + (idx / outerSlugs.length) * Math.PI * 2;
        outNodes.push({
          slug: art.slug,
          title: art.title,
          shortTitle: truncateLabel(art.title, 15),
          category: art.category,
          x: CX + Math.cos(angle) * 122,
          y: CY + Math.sin(angle) * 104,
          r: 5.5,
          isCenter: false,
          degree: degreeMap.counts.get(art.slug) || 1,
        });
      });
    }

    const nodeSet = new Set(outNodes.map((n) => n.slug));
    const edgeSet = new Set<string>();
    const outEdges: [string, string][] = [];
    for (const n of outNodes) {
      if (n.isCenter) continue;
      outEdges.push([centerArt.slug, n.slug]);
      const pair = centerArt.slug < n.slug ? `${centerArt.slug}::${n.slug}` : `${n.slug}::${centerArt.slug}`;
      edgeSet.add(pair);
    }
    for (const s of visibleSlugs) {
      for (const t of degreeMap.adj.get(s) || []) {
        if (!nodeSet.has(t) || t === centerArt.slug || t === s) continue;
        const pair = s < t ? `${s}::${t}` : `${t}::${s}`;
        if (!edgeSet.has(pair)) {
          edgeSet.add(pair);
          outEdges.push([s, t]);
        }
      }
    }

    return {
      nodes: outNodes,
      edges: outEdges,
      totalConnections: uniqueNeighbors.length,
      hiddenCount: extraHidden,
    };
  }, [articles, bySlug, categoryDefs, connectedSlugs, degreeMap, isIndexSelected, selectedSlug]);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.slug, n])), [nodes]);

  const viewW = VIEW_W / zoom;
  const viewH = VIEW_H / zoom;
  const viewX = (VIEW_W - viewW) / 2 + pan.x;
  const viewY = (VIEW_H - viewH) / 2 + pan.y;

  const hoveredNode = hoveredSlug ? nodeMap.get(hoveredSlug) : undefined;

  const palette = darkMode
    ? {
        canvasBg:
          "bg-[radial-gradient(circle_at_50%_50%,rgba(169,194,63,0.10),transparent_70%)] bg-[#0B0F0A]",
        pill: "border-[#232B20] bg-[#141A12]/92 text-[#CBD5C0]",
        tabActive: "bg-[#1F2A1C] text-[#A9C23F] font-semibold",
        tabIdle: "text-[#9FA998] hover:text-[#F2F4EE]",
        edgeCenter: "#A9C23F",
        edgePeer: "rgba(159, 169, 152, 0.22)",
        labelActive: "#F2F4EE",
        labelIdle: "#CBD5C0",
        labelHalo: "#0B0F0A",
        footerBorder: "border-[#232B20] bg-[#111610] text-[#9FA998]",
      }
    : {
        canvasBg:
          "bg-[radial-gradient(circle_at_50%_50%,rgba(169,194,63,0.14),transparent_70%)] bg-[#FAFAF8]",
        pill: "border-border bg-white/95 text-[#4D5748] shadow-2xs",
        tabActive: "bg-[#EEF3D8] text-[#3F5107] font-semibold",
        tabIdle: "text-[#4D5748] hover:text-[#0B0F0A]",
        edgeCenter: "#6E8A12",
        edgePeer: "rgba(11, 15, 10, 0.14)",
        labelActive: "#0B0F0A",
        labelIdle: "#2B3328",
        labelHalo: "#FAFAF8",
        footerBorder: "border-border bg-[#F4F6F0]/75 text-muted-foreground",
      };

  const countWord =
    totalConnections === 1 ? unitSingular : unitPluralDative;

  return (
    <div className="flex flex-col">
      <div className={`relative h-[290px] w-full overflow-hidden border-b ${palette.canvasBg}`}>
        {/* Top-left compact Lokal / Vollbild switch */}
        <div
          role="group"
          aria-label="Graph-Ansicht wählen"
          className={`absolute left-2.5 top-2.5 z-10 inline-flex items-center rounded-lg border p-0.5 text-[11px] ${palette.pill}`}
        >
          <HintTooltip
            side="bottom"
            content="Zeigt den aktuellen Artikel im Zentrum mit seinen direkten Verknüpfungen."
          >
            <button
              type="button"
              data-testid="graph-scope-focus"
              aria-pressed
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className={`inline-flex h-6 items-center gap-1 rounded-md px-2 ${palette.tabActive}`}
            >
              <Focus className="h-3 w-3" />
              <span>Lokal</span>
            </button>
          </HintTooltip>
          <HintTooltip
            side="bottom"
            content={`Öffnet den interaktiven Gesamt-Graph (${articles.length} ${unitPluralDative}) groß in der Hauptfläche.`}
          >
            <button
              type="button"
              data-testid="graph-scope-all"
              aria-pressed={false}
              onClick={onOpenFullGraph}
              className={`inline-flex h-6 items-center gap-1 rounded-md px-2 transition-colors ${palette.tabIdle}`}
            >
              <Maximize2 className="h-3 w-3" />
              <span>Alle {articles.length}</span>
            </button>
          </HintTooltip>
        </div>

        {/* Bottom-right zoom controls */}
        <div
          className={`absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-0.5 rounded-lg border p-0.5 ${palette.pill}`}
        >
          <button
            type="button"
            aria-label="Herauszoomen"
            title="Herauszoomen"
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(2))))}
            className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Graph zurücksetzen"
            title="Ansicht zurücksetzen"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-black/5 dark:hover:bg-white/10"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
          <button
            type="button"
            aria-label="Heranzoomen"
            title="Heranzoomen"
            onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.2).toFixed(2))))}
            className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Hover full-title pill */}
        {hoveredNode && (
          <div
            className={`pointer-events-none absolute bottom-2.5 left-2.5 z-10 max-w-[62%] truncate rounded-md border px-2 py-1 text-[11px] font-medium ${palette.pill}`}
          >
            {hoveredNode.title}
          </div>
        )}

        <svg
          viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
          role="img"
          aria-label="Interaktiver Obsidian Wissens-Graph"
          className={`h-full w-full select-none ${panState ? "cursor-grabbing" : "cursor-grab"}`}
          onPointerDown={(e) => {
            setPanState({
              startX: e.clientX,
              startY: e.clientY,
              originX: pan.x,
              originY: pan.y,
            });
          }}
          onPointerMove={(e) => {
            if (!panState) return;
            const dx = (e.clientX - panState.startX) / zoom;
            const dy = (e.clientY - panState.startY) / zoom;
            setPan({
              x: Math.max(-120, Math.min(120, panState.originX - dx)),
              y: Math.max(-100, Math.min(100, panState.originY - dy)),
            });
          }}
          onPointerUp={() => setPanState(null)}
          onPointerLeave={() => setPanState(null)}
        >
          {/* Edges */}
          <g>
            {edges.map(([sSlug, tSlug], idx) => {
              const s = nodeMap.get(sSlug);
              const t = nodeMap.get(tSlug);
              if (!s || !t) return null;
              const touchesCenter = s.isCenter || t.isCenter;
              const touchesHover = hoveredSlug && (s.slug === hoveredSlug || t.slug === hoveredSlug);
              return (
                <line
                  key={`${sSlug}-${tSlug}-${idx}`}
                  x1={s.x}
                  y1={s.y}
                  x2={t.x}
                  y2={t.y}
                  stroke={touchesCenter || touchesHover ? palette.edgeCenter : palette.edgePeer}
                  strokeWidth={touchesHover ? 1.8 : touchesCenter ? 1.25 : 0.8}
                  strokeOpacity={touchesHover ? 0.95 : touchesCenter ? 0.58 : 0.4}
                />
              );
            })}
          </g>

          {/* Nodes */}
          <g>
            {nodes.map((node) => {
              const isHover = hoveredSlug === node.slug;
              const isDim = hoveredSlug !== null && !isHover && !node.isCenter;
              // Smart label positioning away from center + clamped inside SVG bounds
              const dx = node.x - CX;
              const dy = node.y - CY;
              let textAnchor: "start" | "middle" | "end" = "middle";
              let lx = 0;
              let ly = node.r + 12;

              if (node.isCenter) {
                textAnchor = "middle";
                lx = 0;
                ly = node.r + 14;
              } else if (Math.abs(dx) > 26) {
                if (dx > 0) {
                  textAnchor = node.x > VIEW_W - 76 ? "end" : "start";
                  lx = textAnchor === "end" ? -(node.r + 5) : node.r + 5;
                } else {
                  textAnchor = node.x < 76 ? "start" : "end";
                  lx = textAnchor === "start" ? node.r + 5 : -(node.r + 5);
                }
                ly = 3.5;
              } else {
                textAnchor = "middle";
                lx = 0;
                ly = dy < 0 ? -(node.r + 6) : node.r + 12;
              }

              return (
                <g
                  key={node.slug}
                  role="button"
                  tabIndex={node.isIndexNode ? -1 : 0}
                  aria-label={`${node.title} (${node.category})`}
                  transform={`translate(${node.x}, ${node.y})`}
                  opacity={isDim ? 0.35 : 1}
                  style={{ cursor: node.isIndexNode ? "default" : "pointer", transition: "opacity 140ms ease" }}
                  onMouseEnter={() => setHoveredSlug(node.slug)}
                  onMouseLeave={() => setHoveredSlug(null)}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    if (!node.isIndexNode) onSelectSlug(node.slug);
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !node.isIndexNode) {
                      e.preventDefault();
                      onSelectSlug(node.slug);
                    }
                  }}
                >
                  <title>{node.title}</title>
                  {node.isCenter && (
                    <circle
                      r={node.r + 4}
                      fill="none"
                      stroke={palette.edgeCenter}
                      strokeOpacity={0.65}
                      strokeWidth={1.6}
                    />
                  )}
                  <circle
                    r={isHover ? node.r + 1.5 : node.r}
                    fill={node.isCenter ? "#A9C23F" : categoryColor(node.category)}
                    stroke={darkMode ? "#0B0F0A" : "#FFFFFF"}
                    strokeWidth={1.2}
                  />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={textAnchor}
                    fill={node.isCenter || isHover ? palette.labelActive : palette.labelIdle}
                    fontSize={node.isCenter ? 11 : 9.5}
                    fontWeight={node.isCenter || isHover ? 700 : 500}
                    fontFamily="Inter, system-ui, sans-serif"
                    style={{
                      pointerEvents: "none",
                      paintOrder: "stroke",
                      stroke: palette.labelHalo,
                      strokeWidth: 3.2,
                      strokeLinejoin: "round",
                    }}
                  >
                    {node.shortTitle}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Below-Canvas Legend & Count Footer (zero overlap) */}
      <div className={`space-y-1.5 border-b px-3 py-2 text-[11px] ${palette.footerBorder}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {categoryDefs.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: categoryColor(c.id) }}
              />
              <span>{c.label}</span>
            </span>
          ))}
        </div>
        <div className="text-[11px] leading-snug">
          {isIndexSelected ? (
            <span>
              Einstiegskarte verbunden mit <strong>{nodes.length - 1}</strong> zentralen{" "}
              {unitPluralDative}
            </span>
          ) : (
            <span>
              <strong>{totalConnections}</strong> direkte Verknüpfungen zu {countWord}
              {hiddenCount > 0 ? ` (${hiddenCount} weitere im Tab „Links“)` : ""}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
