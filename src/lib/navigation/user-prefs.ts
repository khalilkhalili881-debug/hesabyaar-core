import { useCallback, useEffect, useSyncExternalStore } from "react";

const FAV_KEY = "hy_favorites";
const RECENT_KEY = "hy_recent";
const USAGE_KEY = "hy_usage";
const SIDEBAR_WIDTH_KEY = "hy_sidebar_width";
const SIDEBAR_MODE_KEY = "hy_sidebar_mode";
const THEME_KEY = "hy_theme";
const DENSITY_KEY = "hy_density";
const LOCALE_KEY = "hy_locale";
const MAX_RECENT = 15;


type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();

function subscribe(key: string, cb: Listener) {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(cb);
  return () => set!.delete(cb);
}
function emit(key: string) {
  cache.delete(key);
  listeners.get(key)?.forEach((cb) => cb());
}

const cache = new Map<string, unknown>();

function readJSON<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  if (typeof window === "undefined") {
    cache.set(key, fallback);
    return fallback;
  }
  try {
    const raw = localStorage.getItem(key);
    const value = raw ? (JSON.parse(raw) as T) : fallback;
    cache.set(key, value);
    return value;
  } catch {
    cache.set(key, fallback);
    return fallback;
  }
}
function writeJSON<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
  cache.set(key, value);
  listeners.get(key)?.forEach((cb) => cb());
}

export interface RecentItem {
  path: string;
  label: string;
  visitedAt: number;
}

export function useFavorites() {
  const favs = useSyncExternalStore(
    (cb) => subscribe(FAV_KEY, cb),
    () => readJSON<string[]>(FAV_KEY, []),
    () => [],
  );
  const toggle = useCallback((path: string) => {
    const cur = readJSON<string[]>(FAV_KEY, []);
    const next = cur.includes(path) ? cur.filter((p) => p !== path) : [...cur, path];
    writeJSON(FAV_KEY, next);
  }, []);
  const reorder = useCallback((next: string[]) => writeJSON(FAV_KEY, next), []);
  const isFavorite = useCallback((path: string) => favs.includes(path), [favs]);
  return { favorites: favs, toggle, reorder, isFavorite };
}

export function useRecent() {
  const items = useSyncExternalStore(
    (cb) => subscribe(RECENT_KEY, cb),
    () => readJSON<RecentItem[]>(RECENT_KEY, []),
    () => [],
  );
  const push = useCallback((item: RecentItem) => {
    const cur = readJSON<RecentItem[]>(RECENT_KEY, []).filter((r) => r.path !== item.path);
    cur.unshift(item);
    writeJSON(RECENT_KEY, cur.slice(0, MAX_RECENT));
  }, []);
  const clear = useCallback(() => writeJSON(RECENT_KEY, []), []);
  return { recent: items, push, clear };
}

// ---------- Most-Used (usage frequency) ----------
export interface UsageEntry {
  path: string;
  label: string;
  count: number;
  lastAt: number;
}

export function useMostUsed(limit = 10) {
  const items = useSyncExternalStore(
    (cb) => subscribe(USAGE_KEY, cb),
    () => readJSON<UsageEntry[]>(USAGE_KEY, []),
    () => [],
  );
  const bump = useCallback((item: { path: string; label: string }) => {
    const cur = readJSON<UsageEntry[]>(USAGE_KEY, []);
    const idx = cur.findIndex((e) => e.path === item.path);
    if (idx >= 0) {
      cur[idx] = { ...cur[idx], label: item.label, count: cur[idx].count + 1, lastAt: Date.now() };
    } else {
      cur.push({ path: item.path, label: item.label, count: 1, lastAt: Date.now() });
    }
    // Cap the table so it never grows unbounded
    const capped = cur.sort((a, b) => b.count - a.count).slice(0, 100);
    writeJSON(USAGE_KEY, capped);
  }, []);
  const clear = useCallback(() => writeJSON(USAGE_KEY, []), []);
  const top = [...items].sort((a, b) => b.count - a.count || b.lastAt - a.lastAt).slice(0, limit);
  return { mostUsed: top, bump, clear };
}

// ---------- Sidebar (resizable + mode) ----------
export type SidebarMode = "pinned" | "floating";

export function useSidebarWidth(defaultWidth = 256) {
  const width = useSyncExternalStore(
    (cb) => subscribe(SIDEBAR_WIDTH_KEY, cb),
    () => {
      if (typeof window === "undefined") return defaultWidth;
      const raw = localStorage.getItem(SIDEBAR_WIDTH_KEY);
      const n = raw ? Number(raw) : defaultWidth;
      return Number.isFinite(n) && n >= 200 && n <= 480 ? n : defaultWidth;
    },
    () => defaultWidth,
  );
  const setWidth = useCallback((w: number) => {
    const clamped = Math.min(480, Math.max(200, Math.round(w)));
    localStorage.setItem(SIDEBAR_WIDTH_KEY, String(clamped));
    emit(SIDEBAR_WIDTH_KEY);
  }, []);
  return { width, setWidth };
}

export function useSidebarMode(): { mode: SidebarMode; setMode: (m: SidebarMode) => void } {
  const mode = useSyncExternalStore(
    (cb) => subscribe(SIDEBAR_MODE_KEY, cb),
    () => (typeof window === "undefined" ? "pinned" : ((localStorage.getItem(SIDEBAR_MODE_KEY) as SidebarMode) || "pinned")),
    () => "pinned" as SidebarMode,
  );
  const setMode = useCallback((m: SidebarMode) => {
    localStorage.setItem(SIDEBAR_MODE_KEY, m);
    emit(SIDEBAR_MODE_KEY);
  }, []);
  return { mode, setMode };
}


export type Theme = "light" | "dark";
export type Density = "comfortable" | "compact";

export function useTheme() {
  const theme = useSyncExternalStore(
    (cb) => subscribe(THEME_KEY, cb),
    () => (typeof window === "undefined" ? "light" : (localStorage.getItem(THEME_KEY) as Theme) || "light"),
    () => "light" as Theme,
  );
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  const setTheme = useCallback((t: Theme) => {
    localStorage.setItem(THEME_KEY, t);
    emit(THEME_KEY);
  }, []);
  return { theme, setTheme, toggle: () => setTheme(theme === "dark" ? "light" : "dark") };
}

export function useDensity() {
  const density = useSyncExternalStore(
    (cb) => subscribe(DENSITY_KEY, cb),
    () => (typeof window === "undefined" ? "comfortable" : (localStorage.getItem(DENSITY_KEY) as Density) || "comfortable"),
    () => "comfortable" as Density,
  );
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.density = density;
  }, [density]);
  const setDensity = useCallback((d: Density) => {
    localStorage.setItem(DENSITY_KEY, d);
    emit(DENSITY_KEY);
  }, []);
  return { density, setDensity };
}

export type Locale = "en" | "ps" | "fa";
const RTL_LOCALES: Locale[] = ["ps", "fa"];

export function useLocale() {
  const locale = useSyncExternalStore(
    (cb) => subscribe(LOCALE_KEY, cb),
    () => (typeof window === "undefined" ? "en" : (localStorage.getItem(LOCALE_KEY) as Locale) || "en"),
    () => "en" as Locale,
  );
  useEffect(() => {
    if (typeof document === "undefined") return;
    const rtl = RTL_LOCALES.includes(locale);
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    document.documentElement.lang = locale;
  }, [locale]);
  const setLocale = useCallback((l: Locale) => {
    localStorage.setItem(LOCALE_KEY, l);
    emit(LOCALE_KEY);
  }, []);
  return { locale, setLocale, isRTL: RTL_LOCALES.includes(locale) };
}
