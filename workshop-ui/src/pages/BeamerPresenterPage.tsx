import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  LayoutGrid,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  QrCode,
  Radio,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Sun,
  Swords,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Virtual7Logo } from "@/components/Virtual7Logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Input } from "@/components/ui/input";
import {
  STORY_STEP_ORDER,
  clearPersistedBeamerState,
  createBeamerChannel,
  readPersistedBeamerState,
  writePersistedBeamerState,
  type BeamerChannelHandle,
  type BeamerSyncAction,
  type BeamerSyncCommand,
  type BeamerSyncState,
  type DemoSyncAction,
  type WarmupSyncAction,
} from "@/lib/beamerSync";
import { DEFAULT_MODULE_ID, fetchCatalog, fetchModuleData } from "@/lib/moduleLoader";
import { normalizeLiveFacilitatorConfig } from "@/lib/normalizeFacilitator";
import { computePhaseGroupMinutes, scalePhasesExact } from "@/lib/scalePhases";
import type {
  BeamerStageMode,
  ModuleCatalogEntry,
  PhaseItem,
  TestQuestion,
  WorkshopDataset,
} from "@/types/workshop";

const DEFAULT_NEUTRAL_OUTRO_BANNER = "72h-Anker & eigene Team-Regel für den nächsten Werktag";
const DEFAULT_RAG_COUNT = 6;
const INTRO_CHECKS_STORAGE_KEY = "v7-ccf-presenter-intro-checks-v1";

type PresenterTab = "live" | "compass" | "playbook";

interface LanInterfaceEntry {
  address: string;
  name: string;
  kind: "lan" | "vpn" | "virtual" | "other";
}

interface LanInfoResponse {
  host?: string;
  port?: number;
  isLanBound?: boolean;
  lanUrls?: string[];
  interfaces?: LanInterfaceEntry[];
}

interface StoryStepMeta {
  id: BeamerStageMode;
  stepNum: number;
  label: string;
  shortLabel: string;
  hotkey: string;
  hint: string;
}

const STORY_STEP_META: Record<BeamerStageMode, StoryStepMeta> = {
  qr: {
    id: "qr",
    stepNum: 1,
    label: "1 · Ankommen & QR",
    shortLabel: "Ankommen & QR",
    hotkey: "1",
    hint: "Beitritts-QR & Kurz-Überblick zeigen (Taste 1).",
  },
  warmup: {
    id: "warmup",
    stepNum: 2,
    label: "2 · Warm-Up",
    shortLabel: "Warm-Up",
    hotkey: "2 / 0",
    hint: "Two-Truths-Ratespiel zum Einstieg (Taste 2 oder 0).",
  },
  demo: {
    id: "demo",
    stepNum: 3,
    label: "3 · Kurz-Demo",
    shortLabel: "Kurz-Demo",
    hotkey: "3",
    hint: "Kompakte Live-Demo Q3 Fangfrage & Q4 Kontext-Test (Taste 3).",
  },
  stage: {
    id: "stage",
    stepNum: 4,
    label: "4 · Hands-On Sprint",
    shortLabel: "Hands-On Sprint",
    hotkey: "4",
    hint: "Großer Sprint-Timer & Teilnehmer-Auftrag (Taste 4).",
  },
  outro: {
    id: "outro",
    stepNum: 5,
    label: "5 · Abschluss",
    shortLabel: "Abschluss",
    hotkey: "5",
    hint: "Debrief, Spickzettel 4.3 & 72h-Anker (Taste 5).",
  },
};

const EXTRA_DEMO_TABS: { id: BeamerSyncState["demoTab"]; label: string; hotkey: string }[] = [
  { id: "methods", label: "4 Methoden", hotkey: "Shift+2" },
  { id: "layers", label: "5 Ebenen", hotkey: "Shift+3" },
  { id: "graph", label: "Wissens-Graph", hotkey: "Shift+4" },
  { id: "mcp", label: "MCP-Fluss", hotkey: "Shift+5" },
  { id: "live", label: "Live-Check", hotkey: "Shift+6" },
];

const ALL_DEMO_TABS: { id: BeamerSyncState["demoTab"]; label: string; hotkey: string }[] = [
  { id: "stages", label: "Stufe 1→2→3", hotkey: "Shift+1" },
  ...EXTRA_DEMO_TABS,
];

const DEMO_QUESTIONS: { id: BeamerSyncState["demoQuestionKey"]; label: string; primary?: boolean }[] = [
  { id: "q3", label: "Q3 · Fangfrage", primary: true },
  { id: "q4", label: "Q4 · Kontext-Test", primary: true },
  { id: "q1", label: "Q1 · Detail" },
  { id: "q2", label: "Q2 · Vernetzt" },
];

const INTRO_CHECKLIST_ITEMS = [
  { id: "split", label: "Split-Screen erklären: Links App, rechts KI-Chat (oder ohne Login in 4.4)" },
  { id: "goals", label: "5 Ziele + L1 (80) ↔ L2 (72) Übungswelt oben im Header zeigen" },
  { id: "wega", label: "Weg A betonen: .md einmal anhängen + vor jeder neuen Übung „+ Neuer Chat“" },
  { id: "obsidian", label: "30-Sek.-Obsidian-Tour: Taste /, Seitenleisten einklappen, Tabs Graph / Links / Inhalt" },
  { id: "rag3", label: "3-Wege-RAG kurz zeigen: Stichwort vs. Vektor (%) vs. Graph-Sprünge" },
];

interface TriageCard {
  id: string;
  title: string;
  action: string;
  quickAction?: "switch-lan" | "toggle-help" | "close-solution" | "reset-session";
}

const TROUBLESHOOTING_ITEMS: TriageCard[] = [
  {
    id: "wlan-pages",
    title: "Raum-WLAN blockiert GitHub Pages",
    action:
      "Lokal mit start-beamer.bat --lan (bzw. ./start-beamer.sh --lan) starten und direkt auf „Lokal / Offline-LAN“ umschalten.",
    quickAction: "switch-lan",
  },
  {
    id: "need-help",
    title: "Mehrere Teilnehmende hängen beim Einstieg",
    action:
      "Kurz das Hilfe-Banner auf dem Beamer einblenden, damit alle den Split-Screen- und Weg-A-Hinweis sofort sehen.",
    quickAction: "toggle-help",
  },
  {
    id: "solution-open",
    title: "Trainer-Lösung ist versehentlich noch eingeblendet",
    action:
      "Lösungs-Modal auf dem Beamer mit einem Klick schließen (oder Taste S drücken), bevor du weitergehst.",
    quickAction: "close-solution",
  },
  {
    id: "vpn-block",
    title: "VPN / Firewall blockiert ChatGPT oder Claude.ai",
    action:
      "Auf M365 Copilot oder Google Gemini ausweichen — ODER 100 % lokal im In-Browser-Faktenprüfer & Output-Validator in Kapitel 4.4 arbeiten (kein Login nötig).",
  },
  {
    id: "no-account",
    title: "Teilnehmer:in hat keinen eigenen KI-Account",
    action:
      "Einfach zu zweit auf einen Bildschirm schauen oder direkt mit dem eingebauten Browser-Faktenprüfer in Kapitel 4.4 arbeiten.",
  },
  {
    id: "hallucination-s2",
    title: "KI halluziniert trotzdem auf Stufe 2",
    action:
      "Perfekter Lernmoment! Prüfen: (1) „+ Neuer Chat“ gestartet? (2) Steht „Kein Vorwissen ergänzen“ oben? (3) Regel kurz nachschärfen.",
  },
  {
    id: "obsidian-tables",
    title: "Breite Tabellen oder Orientierung im Obsidian-Reader (#/vault)",
    action:
      "Oben links & rechts im Obsidian-Reader beide Seitenleisten einklappen — mit Taste / (oder Alt+K) springt man sofort in jedes Dokument, rechts unter „Inhalt“ in jede Überschrift.",
  },
  {
    id: "rag-explain",
    title: "Suche vs. Vektor vs. Graph im Raum erklären",
    action:
      "In Schritt 02 (Ziel „RAG & Wissensbasis“) oder Kapitel 4.4 auf „3-Wege-RAG“ klicken: Vektor zeigt Bedeutungsbrücken, Graph zeigt Sprungketten, Fangfrage liefert [Nicht in Quelle].",
  },
  {
    id: "reset-clean",
    title: "Nächste Gruppe startet / sauberer Neustart nötig",
    action:
      "Setzt Timer, aktiven Schritt (zurück auf 1 · Ankommen & QR), Warm-Up und Demo-Stand komplett zurück.",
    quickAction: "reset-session",
  },
];

function formatMMSS(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function openBeamerStageWindow(hash: string) {
  if (typeof window === "undefined") return;
  const w = window.open(hash, "v7-beamer-stage");
  if (w) {
    w.opener = null;
    w.focus();
  }
}

function readPersistedIntroChecks(): Record<string, boolean> {
  try {
    if (typeof window === "undefined" || !window.localStorage) return {};
    const raw = window.localStorage.getItem(INTRO_CHECKS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function writePersistedIntroChecks(checks: Record<string, boolean>): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(INTRO_CHECKS_STORAGE_KEY, JSON.stringify(checks));
  } catch {
    // ignore storage errors
  }
}

function buildDefaultBeamerState(
  moduleId: string,
  data: WorkshopDataset | null,
  scaledPhases: PhaseItem[],
  persisted?: Partial<BeamerSyncState> | null
): BeamerSyncState {
  const p = persisted || {};
  const phaseIdx =
    typeof p.phaseIdx === "number" && p.phaseIdx >= 0 && p.phaseIdx < Math.max(1, scaledPhases.length)
      ? p.phaseIdx
      : 0;
  const fallbackSec = (scaledPhases[phaseIdx]?.durationMin || 10) * 60;
  return {
    moduleId,
    stageMode: p.stageMode || "qr",
    phaseIdx,
    secondsLeft: typeof p.secondsLeft === "number" ? p.secondsLeft : fallbackSec,
    overtimeSeconds: typeof p.overtimeSeconds === "number" ? p.overtimeSeconds : 0,
    running: Boolean(p.running),
    darkBeamer: Boolean(p.darkBeamer),
    blankScreen: Boolean(p.blankScreen),
    helpBannerVisible: Boolean(p.helpBannerVisible),
    audioMuted: typeof p.audioMuted === "boolean" ? p.audioMuted : true,
    solutionOpen: Boolean(p.solutionOpen),
    outroView: p.outroView === "battle" ? "battle" : "debrief",
    qrMode: p.qrMode === "local" ? "local" : "online",
    qrView: p.qrView === "overview" ? "overview" : "qr",
    qrModeExplicit: Boolean(p.qrModeExplicit),
    selectedLanUrl: p.selectedLanUrl || "",
    customLanUrl: p.customLanUrl || "",
    warmupRoundIdx: typeof p.warmupRoundIdx === "number" ? p.warmupRoundIdx : 0,
    warmupRevealed:
      p.warmupRevealed && typeof p.warmupRevealed === "object" ? p.warmupRevealed : {},
    demoTab: p.demoTab || "stages",
    demoQuestionKey: p.demoQuestionKey || "q3",
    demoRevealStep: typeof p.demoRevealStep === "number" ? p.demoRevealStep : 0,
    q4Mutated: p.q4Mutated ?? true,
    spotlightMethodIdx: typeof p.spotlightMethodIdx === "number" ? p.spotlightMethodIdx : 0,
    methodSpotlightRevealed: Boolean(p.methodSpotlightRevealed),
    layerRevealCount: typeof p.layerRevealCount === "number" ? p.layerRevealCount : 1,
    mcpMode: p.mcpMode === "verify" ? "verify" : "search",
    mcpTriggerPulse: typeof p.mcpTriggerPulse === "number" ? p.mcpTriggerPulse : 0,
    graphWalkIdx: p.graphWalkIdx !== undefined ? p.graphWalkIdx : null,
    overlay: {
      unitLabel: p.overlay?.unitLabel || data?.eventOverlay?.unitLabel || data?.meta.cluster || "",
      timeSlot: p.overlay?.timeSlot || data?.eventOverlay?.timeSlot || data?.meta.timeSlot || "",
      outroBanner:
        p.overlay?.outroBanner ||
        data?.eventOverlay?.outroBanner ||
        DEFAULT_NEUTRAL_OUTRO_BANNER,
      organizerNote: p.overlay?.organizerNote || data?.eventOverlay?.organizerNote || "",
      roomHint: p.overlay?.roomHint || data?.eventOverlay?.roomHint || "",
      durationPresetMin: p.overlay?.durationPresetMin ?? null,
    },
    updatedAt: p.updatedAt || Date.now(),
  };
}

interface TeleprompterCue {
  subContext: string;
  participantScreen: string;
  sentences: string[];
  nextTitle: string;
  nextSummary: string;
}

function buildTeleprompterCue(
  state: BeamerSyncState,
  activePhase: PhaseItem | undefined,
  totalPhases: number,
  activeQuestion: TestQuestion | undefined
): TeleprompterCue {
  const mode = state.stageMode;
  const curIdx = STORY_STEP_ORDER.indexOf(mode);
  const nextMode =
    curIdx >= 0 && curIdx < STORY_STEP_ORDER.length - 1 ? STORY_STEP_ORDER[curIdx + 1] : null;
  const nextMeta = nextMode ? STORY_STEP_META[nextMode] : null;

  if (mode === "qr") {
    if (state.qrView === "overview") {
      return {
        subContext: "Kurz-Überblick & Obsidian",
        participantScreen: "Schritt 01 · Eins der 5 Ziele & Werkzeug wählen",
        sentences: [
          "Oben im Header wechselt ihr bei Bedarf zwischen L1 (Tierwelt, 80 Artikel) und L2 (Kernbank, 72 Dokumente).",
          "Wählt in Schritt 01 eins der 5 Ziele, hängt über Weg A die .md-Gesamtdatei einmal an und nutzt vor jeder neuen Übung „+ Neuer Chat“.",
          "Mit Taste / springt ihr im Obsidian-Reader (#/vault) sofort in jedes Dokument und nutzt rechts Graph, Links und Inhalt.",
        ],
        nextTitle: nextMeta?.label || "2 · Warm-Up",
        nextSummary: "Kurzes Handzeichen-Ratespiel: Welche Aussage hat die KI frei erfunden?",
      };
    }
    return {
      subContext: state.qrMode === "local" ? "QR-Code · Lokal / Offline-LAN" : "QR-Code · GitHub Pages",
      participantScreen: "Startseite · QR scannen & Split-Screen öffnen",
      sentences: [
        "Scannt den QR-Code oder öffnet die Kurz-URL und legt die App links neben euer KI-Tool.",
        "Kein KI-Login oder VPN-Block? Arbeitet direkt zu zweit oder nutzt unseren lokalen Faktenprüfer in Kapitel 4.4.",
        "Sobald alle verbunden sind, zeige ich euch kurz den Aufbau und starte ins Warm-Up.",
      ],
      nextTitle: nextMeta?.label || "2 · Warm-Up",
      nextSummary: "Optional auf „Kurz-Überblick & Obsidian“ umschalten oder direkt ins Warm-Up gehen.",
    };
  }

  if (mode === "warmup") {
    const revealedCount = Object.values(state.warmupRevealed).filter(Boolean).length;
    return {
      subContext: revealedCount > 0 ? `${revealedCount}/3 aufgedeckt` : "Ratespiel offen",
      participantScreen: "Auf den Beamer schauen (Handzeichen im Raum)",
      sentences: [
        "Kurzes Bauchgefühl: Eine der drei Aussagen auf der Leinwand hat die KI erfunden.",
        "Handzeichen für 01, 02 oder 03 — gleich decken wir die Belege auf.",
        "Genau solche plausibel klingenden Fehler stoppen wir gleich mit klaren Regeln und Quellenpflicht.",
      ],
      nextTitle: nextMeta?.label || "3 · Kurz-Demo",
      nextSummary: "Q3 Fangfrage zeigt Stufe 1 (rät) vs. Stufe 2 ([Nicht in Quelle]) vs. Stufe 3 (_index.md).",
    };
  }

  if (mode === "demo") {
    const tabLabel = ALL_DEMO_TABS.find((t) => t.id === state.demoTab)?.label || "Stufe 1→2→3";
    if (state.demoTab === "stages") {
      if (state.demoQuestionKey === "q3") {
        return {
          subContext: `${tabLabel} · Q3 Fangfrage (${state.demoRevealStep}/3)`,
          participantScreen: "Kurz-Demo am Beamer verfolgen (noch nicht tippen)",
          sentences: [
            "Bei der Fangfrage Q3 rät Stufe 1 ohne Regeln einfach eine Antwort herbei.",
            "Auf Stufe 2 greifen unsere Leitplanken: Die KI stoppt und markiert ehrlich „[Nicht in Quelle]“.",
            "Auf Stufe 3 liest sie zuerst das Inhaltsverzeichnis (_index.md) und belegt sauber mit Quelle.",
          ],
          nextTitle: "Q4 · Kontext-Test (oder weiter zu 4 · Sprint)",
          nextSummary: "Zeigt mit 38 ↔ 42, dass angehängter Kontext Vorwissen schlägt.",
        };
      }
      if (state.demoQuestionKey === "q4") {
        return {
          subContext: `${tabLabel} · Q4 Kontext-Test (${state.q4Mutated ? "Test-Wert" : "Original"})`,
          participantScreen: "Kurz-Demo am Beamer verfolgen",
          sentences: [
            "Hier prüfen wir, ob die KI wirklich unsere Datei liest oder nur aus ihrem Trainingswissen antwortet.",
            "Schalten wir den Kontext-Wert (38 ↔ 42) um, muss die Antwort sofort exakt mitwandern.",
            "So erkennt ihr jederzeit, ob eure Quellenbindung im Chat wirklich greift.",
          ],
          nextTitle: nextMeta?.label || "4 · Hands-On Sprint",
          nextSummary: "Alle wählen in Schritt 01 eins der 5 Ziele und arbeiten im eigenen Tempo 01 → 04.",
        };
      }
      return {
        subContext: `${tabLabel} · ${activeQuestion?.number || "Frage"} (${state.demoRevealStep}/3)`,
        participantScreen: "Kurz-Demo am Beamer verfolgen",
        sentences: [
          "Vergleicht Stufe 1 (Roh-Prompt) mit Stufe 2 (klare Regeln) und Stufe 3 (Wissens-Index).",
          "Erst durch Quellenpflicht und klares Ausgabeformat wird das Ergebnis sofort prüfbar.",
          "Genau diesen Aufbau setzt ihr gleich im Hands-On Sprint für euer Ziel um.",
        ],
        nextTitle: nextMeta?.label || "4 · Hands-On Sprint",
        nextSummary: "Alle starten in Schritt 01 mit ihrem Ziel und arbeiten 01 → 04 durch.",
      };
    }

    const extraSentences: Record<Exclude<BeamerSyncState["demoTab"], "stages">, string[]> = {
      methods: [
        "Dasselbe Problem, vier Prompt-Rahmen (CO-STAR, RISEN, Few-Shot, Rückfragen) — wählt je nach Aufgabe die passende Struktur.",
        "Ein sauberer Rahmen spart mehrere Korrekturschleifen im Chat.",
      ],
      layers: [
        "Gute KI-Ergebnisse entstehen in 5 klaren Schichten — nicht durch geheime Zauberwörter.",
        "Im Sprint arbeitet ihr direkt mit Ebene 2 (Regeln) und Ebene 3 (Wissensbasis & _index.md).",
      ],
      graph: [
        "Stichwortsuche findet nur exakte Wörter, Vektor-Suche findet Bedeutung — und der Graph springt über [[Wikilinks]].",
        "Genau diesen 3-Wege-Vergleich testet ihr gleich selbst im RAG-Ziel oder in Kapitel 4.4.",
      ],
      mcp: [
        "Per MCP ruft ein Agent direkt search_vault und verify_claim auf eurem lokalen Ordner auf.",
        "So bleiben auch 72 bis 80 Dokumente prüfbar, ohne alles manuell in den Chat zu kopieren.",
      ],
      live: [
        "Im Faktenprüfer-Labor prüfen wir Aussagen live gegen alle Dokumente inklusive Lücken- und Widerspruchstest.",
        "Dieser Check läuft 100 % lokal im Browser — ideal auch ohne KI-Login.",
      ],
    };

    const tabKey = state.demoTab as Exclude<BeamerSyncState["demoTab"], "stages">;
    return {
      subContext: tabLabel,
      participantScreen:
        tabKey === "graph"
          ? "Obsidian-Workbench (#/vault) & 3-Wege-RAG"
          : tabKey === "mcp"
            ? "Kapitel 4.5 · MCP-Einrichtung"
            : tabKey === "live"
              ? "Kapitel 4.4 · Faktenprüfer-Labor"
              : "Schritt 02 · Methoden & Struktur",
      sentences: extraSentences[tabKey],
      nextTitle: nextMeta?.label || "4 · Hands-On Sprint",
      nextSummary: "Zurück auf Q3/Q4 oder direkt in den Hands-On Sprint wechseln.",
    };
  }

  if (mode === "stage") {
    const isPraxis = activePhase?.phaseGroup === "praxis-pfad" || state.phaseIdx >= 2;
    if (isPraxis) {
      return {
        subContext: `Phase ${state.phaseIdx + 1}/${Math.max(1, totalPhases)} · Ziel-Labor`,
        participantScreen: "Schritt 04 (Kapitel 4.1–4.5) · Eigenes Ziel & Qualitäts-Check",
        sentences: [
          "Ihr arbeitet jetzt in eurem gewählten Ziel-Track durch Kapitel 02 → 04 im eigenen Tempo.",
          "Prüft euer Ergebnis in Kapitel 4.1 mit dem 3-Schritt-Qualitäts-Check und dem Fake-Datei-Test.",
          "Sichert zum Schluss in Kapitel 4.3 euren Spickzettel & eure Regel-Vorlage per „Alles kopieren“ oder .md.",
        ],
        nextTitle: nextMeta?.label || "5 · Abschluss",
        nextSummary: "Ergebnisse teilen, Sicherheit (4.2) checken & 72h-Montagmorgen-Anker setzen.",
      };
    }
    return {
      subContext: `Phase ${state.phaseIdx + 1}/${Math.max(1, totalPhases)} · Gemeinsamer Aha-Kern`,
      participantScreen: "Schritt 01 → 03 · Eins der 5 Ziele wählen & testen",
      sentences: [
        "Wählt in Schritt 01 eins der 5 Ziele und euer Werkzeug, und hängt über Weg A die .md-Gesamtdatei einmal an.",
        "Testet in Schritt 02–03 erst den vagen Prompt und dann eure Regel-Vorlage jeweils in einem „+ Neuer Chat“.",
        "Ich komme jetzt durch den Raum — gebt kurz ein Zeichen, falls der Einstieg irgendwo hakt.",
      ],
      nextTitle: "Nächste Phase: Ziel-Labor (Schritt 04)",
      nextSummary: "Vertiefung im gewählten Ziel inkl. Qualitäts-Check (4.1) & Faktenprüfer (4.4).",
    };
  }

  // mode === "outro"
  if (state.outroView === "battle") {
    return {
      subContext: "Optional: Beispiel-Vergleich",
      participantScreen: "Kapitel 4.1 & 4.3 · Ergebnis-Check & Spickzettel",
      sentences: [
        "Seht noch einmal den direkten Vorher-/Nachher-Unterschied zwischen Roh-Prompt und klarer Regel.",
        "Genau diese Vorlage liegt jetzt als euer Spickzettel in Kapitel 4.3 bereit.",
      ],
      nextTitle: "Abschlussrunde & Transfer",
      nextSummary: "Zurück auf „Abschlussrunde“ wechseln für den 72h-Montagmorgen-Anker.",
    };
  }

  return {
    subContext: "Abschlussrunde & Spickzettel",
    participantScreen: "Kapitel 4.2 & 4.3 · Sicherheit & Spickzettel sichern",
    sentences: [
      "Wer mag kurz teilen: Was hat heute am besten funktioniert oder wo musste die Regel nachgeschärft werden?",
      "Denkt in Kapitel 4.2 an Anonymisierung vor jedem Upload und sichert jetzt in Kapitel 4.3 euren Spickzettel per Copy oder .md.",
      "Nehmt euch genau EINEN wiederkehrenden Task für die nächsten 72 Stunden ab Montagmorgen vor — heute war Stunde 1 von 10.",
    ],
    nextTitle: "Workshop-Ende",
    nextSummary: "Bei Bedarf „Blank (B)“ drücken oder im Playbook-Tab die Session für die nächste Gruppe zurücksetzen.",
  };
}

export function BeamerPresenterPage({ moduleId }: { moduleId: string }) {
  const safeModuleId = moduleId || DEFAULT_MODULE_ID;
  const [data, setData] = useState<WorkshopDataset | null>(null);
  const [catalog, setCatalog] = useState<ModuleCatalogEntry[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [liveState, setLiveState] = useState<BeamerSyncState | null>(() => {
    const p = readPersistedBeamerState(safeModuleId);
    if (!p) return null;
    return buildDefaultBeamerState(safeModuleId, null, [], p);
  });
  const [activeTab, setActiveTab] = useState<PresenterTab>("live");
  const [extraDemosOpen, setExtraDemosOpen] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);
  const [sessionResetArmed, setSessionResetArmed] = useState(false);
  const [introChecks, setIntroChecks] = useState<Record<string, boolean>>(() =>
    readPersistedIntroChecks()
  );
  const [channelConnected, setChannelConnected] = useState(false);
  const [lanInfo, setLanInfo] = useState<LanInfoResponse | null>(null);

  const channelRef = useRef<BeamerChannelHandle | null>(null);
  const safeModuleIdRef = useRef(safeModuleId);
  safeModuleIdRef.current = safeModuleId;

  // Fetch /api/lan-info whenever not on GitHub Pages so Offline-LAN NIC selector stays available
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hostname.endsWith("github.io")) return;
    let active = true;
    fetch("/api/lan-info")
      .then((r) => {
        const ct = (r.headers.get("content-type") || "").toLowerCase();
        if (!r.ok || !ct.includes("application/json")) return null;
        return r.json();
      })
      .then((info: LanInfoResponse | null) => {
        if (active && info && typeof info.isLanBound === "boolean") {
          setLanInfo(info);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  // StrictMode-safe channel lifecycle
  useEffect(() => {
    const ch = createBeamerChannel((msg: BeamerSyncCommand) => {
      if (msg.type !== "STATE_SNAPSHOT") return;
      setChannelConnected(true);
      const incomingMod = msg.state.moduleId;
      if (incomingMod && incomingMod !== safeModuleIdRef.current) {
        setLiveState(msg.state);
        window.location.hash =
          incomingMod === DEFAULT_MODULE_ID
            ? "#/beamer-presenter"
            : `#/m/${incomingMod}/beamer-presenter`;
        return;
      }
      setLiveState(msg.state);
    });
    channelRef.current = ch;
    ch.post({ type: "COMMAND", action: "REQUEST_SYNC" });
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, [safeModuleId]);

  useEffect(() => {
    let active = true;
    setLoadError(null);
    fetchModuleData(safeModuleId)
      .then((loaded) => {
        if (active) setData(loaded);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : "Modul nicht gefunden.");
      });
    fetchCatalog()
      .then((cat) => {
        if (active) setCatalog(cat.modules || []);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [safeModuleId]);

  useEffect(() => {
    if (!resetArmed) return;
    const t = window.setTimeout(() => setResetArmed(false), 3500);
    return () => window.clearTimeout(t);
  }, [resetArmed]);

  useEffect(() => {
    if (!sessionResetArmed) return;
    const t = window.setTimeout(() => setSessionResetArmed(false), 4000);
    return () => window.clearTimeout(t);
  }, [sessionResetArmed]);

  useEffect(() => {
    writePersistedIntroChecks(introChecks);
  }, [introChecks]);

  const baseTotalDuration = useMemo(
    () => (data ? data.phases.reduce((sum, p) => sum + p.durationMin, 0) || 60 : 60),
    [data]
  );

  const scaledPhases = useMemo(() => {
    if (!data) return [];
    const target = liveState?.overlay?.durationPresetMin || baseTotalDuration;
    return scalePhasesExact(data.phases, target);
  }, [baseTotalDuration, data, liveState?.overlay?.durationPresetMin]);

  const groupMins = useMemo(() => computePhaseGroupMinutes(scaledPhases), [scaledPhases]);

  const runbookBlocks = useMemo(() => {
    const pad = (n: number) => String(Math.max(0, Math.round(n))).padStart(2, "0");
    const total = Math.max(15, groupMins.total || 60);
    const qrMin = Math.max(1, Math.round(total * (5 / 60)));
    const warmupMin = Math.max(1, Math.round(total * (2 / 60)));
    const demoMin = Math.max(1, Math.round(total * (5 / 60)));
    const outroMin = Math.max(1, Math.round(total * (10 / 60)));
    const sprintMin = Math.max(1, total - qrMin - warmupMin - demoMin - outroMin);

    const t1 = qrMin;
    const t2 = t1 + warmupMin;
    const t3 = t2 + demoMin;
    const t4 = t3 + sprintMin;
    const t5 = t4 + outroMin;
    const checkCueAt = Math.max(t3 + 1, t4 - Math.max(2, Math.round(sprintMin * 0.18)));

    return [
      {
        id: "qr",
        badge: `Min. 00–${pad(t1)} (${qrMin} Min.) · 1 · Ankommen & QR`,
        title: "Beitritt, Split-Screen & Kurz-Überblick",
        script:
          "„Scannt den QR-Code und legt die App links neben euer KI-Tool. In Schritt 01 wählt ihr eins der 5 Ziele und euer Werkzeug — bei Weg A einmal die .md-Gesamtdatei anhängen. Ohne Account oder bei VPN-Block nutzt ihr direkt zu zweit einen Screen oder Kapitel 4.4.“",
      },
      {
        id: "warmup",
        badge: `Min. ${pad(t1)}–${pad(t2)} (${warmupMin} Min.) · 2 · Optional: Warm-Up`,
        title: "Two-Truths-Ratespiel zum Ankommen",
        script:
          "„Kurzes Handzeichen: Welche der 3 Aussagen auf dem Beamer hat die KI frei erfunden? Danach auflösen und direkt zeigen, warum genau solche Fehler durch Leitplanken gestoppt werden.“",
      },
      {
        id: "demo",
        badge: `Min. ${pad(t2)}–${pad(t3)} (${demoMin} Min.) · 3 · Kurz-Demo Q3+Q4`,
        title: "Fangfrage Q3 & Kontext-Test Q4",
        script:
          "„Start auf Q3 (Fangfrage): Stufe 1 rät frei → Stufe 2 antwortet [Nicht in Quelle] → Stufe 3 nutzt das Inhaltsverzeichnis (_index.md). Danach Q4 (38 ↔ 42): angehängter Kontext schlägt Trainingswissen.“",
      },
      {
        id: "stage",
        badge: `Min. ${pad(t3)}–${pad(t4)} (${sprintMin} Min.) · 4 · Hands-On Sprint (5 Ziele in 01→04)`,
        title: `Eigenes Ziel umsetzen (Qualitäts-Check-Hinweis bei Min. ${checkCueAt})`,
        script: `„Jeder wählt in Schritt 01 eins der 5 Ziele (Besser Prompten, App bauen, Präsentation bauen, KI im Alltag, RAG & Wissensbasis) und arbeitet im eigenen Tempo von 01 → 04 durch. Vor jeder neuen Übung „+ Neuer Chat“ öffnen. Ab Min. ${checkCueAt}: Ergebnis in 4.1 mit dem 3-Schritt-Qualitäts-Check & Fake-Datei-Test prüfen und Spickzettel in 4.3 vorbereiten.“`,
      },
      {
        id: "outro",
        badge: `Min. ${pad(t4)}–${pad(t5)} (${outroMin} Min.) · 5 · Abschluss & Spickzettel 4.3`,
        title: "Ergebnisse, Sicherheit (4.2) & 72h-Anker",
        script:
          "„Kurz in die Runde: Was hat den größten Qualitäts-Sprung gebracht? In Kapitel 4.2 kurz Sicherheit & Anonymisierung ansprechen, dann in Kapitel 4.3 ‚Mein Spickzettel & Regel-Vorlage‘ per ‚Alles kopieren‘ oder .md sichern und 1 Task für Montagmorgen (72h-Anker) festlegen.“",
      },
    ];
  }, [groupMins.total]);

  const sendCommand = useCallback(
    (
      action: Exclude<BeamerSyncAction, "REQUEST_SYNC">,
      options?: {
        payload?: Partial<BeamerSyncState>;
        warmupAction?: WarmupSyncAction;
        demoAction?: DemoSyncAction;
      }
    ) => {
      const payload = options?.payload;
      channelRef.current?.post({
        type: "COMMAND",
        action,
        ...(payload ? { payload } : {}),
        ...(options?.warmupAction ? { warmupAction: options.warmupAction } : {}),
        ...(options?.demoAction ? { demoAction: options.demoAction } : {}),
      });

      if (action === "TEST_GONG" || action === "SWITCH_MODULE") {
        return;
      }

      if (action === "RESET_SESSION") {
        clearPersistedBeamerState(safeModuleId, true);
        const freshBase = buildDefaultBeamerState(
          safeModuleId,
          data,
          scalePhasesExact(data?.phases || [], baseTotalDuration)
        );
        freshBase.qrMode = lanInfo?.isLanBound ? "local" : "online";
        freshBase.selectedLanUrl = lanInfo?.isLanBound ? lanInfo.lanUrls?.[0] || "" : "";
        setLiveState(freshBase);
        return;
      }

      // Optimistically mirror into local state & storage even on cold start
      setLiveState((prev) => {
        const base =
          prev ||
          buildDefaultBeamerState(
            safeModuleId,
            data,
            scaledPhases,
            readPersistedBeamerState(safeModuleId)
          );
        const next: BeamerSyncState = {
          ...base,
          ...(payload || {}),
          overlay: {
            ...base.overlay,
            ...(payload?.overlay || {}),
          },
          updatedAt: Date.now(),
        };
        if (action === "TOGGLE_THEME") next.darkBeamer = !base.darkBeamer;
        if (action === "TOGGLE_BLANK") next.blankScreen = !base.blankScreen;
        if (action === "TOGGLE_HELP_BANNER") next.helpBannerVisible = !base.helpBannerVisible;
        if (action === "TOGGLE_MUTE") next.audioMuted = !base.audioMuted;
        if (action === "TOGGLE_SOLUTION") next.solutionOpen = !base.solutionOpen;
        if (action === "TOGGLE_RUN") next.running = !base.running;
        if (action === "STEP_NEXT") {
          const idx = STORY_STEP_ORDER.indexOf(base.stageMode);
          const nextIdx = Math.min(STORY_STEP_ORDER.length - 1, (idx === -1 ? 0 : idx) + 1);
          next.stageMode = STORY_STEP_ORDER[nextIdx];
          next.solutionOpen = false;
        }
        if (action === "STEP_PREV") {
          const idx = STORY_STEP_ORDER.indexOf(base.stageMode);
          const prevIdx = Math.max(0, (idx === -1 ? 0 : idx) - 1);
          next.stageMode = STORY_STEP_ORDER[prevIdx];
          next.solutionOpen = false;
        }
        if (action === "ADD_MIN") {
          if (base.overtimeSeconds >= 60) {
            next.overtimeSeconds = base.overtimeSeconds - 60;
          } else {
            next.secondsLeft = base.secondsLeft + (60 - base.overtimeSeconds);
            next.overtimeSeconds = 0;
          }
        }
        if (action === "SUB_MIN") next.secondsLeft = Math.max(0, base.secondsLeft - 60);
        if (action === "PREV_PHASE") {
          const prevIdx = Math.max(0, base.phaseIdx - 1);
          next.phaseIdx = prevIdx;
          next.running = false;
          next.overtimeSeconds = 0;
          next.secondsLeft = (scaledPhases[prevIdx]?.durationMin || 10) * 60;
          next.solutionOpen = false;
        }
        if (action === "NEXT_PHASE") {
          const nextIdx = Math.min(Math.max(0, scaledPhases.length - 1), base.phaseIdx + 1);
          next.phaseIdx = nextIdx;
          next.running = false;
          next.overtimeSeconds = 0;
          next.secondsLeft = (scaledPhases[nextIdx]?.durationMin || 10) * 60;
          next.solutionOpen = false;
        }
        if (action === "RESET_TIMER") {
          next.running = false;
          next.overtimeSeconds = 0;
          next.secondsLeft = (scaledPhases[base.phaseIdx]?.durationMin || 10) * 60;
        }
        if (action === "SET_OUTRO_VIEW" && payload?.outroView) {
          next.outroView = payload.outroView;
        }
        if (action === "SET_QR_MODE" && payload?.qrMode) {
          next.qrMode = payload.qrMode;
          next.qrModeExplicit = true;
        }
        if (action === "SET_QR_VIEW" && payload?.qrView) {
          next.qrView = payload.qrView;
        }
        if (action === "SET_LAN_URL") {
          if (payload?.selectedLanUrl !== undefined) next.selectedLanUrl = payload.selectedLanUrl;
          if (payload?.customLanUrl !== undefined) next.customLanUrl = payload.customLanUrl;
        }
        if (action === "SET_DURATION_PRESET" && typeof payload?.overlay?.durationPresetMin === "number") {
          const presetMin = payload.overlay.durationPresetMin;
          next.overlay.durationPresetMin = presetMin;
          if (data) {
            const nextScaled = scalePhasesExact(data.phases, presetMin);
            next.secondsLeft = (nextScaled[base.phaseIdx]?.durationMin || 10) * 60;
          }
          next.running = false;
          next.overtimeSeconds = 0;
        }
        if (action === "WARMUP_ACTION" && options?.warmupAction) {
          const wa = options.warmupAction;
          if (wa.type === "SET_ROUND") {
            next.warmupRoundIdx = wa.roundIdx;
            next.warmupRevealed = {};
          } else if (wa.type === "TOGGLE_STATEMENT") {
            next.warmupRevealed = {
              ...base.warmupRevealed,
              [wa.idx]: !base.warmupRevealed[wa.idx],
            };
          } else if (wa.type === "REVEAL_ALL") {
            const all: Record<number, boolean> = {};
            for (let i = 0; i < wa.count; i++) all[i] = true;
            next.warmupRevealed = all;
          } else if (wa.type === "RESET") {
            next.warmupRevealed = {};
          }
        }
        if (action === "DEMO_ACTION" && options?.demoAction) {
          const da = options.demoAction;
          const ragLen = data?.taxonomy?.ragWalkSteps?.length || DEFAULT_RAG_COUNT;
          const methodsLen = Math.max(1, data?.promptMethods.length || 4);
          const layersLen = Math.max(1, data?.architectureLayers.length || 5);
          if (da.type === "SET_METHOD") {
            next.stageMode = "demo";
            next.demoTab = "methods";
            next.spotlightMethodIdx = da.idx;
            next.methodSpotlightRevealed = false;
          } else if (da.type === "TOGGLE_METHOD_REVEAL") {
            next.stageMode = "demo";
            next.demoTab = "methods";
            next.methodSpotlightRevealed = !base.methodSpotlightRevealed;
          } else if (da.type === "SET_LAYER_COUNT") {
            next.stageMode = "demo";
            next.demoTab = "layers";
            next.layerRevealCount = da.count;
          } else if (da.type === "MCP_TRIGGER") {
            next.stageMode = "demo";
            next.demoTab = "mcp";
            next.mcpTriggerPulse = base.mcpTriggerPulse + 1;
          } else if (da.type === "SET_MCP_MODE") {
            next.stageMode = "demo";
            next.demoTab = "mcp";
            next.mcpMode = da.mode;
          } else if (da.type === "GRAPH_STEP") {
            next.stageMode = "demo";
            next.demoTab = "graph";
            next.graphWalkIdx = da.idx;
          } else if (da.type === "ADVANCE") {
            if (base.demoTab === "stages") {
              if (base.demoRevealStep < 3) {
                next.demoRevealStep = base.demoRevealStep + 1;
              } else {
                const cycle: BeamerSyncState["demoQuestionKey"][] = ["q3", "q4", "q2", "q1"];
                next.demoQuestionKey = cycle[(cycle.indexOf(base.demoQuestionKey) + 1) % cycle.length];
                next.demoRevealStep = 0;
              }
            } else if (base.demoTab === "methods") {
              if (!base.methodSpotlightRevealed) next.methodSpotlightRevealed = true;
              else {
                next.spotlightMethodIdx = (base.spotlightMethodIdx + 1) % methodsLen;
                next.methodSpotlightRevealed = false;
              }
            } else if (base.demoTab === "layers") {
              next.layerRevealCount = base.layerRevealCount >= layersLen ? 1 : base.layerRevealCount + 1;
            } else if (base.demoTab === "graph") {
              next.graphWalkIdx = base.graphWalkIdx === null ? 0 : (base.graphWalkIdx + 1) % ragLen;
            } else if (base.demoTab === "mcp") {
              next.mcpTriggerPulse = base.mcpTriggerPulse + 1;
            }
          } else if (da.type === "RETREAT") {
            if (base.demoTab === "stages") {
              if (base.demoRevealStep > 0) {
                next.demoRevealStep = base.demoRevealStep - 1;
              } else {
                const cycle: BeamerSyncState["demoQuestionKey"][] = ["q3", "q4", "q2", "q1"];
                next.demoQuestionKey =
                  cycle[(cycle.indexOf(base.demoQuestionKey) - 1 + cycle.length) % cycle.length];
                next.demoRevealStep = 0;
              }
            } else if (base.demoTab === "methods") {
              next.spotlightMethodIdx = (base.spotlightMethodIdx - 1 + methodsLen) % methodsLen;
              next.methodSpotlightRevealed = false;
            } else if (base.demoTab === "layers") {
              next.layerRevealCount = Math.max(1, base.layerRevealCount - 1);
            } else if (base.demoTab === "graph") {
              next.graphWalkIdx =
                base.graphWalkIdx === null ? 0 : (base.graphWalkIdx - 1 + ragLen) % ragLen;
            }
          }
        }
        writePersistedBeamerState(safeModuleId, next);
        return next;
      });
    },
    [baseTotalDuration, data, lanInfo, safeModuleId, scaledPhases]
  );

  const effectiveState: BeamerSyncState = useMemo(
    () =>
      liveState ||
      buildDefaultBeamerState(safeModuleId, data, scaledPhases, readPersistedBeamerState(safeModuleId)),
    [data, liveState, safeModuleId, scaledPhases]
  );

  // Sync dark theme onto documentElement to match Beamer room lighting
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", effectiveState.darkBeamer);
    return () => {
      root.classList.remove("dark");
    };
  }, [effectiveState.darkBeamer]);

  const effectiveStateRef = useRef(effectiveState);
  effectiveStateRef.current = effectiveState;
  const sendCommandRef = useRef(sendCommand);
  sendCommandRef.current = sendCommand;

  // Chronological Keyboard & Clicker Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      const st = effectiveStateRef.current;
      const send = sendCommandRef.current;
      const methodsLen = Math.max(1, data?.promptMethods.length || 4);
      const layersLen = Math.max(1, data?.architectureLayers.length || 5);
      const ragLen = data?.taxonomy?.ragWalkSteps?.length || DEFAULT_RAG_COUNT;

      // Shift+1..6 -> Demo tabs
      if (e.shiftKey && e.code.startsWith("Digit")) {
        const idx = Number(e.code.replace("Digit", "")) - 1;
        if (idx >= 0 && idx < ALL_DEMO_TABS.length) {
          e.preventDefault();
          send("PATCH_STATE", {
            payload: { stageMode: "demo", demoTab: ALL_DEMO_TABS[idx].id },
          });
          return;
        }
      }

      // 1..5 -> chronological steps, 0 -> warmup alias
      if (e.key === "1") {
        send("PATCH_STATE", { payload: { stageMode: "qr" } });
      } else if (e.key === "2" || e.key === "0") {
        send("PATCH_STATE", { payload: { stageMode: "warmup" } });
      } else if (e.key === "3") {
        send("PATCH_STATE", { payload: { stageMode: "demo" } });
      } else if (e.key === "4") {
        send("PATCH_STATE", { payload: { stageMode: "stage" } });
      } else if (e.key === "5") {
        send("PATCH_STATE", { payload: { stageMode: "outro" } });
      } else if (e.key === "b" || e.key === "B" || e.key === ".") {
        e.preventDefault();
        send("TOGGLE_BLANK");
      } else if (e.key === "t" || e.key === "T") {
        send("TOGGLE_THEME");
      } else if (e.key === "m" || e.key === "M") {
        send("TOGGLE_MUTE");
      } else if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        send("TOGGLE_SOLUTION");
      } else if (e.key === "r" || e.key === "R") {
        if (st.running && !resetArmed) {
          setResetArmed(true);
        } else {
          setResetArmed(false);
          send("RESET_TIMER");
        }
      } else if (e.key === "+" || e.key === "=") {
        send("ADD_MIN");
      } else if (e.key === "-") {
        send("SUB_MIN");
      } else if (e.key === "n" || e.key === "N" || e.key === "PageDown") {
        e.preventDefault();
        if (st.stageMode === "demo") {
          if (
            (st.demoTab === "stages" && st.demoRevealStep < 3) ||
            (st.demoTab === "methods" && !st.methodSpotlightRevealed) ||
            (st.demoTab === "layers" && st.layerRevealCount < layersLen) ||
            (st.demoTab === "graph" && (st.graphWalkIdx === null || st.graphWalkIdx < ragLen - 1))
          ) {
            send("DEMO_ACTION", { demoAction: { type: "ADVANCE" } });
          } else {
            send("STEP_NEXT");
          }
        } else if (st.stageMode === "stage" && st.phaseIdx < scaledPhases.length - 1) {
          send("NEXT_PHASE");
        } else {
          send("STEP_NEXT");
        }
      } else if (e.key === "PageUp") {
        e.preventDefault();
        if (
          st.stageMode === "demo" &&
          (st.demoRevealStep > 0 ||
            (st.demoTab === "layers" && st.layerRevealCount > 1) ||
            (st.demoTab === "graph" && st.graphWalkIdx !== null && st.graphWalkIdx > 0))
        ) {
          send("DEMO_ACTION", { demoAction: { type: "RETREAT" } });
        } else if (st.stageMode === "stage" && st.phaseIdx > 0) {
          send("PREV_PHASE");
        } else {
          send("STEP_PREV");
        }
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (st.stageMode === "demo" && st.demoTab === "methods" && st.spotlightMethodIdx < methodsLen - 1) {
          send("DEMO_ACTION", { demoAction: { type: "SET_METHOD", idx: st.spotlightMethodIdx + 1 } });
        } else if (st.stageMode === "stage" && st.phaseIdx < scaledPhases.length - 1) {
          send("NEXT_PHASE");
        } else {
          send("STEP_NEXT");
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (st.stageMode === "demo" && st.demoTab === "methods" && st.spotlightMethodIdx > 0) {
          send("DEMO_ACTION", { demoAction: { type: "SET_METHOD", idx: st.spotlightMethodIdx - 1 } });
        } else if (st.stageMode === "stage" && st.phaseIdx > 0) {
          send("PREV_PHASE");
        } else {
          send("STEP_PREV");
        }
      } else if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        if (st.stageMode === "stage") {
          send("TOGGLE_RUN");
        } else if (st.stageMode === "demo") {
          send("DEMO_ACTION", { demoAction: { type: "ADVANCE" } });
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    data?.architectureLayers.length,
    data?.promptMethods.length,
    data?.taxonomy?.ragWalkSteps?.length,
    resetArmed,
    scaledPhases.length,
  ]);

  const warmupSets = useMemo(
    () => (data ? normalizeLiveFacilitatorConfig(data.liveFacilitatorConfig).twoTruthsSets : []),
    [data]
  );

  const lanOptions = useMemo(() => {
    if (!lanInfo?.isLanBound) return [] as { url: string; label: string }[];
    const proto = typeof window !== "undefined" ? window.location.protocol : "http:";
    const port =
      lanInfo.port ||
      (typeof window !== "undefined" && window.location.port ? Number(window.location.port) : 3777);
    if (lanInfo.interfaces?.length) {
      return lanInfo.interfaces.map((iface) => ({
        url: `${proto}//${iface.address}:${port}`,
        label: `${iface.address} (${iface.name}${
          iface.kind === "vpn" ? " · VPN" : iface.kind === "virtual" ? " · Virtuell" : ""
        })`,
      }));
    }
    return (lanInfo.lanUrls || []).map((url) => ({ url, label: url }));
  }, [lanInfo]);

  if (loadError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-foreground">
        <p className="text-base font-bold text-destructive">{loadError}</p>
        <a href="#/beamer" className="rounded-lg border px-4 py-2 text-sm font-semibold">
          Zur Trainer-Bühne
        </a>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background p-6 text-sm text-muted-foreground">
        Presenter-Konsole wird geladen…
      </div>
    );
  }

  const activePhase = scaledPhases[effectiveState.phaseIdx] || scaledPhases[0];
  const targetQuestionId =
    effectiveState.stageMode === "demo"
      ? effectiveState.demoQuestionKey
      : activePhase?.activeQuestionId;
  const activeQuestion =
    data.testQuestions.find((q) => q.id === targetQuestionId) || data.testQuestions[0];

  const totalPhaseSec = Math.max(1, (activePhase?.durationMin || 10) * 60);
  const validatorThresholdSec = Math.min(7 * 60, Math.round(totalPhaseSec * 0.3));
  const isValidatorMilestone =
    activePhase?.phaseGroup === "praxis-pfad" && effectiveState.secondsLeft <= validatorThresholdSec;

  const beamerHash = safeModuleId === DEFAULT_MODULE_ID ? "#/beamer" : `#/m/${safeModuleId}/beamer`;
  const vaultHash = safeModuleId === DEFAULT_MODULE_ID ? "#/vault" : `#/m/${safeModuleId}/vault`;
  const activeDurationPreset = effectiveState.overlay.durationPresetMin || baseTotalDuration;
  const activeWarmupSet = warmupSets[effectiveState.warmupRoundIdx % Math.max(1, warmupSets.length)];

  const activeStoryIdx = Math.max(0, STORY_STEP_ORDER.indexOf(effectiveState.stageMode));
  const activeStepMeta = STORY_STEP_META[effectiveState.stageMode] || STORY_STEP_META.qr;

  const defaultLocalUrl = (() => {
    if (typeof window === "undefined") return "http://127.0.0.1:3777/#/";
    const appPath = safeModuleId === DEFAULT_MODULE_ID ? "#/" : `#/m/${safeModuleId}`;
    const detected = lanInfo?.isLanBound
      ? effectiveState.selectedLanUrl || lanOptions[0]?.url || lanInfo.lanUrls?.[0]
      : undefined;
    if (detected) return `${detected.replace(/\/$/, "")}/${appPath}`;
    return `${window.location.origin}/${appPath}`;
  })();
  const activeLocalUrl = (effectiveState.customLanUrl || "").trim() || defaultLocalUrl;
  const isLoopbackLanUrl = /^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\b/i.test(activeLocalUrl);

  const teleprompter = buildTeleprompterCue(
    effectiveState,
    activePhase,
    scaledPhases.length,
    activeQuestion
  );

  const completedIntroCount = Object.values(introChecks).filter(Boolean).length;
  const isExtraDemoActive = effectiveState.demoTab !== "stages";

  const handleTriageAction = (action: TriageCard["quickAction"]) => {
    if (action === "switch-lan") {
      sendCommand("SET_QR_MODE", { payload: { qrMode: "local" } });
      sendCommand("PATCH_STATE", { payload: { stageMode: "qr" } });
      setActiveTab("live");
    } else if (action === "toggle-help") {
      sendCommand("TOGGLE_HELP_BANNER");
    } else if (action === "close-solution") {
      sendCommand("PATCH_STATE", { payload: { solutionOpen: false } });
    } else if (action === "reset-session") {
      if (!sessionResetArmed) {
        setSessionResetArmed(true);
        return;
      }
      setSessionResetArmed(false);
      sendCommand("RESET_SESSION");
      setActiveTab("live");
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground lg:h-dvh lg:overflow-hidden">
      {/* 1-Line Top Header (h-14 shrink-0 on xl+; wraps cleanly below 1280px) */}
      <header className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-card/95 px-3 py-1.5 backdrop-blur-md sm:px-4 xl:h-14 xl:flex-nowrap xl:py-0">
        <div className="flex shrink-0 flex-wrap items-center gap-2 xl:min-w-0 xl:flex-nowrap">
          <Virtual7Logo compact className="shrink-0 text-foreground" />
          <Badge
            variant={channelConnected ? "success" : "outline"}
            className="shrink-0 gap-1.5 text-xs"
          >
            <Radio className="h-3.5 w-3.5" />
            <span>{channelConnected ? "Live mit Beamer gekoppelt" : "Standby"}</span>
          </Badge>
          {catalog.length > 1 && (
            <select
              aria-label="Modul in Presenter-Konsole wechseln"
              value={safeModuleId}
              onChange={(e) => {
                const nextId = e.target.value;
                sendCommand("SWITCH_MODULE", { payload: { moduleId: nextId } });
                window.location.hash =
                  nextId === DEFAULT_MODULE_ID
                    ? "#/beamer-presenter"
                    : `#/m/${nextId}/beamer-presenter`;
              }}
              className="h-8 min-w-[140px] max-w-[190px] truncate rounded-lg border bg-muted/60 px-2 text-xs font-semibold xl:max-w-[200px]"
            >
              {catalog.map((m) => (
                <option key={m.id} value={m.id}>
                  [{m.level}] {m.domainLabel || m.title}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 xl:shrink-0 xl:flex-nowrap">
          <HintTooltip
            side="bottom"
            content="Blendet die Projektor-Ansicht sofort schwarz ab oder wieder ein (Taste B oder .)."
          >
            <Button
              type="button"
              size="sm"
              variant={effectiveState.blankScreen ? "destructive" : "outline"}
              aria-pressed={effectiveState.blankScreen}
              onClick={(e) => {
                e.currentTarget.blur();
                sendCommand("TOGGLE_BLANK");
              }}
              className="h-8 gap-1 px-2.5 text-xs font-semibold"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Blank (B)</span>
            </Button>
          </HintTooltip>

          <HintTooltip
            side="bottom"
            content="Zeigt einen kurzen Orientierungs- & Weg-A-Hinweis als Banner auf dem Beamer."
          >
            <Button
              type="button"
              size="sm"
              variant={effectiveState.helpBannerVisible ? "accent" : "outline"}
              aria-pressed={effectiveState.helpBannerVisible}
              onClick={(e) => {
                e.currentTarget.blur();
                sendCommand("TOGGLE_HELP_BANNER");
              }}
              className="h-8 gap-1 px-2.5 text-xs font-semibold"
            >
              <Users className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Hilfe-Banner</span>
            </Button>
          </HintTooltip>

          <HintTooltip
            side="bottom"
            content="Schaltet den akustischen Phasen-Gong auf der Trainer-Bühne stumm oder aktiv (Taste M)."
          >
            <Button
              type="button"
              size="sm"
              variant={effectiveState.audioMuted ? "outline" : "accent"}
              aria-pressed={!effectiveState.audioMuted}
              onClick={(e) => {
                e.currentTarget.blur();
                sendCommand("TOGGLE_MUTE");
              }}
              className="h-8 gap-1 px-2.5 text-xs font-semibold"
            >
              {effectiveState.audioMuted ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden md:inline">Gong (M)</span>
            </Button>
          </HintTooltip>

          <HintTooltip
            side="bottom"
            content="Öffnet das synchronisierte Projektor-Fenster (#/beamer)."
          >
            <Button
              type="button"
              size="sm"
              variant="accent"
              onClick={(e) => {
                e.currentTarget.blur();
                openBeamerStageWindow(beamerHash);
              }}
              className="h-8 gap-1 px-2.5 text-xs font-bold"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Beamer öffnen ↗</span>
            </Button>
          </HintTooltip>

          <HintTooltip
            side="bottom"
            content="Wechselt zwischen hellem Tageslicht- und dunklem Raum-Modus (Taste T)."
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-pressed={effectiveState.darkBeamer}
              onClick={(e) => {
                e.currentTarget.blur();
                sendCommand("TOGGLE_THEME");
              }}
              className="h-8 gap-1 px-2.5 text-xs font-semibold"
            >
              {effectiveState.darkBeamer ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {effectiveState.darkBeamer ? "Hell" : "Dunkel"}
              </span>
            </Button>
          </HintTooltip>
        </div>
      </header>

      {/* Chronological 5-Step Storyline Bar + Primary Back/Next Controls */}
      <nav
        aria-label="Chronologischer Ablauf"
        className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/25 px-3 py-2 sm:px-4"
      >
        <div role="group" aria-label="5 Workshop-Schritte" className="flex flex-wrap items-center gap-1.5">
          {STORY_STEP_ORDER.map((stepId) => {
            const meta = STORY_STEP_META[stepId];
            const active = effectiveState.stageMode === stepId;
            return (
              <HintTooltip key={stepId} side="bottom" content={meta.hint}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sendCommand("PATCH_STATE", {
                      payload: { stageMode: stepId, solutionOpen: false },
                    });
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                    active
                      ? "border-brand-lime bg-brand-lime text-brand-obsidian shadow-sm"
                      : "bg-card text-muted-foreground hover:border-brand-lime/60 hover:text-foreground"
                  }`}
                >
                  {meta.label}
                </button>
              </HintTooltip>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={activeStoryIdx === 0}
            onClick={(e) => {
              e.currentTarget.blur();
              sendCommand("STEP_PREV");
            }}
            className="h-8 gap-1 px-2.5 text-xs font-bold"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Zurück</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="accent"
            disabled={activeStoryIdx >= STORY_STEP_ORDER.length - 1}
            onClick={(e) => {
              e.currentTarget.blur();
              sendCommand("STEP_NEXT");
            }}
            className="h-8 gap-1 px-3 text-xs font-bold"
          >
            <span>Weiter</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </nav>

      {/* Main 3-Tab Workbench */}
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden p-3 sm:p-4">
        <div
          role="tablist"
          aria-label="Presenter-Ansichten"
          className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2"
        >
          <div className="inline-flex rounded-xl border bg-muted/60 p-1">
            <button
              id="presenter-tab-live"
              type="button"
              role="tab"
              aria-selected={activeTab === "live"}
              aria-controls="presenter-panel-live"
              onClick={() => setActiveTab("live")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === "live"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Live-Steuerung &amp; Skript
            </button>
            <button
              id="presenter-tab-compass"
              type="button"
              role="tab"
              aria-selected={activeTab === "compass"}
              aria-controls="presenter-panel-compass"
              onClick={() => setActiveTab("compass")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === "compass"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>Kompass &amp; 4 Raum-Runden</span>
              <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">
                {completedIntroCount}/{INTRO_CHECKLIST_ITEMS.length}
              </span>
            </button>
            <button
              id="presenter-tab-playbook"
              type="button"
              role="tab"
              aria-selected={activeTab === "playbook"}
              aria-controls="presenter-panel-playbook"
              onClick={() => setActiveTab("playbook")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === "playbook"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Störungs-Playbook &amp; Reset
            </button>
          </div>

          <span className="hidden font-mono text-[11px] text-muted-foreground xl:inline">
            Shortcuts: 1–5 Schritte · n/→ Weiter · B Blank · S Lösung · M Gong · T Hell/Dunkel
          </span>
        </div>

        {/* TAB 1: Live-Steuerung & Skript (1-screen cockpit at 1280x800 & 1440x900) */}
        {activeTab === "live" && (
          <div
            id="presenter-panel-live"
            role="tabpanel"
            aria-labelledby="presenter-tab-live"
            className="grid min-h-0 flex-1 grid-cols-1 gap-3.5 lg:grid-cols-12"
          >
            {/* LEFT COLUMN: Live Beamer Status + Context-Sensitive Remote Controls */}
            <section className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5 lg:col-span-6">
              {/* Live Beamer Status Pill Card */}
              <div className="shrink-0 rounded-2xl border bg-card p-3.5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-ink">
                      Auf dem Beamer
                    </span>
                    <Badge variant="lime" className="text-xs font-extrabold">
                      {activeStepMeta.label}
                    </Badge>
                    <span className="rounded-md border bg-muted/50 px-2 py-0.5 text-xs font-semibold text-foreground">
                      {teleprompter.subContext}
                    </span>
                  </div>

                  {(effectiveState.stageMode === "stage" || effectiveState.running) && (
                    <span
                      className={`num-tabular rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${
                        effectiveState.secondsLeft === 0
                          ? "border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-400"
                          : "bg-muted/60 text-foreground"
                      }`}
                    >
                      {formatMMSS(effectiveState.secondsLeft)}
                      {effectiveState.overtimeSeconds > 0
                        ? ` +${formatMMSS(effectiveState.overtimeSeconds)}`
                        : ""}
                    </span>
                  )}
                </div>

                {/* Warning Badges with 1-Click Dismiss */}
                {(effectiveState.blankScreen ||
                  effectiveState.solutionOpen ||
                  effectiveState.helpBannerVisible) && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t pt-2">
                    {effectiveState.blankScreen && (
                      <button
                        type="button"
                        onClick={() => sendCommand("TOGGLE_BLANK")}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-500/50 bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-700 hover:bg-rose-500/25 dark:text-rose-300"
                      >
                        <span>BLANK AKTIV</span>
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    {effectiveState.solutionOpen && (
                      <button
                        type="button"
                        onClick={() => sendCommand("TOGGLE_SOLUTION")}
                        className="inline-flex items-center gap-1 rounded-full border border-amber-500/50 bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-800 hover:bg-amber-500/25 dark:text-amber-300"
                      >
                        <span>LÖSUNG OFFEN</span>
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    {effectiveState.helpBannerVisible && (
                      <button
                        type="button"
                        onClick={() => sendCommand("TOGGLE_HELP_BANNER")}
                        className="inline-flex items-center gap-1 rounded-full border border-brand-lime bg-brand-lime/25 px-2.5 py-0.5 text-xs font-bold text-foreground hover:bg-brand-lime/40"
                      >
                        <span>HILFE-BANNER AKTIV</span>
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Context-Sensitive Remote Controls (strictly active stageMode only) */}
              <div className="rounded-2xl border bg-card p-3.5 shadow-sm">
                {/* 1. QR & ANKOMMEN */}
                {effectiveState.stageMode === "qr" && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-ink">
                      <QrCode className="h-3.5 w-3.5" />
                      <span>Ankommen &amp; QR fernsteuern</span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Ansicht auf dem Beamer
                      </div>
                      <div
                        role="group"
                        aria-label="QR-Ansicht umschalten"
                        className="flex flex-wrap gap-1.5"
                      >
                        <HintTooltip content="Zeigt großen QR-Code und Kurz-URL zum Beitreten.">
                          <button
                            type="button"
                            aria-pressed={(effectiveState.qrView || "qr") === "qr"}
                            onClick={(e) => {
                              e.currentTarget.blur();
                              sendCommand("SET_QR_VIEW", { payload: { qrView: "qr" } });
                            }}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                              (effectiveState.qrView || "qr") === "qr"
                                ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                                : "bg-muted/40 text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            QR-Code &amp; Beitritt
                          </button>
                        </HintTooltip>
                        <HintTooltip content="Zeigt die kompakte 60-Sekunden-Übersicht zu 5 Zielen, Weg A & Obsidian.">
                          <button
                            type="button"
                            aria-pressed={effectiveState.qrView === "overview"}
                            onClick={(e) => {
                              e.currentTarget.blur();
                              sendCommand("SET_QR_VIEW", { payload: { qrView: "overview" } });
                            }}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                              effectiveState.qrView === "overview"
                                ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                                : "bg-muted/40 text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            Kurz-Überblick &amp; Obsidian
                          </button>
                        </HintTooltip>
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t pt-2.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Beitritts-Quelle
                      </div>
                      <div
                        role="group"
                        aria-label="QR-Quelle umschalten"
                        className="flex flex-wrap gap-1.5"
                      >
                        <HintTooltip content="QR-Code verweist auf die öffentliche GitHub-Pages-URL.">
                          <button
                            type="button"
                            aria-pressed={effectiveState.qrMode === "online"}
                            onClick={(e) => {
                              e.currentTarget.blur();
                              sendCommand("SET_QR_MODE", {
                                payload: { qrMode: "online", qrModeExplicit: true },
                              });
                            }}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                              effectiveState.qrMode === "online"
                                ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                                : "bg-muted/40 text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            GitHub Pages
                          </button>
                        </HintTooltip>
                        <HintTooltip content="QR-Code verweist auf den lokalen Server im Raum-LAN (ohne Internet).">
                          <button
                            type="button"
                            aria-pressed={effectiveState.qrMode === "local"}
                            onClick={(e) => {
                              e.currentTarget.blur();
                              sendCommand("SET_QR_MODE", {
                                payload: { qrMode: "local", qrModeExplicit: true },
                              });
                            }}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                              effectiveState.qrMode === "local"
                                ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                                : "bg-muted/40 text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            Lokal / Offline-LAN
                          </button>
                        </HintTooltip>
                      </div>
                    </div>

                    {effectiveState.qrMode === "local" && (
                      <div className="space-y-2 border-t pt-2.5">
                        {lanOptions.length > 0 && (
                          <label className="block space-y-1">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                              LAN-Adapter
                            </span>
                            <select
                              aria-label="Netzwerk-Adapter in Konsole wählen"
                              value={effectiveState.selectedLanUrl || lanOptions[0].url}
                              onChange={(e) =>
                                sendCommand("SET_LAN_URL", {
                                  payload: { selectedLanUrl: e.target.value },
                                })
                              }
                              className="h-8 w-full rounded-lg border bg-muted/60 px-2 font-mono text-xs font-semibold"
                            >
                              {lanOptions.map((opt) => (
                                <option key={opt.url} value={opt.url}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}

                        <label className="block space-y-1">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            Eigene LAN-URL (optional)
                          </span>
                          <div className="flex gap-1.5">
                            <Input
                              value={effectiveState.customLanUrl || ""}
                              onChange={(e) =>
                                sendCommand("PATCH_STATE", {
                                  payload: { customLanUrl: e.target.value },
                                })
                              }
                              placeholder={defaultLocalUrl}
                              className="h-8 font-mono text-xs"
                            />
                            {effectiveState.customLanUrl && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  sendCommand("PATCH_STATE", { payload: { customLanUrl: "" } })
                                }
                                className="h-8 px-2 text-xs"
                              >
                                Leeren
                              </Button>
                            )}
                          </div>
                        </label>

                        {isLoopbackLanUrl && (
                          <div className="flex items-start gap-2 rounded-xl border border-amber-500/50 bg-amber-500/10 p-2.5 text-xs text-foreground">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                            <span>
                              <strong>Loopback aktiv:</strong> Andere Geräte können{" "}
                              <code>127.0.0.1</code>/<code>localhost</code> nicht scannen. Starte
                              mit <code>--lan</code> oder trage oben eure Raum-IP ein.
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. WARM-UP */}
                {effectiveState.stageMode === "warmup" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-ink">
                        Warm-Up · Two Truths fernsteuern
                      </span>
                      {warmupSets.length > 1 && (
                        <div
                          role="group"
                          aria-label="Warm-Up Runde wählen"
                          className="flex flex-wrap gap-1"
                        >
                          {warmupSets.map((ws, idx) => {
                            const active =
                              effectiveState.warmupRoundIdx % warmupSets.length === idx;
                            return (
                              <HintTooltip key={ws.id} content={`Warm-Up Runde ${idx + 1} laden.`}>
                                <button
                                  type="button"
                                  aria-pressed={active}
                                  onClick={(e) => {
                                    e.currentTarget.blur();
                                    sendCommand("WARMUP_ACTION", {
                                      warmupAction: { type: "SET_ROUND", roundIdx: idx },
                                    });
                                  }}
                                  className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${
                                    active
                                      ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                                      : "bg-muted/40 text-muted-foreground"
                                  }`}
                                >
                                  Runde {idx + 1}
                                </button>
                              </HintTooltip>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {activeWarmupSet && (
                      <div className="space-y-1.5">
                        {activeWarmupSet.statements.slice(0, 3).map((st, idx) => {
                          const open = Boolean(effectiveState.warmupRevealed[idx]);
                          return (
                            <div
                              key={idx}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-xs ${
                                open
                                  ? st.isLie
                                    ? "border-rose-500/50 bg-rose-500/10"
                                    : "border-emerald-500/40 bg-emerald-500/10"
                                  : "bg-muted/25"
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <span className="mr-1.5 font-mono font-bold text-brand-ink">
                                  0{idx + 1}
                                </span>
                                <span className="text-foreground">{st.text}</span>
                              </div>
                              <Badge
                                variant={open ? (st.isLie ? "danger" : "success") : "outline"}
                                className="shrink-0 text-[10px]"
                              >
                                {open ? (st.isLie ? "Erfunden" : "Belegt") : "Verdeckt"}
                              </Badge>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5 border-t pt-2.5">
                      <div
                        role="group"
                        aria-label="Einzelne Aussagen auflösen"
                        className="flex items-center gap-1.5"
                      >
                        {[0, 1, 2].map((idx) => {
                          const revealed = Boolean(effectiveState.warmupRevealed[idx]);
                          return (
                            <HintTooltip
                              key={idx}
                              content={`Aussage 0${idx + 1} auf dem Beamer aufdecken oder verdecken.`}
                            >
                              <button
                                type="button"
                                aria-pressed={revealed}
                                onClick={(e) => {
                                  e.currentTarget.blur();
                                  sendCommand("WARMUP_ACTION", {
                                    warmupAction: { type: "TOGGLE_STATEMENT", idx },
                                  });
                                }}
                                className={`rounded-md border px-3 py-1.5 font-mono text-xs font-bold ${
                                  revealed
                                    ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                                    : "bg-muted/40 text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                0{idx + 1}
                              </button>
                            </HintTooltip>
                          );
                        })}
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          const count = activeWarmupSet?.statements.length || 3;
                          const allOpen = Array.from({ length: count }).every(
                            (_, i) => effectiveState.warmupRevealed[i]
                          );
                          sendCommand("WARMUP_ACTION", {
                            warmupAction: allOpen
                              ? { type: "RESET" }
                              : { type: "REVEAL_ALL", count },
                          });
                        }}
                        className="ml-auto h-8 text-xs font-semibold"
                      >
                        Alle 3 auflösen / Verdecken
                      </Button>
                    </div>
                  </div>
                )}

                {/* 3. KURZ-DEMO */}
                {effectiveState.stageMode === "demo" && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-ink">
                        Kurz-Demo · Q3 &amp; Q4 Fokus
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isExtraDemoActive && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              sendCommand("PATCH_STATE", { payload: { demoTab: "stages" } })
                            }
                            className="h-7 px-2 text-xs font-semibold"
                          >
                            Zurück zu Q3/Q4
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant={extraDemosOpen || isExtraDemoActive ? "accent" : "outline"}
                          onClick={() => setExtraDemosOpen((v) => !v)}
                          className="h-7 gap-1 px-2.5 text-xs font-semibold"
                        >
                          <span>Zusatz-Demos</span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform ${
                              extraDemosOpen || isExtraDemoActive ? "rotate-180" : ""
                            }`}
                          />
                        </Button>
                      </div>
                    </div>

                    {/* Core Question Focus (Q3 / Q4 primary + compact Q1 / Q2) */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {DEMO_QUESTIONS.map((q) => {
                        const active =
                          effectiveState.demoTab === "stages" &&
                          effectiveState.demoQuestionKey === q.id;
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              sendCommand("PATCH_STATE", {
                                payload: {
                                  stageMode: "demo",
                                  demoTab: "stages",
                                  demoQuestionKey: q.id,
                                  demoRevealStep: 0,
                                },
                              });
                            }}
                            className={`rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                              q.primary ? "font-bold" : "font-semibold opacity-85"
                            } ${
                              active
                                ? "border-brand-lime bg-brand-lime text-brand-obsidian shadow-sm"
                                : "bg-muted/40 text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {q.label}
                          </button>
                        );
                      })}

                      <HintTooltip content="Schaltet in Q4 zwischen dem Original-Wert und dem mutierten Kontext-Test (38 ↔ 42) um.">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            sendCommand("PATCH_STATE", {
                              payload: {
                                stageMode: "demo",
                                demoTab: "stages",
                                demoQuestionKey: "q4",
                                q4Mutated: !effectiveState.q4Mutated,
                              },
                            });
                          }}
                          className={`ml-auto rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                            effectiveState.q4Mutated
                              ? "border-brand-lime/70 bg-brand-lime/20 text-foreground"
                              : "bg-muted/40 text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Q4: 38 ↔ 42 ({effectiveState.q4Mutated ? "Test" : "Original"})
                        </button>
                      </HintTooltip>
                    </div>

                    {/* Reveal 0/3..3/3 + Lösung (S) right beside it */}
                    <div className="flex flex-wrap items-center gap-1.5 border-t pt-2.5">
                      <span className="text-xs font-semibold text-muted-foreground">Reveal:</span>
                      {[0, 1, 2, 3].map((step) => (
                        <button
                          key={step}
                          type="button"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            sendCommand("PATCH_STATE", {
                              payload: {
                                stageMode: "demo",
                                demoTab: "stages",
                                demoRevealStep: step,
                              },
                            });
                          }}
                          className={`rounded-md border px-2.5 py-1 font-mono text-xs font-bold ${
                            effectiveState.demoTab === "stages" &&
                            effectiveState.demoRevealStep === step
                              ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                              : "bg-muted/40 text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {step}/3
                        </button>
                      ))}

                      <Button
                        type="button"
                        size="sm"
                        variant={effectiveState.solutionOpen ? "accent" : "outline"}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          sendCommand("TOGGLE_SOLUTION");
                        }}
                        className="ml-auto h-8 gap-1 text-xs font-bold"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Lösung (S)</span>
                      </Button>
                    </div>

                    {/* Optional 5 Zusatz-Demos Switcher */}
                    {(extraDemosOpen || isExtraDemoActive) && (
                      <div className="space-y-2 border-t pt-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          {EXTRA_DEMO_TABS.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={(e) => {
                                e.currentTarget.blur();
                                sendCommand("PATCH_STATE", {
                                  payload: { stageMode: "demo", demoTab: t.id },
                                });
                              }}
                              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                                effectiveState.demoTab === t.id
                                  ? "border-brand-lime bg-secondary text-foreground"
                                  : "bg-muted/40 text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>

                        {effectiveState.demoTab === "methods" && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {data.promptMethods.map((m, idx) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={(e) => {
                                  e.currentTarget.blur();
                                  sendCommand("DEMO_ACTION", {
                                    demoAction: { type: "SET_METHOD", idx },
                                  });
                                }}
                                className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                                  effectiveState.spotlightMethodIdx % data.promptMethods.length ===
                                  idx
                                    ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                                    : "bg-muted/40 text-muted-foreground"
                                }`}
                              >
                                {m.name.split("(")[0].trim()}
                              </button>
                            ))}
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.currentTarget.blur();
                                sendCommand("DEMO_ACTION", {
                                  demoAction: { type: "TOGGLE_METHOD_REVEAL" },
                                });
                              }}
                              className="ml-auto h-7 text-xs font-semibold"
                            >
                              {effectiveState.methodSpotlightRevealed
                                ? "Ergebnis verdecken"
                                : "Ergebnis aufdecken"}
                            </Button>
                          </div>
                        )}

                        {effectiveState.demoTab === "layers" && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="text-xs font-semibold text-muted-foreground">
                              Ebenen:
                            </span>
                            {data.architectureLayers.map((_, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={(e) => {
                                  e.currentTarget.blur();
                                  sendCommand("DEMO_ACTION", {
                                    demoAction: { type: "SET_LAYER_COUNT", count: idx + 1 },
                                  });
                                }}
                                className={`rounded-md border px-2.5 py-1 font-mono text-xs font-bold ${
                                  effectiveState.layerRevealCount === idx + 1
                                    ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                                    : "bg-muted/40 text-muted-foreground"
                                }`}
                              >
                                {idx + 1}
                              </button>
                            ))}
                          </div>
                        )}

                        {effectiveState.demoTab === "graph" && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.currentTarget.blur();
                                const ragLen =
                                  data.taxonomy?.ragWalkSteps?.length || DEFAULT_RAG_COUNT;
                                const nextIdx =
                                  effectiveState.graphWalkIdx === null
                                    ? 0
                                    : (effectiveState.graphWalkIdx + 1) % ragLen;
                                sendCommand("DEMO_ACTION", {
                                  demoAction: { type: "GRAPH_STEP", idx: nextIdx },
                                });
                              }}
                              className="h-8 text-xs font-semibold"
                            >
                              Graph-Walk {effectiveState.graphWalkIdx === null ? "starten" : "weiter"}
                            </Button>
                            {effectiveState.graphWalkIdx !== null && (
                              <>
                                <span className="font-mono text-xs text-muted-foreground">
                                  Sprung {effectiveState.graphWalkIdx + 1}/
                                  {data.taxonomy?.ragWalkSteps?.length || DEFAULT_RAG_COUNT}
                                </span>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    sendCommand("DEMO_ACTION", {
                                      demoAction: { type: "GRAPH_STEP", idx: null },
                                    })
                                  }
                                  className="h-7 px-2 text-xs"
                                >
                                  Reset
                                </Button>
                              </>
                            )}
                          </div>
                        )}

                        {effectiveState.demoTab === "mcp" && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.currentTarget.blur();
                                sendCommand("DEMO_ACTION", {
                                  demoAction: { type: "SET_MCP_MODE", mode: "search" },
                                });
                              }}
                              className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                                effectiveState.mcpMode === "search"
                                  ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                                  : "bg-muted/40 text-muted-foreground"
                              }`}
                            >
                              search_vault
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.currentTarget.blur();
                                sendCommand("DEMO_ACTION", {
                                  demoAction: { type: "SET_MCP_MODE", mode: "verify" },
                                });
                              }}
                              className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                                effectiveState.mcpMode === "verify"
                                  ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                                  : "bg-muted/40 text-muted-foreground"
                              }`}
                            >
                              verify_claim
                            </button>
                            <Button
                              type="button"
                              size="sm"
                              variant="accent"
                              onClick={(e) => {
                                e.currentTarget.blur();
                                sendCommand("DEMO_ACTION", {
                                  demoAction: { type: "MCP_TRIGGER" },
                                });
                              }}
                              className="ml-auto h-8 text-xs font-bold"
                            >
                              Paket senden
                            </Button>
                          </div>
                        )}

                        {effectiveState.demoTab === "live" && (
                          <div className="rounded-lg border bg-muted/35 px-3 py-2 text-xs text-muted-foreground">
                            Der interaktive Live-Faktenprüfer läuft direkt auf der Trainer-Bühne (
                            <code>#/beamer</code>).
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. HANDS-ON SPRINT */}
                {effectiveState.stageMode === "stage" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-ink">
                        Hands-On Sprint · Phase {effectiveState.phaseIdx + 1}/{scaledPhases.length}
                      </span>
                      <Badge variant={effectiveState.running ? "success" : "outline"} className="text-xs">
                        {effectiveState.running ? "Läuft live" : "Pausiert"}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2.5">
                        <span
                          className={`num-tabular font-mono text-4xl font-extrabold leading-none ${
                            effectiveState.secondsLeft === 0
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-foreground"
                          }`}
                        >
                          {formatMMSS(effectiveState.secondsLeft)}
                        </span>
                        {effectiveState.overtimeSeconds > 0 && (
                          <Badge variant="danger" className="num-tabular font-mono text-xs font-extrabold">
                            +{formatMMSS(effectiveState.overtimeSeconds)}
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant={effectiveState.running ? "outline" : "accent"}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            sendCommand("TOGGLE_RUN");
                          }}
                          className="h-8 gap-1 px-3 text-xs font-bold"
                        >
                          {effectiveState.running ? (
                            <>
                              <Pause className="h-3.5 w-3.5" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" />
                              <span>Start</span>
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          aria-label="1m abziehen"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            sendCommand("SUB_MIN");
                          }}
                          className="h-8 gap-0.5 px-2 font-mono text-xs font-bold"
                        >
                          <Minus className="h-3 w-3" />
                          <span>1m</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          aria-label="1m hinzufügen"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            sendCommand("ADD_MIN");
                          }}
                          className="h-8 gap-0.5 px-2 font-mono text-xs font-bold"
                        >
                          <Plus className="h-3 w-3" />
                          <span>1m</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={resetArmed ? "destructive" : "outline"}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            if (effectiveState.running && !resetArmed) {
                              setResetArmed(true);
                              return;
                            }
                            setResetArmed(false);
                            sendCommand("RESET_TIMER");
                          }}
                          className="h-8 gap-1 px-2.5 text-xs font-semibold"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>{resetArmed ? "Reset?" : "Reset"}</span>
                        </Button>
                      </div>
                    </div>

                    {/* Phase Stepper + Lösung / Hilfe */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={effectiveState.phaseIdx === 0}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            sendCommand("PREV_PHASE");
                          }}
                          className="h-8 px-2 text-xs"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          <span>Phase -</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={effectiveState.phaseIdx >= scaledPhases.length - 1}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            sendCommand("NEXT_PHASE");
                          }}
                          className="h-8 px-2 text-xs"
                        >
                          <span>Phase +</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant={effectiveState.solutionOpen ? "accent" : "outline"}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            sendCommand("TOGGLE_SOLUTION");
                          }}
                          className="h-8 gap-1 px-2.5 text-xs font-semibold"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Lösung (S)</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={effectiveState.helpBannerVisible ? "accent" : "outline"}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            sendCommand("TOGGLE_HELP_BANNER");
                          }}
                          className="h-8 gap-1 px-2.5 text-xs font-semibold"
                        >
                          <Users className="h-3.5 w-3.5" />
                          <span>Hilfe-Banner</span>
                        </Button>
                      </div>
                    </div>

                    {/* Duration Presets */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
                      <div
                        role="group"
                        aria-label="Workshop-Dauer wählen"
                        className="flex flex-wrap items-center gap-1.5"
                      >
                        <span className="text-xs font-semibold text-muted-foreground">Dauer:</span>
                        {[30, 45, 60, 90].map((minVal) => {
                          const active = activeDurationPreset === minVal;
                          return (
                            <HintTooltip
                              key={minVal}
                              content={`Skaliert alle Phasen proportional auf ${minVal} Minuten Gesamtdauer.`}
                            >
                              <button
                                type="button"
                                aria-pressed={active}
                                onClick={(e) => {
                                  e.currentTarget.blur();
                                  sendCommand("SET_DURATION_PRESET", {
                                    payload: {
                                      overlay: {
                                        ...effectiveState.overlay,
                                        durationPresetMin: minVal,
                                      },
                                    },
                                  });
                                }}
                                className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                                  active
                                    ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                                    : "bg-muted/40 text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                {minVal}m
                              </button>
                            </HintTooltip>
                          );
                        })}
                      </div>

                      <Badge variant={isValidatorMilestone ? "warning" : "outline"} className="text-[11px]">
                        {isValidatorMilestone
                          ? "Qualitäts-Check 4.1 aktiv auf Beamer!"
                          : activePhase?.phaseGroup === "praxis-pfad"
                            ? `Check-Hinweis bei ${formatMMSS(validatorThresholdSec)}`
                            : "Sprint-Phase aktiv"}
                      </Badge>
                    </div>
                  </div>
                )}

                {/* 5. ABSCHLUSS */}
                {effectiveState.stageMode === "outro" && (
                  <div className="space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-brand-ink">
                      Abschluss · Ansicht &amp; Session-Steuerung
                    </div>
                    <div
                      role="group"
                      aria-label="Abschluss-Ansicht wählen"
                      className="flex flex-wrap gap-1.5"
                    >
                      <HintTooltip content="Zeigt die 3 Reflexions-Impulse & den 72h-Montagmorgen-Anker.">
                        <button
                          type="button"
                          aria-pressed={effectiveState.outroView === "debrief"}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            sendCommand("SET_OUTRO_VIEW", { payload: { outroView: "debrief" } });
                          }}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
                            effectiveState.outroView === "debrief"
                              ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                              : "bg-muted/40 text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Abschlussrunde
                        </button>
                      </HintTooltip>
                      <HintTooltip content="Zeigt den direkten Vorher-/Nachher-Beispiel-Vergleich auf dem Beamer.">
                        <button
                          type="button"
                          aria-pressed={effectiveState.outroView === "battle"}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            sendCommand("SET_OUTRO_VIEW", { payload: { outroView: "battle" } });
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                            effectiveState.outroView === "battle"
                              ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                              : "bg-muted/40 text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <Swords className="h-3.5 w-3.5" />
                          <span>Optional: Beispiel-Vergleich</span>
                        </button>
                      </HintTooltip>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t pt-2.5">
                      <Button
                        type="button"
                        size="sm"
                        variant={effectiveState.blankScreen ? "destructive" : "outline"}
                        onClick={() => sendCommand("TOGGLE_BLANK")}
                        className="h-8 gap-1 text-xs font-semibold"
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Blank (B)</span>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={sessionResetArmed ? "destructive" : "outline"}
                        onClick={() => {
                          if (!sessionResetArmed) {
                            setSessionResetArmed(true);
                            return;
                          }
                          setSessionResetArmed(false);
                          sendCommand("RESET_SESSION");
                        }}
                        className="ml-auto h-8 gap-1 text-xs font-semibold"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>
                          {sessionResetArmed
                            ? "Wirklich neu starten?"
                            : "Session neu starten"}
                        </span>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* RIGHT COLUMN: Live Teleprompter & Next Preview */}
            <section className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5 lg:col-span-6">
              {/* Live Teleprompter Card */}
              <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-brand-lime/65 bg-card p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="lime" className="text-xs font-extrabold">
                    JETZT · Was du jetzt sagst
                  </Badge>
                  <span className="font-mono text-xs font-semibold text-muted-foreground">
                    {activeStepMeta.label}
                  </span>
                </div>

                {/* Participant Screen Cue */}
                <div className="flex items-center gap-2 rounded-xl border border-brand-lime/40 bg-secondary/45 px-3 py-2 text-xs">
                  <Users className="h-4 w-4 shrink-0 text-brand-ink" />
                  <div>
                    <span className="font-bold text-foreground">
                      Euer Bildschirm (Teilnehmende):{" "}
                    </span>
                    <span className="font-semibold text-brand-ink">
                      {teleprompter.participantScreen}
                    </span>
                  </div>
                </div>

                {/* Max 3 Crisp Spoken Sentences */}
                <ol className="space-y-2 pt-0.5">
                  {teleprompter.sentences.slice(0, 3).map((sentence, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm font-medium leading-snug text-foreground"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-lime/25 font-mono text-[11px] font-extrabold text-brand-ink">
                        {idx + 1}
                      </span>
                      <span>„{sentence}“</span>
                    </li>
                  ))}
                </ol>

                {/* Optional Compact Trainer-Lösung Box in Demo Mode */}
                {effectiveState.stageMode === "demo" && activeQuestion && (
                  <div className="mt-1 space-y-1.5 rounded-xl border bg-muted/35 p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-brand-ink">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Trainer-Lösung · {activeQuestion.number}</span>
                      </div>
                      {activeQuestion.isTrap && (
                        <Badge variant="danger" className="text-[10px]">
                          Fangfrage · [Nicht in Quelle]
                        </Badge>
                      )}
                    </div>
                    <p className="font-semibold text-foreground">{activeQuestion.solutionSummary}</p>
                    <p className="text-muted-foreground">
                      <strong>Beobachten:</strong> {activeQuestion.whatToWatch}
                    </p>
                  </div>
                )}
              </div>

              {/* ALS NÄCHSTES Preview Card */}
              <div className="shrink-0 rounded-2xl border bg-card p-3.5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[11px] font-bold">
                      ALS NÄCHSTES
                    </Badge>
                    <span className="text-xs font-bold text-foreground">
                      {teleprompter.nextTitle}
                    </span>
                  </div>
                  {activeStoryIdx < STORY_STEP_ORDER.length - 1 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => sendCommand("STEP_NEXT")}
                      className="h-7 gap-1 px-2 text-xs font-semibold"
                    >
                      <span>Weiter</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {teleprompter.nextSummary}
                </p>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: Kompass & 4 Raum-Runden */}
        {activeTab === "compass" && (
          <div
            id="presenter-panel-compass"
            role="tabpanel"
            aria-labelledby="presenter-tab-compass"
            data-testid="presenter-coaching-guide"
            className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1"
          >
            <div className="grid gap-4 lg:grid-cols-12">
              {/* 5-Point Intro Checklist */}
              <div className="space-y-2.5 rounded-2xl border border-brand-lime/45 bg-card p-4 lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-ink">
                    <Sparkles className="h-4 w-4" />
                    <span>5-Minuten-Intro Checkliste</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {completedIntroCount}/{INTRO_CHECKLIST_ITEMS.length}
                    </Badge>
                    {completedIntroCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setIntroChecks({})}
                        className="text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                      >
                        Zurücksetzen
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  {INTRO_CHECKLIST_ITEMS.map((item) => {
                    const checked = Boolean(introChecks[item.id]);
                    return (
                      <label
                        key={item.id}
                        className={`flex cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                          checked
                            ? "border-brand-lime/55 bg-secondary/45 text-muted-foreground line-through"
                            : "bg-muted/25 text-foreground hover:bg-muted/45"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setIntroChecks((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                          }
                          className="mt-0.5 h-3.5 w-3.5 accent-[#8DA62A]"
                        />
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 4 Coaching Rounds + 3 Golden Rules */}
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                <div className="space-y-2 rounded-2xl border bg-card p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-brand-ink">
                    4 Raum-Runden im Sprint
                  </div>
                  <ul className="space-y-2 text-xs text-muted-foreground">
                    <li>
                      <strong className="text-foreground">Min. 15:</strong> Start-Hürden lösen —
                      Split-Screen, eins der <strong>5 Ziele</strong> in Schritt 01 wählen &amp; Weg A
                      (.md anhängen).
                    </li>
                    <li>
                      <strong className="text-foreground">Min. 22:</strong> „+ Neuer Chat?“ &amp;
                      Regel „Kein Vorwissen ergänzen“ ganz oben im Prompt prüfen.
                    </li>
                    <li>
                      <strong className="text-foreground">Min. 32:</strong> Obsidian-Backlinks
                      (<code>#/vault</code>) &amp; 3-Wege-RAG (Stichwort · Vektor · Graph) zeigen.
                    </li>
                    <li>
                      <strong className="text-foreground">Min. 43:</strong> Qualitäts-Check (
                      <code>4.1</code>), Sicherheit (<code>4.2</code>) &amp; Spickzettel (
                      <code>4.3</code>) sichern lassen.
                    </li>
                  </ul>
                </div>

                <div className="space-y-2 rounded-2xl border bg-card p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-brand-ink">
                    3 Goldene Coaching-Regeln
                  </div>
                  <ul className="space-y-2 text-xs text-muted-foreground">
                    <li>
                      <strong className="text-foreground">1. Goldene Tastatur-Regel:</strong> Hände
                      weg von fremder Tastatur — nur kurze Rückfragen stellen und Teilnehmende selbst
                      klicken lassen.
                    </li>
                    <li>
                      <strong className="text-foreground">2. Kein Account / VPN-Block:</strong>{" "}
                      Sofort zu zweit auf einen Screen schauen oder lokal im Faktenprüfer (
                      <code>4.4</code>) starten.
                    </li>
                    <li>
                      <strong className="text-foreground">3. Halluzination auf Stufe 2?</strong>{" "}
                      Perfekter Lernmoment! Gemeinsam schauen, welche Regel oben gefehlt hat.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Full Chronological Runbook Reference */}
            <div className="space-y-2.5 rounded-2xl border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-ink">
                  <BellRing className="h-4 w-4" />
                  <span>Chronologisches Runbook-Skript ({groupMins.total} Min.)</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <a href={vaultHash} className="text-brand-ink hover:underline">
                    Obsidian-Workbench (#/vault)
                  </a>
                  <a href="#/hub" className="text-muted-foreground hover:text-foreground hover:underline">
                    Workshop-Hub
                  </a>
                </div>
              </div>

              <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
                {runbookBlocks.map((blk) => (
                  <div key={blk.id} className="rounded-xl border bg-muted/30 p-3">
                    <div className="font-mono text-[11px] font-extrabold text-brand-ink">
                      {blk.badge}
                    </div>
                    <div className="mt-0.5 text-xs font-bold text-foreground">{blk.title}</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {blk.script}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Störungs-Playbook & Reset */}
        {activeTab === "playbook" && (
          <div
            id="presenter-panel-playbook"
            role="tabpanel"
            aria-labelledby="presenter-tab-playbook"
            className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/40 bg-card p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                <ShieldAlert className="h-4 w-4" />
                <span>Störungs-Playbook mit 1-Klick-Aktionen (Nur für dich sichtbar)</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Alle Aktionen wirken sofort live auf #/beamer.</span>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {TROUBLESHOOTING_ITEMS.map((card) => (
                <div
                  key={card.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border bg-card p-4 shadow-sm"
                >
                  <div>
                    <div className="text-xs font-bold text-foreground">{card.title}</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {card.action}
                    </p>
                  </div>

                  {card.quickAction === "switch-lan" && (
                    <Button
                      type="button"
                      size="sm"
                      variant={effectiveState.qrMode === "local" ? "accent" : "outline"}
                      onClick={() => handleTriageAction("switch-lan")}
                      className="h-8 w-full text-xs font-bold"
                    >
                      {effectiveState.qrMode === "local"
                        ? "Lokal-LAN aktiv (QR zeigen)"
                        : "Auf Lokal-LAN umschalten"}
                    </Button>
                  )}

                  {card.quickAction === "toggle-help" && (
                    <Button
                      type="button"
                      size="sm"
                      variant={effectiveState.helpBannerVisible ? "accent" : "outline"}
                      onClick={() => handleTriageAction("toggle-help")}
                      className="h-8 w-full text-xs font-bold"
                    >
                      {effectiveState.helpBannerVisible
                        ? "Hilfe-Banner ausblenden"
                        : "Hilfe-Banner einschalten"}
                    </Button>
                  )}

                  {card.quickAction === "close-solution" && (
                    <Button
                      type="button"
                      size="sm"
                      variant={effectiveState.solutionOpen ? "destructive" : "outline"}
                      disabled={!effectiveState.solutionOpen}
                      onClick={() => handleTriageAction("close-solution")}
                      className="h-8 w-full text-xs font-bold"
                    >
                      {effectiveState.solutionOpen
                        ? "Lösungs-Modal schließen"
                        : "Lösungs-Modal ist geschlossen"}
                    </Button>
                  )}

                  {card.quickAction === "reset-session" && (
                    <Button
                      type="button"
                      size="sm"
                      variant={sessionResetArmed ? "destructive" : "outline"}
                      onClick={() => handleTriageAction("reset-session")}
                      className="h-8 w-full gap-1 text-xs font-bold"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>
                        {sessionResetArmed
                          ? "Wirklich alles zurücksetzen?"
                          : "Session sauber zurücksetzen"}
                      </span>
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {safeModuleId === "context-engineering-projekt" && (
              <div className="rounded-2xl border border-brand-lime/40 bg-secondary/35 p-4 text-xs leading-relaxed text-foreground">
                <div className="flex items-center gap-1.5 font-bold text-brand-ink">
                  <AlertTriangle className="h-4 w-4" />
                  <span>L2 Kernbank 2026 Quick-Checks:</span>
                </div>
                <p className="mt-1">
                  Budget: <strong>1.800.000 EUR</strong> · Ist Q1–Q3: <strong>1.260.000 EUR</strong>{" "}
                  (70,0 %) · Abweichung <strong>+25.000 EUR</strong> aus AP-06 · Vault-Lint:{" "}
                  <code>lieferanten-mail-notiz.md</code> (14.04., <strong>6h RTO</strong>) vs.{" "}
                  <code>sla-betriebsmodell.md</code> (01.07., <strong>4h RTO</strong>).
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-3 text-xs text-muted-foreground">
              <span>Schnell-Navigation für Moderation:</span>
              <div className="flex items-center gap-3 font-semibold">
                <a
                  href="#/hub"
                  className="inline-flex items-center gap-1 text-foreground hover:underline"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Workshop-Hub</span>
                </a>
                <a href={vaultHash} className="text-brand-ink hover:underline">
                  Obsidian-Workbench
                </a>
                <a
                  href={beamerHash}
                  onClick={(e) => {
                    e.preventDefault();
                    openBeamerStageWindow(beamerHash);
                  }}
                  className="text-brand-ink hover:underline"
                >
                  Beamer öffnen ↗
                </a>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
