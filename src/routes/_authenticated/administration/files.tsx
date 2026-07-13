import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  attachFile,
  applyRetentionPolicy,
  clearTemporaryFiles,
  computeStats,
  deleteFile,
  formatBytes,
  listFiles,
  subscribeFileStore,
  type OfflineFileMeta,
  type OfflineFileModule,
  type OfflineFileStorageStats,
  SUPPORTED_MODULE_LABELS,
  DEFAULT_FILE_RETENTION,
} from "@/lib/offline";

export const Route = createFileRoute("/_authenticated/administration/files")({
  component: FileStoragePage,
  head: () => ({
    meta: [
      { title: "File Storage Settings — HesabYaar ERP" },
      {
        name: "description",
        content:
          "Manage offline file storage: attach documents, monitor uploads, and configure retention.",
      },
    ],
  }),
});

const MODULES: OfflineFileModule[] = [
  "product_image",
  "customer_document",
  "supplier_document",
  "sales_invoice_attachment",
  "purchase_invoice_attachment",
  "payment_receipt",
  "expense_document",
  "inventory_document",
  "company_document",
];

const COMPANY_ID = "default";

function FileStoragePage() {
  const [files, setFiles] = useState<OfflineFileMeta[]>([]);
  const [stats, setStats] = useState<OfflineFileStorageStats | null>(null);
  const [module, setModule] = useState<OfflineFileModule>("company_document");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const refresh = useCallback(async () => {
    const [f, s] = await Promise.all([listFiles(COMPANY_ID), computeStats(COMPANY_ID)]);
    setFiles(f);
    setStats(s);
  }, []);

  useEffect(() => {
    refresh();
    return subscribeFileStore(refresh);
  }, [refresh]);

  const onPick = () => inputRef.current?.click();

  const onFiles = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setBusy(true);
    try {
      for (const file of Array.from(list)) {
        await attachFile({
          companyId: COMPANY_ID,
          relatedModule: module,
          file,
          fileName: file.name,
          fileType: file.type,
        });
      }
      setMessage(`Attached ${list.length} file(s).`);
    } catch (e) {
      setMessage(`Attach failed: ${(e as Error).message}`);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const totalCap = DEFAULT_FILE_RETENTION.softCapBytes;
  const pct = stats && totalCap > 0 ? Math.min(100, (stats.totalBytes / totalCap) * 100) : 0;

  const grouped = useMemo(() => {
    const m = new Map<OfflineFileModule, OfflineFileMeta[]>();
    for (const f of files) {
      const arr = m.get(f.relatedModule) ?? [];
      arr.push(f);
      m.set(f.relatedModule, arr);
    }
    return m;
  }, [files]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          Administration · v1.8.6
        </p>
        <h1 className="text-2xl font-semibold">Offline File Storage</h1>
        <p className="text-sm text-muted-foreground">
          Attach business documents locally and let the Sync Engine upload them when connectivity
          returns. Files are stored per-company and never leave the device until sync.
        </p>
      </header>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatCard label="Files" value={String(stats?.fileCount ?? 0)} />
        <StatCard label="Storage used" value={formatBytes(stats?.totalBytes ?? 0)} />
        <StatCard label="Pending" value={String(stats?.pendingUploads ?? 0)} />
        <StatCard label="Failed" value={String(stats?.failedUploads ?? 0)} tone="warn" />
        <StatCard label="Conflicts" value={String(stats?.conflicts ?? 0)} tone="warn" />
      </section>

      <section className="rounded-lg border bg-card p-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium">Soft cap</span>
          <span className="text-muted-foreground">
            {formatBytes(stats?.totalBytes ?? 0)} / {formatBytes(totalCap)}
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-muted">
          <div
            className="h-2 rounded-full bg-primary transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      {/* Attach */}
      <section className="rounded-lg border bg-card p-4">
        <h2 className="mb-3 text-lg font-semibold">Attach a file (offline-safe)</h2>
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm">
            <span className="mr-2 text-muted-foreground">Module</span>
            <select
              className="rounded border bg-background px-2 py-1"
              value={module}
              onChange={(e) => setModule(e.target.value as OfflineFileModule)}
            >
              {MODULES.map((m) => (
                <option key={m} value={m}>
                  {SUPPORTED_MODULE_LABELS[m]}
                </option>
              ))}
            </select>
          </label>
          <input
            ref={inputRef}
            type="file"
            multiple
            hidden
            onChange={(e) => onFiles(e.target.files)}
          />
          <button
            className="rounded bg-primary px-3 py-1.5 text-sm text-primary-foreground disabled:opacity-50"
            onClick={onPick}
            disabled={busy}
          >
            {busy ? "Attaching…" : "Choose files"}
          </button>
          {message && <span className="text-sm text-muted-foreground">{message}</span>}
        </div>
      </section>

      {/* Files */}
      <section className="rounded-lg border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Local files</h2>
          <div className="flex gap-2">
            <button
              className="rounded border px-3 py-1.5 text-sm"
              onClick={async () => {
                const n = await clearTemporaryFiles(COMPANY_ID);
                setMessage(`Cleared ${n} cached file(s).`);
              }}
            >
              Clear temporary files
            </button>
            <button
              className="rounded border px-3 py-1.5 text-sm"
              onClick={async () => {
                const r = await applyRetentionPolicy(COMPANY_ID);
                setMessage(`Retention: evicted ${r.evicted}, archived ${r.archived}.`);
              }}
            >
              Apply retention policy
            </button>
          </div>
        </div>

        {files.length === 0 ? (
          <p className="text-sm text-muted-foreground">No files stored locally yet.</p>
        ) : (
          <div className="space-y-4">
            {Array.from(grouped.entries()).map(([mod, list]) => (
              <div key={mod}>
                <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
                  {SUPPORTED_MODULE_LABELS[mod]} · {list.length}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                        <th className="py-2 pr-3">Name</th>
                        <th className="py-2 pr-3">Size</th>
                        <th className="py-2 pr-3">State</th>
                        <th className="py-2 pr-3">Updated</th>
                        <th className="py-2 pr-3" />
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((f) => (
                        <tr key={f.uuid} className="border-b last:border-0">
                          <td className="py-2 pr-3">
                            <div className="font-medium">{f.fileName}</div>
                            <div className="text-xs text-muted-foreground">{f.fileType}</div>
                          </td>
                          <td className="py-2 pr-3">{formatBytes(f.size)}</td>
                          <td className="py-2 pr-3">
                            <StateBadge state={f.state} />
                            {f.lastError && (
                              <div className="mt-1 text-xs text-destructive">{f.lastError}</div>
                            )}
                          </td>
                          <td className="py-2 pr-3 text-xs text-muted-foreground">
                            {new Date(f.updatedAt).toLocaleString()}
                          </td>
                          <td className="py-2 pr-3 text-right">
                            <button
                              className="text-xs text-destructive hover:underline"
                              onClick={() => deleteFile(f.uuid)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="rounded-lg border bg-muted/30 p-4 text-xs text-muted-foreground">
        Files are held in the local IndexedDB store and scoped to the current company. Certified
        accounting, reporting and business workflows are not modified by this module; uploads are
        delegated to the pluggable Sync Engine (v1.8.3).
      </footer>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "warn";
}) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div
        className={`mt-1 text-xl font-semibold ${tone === "warn" ? "text-amber-600" : ""}`}
      >
        {value}
      </div>
    </div>
  );
}

function StateBadge({ state }: { state: OfflineFileMeta["state"] }) {
  const map: Record<OfflineFileMeta["state"], string> = {
    local_created: "bg-slate-100 text-slate-700",
    pending_upload: "bg-blue-100 text-blue-700",
    uploading: "bg-indigo-100 text-indigo-700",
    uploaded: "bg-emerald-100 text-emerald-700",
    sync_failed: "bg-red-100 text-red-700",
    conflict: "bg-amber-100 text-amber-700",
    archived: "bg-zinc-100 text-zinc-700",
    deleted: "bg-zinc-100 text-zinc-500 line-through",
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs ${map[state]}`}>
      {state.replace(/_/g, " ")}
    </span>
  );
}
