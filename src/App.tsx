import { useMemo, useState } from 'react';
import { simulate } from './sim/engine';
import { detectBottleneck } from './sim/bottleneck';
import { recommend, optimizedConfig } from './sim/recommend';
import { DEFAULT_CONFIG, type SimConfig } from './sim/types';
import Controls from './components/Controls';
import FloorPlan from './components/FloorPlan';
import AnalyticsPanel from './components/AnalyticsPanel';
import ComparisonPanel from './components/ComparisonPanel';

export default function App() {
  const [config, setConfig] = useState<SimConfig>(DEFAULT_CONFIG);
  const result = useMemo(() => simulate(config), [config]);
  const bottleneck = useMemo(() => detectBottleneck(result), [result]);
  const recs = useMemo(() => recommend(result), [result]);
  const optimized = useMemo(
    () => (recs.length > 0 ? simulate(optimizedConfig(result)) : null),
    [result, recs],
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1>FLOWOPS AI — Smart Queue Simulator</h1>
        <p>
          Deterministic discrete-event simulation of customer flow through a service
          center: entrance → waiting area → counters → exit. Same seed and config
          always produce the same result.
        </p>
      </header>
      <div className="layout">
        <div>
          <Controls config={config} onChange={setConfig} />
        </div>
        <div>
          <FloorPlan result={result} hot={bottleneck.top.area} />
          <AnalyticsPanel result={result} bottleneck={bottleneck} />
          <ComparisonPanel baseline={result} optimized={optimized} recs={recs} />
        </div>
      </div>
    </div>
  );
}
