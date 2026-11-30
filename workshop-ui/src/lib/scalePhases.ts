import type { PhaseGroup, WorkshopPhase } from "../types/workshop";

export interface PhaseGroupMinutes {
  demo: number;
  "aha-kern": number;
  "praxis-pfad": number;
  debrief: number;
  total: number;
  coreAndDemo: number;
  praxisAndDebrief: number;
}

/**
 * Computes exact summed minutes per `phaseGroup` (`demo`, `aha-kern`, `praxis-pfad`, `debrief`)
 * so Beamer Stage headers stay 100% consistent with the scaled phase timeline.
 */
export function computePhaseGroupMinutes(
  phases: Pick<WorkshopPhase, "phaseGroup" | "durationMin">[]
): PhaseGroupMinutes {
  const sums: Record<PhaseGroup, number> = {
    demo: 0,
    "aha-kern": 0,
    "praxis-pfad": 0,
    debrief: 0,
  };

  for (const p of phases) {
    const mins = Number.isFinite(p.durationMin) ? Math.max(0, Math.round(p.durationMin)) : 0;
    if (p.phaseGroup in sums) {
      sums[p.phaseGroup] += mins;
    }
  }

  const total = sums.demo + sums["aha-kern"] + sums["praxis-pfad"] + sums.debrief;
  return {
    ...sums,
    total,
    coreAndDemo: sums.demo + sums["aha-kern"],
    praxisAndDebrief: sums["praxis-pfad"] + sums.debrief,
  };
}

/**
 * Allocates `targetTotal` integer minutes across items proportionally to `durations`
 * using Hamilton largest-remainder allocation with a floor of `minPerItem`
 * (clamped if `durations.length * minPerItem > targetTotal`), guaranteeing `sum(result) === targetTotal`.
 */
export function scaleDurationsExact(
  durations: number[],
  targetTotal: number,
  minPerItem = 2
): number[] {
  const n = durations.length;
  if (n === 0) return [];

  const safeTarget = Math.max(0, Math.round(targetTotal));
  const safeMin = Math.max(0, Math.round(minPerItem));
  const floorMin = n * safeMin > safeTarget ? Math.floor(safeTarget / n) : safeMin;

  const remTarget = safeTarget - n * floorMin;
  if (remTarget <= 0) {
    return Array<number>(n).fill(floorMin);
  }

  const sanitized = durations.map((d) => (Number.isFinite(d) && d > 0 ? d : 0));
  const baseSum = sanitized.reduce((acc, d) => acc + d, 0);
  const exact = sanitized.map((d) =>
    baseSum > 0 ? (d / baseSum) * safeTarget : safeTarget / n
  );

  const weights = exact.map((e) => Math.max(0, e - floorMin));
  const weightSum = weights.reduce((acc, w) => acc + w, 0);
  const shares = weights.map((w) =>
    weightSum > 0 ? (w / weightSum) * remTarget : remTarget / n
  );

  const floors = shares.map((s) => Math.floor(s));
  const allocated = floors.reduce((acc, f) => acc + f, 0);
  const remaining = remTarget - allocated;

  const order = shares
    .map((s, idx) => ({ idx, rem: s - floors[idx] }))
    .sort((a, b) => (b.rem !== a.rem ? b.rem - a.rem : a.idx - b.idx));

  const result = floors.map((f) => floorMin + f);
  for (let k = 0; k < remaining; k++) {
    result[order[k % n].idx] += 1;
  }
  return result;
}

const WALL_CLOCK_RE = /^\d{1,2}:\d{2}[–-]\d{1,2}:\d{2}$/;
const TRAILING_MIN_RANGE_RE = /^\d{1,3}\s*[–-]\s*\d{1,3}\s*Min\.?$/i;
const INLINE_MIN_SUFFIX_RE = /\s*·\s*\d+\s*Min\.?/g;

/**
 * Scales `phases` durations cleanly to `targetTotal` and keeps `timeRange` consistent:
 * - Wall-clock ranges (`11:00–11:10`) stay unchanged when `targetTotal === baseTotal`,
 *   otherwise become cumulative `Min. ${start}–${end}`.
 * - Trailing minute ranges (`00–10 Min.`) stay formatted as zero-padded `${start}–${end} Min.`.
 * - Label ranges with inline `· X Min.` (e.g. `"Start · 5 Min."`) strip the stale duration suffix.
 */
export function scalePhasesExact(phases: WorkshopPhase[], targetTotal: number): WorkshopPhase[] {
  if (phases.length === 0) return [];

  const safeTarget = Math.max(0, Math.round(targetTotal));
  const baseTotal = phases.reduce((sum, p) => sum + p.durationMin, 0);
  const allPositive = phases.every((p) => Number.isFinite(p.durationMin) && p.durationMin > 0);
  const minFloor = Math.min(2, ...phases.map((p) => (p.durationMin > 0 ? p.durationMin : 2)));
  const scaledDurations =
    safeTarget === Math.round(baseTotal) && allPositive
      ? phases.map((p) => Math.round(p.durationMin))
      : scaleDurationsExact(
          phases.map((p) => p.durationMin),
          safeTarget,
          Math.max(1, minFloor)
        );

  let elapsed = 0;
  return phases.map((phase, idx) => {
    const durationMin = scaledDurations[idx];
    const start = elapsed;
    const end = elapsed + durationMin;
    elapsed = end;

    let timeRange = phase.timeRange;
    const trimmedRange = phase.timeRange.trim();
    if (WALL_CLOCK_RE.test(trimmedRange)) {
      timeRange = safeTarget === Math.round(baseTotal) ? phase.timeRange : `Min. ${start}–${end}`;
    } else if (/^Min\.\s*\d+[–-]\d+$/i.test(trimmedRange)) {
      timeRange = `Min. ${start}–${end}`;
    } else if (TRAILING_MIN_RANGE_RE.test(trimmedRange)) {
      const pad = (n: number) => String(n).padStart(2, "0");
      timeRange = `${pad(start)}–${pad(end)} Min.`;
    } else if (/·\s*\d+\s*Min\.?/.test(phase.timeRange)) {
      timeRange = phase.timeRange.replace(INLINE_MIN_SUFFIX_RE, "").trim();
    }

    return {
      ...phase,
      durationMin,
      timeRange,
    };
  });
}
