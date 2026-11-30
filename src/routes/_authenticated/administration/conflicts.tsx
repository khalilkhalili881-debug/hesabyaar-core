import { pageHead } from "@/lib/branding/page-head";
/**
 * Conflict Resolution & Data Integrity Engine (v1.8.4)
 * Administration → Conflict Resolution Center
 *
 * Presentation-only. Reads local conflict records, presents side-by-side
 * comparison, and records resolution decisions. Never mutates certified
 * server tables — resolution is handed to the sync engine.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileWarning,
  GitMerge,
  History,
  Info,
  Shield,
  ShieldAlert,
  UserCog,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useActiveCompany } from "@/lib/active-company";
import {
  conflictStore,
  CONFLICT_RECORD_LABELS,
  isFinancialRecord,
  canAutoMerge,
  computeMerge,
  type ConflictRecord,
  type ConflictResolution,
  type ConflictStatus,
} from "@/lib/offline";

export const Route = createFileRoute("/_authenticated/administration/conflicts")({
  head: () => pageHead("Administration \u00b7 Conflicts | eKhata", "Administration \u00b7 Conflicts in eKhata: manage your business finances and daily operations."),

  component: ConflictCenterPage,
});

const STATUS_STYLE: Record<ConflictStatus, string> = {
  open: "border-danger/30 bg-danger/10 text-danger",
  reviewing: "border-warning/30 bg-warning/10 text-warning",
  resolved: "border-success/30 bg-success/10 text-success",
  rejected: "border-border bg-muted text-muted-foreground",
};

const KIND_LABEL: Record<ConflictRecord["kind"], string> = {
  create_create: "Create / Create",
  update_update: "Update / Update",
  delete_update: "Delete / Update",
  duplicate_txn: "Duplicate Transaction",
};

function ConflictCenterPage() {
  const { companyId } = useActiveCompany();
  const [rows, setRows] = useState<ConflictRecord[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ConflictStatus | "all">("open");
  const [active, setActive] = useState<ConflictRecord | null>(null);

  const refresh = async () => {
    if (!companyId) return;
    setRows(await conflictStore.list(companyId));
  };

  useEffect(() => {
    void refresh();
    const t = setInterval(() => void refresh(), 8000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  const stats = useMemo(() => {
    const s = { open: 0, reviewing: 0, resolved: 0, financial: 0 };
    for (const r of rows) {
      if (r.status === "open") s.open++;
      if (r.status === "reviewing") s.reviewing++;
      if (r.status === "resolved") s.resolved++;
      if (isFinancialRecord(r.recordType) && r.status !== "resolved") s.financial++;
    }
    return s;
  }, [rows]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!term) return true;
      return (
        r.recordRef.toLowerCase().includes(term) ||
        r.recordType.toLowerCase().includes(term) ||
        (r.txnId ?? "").toLowerCase().includes(term)
      );
    });
  }, [rows, search, statusFilter]);

  if (!companyId) {
    return (
      <PageContainer>
        <PageHeader title="Conflict Resolution Center" description="Pick a company to view conflicts." />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        icon={<GitMerge className="h-5 w-5" />}
        title="Conflict Resolution Center"
        description="Enterprise conflict handling for offline-first operations. Detects create/update/delete overlaps across users, devices and branches, and records safe resolution decisions without touching certified server data."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Open" value={stats.open} hint="Awaiting review" icon={<AlertTriangle className="h-5 w-5" />} tone={stats.open > 0 ? "danger" : "default"} />
        <StatCard label="Reviewing" value={stats.reviewing} hint="In progress" icon={<UserCog className="h-5 w-5" />} tone="warning" />
        <StatCard label="Resolved" value={stats.resolved} hint="Decision recorded" icon={<CheckCircle2 className="h-5 w-5" />} tone="success" />
        <StatCard label="Financial guarded" value={stats.financial} hint="Strict rules apply" icon={<Shield className="h-5 w-5" />} tone={stats.financial > 0 ? "danger" : "default"} />
      </div>

      <SectionCard title="Conflicts" description="Local conflicts detected while syncing offline records." className="mb-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Input
            placeholder="Search by record, type or transaction id…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <div className="flex flex-wrap gap-1">
            {(["open", "reviewing", "resolved", "rejected", "all"] as const).map((s) => (
              <Button
                key={s}
                size="sm"
                variant={statusFilter === s ? "default" : "outline"}
                onClick={() => setStatusFilter(s)}
              >
                {s}
              </Button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Conflict</th>
                <th className="px-3 py-2">Record</th>
                <th className="px-3 py-2">Kind</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Created</th>
                <th className="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-10 text-center text-muted-foreground">
                    No conflicts recorded. Data integrity is intact.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                      {r.id.slice(0, 8)}
                    </td>
                    <td className="px-3 py-2">
                      <div className="font-medium">{CONFLICT_RECORD_LABELS[r.recordType]}</div>
                      <div className="text-xs text-muted-foreground">
                        {r.recordRef}
                        {isFinancialRecord(r.recordType) ? (
                          <span className="ml-2 inline-flex items-center gap-1 text-danger">
                            <ShieldAlert className="h-3 w-3" /> financial
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-xs">{KIND_LABEL[r.kind]}</td>
                    <td className="px-3 py-2">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${STATUS_STYLE[r.status]}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">
                      {new Date(r.createdAt).toLocaleString()}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Button size="sm" variant="outline" onClick={() => setActive(r)}>
                        Review
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <Link to="/administration/sync" className="hover:text-primary">→ Synchronization Center</Link>
        <Link to="/administration/offline-queue" className="hover:text-primary">→ Offline Queue</Link>
      </div>

      <ConflictReviewDialog
        conflict={active}
        onClose={() => setActive(null)}
        onChanged={async () => {
          setActive(null);
          await refresh();
        }}
      />
    </PageContainer>
  );
}

interface DialogProps {
  conflict: ConflictRecord | null;
  onClose: () => void;
  onChanged: () => void;
}

function ConflictReviewDialog({ conflict, onClose, onChanged }: DialogProps) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setNote(conflict?.notes ?? "");
  }, [conflict]);

  if (!conflict) return null;

  const financial = isFinancialRecord(conflict.recordType);
  const changed = new Set<string>();
  for (const k of new Set([...Object.keys(conflict.local.data ?? {}), ...Object.keys(conflict.server.data ?? {})])) {
    if (JSON.stringify(conflict.local.data?.[k]) !== JSON.stringify(conflict.server.data?.[k])) changed.add(k);
  }
  const autoMerge = canAutoMerge(conflict.recordType, [...changed]);
  const preview = computeMerge(conflict.original?.data ?? null, conflict.local.data, conflict.server.data);

  const apply = async (resolution: ConflictResolution) => {
    setBusy(true);
    try {
      if (resolution === "merge" && financial) {
        toast.error("Financial records require manual review — silent merge is blocked.");
        return;
      }
      await conflictStore.resolve(conflict.companyId, conflict.id, resolution, {
        merged: resolution === "merge" ? preview : undefined,
        note: note.trim() || undefined,
      });
      toast.success(`Conflict resolved (${resolution})`);
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Resolution failed");
    } finally {
      setBusy(false);
    }
  };

  const reject = async () => {
    setBusy(true);
    try {
      await conflictStore.reject(conflict.companyId, conflict.id, { note: note.trim() || undefined });
      toast.success("Conflict rejected");
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={!!conflict} onOpenChange={(v) => (!v ? onClose() : undefined)}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileWarning className="h-4 w-4" />
            Review Conflict — {CONFLICT_RECORD_LABELS[conflict.recordType]}
            {financial ? (
              <Badge variant="destructive" className="ml-2 gap-1">
                <Shield className="h-3 w-3" /> Financial
              </Badge>
            ) : null}
          </DialogTitle>
          <DialogDescription>
            {KIND_LABEL[conflict.kind]} · Ref <span className="font-mono">{conflict.recordRef}</span>
            {conflict.txnId ? <> · Txn <span className="font-mono">{conflict.txnId.slice(0, 8)}</span></> : null}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <VersionPanel title="Local Version" snapshot={conflict.local} changed={changed} />
          <VersionPanel title="Server Version" snapshot={conflict.server} changed={changed} />
        </div>

        {conflict.original ? (
          <div className="mt-2 rounded-md border bg-muted/30 p-2 text-xs text-muted-foreground">
            <span className="font-medium">Original baseline captured.</span> Merges use it to detect independent field changes.
          </div>
        ) : null}

        <div className="mt-3 rounded-md border p-3">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium">
            <GitMerge className="h-3 w-3" />
            Merge preview
            {autoMerge ? (
              <Badge variant="secondary" className="ml-1">safe auto-merge</Badge>
            ) : (
              <Badge variant="outline" className="ml-1 border-warning/40 text-warning">manual review</Badge>
            )}
          </div>
          <pre className="max-h-40 overflow-auto rounded bg-muted/40 p-2 text-[11px] leading-tight">
            {JSON.stringify(preview, null, 2)}
          </pre>
          {financial ? (
            <p className="mt-2 flex items-start gap-1 text-xs text-danger">
              <ShieldAlert className="mt-0.5 h-3 w-3 shrink-0" />
              Financial records never auto-merge. Choose Keep Local, Keep Server, Manual Review or Administrator Decision.
            </p>
          ) : null}
        </div>

        <div className="mt-2">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Notes / reason</label>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Reason for this decision (optional)…"
            rows={2}
          />
        </div>

        {conflict.history.length > 0 ? (
          <div className="mt-2 rounded-md border p-2">
            <div className="mb-1 flex items-center gap-1 text-xs font-medium">
              <History className="h-3 w-3" /> History
            </div>
            <ul className="space-y-1 text-xs text-muted-foreground">
              {conflict.history.map((h, i) => (
                <li key={i}>
                  <span className="text-muted-foreground/70">{new Date(h.at).toLocaleString()}</span>
                  {" — "}
                  <span className="font-medium">{h.action}</span>
                  {h.message ? <>: {h.message}</> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <DialogFooter className="flex-wrap gap-2">
          <Button variant="outline" onClick={() => apply("keep_local")} disabled={busy}>
            Keep Local
          </Button>
          <Button variant="outline" onClick={() => apply("keep_server")} disabled={busy}>
            Keep Server
          </Button>
          <Button
            variant="outline"
            onClick={() => apply("merge")}
            disabled={busy || financial}
            title={financial ? "Financial records cannot be auto-merged" : ""}
          >
            <GitMerge className="mr-1 h-4 w-4" /> Apply Merge
          </Button>
          <Button variant="outline" onClick={() => apply("manual")} disabled={busy}>
            Manual Review
          </Button>
          <Button variant="outline" onClick={() => apply("administrator")} disabled={busy}>
            <Shield className="mr-1 h-4 w-4" /> Administrator
          </Button>
          <Button variant="ghost" onClick={reject} disabled={busy}>
            <XCircle className="mr-1 h-4 w-4" /> Reject
          </Button>
        </DialogFooter>

        <p className="mt-1 flex items-start gap-1 text-[11px] text-muted-foreground">
          <Info className="mt-0.5 h-3 w-3 shrink-0" />
          Decisions are recorded locally and forwarded to the sync engine. No certified server tables are mutated from
          this dialog.
        </p>
      </DialogContent>
    </Dialog>
  );
}

interface VersionPanelProps {
  title: string;
  snapshot: ConflictRecord["local"];
  changed: Set<string>;
}

function VersionPanel({ title, snapshot, changed }: VersionPanelProps) {
  const entries = Object.entries(snapshot.data ?? {});
  return (
    <div className="rounded-md border">
      <div className="border-b bg-muted/40 px-3 py-1.5 text-xs font-medium">
        {title}
        <span className="ml-2 text-muted-foreground">
          {snapshot.version != null ? `v${snapshot.version}` : "no version"}
          {snapshot.updatedAt ? ` · ${new Date(snapshot.updatedAt).toLocaleString()}` : ""}
        </span>
      </div>
      <div className="max-h-64 overflow-auto p-2">
        {entries.length === 0 ? (
          <p className="p-2 text-xs text-muted-foreground">— empty —</p>
        ) : (
          <table className="w-full text-xs">
            <tbody>
              {entries.map(([k, v]) => (
                <tr key={k} className={changed.has(k) ? "bg-warning/10" : ""}>
                  <td className="px-1 py-0.5 align-top font-mono text-muted-foreground">{k}</td>
                  <td className="px-1 py-0.5 align-top">
                    <code className="whitespace-pre-wrap break-all">{JSON.stringify(v)}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
