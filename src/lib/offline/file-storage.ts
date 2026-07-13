/**
 * Offline File Storage — Local Store (v1.8.6)
 *
 * Additive, company-scoped local file storage backed by IndexedDB when
 * available and an in-memory fallback otherwise. Certified server modules
 * remain untouched — this layer only manages local blobs and metadata.
 */

import type {
  OfflineFileMeta,
  OfflineFileModule,
  OfflineFileState,
  OfflineFileStorageStats,
  OfflineFileRetentionPolicy,
} from "./file-types";
import { DEFAULT_FILE_RETENTION } from "./file-types";

const DB_NAME = "hesabyaar_offline_files";
const DB_VERSION = 1;
const META_STORE = "file_meta";
const BLOB_STORE = "file_blobs";

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  for (const l of listeners) {
    try {
      l();
    } catch {
      // ignore listener errors
    }
  }
}

export function subscribeFileStore(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

// ---------- UUID helper ----------
function uuid(): string {
  const c: Crypto | undefined =
    typeof globalThis !== "undefined" ? (globalThis.crypto as Crypto | undefined) : undefined;
  if (c && "randomUUID" in c) return c.randomUUID();
  return "f-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ---------- IndexedDB helpers ----------
function hasIDB(): boolean {
  return typeof indexedDB !== "undefined";
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(META_STORE)) {
        const s = db.createObjectStore(META_STORE, { keyPath: "id", autoIncrement: true });
        s.createIndex("uuid", "uuid", { unique: true });
        s.createIndex("companyId", "companyId", { unique: false });
        s.createIndex("state", "state", { unique: false });
        s.createIndex("relatedRecordId", "relatedRecordId", { unique: false });
      }
      if (!db.objectStoreNames.contains(BLOB_STORE)) {
        db.createObjectStore(BLOB_STORE, { keyPath: "uuid" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function txMeta(mode: IDBTransactionMode) {
  const db = await openDB();
  return db.transaction(META_STORE, mode).objectStore(META_STORE);
}
async function txBlob(mode: IDBTransactionMode) {
  const db = await openDB();
  return db.transaction(BLOB_STORE, mode).objectStore(BLOB_STORE);
}

// ---------- In-memory fallback ----------
const mem = {
  meta: new Map<number, OfflineFileMeta>(),
  blobs: new Map<string, Blob>(),
  nextId: 1,
};

// ---------- Public API ----------

export interface AttachInput {
  companyId: string;
  branchId?: string | null;
  createdBy?: string | null;
  relatedModule: OfflineFileModule;
  relatedRecordId?: string | null;
  file: Blob;
  fileName: string;
  fileType?: string;
  notes?: string;
}

export async function attachFile(input: AttachInput): Promise<OfflineFileMeta> {
  const now = new Date().toISOString();
  const meta: OfflineFileMeta = {
    uuid: uuid(),
    fileName: input.fileName,
    fileType: input.fileType || input.file.type || "application/octet-stream",
    size: input.file.size,
    createdBy: input.createdBy ?? null,
    createdAt: now,
    updatedAt: now,
    relatedModule: input.relatedModule,
    relatedRecordId: input.relatedRecordId ?? null,
    companyId: input.companyId,
    branchId: input.branchId ?? null,
    state: "local_created",
    version: 1,
    attempts: 0,
    lastError: null,
    serverRef: null,
    checksum: null,
    notes: input.notes ?? null,
  };

  if (hasIDB()) {
    const metaStore = await txMeta("readwrite");
    const id = await new Promise<number>((resolve, reject) => {
      const req = metaStore.add(meta);
      req.onsuccess = () => resolve(req.result as number);
      req.onerror = () => reject(req.error);
    });
    meta.id = id;
    const blobStore = await txBlob("readwrite");
    await new Promise<void>((resolve, reject) => {
      const req = blobStore.put({ uuid: meta.uuid, blob: input.file });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } else {
    meta.id = mem.nextId++;
    mem.meta.set(meta.id, meta);
    mem.blobs.set(meta.uuid, input.file);
  }
  // File is created locally — mark it as pending upload so the sync engine
  // will pick it up next time it drains the file queue.
  await setFileState(meta.uuid, "pending_upload");
  notify();
  return { ...meta, state: "pending_upload" };
}

export async function listFiles(companyId: string): Promise<OfflineFileMeta[]> {
  if (hasIDB()) {
    const store = await txMeta("readonly");
    return new Promise((resolve, reject) => {
      const out: OfflineFileMeta[] = [];
      const req = store.openCursor();
      req.onsuccess = () => {
        const cur = req.result;
        if (!cur) return resolve(out);
        const v = cur.value as OfflineFileMeta;
        if (v.companyId === companyId) out.push(v);
        cur.continue();
      };
      req.onerror = () => reject(req.error);
    });
  }
  return Array.from(mem.meta.values()).filter((m) => m.companyId === companyId);
}

export async function listFilesForRecord(
  companyId: string,
  relatedModule: OfflineFileModule,
  relatedRecordId: string | null,
): Promise<OfflineFileMeta[]> {
  const all = await listFiles(companyId);
  return all.filter(
    (f) => f.relatedModule === relatedModule && f.relatedRecordId === relatedRecordId,
  );
}

export async function getFileMeta(uuidV: string): Promise<OfflineFileMeta | null> {
  if (hasIDB()) {
    const store = await txMeta("readonly");
    return new Promise((resolve, reject) => {
      const idx = store.index("uuid");
      const req = idx.get(uuidV);
      req.onsuccess = () => resolve((req.result as OfflineFileMeta | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  }
  return Array.from(mem.meta.values()).find((m) => m.uuid === uuidV) ?? null;
}

export async function getFileBlob(uuidV: string): Promise<Blob | null> {
  if (hasIDB()) {
    const store = await txBlob("readonly");
    return new Promise((resolve, reject) => {
      const req = store.get(uuidV);
      req.onsuccess = () => {
        const rec = req.result as { uuid: string; blob: Blob } | undefined;
        resolve(rec?.blob ?? null);
      };
      req.onerror = () => reject(req.error);
    });
  }
  return mem.blobs.get(uuidV) ?? null;
}

async function updateMeta(
  uuidV: string,
  patch: Partial<OfflineFileMeta>,
): Promise<OfflineFileMeta | null> {
  const existing = await getFileMeta(uuidV);
  if (!existing) return null;
  const next: OfflineFileMeta = {
    ...existing,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  if (hasIDB()) {
    const store = await txMeta("readwrite");
    await new Promise<void>((resolve, reject) => {
      const req = store.put(next);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } else if (next.id != null) {
    mem.meta.set(next.id, next);
  }
  notify();
  return next;
}

export async function setFileState(uuidV: string, state: OfflineFileState, error?: string) {
  return updateMeta(uuidV, { state, lastError: error ?? null });
}

export async function markUploadStart(uuidV: string) {
  return updateMeta(uuidV, { state: "uploading", lastError: null });
}

export async function markUploadSuccess(uuidV: string, serverRef: string) {
  return updateMeta(uuidV, {
    state: "uploaded",
    serverRef,
    attempts: 0,
    lastError: null,
  });
}

export async function markUploadFailure(uuidV: string, error: string) {
  const existing = await getFileMeta(uuidV);
  const attempts = (existing?.attempts ?? 0) + 1;
  return updateMeta(uuidV, {
    state: "sync_failed",
    attempts,
    lastError: error,
  });
}

export async function markConflict(uuidV: string, note?: string) {
  return updateMeta(uuidV, { state: "conflict", lastError: note ?? null });
}

export async function archiveFile(uuidV: string) {
  return updateMeta(uuidV, { state: "archived" });
}

export async function deleteFile(uuidV: string) {
  const meta = await getFileMeta(uuidV);
  if (!meta) return false;
  if (hasIDB()) {
    const metaStore = await txMeta("readwrite");
    await new Promise<void>((resolve, reject) => {
      if (meta.id == null) return resolve();
      const req = metaStore.delete(meta.id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    const blobStore = await txBlob("readwrite");
    await new Promise<void>((resolve, reject) => {
      const req = blobStore.delete(uuidV);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } else {
    if (meta.id != null) mem.meta.delete(meta.id);
    mem.blobs.delete(uuidV);
  }
  notify();
  return true;
}

export async function clearTemporaryFiles(companyId: string): Promise<number> {
  const all = await listFiles(companyId);
  let removed = 0;
  for (const f of all) {
    if (f.state === "uploaded" || f.state === "archived") {
      await deleteFile(f.uuid);
      removed++;
    }
  }
  return removed;
}

export async function computeStats(companyId: string): Promise<OfflineFileStorageStats> {
  const files = await listFiles(companyId);
  const stats: OfflineFileStorageStats = {
    fileCount: files.length,
    totalBytes: 0,
    pendingUploads: 0,
    failedUploads: 0,
    conflicts: 0,
    byModule: {},
  };
  for (const f of files) {
    stats.totalBytes += f.size;
    if (f.state === "pending_upload" || f.state === "uploading" || f.state === "local_created")
      stats.pendingUploads++;
    if (f.state === "sync_failed") stats.failedUploads++;
    if (f.state === "conflict") stats.conflicts++;
    const bucket = (stats.byModule[f.relatedModule] ??= { count: 0, bytes: 0 });
    bucket.count++;
    bucket.bytes += f.size;
  }
  return stats;
}

export async function applyRetentionPolicy(
  companyId: string,
  policy: OfflineFileRetentionPolicy = DEFAULT_FILE_RETENTION,
): Promise<{ evicted: number; archived: number }> {
  const files = await listFiles(companyId);
  const now = Date.now();
  let evicted = 0;
  let archived = 0;

  for (const f of files) {
    const ageDays = (now - new Date(f.updatedAt).getTime()) / (24 * 60 * 60 * 1000);
    if (f.state === "uploaded" && policy.keepUploadedDays >= 0 && ageDays > policy.keepUploadedDays) {
      await deleteFile(f.uuid);
      evicted++;
      continue;
    }
    if (
      policy.archiveOlderThanDays > 0 &&
      ageDays > policy.archiveOlderThanDays &&
      f.state !== "archived" &&
      f.state !== "deleted"
    ) {
      await archiveFile(f.uuid);
      archived++;
    }
  }
  return { evicted, archived };
}

/**
 * Ordered list of files eligible for upload (create/update queue).
 * Wired into the Sync Engine dispatcher in a follow-up release; kept here so
 * dispatchers can be registered without touching this module.
 */
export async function getUploadQueue(companyId: string): Promise<OfflineFileMeta[]> {
  const all = await listFiles(companyId);
  return all
    .filter((f) => f.state === "pending_upload" || f.state === "sync_failed")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}
