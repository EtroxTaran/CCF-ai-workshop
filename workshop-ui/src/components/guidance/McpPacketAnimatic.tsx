import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, BookOpen, Bot, CheckCircle2, Cpu, Network, Play } from "lucide-react";
import { lintVault, searchCorpus, verifyClaim } from "@shared/corpus-engine.mjs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { cn } from "@/lib/utils";
import type { CorpusSearchIndex, ToolMode, VaultArticle } from "@/types/workshop";

export type McpPacketScenario = "search" | "valid" | "contradiction" | "lint";

export interface McpPacketAnimaticProps {
  activeHop?: number;
  mode?: "search" | "verify";
  toolMode?: ToolMode;
  defaultView?: "klartext" | "json";
  compact?: boolean;
  projectorMode?: boolean;
  triggerPulse?: number;
  articleCount?: number;
  articles?: VaultArticle[];
  searchIndex?: CorpusSearchIndex | null;
  spec?: {
    sampleQuery: string;
    sampleWikilinks: string[];
    searchToolName?: string;
    verifyToolName?: string;
  };
  onRunAnimation?: () => void;
  className?: string;
}

const FALLBACK_MINI_CORPUS: Record<string, unknown>[] = [
  {
    slug: "eisbaer",
    title: "Eisbär",
    category: "tierart",
    habitat: "Arktis",
    status: "aktiv",
    tags: ["arktis", "saeugetier"],
    source_file: "raw/eisbaer.md",
    rel_path: "wiki/tierarten/eisbaer.md",
    related: ["arktis"],
    summary: "Der Eisbär besitzt 42 Zähne und unter dem transparenten Fell eine schwarze Haut.",
    body: "Der Eisbär besitzt 42 Zähne und unter dem transparenten Fell eine schwarze Haut. Er lebt in der [[arktis]].",
  },
  {
    slug: "arktis",
    title: "Arktis",
    category: "lebensraum",
    habitat: "Arktis",
    status: "aktiv",
    tags: ["lebensraum", "klima"],
    source_file: "raw/arktis.md",
    rel_path: "wiki/lebensraeume/arktis.md",
    related: ["eisbaer"],
    summary: "Polarer Lebensraum rund um den Nordpol.",
    body: "Die Arktis ist Lebensraum für den [[eisbaer]] und weist saisonales Meereis auf.",
  },
  {
    slug: "symbiose",
    title: "Symbiose",
    category: "konzept",
    habitat: "Korallenriff",
    status: "aktiv",
    tags: ["korallenriff", "anemonenfische"],
    source_file: "raw/symbiose.md",
    rel_path: "wiki/konzepte/symbiose.md",
    related: ["korallenriff-archiv"],
    summary: "Wechselseitige Lebensgemeinschaft im Korallenriff.",
    body: "Anemonenfische leben in Symbiose mit Seeanemonen. Siehe [[korallenriff-archiv]].",
  },
];

export function McpPacketAnimatic({
  activeHop: controlledHop,
  mode = "search",
  toolMode = "web",
  defaultView,
  compact = false,
  projectorMode = false,
  triggerPulse,
  articleCount = 80,
  articles,
  searchIndex,
  spec,
  onRunAnimation,
  className,
}: McpPacketAnimaticProps) {
  const sampleQuery = spec?.sampleQuery || "Eisbär Zähne";
  const searchToolName = spec?.searchToolName || "search_vault";
  const verifyToolName = spec?.verifyToolName || "verify_claim";
  const prefersReduced = useReducedMotion();
  const [internalHop, setInternalHop] = useState<number>(0);
  const [packetStatus, setPacketStatus] = useState<"idle" | "sending" | "done">("idle");
  const [packetCount, setPacketCount] = useState<number>(0);
  const [scenario, setScenario] = useState<McpPacketScenario>(() =>
    mode === "verify" ? "valid" : "search"
  );
  const timeoutsRef = useRef<number[]>([]);
  const isTechnicalMode = toolMode === "agent" || toolMode === "ide";
  const [inspectorView, setInspectorView] = useState<"klartext" | "json">(
    defaultView ?? (isTechnicalMode ? "json" : "klartext")
  );

  const activeHop = typeof controlledHop === "number" ? controlledHop : internalHop;

  const hasLiveCorpus = Boolean(articles && articles.length > 0);
  const mergedCorpus = useMemo(() => {
    if (!articles || articles.length === 0) return FALLBACK_MINI_CORPUS;
    const idx = searchIndex || {};
    return articles.map((art) => {
      const body =
        (art.slug && typeof idx[art.slug] === "string" ? idx[art.slug] : "") ||
        art.summary ||
        "";
      return {
        ...art,
        body,
        rel_path: art.source_file?.startsWith("corpus/")
          ? art.source_file
          : `wiki/${art.category}/${art.slug}.md`,
      };
    });
  }, [articles, searchIndex]);

  const effectiveArticleCount = hasLiveCorpus ? mergedCorpus.length : articleCount;

  const isL2Corpus = useMemo(
    () =>
      mergedCorpus.some(
        (a) =>
          a.slug === "sla-betriebsmodell" ||
          a.slug === "runbook-zahlungslauf" ||
          a.slug === "architektur-entscheidung-01"
      ),
    [mergedCorpus]
  );

  const validClaimText = useMemo(() => {
    if (isL2Corpus) return "Das verbindliche Betriebsziel beträgt 4 Stunden RTO und 15 Minuten RPO.";
    if (mergedCorpus.some((a) => a.slug === "eisbaer")) {
      return "Der Eisbär besitzt 42 Zähne und unter dem Fell eine schwarze Haut.";
    }
    const first = mergedCorpus[0] as { summary?: string; title?: string } | undefined;
    return first?.summary || `Beleg zu ${first?.title || "Dokument"}`;
  }, [isL2Corpus, mergedCorpus]);

  const contradictionClaimText = useMemo(() => {
    if (isL2Corpus) return "Das verbindliche Betriebsziel beträgt 2 Stunden RTO.";
    return "Der Eisbär besitzt 38 Zähne und eine rosafarbene Haut.";
  }, [isL2Corpus]);

  const effectiveQuery = useMemo(() => {
    if (spec?.sampleQuery) return spec.sampleQuery;
    return isL2Corpus ? "RTO Zahlungslauf" : sampleQuery;
  }, [spec?.sampleQuery, isL2Corpus, sampleQuery]);

  const deterministicOutput = useMemo(() => {
    if (scenario === "search") {
      const matches = searchCorpus(mergedCorpus, effectiveQuery, 3);
      return {
        tool: searchToolName,
        args: { query: effectiveQuery, limit: 3 },
        statusBadge: `Antwort empfangen · ${matches.length} Treffer über ${mergedCorpus.length} Dokumente`,
        isAlert: false,
        klartext:
          matches.length > 0
            ? `Treffer für „${effectiveQuery}“ (${matches.length} von ${mergedCorpus.length} Dokumenten):\n` +
              matches
                .map((m) => `• ${m.wikilink} (Score ${m.score}) — ${m.snippet.slice(0, 120)}`)
                .join("\n")
            : `0 Treffer für „${effectiveQuery}“ im geprüften Korpus (${mergedCorpus.length} Dokumente).`,
        jsonResult: {
          tool: searchToolName,
          corpusSize: mergedCorpus.length,
          matches: matches.map((m) => ({
            slug: m.slug,
            wikilink: m.wikilink,
            source_file: m.source_file,
            score: m.score,
          })),
        },
      };
    }

    if (scenario === "valid" || scenario === "contradiction") {
      const claim = scenario === "valid" ? validClaimText : contradictionClaimText;
      const res = verifyClaim(mergedCorpus, claim);
      const isConflict = res.status === "widerspruch";
      const reasonLine =
        res.mismatch_reasons && res.mismatch_reasons.length > 0
          ? `\nWiderspruch: ${res.mismatch_reasons.join(" | ")}`
          : "";
      return {
        tool: verifyToolName,
        args: { claim },
        statusBadge: isConflict
          ? `Widerspruch erkannt · status=${res.status}`
          : `Geprüft · status=${res.status} (${res.evidence.length} Belege)`,
        isAlert: isConflict || res.status === "nicht_belegt",
        klartext:
          `Status: ${res.status}\n` +
          `Bewertung: ${res.confidence_label}${reasonLine}\n` +
          `Belege: ${res.evidence.map((e) => `${e.wikilink} (${e.source_file})`).join(", ") || "—"}`,
        jsonResult: {
          tool: verifyToolName,
          status: res.status,
          matched_token_ratio: res.matched_token_ratio,
          mismatch_reasons: res.mismatch_reasons || [],
          evidence: res.evidence.map((e) => ({
            slug: e.slug,
            source_file: e.source_file,
            score: e.score,
          })),
        },
      };
    }

    // scenario === "lint"
    const lintRes = lintVault(mergedCorpus, searchIndex || {});
    return {
      tool: "lint_vault",
      args: { checkConflicts: true, checkLinks: true },
      statusBadge: `Vault-Lint · ${lintRes.conflictCount} Konflikte · ${lintRes.brokenLinkCount} defekte Links · ${lintRes.orphanCount} verwaiste Artikel`,
      isAlert: lintRes.conflictCount > 0 || lintRes.brokenLinkCount > 0,
      klartext: [
        `Geprüfte Dokumente: ${lintRes.totalArticles}`,
        `Zahlen-Konflikte: ${lintRes.conflictCount}${
          lintRes.conflicts[0] ? ` (${lintRes.conflicts[0].reason})` : ""
        }`,
        `Defekte [[Wikilinks]]: ${lintRes.brokenLinkCount}${
          lintRes.brokenLinks[0]
            ? ` (${lintRes.brokenLinks[0].sourceSlug} -> [[${lintRes.brokenLinks[0].targetSlug}]])`
            : ""
        }`,
        `Verwaiste Artikel: ${lintRes.orphanCount}`,
      ].join("\n"),
      jsonResult: {
        tool: "lint_vault",
        totalArticles: lintRes.totalArticles,
        conflictCount: lintRes.conflictCount,
        conflicts: lintRes.conflicts.slice(0, 3),
        brokenLinkCount: lintRes.brokenLinkCount,
        brokenLinks: lintRes.brokenLinks.slice(0, 5),
        orphanCount: lintRes.orphanCount,
      },
    };
  }, [
    scenario,
    mergedCorpus,
    effectiveQuery,
    searchToolName,
    verifyToolName,
    validClaimText,
    contradictionClaimText,
    searchIndex,
  ]);

  function clearDemoTimeouts() {
    for (const id of timeoutsRef.current) {
      window.clearTimeout(id);
    }
    timeoutsRef.current = [];
  }

  useEffect(() => {
    return () => clearDemoTimeouts();
  }, []);

  useEffect(() => {
    setInspectorView(defaultView ?? (isTechnicalMode ? "json" : "klartext"));
  }, [defaultView, isTechnicalMode]);

  useEffect(() => {
    clearDemoTimeouts();
    setScenario(mode === "verify" ? "valid" : "search");
    setPacketStatus("idle");
    setPacketCount(0);
    setInternalHop(0);
  }, [mode]);

  useEffect(() => {
    if (!triggerPulse) return;
    runInternalDemo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerPulse]);

  function runInternalDemo() {
    onRunAnimation?.();
    if (typeof controlledHop === "number") return;
    clearDemoTimeouts();
    if (prefersReduced) {
      setInternalHop(4);
      setPacketStatus("done");
      setPacketCount((c) => c + 1);
      return;
    }
    setPacketStatus("sending");
    setInternalHop(1);
    timeoutsRef.current = [
      window.setTimeout(() => setInternalHop(2), 160),
      window.setTimeout(() => setInternalHop(3), 320),
      window.setTimeout(() => setInternalHop(4), 480),
      window.setTimeout(() => {
        setPacketStatus("done");
        setPacketCount((c) => c + 1);
      }, 640),
      window.setTimeout(() => setInternalHop(0), 1400),
    ];
  }

  const stations = [
    {
      hop: 1,
      icon: Bot,
      title: "1 · Frage / App",
      desc: isTechnicalMode ? "IDE / Code-Agent" : "Workshop-App oder Chat",
    },
    {
      hop: 2,
      icon: Network,
      title: isTechnicalMode ? "2 · MCP-Protokoll" : "2 · Fester Ablaufschritt",
      desc: isTechnicalMode ? "Standardisiertes JSON-RPC 2.0" : "Einheitliches Frage-Antwort-Format",
    },
    {
      hop: 3,
      icon: Cpu,
      title: isTechnicalMode ? "3 · Werkzeug-Server" : "3 · Such- & Prüf-Dienst",
      desc:
        toolMode === "agent"
          ? `mcp-server/server.mjs (${deterministicOutput.tool})`
          : `Führt ${deterministicOutput.tool} deterministisch lokal aus`,
    },
    {
      hop: 4,
      icon: BookOpen,
      title: `4 · ${effectiveArticleCount} Dokumente`,
      desc:
        scenario === "lint"
          ? "Widersprüche & [[Wikilinks]] prüfen"
          : scenario === "valid" || scenario === "contradiction"
            ? "Beleg / Widerspruch gegen Korpus prüfen"
            : "Artikel-Treffer + Querverweise",
    },
  ];

  const klartextPayload =
    scenario === "search"
      ? `Anfrage (${searchToolName}): „${effectiveQuery}“`
      : scenario === "lint"
        ? `Anfrage (lint_vault): Prüfe alle ${mergedCorpus.length} Dokumente auf Konflikte, verwaiste Artikel & defekte [[Wikilinks]]`
        : `Anfrage (${verifyToolName}): „${(deterministicOutput.args as { claim: string }).claim}“`;

  const jsonPayload = JSON.stringify(
    {
      jsonrpc: "2.0",
      method: "tools/call",
      params: {
        name: deterministicOutput.tool,
        arguments: deterministicOutput.args,
      },
    },
    null,
    2
  );

  const jsonResponse = JSON.stringify(
    {
      jsonrpc: "2.0",
      result: deterministicOutput.jsonResult,
    },
    null,
    2
  );

  return (
    <div
      className={cn(
        "space-y-4 rounded-2xl border bg-card",
        compact ? "p-3.5" : "p-5",
        projectorMode && "border-2 border-[#0B0F0A]/25 p-6",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div
            className={cn(
              "font-semibold uppercase tracking-[0.08em] text-brand-ink",
              projectorMode ? "text-sm" : "text-xs"
            )}
          >
            MCP-Datenfluss (Live-Suche &amp; Faktenprüfung)
          </div>
          {!compact && (
            <p className="text-xs text-muted-foreground">
              {isTechnicalMode
                ? "Deterministische Live-Ausführung gegen den aktiven Dokumenten-Korpus (Suche, Faktenprüfung & Qualitäts-Check)."
                : "Echte Live-Suche, Faktenprüfung und Qualitäts-Check direkt auf den Dokumenten dieses Moduls."}
              {!hasLiveCorpus ? " (Kompakter Beispiel-Korpus aktiv)" : ""}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="MCP-Szenario wählen"
            className="inline-flex flex-wrap rounded-lg border bg-muted p-0.5 text-[11px]"
          >
            {(
              [
                {
                  id: "search",
                  label: "Suche",
                  tip: "Simuliert eine gezielte Volltextsuche (search_vault) in der Wissensbasis und zeigt die gefundenen Artikel samt [[Wikilinks]].",
                },
                {
                  id: "valid",
                  label: "Fakt belegt",
                  tip: "Prüft eine korrekte Aussage (verify_claim) gegen die Quellen und bestätigt sie mit konkretem Beleg.",
                },
                {
                  id: "contradiction",
                  label: "Widerspruch",
                  tip: "Prüft eine fehlerhafte Aussage mit falschen Zahlen oder Behauptungen — die Engine erkennt den Widerspruch automatisch.",
                },
                {
                  id: "lint",
                  label: "Wissens-Check (Lint)",
                  tip: "Führt eine automatische Qualitätsprüfung (lint_vault) über alle Artikel aus: findet Widersprüche, verwaiste Dateien und defekte Links.",
                },
              ] as const
            ).map((opt) => (
              <HintTooltip key={opt.id} content={opt.tip}>
                <button
                  type="button"
                  aria-pressed={scenario === opt.id}
                  onClick={() => {
                    setScenario(opt.id);
                    if (packetStatus === "idle") runInternalDemo();
                  }}
                  className={cn(
                    "rounded-md px-2 py-1 font-medium transition-colors",
                    scenario === opt.id
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {opt.label}
                </button>
              </HintTooltip>
            ))}
          </div>

          <div
            role="group"
            aria-label="Antwortformat wählen"
            className="inline-flex rounded-lg border bg-muted p-0.5 text-xs"
          >
            <HintTooltip content="Zeigt Anfrage und Ergebnis in leicht lesbarem Deutsch — ideal zum Verstehen des Ablaufs ohne Technik-Details.">
              <button
                type="button"
                aria-pressed={inspectorView === "klartext"}
                onClick={() => setInspectorView("klartext")}
                className={cn(
                  "rounded-md px-2.5 py-1 font-medium transition-colors",
                  inspectorView === "klartext"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Klartext
              </button>
            </HintTooltip>
            <HintTooltip content="Zeigt das technische Datenpaket im JSON-RPC-Format, genau so wie KI-Client und MCP-Server es im Hintergrund austauschen.">
              <button
                type="button"
                aria-pressed={inspectorView === "json"}
                onClick={() => setInspectorView("json")}
                className={cn(
                  "rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors",
                  inspectorView === "json"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                JSON-RPC
              </button>
            </HintTooltip>
          </div>

          {typeof controlledHop !== "number" && (
            <Button type="button" size="sm" variant="outline" onClick={runInternalDemo}>
              <Play className="h-3.5 w-3.5" />
              <span>Paket senden</span>
            </Button>
          )}
        </div>
      </div>

      {/* 4 Connected Stations */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stations.map((node) => {
          const Icon = node.icon;
          const lit = activeHop === node.hop;
          const passed = activeHop > node.hop;
          return (
            <div
              key={node.hop}
              className={cn(
                "relative rounded-xl border p-3.5 transition-all",
                lit
                  ? "lime-glow border-brand-lime bg-secondary/80 ring-1 ring-brand-lime"
                  : passed
                    ? "border-brand-lime/50 bg-secondary/35"
                    : "bg-muted/25",
                projectorMode && "border-2 p-4"
              )}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-2 font-display font-bold",
                    projectorMode ? "text-base" : "text-sm"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      lit || passed ? "text-brand-ink" : "text-muted-foreground"
                    )}
                  />
                  <span>{node.title}</span>
                </span>
                {lit && !prefersReduced && (
                  <motion.span
                    initial={{ scale: 0.7 }}
                    animate={{ scale: 1.15 }}
                    transition={{ duration: 0.25 }}
                    className="h-2.5 w-2.5 rounded-full bg-[#A9C23F]"
                    aria-hidden="true"
                  />
                )}
              </div>
              <p className={cn("text-muted-foreground", projectorMode ? "text-sm" : "text-xs")}>
                {node.desc}
              </p>
              {node.hop < 4 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute -right-2.5 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full border text-[11px] font-bold lg:flex",
                    lit || passed
                      ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                      : "border-border bg-background text-muted-foreground"
                  )}
                >
                  →
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Klartext vs JSON-RPC Request */}
      <pre
        className={cn(
          "overflow-x-auto whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-3 font-mono leading-relaxed text-foreground",
          projectorMode ? "text-sm" : "text-xs"
        )}
      >
        {inspectorView === "klartext" ? klartextPayload : jsonPayload}
      </pre>

      {/* Live Deterministic Response */}
      {typeof controlledHop !== "number" && packetStatus !== "idle" && (
        <div
          data-testid="mcp-packet-response"
          className={cn(
            "space-y-2 rounded-xl border p-3.5 transition-colors",
            packetStatus === "done"
              ? deterministicOutput.isAlert
                ? "border-rose-500/45 bg-rose-500/10"
                : "border-emerald-500/45 bg-emerald-500/10"
              : "border-brand-lime/50 bg-secondary/40"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge
              aria-live="polite"
              variant={
                packetStatus === "sending"
                  ? "lime"
                  : deterministicOutput.isAlert
                    ? "warning"
                    : "success"
              }
              className="text-[11px]"
            >
              {packetStatus === "done" &&
                (deterministicOutput.isAlert ? (
                  <AlertTriangle className="h-3 w-3" />
                ) : (
                  <CheckCircle2 className="h-3 w-3" />
                ))}
              <span>
                {packetStatus === "sending"
                  ? "Führe Korpus-Engine aus…"
                  : deterministicOutput.statusBadge}
              </span>
            </Badge>
            {packetStatus === "done" && packetCount > 0 && (
              <span className="font-mono text-[11px] text-muted-foreground">
                Deterministischer Lauf #{packetCount}
              </span>
            )}
          </div>
          {packetStatus === "done" && (
            <pre
              className={cn(
                "overflow-x-auto whitespace-pre-wrap break-words rounded-lg border bg-card p-3 font-mono leading-relaxed text-foreground",
                projectorMode ? "text-sm" : "text-xs"
              )}
            >
              {inspectorView === "klartext" ? deterministicOutput.klartext : jsonResponse}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
