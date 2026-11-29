import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { getVehicle } from './data';
import { createStoredList, useStoredList } from './stored';
import type { Vehicle } from '../types';

export const COMPARE_LIMIT = 3;
// Shared store: the server and the first client render both see an empty list,
// so pre-rendered pages hydrate cleanly; tabs stay in sync.
const store = createStoredList('kuronami:compare', { limit: COMPARE_LIMIT, isValid: (s) => Boolean(getVehicle(s)) });

interface CompareState {
  slugs: string[];
  vehicles: Vehicle[];
  isSelected: (slug: string) => boolean;
  isFull: boolean;
  toggle: (slug: string) => void;
  remove: (slug: string) => void;
  /** Put a vehicle into a specific slot (used by the comparison page selects). */
  place: (index: number, slug: string) => void;
  clear: () => void;
  /** Last change, read out by a polite live region. */
  announcement: string;
}

const CompareContext = createContext<CompareState | null>(null);

const nameOf = (slug: string) => getVehicle(slug)?.fullName ?? 'Vehicle';

export function CompareProvider({ children }: { children: ReactNode }) {
  const slugs = useStoredList(store);
  const setSlugs = store.set;
  const [announcement, setAnnouncement] = useState('');

  const value = useMemo<CompareState>(() => {
    const remove = (slug: string) => {
      if (!slugs.includes(slug)) return;
      setSlugs(slugs.filter((s) => s !== slug));
      setAnnouncement(`${nameOf(slug)} removed from comparison.`);
    };
    const toggle = (slug: string) => {
      if (slugs.includes(slug)) return remove(slug);
      if (slugs.length >= COMPARE_LIMIT) {
        setAnnouncement(`Comparison is full. Remove a vehicle before adding ${nameOf(slug)}.`);
        return;
      }
      setSlugs([...slugs, slug]);
      setAnnouncement(`${nameOf(slug)} added to comparison, ${slugs.length + 1} of ${COMPARE_LIMIT}.`);
    };
    const place = (index: number, slug: string) => {
      const next = slugs.filter((s) => s !== slug);
      if (index >= next.length) next.push(slug);
      else next[index] = slug;
      setSlugs(next.slice(0, COMPARE_LIMIT));
      setAnnouncement(`${nameOf(slug)} added to comparison.`);
    };
    const clear = () => {
      setSlugs([]);
      setAnnouncement('Comparison cleared.');
    };
    return {
      slugs,
      vehicles: slugs.map((s) => getVehicle(s)).filter((v): v is Vehicle => Boolean(v)),
      isSelected: (slug) => slugs.includes(slug),
      isFull: slugs.length >= COMPARE_LIMIT,
      toggle,
      remove,
      place,
      clear,
      announcement,
    };
  }, [slugs, announcement]);

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
