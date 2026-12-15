import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Clock,
  ExternalLink,
  FolderPlus,
  HelpCircle,
  Monitor,
  Presentation,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Virtual7Logo } from "@/components/Virtual7Logo";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { fetchCatalog, readModuleProgressSummary } from "@/lib/moduleLoader";
import type { GoalId, ModuleCatalog, ModuleCatalogEntry, ModuleLevel } from "@/types/workshop";
import { GOAL_LABELS } from "@/data/goalTracks";
import { GLOSSARY_ENTRIES } from "../data/glossary";

const BACKLOG_IDEAS = [
  {
    level: "L1–L2",
    title: "Office, Protokolle & Events mit KI",
    desc: "Einladungsmails, Protokolle und Event-Checklisten ohne erfundene Termine.",
  },
  {
    level: "L2–L3",
    title: "KI-Sicherheit & Prompt-Injection-Lab",
    desc: "Angriffsbeispiele selbst testen und System-Regeln gezielt härten.",
  },
  {
    level: "L3",
    title: "Eigene MCP-Tools & automatisierte Evals",
    desc: "Schmale Werkzeug-Verträge, Read-Only-Grenzen und Regressionstests.",
  },
];

function plainWorldLabel(mod: ModuleCatalogEntry): string {
  if (mod.id === "prompt-werkstatt-tierwelt") return "Übungswelt 1 · Einstieg (Tierwelt)";
  if (mod.id === "context-engineering-projekt") {
    return "Übungswelt 2 · Praxis-Fallstudie (Kernbank 2026)";
  }
  return mod.title;
}

export function ModuleHubPage() {
  const [catalog, setCatalog] = useState<ModuleCatalog | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [levelFilter, setLevelFilter] = useState<"ALL" | ModuleLevel>("ALL");
  const [goalFilter, setGoalFilter] = useState<"ALL" | GoalId>("ALL");
  const [helpOpen, setHelpOpen] = useState(false);
  const [glossaryQuery, setGlossaryQuery] = useState("");

  useEffect(() => {
    fetchCatalog()
      .then(setCatalog)
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, []);

  const totalModuleCount = catalog?.modules?.length || 0;
  const showFilterBar = totalModuleCount > 3;

  const hasL3Modules = useMemo(
    () => (catalog?.modules || []).some((m) => m.level === "L3"),
    [catalog]
  );

  const levelOptions = useMemo(
    () => (hasL3Modules ? (["ALL", "L1", "L2", "L3"] as const) : (["ALL", "L1", "L2"] as const)),
    [hasL3Modules]
  );

  const filteredModules = useMemo(() => {
    const list = catalog?.modules || [];
    if (!showFilterBar) return list;
    return list.filter((m) => {
      if (levelFilter !== "ALL" && m.level !== levelFilter) return false;
      if (goalFilter !== "ALL" && Array.isArray(m.goals) && !m.goals.includes(goalFilter)) {
        return false;
      }
      return true;
    });
  }, [catalog, levelFilter, goalFilter, showFilterBar]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (e) =>
        e.term.toLowerCase().includes(q) ||
        e.short.toLowerCase().includes(q) ||
        e.everydayExample.toLowerCase().includes(q) ||
        (e.aliases || []).some((a) => a.toLowerCase().includes(q))
    );
  }, [glossaryQuery]);

  const goalQuery = goalFilter !== "ALL" ? `?goal=${encodeURIComponent(goalFilter)}` : "";

  function launchHref(mod: ModuleCatalogEntry): string {
    const base = mod.isDefault ? "#/" : `#/m/${mod.id}`;
    return `${base}${goalQuery}`;
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-40 min-h-14 border-b bg-background/90 py-1.5 backdrop-blur-md">
        <div className="mx-auto flex min-h-11 max-w-[1200px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <Virtual7Logo compact className="shrink-0 sm:hidden" />
            <Virtual7Logo className="hidden h-7 shrink-0 sm:block" />
            <span className="truncate font-display text-sm font-bold tracking-tight text-foreground sm:text-base">
              Workshop-Hub<span className="hidden sm:inline"> · Übungswelten</span>
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Sheet open={helpOpen} onOpenChange={setHelpOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 shrink-0 gap-1.5 whitespace-nowrap px-2.5 text-xs"
                  aria-label="Hilfe & Glossar öffnen"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-brand-ink" />
                  <span>Hilfe</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full max-w-[540px] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-brand-ink" />
                    <span>Hub-Hilfe, Übungswelten &amp; Glossar</span>
                  </SheetTitle>
                  <SheetDescription>
                    Orientierung zu den Übungswelten, den 4 Workshop-Schritten und den wichtigsten
                    KI-Begriffen.
                  </SheetDescription>
                </SheetHeader>

                <div className="mt-5 space-y-5 text-xs">
                  <div className="space-y-2 rounded-xl border bg-muted/35 p-3.5">
                    <div className="font-display text-sm font-bold text-foreground">
                      Welche Übungswelten gibt es?
                    </div>
                    <ul className="space-y-1.5 leading-relaxed text-muted-foreground">
                      <li>
                        <strong className="text-foreground">Übungswelt 1 · Einstieg (L1):</strong>{" "}
                        Ohne Installation im Browser mit 80 öffentlichen Tierwelt-Artikeln — ideal
                        für den ersten Aha-Effekt.
                      </li>
                      <li>
                        <strong className="text-foreground">
                          Übungswelt 2 · Praxis-Fallstudie (L2):
                        </strong>{" "}
                        Vertiefung mit 72 synthetischen Projekt-, SLA-, Budget- und
                        Runbook-Dokumenten (<em>Kernbank 2026</em>).
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-2.5">
                    <div className="font-display text-sm font-bold text-foreground">
                      Glossar ({GLOSSARY_ENTRIES.length} Begriffe)
                    </div>
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                      <Input
                        value={glossaryQuery}
                        onChange={(e) => setGlossaryQuery(e.target.value)}
                        aria-label="Glossar durchsuchen"
                        placeholder="Begriff suchen (z. B. CO-STAR, Guardrail, RAG, MCP)…"
                        className="h-8 pl-8 text-xs"
                      />
                    </div>
                    <div className="space-y-2">
                      {filteredGlossary.map((entry) => (
                        <div key={entry.id} className="space-y-1 rounded-xl border bg-card p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-display text-sm font-bold text-foreground">
                              {entry.term}
                            </span>
                            <Badge variant="outline" className="text-[10px]">
                              {entry.category}
                            </Badge>
                          </div>
                          <p className="leading-relaxed text-muted-foreground">{entry.short}</p>
                          <p className="rounded bg-muted/60 px-2.5 py-1.5 text-[11px] text-foreground">
                            <strong>Alltag:</strong> {entry.everydayExample}
                          </p>
                        </div>
                      ))}
                      {filteredGlossary.length === 0 && (
                        <p className="py-4 text-center text-muted-foreground">
                          Kein Glossar-Eintrag für „{glossaryQuery}“ gefunden.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <a
              href="#/slides"
              data-testid="hub-slides-link"
              className="hidden h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border bg-card px-2.5 text-xs font-semibold hover:bg-muted sm:inline-flex"
            >
              <span>Web-Präsentation (39 Folien)</span>
            </a>

            <a
              href={`#/${goalQuery}`}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border bg-card px-2.5 text-xs font-semibold hover:bg-muted sm:px-3"
            >
              <span className="sm:hidden">Einstieg starten</span>
              <span className="hidden sm:inline">Übungswelt 1 starten</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        {/* Clean, focused Hero */}
        <section className="rounded-3xl border border-[#232B20] bg-[#0B0F0A] p-6 text-[#F2F4EE] shadow-xl sm:p-8">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A9C23F]/40 bg-[#A9C23F]/15 px-3 py-1 text-xs font-semibold text-[#A9C23F]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>100 % öffentliche / synthetische Daten · Ohne Installation</span>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Wähle deine Übungswelt
            </h1>
            <p className="text-sm leading-relaxed text-[#D3DACD] sm:text-base">
              Wähle deine Übungswelt — beide nutzen dieselben 4 Workshop-Schritte.
            </p>
          </div>
        </section>

        {/* Filter Bar (auto-hidden when <= 3 active modules to reduce visual noise) */}
        {showFilterBar && (
          <div className="space-y-2.5" data-testid="hub-filter-bar">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex max-w-full flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Schwierigkeitslevel filtern"
                  className="inline-flex max-w-full flex-wrap rounded-xl border bg-muted p-1 text-xs"
                >
                  {levelOptions.map((lvl) => (
                    <HintTooltip
                      key={lvl}
                      content={
                        lvl === "ALL"
                          ? "Zeigt alle verfügbaren Übungswelten an."
                          : `Filtert auf Level ${lvl}.`
                      }
                    >
                      <button
                        type="button"
                        aria-pressed={levelFilter === lvl}
                        onClick={() => setLevelFilter(lvl)}
                        className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                          levelFilter === lvl
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {lvl === "ALL" ? "Alle Level" : lvl}
                      </button>
                    </HintTooltip>
                  ))}
                </div>

                <div
                  role="group"
                  aria-label="Workshop-Ziel filtern"
                  className="inline-flex max-w-full flex-wrap rounded-xl border bg-muted p-1 text-xs"
                >
                  {(
                    ["ALL", "prompting", "app-building", "presentations", "everyday-ai", "rag"] as const
                  ).map((gid) => (
                    <HintTooltip
                      key={gid}
                      content={
                        gid === "ALL"
                          ? "Zeigt alle Übungswelten unabhängig vom Ziel an."
                          : `Wählt das Ziel „${GOAL_LABELS[gid]}“ beim Start direkt vor.`
                      }
                    >
                      <button
                        type="button"
                        aria-pressed={goalFilter === gid}
                        onClick={() => setGoalFilter(gid)}
                        className={`rounded-lg px-2.5 py-1.5 font-semibold transition-colors ${
                          goalFilter === gid
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {gid === "ALL" ? "Alle Ziele" : GOAL_LABELS[gid]}
                      </button>
                    </HintTooltip>
                  ))}
                </div>
              </div>
              <GlossaryTip id="workshop-levels" label="Level erklärt?" />
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Active Module Grid — Clean Participant Cards (ZERO Trainer/Presenter buttons!) */}
        <section className="grid gap-5 md:grid-cols-2" data-testid="hub-module-grid">
          {filteredModules.length === 0 && !error ? (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed bg-muted/25 p-6 sm:flex-row sm:items-center md:col-span-2">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Keine aktive Übungswelt für diese Filterauswahl
                </h2>
                <p className="text-sm text-muted-foreground">
                  Setze den Filter zurück, um alle verfügbaren Übungswelten zu sehen.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setLevelFilter("ALL");
                  setGoalFilter("ALL");
                }}
              >
                Alle anzeigen
              </Button>
            </div>
          ) : (
            filteredModules.map((mod) => {
              const progress = readModuleProgressSummary(mod.id, mod.checklistTotal || 6);
              const displayTitle = plainWorldLabel(mod);
              return (
                <article
                  key={mod.id}
                  data-testid={`hub-card-${mod.id}`}
                  className="card-elevated flex flex-col justify-between gap-4 rounded-2xl border bg-card p-6"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="lime" className="font-mono text-xs font-bold">
                          {mod.level}
                        </Badge>
                        {mod.isDefault && (
                          <Badge variant="secondary" className="text-[11px] font-semibold">
                            Empfohlener Einstieg
                          </Badge>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <BookOpen className="h-3.5 w-3.5 text-brand-ink" />
                        <span>{mod.articleCount} Dokumente</span>
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-xl font-bold text-foreground">
                        {displayTitle}
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {mod.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">
                        <Clock className="h-3 w-3 text-brand-ink" />
                        Eigenes Tempo
                      </span>
                      {mod.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="rounded-md border bg-card px-2 py-0.5 text-[11px] text-muted-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 border-t pt-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Status</span>
                        <span className="font-medium text-brand-ink">{progress.statusLabel}</span>
                      </div>
                      <Progress
                        value={progress.progressValue}
                        aria-label={`Fortschritt in ${displayTitle}: ${progress.statusLabel}`}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={launchHref(mod)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{progress.started ? "Weitermachen" : "Übungswelt starten"}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Collapsible Backlog Ideas */}
        <details
          data-testid="hub-backlog-details"
          className="rounded-2xl border bg-card p-5 text-xs"
        >
          <summary className="cursor-pointer font-display text-sm font-bold text-foreground">
            Geplante weitere Übungswelten &amp; Thema vorschlagen
          </summary>
          <div className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              {BACKLOG_IDEAS.map((idea) => (
                <div
                  key={idea.title}
                  className="space-y-1.5 rounded-xl border border-dashed bg-muted/20 p-3.5"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="text-[10px]">
                      {idea.level}
                    </Badge>
                    <Badge variant="secondary" className="text-[10px] font-medium">
                      Geplant (Backlog)
                    </Badge>
                  </div>
                  <div className="text-sm font-semibold text-foreground">{idea.title}</div>
                  <p className="text-xs leading-relaxed text-muted-foreground">{idea.desc}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
              <span className="text-muted-foreground">
                Neue Themen lassen sich als eigenständiger Ordner unter{" "}
                <code>modules/&lt;slug&gt;/</code> ergänzen.
              </span>
              <a
                href="https://github.com/EtroxTaran/CCF-ai-workshop/issues/new?title=Neues+Workshop-Thema:+"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Thema vorschlagen (GitHub · neues Tab, öffnet in neuem Tab)"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-secondary/50 px-3 text-xs font-semibold text-foreground hover:bg-secondary"
              >
                <FolderPlus className="h-3.5 w-3.5 text-brand-ink" />
                <span>Thema vorschlagen</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </details>
      </main>

      {/* Single subtle footer for Trainers & Moderation */}
      <footer
        data-testid="hub-trainer-footer"
        className="mx-auto mt-4 max-w-[1200px] border-t px-4 py-6 text-xs text-muted-foreground sm:px-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>Für Trainer:innen &amp; Moderation:</span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#/beamer"
              className="inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-2 hover:text-brand-ink hover:underline"
            >
              <Monitor className="h-3.5 w-3.5 text-brand-ink" />
              <span>Trainer-Bühne</span>
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="#/beamer-presenter"
              className="inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-2 hover:text-brand-ink hover:underline"
            >
              <Presentation className="h-3.5 w-3.5 text-brand-ink" />
              <span>Presenter-Konsole</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
