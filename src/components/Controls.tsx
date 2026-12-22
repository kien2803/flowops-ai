import type { SimConfig } from '../sim/types';
import { MAX_COUNTERS } from '../sim/types';

interface Props {
  config: SimConfig;
  onChange: (c: SimConfig) => void;
}

interface Field {
  key: keyof SimConfig;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  decimals?: number;
}

const FIELDS: Field[] = [
  { key: 'arrivalRate', label: 'Arrival rate', min: 0, max: 10, step: 0.1, unit: 'cust/min', decimals: 1 },
  { key: 'serviceDuration', label: 'Service duration', min: 0.5, max: 15, step: 0.5, unit: 'min', decimals: 1 },
  { key: 'activeCounters', label: 'Active counters', min: 1, max: MAX_COUNTERS, step: 1, unit: '' },
  { key: 'capacity', label: 'Waiting capacity', min: 0, max: 30, step: 1, unit: 'places' },
  { key: 'duration', label: 'Sim horizon', min: 60, max: 720, step: 60, unit: 'min' },
  { key: 'seed', label: 'RNG seed', min: 0, max: 9999, step: 1, unit: '' },
];

export default function Controls({ config, onChange }: Props) {
  return (
    <div className="panel">
      <h2>Simulation controls</h2>
      {FIELDS.map((f) => (
        <div className="control" key={f.key}>
          <label>
            <span>{f.label}</span>
            <output>
              {f.decimals ? config[f.key].toFixed(f.decimals) : config[f.key]}
              {f.unit ? ` ${f.unit}` : ''}
            </output>
          </label>
          <input
            type="range"
            min={f.min}
            max={f.max}
            step={f.step}
            value={config[f.key]}
            onChange={(e) =>
              onChange({ ...config, [f.key]: Number(e.target.value) })
            }
          />
        </div>
      ))}
    </div>
  );
}
