import { useState } from "react";
import { Cpu, Play, Terminal } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  invokeRegisteredWebMcpTool,
  useWebMcpRegistrySnapshot,
} from "@/lib/webMcp";

const SAMPLE_ARGS_BY_TOOL: Record<string, string> = {
  workshop_get_state: "{}",
  workshop_search_corpus: JSON.stringify({ query: "42 Zähne Eisbär", limit: 3 }, null, 2),
  workshop_verify_claim: JSON.stringify(
    { claim: "Der Eisbär besitzt 42 Zähne und schwarze Haut." },
    null,
    2
  ),
  workshop_lint_vault: "{}",
  workshop_navigate: JSON.stringify({ step: "paths" }, null, 2),
};

export function WebMcpInspectorCard() {
  const { nativeSupported, tools } = useWebMcpRegistrySnapshot();
  const [selectedTool, setSelectedTool] = useState<string>("");
  const [jsonArgs, setJsonArgs] = useState<string>("{}");
  const [output, setOutput] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [running, setRunning] = useState<boolean>(false);

  const activeName =
    (selectedTool && tools.some((t) => t.name === selectedTool)
      ? selectedTool
      : tools[0]?.name) || "";
  const activeTool = tools.find((t) => t.name === activeName);

  async function handleRunTool() {
    if (!activeName) return;
    setRunning(true);
    setErrorMsg("");
    try {
      const parsedArgs = jsonArgs.trim() ? (JSON.parse(jsonArgs) as Record<string, unknown>) : {};
      const res = await invokeRegisteredWebMcpTool(activeName, parsedArgs);
      setOutput(JSON.stringify(res, null, 2));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      setOutput("");
    } finally {
      setRunning(false);
    }
  }

  return (
    <Card data-testid="webmcp-inspector-card" className="border-border/80">
      <CardHeader className="space-y-1.5 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
            <Cpu className="h-4 w-4 text-brand-ink" aria-hidden="true" />
            <span>WebMCP im Browser (W3C modelContext)</span>
          </CardTitle>
          <Badge variant={nativeSupported ? "success" : "outline"} className="text-[10px]">
            {nativeSupported
              ? "Natives document.modelContext aktiv"
              : "In-App-Vorschau-Registry (Fallback)"}
          </Badge>
        </div>
        <CardDescription className="text-xs leading-relaxed">
          Browser-Agenten erkennen sowohl imperative Tools (<code>document.modelContext.registerTool</code>)
          als auch deklarative HTML-Formulare (<code>toolname</code> / <code>tooldescription</code>)
          direkt auf dieser Seite — ohne lokalen CLI-Server.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3 text-xs">
        {tools.length === 0 ? (
          <Alert>
            <Terminal className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Noch keine Tools registriert</AlertTitle>
            <AlertDescription>
              Sobald die Workshop-Shell aktiv ist, erscheinen alle WebMCP-Werkzeuge hier live.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Registrierte WebMCP Tools">
              {tools.map((t) => {
                const isSelected = t.name === activeName;
                return (
                  <button
                    key={t.name}
                    type="button"
                    aria-pressed={isSelected}
                    title={t.description}
                    onClick={() => {
                      setSelectedTool(t.name);
                      setJsonArgs(SAMPLE_ARGS_BY_TOOL[t.name] || "{}");
                      setOutput("");
                      setErrorMsg("");
                    }}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? "border-brand-lime bg-brand-lime/20 text-foreground"
                        : "bg-background text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>

            {activeTool && (
              <div className="space-y-2 rounded-xl border bg-muted/20 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-foreground">{activeTool.name}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {activeTool.readOnlyHint ? "readOnlyHint" : "stateful"}
                  </Badge>
                </div>
                <p className="text-muted-foreground">{activeTool.description}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="sr-only" htmlFor="webmcp-args-input">
                    JSON Argumente für {activeTool.name}
                  </label>
                  <Input
                    id="webmcp-args-input"
                    value={jsonArgs}
                    onChange={(e) => setJsonArgs(e.target.value)}
                    placeholder="{}"
                    className="h-8 flex-1 font-mono text-xs"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="accent"
                    disabled={running}
                    onClick={handleRunTool}
                    className="h-8 gap-1.5 text-xs"
                    data-testid="webmcp-run-tool-btn"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Testen</span>
                  </Button>
                </div>
                {errorMsg && (
                  <div className="rounded-lg border border-destructive/40 bg-destructive/5 px-2.5 py-1.5 text-destructive">
                    {errorMsg}
                  </div>
                )}
                {output && (
                  <pre
                    data-testid="webmcp-tool-output"
                    className="max-h-48 overflow-auto rounded-lg border bg-card p-2.5 font-mono text-[11px] leading-relaxed text-foreground"
                  >
                    {output}
                  </pre>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
