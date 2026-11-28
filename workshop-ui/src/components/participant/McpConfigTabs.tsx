import { FileCode2 } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { McpConfigSet, ToolMode } from "@/types/workshop";

export interface McpConfigTabsProps {
  mcpConfigs: McpConfigSet;
  stageFolders: { stufe1: string; stufe2: string; stufe3: string };
  toolMode: ToolMode;
  isSyntheticData: boolean;
}

export function McpConfigTabs({
  mcpConfigs,
  stageFolders,
  toolMode,
  isSyntheticData,
}: McpConfigTabsProps) {
  const configs = [
    {
      id: "claude",
      kind: "repo" as const,
      path: `.mcp.json (im Root & ${stageFolders.stufe3})`,
      code: mcpConfigs.claudeCode,
    },
    {
      id: "claudeDesktop",
      kind: "user-placeholder" as const,
      path: "%APPDATA%\\Claude\\claude_desktop_config.json (Win) · ~/Library/Application Support/Claude/claude_desktop_config.json (macOS) · ~/.config/Claude/claude_desktop_config.json (Linux)",
      code: mcpConfigs.claudeDesktop || mcpConfigs.claudeCode,
    },
    {
      id: "opencode",
      kind: "repo" as const,
      path: `opencode.json (Root, ${stageFolders.stufe3} oder ~/.config/opencode/opencode.json)`,
      code: mcpConfigs.openCode,
    },
    {
      id: "gemini",
      kind: "repo" as const,
      path: `.gemini/settings.json (Root, ${stageFolders.stufe3} oder ~/.gemini/settings.json)`,
      code: mcpConfigs.geminiCli,
    },
    {
      id: "antigravity",
      kind: "user-placeholder" as const,
      path: "~/.gemini/config/mcp_config.json (UI: Additional Options (...) > MCP Servers)",
      code: mcpConfigs.antigravity || mcpConfigs.claudeCode,
    },
    {
      id: "codex",
      kind: "repo" as const,
      path: `.codex/config.toml (Root, ${stageFolders.stufe3} oder ~/.codex/config.toml)`,
      code: mcpConfigs.codex,
    },
    {
      id: "vscode",
      kind: "repo" as const,
      path: `.vscode/mcp.json (im Root & ${stageFolders.stufe3})`,
      code: mcpConfigs.vscode,
    },
    {
      id: "cursor",
      kind: "repo" as const,
      path: `.cursor/mcp.json (Root, ${stageFolders.stufe3} oder ~/.cursor/mcp.json)`,
      code: mcpConfigs.cursor,
    },
    {
      id: "windsurf",
      kind: "user-placeholder" as const,
      path: "~/.codeium/windsurf/mcp_config.json",
      code: mcpConfigs.windsurf || mcpConfigs.claudeCode,
    },
    {
      id: "setup",
      kind: "setup" as const,
      path: "Terminal (schreibt absolute Pfade sicher in User-Config für alle 9 Clients)",
      code: `${mcpConfigs.setupCommand}\n# Produktiv schreiben:\n${mcpConfigs.applyUserCommand}`,
    },
  ];

  const defaultClient =
    toolMode === "ide" ? "vscode" : toolMode === "desktop" ? "claudeDesktop" : "claude";

  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <FileCode2 className="h-4 w-4 shrink-0 text-brand-ink" />
          <h3 className="font-display text-base font-bold text-foreground">
            Lokaler MCP-Server für 9 Clients
          </h3>
        </div>
        {toolMode !== "agent" && toolMode !== "ide" && (
          <Badge variant="outline" className="text-[10px]">
            Für Cloud-/Web-Chats nicht nötig
          </Badge>
        )}
      </div>

      <div className="space-y-1 rounded-xl border border-brand-lime/40 bg-secondary/25 p-3 text-xs text-muted-foreground">
        <div className="font-semibold text-foreground">
          Hinweis zu Cloud-Hubs vs. lokalem stdio-MCP
        </div>
        <p>
          Cloud-Hubs wie <strong>Langdock</strong>, <strong>ChatGPT Web</strong>,{" "}
          <strong>Claude.ai Web</strong> und <strong>M365 Copilot</strong> können keinen lokalen{" "}
          <code>stdio</code>-MCP-Server auf deinem Rechner starten — nutze dort Assistant
          Instructions + Knowledge Folder{isSyntheticData ? "" : " (Stufe 2/3)"}, Remote MCP
          (Streamable HTTP/SSE) bzw. Integrations oder unseren Browser-Faktenprüfer.
        </p>
      </div>

      <p className="text-xs text-muted-foreground">
        Für Desktop, Agentic IDEs &amp; CLI-Agents wähle einen der 9 vorkonfigurierten Clients:
      </p>

      <Tabs defaultValue={defaultClient} key={defaultClient} className="min-w-0">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 overflow-visible bg-muted p-1.5">
          <TabsTrigger value="claude" className="px-2.5 py-1 text-xs">
            Claude Code
          </TabsTrigger>
          <TabsTrigger value="claudeDesktop" className="px-2.5 py-1 text-xs">
            Claude Desktop
          </TabsTrigger>
          <TabsTrigger value="opencode" className="px-2.5 py-1 text-xs">
            OpenCode
          </TabsTrigger>
          <TabsTrigger value="gemini" className="px-2.5 py-1 text-xs">
            Gemini CLI
          </TabsTrigger>
          <TabsTrigger value="antigravity" className="px-2.5 py-1 text-xs">
            Antigravity
          </TabsTrigger>
          <TabsTrigger value="codex" className="px-2.5 py-1 text-xs">
            Codex
          </TabsTrigger>
          <TabsTrigger value="vscode" className="px-2.5 py-1 text-xs">
            VS Code
          </TabsTrigger>
          <TabsTrigger value="cursor" className="px-2.5 py-1 text-xs">
            Cursor
          </TabsTrigger>
          <TabsTrigger value="windsurf" className="px-2.5 py-1 text-xs">
            Windsurf
          </TabsTrigger>
          <TabsTrigger value="setup" className="px-2.5 py-1 text-xs">
            Setup-CLI
          </TabsTrigger>
        </TabsList>

        {configs.map((cfg) => (
          <TabsContent key={cfg.id} value={cfg.id} className="min-w-0 space-y-2 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <code className="break-all text-[11px] text-muted-foreground">
                {cfg.kind === "setup" ? "Befehl:" : "Zieldatei:"} {cfg.path}
              </code>
              <CopyButton
                text={cfg.code}
                label={cfg.kind === "setup" ? "Befehl kopieren" : "Konfig kopieren"}
              />
            </div>
            {cfg.kind === "user-placeholder" && (
              <p className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200">
                Hinweis: <code>/ABSOLUTE/PATH/TO/...</code> ist ein Platzhalter. Am schnellsten
                erzeugt der Tab <strong>Setup-CLI</strong> diese User-Konfig mit deinem echten
                lokalen Pfad automatisch.
              </p>
            )}
            {cfg.kind === "repo" && (
              <p className="rounded-lg border bg-muted/30 px-3 py-2 text-[11px] text-muted-foreground">
                Pfad-Hinweis: Im Repository-Root zeigt die Vorkonfig auf{" "}
                <code>./mcp-server/server.mjs</code>; beim Öffnen eines Unterordners (
                <code>{stageFolders.stufe3}/</code>) auf den relativen Pfad zum Root (
                <code>../</code> bzw. <code>../../mcp-server/server.mjs</code>).
              </p>
            )}
            <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-3.5 font-mono text-xs">
              {cfg.code}
            </pre>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
