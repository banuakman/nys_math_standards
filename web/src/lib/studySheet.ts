// The questions picked for the study sheet (decision 25, patterns.md "Pick and print"). Kept in
// the browser's localStorage, in the order picked, so a pick survives moving between standards.
import { useCallback, useSyncExternalStore } from 'react';

export const STORAGE_KEY = 'qb-study-sheet';
const CHANGE_EVENT = 'qb-study-sheet-change';
const EMPTY: readonly string[] = [];

/** Parse what localStorage holds; anything unexpected counts as an empty sheet. */
export function parseIds(raw: string | null): string[] {
  try {
    const v: unknown = JSON.parse(raw ?? '[]');
    return Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : [];
  } catch {
    return [];
  }
}

/** Add (at the end) or remove one id. */
export function withId(ids: readonly string[], id: string, on: boolean): string[] {
  const rest = ids.filter((x) => x !== id);
  return on ? [...rest, id] : rest;
}

/** Move one id up (-1) or down (+1); unchanged at either end. */
export function moved(ids: readonly string[], id: string, by: -1 | 1): string[] {
  const i = ids.indexOf(id);
  const j = i + by;
  if (i < 0 || j < 0 || j >= ids.length) return [...ids];
  const next = [...ids];
  [next[i], next[j]] = [next[j]!, next[i]!];
  return next;
}

let cache: { raw: string | null; ids: readonly string[] } = { raw: null, ids: EMPTY };

function snapshot(): readonly string[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cache.raw) cache = { raw, ids: parseIds(raw) };
  return cache.ids;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function save(ids: readonly string[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** The picked ids, and the ways to change them. Empty in server HTML; filled after hydration. */
export function useStudySheet() {
  const ids = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const set = useCallback((id: string, on: boolean) => save(withId(snapshot(), id, on)), []);
  const move = useCallback((id: string, by: -1 | 1) => save(moved(snapshot(), id, by)), []);
  const clear = useCallback(() => save([]), []);
  return { ids, set, move, clear };
}
