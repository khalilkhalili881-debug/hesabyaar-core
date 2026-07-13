/**
 * Announcements (v1.9.4)
 * Owner / System Administrator publishes org-wide messages. Local-only.
 */
import { useSyncExternalStore } from "react";
import type { Announcement } from "./types";
import { recordAudit } from "./audit";

const KEY = "hy.notif.announcements.v1";
const EVENT = "hy:notif:announcements";

function readRaw(): Announcement[] {
  if (typeof localStorage === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}
function writeRaw(items: Announcement[]) {
  if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(items));
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(EVENT));
}

export function listAnnouncements(): Announcement[] {
  return readRaw();
}

export function publishAnnouncement(input: Omit<Announcement, "id" | "publishedAt">): Announcement {
  const rec: Announcement = {
    ...input,
    id: `ann_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`,
    publishedAt: Date.now(),
  };
  writeRaw([rec, ...readRaw()]);
  recordAudit({ kind: "announced", announcementId: rec.id, title: rec.title, priority: rec.priority });
  return rec;
}

export function retireAnnouncement(id: string) {
  writeRaw(readRaw().filter((a) => a.id !== id));
}

function subscribe(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb();
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
function getSnapshot() {
  return readRaw();
}

export function useAnnouncements(now = Date.now()) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return items.filter((a) => a.startAt <= now && (a.endAt == null || a.endAt >= now));
}
