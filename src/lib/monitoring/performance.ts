/**
 * Enterprise Performance Metrics (v1.9.4)
 * ------------------------------------------------------------------
 * Read-only sampling of browser performance APIs. Never intrusive.
 */

export interface PerformanceSnapshot {
  startupMs: number | null;
  domContentLoadedMs: number | null;
  loadEventMs: number | null;
  firstContentfulPaintMs: number | null;
  memoryUsedMb: number | null;
  memoryLimitMb: number | null;
  storageUsedMb: number | null;
  storageQuotaMb: number | null;
  timestamp: string;
}

interface PerformanceMemory {
  usedJSHeapSize: number;
  jsHeapSizeLimit: number;
}

function readMemory(): { used: number | null; limit: number | null } {
  if (typeof performance === "undefined") return { used: null, limit: null };
  const mem = (performance as unknown as { memory?: PerformanceMemory }).memory;
  if (!mem) return { used: null, limit: null };
  return {
    used: Math.round((mem.usedJSHeapSize / 1024 / 1024) * 10) / 10,
    limit: Math.round((mem.jsHeapSizeLimit / 1024 / 1024) * 10) / 10,
  };
}

async function readStorage(): Promise<{ used: number | null; quota: number | null }> {
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) {
    return { used: null, quota: null };
  }
  try {
    const est = await navigator.storage.estimate();
    return {
      used: est.usage ? Math.round((est.usage / 1024 / 1024) * 10) / 10 : null,
      quota: est.quota ? Math.round((est.quota / 1024 / 1024) * 10) / 10 : null,
    };
  } catch {
    return { used: null, quota: null };
  }
}

export async function samplePerformance(): Promise<PerformanceSnapshot> {
  const nav =
    typeof performance !== "undefined"
      ? (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)
      : undefined;
  const paint =
    typeof performance !== "undefined"
      ? performance.getEntriesByType("paint").find((p) => p.name === "first-contentful-paint")
      : undefined;
  const mem = readMemory();
  const store = await readStorage();

  return {
    startupMs: nav ? Math.round(nav.responseEnd - nav.startTime) : null,
    domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd - nav.startTime) : null,
    loadEventMs: nav && nav.loadEventEnd ? Math.round(nav.loadEventEnd - nav.startTime) : null,
    firstContentfulPaintMs: paint ? Math.round(paint.startTime) : null,
    memoryUsedMb: mem.used,
    memoryLimitMb: mem.limit,
    storageUsedMb: store.used,
    storageQuotaMb: store.quota,
    timestamp: new Date().toISOString(),
  };
}
