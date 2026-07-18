/**
 * React hooks for Smart Lookup framework.
 * useInlineCreate / useInlineEdit / useQuickView / useLookupCache.
 */
import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getFavorites, getRecent, pushRecent, toggleFavorite } from "./stores";

export interface InlineCreateController<TValue> {
  open: boolean;
  requestOpen: () => void;
  close: () => void;
  /** Called by the create dialog after a successful save. */
  handleCreated: (value: TValue) => void | Promise<void>;
}

export function useInlineCreate<TValue extends { id: string }>(opts: {
  onSelect: (value: TValue) => void;
  invalidateKeys?: readonly unknown[][];
  scope?: string;
}): InlineCreateController<TValue> {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  return {
    open,
    requestOpen: () => setOpen(true),
    close: () => setOpen(false),
    handleCreated: async (value) => {
      for (const key of opts.invalidateKeys ?? []) {
        await qc.invalidateQueries({ queryKey: key as readonly unknown[] });
      }
      if (opts.scope) pushRecent(opts.scope, value.id);
      opts.onSelect(value);
      setOpen(false);
    },
  };
}

export function useInlineEdit<TValue extends { id: string }>(opts: {
  invalidateKeys?: readonly unknown[][];
  onSaved?: (value: TValue) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const qc = useQueryClient();
  return {
    editingId,
    edit: (id: string) => setEditingId(id),
    close: () => setEditingId(null),
    handleSaved: async (value: TValue) => {
      for (const key of opts.invalidateKeys ?? []) {
        await qc.invalidateQueries({ queryKey: key as readonly unknown[] });
      }
      opts.onSaved?.(value);
      setEditingId(null);
    },
  };
}

export function useQuickView() {
  const [viewingId, setViewingId] = useState<string | null>(null);
  return {
    viewingId,
    view: (id: string) => setViewingId(id),
    close: () => setViewingId(null),
  };
}

/**
 * Reactive subscription to recent + favorites for a scope.
 * Re-reads on window focus; sufficient for enterprise UX.
 */
export function useLookupCache(scope: string) {
  const [recent, setRecent] = useState<string[]>(() => getRecent(scope));
  const [favs, setFavs] = useState<string[]>(() => getFavorites(scope));

  const refresh = useCallback(() => {
    setRecent(getRecent(scope));
    setFavs(getFavorites(scope));
  }, [scope]);

  useEffect(() => {
    refresh();
    if (typeof window === "undefined") return;
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);

  return {
    recent,
    favorites: favs,
    markRecent: (id: string) => {
      pushRecent(scope, id);
      refresh();
    },
    toggleFavorite: (id: string) => {
      toggleFavorite(scope, id);
      refresh();
    },
  };
}
