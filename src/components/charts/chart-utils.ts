import { useEffect, useRef, useState } from 'react';
import type { Vehicle } from '../../types';

/** Linear scale: maps a domain onto a pixel range. */
export const linear = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);

/** Evenly spaced tick values from `from` to `to` (inclusive). */
export const ticks = (from: number, to: number, step: number) => {
  const out: number[] = [];
  for (let v = from; v <= to + 1e-9; v += step) out.push(Math.round(v * 1000) / 1000);
  return out;
};

/**
 * Width of a container, tracked with ResizeObserver. Starts at `fallback` on
 * the server and on the first client render (so pre-rendered markup hydrates),
 * then follows the real width.
 */
export function useWidth<T extends HTMLElement>(fallback = 720) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** The archive's current year, for "present" production spans. */
export const CURRENT_YEAR = 2026;

/** "1989–1994" -> [1989, 1994]; "2020–present" and "2017 on" run to the current year; "1998" -> [1998, 1998]. */
export function productionSpan(v: Vehicle): [number, number] {
  const years = v.productionYears.match(/\d{4}/g)?.map(Number) ?? [v.year];
  const open = /present|\bon\b/.test(v.productionYears);
  return [years[0], open ? CURRENT_YEAR : (years[1] ?? years[0])];
}

/** Chart colours, validated as an emphasis pair (accent + grey) against the white card. */
export const chartColor = {
  accent: '#c83b32',
  muted: '#8c877e',
  grid: '#e7e3db',
  axis: '#c4bfb4',
  text: '#5c5954',
  ink: '#252525',
  surface: '#ffffff',
  band: '#f4f1e9',
  /** Band on the page background (paper), where the card band would vanish. */
  bandOnPaper: '#e6e0d3',
};
