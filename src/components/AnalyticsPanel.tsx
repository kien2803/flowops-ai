import type { SimResult } from '../sim/types';
import type { BottleneckReport } from '../sim/bottleneck';

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const mins = (x: number) => `${x.toFixed(1)} min`;

function Kpi({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className={`kpi ${tone ?? ''}`}>
      <div className="v">{value}</div>
      <div className="k">{label}</div>
    </div>
  );
}

export default function AnalyticsPanel({
  result,
  bottleneck,
}: {
  result: SimResult;
  bottleneck: BottleneckReport;
}) {
  const { kpis } = result;
  return (
    <>
      <div className="panel">
        <h2>KPIs</h2>
        <div className="kpi-grid">
          <Kpi label="Arrived" value={String(kpis.arrived)} />
          <Kpi label="Served" value={String(kpis.served)} tone="good" />
          <Kpi
            label={`Abandoned (${pct(kpis.abandonmentRate)})`}
            value={String(kpis.abandoned)}
            tone={kpis.abandonmentRate > 0.1 ? 'bad' : undefined}
          />
          <Kpi
            label="Avg wait"
            value={mins(kpis.avgWaitMin)}
            tone={kpis.avgWaitMin > 10 ? 'warn' : undefined}
          />
          <Kpi label="P95 wait" value={mins(kpis.p95WaitMin)} />
          <Kpi label="Avg queue" value={kpis.avgQueueLen.toFixed(1)} />
          <Kpi label="Max queue" value={String(kpis.maxQueueLen)} />
          <Kpi
            label="Utilization"
            value={pct(kpis.utilization)}
            tone={kpis.utilization > 0.85 ? 'warn' : undefined}
          />
          <Kpi label="Throughput" value={`${kpis.throughputPerHour.toFixed(1)}/hr`} />
        </div>
      </div>

      <div className="panel">
        <h2>Bottleneck analysis</h2>
        {bottleneck.ranking.map((a, i) => (
          <div className="bar-row" key={a.area}>
            <span className="lbl">
              {i === 0 ? '▶ ' : ''}
              {a.label}
            </span>
            <div className="bar">
              <div className={i === 0 ? 'hot' : ''} style={{ width: `${a.score * 100}%` }} />
            </div>
            <span className="val">{pct(a.score)}</span>
          </div>
        ))}
        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 10 }}>
          <strong>Most congested: {bottleneck.top.label}.</strong>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
            {bottleneck.top.evidence.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
            {bottleneck.busiestCounter && (
              <li>
                busiest: counter {bottleneck.busiestCounter.counterId + 1} at{' '}
                {pct(bottleneck.busiestCounter.utilization)} utilization
              </li>
            )}
          </ul>
        </div>
      </div>
    </>
  );
}
