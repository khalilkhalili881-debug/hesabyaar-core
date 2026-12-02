/**
 * Keeps viewed data (records, reports, accounts) on the device so it can be
 * read without internet. Browser-only; call from an effect.
 */
import type { QueryClient } from "@tanstack/react-query";
import { persistQueryClient } from "@tanstack/react-query-persist-client";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { get, set, del } from "idb-keyval";
import { outbox } from "./outbox";

const CACHE_KEY = "ekhata.query-cache.v1";
const WEEK = 1000 * 60 * 60 * 24 * 7;

export function setupOfflineData(queryClient: QueryClient) {
  queryClient.setDefaultOptions({
    queries: { networkMode: "offlineFirst", gcTime: WEEK, retry: (n) => navigator.onLine && n < 2 },
    mutations: { networkMode: "always" },
  });
  const persister = createAsyncStoragePersister({
    key: CACHE_KEY,
    storage: { getItem: (k) => get(k), setItem: (k, v) => set(k, v), removeItem: (k) => del(k) },
    throttleTime: 2000,
  });
  const [unsubscribe] = persistQueryClient({
    queryClient,
    persister,
    maxAge: WEEK,
    dehydrateOptions: { shouldDehydrateQuery: (q) => q.state.status === "success" },
  });

  const flush = async () => {
    const n = await outbox.flush();
    if (n > 0) queryClient.invalidateQueries();
  };
  window.addEventListener("online", flush);
  void flush();
  const timer = setInterval(flush, 60_000);
  return () => {
    unsubscribe();
    window.removeEventListener("online", flush);
    clearInterval(timer);
  };
}

export async function clearOfflineData() {
  await del(CACHE_KEY);
}
