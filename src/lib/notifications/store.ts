/**
 * Notification Store (v1.9.4)
 * Client-side, subscribable store persisted to localStorage. Additive layer —
 * does not touch certified server auth, schema, or business logic.
 */
import { useCallback, useSyncExternalStore } from "react";
import type {
  Notification,
  NotifCategory,
  NotifPriority,
  NotifRole,
  NotifStatus,
} from "./types";
import { recordAudit } from "./audit";
import { loadPreferences } from "./preferences";

const KEY = "hy.notif.store.v1";
const OFFLINE_KEY = "hy.notif.offlineQueue.v1";
const EVENT = "hy:notif:changed";

type Snapshot = { items: Notification[]; ts: number };

let cache: Notification[] | null = null;
let snapshot: Snapshot = { items: [], ts: 0 };

function readRaw(): Notification[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Notification[];
  } catch {
    return [];
  }
}

function writeRaw(items: Notification[]) {
  cache = items;
  snapshot = { items, ts: Date.now() };
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(items));
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT));
  }
}

function ensure(): Notification[] {
  if (cache) return cache;
  cache = readRaw();
  snapshot = { items: cache, ts: Date.now() };
  return cache;
}

function subscribe(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb();
  window.addEventListener(EVENT, handler);
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      cache = null;
      ensure();
      handler();
    }
  });
  return () => window.removeEventListener(EVENT, handler);
}

function getSnapshot(): Snapshot {
  ensure();
  return snapshot;
}

// ---------- Mutations ----------

export function pushNotification(
  input: Omit<Notification, "id" | "createdAt" | "status"> & { id?: string },
) {
  const items = ensure().slice();
  const rec: Notification = {
    id: input.id ?? `n_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`,
    status: "unread",
    createdAt: Date.now(),
    ...input,
  };
  items.unshift(rec);
  writeRaw(items);
  recordAudit({
    kind: "sent",
    notificationId: rec.id,
    title: rec.title,
    category: rec.category,
    priority: rec.priority,
  });
  return rec;
}

export function queueOffline(
  input: Omit<Notification, "id" | "createdAt" | "status">,
) {
  if (typeof localStorage === "undefined") return;
  try {
    const raw = localStorage.getItem(OFFLINE_KEY);
    const arr: typeof input[] = raw ? JSON.parse(raw) : [];
    arr.push(input);
    localStorage.setItem(OFFLINE_KEY, JSON.stringify(arr));
  } catch {
    /* noop */
  }
}

export function flushOfflineQueue() {
  if (typeof localStorage === "undefined") return 0;
  try {
    const raw = localStorage.getItem(OFFLINE_KEY);
    if (!raw) return 0;
    const arr: Array<Omit<Notification, "id" | "createdAt" | "status">> = JSON.parse(raw);
    for (const n of arr) pushNotification(n);
    localStorage.removeItem(OFFLINE_KEY);
    return arr.length;
  } catch {
    return 0;
  }
}

export function markRead(id: string) {
  const items = ensure().map((n) =>
    n.id === id && n.status === "unread"
      ? { ...n, status: "read" as NotifStatus, readAt: Date.now() }
      : n,
  );
  writeRaw(items);
  recordAudit({ kind: "read", notificationId: id });
}

export function markAllRead(scope?: { companyId?: string | null }) {
  const items = ensure().map((n) => {
    if (scope?.companyId && n.companyId && n.companyId !== scope.companyId) return n;
    if (n.status === "unread") return { ...n, status: "read" as NotifStatus, readAt: Date.now() };
    return n;
  });
  writeRaw(items);
}

export function archive(id: string) {
  const items = ensure().map((n) =>
    n.id === id ? { ...n, status: "archived" as NotifStatus, archivedAt: Date.now() } : n,
  );
  writeRaw(items);
  recordAudit({ kind: "archived", notificationId: id });
}

export function unarchive(id: string) {
  const items = ensure().map((n) =>
    n.id === id ? { ...n, status: "read" as NotifStatus, archivedAt: undefined } : n,
  );
  writeRaw(items);
}

export function removeNotification(id: string) {
  const items = ensure().filter((n) => n.id !== id);
  writeRaw(items);
  recordAudit({ kind: "dismissed", notificationId: id });
}

export function clearAll() {
  writeRaw([]);
}

// ---------- Scoping ----------

export interface NotifScope {
  role: NotifRole | null;
  companyId: string | null;
  branchId: string | null;
}

export function isVisibleFor(n: Notification, scope: NotifScope): boolean {
  if (n.companyId && scope.companyId && n.companyId !== scope.companyId) return false;
  if (n.branchId && scope.branchId && n.branchId !== scope.branchId) return false;
  if (n.audienceRoles.length > 0) {
    if (!scope.role) return false;
    if (scope.role === "owner" || scope.role === "sysadmin" || scope.role === "admin") {
      // owners/admins see everything scoped to their company/branch
    } else if (!n.audienceRoles.includes(scope.role)) {
      return false;
    }
  }
  return true;
}

// ---------- Hooks ----------

export function useNotifications(scope: NotifScope) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const prefs = loadPreferences();
  const scopeKey = `${scope.role ?? ""}|${scope.companyId ?? ""}|${scope.branchId ?? ""}`;
  const visible = snap.items.filter(
    (n) => isVisibleFor(n, scope) && !prefs.mutedCategories.includes(n.category),
  );
  const unread = visible.filter((n) => n.status === "unread").length;
  const list = useCallback(() => visible, [snap.ts, scopeKey]);
  void list; // keep useCallback identity stable
  return { items: visible, all: snap.items, unread };
}

// ---------- Utility ----------

export function priorityRank(p: NotifPriority): number {
  return { critical: 0, high: 1, medium: 2, low: 3 }[p];
}

export function filterByCategory<T extends { category: NotifCategory }>(
  items: T[],
  cats: NotifCategory[] | null,
): T[] {
  if (!cats || cats.length === 0) return items;
  const set = new Set(cats);
  return items.filter((i) => set.has(i.category));
}
