# FLOWOPS AI — Smart Queue Simulator

Deterministic discrete-event queue simulator for a service center (1 entrance, 1 FIFO waiting area bounded by `capacity`, up to `MAX_COUNTERS = 3` active counters, 1 exit) with bottleneck detection and operational recommendations.

## Scripts

- `npm run dev` — start Vite dev server (`http://localhost:5174`)
- `npm test` — run unit tests with Vitest
- `npm run typecheck` — run TypeScript type checking
- `npm run build` — type-check and build production bundle

## KPI definitions

All metrics are defined by the `Kpis` interface in `src/sim/types.ts` and computed by `computeKpis` in `src/sim/engine.ts` over the simulation horizon `[0, config.duration]` (where `config.duration` is in minutes).

Events occurring after `config.duration` are dropped; customers still waiting or mid-service at the horizon keep `outcome: 'waiting'` or `'inService'` and are excluded from `served` and wait-time calculations. All ratio/rate metrics guard against division by zero and return `0` when their denominator is `0`.

| Field (`Kpis`) | Unit | Formula (matching `src/sim/engine.ts`) | Notes |
| --- | --- | --- | --- |
| `arrived` | customers | `customers.length` | Total arrivals at or before `config.duration`. |
| `served` | customers | `customers.filter(c => c.outcome === 'served').length` | Customers whose service completed at or before `config.duration`. |
| `abandoned` | customers | `customers.filter(c => c.outcome === 'abandoned').length` | Arrivals finding no immediately free counter (with empty queue) and `queue.length >= config.capacity`. |
| `abandonmentRate` | fraction `[0, 1]` | `arrived > 0 ? abandoned / arrived : 0` | Fraction of arrived customers who abandoned. |
| `avgWaitMin` | minutes | `served > 0 ? sum(c.serviceStart - c.arrival) / served : 0` | Mean wait across `served` customers (`outcome === 'served'`). |
| `p95WaitMin` | minutes | `served > 0 ? waits[Math.min(served - 1, Math.floor(0.95 * served))] : 0` | 95th-percentile wait from `waits`, the ascending-sorted array of `c.serviceStart - c.arrival` over `served` customers. |
| `avgQueueLen` | customers | `config.duration > 0 ? queueArea / config.duration : 0` | Time-weighted average waiting-area length, where `queueArea = sum(queue.length * (to - lastT))` integrated over `[0, config.duration]`. |
| `maxQueueLen` | customers | `max(queue.length)` | Peak number of customers waiting in the queue during `[0, config.duration]`. |
| `queueFullFraction` | fraction `[0, 1]` | `config.duration > 0 ? fullArea / config.duration : 0` | Fraction of `[0, config.duration]` with `config.capacity > 0 && queue.length >= config.capacity`, where `fullArea = sum(to - lastT)` over those intervals. |
| `utilization` | fraction `[0, 1]` | `(config.duration > 0 && config.activeCounters > 0) ? totalBusy / (config.activeCounters * config.duration) : 0` | Mean busy fraction across active counters, where `totalBusy = sum(busyTime)` and `busyTime[i]` sums `serviceEnd - serviceStart` for completed services on counter `i`. |
| `counterUtilization` | `number[]` `[0, 1]` | `busyTime.map(b => config.duration > 0 ? b / config.duration : 0)` | Per-counter busy fraction for each active counter `0..activeCounters - 1`. |
| `counterServed` | `number[]` (customers) | `[...counterServed]` | Per-counter count of completed services (`endService`) for each active counter `0..activeCounters - 1`. |
| `throughputPerHour` | customers / hour | `config.duration > 0 ? served / (config.duration / 60) : 0` | Completed services per hour over `config.duration` minutes. |
