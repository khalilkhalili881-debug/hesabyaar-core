/**
 * Offline-First Foundation (v1.8.1)
 * Offline settings persistence (per-user, per-browser).
 *
 * Uses localStorage so the preference is available before IndexedDB opens.
 */
import { DEFAULT_OFFLINE_SETTINGS, type OfflineSettings } from "./types";

const KEY = "hesabyaar.offline.settings";

export function loadOfflineSettings(): OfflineSettings {
  if (typeof window === "undefined") return DEFAULT_OFFLINE_SETTINGS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_OFFLINE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<OfflineSettings>;
    return { ...DEFAULT_OFFLINE_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_OFFLINE_SETTINGS;
  }
}

export function saveOfflineSettings(settings: OfflineSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* quota — ignore */
  }
}
