export const MAX_COUNTERS = 3;

export interface SimConfig {
  /** mean arrivals per minute (Poisson) */
  arrivalRate: number;
  /** mean service minutes per customer (exponential) */
  serviceDuration: number;
  /** 1..MAX_COUNTERS */
  activeCounters: number;
  /** max customers in the waiting area; arrivals beyond this abandon */
  capacity: number;
  /** simulation horizon in minutes */
  duration: number;
  seed: number;
}

export type SimEventType = 'arrival' | 'serviceStart' | 'serviceEnd' | 'abandon';

export interface SimEvent {
  t: number;
  type: SimEventType;
  customerId: number;
  counterId?: number;
}

export type CustomerOutcome = 'served' | 'abandoned' | 'waiting' | 'inService';

export interface CustomerRecord {
  id: number;
  arrival: number;
  serviceStart?: number;
  serviceEnd?: number;
  counterId?: number;
  outcome: CustomerOutcome;
}

export interface Kpis {
  arrived: number;
  served: number;
  abandoned: number;
  abandonmentRate: number;
  avgWaitMin: number;
  p95WaitMin: number;
  avgQueueLen: number;
  maxQueueLen: number;
  /** fraction of the horizon the waiting area was full */
  queueFullFraction: number;
  /** mean busy fraction across active counters */
  utilization: number;
  counterUtilization: number[];
  counterServed: number[];
  throughputPerHour: number;
}

export interface SimResult {
  config: SimConfig;
  events: SimEvent[];
  customers: CustomerRecord[];
  kpis: Kpis;
}

export const DEFAULT_CONFIG: SimConfig = {
  arrivalRate: 2.0,
  serviceDuration: 4.0,
  activeCounters: 2,
  capacity: 10,
  duration: 240,
  seed: 42,
};
