import type {
  CorpusSearchIndex,
  ModuleCatalog,
  ToolMode,
  WorkshopDataset,
} from "@/types/workshop";

const catalogCache: { current: ModuleCatalog | null } = { current: null };
const dataCache = new Map<string, WorkshopDataset>();
const indexCache = new Map<string, CorpusSearchIndex>();

export const DEFAULT_MODULE_ID = "prompt-werkstatt-tierwelt";
export const GLOBAL_WORKSHOP_PREFS_KEY = "v7-ccf-workshop-global-prefs-v1";

export interface GlobalWorkshopPrefs {
  toolMode?: ToolMode;
}

const VALID_TOOL_MODES = new Set<ToolMode>(["web", "desktop", "ide", "agent"]);

export function readGlobalWorkshopPrefs(): GlobalWorkshopPrefs {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(GLOBAL_WORKSHOP_PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const prefs: GlobalWorkshopPrefs = {};
    if (typeof parsed.toolMode === "string" && VALID_TOOL_MODES.has(parsed.toolMode as ToolMode)) {
      prefs.toolMode = parsed.toolMode as ToolMode;
    }
    return prefs;
  } catch {
    return {};
  }
}

export function writeGlobalWorkshopPrefs(patch: GlobalWorkshopPrefs): void {
  if (typeof window === "undefined") return;
  try {
    const current = readGlobalWorkshopPrefs();
    const next: GlobalWorkshopPrefs = { ...current };
    if (patch.toolMode && VALID_TOOL_MODES.has(patch.toolMode)) {
      next.toolMode = patch.toolMode;
    }
    window.localStorage.setItem(GLOBAL_WORKSHOP_PREFS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota/privacy mode errors
  }
}

export async function fetchCatalog(): Promise<ModuleCatalog> {
  if (catalogCache.current) return catalogCache.current;
  const resp = await fetch("./modules/catalog.json");
  if (!resp.ok) {
    throw new Error(`Modul-Katalog konnte nicht geladen werden (HTTP ${resp.status}).`);
  }
  const parsed = (await resp.json()) as ModuleCatalog;
  catalogCache.current = parsed;
  return parsed;
}

export async function fetchModuleData(moduleId: string = DEFAULT_MODULE_ID): Promise<WorkshopDataset> {
  const safeId = moduleId || DEFAULT_MODULE_ID;
  const existing = dataCache.get(safeId);
  if (existing) return existing;

  const resp = await fetch(`./modules/${encodeURIComponent(safeId)}/data.json`);
  if (!resp.ok) {
    throw new Error(`Modul „${safeId}“ nicht gefunden (HTTP ${resp.status}).`);
  }
  const parsed = (await resp.json()) as WorkshopDataset;
  dataCache.set(safeId, parsed);
  return parsed;
}

export async function fetchModuleSearchIndex(
  moduleId: string = DEFAULT_MODULE_ID
): Promise<CorpusSearchIndex> {
  const safeId = moduleId || DEFAULT_MODULE_ID;
  const existing = indexCache.get(safeId);
  if (existing) return existing;

  const resp = await fetch(`./modules/${encodeURIComponent(safeId)}/searchIndex.json`);
  if (!resp.ok) {
    throw new Error(`Suchindex für „${safeId}“ konnte nicht geladen werden (HTTP ${resp.status}).`);
  }
  const parsed = (await resp.json()) as CorpusSearchIndex;
  indexCache.set(safeId, parsed);
  return parsed;
}

export function moduleStorageKeys(moduleId: string) {
  const safeId = moduleId || DEFAULT_MODULE_ID;
  return {
    storageKey:
      safeId === DEFAULT_MODULE_ID
        ? "v7-ccf-workshop-state-v3"
        : `v7-workshop:${safeId}:state-v1`,
    sessionKey:
      safeId === DEFAULT_MODULE_ID
        ? "v7-ccf-workshop-session-v2"
        : `v7-workshop:${safeId}:session-v1`,
    tourKey: "v7-ccf-tour-seen-v1",
  };
}

export interface ModuleProgressSummary {
  statusLabel: string;
  progressValue: number;
  started: boolean;
}

export function readModuleProgressPct(moduleId: string, totalChecklist = 6): number {
  if (typeof window === "undefined") return 0;
  try {
    const { storageKey } = moduleStorageKeys(moduleId);
    const raw = localStorage.getItem(storageKey);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as {
      checked?: Record<string, boolean>;
      gates?: Record<string, boolean>;
    };
    const gateMap = parsed?.gates || parsed?.checked || {};
    const doneCount = Object.values(gateMap).filter(Boolean).length;
    return Math.min(100, Math.round((doneCount / Math.max(totalChecklist, 1)) * 100));
  } catch {
    return 0;
  }
}

export function readModuleProgressSummary(
  moduleId: string,
  totalChecklist = 6
): ModuleProgressSummary {
  if (typeof window === "undefined") {
    return { statusLabel: "Noch nicht gestartet", progressValue: 0, started: false };
  }
  try {
    const { storageKey } = moduleStorageKeys(moduleId);
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      return { statusLabel: "Noch nicht gestartet", progressValue: 0, started: false };
    }
    const parsed = JSON.parse(raw) as {
      lastStep?: string;
      setupConfirmed?: boolean;
      checked?: Record<string, boolean>;
      gates?: Record<string, boolean>;
    };
    const gateMap = parsed?.gates || parsed?.checked || {};
    const doneCount = Object.values(gateMap).filter(Boolean).length;
    const allDone = doneCount >= Math.max(totalChecklist, 1);
    const lastStep = parsed?.lastStep;

    if (allDone) {
      return { statusLabel: "Abgeschlossen", progressValue: 100, started: true };
    }
    if (lastStep === "paths") {
      return {
        statusLabel: "In Arbeit · Schritt 04 erreicht",
        progressValue: Math.max(80, Math.round((doneCount / Math.max(totalChecklist, 1)) * 100)),
        started: true,
      };
    }
    if (lastStep === "stages") {
      return {
        statusLabel: "In Arbeit · Schritt 03 erreicht",
        progressValue: Math.max(60, Math.round((doneCount / Math.max(totalChecklist, 1)) * 100)),
        started: true,
      };
    }
    if (lastStep === "methods") {
      return {
        statusLabel: "In Arbeit · Schritt 02 erreicht",
        progressValue: Math.max(35, Math.round((doneCount / Math.max(totalChecklist, 1)) * 100)),
        started: true,
      };
    }
    if (doneCount > 0 || parsed?.setupConfirmed || lastStep === "start") {
      return {
        statusLabel: "Gestartet · Schritt 01",
        progressValue: Math.max(15, Math.round((doneCount / Math.max(totalChecklist, 1)) * 100)),
        started: true,
      };
    }
    return { statusLabel: "Noch nicht gestartet", progressValue: 0, started: false };
  } catch {
    return { statusLabel: "Noch nicht gestartet", progressValue: 0, started: false };
  }
}
