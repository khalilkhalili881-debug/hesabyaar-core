/** Durable device queue. Replay uses the existing authenticated server writes. */
import { useSyncExternalStore } from "react";

export interface OutboxItem {
  id: string;
  key: string;
  label: string;
  data: unknown;
  createdAt: string;
  attempts: number;
  lastError?: string | null;
  ownerId?: string;
  state?: "pending" | "sending" | "failed" | "review";
}
type Replayer = (data: unknown) => Promise<unknown>;
const STORAGE_KEY = "ekhata.offline.outbox.v1";
const replayers = new Map<string, Replayer>();
const listeners = new Set<() => void>();
const EMPTY: OutboxItem[] = [];
let cache: OutboxItem[] | null = null;
let snapshot: OutboxItem[] = EMPTY;
let ownerId: string | null = null;
let verifyOwner: (() => Promise<string | null>) | null = null;
let flushing = false;

function readAll(): OutboxItem[] {
  if (typeof window === "undefined") return EMPTY;
  if (cache) return cache;
  // Do not overwrite unreadable storage: it may contain unsynced financial work.
  const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (!Array.isArray(stored)) throw new Error("Device queue could not be read. Do not clear device storage.");
  cache = (stored as OutboxItem[]).map((i) => i.state === "sending"
    ? { ...i, state: "review", lastError: "Sync was interrupted. Check the server record before retrying." }
    : i);
  refreshSnapshot();
  return cache;
}
function refreshSnapshot() {
  snapshot = ownerId ? (cache ?? EMPTY).filter((i) => i.ownerId === ownerId) : EMPTY;
}
function notify() { for (const fn of listeners) fn(); }
function read(): OutboxItem[] {
  readAll();
  return snapshot;
}
function write(items: OutboxItem[]) {
  // Persist first. A full/private device must never show a false "saved" result.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  cache = items;
  refreshSnapshot();
  notify();
}
export function isOnline() { return typeof navigator === "undefined" || navigator.onLine; }
export function isNetworkError(e: unknown) {
  const msg = e instanceof Error ? e.message : String(e);
  return !isOnline() || /failed to fetch|network ?error|load failed|networkerror|fetch failed/i.test(msg);
}
const REVIEW_MESSAGE = "Delivery is uncertain. Check the server record before retrying; this entry will not be sent again automatically.";

export const outbox = {
  setOwner(id: string | null) {
    ownerId = id;
    refreshSnapshot();
    notify();
  },
  setIdentityVerifier(fn: (() => Promise<string | null>) | null) { verifyOwner = fn; },
  register(key: string, fn: Replayer) { replayers.set(key, fn); },
  list: read,
  enqueue(key: string, label: string, data: unknown): OutboxItem {
    if (!ownerId) throw new Error("Sign in before saving an entry on this device.");
    const item: OutboxItem = { id: crypto.randomUUID(), key, label, data, ownerId, state: "pending", createdAt: new Date().toISOString(), attempts: 0 };
    write([...readAll(), item]);
    return item;
  },
  remove(id: string) {
    const item = read().find((i) => i.id === id);
    if (!item || item.state === "sending") return;
    write(readAll().filter((i) => i.id !== id));
  },
  replace(id: string, label: string, data: unknown): OutboxItem {
    const item = read().find((i) => i.id === id);
    if (!item) throw new Error("This device entry has already synced or belongs to another user.");
    if (item.state === "sending" || item.state === "review") throw new Error("Check the server record before changing this entry.");
    const next: OutboxItem = { ...item, data, label, state: "pending", lastError: null };
    write(readAll().map((i) => i.id === id ? next : i));
    return next;
  },
  retryAfterReview(id: string) {
    const item = read().find((i) => i.id === id);
    if (!item || item.state === "sending") return;
    write(readAll().map((i) => i.id === id ? { ...i, state: "pending", lastError: null } : i));
  },
  subscribe(fn: () => void) { listeners.add(fn); return () => listeners.delete(fn); },
  async flush(): Promise<number> {
    if (typeof navigator !== "undefined" && navigator.locks) {
      return navigator.locks.request("ekhata.offline.outbox.sync", async () => {
        cache = null;
        readAll();
        return outbox.replay();
      });
    }
    return outbox.replay();
  },
  async replay(): Promise<number> {
    if (flushing || !isOnline() || !ownerId || !verifyOwner) return 0;
    flushing = true;
    const expectedOwner = ownerId;
    let done = 0;
    try {
      if (await verifyOwner() !== expectedOwner || ownerId !== expectedOwner) return 0;
      for (const item of [...read()]) {
        if (!isOnline() || ownerId !== expectedOwner) break;
        if (item.state && item.state !== "pending") continue;
        const fn = replayers.get(item.key);
        if (!fn) continue;
        // Mark before sending: a browser crash must not cause blind duplicate creation.
        write(readAll().map((i) => i.id === item.id ? { ...i, state: "sending", attempts: i.attempts + 1 } : i));
        try {
          await fn(item.data);
          write(readAll().filter((i) => i.id !== item.id));
          done++;
        } catch (e) {
          const net = isNetworkError(e);
          write(readAll().map((i) => i.id === item.id
            ? { ...i, state: net ? "review" : "failed", lastError: net ? REVIEW_MESSAGE : e instanceof Error ? e.message : String(e) }
            : i));
          if (net) break;
        }
      }
    } finally { flushing = false; }
    return done;
  },
};

/** Offline writes queue immediately; online rejection is never mistaken for success. */
export async function runOrQueue<T>(key: string, label: string, data: unknown, fn: (data: unknown) => Promise<T>, existingItemId?: string): Promise<{ queued: false; result: T } | { queued: true; item: OutboxItem }> {
  if (existingItemId) return { queued: true, item: outbox.replace(existingItemId, label, data) };
  if (!isOnline()) return { queued: true, item: outbox.enqueue(key, label, data) };
  try { return { queued: false, result: await fn(data) }; }
  catch (e) {
    if (!isNetworkError(e)) throw e;
    const item = outbox.enqueue(key, label, data);
    const held: OutboxItem = { ...item, state: "review", lastError: REVIEW_MESSAGE };
    write(readAll().map((i) => i.id === item.id ? held : i));
    return { queued: true, item: held };
  }
}
export function queuedSaveMessage(item: OutboxItem) {
  return item.state === "review" ? "Saved on this device. Delivery is uncertain; check the server record before retrying."
    : "Saved on this device. It will sync when the internet is back.";
}
export function useOutbox() { return useSyncExternalStore(outbox.subscribe, read, () => EMPTY); }
