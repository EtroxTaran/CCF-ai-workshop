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
  durationPreset?: "self" | number;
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
    if (
      parsed.durationPreset === "self" ||
      (typeof parsed.durationPreset === "number" &&
        Number.isFinite(parsed.durationPreset) &&
        parsed.durationPreset > 0)
    ) {
      prefs.durationPreset = parsed.durationPreset;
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
    if (
      patch.durationPreset === "self" ||
      (typeof patch.durationPreset === "number" &&
        Number.isFinite(patch.durationPreset) &&
        patch.durationPreset > 0)
    ) {
      next.durationPreset = patch.durationPreset;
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
