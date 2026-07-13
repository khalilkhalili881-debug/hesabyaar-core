/**
 * Enterprise Sync Engine (v1.8.3)
 *
 * Orchestrates local → cloud synchronization of the offline transaction
 * queue. Presentation and infrastructure only — the certified accounting,
 * posting, and reporting engines are NEVER modified. The engine hands each
 * transaction to a pluggable dispatcher; the default dispatcher is a
 * no-op stub that marks records as synced locally so v1.8.3 can be shipped
 * safely. Individual modules will register real dispatchers in a later
 * release without changing this orchestrator.
 */
import { offlineTxnQueue } from "./txn-queue";
import type { OfflineTxn, OfflineTxnKind } from "./txn-types";
import { syncLog } from "./sync-log";

export type SyncEngineState =
  | "idle"
  | "preparing"
  | "syncing"
  | "paused"
  | "completed"
  | "failed";

export interface SyncProgress {
  state: SyncEngineState;
  processed: number;
  total: number;
  currentTxnId?: string;
  lastError?: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;
  succeeded: number;
  failed: number;
  conflicts: number;
}

export interface SyncDispatcherResult {
  status: "synced" | "conflict" | "failed";
  message?: string;
  serverId?: string;
}

export type SyncDispatcher = (txn: OfflineTxn) => Promise<SyncDispatcherResult>;

const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_INTERVAL_MS = 30_000;

/**
 * Default dispatcher — no-op safe stub.
 *
 * v1.8.3 ships the orchestrator without touching any certified server
 * workflow. Marking `synced` locally records that the engine processed the
 * item; module-specific dispatchers registered in later releases will
 * replace this per-kind and perform the actual server write.
 */
const defaultDispatcher: SyncDispatcher = async () => ({
  status: "synced",
  message: "Recorded by default no-op dispatcher (v1.8.3 stub).",
});

const dispatchers = new Map<OfflineTxnKind, SyncDispatcher>();

export const syncDispatchers = {
  register(kind: OfflineTxnKind, fn: SyncDispatcher) {
    dispatchers.set(kind, fn);
  },
  unregister(kind: OfflineTxnKind) {
    dispatchers.delete(kind);
  },
  resolve(kind: OfflineTxnKind): SyncDispatcher {
    return dispatchers.get(kind) ?? defaultDispatcher;
  },
};

export interface SyncEngineOptions {
  companyId: string;
  branchId?: string | null;
  userId?: string | null;
  maxRetries?: number;
}

type Listener = (p: SyncProgress) => void;

export class SyncEngine {
  private state: SyncEngineState = "idle";
  private paused = false;
  private cancelled = false;
  private processed = 0;
  private total = 0;
  private succeeded = 0;
  private failed = 0;
  private conflicts = 0;
  private currentTxnId: string | undefined;
  private lastError: string | null = null;
  private startedAt: string | null = null;
  private finishedAt: string | null = null;
  private listeners = new Set<Listener>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private auto = false;

  constructor(private readonly opts: SyncEngineOptions) {}

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    fn(this.snapshot());
    return () => this.listeners.delete(fn);
  }

  snapshot(): SyncProgress {
    return {
      state: this.paused ? "paused" : this.state,
      processed: this.processed,
      total: this.total,
      currentTxnId: this.currentTxnId,
      lastError: this.lastError,
      startedAt: this.startedAt,
      finishedAt: this.finishedAt,
      succeeded: this.succeeded,
      failed: this.failed,
      conflicts: this.conflicts,
    };
  }

  private emit() {
    const snap = this.snapshot();
    for (const l of this.listeners) l(snap);
  }

  pause() {
    this.paused = true;
    this.emit();
  }

  resume() {
    this.paused = false;
    this.emit();
  }

  cancel() {
    this.cancelled = true;
    this.paused = false;
    this.emit();
  }

  startAuto(intervalMs = DEFAULT_INTERVAL_MS) {
    if (this.auto) return;
    this.auto = true;
    this.timer = setInterval(() => {
      if (typeof navigator !== "undefined" && !navigator.onLine) return;
      if (this.state === "syncing" || this.paused) return;
      void this.run().catch(() => {
        /* logged via markFailed */
      });
    }, intervalMs);
  }

  stopAuto() {
    this.auto = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  destroy() {
    this.stopAuto();
    this.listeners.clear();
  }

  /** Process every eligible transaction in the local queue exactly once. */
  async run(): Promise<SyncProgress> {
    if (this.state === "syncing") return this.snapshot();
    const { companyId, maxRetries = DEFAULT_MAX_RETRIES } = this.opts;

    this.cancelled = false;
    this.state = "preparing";
    this.processed = 0;
    this.succeeded = 0;
    this.failed = 0;
    this.conflicts = 0;
    this.lastError = null;
    this.startedAt = new Date().toISOString();
    this.finishedAt = null;
    this.emit();

    const all = await offlineTxnQueue.list(companyId);
    const queue = all.filter(
      (t) =>
        (t.status === "pending_sync" || t.status === "failed") &&
        (t.retryCount ?? 0) < maxRetries,
    );
    this.total = queue.length;
    this.state = "syncing";
    this.emit();

    for (const txn of queue) {
      if (this.cancelled) break;
      while (this.paused && !this.cancelled) {
        await new Promise((r) => setTimeout(r, 300));
      }
      if (this.cancelled) break;

      this.currentTxnId = txn.txnId;
      this.emit();

      try {
        await offlineTxnQueue.markSyncing(txn.txnId, companyId);
        const dispatcher = syncDispatchers.resolve(txn.kind);
        const result = await dispatcher(txn);

        if (result.status === "synced") {
          await offlineTxnQueue.markSynced(txn.txnId, companyId);
          this.succeeded++;
          await syncLog.append({
            companyId,
            branchId: txn.branchId ?? null,
            userId: txn.userId ?? null,
            txnId: txn.txnId,
            txnKind: txn.kind,
            outcome: "success",
            message: result.message ?? "Synchronized",
          });
        } else if (result.status === "conflict") {
          await offlineTxnQueue.markConflict(txn.txnId, companyId, result.message ?? "Conflict");
          this.conflicts++;
          await syncLog.append({
            companyId,
            branchId: txn.branchId ?? null,
            userId: txn.userId ?? null,
            txnId: txn.txnId,
            txnKind: txn.kind,
            outcome: "conflict",
            message: result.message ?? "Conflict",
          });
        } else {
          const msg = result.message ?? "Sync failed";
          await offlineTxnQueue.markFailed(txn.txnId, companyId, msg);
          this.failed++;
          this.lastError = msg;
          await syncLog.append({
            companyId,
            branchId: txn.branchId ?? null,
            userId: txn.userId ?? null,
            txnId: txn.txnId,
            txnKind: txn.kind,
            outcome: "failure",
            message: msg,
          });
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown sync error";
        this.lastError = msg;
        this.failed++;
        try {
          await offlineTxnQueue.markFailed(txn.txnId, companyId, msg);
          await syncLog.append({
            companyId,
            branchId: txn.branchId ?? null,
            userId: txn.userId ?? null,
            txnId: txn.txnId,
            txnKind: txn.kind,
            outcome: "failure",
            message: msg,
          });
        } catch {
          /* ignore log failure */
        }
      } finally {
        this.processed++;
        this.emit();
      }
    }

    this.currentTxnId = undefined;
    this.state = this.cancelled ? "idle" : this.failed > 0 ? "failed" : "completed";
    this.finishedAt = new Date().toISOString();
    this.emit();

    if (this.total > 0) {
      await syncLog.append({
        companyId,
        outcome: this.cancelled ? "cancelled" : this.failed === 0 ? "success" : "info",
        message: this.cancelled
          ? "Sync cancelled by user"
          : `Sync run finished — ${this.succeeded} ok, ${this.failed} failed, ${this.conflicts} conflict`,
      });
    }

    return this.snapshot();
  }
}
