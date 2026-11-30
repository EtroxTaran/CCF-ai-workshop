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
      "„.md“ steht für Markdown — eine ganz normale, schlichte Textdatei (wie .txt) mit einfachen #-Überschriften. Du musst sie am PC gar nicht öffnen: Als Weg A (Standard im Web-Chat) lädst du sie einmal über „+“ oder die Büroklammer (📎) hoch und kopierst ab Schritt 02 nur noch den reinen Prompt. Falls dein Firmen-Chat keine Uploads erlaubt, gibt es als Weg B den Button „Ohne Upload: Kompakt-Paket“.",
  },
  "step-01": {
    title: "Einstieg in 20 Sekunden erklärt",
    durationLabel: "0:20",
    transcript:
      "Wähle hier Ziel und Werkzeug: Im Web-Chat (Weg A) lädst du einmal die .md-Wissensdatei herunter und hängst sie per „+“ / 📎 an — ab Schritt 02 kopierst du dann nur noch den reinen Prompt. Alternativ wählst du Desktop & Ordner, IDE & Editor oder CLI Code-Agent — umschalten geht jederzeit ohne Verlust.",
  },
  "step-02": {
    title: "Prompt-Methoden in 20 Sekunden erklärt",
    durationLabel: "0:20",
    transcript:
      "Klicke auf „Prompt kopieren“ und füge den reinen Prompt in deinen Chat mit hochgeladener .md-Datei ein (Weg A). Falls kein Datei-Upload möglich ist, nutze direkt daneben „Ohne Upload: Kompakt-Paket“ (Weg B). Vergleiche, wie viel sauberer eine klare Struktur (CO-STAR) gegenüber Zero-Shot antwortet.",
  },
  "step-03": {
    title: "Das 3-Stufen-Experiment in 25 Sekunden",
    durationLabel: "0:25",
    transcript:
      "Schalte nacheinander durch Stufe 1, 2 und 3 und starte pro Stufe immer einen frischen Chat. Stelle zuerst die Fangfrage: Ohne Regeln (Stufe 1) rät die KI oft Zahlen dazu. Ab Stufe 2 greifen feste Hausregeln — sie lehnt ehrlich ab.",
  },
  "step-04": {
    title: "Praxis-Übung, Qualitäts-Check & Spickzettel in 25 Sekunden",
    durationLabel: "0:25",
    transcript:
      "Wähle dein Ziel in Kapitel 4.1 (Prompting, App bauen, Präsentation oder KI im Alltag) und prüfe deine KI-Antwort direkt im 3-Schritt-Qualitäts-Check. Danach warten 4.2 Sicherheit & Anonymisierung, 4.3 Hausregel & Spickzettel sowie optional 4.4 Faktenprüfer-Labor.",
  },
};

const MODE_TRANSCRIPT_HINTS: Partial<Record<AudioGuideId, Record<ToolMode, string>>> = {
  "step-01": {
    web: "Web-Chat (Weg A): Lasse diese Seite in Tab 1 offen, starte deinen Chat in Tab 2 und hänge einmal die .md-Wissensdatei per + / 📎 an. Weg B (Fallback ohne Upload): Kompakt-Paket ab Schritt 02.",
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
      "CLI-Tipp: Starte mit „Prompt kopieren“ in der CLI — Stufe-2-Regeln liegen bereits als AGENTS.md im Arbeitsordner.",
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
