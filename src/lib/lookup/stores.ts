/**
 * Recent-items and favorites stores for the Smart Lookup framework.
 * Client-only, localStorage-backed with SSR-safe guards.
 */

const RECENT_KEY = "hy.lookup.recent.v1";
const FAV_KEY = "hy.lookup.favorites.v1";
const MAX_RECENT = 8;

type Bag = Record<string, string[]>;

function isBrowser() {
  return typeof window !== "undefined";
}

function read(key: string): Bag {
  if (!isBrowser()) return {};
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "{}") as Bag;
  } catch {
    return {};
  }
}

function write(key: string, bag: Bag) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(bag));
  } catch {
    // storage quota / private mode — silently ignore
  }
}

export function getRecent(scope: string): string[] {
  return read(RECENT_KEY)[scope] ?? [];
}

export function pushRecent(scope: string, id: string) {
  if (!id) return;
  const bag = read(RECENT_KEY);
  const prev = bag[scope] ?? [];
  const next = [id, ...prev.filter((x) => x !== id)].slice(0, MAX_RECENT);
  bag[scope] = next;
  write(RECENT_KEY, bag);
}

export function getFavorites(scope: string): string[] {
  return read(FAV_KEY)[scope] ?? [];
}

export function toggleFavorite(scope: string, id: string): boolean {
  const bag = read(FAV_KEY);
  const prev = bag[scope] ?? [];
  const has = prev.includes(id);
  bag[scope] = has ? prev.filter((x) => x !== id) : [id, ...prev];
  write(FAV_KEY, bag);
  return !has;
}

export function isFavorite(scope: string, id: string): boolean {
  return getFavorites(scope).includes(id);
}
