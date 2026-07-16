import { useEffect, useState } from "react";
import { loadBranding, type BrandingConfig } from "./index";

/**
 * Subscribe to the current branding config. Updates live when the
 * Report Designer publishes changes (via the "hy:branding:changed" event).
 */
export function useBranding(): BrandingConfig {
  const [cfg, setCfg] = useState<BrandingConfig>(() => loadBranding());
  useEffect(() => {
    const refresh = () => setCfg(loadBranding());
    refresh();
    window.addEventListener("hy:branding:changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("hy:branding:changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return cfg;
}
