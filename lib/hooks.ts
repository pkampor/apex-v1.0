"use client";

import { useSyncExternalStore, useEffect, useState } from "react";
import { subscribe, getVersion, getTick, getRate, type Tick } from "./mock/ticker";

/**
 * Subscribe a component to the live-rate ticker. Re-renders on each tick; read
 * the latest tick/rate inside render. Demand-driven — the ticker loop only runs
 * while at least one component is mounted with this hook.
 */
export function useTickerVersion(): number {
  return useSyncExternalStore(subscribe, getVersion, () => 0);
}

export function useTick(directionId: string): Tick | undefined {
  useTickerVersion();
  return getTick(directionId);
}

export function useLiveRate(directionId: string, fallback = 0): number {
  useTickerVersion();
  return getRate(directionId) || fallback;
}

/** OS reduced-motion preference (drives Three.js degradation + number tweens). */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** Generic media-query hook (mobile/desktop branching, 3D gate < 768px). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const on = () => setMatches(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return matches;
}

/** True once mounted on the client — guards SSR/hydration-sensitive UI. */
export function useMounted(): boolean {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
