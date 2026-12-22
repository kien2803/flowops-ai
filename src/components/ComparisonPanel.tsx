import type { Recommendation } from '../sim/recommend';
import type { Kpis, SimResult } from '../sim/types';

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const mins = (x: number) => `${x.toFixed(1)} min`;

interface Row {
  label: string;
  get: (k: Kpis) => number;
  fmt: (x: number) => string;
  lowerIsBetter: boolean;
}

const ROWS: Row[] = [
  { label: 'Served', get: (k) => k.served, fmt: (x) => String(Math.round(x)), lowerIsBetter: false },
  { label: 'Abandoned', get: (k) => k.abandoned, fmt: (x) => String(Math.round(x)), lowerIsBetter: true },
  { label: 'Abandonment rate', get: (k) => k.abandonmentRate, fmt: pct, lowerIsBetter: true },
  { label: 'Avg wait', get: (k) => k.avgWaitMin, fmt: mins, lowerIsBetter: true },
  { label: 'P95 wait', get: (k) => k.p95WaitMin, fmt: mins, lowerIsBetter: true },
  { label: 'Avg queue', get: (k) => k.avgQueueLen, fmt: (x) => x.toFixed(1), lowerIsBetter: true },
  { label: 'Utilization', get: (k) => k.utilization, fmt: pct, lowerIsBetter: true },
  { label: 'Throughput/hr', get: (k) => k.throughputPerHour, fmt: (x) => x.toFixed(1), lowerIsBetter: false },
];

export default function ComparisonPanel({
  baseline,
  optimized,
  recs,
}: {
  baseline: SimResult;
  optimized: SimResult | null;
  recs: Recommendation[];
}) {
  return (
    <div className="panel">
      <h2>AI recommendations</h2>
      {recs.length === 0 && (
        <p className="empty">
          No changes recommended — the layout handles this load within healthy limits.
        </p>
      )}
      {recs.map((r) => (
        <div className="rec" key={r.id}>
          <h3>{r.title}</h3>
          <p>{r.rationale}</p>
          <ul>
            {r.evidence.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      ))}

      {optimized && (
        <>
          <h2 style={{ marginTop: 18 }}>Baseline vs optimized</h2>
          <table className="compare">
            <thead>
              <tr>
                <th>KPI</th>
                <th>Baseline</th>
                <th>Optimized</th>
                <th>Δ</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => {
                const b = r.get(baseline.kpis);
                const o = r.get(optimized.kpis);
                const delta = o - b;
                const better = r.lowerIsBetter ? delta < 0 : delta > 0;
                const cls = delta === 0 ? '' : better ? 'better' : 'worse';
                return (
                  <tr key={r.label}>
                    <td>{r.label}</td>
                    <td>{r.fmt(b)}</td>
                    <td className={cls}>{r.fmt(o)}</td>
                    <td className={cls}>
                      {delta === 0 ? '—' : `${delta > 0 ? '+' : '−'}${r.fmt(Math.abs(delta))}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
