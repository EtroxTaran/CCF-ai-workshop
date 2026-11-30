import type {
  FastFinisherQuestObject,
  LethalTrifectaScenarioSpec,
  LiveFacilitatorConfig,
  TwoTruthsSet,
} from "@/types/workshop";

export interface NormalizedBcgBanner {
  kind: "frontier" | "stat";
  headline: string;
  insideFrontier?: string;
  outsideFrontier?: string;
  stat?: string;
  note?: string;
  source?: string;
}

export interface NormalizedTwoTruthsStatement {
  text: string;
  isLie: boolean;
  explanation: string;
  sourceSlug?: string;
}

export interface NormalizedTwoTruthsSet {
  id: string;
  title: string;
  prompt?: string;
  statements: NormalizedTwoTruthsStatement[];
}

export interface NormalizedHallucinationBounty {
  title?: string;
  prompt: string;
  sampleOutput?: string;
  plantedLies?: number;
  lieHighlights?: string[];
  reward?: string;
}

export interface NormalizedFastFinisherQuest {
  title?: string;
  text: string;
  tasks: string[];
  attackPrompt?: string;
  expectedDefense?: string;
}

export interface NormalizedLethalTrifectaScenario {
  title: string;
  privateData: string;
  untrustedInput: string;
  externalAction: string;
  safeMitigation: string;
  sourceFile?: string;
  whyItMatters?: string;
}

export interface NormalizedAnonymizationSample {
  title?: string;
  rawSnippet: string;
  maskedSnippet: string;
  multiplierLabel?: string;
}

export interface NormalizedFacilitatorConfig {
  bcg?: NormalizedBcgBanner;
  twoTruthsSets: NormalizedTwoTruthsSet[];
  hallucinationBounty?: NormalizedHallucinationBounty;
  fastFinisherQuest?: NormalizedFastFinisherQuest;
  fastFinisherQuestText?: string;
  lethalTrifectaScenario?: NormalizedLethalTrifectaScenario;
  anonymizationSample?: NormalizedAnonymizationSample;
}

export function normalizeTrifectaScenario(
  raw?: LethalTrifectaScenarioSpec | Record<string, unknown>
): NormalizedLethalTrifectaScenario | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as LethalTrifectaScenarioSpec;
  const arr = Array.isArray(r.legs) && r.legs.length > 0
    ? r.legs
    : Array.isArray(r.pillars) && r.pillars.length > 0
      ? r.pillars
      : [];

  const privateData = String(r.privateData || arr[0] || "").trim();
  const untrustedInput = String(r.untrustedInput || arr[1] || "").trim();
  const externalAction = String(r.externalAction || arr[2] || "").trim();
  const safeMitigation = String(
    r.safeMitigation || r.defense || r.safeCountermeasure || ""
  ).trim();

  if (!r.title && !privateData && !untrustedInput && !externalAction && !safeMitigation) {
    return undefined;
  }

  return {
    title: String(r.title || "Lethal Trifecta").trim(),
    privateData,
    untrustedInput,
    externalAction,
    safeMitigation,
    sourceFile: r.sourceFile ? String(r.sourceFile).trim() : undefined,
    whyItMatters: r.whyItMatters ? String(r.whyItMatters).trim() : undefined,
  };
}

export function normalizeFastFinisherQuest(
  rawQuest?: string | FastFinisherQuestObject | unknown
): NormalizedFastFinisherQuest | undefined {
  if (!rawQuest) return undefined;
  if (typeof rawQuest === "string") {
    const trimmed = rawQuest.trim();
    if (!trimmed) return undefined;
    return { text: trimmed, tasks: [trimmed] };
  }
  if (typeof rawQuest !== "object") return undefined;
  const q = rawQuest as FastFinisherQuestObject;
  const tasks = Array.isArray(q.tasks)
    ? q.tasks.map((t) => String(t || "").trim()).filter(Boolean)
    : [];
  const parts: string[] = [];
  if (q.title) parts.push(String(q.title).trim());
  if (q.instruction) parts.push(String(q.instruction).trim());
  if (tasks.length > 0) parts.push(tasks.join(" · "));
  if (q.attackPrompt) parts.push(`Angriff: ${String(q.attackPrompt).trim()}`);
  if (q.expectedDefense) parts.push(`Schutz: ${String(q.expectedDefense).trim()}`);

  const text = parts.filter(Boolean).join(" — ");
  if (!text) return undefined;

  return {
    title: q.title ? String(q.title).trim() : undefined,
    text,
    tasks,
    attackPrompt: q.attackPrompt ? String(q.attackPrompt).trim() : undefined,
    expectedDefense: q.expectedDefense ? String(q.expectedDefense).trim() : undefined,
  };
}

export function normalizeFastFinisherQuestText(
  config?: LiveFacilitatorConfig | Record<string, unknown>
): string | undefined {
  if (!config || typeof config !== "object") return undefined;
  const c = config as LiveFacilitatorConfig;
  const fromRedTeam = normalizeFastFinisherQuest(c.fastFinisherRedTeamQuest);
  if (fromRedTeam) return fromRedTeam.text;
  const fromQuest = normalizeFastFinisherQuest(c.fastFinisherQuest);
  return fromQuest?.text;
}

export function normalizeTwoTruthsSets(
  config?: LiveFacilitatorConfig | Record<string, unknown>
): NormalizedTwoTruthsSet[] {
  if (!config || typeof config !== "object") return [];
  const c = config as LiveFacilitatorConfig;

  if (Array.isArray(c.twoTruthsItems) && c.twoTruthsItems.length > 0) {
    return c.twoTruthsItems.map((set: TwoTruthsSet, idx: number) => ({
      id: set.id || `set-${idx + 1}`,
      title: set.title || `Runde ${idx + 1}`,
      statements: (set.statements || []).map((st) => ({
        text: st.text,
        isLie: Boolean(st.isLie),
        explanation: st.explanation || "",
        sourceSlug: st.sourceSlug,
      })),
    }));
  }

  const legacy = c.twoTruthsAndALie;
  if (legacy?.statements && legacy.statements.length > 0) {
    return [
      {
        id: "module-set-1",
        title: legacy.title || "Two Truths & an AI Lie",
        prompt: legacy.prompt,
        statements: legacy.statements.map((st) => {
          const isLie =
            typeof st.isLie === "boolean"
              ? st.isLie
              : typeof st.isTruth === "boolean"
                ? !st.isTruth
                : false;
          const src = st.source || st.sourceSlug;
          const fallbackExplanation = isLie
            ? `KI-Halluzination — ${src || "[Nicht in Quelle]"}.`
            : `Belegt durch ${src || "Projekt-Korpus"}.`;
          return {
            text: st.text,
            isLie,
            explanation: st.explanation || fallbackExplanation,
            sourceSlug: st.sourceSlug || st.source,
          };
        }),
      },
    ];
  }

  return [];
}

export function normalizeLiveFacilitatorConfig(
  raw?: LiveFacilitatorConfig | Record<string, unknown>
): NormalizedFacilitatorConfig {
  if (!raw || typeof raw !== "object") {
    return { twoTruthsSets: [] };
  }
  const c = raw as LiveFacilitatorConfig;

  let bcg: NormalizedBcgBanner | undefined;
  if (c.bcgStudyStat?.headline) {
    bcg = {
      kind: "frontier",
      headline: c.bcgStudyStat.headline,
      insideFrontier: c.bcgStudyStat.insideFrontier,
      outsideFrontier: c.bcgStudyStat.outsideFrontier,
      source: c.bcgStudyStat.source,
    };
  } else if (c.bcgStat?.headline || c.bcgStat?.stat) {
    bcg = {
      kind: "stat",
      headline: c.bcgStat.headline || "Empirischer Kontext-Effekt",
      stat: c.bcgStat.stat,
      note: c.bcgStat.note,
      source: c.bcgStat.source,
    };
  }

  const twoTruthsSets = normalizeTwoTruthsSets(c);

  let hallucinationBounty: NormalizedHallucinationBounty | undefined;
  if (c.hallucinationBountySnippet?.prompt) {
    hallucinationBounty = {
      prompt: c.hallucinationBountySnippet.prompt,
      sampleOutput: c.hallucinationBountySnippet.sampleOutput,
      plantedLies: c.hallucinationBountySnippet.plantedLies,
      lieHighlights: c.hallucinationBountySnippet.lieHighlights,
    };
  } else if (c.hallucinationBounty?.challenge || c.hallucinationBounty?.prompt) {
    hallucinationBounty = {
      title: c.hallucinationBounty.title,
      prompt: c.hallucinationBounty.challenge || c.hallucinationBounty.prompt || "",
      reward: c.hallucinationBounty.reward,
    };
  }

  const fastFinisherQuest =
    normalizeFastFinisherQuest(c.fastFinisherRedTeamQuest) ||
    normalizeFastFinisherQuest(c.fastFinisherQuest);

  const lethalTrifectaScenario = normalizeTrifectaScenario(c.lethalTrifectaScenario);

  let anonymizationSample: NormalizedAnonymizationSample | undefined;
  if (c.anonymizationSample) {
    const a = c.anonymizationSample;
    const rawSnippet = String(a.rawSnippet || a.before || "").trim();
    const maskedSnippet = String(a.maskedSnippet || a.after || "").trim();
    const multiplierLabel = a.multiplierLabel || a.rule;
    if (rawSnippet || maskedSnippet) {
      anonymizationSample = {
        title: a.title,
        rawSnippet,
        maskedSnippet,
        multiplierLabel,
      };
    }
  }

  return {
    bcg,
    twoTruthsSets,
    hallucinationBounty,
    fastFinisherQuest,
    fastFinisherQuestText: fastFinisherQuest?.text,
    lethalTrifectaScenario,
    anonymizationSample,
  };
}
