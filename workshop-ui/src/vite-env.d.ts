/// <reference types="vite/client" />
import "react";

declare global {
  const __GUIDE_WEBP_FILES__: string[];
  const __AUDIO_GUIDE_FILES__: string[];

  interface WebMcpClient {
    requestUserInteraction?: (callback: () => Promise<unknown> | unknown) => Promise<unknown>;
  }

  interface WebMcpModelContextTool {
    name: string;
    description: string;
    inputSchema?: Record<string, unknown>;
    annotations?: {
      readOnlyHint?: boolean;
      idempotentHint?: boolean;
    };
    execute: (args: Record<string, unknown>, client?: WebMcpClient) => unknown | Promise<unknown>;
  }

  interface WebMcpModelContext {
    registerTool?: (
      tool: WebMcpModelContextTool,
      options?: { signal?: AbortSignal }
    ) => void;
    unregisterTool?: (name: string) => void;
    provideContext?: (context: { tools: WebMcpModelContextTool[] }) => void;
    clearContext?: () => void;
  }

  interface Document {
    modelContext?: WebMcpModelContext;
  }
  interface Navigator {
    modelContext?: WebMcpModelContext;
  }
}

declare module "react" {
  interface HTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
    toolparamdescription?: string;
    toolautosubmit?: string | boolean;
  }
}

export {};
