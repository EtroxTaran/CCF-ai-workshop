import { useEffect, useId, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { GlossaryTip } from "@/components/guidance/GlossaryTip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HintTooltip } from "@/components/ui/hint-tooltip";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { validateRulebook, type RulebookFormat } from "@/lib/outputValidator";
import { STEP04_TRACK_CONTEXT } from "@/data/step04TrackContext";
import type { GoalId, ToolMode, TransferBridgeRole } from "@/types/workshop";

const FORMAT_OPTIONS: { id: RulebookFormat; label: string; hint: string }[] = [
  {
    id: "agents-md",
    label: "AGENTS.md / CLI",
    hint: "Für Claude Code, Codex CLI, OpenCode & Gemini CLI",
  },
  {
    id: "custom-instructions",
    label: "Projects / Gems / Custom Instructions",
    hint: "Für ChatGPT / Claude Projects, Gemini Gems & Custom Instructions",
  },
  {
    id: "ide-rules",
    label: "Antigravity / Cursor / Windsurf / VS Code",
    hint: "Für Workspace-Regeln (.agents/rules / .github/copilot-instructions.md)",
  },
];

function defaultFormatForToolMode(mode?: ToolMode): RulebookFormat {
  if (mode === "web" || mode === "desktop") return "custom-instructions";
  if (mode === "ide") return "ide-rules";
  return "agents-md";
}

const RISK_TEMPLATES = [
  {
    id: "facts",
    label: "Erfundene Zahlen / Fristen",
    rule: "Nutze ausschließlich Zahlen, Beträge und Daten aus den bereitgestellten Unterlagen — kein Vorwissen ergänzen.",
    trap: "Stelle dem Chat anschließend absichtlich eine Frage nach einer Kennzahl, die NICHT in deinen Notizen steht, und prüfe auf „[Nicht in Quelle]“.",
  },
  {
    id: "gaps",
    label: "Stillschweigende Lücken",
    rule: "Nutze ausschließlich Informationen aus den vorliegenden Dateien (kein Vorwissen). Fehlt eine Angabe, schreibe sichtbar „[Nicht in Quelle]“ bzw. „[Noch klären]“.",
    trap: "Lasse eine wichtige Information bewusst aus deinen Stichpunkten weg und prüfe, ob „[Nicht in Quelle]“ sauber erscheint.",
  },
  {
    id: "format",
    label: "Unerwünschter Roman statt Tabelle/Liste",
    rule: "Nutze ausschließlich die beigefügten Unterlagen (kein Vorwissen) und gib maximal 5 knappe Bulletpoints im Schema „Punkt | Verantwortlich | Quelle“ aus.",
    trap: "Schicke einen langen Fließtext hinein und prüfe, ob die Antwort trotzdem im Schema bleibt.",
  },
];

function formatTaskGoal(useCase?: string): string {
  const cleaned = String(useCase || "")
    .replace(/`/g, "")
    .trim()
    .replace(/\.+$/, "")
    .trim();
  return cleaned || "Meeting-Notizen strukturiert zusammenfassen";
}

const ROLE_TRAP_QUESTIONS: Record<string, string> = {
  "office-management":
    "Wie hoch ist das Sonderbudget für die Weihnachtsfeier im nächsten Quartal?",
  "office-orga":
    "Wie hoch ist das Sonderbudget für die Weihnachtsfeier im nächsten Quartal?",
  "kunden-projekte":
    "Welche Vertragsstrafe pro Verzugstag wurde für das Q4-Pilotprojekt vereinbart?",
  projektleitung:
    "Welche Vertragsstrafe pro Verzugstag wurde für das Q4-Pilotprojekt vereinbart?",
  "fachkonzept-daten":
    "Welche externe Rating-API-Feldlänge gilt laut Pflichtenheft für das neue Score-Feld?",
  "ba-fachkonzept":
    "Welche externe Rating-API-Feldlänge gilt laut Pflichtenheft für das neue Score-Feld?",
  "betrieb-datenbanken":
    "Welcher konkrete SSH-Port und welches Notfall-Passwort gelten für den Failover-Cluster?",
  "betrieb-runbooks":
    "Welcher konkrete SSH-Port und welches Notfall-Passwort gelten für den Failover-Cluster?",
  "entwicklung-architektur":
    "Welche genaue Signatur-Bibliothek und Key-Rotation-Frist schreibt die fehlende Security-ADR vor?",
  "architektur-dev":
    "Welche genaue Signatur-Bibliothek und Key-Rotation-Frist schreibt die fehlende Security-ADR vor?",
};

function defaultTrapQuestionForRole(role?: TransferBridgeRole): string {
  if (role?.id && ROLE_TRAP_QUESTIONS[role.id]) {
    return ROLE_TRAP_QUESTIONS[role.id];
  }
  const haystack = `${role?.id || ""} ${role?.title || ""}`.toLowerCase();
  if (/office|assistenz|orga|pmo/.test(haystack)) return ROLE_TRAP_QUESTIONS["office-management"];
  if (/projekt|kunden|account/.test(haystack)) return ROLE_TRAP_QUESTIONS["kunden-projekte"];
  if (/fachkonzept|daten|analyse/.test(haystack)) return ROLE_TRAP_QUESTIONS["fachkonzept-daten"];
  if (/betrieb|datenbank|runbook|sla/.test(haystack)) return ROLE_TRAP_QUESTIONS["betrieb-datenbanken"];
  if (/entwicklung|architektur|dev/.test(haystack)) return ROLE_TRAP_QUESTIONS["entwicklung-architektur"];
  return "Welche konkreten Euro-Beträge und Freigabefristen gelten für das nicht dokumentierte Sonderpaket?";
}

export interface ByouRuleBuilderDraft {
  ruleFormat: RulebookFormat;
  formatManuallyChosen: boolean;
  selectedRoleId: string;
  taskGoal: string;
  selectedRiskId: string;
  customGap: string;
  customRule: string;
  compoundRuleEnabled: boolean;
  goalEditedByUser: boolean;
  customRuleEditedByUser: boolean;
  gapEditedByUser: boolean;
  trackPresetApplied?: boolean;
  confirmed: boolean;
}

export interface ByouRuleBuilderProps {
  moduleId?: string;
  goalId?: GoalId;
  goalLabel?: string;
  rolePresets: TransferBridgeRole[];
  toolMode?: ToolMode;
  onCopyOutput?: () => void;
  onRulebookChange?: (state: {
    agentsMd: string;
    trapQuestion: string;
    passed: boolean;
    format: RulebookFormat;
    formatLabel: string;
  }) => void;
}

export function ByouRuleBuilder({
  moduleId = "default",
  goalId,
  goalLabel,
  rolePresets,
  toolMode,
  onCopyOutput,
  onRulebookChange,
}: ByouRuleBuilderProps) {
  const uid = useId();
  const storageKey = `v7-byou-builder-v1:${moduleId || "default"}:${goalId || "default"}`;
  const trackPreset = goalId ? STEP04_TRACK_CONTEXT[goalId].rulebook : null;
  const defaultRoleId = rolePresets[0]?.id || "custom";
  const defaultRiskId = trackPreset?.defaultRiskId || "facts";
  const defaultFormat = defaultFormatForToolMode(toolMode);

  const [initialDraft] = useState<{ draft: Partial<ByouRuleBuilderDraft>; hasSaved: boolean }>(
    () => {
      if (typeof window === "undefined") return { draft: {}, hasSaved: false };
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return { draft: {}, hasSaved: false };
        const parsed = JSON.parse(raw) as Partial<ByouRuleBuilderDraft>;
        return { draft: parsed && typeof parsed === "object" ? parsed : {}, hasSaved: true };
      } catch {
        return { draft: {}, hasSaved: false };
      }
    }
  );

  const [hasInteracted, setHasInteracted] = useState(initialDraft.hasSaved);
  const [ruleFormat, setRuleFormat] = useState<RulebookFormat>(
    () => initialDraft.draft.ruleFormat || defaultFormat
  );
  const [formatManuallyChosen, setFormatManuallyChosen] = useState<boolean>(() =>
    Boolean(initialDraft.draft.formatManuallyChosen)
  );

  useEffect(() => {
    if (!formatManuallyChosen && toolMode) {
      setRuleFormat(defaultFormatForToolMode(toolMode));
    }
  }, [toolMode, formatManuallyChosen]);

  const [selectedRoleId, setSelectedRoleId] = useState<string>(
    () => initialDraft.draft.selectedRoleId || defaultRoleId
  );
  const [taskGoal, setTaskGoal] = useState<string>(
    () =>
      initialDraft.draft.taskGoal ??
      (trackPreset?.taskGoal || formatTaskGoal(rolePresets[0]?.ccfUseCase))
  );
  const [selectedRiskId, setSelectedRiskId] = useState<string>(
    () => initialDraft.draft.selectedRiskId || defaultRiskId
  );
  const [customGap, setCustomGap] = useState<string>(
    () =>
      initialDraft.draft.customGap ??
      (trackPreset?.trapQuestion || defaultTrapQuestionForRole(rolePresets[0]))
  );
  const [customRule, setCustomRule] = useState<string>(
    () => initialDraft.draft.customRule ?? (trackPreset?.customRule || "")
  );
  const [compoundRuleEnabled, setCompoundRuleEnabled] = useState<boolean>(() =>
    Boolean(initialDraft.draft.compoundRuleEnabled)
  );
  const [goalEditedByUser, setGoalEditedByUser] = useState<boolean>(() =>
    Boolean(initialDraft.draft.goalEditedByUser)
  );
  const [customRuleEditedByUser, setCustomRuleEditedByUser] = useState<boolean>(() =>
    Boolean(initialDraft.draft.customRuleEditedByUser)
  );
  const [gapEditedByUser, setGapEditedByUser] = useState<boolean>(() =>
    Boolean(initialDraft.draft.gapEditedByUser)
  );
  const [trackPresetApplied, setTrackPresetApplied] = useState<boolean>(() =>
    Boolean(initialDraft.draft.trackPresetApplied)
  );
  const [confirmed, setConfirmed] = useState<boolean>(() => Boolean(initialDraft.draft.confirmed));

  useEffect(() => {
    if (!hasInteracted && trackPreset) {
      setTaskGoal(trackPreset.taskGoal);
      setSelectedRiskId(trackPreset.defaultRiskId);
      setCustomRule(trackPreset.customRule);
      setCustomGap(trackPreset.trapQuestion);
    }
  }, [goalId, hasInteracted, trackPreset]);

  const roleCustomized = selectedRoleId !== defaultRoleId;
  const riskCustomized = selectedRiskId !== defaultRiskId;
  const formatCustomized = formatManuallyChosen && ruleFormat !== defaultFormat;
  const hasCustomizedDomain =
    trackPresetApplied ||
    goalEditedByUser ||
    customRuleEditedByUser ||
    gapEditedByUser ||
    compoundRuleEnabled ||
    roleCustomized ||
    riskCustomized ||
    formatCustomized;

  const selectedRole = rolePresets.find((r) => r.id === selectedRoleId) || rolePresets[0];
  const selectedRisk = RISK_TEMPLATES.find((r) => r.id === selectedRiskId) || RISK_TEMPLATES[0];
  const activeFormatMeta =
    FORMAT_OPTIONS.find((f) => f.id === ruleFormat) || FORMAT_OPTIONS[0];
  const isNonTechRole =
    /office|assistenz|orga|pmo|projekt|kunden|account|vertrieb|sales|hr|compliance/i.test(
      `${selectedRole?.id || ""} ${selectedRole?.title || ""} ${selectedRole?.roles || ""}`
    );

  useEffect(() => {
    if (!hasInteracted) return;
    try {
      const payload: ByouRuleBuilderDraft = {
        ruleFormat,
        formatManuallyChosen,
        selectedRoleId,
        taskGoal,
        selectedRiskId,
        customGap,
        customRule,
        compoundRuleEnabled,
        goalEditedByUser,
        customRuleEditedByUser,
        gapEditedByUser,
        trackPresetApplied,
        confirmed,
      };
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // ignore localStorage errors
    }
  }, [
    hasInteracted,
    storageKey,
    ruleFormat,
    formatManuallyChosen,
    selectedRoleId,
    taskGoal,
    selectedRiskId,
    customGap,
    customRule,
    compoundRuleEnabled,
    goalEditedByUser,
    customRuleEditedByUser,
    gapEditedByUser,
    trackPresetApplied,
    confirmed,
  ]);

  const generatedAgentsMd = useMemo(() => {
    const roleLabel = selectedRole?.roles || "Mein Arbeitsbereich";
    const goalText = taskGoal.trim() || "Unterlagen präzise und belegt auswerten.";
    const citationLine =
      ruleFormat === "custom-instructions" || isNonTechRole
        ? "2. Belege jede Aussage mit dem exakten Dokumenttitel bzw. Dateinamen (z. B. Quartalsbericht.pdf oder datei.md)."
        : ruleFormat === "ide-rules"
          ? "2. Belege jede Aussage mit dem exakten Workspace-Dateinamen (datei.md)."
          : "2. Belege jede Aussage mit dem exakten Dateinamen (datei.md).";
    const extraRules: string[] = [];
    if (customRule.trim()) {
      extraRules.push(`4. Team-Zusatzregel: ${customRule.trim()}`);
    }
    if (compoundRuleEnabled) {
      extraRules.push(
        `${extraRules.length + 4}. Compound-Regel aus heutigem Fehler: Wiederkehrende KI-Fehler (erfundene Fristen, fehlende Quellen, stille Annahmen) sofort als verbindlichen Negativtest sichern.`
      );
    }
    if (ruleFormat === "custom-instructions") {
      return [
        `System- & Assistant-Anweisung (${activeFormatMeta.label}) · ${roleLabel}`,
        "",
        `Aufgabe: ${goalText}`,
        "",
        "Verbindliche Leitplanken für Assistant / Knowledge Folder:",
        `1. ${selectedRisk.rule}`,
        citationLine,
        "3. Kein allgemeines Vorwissen beimischen; fehlende Angaben zwingend mit „[Nicht in Quelle]“ markieren.",
        ...extraRules,
      ].join("\n");
    }
    if (ruleFormat === "ide-rules") {
      return [
        `# Workspace-Regel (.agents/rules / copilot-instructions.md) · ${roleLabel}`,
        "",
        `Scope & Ziel: ${goalText}`,
        "",
        "## Editor- & Agent-Leitplanken",
        `1. ${selectedRisk.rule}`,
        citationLine,
        "3. Keine Vermutungen aus Modell-Vorwissen; Lücken zwingend mit „[Nicht in Quelle]“ markieren.",
        ...extraRules,
      ].join("\n");
    }
    return [
      `# Arbeits-Regel (AGENTS.md) · ${roleLabel}`,
      "",
      `Ziel: ${goalText}`,
      "",
      "## Verbindliche Leitplanken",
      `1. ${selectedRisk.rule}`,
      citationLine,
      "3. Kein allgemeines Vorwissen beimischen; Lücken zwingend mit „[Nicht in Quelle]“ markieren.",
      ...extraRules,
    ].join("\n");
  }, [
    selectedRole,
    taskGoal,
    selectedRisk,
    ruleFormat,
    activeFormatMeta.label,
    customRule,
    compoundRuleEnabled,
    isNonTechRole,
  ]);

  const ruleValidation = useMemo(
    () => validateRulebook(generatedAgentsMd, customGap, { format: ruleFormat }),
    [generatedAgentsMd, customGap, ruleFormat]
  );

  const canConfirm = hasCustomizedDomain && ruleValidation.passed;
  const effectiveConfirmed = confirmed && canConfirm;

  useEffect(() => {
    onRulebookChange?.({
      agentsMd: generatedAgentsMd,
      trapQuestion: customGap,
      passed: effectiveConfirmed,
      format: ruleFormat,
      formatLabel: activeFormatMeta.label,
    });
  }, [
    generatedAgentsMd,
    customGap,
    effectiveConfirmed,
    ruleFormat,
    activeFormatMeta.label,
    onRulebookChange,
  ]);

  const generatedTrapTest = useMemo(() => {
    return [
      generatedAgentsMd,
      "",
      "---",
      "TESTFRAGE (FANGFRAGE):",
      customGap.trim() || selectedRisk.trap,
      "",
      "--- HIER DEINE UNTERLAGEN / NOTIZEN EINFÜGEN ---",
      "[Füge hier deine öffentlichen oder anonymisierten Stichpunkte/Dokumente ein]",
    ].join("\n");
  }, [generatedAgentsMd, customGap, selectedRisk]);

  return (
    <section
      data-testid="byou-rule-builder"
      className="rounded-2xl border border-brand-lime/45 bg-card p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Eigene Regel &amp; Fangfrage bauen (für den Alltag)</span>
            <GlossaryTip id="compound-engineering" label="Compound Engineering?" />
          </div>
          <h3 className="font-display text-lg font-bold text-foreground">
            Baue deine erste eigene Hausregel in 30 Sekunden
          </h3>
          <p className="text-xs text-muted-foreground">
            Kombiniere die 4 Säulen (<strong className="text-foreground">Rolle &amp; Scope · Quellen &amp; Belege · Nicht-Wissen · Format</strong>)
            zu deiner geprüften <code>AGENTS.md</code> / Projekt-Anweisung.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={ruleValidation.passed ? "success" : "warning"} className="gap-1 text-[11px]">
            {ruleValidation.passed ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <ShieldAlert className="h-3 w-3" />
            )}
            <span>
              {ruleValidation.score}/{ruleValidation.maxScore} Säulen geprüft
            </span>
          </Badge>
          <Badge variant="outline" className="gap-1 text-[11px]">
            <ShieldCheck className="h-3 w-3 text-emerald-600" />
            <span>Nur öffentliche / anonymisierte Infos!</span>
          </Badge>
        </div>
      </div>

      {trackPreset && (
        <div
          data-testid="byou-track-preset-bar"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-lime/45 bg-secondary/30 px-3.5 py-2.5 text-xs"
        >
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="lime" className="text-[10px]">
                {trackPreset.presetBadge}
              </Badge>
              {trackPresetApplied && (
                <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  ✓ Vorlage aktiv
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground">{trackPreset.presetSummary}</p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="byou-apply-track-preset"
            onClick={() => {
              setHasInteracted(true);
              setTrackPresetApplied(true);
              setTaskGoal(trackPreset.taskGoal);
              setSelectedRiskId(trackPreset.defaultRiskId);
              setCustomRule(trackPreset.customRule);
              setCustomGap(trackPreset.trapQuestion);
            }}
            className="h-8 shrink-0 text-xs"
          >
            {goalLabel ? `„${goalLabel}“-Vorlage anwenden` : "Pfad-Vorlage anwenden"}
          </Button>
        </div>
      )}

      <div className="space-y-2 rounded-xl border bg-muted/25 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">
            Zielformat wählen
          </span>
          <span className="text-[11px] text-muted-foreground">{activeFormatMeta.hint}</span>
        </div>
        <div
          data-testid="byou-format-switcher"
          role="group"
          aria-label="Zielformat der Hausregel"
          className="grid gap-1.5 sm:grid-cols-3"
        >
          {FORMAT_OPTIONS.map((opt) => {
            const active = opt.id === ruleFormat;
            return (
              <HintTooltip key={opt.id} content={opt.hint}>
                <button
                  type="button"
                  aria-pressed={active}
                  data-testid={`byou-format-${opt.id}`}
                  onClick={() => {
                    setHasInteracted(true);
                    setFormatManuallyChosen(true);
                    setRuleFormat(opt.id);
                  }}
                  className={`rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    active
                      ? "border-brand-lime bg-card font-semibold text-foreground shadow-sm"
                      : "bg-muted/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              </HintTooltip>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-role`} className="text-xs font-semibold text-foreground">
            1. Bereich wählen
          </label>
          <select
            id={`${uid}-role`}
            value={selectedRoleId}
            onChange={(e) => {
              setHasInteracted(true);
              const nextId = e.target.value;
              setSelectedRoleId(nextId);
              const found = rolePresets.find((r) => r.id === nextId);
              if (found) {
                if (!goalEditedByUser) {
                  setTaskGoal(formatTaskGoal(found.ccfUseCase));
                }
                if (!gapEditedByUser) {
                  setCustomGap(defaultTrapQuestionForRole(found));
                }
              }
            }}
            className="h-9 w-full rounded-lg border bg-background px-2.5 text-xs text-foreground"
          >
            {rolePresets.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${uid}-risk`} className="text-xs font-semibold text-foreground">
            2. Größtes Risiko
          </label>
          <select
            id={`${uid}-risk`}
            value={selectedRiskId}
            onChange={(e) => {
              setHasInteracted(true);
              setSelectedRiskId(e.target.value);
            }}
            className="h-9 w-full rounded-lg border bg-background px-2.5 text-xs text-foreground"
          >
            {RISK_TEMPLATES.map((rk) => (
              <option key={rk.id} value={rk.id}>
                {rk.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${uid}-gap`} className="text-xs font-semibold text-foreground">
            3. Test-Fangfrage (Negativtest)
          </label>
          <Input
            id={`${uid}-gap`}
            value={customGap}
            onChange={(e) => {
              setHasInteracted(true);
              setCustomGap(e.target.value);
              setGapEditedByUser(true);
            }}
            className="h-9 text-xs"
            placeholder="Frage nach etwas, das sicher fehlt…"
          />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-goal`} className="text-xs font-semibold text-foreground">
            Was soll die KI tun? (Scope ohne vertrauliche Namen/Zahlen)
          </label>
          <Textarea
            id={`${uid}-goal`}
            value={taskGoal}
            onChange={(e) => {
              setHasInteracted(true);
              setTaskGoal(e.target.value);
              setGoalEditedByUser(true);
            }}
            rows={2}
            className="text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${uid}-custom-rule`} className="text-xs font-semibold text-foreground">
            4. Eigene Zusatz-Leitplanke (z. B. Team-Konvention)
          </label>
          <Textarea
            id={`${uid}-custom-rule`}
            data-testid="byou-custom-rule"
            value={customRule}
            onChange={(e) => {
              setHasInteracted(true);
              setCustomRule(e.target.value);
              setCustomRuleEditedByUser(e.target.value.trim().length > 0);
            }}
            rows={2}
            placeholder="z. B. Beträge immer nur relativ (%) oder gerundet angeben; jede Frist mit Owner…"
            className="text-xs"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/25 px-3.5 py-2.5 text-xs">
        <div className="space-y-0.5">
          <div className="font-semibold text-foreground">Compound Engineering</div>
          <div className="text-[11px] text-muted-foreground">
            Einen heute entdeckten KI-Fehler dauerhaft als feste Hausregel verankern.
          </div>
        </div>
        <button
          type="button"
          data-testid="byou-compound-toggle"
          aria-pressed={compoundRuleEnabled}
          onClick={() => {
            setHasInteracted(true);
            setCompoundRuleEnabled((prev) => !prev);
          }}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            compoundRuleEnabled
              ? "border-brand-lime bg-brand-lime text-brand-obsidian"
              : "bg-card text-foreground hover:bg-muted"
          }`}
        >
          {compoundRuleEnabled
            ? "✓ Compound-Regel aus heutigem Fehler aktiv"
            : "Compound-Regel aus heutigem Fehler"}
        </button>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="space-y-2 rounded-xl border bg-muted/35 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-foreground">
              Deine fertige Hausregel ({activeFormatMeta.label})
            </span>
            <CopyButton
              text={generatedAgentsMd}
              label="Regel kopieren"
              variant="default"
              onCopy={() => {
                if (canConfirm) {
                  setHasInteracted(true);
                  setConfirmed(true);
                  onCopyOutput?.();
                }
              }}
            />
          </div>
          <pre
            data-testid="byou-rule-preview"
            className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-foreground"
          >
            {generatedAgentsMd}
          </pre>
        </div>

        <div className="space-y-2 rounded-xl border border-brand-lime/40 bg-secondary/25 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-foreground">
              Regel + Fangfrage zum Sofort-Test
            </span>
            <CopyButton
              text={generatedTrapTest}
              label="Test komplett kopieren"
              variant="secondary"
              onCopy={() => {
                if (canConfirm) {
                  setHasInteracted(true);
                  setConfirmed(true);
                  onCopyOutput?.();
                }
              }}
            />
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">{selectedRisk.trap}</p>
          <div className="rounded-lg border bg-card p-2.5 font-mono text-[11px] text-foreground">
            {customGap || selectedRisk.trap}
          </div>
        </div>
      </div>

      {/* 4-Pillar Status + Failing Pillars / Next Step Tip */}
      <div
        data-testid="byou-pillars-status"
        className={`space-y-2 rounded-xl border p-3.5 text-xs ${
          ruleValidation.passed
            ? "border-emerald-500/35 bg-emerald-500/5"
            : "border-amber-500/45 bg-amber-500/10"
        }`}
      >
        <div className="grid gap-1.5 sm:grid-cols-2">
          {ruleValidation.checks.map((chk) => (
            <div
              key={chk.id}
              className={`flex items-start gap-1.5 rounded-lg border bg-card/85 px-2.5 py-1.5 text-[11px] ${
                chk.passed ? "border-emerald-500/30" : "border-rose-500/45"
              }`}
            >
              {chk.passed ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              ) : (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
              )}
              <div className="min-w-0">
                <div className="font-semibold text-foreground">{chk.label}</div>
                {!chk.passed && (
                  <div className="text-[10px] text-rose-800 dark:text-rose-200">{chk.detail}</div>
                )}
              </div>
            </div>
          ))}
        </div>
        {!ruleValidation.passed && ruleValidation.nextStepTip && (
          <div className="rounded-lg border border-amber-500/40 bg-card px-3 py-1.5 text-[11px] text-foreground">
            <strong className="text-amber-800 dark:text-amber-300">Nächster Schritt: </strong>
            <span>{ruleValidation.nextStepTip}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/25 px-3.5 py-2.5 text-xs">
        <span className="text-muted-foreground">
          {effectiveConfirmed
            ? "Hausregel bestätigt — direkt in deinem Spickzettel aktiv."
            : !ruleValidation.passed
              ? `Noch ${ruleValidation.score}/${ruleValidation.maxScore} Säulen erfüllt — bitte erst alle 4 Leitplanken oben vervollständigen.`
              : !hasCustomizedDomain
                ? "Passe mindestens 1 Feld (Bereich/Risiko, Format, Scope/Aufgabe, Zusatz-Leitplanke oder Fangfrage) an oder aktiviere „Compound-Regel“, um deine Hausregel zu übernehmen."
                : "4/4 Leitplanken & Anpassung erkannt — klicke jetzt auf „Hausregel übernehmen“."}
        </span>
        <Button
          type="button"
          size="sm"
          disabled={!canConfirm}
          variant={effectiveConfirmed ? "secondary" : "default"}
          data-testid="byou-confirm-btn"
          onClick={() => {
            if (canConfirm) {
              setHasInteracted(true);
              setConfirmed(true);
              onCopyOutput?.();
            }
          }}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>
            {effectiveConfirmed
              ? "Hausregel übernommen"
              : "Hausregel übernehmen"}
          </span>
        </Button>
      </div>
    </section>
  );
}
