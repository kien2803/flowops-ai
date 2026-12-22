import { describe, expect, it } from 'vitest';
import { simulate } from './engine';
import { detectBottleneck } from './bottleneck';
import { recommend, optimizedConfig } from './recommend';
import type { SimConfig } from './types';

const base: SimConfig = {
  arrivalRate: 2,
  serviceDuration: 4,
  activeCounters: 2,
  capacity: 10,
  duration: 240,
  seed: 42,
};

describe('engine determinism', () => {
  it('same seed + config yields identical result', () => {
    const a = simulate(base);
    const b = simulate(base);
    expect(a.events).toEqual(b.events);
    expect(a.kpis).toEqual(b.kpis);
  });

  it('different seed yields a different event stream', () => {
    const a = simulate(base);
    const b = simulate({ ...base, seed: 7 });
    expect(a.events).not.toEqual(b.events);
  });
});

describe('edge cases', () => {
  it('zero arrivals → all KPIs finite and zeroed', () => {
    const r = simulate({ ...base, arrivalRate: 0 });
    expect(r.kpis.arrived).toBe(0);
    expect(r.kpis.served).toBe(0);
    for (const v of Object.values(r.kpis).flat()) {
      expect(Number.isFinite(v as number)).toBe(true);
    }
  });

  it('overloaded: heavy arrivals, tiny capacity → high abandonment, saturated counters', () => {
    const r = simulate({ ...base, arrivalRate: 30, capacity: 3, activeCounters: 1 });
    expect(r.kpis.abandonmentRate).toBeGreaterThan(0.5);
    expect(r.kpis.utilization).toBeGreaterThan(0.9);
  });

  it('queue never exceeds capacity and waits are non-negative', () => {
    const r = simulate({ ...base, arrivalRate: 6, capacity: 4, duration: 480 });
    expect(r.kpis.maxQueueLen).toBeLessThanOrEqual(4);
    for (const c of r.customers) {
      if (c.serviceStart !== undefined) {
        expect(c.serviceStart).toBeGreaterThanOrEqual(c.arrival);
        if (c.serviceEnd !== undefined) {
          expect(c.serviceEnd).toBeGreaterThan(c.serviceStart);
        }
      }
    }
  });

  it('inactive counters: 1 counter serves less than 3', () => {
    const one = simulate({ ...base, arrivalRate: 3, activeCounters: 1 });
    const three = simulate({ ...base, arrivalRate: 3, activeCounters: 3 });
    expect(three.kpis.served).toBeGreaterThanOrEqual(one.kpis.served);
    expect(three.kpis.avgWaitMin).toBeLessThanOrEqual(one.kpis.avgWaitMin);
    expect(one.kpis.counterUtilization).toHaveLength(1);
  });
});

describe('bottleneck + recommendations', () => {
  it('saturated counters surface as the bottleneck and trigger open-counter', () => {
    const r = simulate({ ...base, arrivalRate: 4, activeCounters: 1 });
    const report = detectBottleneck(r);
    expect(['counters', 'waitingArea']).toContain(report.top.area);
    const recs = recommend(r);
    expect(recs.some((x) => x.id === 'open-counter')).toBe(true);
    for (const rec of recs) expect(rec.evidence.length).toBeGreaterThan(0);
  });

  it('optimized config improves the bottleneck KPIs', () => {
    const r = simulate({ ...base, arrivalRate: 4, activeCounters: 1, capacity: 5 });
    const opt = simulate(optimizedConfig(r));
    expect(opt.kpis.avgWaitMin + opt.kpis.abandonmentRate).toBeLessThan(
      r.kpis.avgWaitMin + r.kpis.abandonmentRate,
    );
  });

  it('quiet config recommends closing a counter', () => {
    const r = simulate({ ...base, arrivalRate: 0.2, activeCounters: 3, duration: 480 });
    expect(recommend(r).some((x) => x.id === 'idle-counter')).toBe(true);
  });
});
