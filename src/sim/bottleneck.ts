import type { SimResult } from './types';

export type AreaId = 'entrance' | 'waitingArea' | 'counters';

export interface AreaScore {
  area: AreaId;
  label: string;
  /** 0..1 congestion score, comparable across areas */
  score: number;
  evidence: string[];
}

export interface BottleneckReport {
  ranking: AreaScore[];
  top: AreaScore;
  busiestCounter: { counterId: number; utilization: number } | null;
}

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const mins = (x: number) => `${x.toFixed(1)} min`;

/** Score each zone from measured KPIs and rank them. */
export function detectBottleneck(result: SimResult): BottleneckReport {
  const { kpis, config } = result;
  const areas: AreaScore[] = [];

  areas.push({
    area: 'counters',
    label: 'Counters',
    score: kpis.utilization,
    evidence: [
      `utilization ${pct(kpis.utilization)} across ${config.activeCounters} active counter(s)`,
      `avg wait ${mins(kpis.avgWaitMin)}, p95 ${mins(kpis.p95WaitMin)}`,
      `throughput ${kpis.throughputPerHour.toFixed(1)}/hr`,
    ],
  });

  const waitPressure =
    config.capacity > 0
      ? Math.max(kpis.queueFullFraction, kpis.avgQueueLen / config.capacity)
      : kpis.abandoned > 0
        ? 1
        : 0;
  areas.push({
    area: 'waitingArea',
    label: 'Waiting area',
    score: Math.min(1, waitPressure + kpis.abandonmentRate),
    evidence: [
      `avg queue length ${kpis.avgQueueLen.toFixed(1)} of capacity ${config.capacity}`,
      `queue full ${pct(kpis.queueFullFraction)} of the time`,
      `${kpis.abandoned} customer(s) turned away (${pct(kpis.abandonmentRate)})`,
    ],
  });

  areas.push({
    area: 'entrance',
    label: 'Entrance',
    score: kpis.abandonmentRate,
    evidence: [
      `${kpis.arrived} arrivals over ${config.duration} min (${(kpis.arrived / (config.duration / 60)).toFixed(1)}/hr)`,
      `${kpis.abandoned} balked at the door (${pct(kpis.abandonmentRate)})`,
    ],
  });

  const ranking = [...areas].sort((a, b) => b.score - a.score);

  let busiestCounter: BottleneckReport['busiestCounter'] = null;
  if (kpis.counterUtilization.length > 0) {
    let idx = 0;
    for (let i = 1; i < kpis.counterUtilization.length; i++) {
      if (kpis.counterUtilization[i] > kpis.counterUtilization[idx]) idx = i;
    }
    busiestCounter = { counterId: idx, utilization: kpis.counterUtilization[idx] };
  }

  return { ranking, top: ranking[0], busiestCounter };
}
