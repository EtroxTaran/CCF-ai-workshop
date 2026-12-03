import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  ClipboardCheck,
  ClipboardPaste,
  Code2,
  FileSearch,
  FolderOpen,
  MessageSquarePlus,
  Network,
  Pause,
  Play,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ToolMode } from "@/types/workshop";

export interface WebChatWorkflowPlayerProps {
  toolMode?: ToolMode;
  sourceCount?: number;
  approxCharsLabel?: string;
  sampleSources?: string[];
  className?: string;
}

export function WebChatWorkflowPlayer({
  toolMode = "web",
  sourceCount = 6,
  approxCharsLabel = "~5.500 Zeichen",
  sampleSources = ["arktis.md", "korallenbleiche.md"],
  className,
}: WebChatWorkflowPlayerProps) {
  const sA = sampleSources[0] || "quelle-1.md";
  const sB = sampleSources[1] || sA;
  const steps =
    toolMode === "web"
      ? [
          {
            num: 1,
            title: "Wissensdatei (.md)",
            icon: ClipboardCheck,
            detail: `Weg A (Standard): Hänge die .md-Datei (${sourceCount} Texte) einmal über „+“ / 📎 im Chat an. Weg B (Fallback ohne Upload): Nutze „Ohne Upload: Kompakt-Paket (${approxCharsLabel})“.`,
          },
          {
            num: 2,
            title: "Neuer Chat",
            icon: MessageSquarePlus,
            detail:
              "Öffne in ChatGPT, Claude, Gemini oder Copilot einen frischen Chat (+ Neuer Chat), damit alte Nachrichten deine Methode nicht verwässern.",
          },
          {
            num: 3,
            title: "Prompt einfügen",
            icon: ClipboardPaste,
            detail:
              "Klicke auf „Prompt kopieren“ und füge den klaren, reinen Prompt mit Strg+V (Mac: ⌘+V) in deinen Chat ein.",
          },
          {
            num: 4,
            title: "Prüfen",
            icon: CheckCircle2,
            detail: `Kontrolliere, ob hinter jedem Fakt ein Dateiname wie (${sA}) oder (${sB}) oder ehrlich [Nicht in Quelle] steht.`,
          },
        ]
      : toolMode === "desktop"
        ? [
            {
              num: 1,
              title: "Ordner / Projekt",
              icon: FolderOpen,
              detail: `Öffne den entpackten Übungsordner in Claude Cowork oder lade die Fokus-Texte (${sourceCount} Texte als .md) in den Knowledge Folder.`,
            },
            {
              num: 2,
              title: "Neuer Thread",
              icon: MessageSquarePlus,
              detail:
                "Starte einen frischen Thread im Projekt, damit frühere Antworten deine gewählte Methode nicht beeinflussen.",
            },
            {
              num: 3,
              title: "Prompt einfügen",
              icon: ClipboardPaste,
              detail:
                "Klicke auf „Prompt kopieren“ und sende den Prompt ab — bei Bedarf kannst du die kompakte .md-Datei direkt mit anhängen.",
            },
            {
              num: 4,
              title: "Prüfen",
              icon: CheckCircle2,
              detail: `Prüfe, ob hinter jedem Fakt ein Dateiname wie (${sA}) oder (${sB}) oder ehrlich [Nicht in Quelle] steht.`,
            },
          ]
        : toolMode === "ide"
          ? [
              {
                num: 1,
                title: "Workspace öffnen",
                icon: Code2,
                detail:
                  "Öffne den passenden Stufen-Ordner in Antigravity, Cursor, Windsurf oder VS Code — so liest der Editor die lokalen Dateien direkt.",
              },
              {
                num: 2,
                title: "Dateien referenzieren",
                icon: FileSearch,
                detail:
                  "Starte einen neuen Editor-Chat und verweise bei Bedarf per @-Mention oder #file: gezielt auf die relevanten Markdown-Quellen.",
              },
              {
                num: 3,
                title: "Prompt einfügen",
                icon: ClipboardPaste,
                detail:
                  "Klicke auf „Prompt kopieren“ und füge den reinen Prompt mit Strg+V (Mac: ⌘+V) in deinen Editor-Chat ein.",
              },
              {
                num: 4,
                title: "Prüfen",
                icon: CheckCircle2,
                detail: `Prüfe, ob jede Aussage mit (${sA}) / (${sB}) belegt ist und fehlende Infos ehrlich als [Nicht in Quelle] markiert sind.`,
              },
            ]
          : [
              {
                num: 1,
                title: "Ordner im Terminal",
                icon: Terminal,
                detail:
                  "Wechsle per cd in den passenden Stufen-Ordner, damit dein Code-Agent nur die dort liegenden Dateien und Regeln sieht.",
              },
              {
                num: 2,
                title: "Frische Session",
                icon: MessageSquarePlus,
                detail:
                  "Starte eine frische Agent-Session (z. B. /clear oder neu starten), damit keine alten Kontext-Reste mitlaufen.",
              },
              {
                num: 3,
                title: "Prompt einfügen",
                icon: ClipboardPaste,
                detail:
                  "Klicke auf „Prompt kopieren“ und füge den reinen Prompt direkt in dein CLI-Terminal ein.",
              },
              {
                num: 4,
                title: "Prüfen",
                icon: CheckCircle2,
                detail: `Kontrolliere Dateibelege wie (${sA}) / (${sB}) und dass Lücken sauber als [Nicht in Quelle] ausgegeben werden.`,
              },
            ];

  return (
    <div className={cn("rounded-xl border bg-muted/30 p-3.5 space-y-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          {toolMode === "web" ? (
            <ClipboardCheck className="h-3.5 w-3.5 text-brand-ink" />
          ) : toolMode === "desktop" ? (
            <FolderOpen className="h-3.5 w-3.5 text-brand-ink" />
          ) : toolMode === "ide" ? (
            <Code2 className="h-3.5 w-3.5 text-brand-ink" />
          ) : (
            <Terminal className="h-3.5 w-3.5 text-brand-ink" />
          )}
          <span>
            {toolMode === "web"
              ? "Web-Chat Ablauf in 4 Klicks · 1 → 2 → 3 → 4"
              : toolMode === "desktop"
                ? "Alternativer Web-Chat-Test in 4 Klicks · 1 → 2 → 3 → 4"
                : toolMode === "ide"
                  ? "Prompt-Ablauf im Editor (Antigravity / Cursor / Windsurf / VS Code) · 1 → 2 → 3 → 4"
                  : "Prompt-Transfer in 4 Schritten · 1 → 2 → 3 → 4"}
          </span>
        </div>
      </div>

      {/* All 4 Steps Permanently OPEN and Readable */}
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <li
              key={s.num}
              className="flex flex-col gap-1.5 rounded-lg border bg-card p-3 text-xs"
            >
              <div className="flex items-center gap-1.5 font-semibold text-foreground">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-lime/25 font-mono text-[10px] font-bold text-brand-ink">
                  {s.num}
                </span>
                <Icon className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
                <span>{s.title}</span>
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">{s.detail}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export interface Stage3AgentWalkPlayerProps {
  onSelectSlug?: (slug: string) => void;
  steps?: { slug: string; note: string }[];
  walkLabel?: string;
  articleCount?: number;
  className?: string;
}

const DEFAULT_STAGE3_STEPS = [
  {
    num: 1,
    title: "Lies _index.md",
    detail:
      "Statt alle 80 Dateien (~475 KB) zu durchsuchen, öffnet die KI zuerst das kompakte Inhaltsverzeichnis _index.md (~17 KB).",
    chips: [] as string[],
  },
  {
    num: 2,
    title: "Folge [[anemonenfische]] → [[seeanemonen]]",
    detail:
      "Das Verzeichnis verweist direkt auf Anemonenfische & Seeanemonen: Schleimschicht mit wenig Sialinsäure schützt vor Nesselzellen.",
    chips: ["anemonenfische", "seeanemonen"],
  },
  {
    num: 3,
    title: "Folge [[symbiose]] → [[korallenbleiche]]",
    detail:
      "Über [[Wikilinks]] springt der Pfad weiter zu Symbiose, Steinkorallen und Korallenbleiche (ab ~29 °C, Tod nach ~8 Wochen).",
    chips: ["symbiose", "steinkorallen", "korallenbleiche"],
  },
  {
    num: 4,
    title: "Synthese mit Belegen",
    detail:
      "Die Antwort verknüpft den Schutz des Clownfisches mit der Temperatur-Empfindlichkeit des Riffs — mit exakter Quellenkette.",
    chips: ["korallenriff"],
  },
];

export function Stage3AgentWalkPlayer({
  onSelectSlug,
  steps,
  walkLabel,
  articleCount = 80,
  className,
}: Stage3AgentWalkPlayerProps) {
  const prefersReduced = useReducedMotion();
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);

  const stage3Steps =
    steps && steps.length > 0
      ? [
          {
            num: 1,
            title: "Lies _index.md",
            detail: `Statt alle ${articleCount} Dateien einzeln zu durchsuchen, öffnet die KI zuerst das kompakte Inhaltsverzeichnis _index.md.`,
            chips: [] as string[],
          },
          ...steps.map((st, i) => ({
            num: i + 2,
            title: `Folge [[${st.slug}]]`,
            detail: st.note.replace(/^(Start|Sprung\s+\d+\/\d+)\s*·\s*/i, "").trim(),
            chips: [st.slug],
          })),
        ]
      : DEFAULT_STAGE3_STEPS;

  useEffect(() => {
    if (!playing || prefersReduced) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % stage3Steps.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [playing, prefersReduced, stage3Steps.length]);

  const active = stage3Steps[stepIdx] || stage3Steps[0];

  return (
    <div className={cn("rounded-2xl border bg-card p-4 space-y-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Network className="h-4 w-4 text-brand-ink" />
          <span className="font-display text-sm font-bold text-foreground">
            Wie Stufe 3 gezielt navigiert ({walkLabel || "Frage 2 · Korallenriff-Kette"})
          </span>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1 rounded-lg border bg-muted/50 px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-muted"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{playing ? "Pause" : "Walk abspielen"}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {stage3Steps.map((s, idx) => (
          <button
            key={s.num}
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(idx);
              if (s.chips[0]) onSelectSlug?.(s.chips[0]);
            }}
            className={cn(
              "rounded-xl border px-3 py-2 text-left transition-colors",
              idx === stepIdx
                ? "border-brand-lime bg-secondary/70 text-foreground"
                : "bg-muted/25 text-muted-foreground hover:text-foreground"
            )}
          >
            <div className="font-mono text-[10px] font-bold text-brand-ink">
              Schritt {s.num}/{stage3Steps.length}
            </div>
            <div className="truncate text-xs font-semibold">{s.title}</div>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 rounded-xl border bg-muted/30 p-3 text-xs">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          <FileSearch className="h-4 w-4 shrink-0 text-brand-ink" />
          <span>{active.title}</span>
        </div>
        <p className="leading-relaxed text-muted-foreground">{active.detail}</p>
        {active.chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[11px] text-muted-foreground">Im Graph markieren:</span>
            {active.chips.map((slug) => (
              <button
                key={slug}
                type="button"
                onClick={() => onSelectSlug?.(slug)}
                className="rounded-md border border-brand-lime/50 bg-card px-2 py-0.5 font-mono text-[11px] font-semibold text-brand-ink hover:bg-secondary"
              >
                [[{slug}]]
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
