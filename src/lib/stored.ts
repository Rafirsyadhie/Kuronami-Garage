import { useSyncExternalStore } from 'react';

/**
 * A list of strings persisted in localStorage and shared by every component
 * that reads it. Built on useSyncExternalStore so the server (pre-render) and
 * the first client render both see an empty list, and other tabs stay in sync
 * through the `storage` event.
 */
export interface StoredList {
  get: () => string[];
  set: (next: string[]) => void;
  subscribe: (listener: () => void) => () => void;
}

const EMPTY: string[] = [];

interface StoredListOptions {
  limit?: number;
  isValid?: (value: string) => boolean;
}

export function createStoredList(key: string, { limit = Infinity, isValid = () => true }: StoredListOptions = {}): StoredList {
  let cache: string[] | null = null;
  const listeners = new Set<() => void>();

  const read = (): string[] => {
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(raw) ? raw.filter((s): s is string => typeof s === 'string' && isValid(s)).slice(0, limit) : [];
    } catch {
      return [];
    }
  };

  const get = () => (cache ??= typeof window === 'undefined' ? EMPTY : read());

  const set = (next: string[]) => {
    cache = next.slice(0, limit);
    try {
      localStorage.setItem(key, JSON.stringify(cache));
    } catch {
      /* storage unavailable: the list still works for this visit */
    }
    listeners.forEach((l) => l());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      cache = null;
      listener();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  };

  return { get, set, subscribe };
}

export function useStoredList(list: StoredList): string[] {
  return useSyncExternalStore(list.subscribe, list.get, () => EMPTY);
}
