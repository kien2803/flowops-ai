# FLOWOPS AI — Smart Queue Simulator

Discrete-event service-center queue simulator (Poisson arrivals, bounded FIFO waiting area, N active counters, exponential service times) built with React, TypeScript, and Vite.

## Commands

```bash
npm run dev       # start Vite dev server on port 5174
npm run build     # typecheck and build
npm test          # run vitest suite
npm run typecheck # run tsc --noEmit
```

## KPI definitions

All metrics are returned in `SimResult.kpis` (`Kpis` in `src/sim/types.ts`) and computed by `computeKpis` in `src/sim/engine.ts` over a simulation horizon of `config.duration` minutes with `config.activeCounters` counters and waiting-area capacity `config.capacity`.

| Field (`Kpis`) | Unit | Formula | Edge cases / notes |
| --- | --- | --- | --- |
| `arrived` | customers | `customers.length` | Total arrivals with `t <= config.duration`. |
| `served` | customers | `count(c.outcome === 'served')` | Customers whose service finished within `config.duration`. |
| `abandoned` | customers | `count(c.outcome === 'abandoned')` | Arrivals that found `queue.length >= config.capacity` and left immediately. |
| `abandonmentRate` | ratio (0–1) | `abandoned / arrived` | `0` when `arrived === 0`. |
| `avgWaitMin` | minutes | `sum(c.serviceStart - c.arrival) / served` | Computed over served customers (`outcome === 'served'`); `0` when `served === 0`. |
| `p95WaitMin` | minutes | `waits[Math.min(served - 1, Math.floor(0.95 * served))]` | 95th-percentile wait among served customers, where `waits` is `(c.serviceStart - c.arrival)` sorted ascending; `0` when `served === 0`. |
| `avgQueueLen` | customers | `queueArea / config.duration` | Time-weighted integral `queueArea = ∫ queue.length(t) dt` over `[0, config.duration]`; `0` when `config.duration <= 0`. |
| `maxQueueLen` | customers | `max(queue.length)` | Peak waiting-area occupancy reached during the run. |
| `queueFullFraction` | ratio (0–1) | `fullArea / config.duration` | Fraction of `[0, config.duration]` with `config.capacity > 0 && queue.length >= config.capacity`; `0` when `config.duration <= 0`. |
| `utilization` | ratio (0–1) | `totalBusy / (config.activeCounters * config.duration)` | Mean busy fraction across active counters, where `totalBusy = sum(busyTime[i])` sums `serviceEnd - serviceStart` for completed services; `0` when `config.duration <= 0` or `config.activeCounters <= 0`. |
| `counterUtilization` | ratio[] (0–1) | `busyTime[i] / config.duration` | Per-counter busy fraction for each active counter `i`; `0` when `config.duration <= 0`. |
| `counterServed` | customers[] | `counterServed[i]` | Completed services handled by each active counter `i`. |
| `throughputPerHour` | customers/hour | `served / (config.duration / 60)` | Served customers per hour (`config.duration` converted from minutes to hours); `0` when `config.duration <= 0`. |

### Notes
- Customers still waiting or in service when the simulation reaches `config.duration` retain `outcome: 'waiting'` or `outcome: 'inService'` and are excluded from `served`, wait-time metrics (`avgWaitMin`, `p95WaitMin`), `busyTime`, and `throughputPerHour`.
