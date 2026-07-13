import { useEffect, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * ClientMountGuard
 * -----------------
 * Renders `fallback` on the server and during the very first client render,
 * then swaps to `children` after mount. This guarantees that any subtree
 * touching `window`, `document`, `navigator`, `localStorage`, `sessionStorage`
 * or other browser-only APIs never participates in hydration, eliminating
 * an entire class of hydration mismatches.
 *
 * Prefer wrapping the smallest subtree that actually needs browser APIs.
 * For entire client-only routes, wrap the page component.
 */
export function ClientMountGuard({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) return <>{fallback ?? <RouteLoadingFallback />}</>;
  return <>{children}</>;
}

/**
 * Enterprise-consistent loading fallback used by ClientMountGuard and
 * route-level <Suspense>. Uses Skeleton + spinner, matches the design
 * system, and never renders a blank screen.
 */
export function RouteLoadingFallback({ label }: { label?: string } = {}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-[40vh] w-full flex-col items-center justify-center gap-4 p-6"
    >
      <div className="w-full max-w-2xl space-y-3">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-4 w-2/3" />
        <div className="grid gap-3 pt-4 sm:grid-cols-2">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>{label ?? "Loading…"}</span>
      </div>
    </div>
  );
}

/**
 * Full-viewport variant for shell-level fallbacks (auth, root gates).
 */
export function FullscreenLoadingFallback({ label }: { label?: string } = {}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-dvh w-full items-center justify-center bg-background"
    >
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="text-sm">{label ?? "Preparing HesabYaar…"}</span>
      </div>
    </div>
  );
}
