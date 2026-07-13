/**
 * Offline-First Foundation (v1.8.1)
 * Online / offline connectivity detection hook.
 *
 * Presentation-layer only. Does not perform any sync work.
 */
import { useEffect, useState } from "react";
import type { ConnectivityState } from "./types";

function readInitial(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine;
}

export function useConnectivity(): {
  online: boolean;
  state: ConnectivityState;
  lastChangedAt: string | null;
} {
  const [online, setOnline] = useState<boolean>(true);
  const [lastChangedAt, setLastChangedAt] = useState<string | null>(null);

  useEffect(() => {
    setOnline(readInitial());
    const on = () => {
      setOnline(true);
      setLastChangedAt(new Date().toISOString());
    };
    const off = () => {
      setOnline(false);
      setLastChangedAt(new Date().toISOString());
    };
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return {
    online,
    state: online ? "online" : "offline",
    lastChangedAt,
  };
}
