import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileSearch,
  Link2Off,
  Search,
  ShieldAlert,
  Sparkles,
  Unlink,
} from "lucide-react";
import { lintVault, verifyClaim } from "@shared/corpus-engine.mjs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchModuleSearchIndex } from "@/lib/moduleLoader";
import type {
  CorpusSearchIndex,
  LabPresetsSpec,
  StarterArticle,
  VaultArticle,
} from "@/types/workshop";

interface BeamerLiveFactCheckTabProps {
  moduleId: string;
  vaultArticles: VaultArticle[];
  starterArticles?: StarterArticle[];
  labPresets?: LabPresetsSpec;
  indexMarkdown?: string;
}

export function BeamerLiveFactCheckTab({
  moduleId,
  vaultArticles,
  starterArticles = [],
  labPresets,
  indexMarkdown = "",
}: BeamerLiveFactCheckTabProps) {
  const [searchIndex, setSearchIndex] = useState<CorpusSearchIndex | null>(null);
  const [indexLoading, setIndexLoading] = useState(true);
  const [claimInput, setClaimInput] = useState<string>(
    labPresets?.verifyDefaultClaim ||
      "Eisbärentalg enthält kein Squalen und verhindert dadurch das Gefrieren des Fells."
  );
  const [submittedClaim, setSubmittedClaim] = useState<string>(
    labPresets?.verifyDefaultClaim ||
      "Eisbärentalg enthält kein Squalen und verhindert dadurch das Gefrieren des Fells."
  );
  const [activeSubMode, setActiveSubMode] = useState<"verify" | "lint">("verify");

  useEffect(() => {
    let active = true;
    setSearchIndex(null);
    setIndexLoading(true);
    fetchModuleSearchIndex(moduleId)
      .then((idx) => {
        if (active) {
          setSearchIndex(idx);
          setIndexLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setSearchIndex({});
          setIndexLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [moduleId]);

  useEffect(() => {
    if (labPresets?.verifyDefaultClaim) {
      setClaimInput(labPresets.verifyDefaultClaim);
      setSubmittedClaim(labPresets.verifyDefaultClaim);
    }
  }, [labPresets?.verifyDefaultClaim]);

  const mergedArticles = useMemo(() => {
    const starterMap = new Map(starterArticles.map((s) => [s.slug, s]));
    const idxMap = searchIndex || {};
    return vaultArticles.map((art) => {
      const starter = starterMap.get(art.slug);
      const body = idxMap[art.slug] || starter?.content || art.summary || "";
      const sourceFile = art.source_file || `raw/${art.slug}.md`;
      const relPath = sourceFile.startsWith("corpus/")
        ? sourceFile
        : `wiki/${art.category}/${art.slug}.md`;
      return {
        slug: art.slug,
        title: art.title,
        category: art.category,
        habitat: art.habitat || art.group || "",
        group: art.group || art.habitat || "",
        status: art.status,
        tags: art.tags || [],
        summary: art.summary || "",
        key_points: art.key_points || [],
        related: art.related || [],
        source_file: sourceFile,
        rel_path: relPath,
        body,
      };
    });
  }, [searchIndex, starterArticles, vaultArticles]);

  const linkedSlugs = useMemo(() => {
    if (!indexMarkdown) return [];
    const stripped = indexMarkdown.replace(/```[\s\S]*?```/g, "").replace(/`[^`]+`/g, "");
    return [
      ...new Set(
        (stripped.match(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g) || [])
          .map((w) => w.slice(2, -2).split("|")[0].split("#")[0].trim())
          .filter(Boolean)
      ),
    ];
  }, [indexMarkdown]);

  const verifyResult = useMemo(() => {
    const q = submittedClaim.trim();
    if (!q) return null;
    return verifyClaim(mergedArticles, q);
  }, [mergedArticles, submittedClaim]);

  const lintResult = useMemo(() => {
    if (activeSubMode !== "lint" || indexLoading || searchIndex === null) return null;
    return lintVault(mergedArticles, searchIndex || {}, {
      indexMarkdown: indexMarkdown || "",
      linkedSlugs,
    });
  }, [activeSubMode, indexLoading, indexMarkdown, linkedSlugs, mergedArticles, searchIndex]);

  const presetChips = useMemo(() => {
    const list: { label: string; claim: string }[] = [];
    if (labPresets?.verifyDefaultClaim) {
      list.push({ label: "Wahr (Beleg)", claim: labPresets.verifyDefaultClaim });
    }
    if (labPresets?.verifyTrapClaim) {
      list.push({ label: "Fangfrage (0 Treffer)", claim: labPresets.verifyTrapClaim });
    }
    if (moduleId === "context-engineering-projekt") {
      list.push({
        label: "Widerspruch (6h RTO)",
        claim: "Für den Zahlungsverkehr gilt ein finales RTO-Ziel von 6 Stunden.",
      });
    } else {
      list.push({
        label: "Widerspruch (38 Zähne)",
        claim: "Ein ausgewachsener Eisbär besitzt genau 38 Zähne.",
      });
    }
    return list;
  }, [labPresets?.verifyDefaultClaim, labPresets?.verifyTrapClaim, moduleId]);

  const statusBadge = (() => {
    if (!verifyResult) return null;
    if (verifyResult.status === "belegt") {
      return { variant: "success" as const, text: "BELEGT · Direkt im Korpus gefunden", icon: CheckCircle2 };
    }
    if (verifyResult.status === "teilweise") {
      return { variant: "warning" as const, text: "TEILWEISE BELEGT · Lücke prüfen", icon: AlertTriangle };
    }
    if (verifyResult.status === "widerspruch") {
      return { variant: "danger" as const, text: "WIDERSPRUCH ZUR QUELLE", icon: ShieldAlert };
    }
    return { variant: "danger" as const, text: "[Nicht in Quelle] · 0 Belege", icon: ShieldAlert };
  })();

  return (
    <div className="flex flex-1 flex-col justify-between gap-4">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <FileSearch className="h-5 w-5 text-brand-ink" />
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink">
              Live-MCP Engine im Browser ({vaultArticles.length} Dokumente{indexLoading ? " · lädt…" : " bereit"})
            </div>
            <div className="font-display text-lg font-extrabold text-foreground sm:text-xl">
              {activeSubMode === "verify"
                ? "Publikums-Behauptung live prüfen (verify_claim)"
                : "Wissensbasis-Prüfung (Vault-Lint)"}
            </div>
          </div>
        </div>

        <div className="inline-flex rounded-xl border bg-muted p-1">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              setActiveSubMode("verify");
            }}
            className={`rounded-lg px-3.5 py-1.5 font-mono text-sm font-bold transition-colors ${
              activeSubMode === "verify"
                ? "bg-brand-lime text-brand-obsidian shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            verify_claim
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              setActiveSubMode("lint");
            }}
            className={`rounded-lg px-3.5 py-1.5 font-mono text-sm font-bold transition-colors ${
              activeSubMode === "lint"
                ? "bg-brand-lime text-brand-obsidian shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            lint_vault
          </button>
        </div>
      </div>

      {activeSubMode === "verify" ? (
        <div className="flex flex-1 flex-col gap-4">
          {/* Input & Presets */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmittedClaim(claimInput);
            }}
            className="space-y-3 rounded-2xl border bg-card p-5 shadow-sm"
          >
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Input
                value={claimInput}
                onChange={(e) => setClaimInput(e.target.value)}
                placeholder="Spontane Publikums-Aussage hier eintippen…"
                aria-label="Behauptung live prüfen"
                className="h-12 flex-1 text-base font-medium sm:text-lg"
              />
              <Button
                type="submit"
                variant="accent"
                onClick={(e) => e.currentTarget.blur()}
                className="h-12 shrink-0 gap-2 px-5 text-base font-bold"
              >
                <Search className="h-5 w-5" />
                <span>Live prüfen</span>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Schnell-Beispiele:
              </span>
              {presetChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setClaimInput(chip.claim);
                    setSubmittedClaim(chip.claim);
                  }}
                  className="rounded-lg border bg-muted/55 px-3 py-1 text-sm font-semibold text-foreground transition-colors hover:border-brand-lime hover:bg-secondary/45"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </form>

          {/* Verification Result */}
          {verifyResult && statusBadge && (
            <div
              className={`card-elevated flex flex-col gap-4 rounded-2xl border-2 p-5 ${
                verifyResult.status === "belegt"
                  ? "border-emerald-500/50 bg-emerald-500/5"
                  : verifyResult.status === "teilweise"
                    ? "border-amber-500/50 bg-amber-500/5"
                    : "border-rose-500/50 bg-rose-500/5"
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={statusBadge.variant} className="gap-1.5 px-3 py-1 text-sm font-extrabold">
                    <statusBadge.icon className="h-4 w-4" />
                    <span>{statusBadge.text}</span>
                  </Badge>
                  <span className="font-mono text-sm font-semibold text-muted-foreground">
                    Token-Treffer: {Math.round((verifyResult.matched_token_ratio || 0) * 100)} %
                  </span>
                </div>

                <p className="text-[clamp(1.15rem,1.5vw,1.5rem)] font-bold leading-snug text-foreground">
                  {verifyResult.confidence_label}
                </p>

                {verifyResult.mismatch_reasons && verifyResult.mismatch_reasons.length > 0 && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-base font-semibold text-foreground sm:text-lg">
                    {verifyResult.mismatch_reasons.join(" · ")}
                  </div>
                )}
              </div>

              {/* Evidence Cards */}
              {verifyResult.evidence.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {verifyResult.evidence.slice(0, 2).map((ev) => (
                    <div key={ev.slug} className="rounded-xl border bg-card p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-base font-bold text-brand-ink">
                          {ev.wikilink}
                        </span>
                        <code className="text-xs font-semibold text-muted-foreground">
                          {ev.source_file || ev.rel_path}
                        </code>
                      </div>
                      <p className="mt-2 text-base font-medium leading-snug text-foreground sm:text-lg">
                        {ev.snippet}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-rose-500/50 bg-card/80 p-4 text-base font-semibold text-foreground sm:text-lg">
                  <Sparkles className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>
                    0 Treffer in {vaultArticles.length} Dateien — verbindliche Ausgabe:{" "}
                    <code className="rounded bg-muted px-2 py-0.5 font-mono text-brand-ink">
                      [Nicht in Quelle]
                    </code>
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* lint_vault Auditor View */
        <div className="flex flex-1 flex-col gap-4">
          {indexLoading && (
            <div className="flex flex-1 items-center justify-center rounded-2xl border bg-card p-8 text-base font-medium text-muted-foreground">
              Lade Volltext-Korpus für lint_vault…
            </div>
          )}
          {!indexLoading && lintResult && (
            <>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="card-elevated rounded-2xl border border-t-4 border-t-rose-500 bg-card p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                      Zahlen-Widersprüche
                    </span>
                    <ShieldAlert className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                  </div>
                  <div className="num-tabular mt-2 font-mono text-4xl font-extrabold text-foreground">
                    {lintResult.conflictCount}
                  </div>
                  <p className="mt-1 text-base text-muted-foreground">
                    Abweichende Werte zwischen Dokumenten
                  </p>
                </div>

                <div className="card-elevated rounded-2xl border border-t-4 border-t-amber-500 bg-card p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                      Verwaiste Artikel
                    </span>
                    <Unlink className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="num-tabular mt-2 font-mono text-4xl font-extrabold text-foreground">
                    {lintResult.orphanCount}
                  </div>
                  <p className="mt-1 text-base text-muted-foreground">
                    Dateien ohne eingehende [[Wikilinks]]
                  </p>
                </div>

                <div className="card-elevated rounded-2xl border border-t-4 border-t-brand-lime bg-card p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                      Defekte [[Wikilinks]]
                    </span>
                    <Link2Off className="h-5 w-5 text-brand-ink" />
                  </div>
                  <div className="num-tabular mt-2 font-mono text-4xl font-extrabold text-foreground">
                    {lintResult.brokenLinkCount}
                  </div>
                  <p className="mt-1 text-base text-muted-foreground">
                    Geprüft über {lintResult.totalArticles} Dokumente
                  </p>
                </div>
              </div>

              <div className="grid flex-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border bg-card p-5">
                  <h3 className="font-display text-lg font-extrabold text-foreground sm:text-xl">
                    Erkannte Widersprüche ({lintResult.conflictCount})
                  </h3>
                  {lintResult.conflicts.length === 0 ? (
                    <p className="mt-2 text-base font-medium text-emerald-700 dark:text-emerald-400">
                      Keine Zahlenkonflikte über den Korpus erkannt.
                    </p>
                  ) : (
                    <ul className="mt-3 max-h-64 space-y-2.5 overflow-y-auto pr-1">
                      {lintResult.conflicts.map((c, idx) => (
                        <li
                          key={idx}
                          className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-base font-medium leading-snug text-foreground"
                        >
                          {c.reason}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border bg-card p-5">
                  <h3 className="font-display text-lg font-extrabold text-foreground sm:text-xl">
                    Verwaiste Artikel &amp; Defekte Links
                  </h3>
                  <div className="mt-3 space-y-3 text-base">
                    {lintResult.orphans.length === 0 && lintResult.brokenLinks.length === 0 ? (
                      <p className="font-medium text-emerald-700 dark:text-emerald-400">
                        Alle {lintResult.totalArticles} Dokumente sind sauber verlinkt — 0 verwaiste Artikel, 0 defekte Links!
                      </p>
                    ) : (
                      <>
                        {lintResult.orphans.length > 0 && (
                          <div>
                            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Verwaiste Artikel
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {lintResult.orphans.slice(0, 8).map((o) => (
                                <Badge key={o.slug} variant="warning" className="font-mono text-sm">
                                  [[{o.slug}]]
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        {lintResult.brokenLinks.length > 0 && (
                          <div>
                            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Defekte Links
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {lintResult.brokenLinks.slice(0, 8).map((b, i) => (
                                <Badge key={i} variant="danger" className="font-mono text-sm">
                                  {b.sourceSlug} → [[{b.targetSlug}]]
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
