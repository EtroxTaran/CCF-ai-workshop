import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  Columns2,
  LayoutList,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCog,
  Wrench,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Input } from "@/components/ui/input";
import {
  buildToolTranslationMatrix,
  LAYER_DEFINITIONS,
  type LayerColor,
  type LayerDefinition,
  type LayerSupport,
  type ToolTranslationRow,
} from "@/data/toolTranslationMatrix";
import type { ToolMode } from "@/types/workshop";

const MODE_LABELS: Record<ToolMode, string> = {
  web: "Web-Chat",
  desktop: "Desktop & Projects",
  ide: "IDE & Editor",
  agent: "CLI Code-Agent",
};

const MODE_TIPS: Record<ToolMode, string> = {
  web: "Browser-Chats ohne Installation (ChatGPT, Claude.ai, M365 Copilot, Google Gemini).",
  desktop: "Lokale Ordner-Apps (Claude Cowork) & dauerhafte Cloud-Projects / Gems.",
  ide: "KI-Code-Editoren mit Workspace-Regeln & lokalem MCP (Antigravity, Cursor, Windsurf, VS Code).",
  agent: "Autonome Terminal-Agenten mit AGENTS.md, Skills & lokalem MCP (Claude Code, Codex, OpenCode, Gemini CLI).",
};

const COMPARE_PRESETS: { label: string; leftId: string; rightId: string }[] = [
  {
    label: "ChatGPT Web vs. Claude Projects",
    leftId: "chatgpt-web",
    rightId: "projects-chatgpt-claude",
  },
  {
    label: "M365 Copilot vs. Google Antigravity",
    leftId: "m365-copilot",
    rightId: "google-antigravity",
  },
  {
    label: "Claude.ai Web vs. Claude Code",
    leftId: "claude-web",
    rightId: "claude-code",
  },
];

const LAYER_ICONS: Record<LayerDefinition["iconName"], typeof UserCog> = {
  UserCog,
  ShieldCheck,
  BookOpen,
  Wrench,
  CheckCircle2,
};

const LAYER_COLOR_STYLES: Record<
  LayerColor,
  { border: string; bg: string; badge: string; arrow: string; dot: string }
> = {
  sky: {
    border: "border-sky-500/35",
    bg: "bg-sky-500/10",
    badge: "bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/30",
    arrow: "text-sky-600 dark:text-sky-400",
    dot: "bg-sky-500",
  },
  emerald: {
    border: "border-emerald-500/35",
    bg: "bg-emerald-500/10",
    badge: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30",
    arrow: "text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  violet: {
    border: "border-violet-500/35",
    bg: "bg-violet-500/10",
    badge: "bg-violet-500/15 text-violet-800 dark:text-violet-300 border-violet-500/30",
    arrow: "text-violet-600 dark:text-violet-400",
    dot: "bg-violet-500",
  },
  amber: {
    border: "border-amber-500/40",
    bg: "bg-amber-500/10",
    badge: "bg-amber-500/15 text-amber-900 dark:text-amber-200 border-amber-500/35",
    arrow: "text-amber-600 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  lime: {
    border: "border-brand-lime/55",
    bg: "bg-secondary/45",
    badge: "bg-brand-lime/25 text-brand-ink border-brand-lime/45",
    arrow: "text-brand-ink",
    dot: "bg-brand-lime",
  },
};

function SupportBadge({ support }: { support: LayerSupport }) {
  if (support === "native") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
        <CheckCircle2 className="h-3 w-3 shrink-0" />
        <span>Nativ</span>
      </span>
    );
  }
  if (support === "cloud-only") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/35 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-800 dark:text-sky-300">
        <Cloud className="h-3 w-3 shrink-0" />
        <span>Nicht lokal (Cloud)</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:text-amber-200">
      <SlidersHorizontal className="h-3 w-3 shrink-0" />
      <span>Manuell / Workaround</span>
    </span>
  );
}

function countNativeLayers(row: ToolTranslationRow): number {
  return LAYER_DEFINITIONS.filter((l) => row.layers[l.key].support === "native").length;
}

function supportDotClass(support: LayerSupport): string {
  if (support === "native") return "bg-emerald-500";
  if (support === "cloud-only") return "bg-sky-400";
  return "bg-amber-400";
}

export interface ToolTranslationMatrixProps {
  activeToolMode: ToolMode;
  defaultShowAll?: boolean;
  compactCardsOnly?: boolean;
  stageFolders?: { stufe1?: string; stufe2?: string; stufe3?: string };
}

type MatrixViewMode = "focus" | "compare" | "all";

export function ToolTranslationMatrix({
  activeToolMode,
  defaultShowAll = false,
  compactCardsOnly = false,
  stageFolders,
}: ToolTranslationMatrixProps) {
  const rows = useMemo(() => buildToolTranslationMatrix(stageFolders), [stageFolders]);
  const [viewMode, setViewMode] = useState<MatrixViewMode>(defaultShowAll ? "all" : "focus");
  const [focusCategory, setFocusCategory] = useState<ToolMode>(activeToolMode);
  const [selectedToolId, setSelectedToolId] = useState<string>(
    () => rows.find((r) => r.toolMode === activeToolMode)?.id || rows[0].id
  );
  const [compareLeftId, setCompareLeftId] = useState<string>("chatgpt-web");
  const [compareRightId, setCompareRightId] = useState<string>("projects-chatgpt-claude");
  const [showAllInTable, setShowAllInTable] = useState<boolean>(defaultShowAll);
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    setFocusCategory(activeToolMode);
    const firstInMode = rows.find((r) => r.toolMode === activeToolMode);
    if (firstInMode) {
      setSelectedToolId(firstInMode.id);
    }
  }, [activeToolMode, rows]);

  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);

  const categoryTools = useMemo(
    () => rows.filter((r) => r.toolMode === focusCategory),
    [rows, focusCategory]
  );

  const selectedTool = byId.get(selectedToolId) || categoryTools[0] || rows[0];
  const compareLeft = byId.get(compareLeftId) || rows[0];
  const compareRight = byId.get(compareRightId) || rows[4] || rows[1];

  const allModeRows = useMemo(() => {
    const base = showAllInTable ? rows : rows.filter((r) => r.toolMode === activeToolMode);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((r) => {
      if (
        r.toolName.toLowerCase().includes(q) ||
        r.groupLabel.toLowerCase().includes(q) ||
        r.tagline.toLowerCase().includes(q)
      ) {
        return true;
      }
      return LAYER_DEFINITIONS.some((l) => {
        const m = r.layers[l.key];
        return (
          m.text.toLowerCase().includes(q) ||
          m.actionHint.toLowerCase().includes(q) ||
          l.title.toLowerCase().includes(q)
        );
      });
    });
  }, [rows, showAllInTable, activeToolMode, searchQuery]);

  function openInFocus(row: ToolTranslationRow) {
    setFocusCategory(row.toolMode);
    setSelectedToolId(row.id);
    setViewMode("focus");
  }

  function startCompareWith(tool: ToolTranslationRow) {
    setCompareLeftId(tool.id);
    const defaultPartner =
      tool.toolMode === "web"
        ? "projects-chatgpt-claude"
        : tool.toolMode === "desktop"
          ? "google-antigravity"
          : tool.toolMode === "ide"
            ? "claude-code"
            : "chatgpt-web";
    setCompareRightId(defaultPartner === tool.id ? "chatgpt-web" : defaultPartner);
    setViewMode("compare");
  }

  const nativeCount = countNativeLayers(selectedTool);

  return (
    <div data-testid="tool-translation-matrix" className="space-y-4">
      {/* Top Header + 3-Mode Visual Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-xs font-semibold text-foreground">
            Interaktiver Tool-Übersetzer · 5 Ebenen → {rows.length} Ziel-Tools
          </div>
          <p className="text-[11px] text-muted-foreground">
            Wähle dein Werkzeug im Fokus, vergleiche 2 Tools direkt oder durchsuche alle{" "}
            {rows.length} Tools.
          </p>
        </div>

        <div
          role="group"
          aria-label="Ansichtsmodus der Tool-Übersetzung"
          className="inline-flex flex-wrap rounded-lg border bg-muted p-0.5 text-xs"
        >
          <HintTooltip content="Zeigt genau ein gewähltes Werkzeug mit allen 5 farbcodierten Ebenen, Status-Badges und Klickpfad.">
            <button
              type="button"
              data-testid="matrix-mode-focus"
              aria-pressed={viewMode === "focus"}
              onClick={() => setViewMode("focus")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                viewMode === "focus"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-brand-ink" />
              <span>Dein Tool im Fokus</span>
            </button>
          </HintTooltip>

          <HintTooltip content="Stellt 2 Werkzeuge entlang aller 5 Steuerungsebenen nebeneinander — inklusive Upgrade-Hinweisen.">
            <button
              type="button"
              data-testid="matrix-mode-compare"
              aria-pressed={viewMode === "compare"}
              onClick={() => setViewMode("compare")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                viewMode === "compare"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Columns2 className="h-3.5 w-3.5 text-brand-ink" />
              <span>2 Tools vergleichen</span>
            </button>
          </HintTooltip>

          <HintTooltip content={`Durchsuchbare Gesamtübersicht aller ${rows.length} Werkzeuge — Klick auf ein Tool öffnet es direkt im Fokus.`}>
            <button
              type="button"
              data-testid="matrix-mode-all"
              aria-pressed={viewMode === "all"}
              onClick={() => setViewMode("all")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                viewMode === "all"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutList className="h-3.5 w-3.5 text-brand-ink" />
              <span>Alle {rows.length} Tools</span>
            </button>
          </HintTooltip>
        </div>
      </div>

      {/* MODE 1: FOCUS */}
      {viewMode === "focus" && (
        <div className="space-y-4">
          {/* Category Pills */}
          <div
            role="group"
            aria-label="Werkzeug-Kategorie wählen"
            className="flex flex-wrap gap-1.5 rounded-xl border bg-muted/40 p-1.5"
          >
            {(["web", "desktop", "ide", "agent"] as ToolMode[]).map((cat) => {
              const isActive = focusCategory === cat;
              const catCount = rows.filter((r) => r.toolMode === cat).length;
              return (
                <HintTooltip key={cat} content={MODE_TIPS[cat]}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setFocusCategory(cat);
                      const first = rows.find((r) => r.toolMode === cat);
                      if (first) setSelectedToolId(first.id);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {MODE_LABELS[cat]}{" "}
                    <span className="font-mono text-[10px] opacity-70">({catCount})</span>
                  </button>
                </HintTooltip>
              );
            })}
          </div>

          {/* Clickable Tool Chips with 5 Mini Status Dots */}
          <div className="flex flex-wrap gap-2">
            {categoryTools.map((tool) => {
              const isSelected = tool.id === selectedTool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedToolId(tool.id)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    isSelected
                      ? "border-brand-lime bg-secondary/70 text-foreground ring-1 ring-brand-lime shadow-sm"
                      : "bg-card text-foreground hover:bg-muted/50"
                  }`}
                >
                  <span>{tool.toolName}</span>
                  <span
                    className="inline-flex items-center gap-0.5"
                    aria-label={`${countNativeLayers(tool)} von 5 Ebenen nativ`}
                  >
                    {LAYER_DEFINITIONS.map((l) => (
                      <span
                        key={l.key}
                        className={`h-1.5 w-1.5 rounded-full ${supportDotClass(
                          tool.layers[l.key].support
                        )}`}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Focus Tool Card */}
          <div className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-3.5">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-display text-base font-extrabold text-foreground">
                    {selectedTool.toolName}
                  </h4>
                  <Badge variant="outline" className="text-[10px]">
                    {selectedTool.groupLabel}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{selectedTool.tagline}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="space-y-1 rounded-xl border bg-muted/35 px-3 py-1.5 text-[11px]">
                  <div className="flex items-center justify-between gap-3 font-semibold text-foreground">
                    <span>{nativeCount}/5 Ebenen nativ</span>
                    <span className="font-mono text-[10px] text-brand-ink">
                      {Math.round((nativeCount / 5) * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-28 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${(nativeCount / 5) * 100}%` }}
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => startCompareWith(selectedTool)}
                >
                  <span>Mit anderem Tool vergleichen</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* 5 Visual Mapping Rows */}
            <div className="space-y-2.5">
              {LAYER_DEFINITIONS.map((layer) => {
                const style = LAYER_COLOR_STYLES[layer.color];
                const Icon = LAYER_ICONS[layer.iconName];
                const mapping = selectedTool.layers[layer.key];
                return (
                  <div
                    key={layer.key}
                    className={`grid gap-2.5 rounded-xl border p-3 transition-colors ${style.border} ${
                      compactCardsOnly
                        ? "grid-cols-1"
                        : "sm:grid-cols-[minmax(180px,220px)_24px_minmax(0,1fr)] sm:items-center"
                    }`}
                  >
                    {/* Left: Concept */}
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${style.badge}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-foreground">
                          {layer.number} · {layer.title}
                        </div>
                        <div className="text-[11px] leading-snug text-muted-foreground">
                          {layer.conceptSubtitle}
                        </div>
                      </div>
                    </div>

                    {/* Arrow */}
                    {!compactCardsOnly && (
                      <div className="hidden justify-center sm:flex" aria-hidden="true">
                        <ArrowRight className={`h-4 w-4 ${style.arrow}`} />
                      </div>
                    )}

                    {/* Right: Tool Implementation + Badge + Action Hint */}
                    <div className="min-w-0 space-y-1.5 rounded-lg bg-muted/25 p-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <span className="text-xs font-semibold leading-snug text-foreground">
                          {mapping.text}
                        </span>
                        <SupportBadge support={mapping.support} />
                      </div>
                      <div className="font-mono text-[11px] leading-snug text-muted-foreground">
                        Klickpfad: <span className="text-foreground/90">{mapping.actionHint}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: COMPARE 2 TOOLS */}
      {viewMode === "compare" && (
        <div className="space-y-4">
          {/* 3 One-Click Comparison Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-muted-foreground">
              Schnell-Vergleich:
            </span>
            {COMPARE_PRESETS.map((preset) => {
              const isPresetActive =
                compareLeft.id === preset.leftId && compareRight.id === preset.rightId;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setCompareLeftId(preset.leftId);
                    setCompareRightId(preset.rightId);
                  }}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    isPresetActive
                      ? "border-brand-lime bg-secondary/75 text-foreground"
                      : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Two Tool Selectors + Swap */}
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center">
            <select
              aria-label="Tool A wählen"
              value={compareLeft.id}
              onChange={(e) => setCompareLeftId(e.target.value)}
              className="h-9 w-full rounded-lg border bg-card px-2.5 text-xs font-semibold text-foreground"
            >
              {rows.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.toolName} ({MODE_LABELS[r.toolMode]})
                </option>
              ))}
            </select>

            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-label="Tools tauschen"
              onClick={() => {
                setCompareLeftId(compareRight.id);
                setCompareRightId(compareLeft.id);
              }}
              className="mx-auto"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </Button>

            <select
              aria-label="Tool B wählen"
              value={compareRight.id}
              onChange={(e) => setCompareRightId(e.target.value)}
              className="h-9 w-full rounded-lg border bg-card px-2.5 text-xs font-semibold text-foreground"
            >
              {rows.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.toolName} ({MODE_LABELS[r.toolMode]})
                </option>
              ))}
            </select>
          </div>

          {/* 5-Layer Side-by-Side Comparison Cards */}
          <div className="space-y-2.5">
            {LAYER_DEFINITIONS.map((layer) => {
              const style = LAYER_COLOR_STYLES[layer.color];
              const Icon = LAYER_ICONS[layer.iconName];
              const leftMap = compareLeft.layers[layer.key];
              const rightMap = compareRight.layers[layer.key];
              const rightUpgrades = rightMap.support === "native" && leftMap.support !== "native";
              const leftUpgrades = leftMap.support === "native" && rightMap.support !== "native";

              return (
                <div
                  key={layer.key}
                  className={`space-y-2 rounded-xl border bg-card p-3 ${style.border}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-md border ${style.badge}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span>
                        {layer.number} · {layer.title}
                      </span>
                    </div>
                    {rightUpgrades && (
                      <Badge variant="lime" className="text-[10px]">
                        Upgrade: Nativ in {compareRight.toolName}
                      </Badge>
                    )}
                    {leftUpgrades && (
                      <Badge variant="lime" className="text-[10px]">
                        Upgrade: Nativ in {compareLeft.toolName}
                      </Badge>
                    )}
                  </div>

                  <div className={compactCardsOnly ? "grid gap-2" : "grid gap-2 sm:grid-cols-2"}>
                    <div className="space-y-1 rounded-lg border bg-muted/20 p-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-semibold text-foreground">{compareLeft.toolName}</span>
                        <SupportBadge support={leftMap.support} />
                      </div>
                      <p className="text-[11px] leading-relaxed text-foreground/90">
                        {leftMap.text}
                      </p>
                      <p className="font-mono text-[10px] text-muted-foreground">
                        {leftMap.actionHint}
                      </p>
                    </div>

                    <div
                      className={`space-y-1 rounded-lg border p-2.5 text-xs ${
                        rightUpgrades
                          ? "border-emerald-500/40 bg-emerald-500/5"
                          : "bg-muted/20"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-semibold text-foreground">
                          {compareRight.toolName}
                        </span>
                        <SupportBadge support={rightMap.support} />
                      </div>
                      <p className="text-[11px] leading-relaxed text-foreground/90">
                        {rightMap.text}
                      </p>
                      <p className="font-mono text-[10px] text-muted-foreground">
                        {rightMap.actionHint}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 3: ALL 15 TOOLS (Searchable + Filterable + Click-to-Focus) */}
      {viewMode === "all" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tool, Funktion oder Klickpfad suchen…"
                className="h-8 pl-8 pr-7 text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Suche zurücksetzen"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-muted-foreground">
                {allModeRows.length} von {rows.length} Einträgen · {rows.length} Ziel-Tools
              </span>
              <div
                role="group"
                aria-label="Tool-Matrix Filter"
                className="inline-flex rounded-lg border bg-muted p-0.5 text-xs"
              >
                <HintTooltip
                  content={`Zeigt nur die Werkzeuge an, die zu deinem aktuell gewählten Modus (${MODE_LABELS[activeToolMode]}) passen.`}
                >
                  <button
                    type="button"
                    data-testid="matrix-filter-mode"
                    aria-pressed={!showAllInTable}
                    onClick={() => setShowAllInTable(false)}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      !showAllInTable
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Passend zu meinem Modus ({MODE_LABELS[activeToolMode]})
                  </button>
                </HintTooltip>
                <HintTooltip
                  content={`Blendet alle ${rows.length} unterstützten KI-Tools im direkten Vergleich über alle 5 Steuerungsebenen ein.`}
                >
                  <button
                    type="button"
                    data-testid="matrix-filter-all"
                    aria-pressed={showAllInTable}
                    onClick={() => setShowAllInTable(true)}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      showAllInTable
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Alle {rows.length} Tools
                  </button>
                </HintTooltip>
              </div>
            </div>
          </div>

          {allModeRows.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-muted/20 p-6 text-center text-xs text-muted-foreground">
              Kein Werkzeug für „{searchQuery}“ gefunden.
            </div>
          ) : (
            <>
              {/* Desktop / Tablet Semantic Table (md+ when not forced to cards) */}
              {!compactCardsOnly && (
                <div className="hidden overflow-x-auto rounded-xl border bg-card md:block">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b bg-muted/50 text-[11px] font-semibold uppercase tracking-wider text-foreground">
                        <th scope="col" className="px-3 py-2.5">
                          Tool &amp; Gruppe
                        </th>
                        {LAYER_DEFINITIONS.map((l) => (
                          <th key={l.key} scope="col" className="px-3 py-2.5">
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className={`h-2 w-2 rounded-full ${LAYER_COLOR_STYLES[l.color].dot}`}
                              />
                              <span>
                                {l.number} · {l.title}
                              </span>
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {allModeRows.map((row) => (
                        <tr
                          key={row.id}
                          onClick={() => openInFocus(row)}
                          className="cursor-pointer align-top transition-colors hover:bg-secondary/35"
                        >
                          <th scope="row" className="px-3 py-2.5 font-semibold text-foreground">
                            <div className="flex items-center gap-1.5">
                              <span>{row.toolName}</span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1">
                              <Badge variant="outline" className="text-[10px] font-normal">
                                {row.groupLabel}
                              </Badge>
                              <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                                {countNativeLayers(row)}/5 nativ
                              </span>
                            </div>
                          </th>
                          {LAYER_DEFINITIONS.map((l) => (
                            <td key={l.key} className="px-3 py-2.5 text-foreground/90">
                              <div className="mb-1">
                                <span
                                  className={`inline-block h-1.5 w-1.5 rounded-full ${supportDotClass(
                                    row.layers[l.key].support
                                  )}`}
                                  title={row.layers[l.key].support}
                                />
                              </div>
                              <span>{row.layers[l.key].text}</span>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Mobile / Narrow-Drawer Card View */}
              <div className={compactCardsOnly ? "space-y-3" : "space-y-3 md:hidden"}>
                {allModeRows.map((row) => (
                  <article
                    key={row.id}
                    onClick={() => openInFocus(row)}
                    className="cursor-pointer space-y-2 rounded-xl border bg-card p-3.5 text-xs transition-colors hover:border-brand-lime"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                      <div>
                        <h4 className="font-display text-sm font-bold text-foreground">
                          {row.toolName}
                        </h4>
                        <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                          {countNativeLayers(row)}/5 Ebenen nativ · Klick für Fokus
                        </span>
                      </div>
                      <Badge variant="outline" className="text-[10px]">
                        {row.groupLabel}
                      </Badge>
                    </div>
                    <dl className="space-y-1.5 text-[11px]">
                      {LAYER_DEFINITIONS.map((l) => (
                        <div key={l.key}>
                          <dt className="flex items-center gap-1.5 font-semibold text-foreground">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${supportDotClass(
                                row.layers[l.key].support
                              )}`}
                            />
                            <span>
                              {l.number} · {l.title}
                            </span>
                          </dt>
                          <dd className="text-foreground/85">{row.layers[l.key].text}</dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
