import { useEffect, useMemo, useRef, useState } from "react";

export interface WebMcpClient {
  requestUserInteraction?: (
    callback: () => Promise<unknown> | unknown
  ) => Promise<unknown>;
}

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema?: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
    idempotentHint?: boolean;
  };
  execute: (
    args: Record<string, unknown>,
    client?: WebMcpClient
  ) => unknown | Promise<unknown>;
}

export interface WebMcpToolSnapshot {
  name: string;
  description: string;
  inputSchema?: Record<string, unknown>;
  readOnlyHint: boolean;
  registeredNatively: boolean;
}

const REGISTRY_CHANGE_EVENT = "v7-webmcp-registry-change";
const activeToolMap = new Map<
  string,
  { def: WebMcpToolDefinition; registeredNatively: boolean }
>();

export function getNativeModelContext(): WebMcpModelContext | null {
  if (typeof window === "undefined") return null;
  if (typeof document !== "undefined" && document.modelContext) {
    return document.modelContext;
  }
  if (typeof navigator !== "undefined" && navigator.modelContext) {
    return navigator.modelContext;
  }
  return null;
}

export function isWebMcpSupported(): boolean {
  return Boolean(getNativeModelContext());
}

function notifyRegistryChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(REGISTRY_CHANGE_EVENT));
  }
}

export function listRegisteredWebMcpTools(): WebMcpToolSnapshot[] {
  return Array.from(activeToolMap.values()).map(({ def, registeredNatively }) => ({
    name: def.name,
    description: def.description,
    inputSchema: def.inputSchema,
    readOnlyHint: Boolean(def.annotations?.readOnlyHint),
    registeredNatively,
  }));
}

export async function invokeRegisteredWebMcpTool(
  name: string,
  args: Record<string, unknown> = {}
): Promise<unknown> {
  const entry = activeToolMap.get(name);
  if (!entry) {
    throw new Error(`WebMCP tool "${name}" ist aktuell nicht registriert.`);
  }
  return entry.def.execute(args);
}

export function useWebMcpTool(tool: WebMcpToolDefinition, enabled = true): void {
  const toolRef = useRef(tool);
  toolRef.current = tool;

  const schemaKey = useMemo(
    () => JSON.stringify(tool.inputSchema || {}),
    [tool.inputSchema]
  );

  useEffect(() => {
    if (!enabled) return;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const wrappedDef: WebMcpToolDefinition = {
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
      annotations: tool.annotations,
      execute: (args, client) => toolRef.current.execute(args, client),
    };

    const ctx = getNativeModelContext();
    let registeredNatively = false;

    if (ctx && typeof ctx.registerTool === "function") {
      try {
        ctx.registerTool(wrappedDef, controller ? { signal: controller.signal } : undefined);
        registeredNatively = true;
      } catch {
        registeredNatively = false;
      }
    }

    activeToolMap.set(tool.name, { def: wrappedDef, registeredNatively });
    notifyRegistryChange();

    return () => {
      controller?.abort();
      if (ctx && typeof ctx.unregisterTool === "function") {
        try {
          ctx.unregisterTool(tool.name);
        } catch {
          // Ignore teardown errors on browsers using AbortController
        }
      }
      const existing = activeToolMap.get(tool.name);
      if (existing?.def === wrappedDef) {
        activeToolMap.delete(tool.name);
        notifyRegistryChange();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, tool.name, tool.description, schemaKey]);
}

export function useWebMcpRegistrySnapshot(): {
  nativeSupported: boolean;
  tools: WebMcpToolSnapshot[];
} {
  const [tools, setTools] = useState<WebMcpToolSnapshot[]>(listRegisteredWebMcpTools);

  useEffect(() => {
    const sync = () => setTools(listRegisteredWebMcpTools());
    sync();
    window.addEventListener(REGISTRY_CHANGE_EVENT, sync);
    return () => window.removeEventListener(REGISTRY_CHANGE_EVENT, sync);
  }, []);

  return {
    nativeSupported: isWebMcpSupported(),
    tools,
  };
}
