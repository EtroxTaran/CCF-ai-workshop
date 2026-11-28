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
  demoTab: "stages" | "methods" | "layers" | "graph" | "mcp" | "live";
  demoQuestionKey: "q1" | "q2" | "q3" | "q4";
  demoRevealStep: number;
  q4Mutated: boolean;
  overlay: BeamerOverlayState;
  updatedAt: number;
}

export type BeamerSyncAction =
  | "TOGGLE_RUN"
  | "PREV_PHASE"
  | "NEXT_PHASE"
  | "ADD_MIN"
  | "SUB_MIN"
  | "RESET_TIMER"
  | "TOGGLE_THEME"
  | "TOGGLE_BLANK"
  | "TOGGLE_HELP_BANNER"
  | "TEST_GONG"
  | "REQUEST_SYNC";

export type BeamerSyncCommand =
  | { type: "STATE_SNAPSHOT"; state: BeamerSyncState }
  | {
      type: "COMMAND";
      action: BeamerSyncAction;
      payload?: Partial<BeamerSyncState>;
    };

function getSafeStorage(): Storage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function readSharedOverlay(storage: Storage): Partial<BeamerOverlayState> | null {
  try {
    const raw = storage.getItem(STORAGE_OVERLAY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed as Partial<BeamerOverlayState>;
  } catch {
    return null;
  }
}

/**
 * Reads persisted Beamer state for `moduleId` and merges shared organizer overlay fields
 * so switching modules never wipes unit/room/timeSlot/banner customizations.
 */
export function readPersistedBeamerState(moduleId: string): Partial<BeamerSyncState> | null {
  const storage = getSafeStorage();
  if (!storage) return null;

  const safeId = (moduleId || "prompt-werkstatt-tierwelt").trim();
  const sharedOverlay = readSharedOverlay(storage);

  let moduleState: Partial<BeamerSyncState> | null = null;
  try {
    const raw = storage.getItem(`${STORAGE_STATE_PREFIX}${safeId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object") {
        moduleState = parsed as Partial<BeamerSyncState>;
      }
    }
  } catch {
    moduleState = null;
  }

  if (!moduleState && !sharedOverlay) return null;

  if (!moduleState) {
    return sharedOverlay
      ? {
          moduleId: safeId,
          overlay: {
            unitLabel: sharedOverlay.unitLabel ?? "",
            timeSlot: sharedOverlay.timeSlot ?? "",
            outroBanner: sharedOverlay.outroBanner ?? "",
            organizerNote: sharedOverlay.organizerNote ?? "",
            roomHint: sharedOverlay.roomHint ?? "",
            durationPresetMin: sharedOverlay.durationPresetMin ?? null,
          },
        }
      : null;
  }

  if (!sharedOverlay) {
    return moduleState;
  }

  return {
    ...moduleState,
    overlay: {
      unitLabel: sharedOverlay.unitLabel ?? moduleState.overlay?.unitLabel ?? "",
      timeSlot: sharedOverlay.timeSlot ?? moduleState.overlay?.timeSlot ?? "",
      outroBanner: sharedOverlay.outroBanner ?? moduleState.overlay?.outroBanner ?? "",
      organizerNote: sharedOverlay.organizerNote ?? moduleState.overlay?.organizerNote ?? "",
      roomHint: sharedOverlay.roomHint ?? moduleState.overlay?.roomHint ?? "",
      durationPresetMin:
        sharedOverlay.durationPresetMin !== undefined
          ? sharedOverlay.durationPresetMin
          : (moduleState.overlay?.durationPresetMin ?? null),
    },
  };
}

/**
 * Persists module-specific Beamer state and updates the shared organizer overlay store independently
 * so switching modules preserves shared room/unit/banner metadata.
 */
export function writePersistedBeamerState(moduleId: string, state: BeamerSyncState): void {
  const storage = getSafeStorage();
  if (!storage) return;

  const safeId = (moduleId || state.moduleId || "prompt-werkstatt-tierwelt").trim();
  try {
    storage.setItem(`${STORAGE_STATE_PREFIX}${safeId}`, JSON.stringify(state));
    if (state.overlay) {
      const existing = readSharedOverlay(storage) || {};
      const mergedOverlay: BeamerOverlayState = {
        unitLabel: state.overlay.unitLabel ?? existing.unitLabel ?? "",
        timeSlot: state.overlay.timeSlot ?? existing.timeSlot ?? "",
        outroBanner: state.overlay.outroBanner ?? existing.outroBanner ?? "",
        organizerNote: state.overlay.organizerNote ?? existing.organizerNote ?? "",
        roomHint: state.overlay.roomHint ?? existing.roomHint ?? "",
        durationPresetMin:
          state.overlay.durationPresetMin !== undefined
            ? state.overlay.durationPresetMin
            : (existing.durationPresetMin ?? null),
      };
      storage.setItem(STORAGE_OVERLAY_KEY, JSON.stringify(mergedOverlay));
    }
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export interface BeamerChannelHandle {
  post: (msg: BeamerSyncCommand) => void;
  close: () => void;
}

/**
 * Creates a cross-tab Beamer <-> Presenter Console channel backed by `BroadcastChannel`
 * with automatic fallback to `window.storage` events when `BroadcastChannel` is unavailable.
 */
export function createBeamerChannel(
  onMessage: (msg: BeamerSyncCommand) => void
): BeamerChannelHandle {
  let closed = false;
  let bc: BroadcastChannel | null = null;
  const senderNonce = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const safeDeliver = (msg: unknown) => {
    if (closed || !msg || typeof msg !== "object") return;
    const candidate = msg as { type?: string };
    if (candidate.type === "STATE_SNAPSHOT" || candidate.type === "COMMAND") {
      onMessage(msg as BeamerSyncCommand);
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
        msg?: BeamerSyncCommand;
      };
      if (parsed.sender === senderNonce) return;
      safeDeliver(parsed.msg);
    } catch {
      // ignore malformed relay payload
    }
  };

  if (!bc && typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return {
    post(msg: BeamerSyncCommand) {
      if (closed) return;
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
            JSON.stringify({ sender: senderNonce, ts: Date.now(), msg })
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
