/**
 * Offline outbox (v2.2.0) — replays queued server-function writes.
 *
 * When the device is offline, registered writes (e.g. trade documents:
 * sales / purchase invoices, orders, returns) are stored on the device and
 * replayed through the very same certified server function once the
 * connection returns. Items are only removed after the server confirms.
 */
import { useSyncExternalStore } from "react";

export interface OutboxItem {
  id: string;
  key: string;
  label: string;
  data: unknown;
  createdAt: string;
  attempts: number;
  lastError?: string | null;
}

type Replayer = (data: unknown) => Promise<unknown>;

const STORAGE_KEY = "ekhata.offline.outbox.v1";
const replayers = new Map<string, Replayer>();
const listeners = new Set<() => void>();
let cache: OutboxItem[] | null = null;
let flushing = false;
const EMPTY: OutboxItem[] = [];

function read(): OutboxItem[] {
  if (typeof window === "undefined") return EMPTY;
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as OutboxItem[];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: OutboxItem[]) {
  cache = items;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  for (const l of listeners) l();
}

export function isOnline() {
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

/** A failure caused by missing connectivity rather than a server rejection. */
export function isNetworkError(e: unknown) {
  if (!isOnline()) return true;
  const msg = e instanceof Error ? e.message : String(e);
  return /failed to fetch|network ?error|load failed|networkerror|fetch failed/i.test(msg);
}

export const outbox = {
  register(key: string, fn: Replayer) {
    replayers.set(key, fn);
  },
  list: read,
  enqueue(key: string, label: string, data: unknown): OutboxItem {
    const item: OutboxItem = {
      id: crypto.randomUUID(),
      key,
      label,
      data,
      createdAt: new Date().toISOString(),
      attempts: 0,
    };
    write([...read(), item]);
    return item;
  },
  remove(id: string) {
    write(read().filter((i) => i.id !== id));
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  /** Replay every queued write in order. Returns the number synced. */
  async flush(): Promise<number> {
    if (flushing || !isOnline()) return 0;
    flushing = true;
    let done = 0;
    try {
      for (const item of [...read()]) {
        const fn = replayers.get(item.key);
        if (!fn) continue;
        try {
          await fn(item.data);
          write(read().filter((i) => i.id !== item.id));
          done++;
        } catch (e) {
          const net = isNetworkError(e);
          write(
            read().map((i) =>
              i.id === item.id
                ? { ...i, attempts: i.attempts + 1, lastError: e instanceof Error ? e.message : String(e) }
                : i,
            ),
          );
          if (net) break;
        }
      }
    } finally {
      flushing = false;
    }
    return done;
  },
};

/**
 * Run a write online, or store it on the device when offline.
 * Resolves `{ queued: true }` when stored for later sync.
 */
export async function runOrQueue<T>(
  key: string,
  label: string,
  data: unknown,
  fn: (data: unknown) => Promise<T>,
): Promise<{ queued: false; result: T } | { queued: true; item: OutboxItem }> {
  if (!isOnline()) return { queued: true, item: outbox.enqueue(key, label, data) };
  try {
    return { queued: false, result: await fn(data) };
  } catch (e) {
    if (isNetworkError(e)) return { queued: true, item: outbox.enqueue(key, label, data) };
    throw e;
  }
}

export function useOutbox() {
  return useSyncExternalStore(outbox.subscribe, read, () => EMPTY);
}
