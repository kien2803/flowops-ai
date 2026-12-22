import { mulberry32, exponential } from './rng';
import type { CustomerRecord, Kpis, SimConfig, SimEvent, SimResult } from './types';

/**
 * Discrete-event simulation: Poisson arrivals → FIFO waiting area (bounded by
 * capacity) → one of N counters → exit. Arrivals finding a full queue abandon.
 * Events after `config.duration` are dropped; customers still inside at the
 * horizon keep outcome 'waiting' / 'inService'.
 */
export function simulate(config: SimConfig): SimResult {
  const { activeCounters, capacity, duration } = config;
  const rng = mulberry32(config.seed);

  const events: SimEvent[] = [];
  const customers: CustomerRecord[] = [];
  const queue: number[] = [];
  const busyUntil: number[] = new Array(activeCounters).fill(-1);
  const serving: (number | null)[] = new Array(activeCounters).fill(null);
  const busyTime: number[] = new Array(activeCounters).fill(0);
  const counterServed: number[] = new Array(activeCounters).fill(0);

  let nextArrival =
    config.arrivalRate > 0 ? exponential(rng, 1 / config.arrivalRate) : Infinity;
  let clock = 0;
  let lastT = 0;
  let queueArea = 0;
  let fullArea = 0;
  let maxQueueLen = 0;

  const advanceClock = (to: number) => {
    queueArea += queue.length * (to - lastT);
    if (capacity > 0 && queue.length >= capacity) fullArea += to - lastT;
    lastT = to;
    clock = to;
  };

  const startService = (c: CustomerRecord, counterId: number, at: number) => {
    c.serviceStart = at;
    c.counterId = counterId;
    c.outcome = 'inService';
    const service = exponential(rng, config.serviceDuration);
    busyUntil[counterId] = at + service;
    serving[counterId] = c.id;
    events.push({ t: at, type: 'serviceStart', customerId: c.id, counterId });
  };

  const endService = (counterId: number, at: number) => {
    const cid = serving[counterId]!;
    const c = customers[cid];
    c.serviceEnd = at;
    c.outcome = 'served';
    busyTime[counterId] += at - c.serviceStart!;
    counterServed[counterId] += 1;
    serving[counterId] = null;
    busyUntil[counterId] = -1;
    events.push({ t: at, type: 'serviceEnd', customerId: cid, counterId });
  };

  while (true) {
    let nextEnd = Infinity;
    let endIdx = -1;
    for (let i = 0; i < activeCounters; i++) {
      if (busyUntil[i] >= clock && busyUntil[i] < nextEnd) {
        nextEnd = busyUntil[i];
        endIdx = i;
      }
    }
    const canArrive = nextArrival <= duration;
    const canEnd = nextEnd <= duration;
    if (!canArrive && !canEnd) break;

    if (canArrive && (!canEnd || nextArrival < nextEnd)) {
      advanceClock(nextArrival);
      const c: CustomerRecord = {
        id: customers.length,
        arrival: clock,
        outcome: 'waiting',
      };
      customers.push(c);
      events.push({ t: clock, type: 'arrival', customerId: c.id });

      const freeIdx = busyUntil.findIndex((u) => u <= clock);
      if (queue.length === 0 && freeIdx >= 0) {
        startService(c, freeIdx, clock);
      } else if (queue.length < capacity) {
        queue.push(c.id);
        if (queue.length > maxQueueLen) maxQueueLen = queue.length;
      } else {
        c.outcome = 'abandoned';
        events.push({ t: clock, type: 'abandon', customerId: c.id });
      }
      nextArrival =
        config.arrivalRate > 0
          ? clock + exponential(rng, 1 / config.arrivalRate)
          : Infinity;
    } else {
      advanceClock(nextEnd);
      endService(endIdx, clock);
      if (queue.length > 0) {
        const cid = queue.shift()!;
        startService(customers[cid], endIdx, clock);
      }
    }
  }

  advanceClock(duration);

  const kpis = computeKpis(
    customers,
    busyTime,
    counterServed,
    queueArea,
    fullArea,
    maxQueueLen,
    config,
  );
  return { config, events, customers, kpis };
}

function computeKpis(
  customers: CustomerRecord[],
  busyTime: number[],
  counterServed: number[],
  queueArea: number,
  fullArea: number,
  maxQueueLen: number,
  config: SimConfig,
): Kpis {
  const arrived = customers.length;
  const servedRecs = customers.filter((c) => c.outcome === 'served');
  const served = servedRecs.length;
  const abandoned = customers.filter((c) => c.outcome === 'abandoned').length;

  const waits = servedRecs
    .map((c) => c.serviceStart! - c.arrival)
    .sort((a, b) => a - b);
  const avgWait = served > 0 ? waits.reduce((s, w) => s + w, 0) / served : 0;
  const p95Wait = served > 0 ? waits[Math.min(served - 1, Math.floor(0.95 * served))] : 0;

  const totalBusy = busyTime.reduce((s, b) => s + b, 0);

  return {
    arrived,
    served,
    abandoned,
    abandonmentRate: arrived > 0 ? abandoned / arrived : 0,
    avgWaitMin: avgWait,
    p95WaitMin: p95Wait,
    avgQueueLen: config.duration > 0 ? queueArea / config.duration : 0,
    maxQueueLen,
    queueFullFraction: config.duration > 0 ? fullArea / config.duration : 0,
    utilization:
      config.duration > 0 && config.activeCounters > 0
        ? totalBusy / (config.activeCounters * config.duration)
        : 0,
    counterUtilization: busyTime.map((b) =>
      config.duration > 0 ? b / config.duration : 0,
    ),
    counterServed: [...counterServed],
    throughputPerHour: config.duration > 0 ? served / (config.duration / 60) : 0,
  };
}
