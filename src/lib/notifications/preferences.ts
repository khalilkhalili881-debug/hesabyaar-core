/**
 * Notification Preferences (v1.9.4)
 * Per-user, local-only. Additive.
 */
import type { NotifCategory, NotifPreferences } from "./types";

const KEY = "hy.notif.prefs.v1";
const EVENT = "hy:notif:prefs";

export const DEFAULT_PREFERENCES: NotifPreferences = {
  mutedCategories: [],
  desktop: false,
  email: false,
  sms: false,
  push: false,
};

export function loadPreferences(): NotifPreferences {
  if (typeof localStorage === "undefined") return DEFAULT_PREFERENCES;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(next: NotifPreferences) {
  if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(next));
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(EVENT));
}

export function toggleMuted(category: NotifCategory) {
  const p = loadPreferences();
  const set = new Set(p.mutedCategories);
  if (set.has(category)) set.delete(category);
  else set.add(category);
  savePreferences({ ...p, mutedCategories: [...set] });
}

export async function ensureDesktopPermission(): Promise<boolean> {
  if (typeof Notification === "undefined") return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const res = await Notification.requestPermission();
  return res === "granted";
}
