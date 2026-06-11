/**
 * Live-rate emulator — stands in for the future WebSocket `rates:{directionId}`
 * channel (ТЗ §18.4). Every 2–4 s it nudges each direction's rate by a random
 * walk of ±0.05% and notifies subscribers. The calculator and showcase tick
 * smoothly off this — the "living product" feel required by Промт №1.
 *
 * Framework-agnostic on purpose (a React hook wraps it in lib/hooks.ts). The
 * loop only runs while there is at least one subscriber (demand-driven), so it
 * costs nothing on routes that don't show rates.
 */

import { directions } from "./fixtures";

export type MoveDir = "up" | "down" | "flat";

export interface Tick {
  rate: number;
  prev: number;
  dir: MoveDir;
  ts: number;
}

const STEP_PCT = 0.0005; // ±0.05% per tick
const MIN_DELAY = 2000;
const MAX_DELAY = 4000;

const ticks = new Map<string, Tick>();
for (const d of directions) {
  ticks.set(d.id, { rate: d.rate, prev: d.rate, dir: "flat", ts: 0 });
}

const listeners = new Set<() => void>();
let version = 0;
let timer: ReturnType<typeof setTimeout> | null = null;

function step() {
  // Move a random subset each cycle so it feels organic, not metronomic.
  for (const [id, t] of ticks) {
    if (Math.random() < 0.55) continue;
    const delta = (Math.random() * 2 - 1) * STEP_PCT;
    const next = t.rate * (1 + delta);
    const dir: MoveDir = next > t.rate ? "up" : next < t.rate ? "down" : "flat";
    ticks.set(id, { rate: next, prev: t.rate, dir, ts: nowMs() });
  }
  version++;
  for (const l of listeners) l();
  schedule();
}

function schedule() {
  const delay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY);
  timer = setTimeout(step, delay);
}

function nowMs(): number {
  // Real runtime (not a workflow script) — Date.now is available here.
  return Date.now();
}

/** Subscribe to any rate change. Returns an unsubscribe fn. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1 && timer === null) schedule();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };
}

/** Monotonic version for useSyncExternalStore (stable between changes). */
export function getVersion(): number {
  return version;
}

export function getTick(directionId: string): Tick | undefined {
  return ticks.get(directionId);
}

/** Current live rate for a direction (falls back to the fixture base). */
export function getRate(directionId: string): number {
  return ticks.get(directionId)?.rate ?? 0;
}
