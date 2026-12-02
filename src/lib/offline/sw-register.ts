/**
 * The only place the offline app-shell worker is registered.
 * Refuses dev, iframes and every Lovable preview host; published app only.
 */
const SW_PATH = "/sw.js";

function refused(): boolean {
  if (!import.meta.env.PROD) return true;
  if (window.self !== window.top) return true;
  const host = window.location.hostname.toLowerCase();
  const url = new URL(window.location.href);
  if (url.searchParams.get("sw") === "off") return true;
  const label = host.split(".")[0] ?? "";
  if (/(\.lovable\.app|\.gpt-eng\.com|\.gptengineer\.run)$/.test(host)) {
    if (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(label)) return true;
    if (/^project--.+-dev$/.test(label)) return true;
  }
  if (host === "lovableproject.com" || host.endsWith(".lovableproject.com")) return true;
  if (host === "lovableproject-dev.com" || host.endsWith(".lovableproject-dev.com")) return true;
  if (host === "beta.lovable.dev" || host.endsWith(".beta.lovable.dev")) return true;
  return false;
}

async function unregisterAppWorkers() {
  const regs = await navigator.serviceWorker.getRegistrations();
  await Promise.allSettled(
    regs.filter((r) => (r.active ?? r.installing ?? r.waiting)?.scriptURL.endsWith(SW_PATH)).map((r) => r.unregister()),
  );
}

export async function registerOfflineWorker() {
  if (!("serviceWorker" in navigator)) return;
  try {
    if (refused()) return void (await unregisterAppWorkers());
    const reg = await navigator.serviceWorker.register(SW_PATH, { scope: "/" });
    try {
      const cache = await caches.open(`workbox-runtime-${reg.scope}`);
      if (!(await cache.match(location.pathname))) await cache.add(location.pathname);
    } catch {
      /* ignore */
    }
  } catch {
    /* offline support is best-effort */
  }
}
