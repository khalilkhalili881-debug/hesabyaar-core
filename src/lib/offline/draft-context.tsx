import { createContext, useContext } from "react";
import type { OutboxItem } from "./outbox";

/** Reopens device drafts in the original entry form, without a second form. */
export const OfflineDraftContext = createContext<{ item: OutboxItem; onSaved: () => void } | null>(null);
export function useOfflineDraft<T>(key: string) {
  const draft = useContext(OfflineDraftContext);
  if (!draft || draft.item.key !== key) return null;
  return { ...draft, data: draft.item.data as T };
}