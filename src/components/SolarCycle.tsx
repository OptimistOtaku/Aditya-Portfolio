'use client';
import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { advanceSolarTime, sampleSolarDay, solarVariables } from '@/lib/solar.mjs';

const SolarContext = createContext<ReturnType<typeof useSolarCycle> | null>(null);
export function useSolarEnvironment() {
  const value = useContext(SolarContext);
  if (!value) throw new Error('Solar environment must be inside SolarProvider');
  return value;
}
export function SolarProvider({ children }: { children: ReactNode }) {
  const cycle = useSolarCycle();
  return <SolarContext.Provider value={cycle}>{children}</SolarContext.Provider>;
}

function useSolarCycle() {
  const elapsed = useRef(14);
  const light = useRef(sampleSolarDay(14));
  useEffect(() => {
    const root = document.documentElement;
    const start = Number(root.dataset.arrival);
    elapsed.current = Number.isFinite(start) ? start : 14;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let last = performance.now();
    let timer: number | undefined;
    const paint = () => {
      light.current = sampleSolarDay(elapsed.current);
      for (const [name, value] of Object.entries(solarVariables(light.current))) {
        if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value);
      }
    };
    const tick = () => {
      const now = performance.now();
      elapsed.current = advanceSolarTime(elapsed.current, (now - last) / 1000, !document.hidden);
      last = now;
      paint();
    };
    const sync = () => {
      window.clearInterval(timer);
      last = performance.now();
      if (!document.hidden && !reduced.matches) timer = window.setInterval(tick, 100);
    };
    paint();
    sync();
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(timer);
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  return { light };
}
