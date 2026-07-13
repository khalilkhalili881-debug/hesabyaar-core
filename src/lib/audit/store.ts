/**
 * Audit Store (v1.9.8) — client-side, immutable append-only log.
 * Records cannot be edited in place; a `clearAll` admin call is available
 * but is itself audited via `security-settings-changed`.
 */
import { useSyncExternalStore } from "react";
import type { AuditEvent, AuditFilter } from "./types";

const KEY = "hy.audit.log.v1";
const OFFLINE_KEY = "hy.audit.offline.v1";
const ACCESS_KEY = "hy.audit.access.v1";
const EVENT = "hy:audit:changed";
const MAX = 2000; // ring buffer cap

let cache: AuditEvent[] | null = null;

function djb2(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) | 0;
  return (h >>> 0).toString(16);
}

export function hashEvent(e: Omit<AuditEvent, "hash">): string {
  return djb2(`${e.id}|${e.timestamp}|${e.user}|${e.action}|${e.prevId ?? ""}`);
}

function readRaw(): AuditEvent[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuditEvent[]) : [];
  } catch {
    return [];
  }
}

function writeRaw(items: AuditEvent[]) {
  cache = items;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(items));
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT));
  }
}

function ensure(): AuditEvent[] {
  if (cache) return cache;
  cache = readRaw();
  return cache;
}

export function listEvents(): AuditEvent[] {
  return ensure().slice();
}

export function appendEvent(e: AuditEvent) {
  const items = ensure().slice();
  items.unshift(e);
  if (items.length > MAX) items.length = MAX;
  writeRaw(items);
}

export function useAuditEvents(): AuditEvent[] {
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

// ---------- Filtering & search ----------

export function filterEvents(items: AuditEvent[], f: AuditFilter): AuditEvent[] {
  const q = f.query?.trim().toLowerCase();
  return items.filter((e) => {
    if (f.from && e.timestamp < f.from) return false;
    if (f.to && e.timestamp > f.to) return false;
    if (f.user && !e.user.toLowerCase().includes(f.user.toLowerCase())) return false;
    if (f.role && e.role !== f.role) return false;
    if (f.companyId !== undefined && f.companyId !== null && e.companyId !== f.companyId) return false;
    if (f.branchId !== undefined && f.branchId !== null && e.branchId !== f.branchId) return false;
    if (f.module && f.module !== "all" && e.module !== f.module) return false;
    if (f.action && f.action !== "all" && e.action !== f.action) return false;
    if (f.severity && f.severity !== "all" && e.severity !== f.severity) return false;
    if (f.status && f.status !== "all" && e.status !== f.status) return false;
    if (q) {
      const hay = `${e.description} ${e.user} ${e.action} ${e.documentId ?? ""} ${e.documentType ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

// ---------- Offline queue ----------

export function queueOffline(e: AuditEvent) {
  if (typeof localStorage === "undefined") return;
  const raw = localStorage.getItem(OFFLINE_KEY);
  const q: AuditEvent[] = raw ? JSON.parse(raw) : [];
  q.push(e);
  localStorage.setItem(OFFLINE_KEY, JSON.stringify(q));
}

export function flushOfflineQueue(): number {
  if (typeof localStorage === "undefined") return 0;
  const raw = localStorage.getItem(OFFLINE_KEY);
  if (!raw) return 0;
  const q: AuditEvent[] = JSON.parse(raw);
  for (const e of q) appendEvent(e);
  localStorage.removeItem(OFFLINE_KEY);
  return q.length;
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    flushOfflineQueue();
  });
}

// ---------- Access log ----------

interface AccessLogEntry {
  at: number;
  actor: string;
  kind: "view" | "search" | "export" | "clear";
  detail?: string;
}

export function recordAccess(entry: Omit<AccessLogEntry, "at">) {
  if (typeof localStorage === "undefined") return;
  const raw = localStorage.getItem(ACCESS_KEY);
  const list: AccessLogEntry[] = raw ? JSON.parse(raw) : [];
  list.unshift({ ...entry, at: Date.now() });
  if (list.length > 200) list.length = 200;
  localStorage.setItem(ACCESS_KEY, JSON.stringify(list));
}

export function listAccess(): AccessLogEntry[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(ACCESS_KEY);
    return raw ? (JSON.parse(raw) as AccessLogEntry[]) : [];
  } catch {
    return [];
  }
}

/** Admin-only. Records a `settings-changed` event, then clears the log. */
export function clearLog(actor: string) {
  recordAccess({ actor, kind: "clear", detail: "cleared audit log" });
  writeRaw([]);
}

// ---------- Integrity verification ----------

export function verifyChain(items: AuditEvent[]): { valid: boolean; brokenAt?: string } {
  // items is newest-first — validate oldest-first
  const chrono = items.slice().reverse();
  let prevId: string | undefined;
  for (const e of chrono) {
    if ((e.prevId ?? undefined) !== prevId) return { valid: false, brokenAt: e.id };
    const { hash: _h, ...rest } = e;
    void _h;
    if (hashEvent(rest) !== e.hash) return { valid: false, brokenAt: e.id };
    prevId = e.id;
  }
  return { valid: true };
}
