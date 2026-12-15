export const BROADCAST_CHANNEL_NAME = "v7-ccf-beamer-sync-v1";

const STORAGE_STATE_PREFIX = "v7-ccf-beamer-state-v1:";
const STORAGE_OVERLAY_KEY = "v7-ccf-beamer-overlay-v1";
const STORAGE_RELAY_KEY = "v7-ccf-beamer-sync-relay-v1";

export interface BeamerOverlayState {
  unitLabel: string;
  timeSlot: string;
  outroBanner: string;
  organizerNote: string;
  roomHint: string;
  durationPresetMin: number | null;
}

export interface BeamerSyncState {
  moduleId: string;
  stageMode: "warmup" | "stage" | "demo" | "qr" | "outro";
  phaseIdx: number;
  secondsLeft: number;
  overtimeSeconds: number;
  running: boolean;
  darkBeamer: boolean;
  blankScreen: boolean;
  helpBannerVisible: boolean;
  audioMuted: boolean;
  solutionOpen: boolean;
  qrMode: "online" | "local";
  qrView?: "qr" | "overview";
  qrModeExplicit?: boolean;
  selectedLanUrl?: string;
  customLanUrl?: string;
  warmupRoundIdx: number;
  warmupRevealed: Record<number, boolean>;
  demoTab: "stages" | "methods" | "layers" | "graph" | "mcp" | "live";
  demoQuestionKey: "q1" | "q2" | "q3" | "q4";
  demoRevealStep: number;
  q4Mutated: boolean;
  spotlightMethodIdx: number;
  methodSpotlightRevealed: boolean;
  layerRevealCount: number;
  mcpMode: "search" | "verify";
  mcpTriggerPulse: number;
  graphWalkIdx: number | null;
  overlay: BeamerOverlayState;
  updatedAt: number;
}

export const STORY_STEP_ORDER: BeamerSyncState["stageMode"][] = [
  "qr",
  "warmup",
  "demo",
  "stage",
  "outro",
];

export type WarmupSyncAction =
  | { type: "SET_ROUND"; roundIdx: number }
  | { type: "TOGGLE_STATEMENT"; idx: number }
  | { type: "REVEAL_ALL"; count: number }
  | { type: "RESET" };

export type DemoSyncAction =
  | { type: "ADVANCE" }
  | { type: "RETREAT" }
  | { type: "SET_METHOD"; idx: number }
  | { type: "TOGGLE_METHOD_REVEAL" }
  | { type: "SET_LAYER_COUNT"; count: number }
  | { type: "MCP_TRIGGER" }
  | { type: "SET_MCP_MODE"; mode: "search" | "verify" }
  | { type: "GRAPH_STEP"; idx: number | null };

export type BeamerSyncAction =
  | "TOGGLE_RUN"
  | "PREV_PHASE"
  | "NEXT_PHASE"
  | "STEP_NEXT"
  | "STEP_PREV"
  | "ADD_MIN"
  | "SUB_MIN"
  | "RESET_TIMER"
  | "TOGGLE_THEME"
  | "TOGGLE_BLANK"
  | "TOGGLE_HELP_BANNER"
  | "TOGGLE_MUTE"
  | "TOGGLE_SOLUTION"
  | "SET_QR_MODE"
  | "SET_QR_VIEW"
  | "SET_LAN_URL"
  | "SET_DURATION_PRESET"
  | "RESET_SESSION"
  | "WARMUP_ACTION"
  | "DEMO_ACTION"
  | "PATCH_STATE"
  | "SWITCH_MODULE"
  | "TEST_GONG"
  | "REQUEST_SYNC";

export type BeamerSyncCommand =
  | { type: "STATE_SNAPSHOT"; state: BeamerSyncState }
  | {
      type: "COMMAND";
      action: Exclude<BeamerSyncAction, "REQUEST_SYNC">;
      payload?: Partial<BeamerSyncState>;
      warmupAction?: WarmupSyncAction;
      demoAction?: DemoSyncAction;
    }
  | { type: "COMMAND"; action: "REQUEST_SYNC" };

interface SharedRoomPrefs {
  roomHint?: string;
  organizerNote?: string;
  durationPresetMin?: number | null;
  audioMuted?: boolean;
  qrMode?: "online" | "local";
  qrModeExplicit?: boolean;
  selectedLanUrl?: string;
  customLanUrl?: string;
}

let lastWrittenSharedJson: string | null = null;

function getSafeStorage(): Storage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function readSharedRoomPrefs(storage: Storage): SharedRoomPrefs | null {
  try {
    const raw = storage.getItem(STORAGE_OVERLAY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed as SharedRoomPrefs;
  } catch {
    return null;
  }
}

function sanitizePersistedModuleState(
  moduleState: Partial<BeamerSyncState>
): Partial<BeamerSyncState> {
  const sanitizedOverlay = moduleState.overlay
    ? {
        ...moduleState.overlay,
        outroBanner: /72h-Anker|Montagmorgen|Stunde 1 von 10/i.test(
          moduleState.overlay.outroBanner || ""
        )
          ? ""
          : moduleState.overlay.outroBanner,
      }
    : undefined;
  const sanitized: Partial<BeamerSyncState> = {
    ...moduleState,
    ...(sanitizedOverlay ? { overlay: sanitizedOverlay } : {}),
    solutionOpen: false,
    blankScreen: false,
    qrView: moduleState.qrView === "overview" ? "overview" : "qr",
  };
  if (sanitized.secondsLeft === 0 && !sanitized.running) {
    delete sanitized.secondsLeft;
  }
  return sanitized;
}

/**
 * Reads persisted Beamer state for `moduleId` and merges strictly room-wide shared prefs
 * (`roomHint`, `organizerNote`, `durationPresetMin`, `audioMuted`, `qrMode`, `qrModeExplicit`,
 * `selectedLanUrl`, `customLanUrl`). Per-module fields (`unitLabel`, `timeSlot`, `outroBanner`)
 * are strictly scoped to `${STORAGE_STATE_PREFIX}${safeId}` so L1 defaults never leak into L2.
 */
export function readPersistedBeamerState(moduleId: string): Partial<BeamerSyncState> | null {
  const storage = getSafeStorage();
  if (!storage) return null;

  const safeId = (moduleId || "prompt-werkstatt-tierwelt").trim();
  const sharedPrefs = readSharedRoomPrefs(storage);

  let moduleState: Partial<BeamerSyncState> | null = null;
  try {
    const raw = storage.getItem(`${STORAGE_STATE_PREFIX}${safeId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object") {
        moduleState = sanitizePersistedModuleState(parsed as Partial<BeamerSyncState>);
      }
    }
  } catch {
    moduleState = null;
  }

  if (!moduleState && !sharedPrefs) return null;

  if (!moduleState) {
    return sharedPrefs
      ? {
          moduleId: safeId,
          solutionOpen: false,
          blankScreen: false,
          qrView: "qr",
          ...(typeof sharedPrefs.audioMuted === "boolean"
            ? { audioMuted: sharedPrefs.audioMuted }
            : {}),
          ...(sharedPrefs.qrMode ? { qrMode: sharedPrefs.qrMode } : {}),
          ...(typeof sharedPrefs.qrModeExplicit === "boolean"
            ? { qrModeExplicit: sharedPrefs.qrModeExplicit }
            : {}),
          ...(sharedPrefs.selectedLanUrl !== undefined
            ? { selectedLanUrl: sharedPrefs.selectedLanUrl }
            : {}),
          ...(sharedPrefs.customLanUrl !== undefined
            ? { customLanUrl: sharedPrefs.customLanUrl }
            : {}),
          overlay: {
            unitLabel: "",
            timeSlot: "",
            outroBanner: "",
            organizerNote: sharedPrefs.organizerNote ?? "",
            roomHint: sharedPrefs.roomHint ?? "",
            durationPresetMin: sharedPrefs.durationPresetMin ?? null,
          },
        }
      : null;
  }

  if (!sharedPrefs) {
    return moduleState;
  }

  return {
    ...moduleState,
    audioMuted:
      typeof sharedPrefs.audioMuted === "boolean"
        ? sharedPrefs.audioMuted
        : moduleState.audioMuted,
    qrMode: sharedPrefs.qrMode ?? moduleState.qrMode,
    qrModeExplicit:
      typeof sharedPrefs.qrModeExplicit === "boolean"
        ? sharedPrefs.qrModeExplicit
        : moduleState.qrModeExplicit,
    selectedLanUrl:
      sharedPrefs.selectedLanUrl !== undefined
        ? sharedPrefs.selectedLanUrl
        : moduleState.selectedLanUrl,
    customLanUrl:
      sharedPrefs.customLanUrl !== undefined
        ? sharedPrefs.customLanUrl
        : moduleState.customLanUrl,
    overlay: {
      unitLabel: moduleState.overlay?.unitLabel ?? "",
      timeSlot: moduleState.overlay?.timeSlot ?? "",
      outroBanner: moduleState.overlay?.outroBanner ?? "",
      organizerNote:
        sharedPrefs.organizerNote !== undefined
          ? sharedPrefs.organizerNote
          : (moduleState.overlay?.organizerNote ?? ""),
      roomHint:
        sharedPrefs.roomHint !== undefined
          ? sharedPrefs.roomHint
          : (moduleState.overlay?.roomHint ?? ""),
      durationPresetMin:
        sharedPrefs.durationPresetMin !== undefined
          ? sharedPrefs.durationPresetMin
          : (moduleState.overlay?.durationPresetMin ?? null),
    },
  };
}

/**
 * Persists module-specific Beamer state under `${STORAGE_STATE_PREFIX}${safeId}` and updates
 * room-wide shared prefs in `STORAGE_OVERLAY_KEY` only when those shared fields actually change.
 */
export function writePersistedBeamerState(
  moduleId: string,
  state: BeamerSyncState,
  options?: { skipShared?: boolean }
): void {
  const storage = getSafeStorage();
  if (!storage) return;

  const safeId = (moduleId || state.moduleId || "prompt-werkstatt-tierwelt").trim();
  try {
    const persistedSnapshot: BeamerSyncState = {
      ...state,
      solutionOpen: false,
      blankScreen: false,
      qrView: state.qrView === "overview" ? "overview" : "qr",
    };
    storage.setItem(`${STORAGE_STATE_PREFIX}${safeId}`, JSON.stringify(persistedSnapshot));
    if (!options?.skipShared) {
      const nextShared: SharedRoomPrefs = {
        roomHint: state.overlay?.roomHint ?? "",
        organizerNote: state.overlay?.organizerNote ?? "",
        durationPresetMin: state.overlay?.durationPresetMin ?? null,
        audioMuted: state.audioMuted,
        qrMode: state.qrMode,
        qrModeExplicit: Boolean(state.qrModeExplicit),
        selectedLanUrl: state.selectedLanUrl ?? "",
        customLanUrl: state.customLanUrl ?? "",
      };
      const serialized = JSON.stringify(nextShared);
      if (serialized !== lastWrittenSharedJson) {
        const currentRaw = storage.getItem(STORAGE_OVERLAY_KEY);
        if (currentRaw !== serialized) {
          storage.setItem(STORAGE_OVERLAY_KEY, serialized);
        }
        lastWrittenSharedJson = serialized;
      }
    }
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

/**
 * Clears persisted Beamer state for `moduleId` (and optionally all modules + shared room prefs
 * when resetting the whole session).
 */
export function clearPersistedBeamerState(
  moduleId: string,
  resetSharedRoomPrefs = false
): void {
  const storage = getSafeStorage();
  if (!storage) return;

  const safeId = (moduleId || "prompt-werkstatt-tierwelt").trim();
  try {
    storage.removeItem(`${STORAGE_STATE_PREFIX}${safeId}`);
    if (resetSharedRoomPrefs) {
      storage.removeItem(STORAGE_OVERLAY_KEY);
      lastWrittenSharedJson = null;
      const keysToRemove: string[] = [];
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key && key.startsWith(STORAGE_STATE_PREFIX)) {
          keysToRemove.push(key);
        }
      }
      for (const key of keysToRemove) {
        storage.removeItem(key);
      }
    }
  } catch {
    // ignore storage errors
  }
}

export interface BeamerChannelHandle {
  post: (msg: BeamerSyncCommand) => void;
  close: () => void;
}

/**
 * Creates a cross-tab Beamer <-> Presenter Console channel backed by `BroadcastChannel`
 * with unconditional `window.storage` relay fallback and message deduplication.
 */
export function createBeamerChannel(
  onMessage: (msg: BeamerSyncCommand) => void
): BeamerChannelHandle {
  let closed = false;
  let bc: BroadcastChannel | null = null;
  let msgSeq = 0;
  const senderNonce = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const seenMsgIds = new Set<string>();

  const markSeen = (id: string): boolean => {
    if (seenMsgIds.has(id)) return true;
    seenMsgIds.add(id);
    if (seenMsgIds.size > 200) {
      const first = seenMsgIds.values().next().value;
      if (first) seenMsgIds.delete(first);
    }
    return false;
  };

  const safeDeliver = (raw: unknown) => {
    if (closed || !raw || typeof raw !== "object") return;
    const candidate = raw as {
      type?: string;
      msgId?: string;
      sender?: string;
      msg?: BeamerSyncCommand;
    };
    if (candidate.msg && candidate.msgId) {
      if (candidate.sender === senderNonce || markSeen(candidate.msgId)) return;
      safeDeliver(candidate.msg);
      return;
    }
    if (candidate.type === "STATE_SNAPSHOT" || candidate.type === "COMMAND") {
      onMessage(raw as BeamerSyncCommand);
    }
  };

  if (typeof BroadcastChannel !== "undefined") {
    try {
      bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.onmessage = (event: MessageEvent) => {
        safeDeliver(event.data);
      };
    } catch {
      bc = null;
    }
  }

  const handleStorage = (event: StorageEvent) => {
    if (closed || event.key !== STORAGE_RELAY_KEY || !event.newValue) return;
    try {
      const parsed = JSON.parse(event.newValue) as {
        sender?: string;
        msgId?: string;
        msg?: BeamerSyncCommand;
      };
      if (parsed.sender === senderNonce) return;
      if (parsed.msgId && markSeen(parsed.msgId)) return;
      safeDeliver(parsed.msg);
    } catch {
      // ignore malformed relay payload
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return {
    post(msg: BeamerSyncCommand) {
      if (closed) return;
      const msgId = `${senderNonce}-${++msgSeq}`;
      if (bc) {
        try {
          bc.postMessage(msg);
          return;
        } catch {
          // fall through to storage relay
        }
      }
      const storage = getSafeStorage();
      if (storage) {
        try {
          storage.setItem(
            STORAGE_RELAY_KEY,
            JSON.stringify({ sender: senderNonce, msgId, ts: Date.now(), msg })
          );
        } catch {
          // ignore storage errors
        }
      }
    },
    close() {
      closed = true;
      if (bc) {
        try {
          bc.close();
        } catch {
          // ignore close errors
        }
        bc = null;
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", handleStorage);
      }
    },
  };
}

// =============================================================================
// Integrated virtual7 Master Web-Presentation Sync (#/slides <-> #/beamer-presenter)
// =============================================================================

export type SlidesFormatId = "kompakt" | "standard" | "halbtag";

export interface SlidesSessionOverlay {
  teamOrArea: string;
  eventDate: string;
  moderation: string;
  pauseUntilTime: string;
  localToolsNote: string;
  policyLinkOrNote: string;
  contactPerson: string;
}

export interface SlidesSyncState {
  format: SlidesFormatId;
  slideId: string;
  includeReserve: boolean;
  includeFramework: boolean;
  r3Unlocked: boolean;
  blankScreen: boolean;
  darkMode: boolean;
  showDurationHints: boolean;
  updatedAt: number;
}

export type SlidesRelayMessage =
  | { type: "request-sync"; moduleId: string; from: "slides" | "presenter" }
  | { type: "state"; moduleId: string; state: SlidesSyncState; from: "slides" | "presenter" }
  | { type: "overlay"; overlay: SlidesSessionOverlay; from: "slides" | "presenter" };

const SLIDES_CHANNEL_NAME = "v7-slides-sync-v1";
const SLIDES_RELAY_KEY = "v7-slides-relay-v1";
const SLIDES_OVERLAY_KEY = "v7-slides-overlay-v1";
const SLIDES_STATE_PREFIX = "v7-slides-state-v1:";

export const DEFAULT_SLIDES_OVERLAY: SlidesSessionOverlay = {
  teamOrArea: "Team / Bereich",
  eventDate: "Datum",
  moderation: "Moderation · virtual7",
  pauseUntilTime: "HH:MM",
  localToolsNote:
    "Nutzt die im Team freigegebenen KI-Werkzeuge (z. B. Web-Chat, interne KI-Plattform, IDE oder das eingebaute Browser-Labor in 4.4).",
  policyLinkOrNote:
    "Keine echten Kunden-, Personen- oder vertraulichen Projektdaten in öffentliche Werkzeuge eingeben — die Workshop-Daten sind 100 % sicher.",
  contactPerson: "Moderation heute vor Ort · bei Fragen im Anschluss an das Team wenden",
};

export const DEFAULT_SLIDES_SYNC_STATE: SlidesSyncState = {
  format: "standard",
  slideId: "01",
  includeReserve: false,
  includeFramework: false,
  r3Unlocked: false,
  blankScreen: false,
  darkMode: false,
  showDurationHints: true,
  updatedAt: 0,
};

export function readSlidesOverlay(): SlidesSessionOverlay {
  const storage = getSafeStorage();
  if (!storage) return { ...DEFAULT_SLIDES_OVERLAY };
  try {
    const raw = storage.getItem(SLIDES_OVERLAY_KEY);
    if (!raw) return { ...DEFAULT_SLIDES_OVERLAY };
    const parsed = JSON.parse(raw) as Partial<SlidesSessionOverlay>;
    return {
      ...DEFAULT_SLIDES_OVERLAY,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_SLIDES_OVERLAY };
  }
}

export function writeSlidesOverlay(overlay: SlidesSessionOverlay): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(SLIDES_OVERLAY_KEY, JSON.stringify(overlay));
  } catch {
    // ignore storage errors
  }
}

export function readSlidesSyncState(moduleId: string): SlidesSyncState {
  const storage = getSafeStorage();
  if (!storage) return { ...DEFAULT_SLIDES_SYNC_STATE };
  try {
    const raw = storage.getItem(`${SLIDES_STATE_PREFIX}${moduleId}`);
    if (!raw) return { ...DEFAULT_SLIDES_SYNC_STATE };
    const parsed = JSON.parse(raw) as Partial<SlidesSyncState>;
    return {
      ...DEFAULT_SLIDES_SYNC_STATE,
      ...parsed,
      format:
        parsed.format === "kompakt" ||
        parsed.format === "standard" ||
        parsed.format === "halbtag"
          ? parsed.format
          : "standard",
      slideId: typeof parsed.slideId === "string" && parsed.slideId ? parsed.slideId : "01",
    };
  } catch {
    return { ...DEFAULT_SLIDES_SYNC_STATE };
  }
}

export function writeSlidesSyncState(moduleId: string, state: SlidesSyncState): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(`${SLIDES_STATE_PREFIX}${moduleId}`, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function createSlidesChannel(onMessage: (msg: SlidesRelayMessage) => void): {
  post: (msg: SlidesRelayMessage) => void;
  close: () => void;
} {
  let closed = false;
  let channel: BroadcastChannel | null = null;
  let msgSeq = 0;
  const senderNonce = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const seenMsgIds = new Set<string>();

  const markSeen = (id: string): boolean => {
    if (seenMsgIds.has(id)) return true;
    seenMsgIds.add(id);
    if (seenMsgIds.size > 200) {
      const first = seenMsgIds.values().next().value;
      if (first) seenMsgIds.delete(first);
    }
    return false;
  };

  const safeDeliver = (raw: unknown) => {
    if (closed || !raw || typeof raw !== "object") return;
    const candidate = raw as {
      type?: string;
      msgId?: string;
      sender?: string;
      msg?: SlidesRelayMessage;
    };
    if (candidate.msg && candidate.msgId) {
      if (candidate.sender === senderNonce || markSeen(candidate.msgId)) return;
      safeDeliver(candidate.msg);
      return;
    }
    if (candidate.sender === senderNonce) return;
    if (candidate.msgId && markSeen(candidate.msgId)) return;
    if ("type" in candidate && candidate.type) {
      onMessage(raw as SlidesRelayMessage);
    }
  };

  if (typeof BroadcastChannel !== "undefined") {
    try {
      channel = new BroadcastChannel(SLIDES_CHANNEL_NAME);
      channel.onmessage = (ev) => {
        safeDeliver(ev.data);
      };
    } catch {
      channel = null;
    }
  }

  const onStorage = (ev: StorageEvent) => {
    if (closed || ev.key !== SLIDES_RELAY_KEY || !ev.newValue) return;
    try {
      const parsed = JSON.parse(eventData(ev.newValue));
      safeDeliver(parsed);
    } catch {
      // ignore parse failures
    }
  };

  function eventData(val: string): string {
    return val;
  }

  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }

  return {
    post: (msg: SlidesRelayMessage) => {
      if (closed) return;
      const msgId = `${senderNonce}-${++msgSeq}`;
      const envelope = { sender: senderNonce, msgId, ts: Date.now(), msg };
      if (channel) {
        try {
          channel.postMessage(envelope);
        } catch {
          // ignore
        }
      }
      const storage = getSafeStorage();
      if (storage) {
        try {
          storage.setItem(SLIDES_RELAY_KEY, JSON.stringify(envelope));
        } catch {
          // ignore
        }
      }
    },
    close: () => {
      closed = true;
      if (channel) {
        try {
          channel.close();
        } catch {
          // ignore
        }
        channel = null;
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", onStorage);
      }
    },
  };
}
