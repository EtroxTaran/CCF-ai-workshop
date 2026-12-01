import { FileCode2 } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { STEP04_TRACK_CONTEXT } from "@/data/step04TrackContext";
import type { GoalId, McpConfigSet, ToolMode } from "@/types/workshop";

export interface McpConfigTabsProps {
  mcpConfigs: McpConfigSet;
  stageFolders: { stufe1: string; stufe2: string; stufe3: string };
  toolMode: ToolMode;
  isSyntheticData: boolean;
  goalId?: GoalId;
  goalLabel?: string;
}

export function McpConfigTabs({
  mcpConfigs,
  stageFolders,
  toolMode,
  isSyntheticData,
  goalId,
  goalLabel,
}: McpConfigTabsProps) {
  const mcpTip = goalId ? STEP04_TRACK_CONTEXT[goalId].mcp.ideCliTip : null;
  const stufe3Depth = stageFolders.stufe3.split("/").filter(Boolean).length || 1;
  const stufe3RelPrefix = "../".repeat(stufe3Depth);

  const configs = [
    {
      id: "claude",
      kind: "repo" as const,
      path: `.mcp.json (Root: ./mcp-server/server.mjs · ${stageFolders.stufe3}/: ${stufe3RelPrefix}mcp-server/server.mjs)`,
      code: mcpConfigs.claudeCode,
    },
    {
      id: "claudeDesktop",
      kind: "user-placeholder" as const,
      path: "%APPDATA%\\Claude\\claude_desktop_config.json (oder Windows MSIX/Store-AppData) · ~/Library/Application Support/Claude/claude_desktop_config.json (macOS) · ~/.config/Claude/claude_desktop_config.json (Linux)",
      code: mcpConfigs.claudeDesktop || mcpConfigs.claudeCode,
    },
    {
      id: "opencode",
      kind: "repo" as const,
      path: `opencode.json (Root: ./mcp-server/server.mjs · ${stageFolders.stufe3}/: ${stufe3RelPrefix}mcp-server/server.mjs · User: ~/.config/opencode/opencode.json)`,
      code: mcpConfigs.openCode,
    },
    {
      id: "gemini",
      kind: "repo" as const,
      path: `.gemini/settings.json (Root: ./mcp-server/server.mjs · ${stageFolders.stufe3}/: ${stufe3RelPrefix}mcp-server/server.mjs · User: ~/.gemini/settings.json)`,
      code: mcpConfigs.geminiCli,
    },
    {
      id: "antigravity",
      kind: "user-placeholder" as const,
      path: `Projekt: ${stageFolders.stufe3}/.agents/mcp_config.json (${stufe3RelPrefix}mcp-server/server.mjs) · User: ~/.gemini/config/mcp_config.json (UI: Additional Options (...) > MCP Servers)`,
      code: mcpConfigs.antigravity || mcpConfigs.claudeCode,
    },
    {
      id: "codex",
      kind: "repo" as const,
      path: `.codex/config.toml (Root: ./mcp-server/server.mjs · ${stageFolders.stufe3}/: ${stufe3RelPrefix}mcp-server/server.mjs · User: ~/.codex/config.toml)`,
      code: mcpConfigs.codex,
    },
    {
      id: "vscode",
      kind: "repo" as const,
      path: `.vscode/mcp.json (Root: \${workspaceFolder}/mcp-server/server.mjs · ${stageFolders.stufe3}/: \${workspaceFolder}/${stufe3RelPrefix}mcp-server/server.mjs)`,
      code: mcpConfigs.vscode,
    },
    {
      id: "cursor",
      kind: "repo" as const,
      path: `.cursor/mcp.json (Root: \${workspaceFolder}/mcp-server/server.mjs · ${stageFolders.stufe3}/: \${workspaceFolder}/${stufe3RelPrefix}mcp-server/server.mjs · User: ~/.cursor/mcp.json)`,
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
      path: "Terminal (schreibt absolute Pfade sicher in User-Config für alle 9 Clients; inkl. Windows MSIX-Erkennung & --node-bin execPath für macOS GUI-Apps)",
      code: `${mcpConfigs.setupCommand}\n# Produktiv schreiben:\n${mcpConfigs.applyUserCommand}\n# macOS GUI-Apps (Claude Desktop, Antigravity, Windsurf, Cursor ohne Homebrew-$PATH):\n${mcpConfigs.applyUserCommand} --node-bin execPath\n# Später sauber entfernen:\nnode mcp-server/setup-client.mjs --client all --scope user --remove`,
    },
  ];

  const defaultClient =
    toolMode === "ide" ? "vscode" : toolMode === "desktop" ? "claudeDesktop" : "claude";

  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      {toolMode === "web" ? (
        <div
          data-testid="mcp-web-outlook-note"
          className="rounded-xl border border-brand-lime/45 bg-secondary/35 px-3.5 py-2.5 text-xs leading-relaxed text-foreground"
        >
          <strong>Ausblick (Web-Chat):</strong> Im normalen Web-Chat brauchst du MCP nicht und
          musst nichts installieren — hier siehst du, wie Teams im Code-Editor (Antigravity,
          Cursor, VS Code) oder Terminal (CLI) ihre Wissensbasis direkt als Werkzeug anbinden.
        </div>
      ) : (
        mcpTip && (
          <div
            data-testid="mcp-track-tip"
            className="rounded-xl border border-brand-lime/40 bg-secondary/25 px-3.5 py-2 text-xs leading-relaxed text-foreground"
          >
            {goalLabel && <strong className="text-brand-ink">{goalLabel}: </strong>}
            {mcpTip}
          </div>
        )
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <FileCode2 className="h-4 w-4 shrink-0 text-brand-ink" />
          <h3 className="font-display text-base font-bold text-foreground">
            {toolMode === "web"
              ? "Ausblick: Lokaler MCP-Server für IDE & CLI (9 Clients)"
              : "Lokaler MCP-Server für 9 Clients"}
          </h3>
          <GlossaryTip id="remote-vs-local-mcp" label="Remote vs. lokal?" />
        </div>
        {toolMode !== "agent" && toolMode !== "ide" && (
          <Badge variant="outline" className="text-[10px]">
            Für Cloud-/Web-Chats nicht nötig
          </Badge>
        )}
      </div>

      {/* Open 1-2-3 Setup Strip */}
      <div className="rounded-xl border border-brand-lime/40 bg-secondary/25 px-4 py-3 text-xs">
        <div className="mb-1.5 font-semibold uppercase tracking-[0.06em] text-brand-ink">
          MCP in 3 Schritten einrichten · 1 → 2 → 3
        </div>
        <ol className="grid gap-1.5 text-muted-foreground sm:grid-cols-3">
          <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
            <strong className="font-mono text-brand-ink">1.</strong> Unten deinen Client (z. B.{" "}
            <strong className="text-foreground">Claude Code</strong>,{" "}
            <strong className="text-foreground">VS Code</strong> oder{" "}
            <strong className="text-foreground">Setup-CLI</strong>) auswählen.
          </li>
          <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
            <strong className="font-mono text-brand-ink">2.</strong> Konfiguration kopieren oder
            per <strong>Setup-CLI</strong> automatisch schreiben lassen.
          </li>
          <li className="rounded-lg border bg-card/85 px-2.5 py-1.5">
            <strong className="font-mono text-brand-ink">3.</strong> Client in{" "}
            <code>{stageFolders.stufe3}/</code> neu öffnen &amp; <code>verify_claim</code> testen.
          </li>
        </ol>
      </div>

      <Accordion type="single" collapsible className="rounded-xl border bg-muted/20 px-4">
        <AccordionItem value="cloud-vs-stdio" className="border-none">
          <AccordionTrigger className="py-2.5 text-xs font-semibold text-foreground">
            Hintergrund: Cloud-Hubs (ChatGPT/Claude Web, Gemini, Copilot) vs. lokales stdio-MCP
          </AccordionTrigger>
          <AccordionContent className="pb-3 text-xs leading-relaxed text-muted-foreground">
            Cloud-Hubs wie <strong className="text-foreground">ChatGPT Web</strong>,{" "}
            <strong className="text-foreground">Claude.ai Web</strong>,{" "}
            <strong className="text-foreground">Google Gemini</strong> und{" "}
            <strong className="text-foreground">M365 Copilot</strong> können keinen lokalen{" "}
            <code>stdio</code>-MCP-Server auf deinem Rechner starten — nutze dort Custom
            Instructions + Knowledge Folder{isSyntheticData ? "" : " (Stufe 2/3)"}, Remote MCP
            (Streamable HTTP/SSE) bzw. Integrations oder unseren Browser-Faktenprüfer.
          </AccordionContent>
        </AccordionItem>
      </Accordion>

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
              <Accordion type="single" collapsible className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3">
                <AccordionItem value="msix-macos-note" className="border-none">
                  <AccordionTrigger className="py-2 text-[11px] font-semibold text-amber-900 dark:text-amber-200">
                    Pfad- &amp; Plattform-Hinweis (Platzhalter, macOS GUI-Apps &amp; Windows MSIX)
                  </AccordionTrigger>
                  <AccordionContent className="pb-2.5 text-[11px] text-amber-900 dark:text-amber-200">
                    <code>/ABSOLUTE/PATH/TO/...</code> ist ein Platzhalter. Am schnellsten erzeugt
                    der Tab <strong>Setup-CLI</strong> diese User-Konfig automatisch (auf macOS für
                    GUI-Apps wie Claude Desktop, Antigravity, Windsurf &amp; Cursor am besten mit{" "}
                    <code>--node-bin execPath</code>, da GUI-Apps oft kein Homebrew-
                    <code>$PATH</code> erben; unter Windows inkl. automatischer MSIX/Store-Erkennung
                    für Claude Desktop; zum Entfernen <code>--remove</code> /{" "}
                    <code>--uninstall</code> nutzen).
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}
            {cfg.kind === "repo" && (
              <Accordion type="single" collapsible className="rounded-lg border bg-muted/30 px-3">
                <AccordionItem value="repo-path-note" className="border-none">
                  <AccordionTrigger className="py-2 text-[11px] font-semibold text-muted-foreground">
                    Pfad-Hinweis: Repository-Root vs. Unterordner ({stageFolders.stufe3}/)
                  </AccordionTrigger>
                  <AccordionContent className="pb-2.5 text-[11px] text-muted-foreground">
                    Das Snippet zeigt die <strong>Repository-Root</strong>-Konfig (
                    <code>./mcp-server/server.mjs</code>). Die eingecheckte Unterordner-Konfig in{" "}
                    <code>{stageFolders.stufe3}/</code> zeigt automatisch mit dem relativen Pfad{" "}
                    <code>{stufe3RelPrefix}mcp-server/server.mjs</code> auf den Root.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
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
