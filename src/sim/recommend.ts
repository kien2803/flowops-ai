import type { SimConfig, SimResult } from './types';
import { MAX_COUNTERS } from './types';

export interface Recommendation {
  id: string;
  title: string;
  rationale: string;
  evidence: string[];
  apply: (c: SimConfig) => SimConfig;
}

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const mins = (x: number) => `${x.toFixed(1)} min`;

const HIGH_UTIL = 0.85;
const LOW_UTIL = 0.35;
const HIGH_ABANDON = 0.1;

/** Rule-based recommender; each suggestion carries the metrics behind it. */
export function recommend(result: SimResult): Recommendation[] {
  const { kpis, config } = result;
  const recs: Recommendation[] = [];

  if (kpis.utilization >= HIGH_UTIL && config.activeCounters < MAX_COUNTERS) {
    recs.push({
      id: 'open-counter',
      title: `Open counter ${config.activeCounters + 1}`,
      rationale: 'Counters are saturated; another counter directly adds throughput.',
      evidence: [
        `counter utilization ${pct(kpis.utilization)} (>= ${pct(HIGH_UTIL)} target ceiling)`,
        `avg wait ${mins(kpis.avgWaitMin)}, p95 ${mins(kpis.p95WaitMin)}`,
        `avg queue length ${kpis.avgQueueLen.toFixed(1)}`,
      ],
      apply: (c) => ({
        ...c,
        activeCounters: Math.min(MAX_COUNTERS, c.activeCounters + 1),
      }),
    });
  }

  if (
    kpis.abandonmentRate >= HIGH_ABANDON ||
    (kpis.queueFullFraction > 0.2 && kpis.utilization >= HIGH_UTIL)
  ) {
    const add = Math.max(2, Math.ceil(kpis.avgQueueLen));
    recs.push({
      id: 'expand-capacity',
      title: `Expand waiting area by ${add} places`,
      rationale:
        'Customers are being turned away at the door because the waiting area fills up.',
      evidence: [
        `${kpis.abandoned} abandoned (${pct(kpis.abandonmentRate)})`,
        `queue was full ${pct(kpis.queueFullFraction)} of the time`,
        `avg queue length ${kpis.avgQueueLen.toFixed(1)} vs capacity ${config.capacity}`,
      ],
      apply: (c) => ({ ...c, capacity: c.capacity + add }),
    });
  }

  if (kpis.utilization >= HIGH_UTIL && config.activeCounters >= MAX_COUNTERS) {
    recs.push({
      id: 'faster-service',
      title: 'Speed up service by ~15%',
      rationale:
        'All counters are already open and still saturated — the remaining lever is faster service (training, tooling, removing steps).',
      evidence: [
        `utilization ${pct(kpis.utilization)} with all ${MAX_COUNTERS} counters open`,
        `avg wait ${mins(kpis.avgWaitMin)}`,
      ],
      apply: (c) => ({ ...c, serviceDuration: c.serviceDuration * 0.85 }),
    });
  }

  if (kpis.utilization > 0 && kpis.utilization <= LOW_UTIL && config.activeCounters > 1) {
    recs.push({
      id: 'idle-counter',
      title: `Close counter ${config.activeCounters} (overstaffed)`,
      rationale: 'Counters sit idle most of the time; one fewer still covers demand.',
      evidence: [
        `utilization only ${pct(kpis.utilization)} (<= ${pct(LOW_UTIL)} floor)`,
        `avg wait ${mins(kpis.avgWaitMin)}`,
      ],
      apply: (c) => ({
        ...c,
        activeCounters: Math.max(1, c.activeCounters - 1),
      }),
    });
  }

  return recs;
}

/** Fold every recommendation into one optimized config. */
export function optimizedConfig(result: SimResult): SimConfig {
  return recommend(result).reduce((c, r) => r.apply(c), result.config);
}
