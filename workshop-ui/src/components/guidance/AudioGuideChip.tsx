import { useEffect, useRef, useState } from "react";
import { ChevronDown, FileText, Pause, Play, Volume2 } from "lucide-react";
import type { AudioGuideScriptSpec, ToolMode } from "@/types/workshop";

const AVAILABLE_AUDIO = new Set(
  typeof __AUDIO_GUIDE_FILES__ !== "undefined" ? __AUDIO_GUIDE_FILES__ : []
);

export type AudioGuideId = "step-01" | "step-02" | "step-03" | "step-04" | "what-is-markdown";

const AUDIO_SCRIPTS: Record<AudioGuideId, AudioGuideScriptSpec> = {
  "what-is-markdown": {
    title: "Was ist eigentlich eine .md-Datei?",
    durationLabel: "0:22",
    transcript:
      "„.md“ steht für Markdown — eine ganz normale, schlichte Textdatei (wie .txt) mit einfachen #-Überschriften. Du musst sie am PC gar nicht öffnen: Lade sie entweder über „+“ oder die Büroklammer (📎) direkt in Claude oder ChatGPT hoch — oder klicke auf unseren Button „Kompakt-Paket kopieren“, dann liegt schon alles fertig in deiner Zwischenablage.",
  },
  "step-01": {
    title: "Einstieg in 20 Sekunden erklärt",
    durationLabel: "0:20",
    transcript:
      "Wähle hier Ziel und Werkzeug: Web-Chat (ChatGPT, Claude, Langdock, Gemini, M365 Copilot — am besten im zweiten Browser-Tab), Desktop & Ordner (Claude Cowork, Projects, Gems, Langdock Assistants), IDE & Editor (Antigravity, Cursor, Windsurf, VS Code Copilot) oder CLI Code-Agent (Claude Code, Codex, Gemini CLI, OpenCode) — umschalten geht jederzeit ohne Verlust.",
  },
  "step-02": {
    title: "Prompt-Methoden in 20 Sekunden erklärt",
    durationLabel: "0:20",
    transcript:
      "Klicke zuerst auf „Kompakt-Paket kopieren“ — unsere App packt deine Frage automatisch ganz nach oben und die passenden Quelltexte direkt darunter. Vergleiche in deinem Chat, wie viel sauberer eine klare Struktur (CO-STAR) gegenüber einem einzelnen Satz antwortet.",
  },
  "step-03": {
    title: "Das 3-Stufen-Experiment in 25 Sekunden",
    durationLabel: "0:25",
    transcript:
      "Schalte nacheinander durch Stufe 1, 2 und 3 und starte pro Stufe immer einen frischen Chat. Stelle zuerst die Fangfrage: Ohne Regeln (Stufe 1) rät die KI oft Zahlen dazu. Ab Stufe 2 greifen feste Hausregeln — sie lehnt ehrlich ab.",
  },
  "step-04": {
    title: "Ziel-Labor, Output-Validator & Playbook in 25 Sekunden",
    durationLabel: "0:25",
    transcript:
      "Wähle dein Ziel im Ziel-Labor (Prompting, App bauen, Präsentation oder KI im Alltag). Prüfe deine KI-Antwort anschließend im Output-Validator (Tab 1), nutze bei Bedarf Faktenprüfer (Tab 2) und Security-Drills (Tab 3) und baue dir in Tab 4 deine eigene Hausregel samt Takeaway-Kit.",
  },
};

const MODE_TRANSCRIPT_HINTS: Partial<Record<AudioGuideId, Record<ToolMode, string>>> = {
  "step-01": {
    web: "Web-Chat-Modus: Lasse diese Seite in Tab 1 offen und starte Langdock, M365 Copilot, ChatGPT, Claude oder Gemini in Tab 2.",
    desktop:
      "Desktop & Ordner: Lade das reine Wissens-Paket oder öffne den entpackten Ordner lokal in Claude Cowork / Projects / Gems.",
    ide: "IDE & Editor: Öffne direkt den jeweiligen Stufen-Ordner als Workspace, damit AGENTS.md und @-Dateireferenzen sauber greifen.",
    agent:
      "CLI Code-Agent: Wechsle im Terminal direkt in den Stufen-Ordner — Stufe 3 bindet zusätzlich den lokalen MCP-Server ein.",
  },
  "step-02": {
    web: "Web-Chat-Tipp: Aktiviere bei M365 Copilot den Schalter „M365-Safe (≤ 3.800 Z.)“ direkt über den Methoden-Tabs.",
    desktop:
      "Desktop-Tipp: Füge die Hausregeln in die Project-/Assistant-Instructions ein und hänge die Fokus-Texte als .md an.",
    ide: "IDE-Tipp: Referenziere @AGENTS.md vor deinem Prompt, damit Stil und Quellenpflicht dauerhaft im Fokus bleiben.",
    agent:
      "CLI-Tipp: Starte mit „Nur Prompt“ in der CLI — Stufe-2-Regeln liegen bereits als AGENTS.md im Arbeitsordner.",
  },
  "step-03": {
    web: "Web-Chat-Tipp: Öffne für jede Stufe unbedingt „+ Neuer Chat“, damit keine alten Antworten aus Stufe 1 nachwirken.",
    desktop:
      "Desktop-Tipp: Stufe 1 ohne Regeln testen, danach in Stufe 2 Regeln/Skills aktivieren und in Stufe 3 _index.md ergänzen.",
    ide: "IDE-Tipp: Öffne Stufe 2 und Stufe 3 jeweils als eigenes Workspace-Fenster, um saubere Isolation zu erleben.",
    agent:
      "CLI-Tipp: Beende den Agenten zwischen den Stufen (/exit) und wechsle das Verzeichnis von Stufe 1 → 2 → 3.",
  },
  "step-04": {
    web: "Web-Chat-Tipp: In Schritt 1 & 3 (Präsentation) hängen die Kompakt-Pakete automatisch am Prompt — bei Schritt 2 (Prompting) fügst du deinen eigenen Entwurf ein.",
    desktop:
      "Desktop-Tipp: Nutze deine lokalen Skills (z. B. rfp-risiko-pruefer, runbook-check) oder Assistant Instructions und prüfe das Ergebnis hier im Output-Validator.",
    ide: "IDE-Tipp: Schreibe Specs, HTML-Apps oder Marp-Decks nach sandbox/ und validiere das finale Ergebnis im Output-Validator.",
    agent:
      "CLI-Tipp: Verifiziere Zahlen über verify_claim / lint_vault im MCP-Server und prüfe den finalen Export im Output-Validator.",
  },
};

export function AudioGuideChip({
  clipId,
  moduleId = "prompt-werkstatt-tierwelt",
  audioGuides,
  toolMode,
  className = "",
}: {
  clipId: AudioGuideId;
  moduleId?: string;
  audioGuides?: Record<string, AudioGuideScriptSpec>;
  toolMode?: ToolMode;
  className?: string;
}) {
  const namespacedFile = `${moduleId}/${clipId}.mp3`;
  const flatFile = `${clipId}.mp3`;
  const resolvedAudioPath = AVAILABLE_AUDIO.has(namespacedFile)
    ? namespacedFile
    : AVAILABLE_AUDIO.has(flatFile)
      ? flatFile
      : null;
  const hasAudioFile = resolvedAudioPath !== null;
  const spec = audioGuides?.[clipId] || AUDIO_SCRIPTS[clipId];
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState<1 | 1.25>(1);
  const [openTranscript, setOpenTranscript] = useState(false);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.playbackRate = rate;
  }, [rate]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  function toggleAudio() {
    if (!hasAudioFile || !resolvedAudioPath) {
      setOpenTranscript((v) => !v);
      return;
    }
    if (!audioRef.current) {
      const el = new Audio(`./audio/${resolvedAudioPath}`);
      el.playbackRate = rate;
      el.addEventListener("ended", () => setPlaying(false));
      el.addEventListener("pause", () => setPlaying(false));
      el.addEventListener("play", () => setPlaying(true));
      audioRef.current = el;
    }
    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {
        setPlaying(false);
        setOpenTranscript(true);
      });
    }
  }

  return (
    <div className={`rounded-xl border bg-muted/35 px-3 py-2 text-xs ${className}`}>
      {hasAudioFile ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            className="inline-flex items-center gap-2 font-semibold text-foreground hover:text-brand-ink"
          >
            {playing ? (
              <Pause className="h-3.5 w-3.5 text-brand-ink" />
            ) : (
              <Play className="h-3.5 w-3.5 text-brand-ink" />
            )}
            <span>{spec.title}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 font-mono text-[10px] text-brand-ink">
              <Volume2 className="h-3 w-3" />
              {spec.durationLabel}
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRate((r) => (r === 1 ? 1.25 : 1))}
              className="rounded border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground hover:text-foreground"
              title="Wiedergabegeschwindigkeit"
            >
              {rate}×
            </button>
            <button
              type="button"
              aria-expanded={openTranscript}
              onClick={() => setOpenTranscript((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-ink hover:underline"
            >
              <span>{openTranscript ? "Kurztext schließen" : "Kurztext-Hilfe"}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${openTranscript ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          aria-expanded={openTranscript}
          onClick={() => setOpenTranscript((v) => !v)}
          className="flex w-full flex-wrap items-center justify-between gap-2 text-left font-semibold text-foreground hover:text-brand-ink"
        >
          <span className="inline-flex items-center gap-2">
            <FileText className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
            <span>{spec.title}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-ink">
            <span>{openTranscript ? "Kurztext schließen" : "Kurztext-Hilfe"}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${openTranscript ? "rotate-180" : ""}`}
            />
          </span>
        </button>
      )}

      {openTranscript && (
        <div className="mt-2 space-y-1.5 border-t pt-2 leading-relaxed text-muted-foreground">
          <p>{spec.transcript}</p>
          {toolMode && MODE_TRANSCRIPT_HINTS[clipId]?.[toolMode] && (
            <p className="rounded-lg bg-card/80 px-2.5 py-1.5 text-[11px] text-foreground">
              {MODE_TRANSCRIPT_HINTS[clipId]![toolMode]}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
