/**
 * Workflow Request Store (v1.9.5)
 * Subscribable, localStorage-backed. Offline queue supported.
 */
import { useSyncExternalStore } from "react";
import type { WorkflowRequest, WorkflowStatus } from "./types";

const KEY = "hy.workflow.requests.v1";
const OFFLINE_KEY = "hy.workflow.offline.v1";
const EVENT = "hy:workflow:changed";

let cache: WorkflowRequest[] | null = null;

function readRaw(): WorkflowRequest[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as WorkflowRequest[]) : [];
  } catch {
    return [];
  }
}

function writeRaw(items: WorkflowRequest[]) {
  cache = items;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(items));
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT));
  }
}

function ensure(): WorkflowRequest[] {
  if (cache) return cache;
  cache = readRaw();
  return cache;
}

export function listRequests(): WorkflowRequest[] {
  return ensure().slice();
}

export function getRequest(id: string): WorkflowRequest | undefined {
  return ensure().find((r) => r.id === id);
}

export function saveRequest(req: WorkflowRequest) {
  const items = ensure().slice();
  const idx = items.findIndex((r) => r.id === req.id);
  const merged = { ...req, updatedAt: Date.now() };
  if (idx >= 0) items[idx] = merged;
  else items.unshift(merged);
  writeRaw(items);
  return merged;
}

export function removeRequest(id: string) {
  writeRaw(ensure().filter((r) => r.id !== id));
}

export function useRequests(): WorkflowRequest[] {
  return useSyncExternalStore(
    (cb) => {
      if (typeof window === "undefined") return () => {};
      window.addEventListener(EVENT, cb);
      return () => window.removeEventListener(EVENT, cb);
    },
    () => ensure(),
    () => ensure(),
  );
}

export function useRequest(id: string): WorkflowRequest | undefined {
  const all = useRequests();
  return all.find((r) => r.id === id);
}

// ---------- Offline queue ----------

interface QueuedAction {
  id: string;
  requestId: string;
  payload: unknown;
  queuedAt: number;
}

export function queueOffline(action: Omit<QueuedAction, "id" | "queuedAt">) {
  if (typeof localStorage === "undefined") return;
  const raw = localStorage.getItem(OFFLINE_KEY);
  const q: QueuedAction[] = raw ? JSON.parse(raw) : [];
  q.push({
    ...action,
    id: `q_${Math.random().toString(36).slice(2, 10)}`,
    queuedAt: Date.now(),
  });
  localStorage.setItem(OFFLINE_KEY, JSON.stringify(q));
}

export function readOfflineQueue(): QueuedAction[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(OFFLINE_KEY);
    return raw ? (JSON.parse(raw) as QueuedAction[]) : [];
  } catch {
    return [];
  }
}

export function flushOfflineQueue() {
  if (typeof localStorage === "undefined") return 0;
  const q = readOfflineQueue();
  localStorage.removeItem(OFFLINE_KEY);
  return q.length;
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    flushOfflineQueue();
  });
}

// ---------- Selection helpers ----------

export function countByStatus(items: WorkflowRequest[]): Record<WorkflowStatus, number> {
  const out: Record<WorkflowStatus, number> = {
    draft: 0,
    pending: 0,
    "under-review": 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    completed: 0,
  };
  for (const r of items) out[r.status]++;
  return out;
}
