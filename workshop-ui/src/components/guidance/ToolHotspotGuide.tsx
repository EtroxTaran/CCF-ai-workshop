import { useEffect, useState } from "react";
import { Code2, FolderOpen, Globe, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AnimaticSpecs, ToolMode } from "@/types/workshop";

export interface ToolHotspotGuideProps {
  toolMode: ToolMode;
  spec?: AnimaticSpecs["toolHotspots"];
  articleCount?: number;
  stageFolders?: { stufe1: string; stufe2: string; stufe3: string };
  className?: string;
}

interface HotspotItem {
  id: number;
  label: string;
  detail: string;
  xPct: number;
  yPct: number;
}

interface ModeGuideSpec {
  webpFilename: string;
  title: string;
  subtitle: string;
  hotspots: HotspotItem[];
}

function buildModeGuides(
  folders: { stufe1: string; stufe2: string; stufe3: string },
  articleCount: number
): Record<ToolMode, ModeGuideSpec> {
  const isUnifiedFolder = folders.stufe2 === folders.stufe3;
  return {
    web: {
      webpFilename: "web-chat.webp",
      title: "Vorschau ab Schritt 02 · Web-Chat in 3 Schritten",
      subtitle:
        "So arbeitest du gleich ab Schritt 02 — jetzt in Schritt 01 brauchst du noch keinen Prompt, öffne nur deinen Web-Chat im 2. Tab.",
      hotspots: [
        {
          id: 1,
          label: "Neuen Chat öffnen (+ Neuer Chat)",
          detail:
            "Starte ab Schritt 02 für jede Übung einen frischen Chat („+ Neuer Chat“), damit vorherige Nachrichten deine Regeln nicht verwässern.",
          xPct: 16,
          yPct: 24,
        },
        {
          id: 2,
          label: "Weg A: .md-Datei per + / 📎 hochladen · dann reinen Prompt kopieren",
          detail:
            "Weg A (Standard): Lade die .md-Wissensdatei einmal über „+“ / 📎 hoch und füge ab Schritt 02 nur noch den reinen Prompt per Strg+V ein. Weg B (Fallback ohne Datei-Upload): Nutze den Zweit-Button „Ohne Upload: Kompakt-Paket“.",
          xPct: 54,
          yPct: 72,
        },
        {
          id: 3,
          label: "Quellen (datei.md) & Lücken prüfen",
          detail:
            "Prüfe in der KI-Antwort, ob jede Aussage einen Dateinamen in Klammern (datei.md) oder ehrlich den Hinweis [Nicht in Quelle] trägt.",
          xPct: 68,
          yPct: 40,
        },
      ],
    },
    desktop: {
      webpFilename: "desktop-folder.webp",
      title: "Vorschau ab Schritt 02 · Desktop & Projects in 3 Schritten",
      subtitle:
        "So arbeitest du gleich ab Schritt 02 — Weg A lokal im Ordner (Claude Cowork) oder Weg B in ChatGPT/Claude Projects & Gemini Gems.",
      hotspots: [
        {
          id: 1,
          label: "Weg A: Ordner wählen · Weg B: Knowledge Folder füllen",
          detail: `Weg A (Claude Cowork): Entpackten Ordner (${folders.stufe2}/) direkt öffnen. Weg B (Projects / Gems): Die .md-Dateien einmal in den Wissensbereich (Knowledge Folder) hochladen.`,
          xPct: 20,
          yPct: 30,
        },
        {
          id: 2,
          label: "Regeln aktivieren (AGENTS.md / Custom Instructions)",
          detail:
            "Weg A (Claude Cowork): AGENTS.md lädt automatisch aus dem Ordner. Weg B (Projects / Gems): Füge die Leitplanken aus Schritt 02/03 einmal in die Projekt-Anweisungen ein.",
          xPct: 55,
          yPct: 25,
        },
        {
          id: 3,
          label: "Testfragen im Projekt-Chat stellen",
          detail:
            "Stelle ab Schritt 02/03 die Aufgaben und prüfe, ob Fangfragen sauber mit [Nicht in Quelle] gestoppt werden.",
          xPct: 64,
          yPct: 72,
        },
      ],
    },
    ide: {
      webpFilename: "ide-editor.webp",
      title: "Vorschau ab Schritt 02 · IDE & Editor in 3 Schritten",
      subtitle:
        "So arbeitest du gleich ab Schritt 02 in Google Antigravity, Cursor, Windsurf oder VS Code Copilot.",
      hotspots: [
        {
          id: 1,
          label: isUnifiedFolder ? "Modul-Ordner als Workspace öffnen" : "Stufen-Ordner als Workspace öffnen",
          detail: isUnifiedFolder
            ? `Öffne ${folders.stufe3}/ direkt als Workspace, damit AGENTS.md, .agents/skills/ und MCP sauber greifen.`
            : `Öffne ${folders.stufe2}/ bzw. ${folders.stufe3}/ direkt als Workspace, damit AGENTS.md, .agents/skills/ und MCP sauber isoliert greifen.`,
          xPct: 22,
          yPct: 28,
        },
        {
          id: 2,
          label: "Dateien gezielt per @ (bzw. #file: in VS Code) anhängen",
          detail:
            "Referenziere zuerst AGENTS.md oder _index.md im Editor-Chat, damit Regeln und Quellen gezielt im Fokus bleiben.",
          xPct: 58,
          yPct: 30,
        },
        {
          id: 3,
          label: "Ergebnis direkt im Editor & Output-Validator prüfen",
          detail:
            "Prüfe Antworten, generierte Dateien oder Vorschauen direkt im Editor (z. B. Built-in Preview / Terminal) und kontrolliere dein finales Ergebnis in Schritt 04 im Output-Validator.",
          xPct: 60,
          yPct: 72,
        },
      ],
    },
    agent: {
      webpFilename: "code-agent.webp",
      title: "Vorschau ab Schritt 02 · CLI Code-Agent in 3 Schritten",
      subtitle:
        "So arbeitest du gleich ab Schritt 02 mit Claude Code, OpenCode, Codex oder Gemini CLI im Terminal.",
      hotspots: [
        {
          id: 1,
          label: isUnifiedFolder ? "In den Modul-Ordner wechseln" : "In den Stufen-Ordner wechseln",
          detail: isUnifiedFolder
            ? `Wechsle in den Modul-Ordner: cd ${folders.stufe3} (AGENTS.md, Skills & MCP aktiv).`
            : `Regeln & Skills ohne MCP: cd ${folders.stufe2}. Vernetzter Vault mit MCP: cd ${folders.stufe3}.`,
          xPct: 24,
          yPct: 28,
        },
        {
          id: 2,
          label: "CLI starten & geladene Regeln prüfen",
          detail: isUnifiedFolder
            ? "Starte deine CLI (z. B. claude, codex, gemini, opencode) und prüfe kurz, dass AGENTS.md sowie .mcp.json im Modul-Ordner aktiv sind."
            : "Starte deine CLI im Stufen-Ordner und prüfe, dass AGENTS.md (Stufe 2/3) bzw. zusätzlich .mcp.json (Stufe 3) aktiv geladen wurden.",
          xPct: 62,
          yPct: 32,
        },
        {
          id: 3,
          label: "Testfragen & MCP-Tool verify_claim prüfen",
          detail: `Teste direkte Tool-Aufrufe gegen alle ${articleCount} Dokumente (inkl. Zahlen- & Fangfragen-Check).`,
          xPct: 56,
          yPct: 70,
        },
      ],
    },
  };
}

function ModeSchematic({
  toolMode,
  activeId,
  onSelect,
  spec: hotspotSpec,
  articleCount = 80,
  folders,
}: {
  toolMode: ToolMode;
  activeId: number;
  onSelect: (id: number) => void;
  spec?: AnimaticSpecs["toolHotspots"];
  articleCount?: number;
  folders: { stufe1: string; stufe2: string; stufe3: string };
}) {
  const badgeCls = (id: number) =>
    cn(
      "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold",
      activeId === id ? "bg-[#A9C23F] text-[#0B0F0A]" : "bg-muted text-foreground"
    );

  if (toolMode === "web") {
    return (
      <div className="relative overflow-hidden rounded-xl border bg-[#FAFAF8] p-4 text-[#1C1F1A] dark:bg-[#0B0F0A] dark:text-[#F2F4EE]">
        <div className="grid gap-3 sm:grid-cols-12">
          <div className="space-y-2 rounded-lg border bg-card p-3 sm:col-span-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
              <Globe className="h-3.5 w-3.5 text-brand-ink" />
              <span>Browser-Chat</span>
            </div>
            <button
              type="button"
              onClick={() => onSelect(1)}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-colors",
                activeId === 1 ? "border-[#A9C23F] bg-[#EEF3D8] text-[#0B0F0A]" : "bg-muted/40"
              )}
            >
              <span className={badgeCls(1)}>1</span>
              <span>+ Neuer Chat</span>
            </button>
            <div className="space-y-1 pt-1 text-[10px] text-muted-foreground">
              <div className="h-2 w-4/5 rounded bg-muted" />
              <div className="h-2 w-3/5 rounded bg-muted" />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-2.5 rounded-lg border bg-card p-3 sm:col-span-8">
            <button
              type="button"
              onClick={() => onSelect(3)}
              className={cn(
                "rounded-lg border p-2.5 text-left text-xs transition-colors",
                activeId === 3 ? "border-[#A9C23F] bg-[#EEF3D8]/70 text-[#0B0F0A]" : "bg-muted/30"
              )}
            >
              <div className="flex items-center gap-2 font-semibold">
                <span className={badgeCls(3)}>3</span>
                <span>KI-Antwort mit Quellenprüfung</span>
              </div>
              <div className="mt-1 pl-7 font-mono text-[11px] text-brand-ink">
                {hotspotSpec?.webExampleAnswer ||
                  "• Eisbär: 42 Zähne (eisbaer.md) · Schneeleopard: [Nicht in Quelle]"}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelect(2)}
              className={cn(
                "flex items-center gap-2 rounded-lg border border-dashed p-2.5 text-left text-xs transition-colors",
                activeId === 2 ? "border-[#A9C23F] bg-[#EEF3D8] text-[#0B0F0A]" : "bg-muted/25"
              )}
            >
              <span className={badgeCls(2)}>2</span>
              <span className="font-mono text-[11px] font-semibold">
                Weg A: + / 📎 .md-Upload → reinen Prompt kopieren (Strg+V) · Weg B: Kompakt-Paket
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (toolMode === "desktop") {
    return (
      <div className="relative overflow-hidden rounded-xl border bg-[#FAFAF8] p-4 text-[#1C1F1A] dark:bg-[#0B0F0A] dark:text-[#F2F4EE]">
        <div className="grid gap-3 sm:grid-cols-12">
          <button
            type="button"
            onClick={() => onSelect(1)}
            className={cn(
              "space-y-1.5 rounded-lg border p-3 text-left text-xs sm:col-span-5",
              activeId === 1 ? "border-[#A9C23F] bg-[#EEF3D8] text-[#0B0F0A]" : "bg-card"
            )}
          >
            <div className="flex items-center gap-1.5 font-semibold">
              <span className={badgeCls(1)}>1</span>
              <FolderOpen className="h-3.5 w-3.5 text-brand-ink" />
              <span>Ordner / Knowledge Folder</span>
            </div>
            <div className="font-mono text-[11px]">
              {hotspotSpec?.desktopFolderExample || `📁 ${folders.stufe2}/`}
            </div>
            <div className="font-mono text-[10px] opacity-75">
              ├── ({articleCount} Dateien)
            </div>
          </button>

          <div className="space-y-2 sm:col-span-7">
            <button
              type="button"
              onClick={() => onSelect(2)}
              className={cn(
                "w-full rounded-lg border p-2.5 text-left text-xs",
                activeId === 2 ? "border-[#A9C23F] bg-[#EEF3D8] text-[#0B0F0A]" : "bg-card"
              )}
            >
              <div className="flex items-center gap-2 font-semibold">
                <span className={badgeCls(2)}>2</span>
                <span>Assistant Instructions / AGENTS.md aktivieren</span>
              </div>
              <div className="pl-7 font-mono text-[10px] opacity-80">
                {hotspotSpec?.desktopSkillsLabel || "Skills: quellen-recherche · fakten-pruefer"}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onSelect(3)}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg border p-2.5 text-left text-xs",
                activeId === 3 ? "border-[#A9C23F] bg-[#EEF3D8] text-[#0B0F0A]" : "bg-card"
              )}
            >
              <span className={badgeCls(3)}>3</span>
              <span className="font-semibold">Testfrage direkt im Projekt-Chat stellen</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (toolMode === "ide") {
    return (
      <div className="relative overflow-hidden rounded-xl border border-[#232B20] bg-[#0B0F0A] p-4 font-mono text-xs text-[#F2F4EE]">
        <div className="mb-2 flex items-center gap-2 text-[11px] text-[#9FA998]">
          <Code2 className="h-3.5 w-3.5 text-[#A9C23F]" />
          <span>IDE &amp; Editor (Google Antigravity / Cursor / Windsurf / VS Code)</span>
        </div>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onSelect(1)}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors",
              activeId === 1
                ? "border-[#A9C23F] bg-[#1B2419] text-[#A9C23F]"
                : "border-[#232B20] bg-[#111610] text-[#D3DACD]"
            )}
          >
            <span className={badgeCls(1)}>1</span>
            <span>Workspace: {folders.stufe3}/ (AGENTS.md, .agents/skills/ &amp; MCP aktiv)</span>
          </button>
          <button
            type="button"
            onClick={() => onSelect(2)}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors",
              activeId === 2
                ? "border-[#A9C23F] bg-[#1B2419] text-[#A9C23F]"
                : "border-[#232B20] bg-[#111610] text-[#D3DACD]"
            )}
          >
            <span className={badgeCls(2)}>2</span>
            <span>Chat-Kontext: @AGENTS.md @_index.md (Dateireferenz im Editor)</span>
          </button>
          <button
            type="button"
            onClick={() => onSelect(3)}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors",
              activeId === 3
                ? "border-[#A9C23F] bg-[#1B2419] text-[#A9C23F]"
                : "border-[#232B20] bg-[#111610] text-[#D3DACD]"
            )}
          >
            <span className={badgeCls(3)}>3</span>
            <span>Ergebnis im Editor prüfen &amp; in Schritt 04 im Output-Validator abnehmen</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#232B20] bg-[#0B0F0A] p-4 font-mono text-xs text-[#F2F4EE]">
      <div className="mb-2 flex items-center gap-2 text-[11px] text-[#9FA998]">
        <Terminal className="h-3.5 w-3.5 text-[#A9C23F]" />
        <span>Terminal (CLI Code-Agent)</span>
      </div>
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => onSelect(1)}
          className={cn(
            "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors",
            activeId === 1
              ? "border-[#A9C23F] bg-[#1B2419] text-[#A9C23F]"
              : "border-[#232B20] bg-[#111610] text-[#D3DACD]"
          )}
        >
          <span className={badgeCls(1)}>1</span>
          <span>$ cd {folders.stufe3}</span>
        </button>
        <button
          type="button"
          onClick={() => onSelect(2)}
          className={cn(
            "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors",
            activeId === 2
              ? "border-[#A9C23F] bg-[#1B2419] text-[#A9C23F]"
              : "border-[#232B20] bg-[#111610] text-[#D3DACD]"
          )}
        >
          <span className={badgeCls(2)}>2</span>
          <span>CLI starten &amp; prüfen: AGENTS.md + .mcp.json aktiv</span>
        </button>
        <button
          type="button"
          onClick={() => onSelect(3)}
          className={cn(
            "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors",
            activeId === 3
              ? "border-[#A9C23F] bg-[#1B2419] text-[#A9C23F]"
              : "border-[#232B20] bg-[#111610] text-[#D3DACD]"
          )}
        >
          <span className={badgeCls(3)}>3</span>
          <span>
            {hotspotSpec?.agentTrapSample ||
              '→ MCP Tool: verify_claim("Schneeleopard...") → nicht_belegt'}
          </span>
        </button>
      </div>
    </div>
  );
}

export function ToolHotspotGuide({
  toolMode,
  spec: hotspotSpec,
  articleCount = 80,
  stageFolders = {
    stufe1: "stufe-1-chaos",
    stufe2: "stufe-2-skills-guardrails",
    stufe3: "stufe-3-obsidian-vault",
  },
  className,
}: ToolHotspotGuideProps) {
  const modeGuides = buildModeGuides(stageFolders, articleCount);
  const spec = modeGuides[toolMode] || modeGuides.web;
  const [activeId, setActiveId] = useState<number>(1);

  useEffect(() => {
    setActiveId(1);
  }, [toolMode]);

  const availableWebps = typeof __GUIDE_WEBP_FILES__ !== "undefined" ? __GUIDE_WEBP_FILES__ : [];
  const hasWebp = availableWebps.includes(spec.webpFilename);

  return (
    <div className={cn("rounded-2xl border bg-card p-5 space-y-4", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <div className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            {spec.title}
          </div>
          <p className="text-xs text-muted-foreground">{spec.subtitle}</p>
        </div>
        <span className="rounded-full border bg-muted/50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-foreground">
          1 → 2 → 3
        </span>
      </div>

      {/* All 3 Steps Permanently OPEN (clicking highlights the schematic region without hiding other steps) */}
      <ol className="grid gap-2.5 sm:grid-cols-3">
        {spec.hotspots.map((h) => {
          const isCurrent = h.id === activeId;
          return (
            <li key={h.id}>
              <button
                type="button"
                aria-pressed={isCurrent}
                onClick={() => setActiveId(h.id)}
                className={cn(
                  "flex h-full w-full flex-col gap-1.5 rounded-xl border p-3 text-left text-xs transition-colors",
                  isCurrent
                    ? "border-brand-lime bg-secondary/70 text-foreground shadow-sm"
                    : "bg-muted/25 text-foreground hover:bg-muted/45"
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold",
                      isCurrent ? "bg-[#A9C23F] text-[#0B0F0A]" : "bg-muted text-foreground"
                    )}
                  >
                    {h.id}
                  </span>
                  <span className="font-semibold leading-snug">{h.label}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-muted-foreground">{h.detail}</p>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Visual Frame: Drop-in .webp (ONLY if present on disk) OR zero-404 SVG/HTML schematic */}
      {hasWebp ? (
        <div className="relative overflow-hidden rounded-xl border bg-muted/20">
          <img
            src={`./guides/${spec.webpFilename}`}
            alt={spec.title}
            className="w-full object-cover"
          />
          {spec.hotspots.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setActiveId(h.id)}
              style={{ left: `${h.xPct}%`, top: `${h.yPct}%` }}
              aria-label={`Schritt ${h.id}: ${h.label}`}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0B0F0A] font-mono text-xs font-extrabold shadow-lg transition-transform",
                h.id === activeId
                  ? "scale-110 bg-[#A9C23F] text-[#0B0F0A]"
                  : "bg-white text-[#0B0F0A] hover:scale-105"
              )}
            >
              {h.id}
            </button>
          ))}
        </div>
      ) : (
        <ModeSchematic
          toolMode={toolMode}
          activeId={activeId}
          onSelect={setActiveId}
          spec={hotspotSpec}
          articleCount={articleCount}
          folders={stageFolders}
        />
      )}
    </div>
  );
}
