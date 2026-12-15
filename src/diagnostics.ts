import type { PlayerMetric } from './media/EmbedPlayer';

/** In-memory metrics log used by the diagnostics panel. Not persisted, never transmitted. */
export interface LoggedMetric extends PlayerMetric {
  at: number;
}

const log: LoggedMetric[] = [];
const listeners = new Set<() => void>();
let mounted = 0;
let peakMounted = 0;

export function record(m: PlayerMetric) {
  if (m.kind === 'mount') {
    mounted++;
    peakMounted = Math.max(peakMounted, mounted);
  }
  if (m.kind === 'unmount') mounted = Math.max(0, mounted - 1);
  log.push({ ...m, at: Date.now() });
  if (log.length > 200) log.shift();
  listeners.forEach((l) => l());
}

export function snapshot() {
  const readies = log.filter((l) => l.kind === 'ready' && l.ms != null);
  const byProvider: Record<string, number[]> = {};
  readies.forEach((r) => (byProvider[r.provider] ??= []).push(r.ms!));
  return {
    mountedNow: mounted,
    peakMounted,
    totalMounts: log.filter((l) => l.kind === 'mount').length,
    errors: log.filter((l) => l.kind === 'error').length,
    avgReadyMs: Object.fromEntries(
      Object.entries(byProvider).map(([k, v]) => [k, Math.round(v.reduce((a, b) => a + b, 0) / v.length)]),
    ),
    recent: log.slice(-8).reverse(),
  };
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
