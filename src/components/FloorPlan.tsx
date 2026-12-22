import { useEffect, useRef, useState } from 'react';
import type { CustomerRecord, SimResult } from '../sim/types';
import type { AreaId } from '../sim/bottleneck';

const WALK = 1.5; // sim-minutes per movement leg
const SLOT_COLS = 8;

const ENTRANCE = { x: 50, y: 195 };
const EXIT = { x: 672, y: 195 };
const slotPos = (i: number) => ({
  x: 348 - (i % SLOT_COLS) * 27,
  y: 78 + Math.floor(i / SLOT_COLS) * 30,
});
const counterPos = (k: number) => ({ x: 515, y: 78 + k * 115 });

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

interface Dot {
  key: number;
  x: number;
  y: number;
  cls: string;
}

function positionOf(c: CustomerRecord, t: number, waitIdx: number): Dot | null {
  if (t < c.arrival) return null;
  const key = c.id;

  if (c.outcome === 'abandoned') {
    const p = (t - c.arrival) / WALK;
    if (p >= 1) return null;
    return { key, x: lerp(ENTRANCE.x, EXIT.x, p), y: lerp(ENTRANCE.y, EXIT.y, p) + 14, cls: 'leaving' };
  }
  if (c.serviceStart === undefined || t < c.serviceStart) {
    const s = slotPos(waitIdx);
    if (t < c.arrival + WALK) {
      const p = (t - c.arrival) / WALK;
      return { key, x: lerp(ENTRANCE.x, s.x, p), y: lerp(ENTRANCE.y, s.y, p), cls: 'waiting' };
    }
    return { key, x: s.x, y: s.y, cls: 'waiting' };
  }
  const cp = counterPos(c.counterId ?? 0);
  if (t < c.serviceStart + WALK) {
    const s = slotPos(0);
    const p = (t - c.serviceStart) / WALK;
    return { key, x: lerp(s.x, cp.x, p), y: lerp(s.y, cp.y, p), cls: 'serving' };
  }
  if (c.serviceEnd === undefined || t <= c.serviceEnd) {
    return { key, x: cp.x, y: cp.y, cls: 'serving' };
  }
  const p = (t - c.serviceEnd) / WALK;
  if (p >= 1) return null;
  return { key, x: lerp(cp.x, EXIT.x, p), y: lerp(cp.y, EXIT.y, p), cls: 'leaving' };
}

export default function FloorPlan({ result, hot }: { result: SimResult; hot: AreaId }) {
  const { config, customers, kpis } = result;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(12); // sim-minutes per real second
  const raf = useRef(0);
  const last = useRef<number>(0);

  useEffect(() => {
    setT(0);
    setPlaying(true);
  }, [result]);

  useEffect(() => {
    if (!playing) return;
    const step = (now: number) => {
      const dt = last.current ? (now - last.current) / 1000 : 0;
      last.current = now;
      setT((prev) => {
        const next = prev + dt * speed;
        if (next >= config.duration) {
          setPlaying(false);
          return config.duration;
        }
        return next;
      });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf.current);
      last.current = 0;
    };
  }, [playing, speed, config.duration]);

  const dots: Dot[] = [];
  const busyCounters = new Set<number>();
  let waitIdx = 0;
  for (const c of customers) {
    if (c.arrival > t) break;
    const waiting =
      c.outcome !== 'abandoned' && (c.serviceStart === undefined || t < c.serviceStart);
    const d = positionOf(c, t, waiting ? waitIdx : 0);
    if (waiting) waitIdx++;
    if (d) {
      dots.push(d);
      if (d.cls === 'serving' && c.counterId !== undefined && c.serviceStart !== undefined && t >= c.serviceStart)
        busyCounters.add(c.counterId);
    }
  }

  const zoneClass = (area: AreaId) => `zone${hot === area ? ' hot' : ''}`;
  const mm = String(Math.floor(t % 60)).padStart(2, '0');
  const hh = String(Math.floor(t / 60)).padStart(2, '0');

  return (
    <div className="panel">
      <h2>Floor plan</h2>
      <div className="floor-toolbar">
        <button onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play'}</button>
        <button onClick={() => { setT(0); setPlaying(true); }}>Restart</button>
        <label>
          speed&nbsp;
          <input type="range" min={1} max={60} value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))} />
          &nbsp;{speed}x
        </label>
        <span className="clock">
          sim {hh}:{mm} / {Math.floor(config.duration / 60)}h{String(config.duration % 60).padStart(2, '0')}
        </span>
      </div>
      <svg className="floor" viewBox="0 0 720 380">
        {/* zones */}
        <rect className={zoneClass('entrance')} x={10} y={150} width={80} height={90} rx={8} />
        <text className="zone-label" x={50} y={165} textAnchor="middle">Entrance</text>

        <rect className={zoneClass('waitingArea')} x={130} y={40} width={240} height={300} rx={8} />
        <text className="zone-label" x={250} y={58} textAnchor="middle">
          Waiting area (cap {config.capacity}) — {waitIdx} waiting
        </text>

        {Array.from({ length: Math.max(config.capacity, 1) }).map((_, i) => {
          const s = slotPos(i);
          return <rect key={i} className="slot" x={s.x - 8} y={s.y - 8} width={16} height={16} rx={4} />;
        })}

        {[0, 1, 2].map((k) => {
          const active = k < config.activeCounters;
          const pos = counterPos(k);
          const isBusy = busyCounters.has(k);
          const util = kpis.counterUtilization[k];
          const cls = `zone counter${active ? '' : ' off'}${isBusy ? ' busy' : ''}${hot === 'counters' && active ? ' hot' : ''}`;
          return (
            <g key={k}>
              <rect className={cls} x={455} y={pos.y - 32} width={120} height={64} rx={8} />
              <text className="zone-label" x={515} y={pos.y - 16} textAnchor="middle">
                Counter {k + 1}{active ? '' : ' (closed)'}
              </text>
              {active && (
                <text className="zone-label" x={515} y={pos.y + 26} textAnchor="middle">
                  {util !== undefined ? `${(util * 100).toFixed(0)}% busy` : ''}
                </text>
              )}
            </g>
          );
        })}

        <rect className="zone" x={630} y={150} width={80} height={90} rx={8} />
        <text className="zone-label" x={670} y={165} textAnchor="middle">Exit</text>

        {/* flow arrows */}
        <path d="M92 195 H126" stroke="#3a4c74" strokeWidth={2} markerEnd="url(#arr)" />
        <path d="M372 195 H450" stroke="#3a4c74" strokeWidth={2} markerEnd="url(#arr)" />
        <path d="M577 195 H626" stroke="#3a4c74" strokeWidth={2} markerEnd="url(#arr)" />
        <defs>
          <marker id="arr" viewBox="0 0 8 8" refX={7} refY={4} markerWidth={6} markerHeight={6} orient="auto">
            <path d="M0 0 L8 4 L0 8 z" fill="#3a4c74" />
          </marker>
        </defs>

        {/* customers */}
        {dots.map((d) => (
          <circle key={d.key} className={`dot ${d.cls}`} cx={d.x} cy={d.y} r={6} />
        ))}
      </svg>
    </div>
  );
}
