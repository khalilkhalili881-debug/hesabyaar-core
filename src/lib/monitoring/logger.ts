/**
 * Enterprise Structured Logger (v1.9.4)
 * ------------------------------------------------------------------
 * Additive, presentation-only logging layer. Buffers structured events
 * in memory + localStorage so administrators can inspect them from the
 * Monitoring center. Never modifies certified business logic.
 */

export type LogSeverity = "debug" | "info" | "warn" | "error" | "critical";

export type LogCategory =
  | "system"
  | "security"
  | "accounting"
  | "reporting"
  | "sync"
  | "backup"
  | "offline"
  | "authentication"
  | "administration"
  | "performance"
  | "network";

export interface LogEntry {
  id: string;
  ts: string;
  severity: LogSeverity;
  category: LogCategory;
  message: string;
  companyId?: string | null;
  branchId?: string | null;
  userId?: string | null;
  route?: string | null;
  meta?: Record<string, unknown>;
}

const STORAGE_KEY = "hesabyaar.monitoring.logs.v1";
const MAX_ENTRIES = 500;

type Listener = (entries: LogEntry[]) => void;
const listeners = new Set<Listener>();

function loadFromStorage(): LogEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LogEntry[];
    return Array.isArray(parsed) ? parsed.slice(-MAX_ENTRIES) : [];
  } catch {
    return [];
  }
}

let buffer: LogEntry[] = loadFromStorage();

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(buffer.slice(-MAX_ENTRIES)));
  } catch {
    /* quota — ignore */
  }
}

function emit() {
  const snapshot = [...buffer];
  listeners.forEach((l) => {
    try {
      l(snapshot);
    } catch {
      /* ignore listener errors */
    }
  });
}

function randomId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const monitoringLogger = {
  log(
    severity: LogSeverity,
    category: LogCategory,
    message: string,
    meta?: Record<string, unknown>,
  ): LogEntry {
    const entry: LogEntry = {
      id: randomId(),
      ts: new Date().toISOString(),
      severity,
      category,
      message,
      route: typeof window !== "undefined" ? window.location.pathname : null,
      meta,
    };
    buffer.push(entry);
    if (buffer.length > MAX_ENTRIES) buffer = buffer.slice(-MAX_ENTRIES);
    persist();
    emit();
    return entry;
  },
  debug: (c: LogCategory, m: string, meta?: Record<string, unknown>) =>
    monitoringLogger.log("debug", c, m, meta),
  info: (c: LogCategory, m: string, meta?: Record<string, unknown>) =>
    monitoringLogger.log("info", c, m, meta),
  warn: (c: LogCategory, m: string, meta?: Record<string, unknown>) =>
    monitoringLogger.log("warn", c, m, meta),
  error: (c: LogCategory, m: string, meta?: Record<string, unknown>) =>
    monitoringLogger.log("error", c, m, meta),
  critical: (c: LogCategory, m: string, meta?: Record<string, unknown>) =>
    monitoringLogger.log("critical", c, m, meta),
  list(): LogEntry[] {
    return [...buffer];
  },
  clear() {
    buffer = [];
    persist();
    emit();
  },
  subscribe(fn: Listener): () => void {
    listeners.add(fn);
    fn([...buffer]);
    return () => listeners.delete(fn);
  },
};

let installed = false;

/** Install browser-level capture: unhandled errors + rejections + offline. */
export function installGlobalErrorCapture() {
  if (installed || typeof window === "undefined") return;
  installed = true;

  window.addEventListener("error", (ev) => {
    monitoringLogger.error("system", ev.message || "Unhandled error", {
      filename: ev.filename,
      lineno: ev.lineno,
      colno: ev.colno,
    });
  });

  window.addEventListener("unhandledrejection", (ev) => {
    const reason = (ev.reason as { message?: string } | null | undefined)?.message ?? String(ev.reason);
    monitoringLogger.error("system", `Unhandled rejection: ${reason}`);
  });

  window.addEventListener("offline", () =>
    monitoringLogger.warn("network", "Network offline"),
  );
  window.addEventListener("online", () =>
    monitoringLogger.info("network", "Network online"),
  );
}

export function exportLogsAsCsv(entries: LogEntry[]): string {
  const header = ["timestamp", "severity", "category", "message", "route"].join(",");
  const rows = entries.map((e) =>
    [e.ts, e.severity, e.category, JSON.stringify(e.message), e.route ?? ""].join(","),
  );
  return [header, ...rows].join("\n");
}
