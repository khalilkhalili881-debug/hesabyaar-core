import { pageHead } from "@/lib/branding/page-head";
/**
 * Offline Transaction Engine (v1.8.2) — Queue & Dashboard
 *
 * Read/write on the local offline transaction queue only. Never posts to the
 * accounting engine or mutates certified server records.
 */
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  CloudOff,
  Loader2,
  Plus,
  RefreshCcw,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useActiveCompany } from "@/lib/active-company";
import {
  offlineTxnQueue,
  OFFLINE_TXN_LABELS,
  useConnectivity,
  type OfflineTxn,
  type OfflineTxnStatus,
} from "@/lib/offline";

export const Route = createFileRoute("/_authenticated/administration/offline-queue/")({
  head: () => pageHead("Administration \u00b7 Offline Queue | eKhata", "Administration \u00b7 Offline Queue in eKhata: manage your business finances and daily operations."),

  component: OfflineQueuePage,
});

const STATUS_STYLE: Record<OfflineTxnStatus, string> = {
  draft: "border-border bg-muted text-muted-foreground",
  pending_sync: "border-warning/30 bg-warning/10 text-warning",
  syncing: "border-info/30 bg-info/10 text-info",
  synced: "border-success/30 bg-success/10 text-success",
  failed: "border-danger/30 bg-danger/10 text-danger",
  conflict: "border-danger/30 bg-danger/10 text-danger",
};

const STATUS_LABEL: Record<OfflineTxnStatus, string> = {
  draft: "Draft",
  pending_sync: "Pending sync",
  syncing: "Syncing",
  synced: "Synced",
  failed: "Failed",
  conflict: "Conflict",
};

function fmt(n: number) {
  return new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}

function OfflineQueuePage() {
  const { companyId } = useActiveCompany();
  const { online } = useConnectivity();
  const navigate = useNavigate();
  const [rows, setRows] = useState<OfflineTxn[]>([]);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    if (!companyId) return;
    setBusy(true);
    try {
      setRows(await offlineTxnQueue.list(companyId));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.txnId.toLowerCase().includes(q) ||
        OFFLINE_TXN_LABELS[r.kind].toLowerCase().includes(q) ||
        (r.header.partnerName ?? "").toLowerCase().includes(q) ||
        (r.header.reference ?? "").toLowerCase().includes(q),
    );
  }, [rows, search]);

  const stats = useMemo(() => {
    const s = { total: rows.length, pending: 0, draft: 0, synced: 0, failed: 0, conflict: 0, lastAt: "" };
    for (const r of rows) {
      if (r.status === "pending_sync" || r.status === "syncing") s.pending++;
      if (r.status === "draft") s.draft++;
      if (r.status === "synced") s.synced++;
      if (r.status === "failed") s.failed++;
      if (r.status === "conflict") s.conflict++;
      if (!s.lastAt || r.createdAt > s.lastAt) s.lastAt = r.createdAt;
    }
    return s;
  }, [rows]);

  const remove = async (txn: OfflineTxn) => {
    if (!companyId) return;
    await offlineTxnQueue.remove(txn.txnId, companyId);
    toast.success("Removed from offline queue");
    void refresh();
  };

  if (!companyId) {
    return (
      <PageContainer>
        <PageHeader title="Offline Queue" description="Pick a company to see local transactions." />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        icon={<CloudOff className="h-5 w-5" />}
        title="Offline Transaction Queue"
        description="Business transactions captured on this device. They stay local until the sync engine (v1.8.3) publishes them."
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {online ? "Online" : "Offline"}
            </Badge>
            <Button size="sm" onClick={() => navigate({ to: "/administration/offline-queue/new" })}>
              <Plus className="mr-2 h-4 w-4" /> New offline transaction
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total" value={stats.total} icon={<Activity className="h-5 w-5" />} />
        <StatCard label="Pending sync" value={stats.pending} icon={<Clock className="h-5 w-5" />} tone="warning" />
        <StatCard label="Drafts" value={stats.draft} icon={<Clock className="h-5 w-5" />} />
        <StatCard label="Synced" value={stats.synced} icon={<CheckCircle2 className="h-5 w-5" />} tone="success" />
        <StatCard
          label="Attention"
          value={stats.failed + stats.conflict}
          hint={`${stats.failed} failed · ${stats.conflict} conflict`}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone={stats.failed + stats.conflict > 0 ? "danger" : "default"}
        />
      </div>

      <SectionCard
        title="Queue"
        description={
          stats.lastAt
            ? `Last saved ${new Date(stats.lastAt).toLocaleString()}`
            : "Nothing has been captured offline yet."
        }
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Input
            placeholder="Search by type, partner, reference…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <Button size="sm" variant="outline" onClick={refresh} disabled={busy}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-2 h-4 w-4" />}
            Refresh
          </Button>
          <Link to="/administration/offline" className="ml-auto text-xs text-muted-foreground hover:text-primary">
            Offline settings →
          </Link>
        </div>

        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Partner</th>
                <th className="px-3 py-2">Reference</th>
                <th className="px-3 py-2 text-right">Total</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Retries</th>
                <th className="px-3 py-2">Created</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-3 py-8 text-center text-muted-foreground">
                    No offline transactions.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.txnId} className="border-t">
                    <td className="px-3 py-2 font-medium">{OFFLINE_TXN_LABELS[r.kind]}</td>
                    <td className="px-3 py-2">{r.header.partnerName ?? "—"}</td>
                    <td className="px-3 py-2 text-muted-foreground">{r.header.reference ?? "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{fmt(r.total)}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${STATUS_STYLE[r.status]}`}
                      >
                        {STATUS_LABEL[r.status]}
                      </span>
                      {r.lastError ? (
                        <div className="mt-1 max-w-xs truncate text-[11px] text-danger" title={r.lastError}>
                          {r.lastError}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{r.retryCount}</td>
                    <td className="px-3 py-2 text-muted-foreground">{new Date(r.createdAt).toLocaleString()}</td>
                    <td className="px-3 py-2 text-right">
                      <Button size="sm" variant="ghost" onClick={() => remove(r)} disabled={r.status === "syncing"}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-info/30 bg-info/5 p-4 text-sm text-info">
        <CloudOff className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          These transactions are captured locally with unique client-generated IDs. The synchronization engine (v1.8.3)
          will publish them safely, respecting existing accounting, posting and approval rules. Certified server logic is
          never bypassed.
        </div>
      </div>
    </PageContainer>
  );
}
