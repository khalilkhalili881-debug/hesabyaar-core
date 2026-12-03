import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  CheckCircle2,
  Clock,
  Inbox as InboxIcon,
  Search,
  XCircle,
  AlertTriangle,
  Send,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useActiveCompany } from "@/lib/active-company";
import {
  useRequests,
  submitRequest,
  seedWorkflowIfNeeded,
  countByStatus,
  permissionsFor,
  type WorkflowRequest,
  type WorkflowStatus,
  type DocumentType,
} from "@/lib/workflow";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/approvals/")({
  head: () => pageHead("Approvals | eKhata", "Approvals in eKhata: manage your business finances and daily operations."),

  component: ApprovalsPage,
});

const STATUS_BADGE: Record<WorkflowStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-muted text-muted-foreground" },
  pending: { label: "Pending", className: "bg-amber-500/15 text-amber-700 dark:text-amber-400" },
  "under-review": { label: "Under Review", className: "bg-blue-500/15 text-blue-700 dark:text-blue-400" },
  approved: { label: "Approved", className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" },
  rejected: { label: "Rejected", className: "bg-destructive/15 text-destructive" },
  cancelled: { label: "Cancelled", className: "bg-muted text-muted-foreground" },
  completed: { label: "Completed", className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" },
};

const DOC_TYPES: { value: DocumentType; label: string }[] = [
  { value: "purchase-order", label: "Purchase Order" },
  { value: "purchase-invoice", label: "Purchase Invoice" },
  { value: "sales-discount", label: "Sales Discount" },
  { value: "sales-return", label: "Sales Return" },
  { value: "payment", label: "Payment" },
  { value: "receipt", label: "Receipt" },
  { value: "inventory-adjustment", label: "Inventory Adjustment" },
  { value: "inventory-transfer", label: "Inventory Transfer" },
  { value: "expense-claim", label: "Expense Claim" },
  { value: "asset-purchase", label: "Asset Purchase" },
  { value: "price-change", label: "Price Change" },
  { value: "journal-entry", label: "Journal Entry" },
];

function ApprovalsPage() {
  const { companyId, branchId, role } = useActiveCompany();
  const perms = useMemo(() => permissionsFor(role), [role]);

  useEffect(() => {
    seedWorkflowIfNeeded();
  }, []);

  const all = useRequests();
  const scoped = useMemo(
    () =>
      all.filter(
        (r) =>
          (r.companyId === null || r.companyId === companyId || companyId === null) &&
          (r.branchId === null || r.branchId === branchId || branchId === null),
      ),
    [all, companyId, branchId],
  );

  const [query, setQuery] = useState("");
  const [docType, setDocType] = useState<string>("all");
  const [tab, setTab] = useState<string>("pending");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scoped.filter((r) => {
      if (docType !== "all" && r.documentType !== docType) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.reference.toLowerCase().includes(q) ||
        r.submittedBy.toLowerCase().includes(q)
      );
    });
  }, [scoped, query, docType]);

  const buckets = useMemo(() => {
    return {
      pending: filtered.filter((r) => r.status === "pending" || r.status === "under-review"),
      approved: filtered.filter((r) => r.status === "approved" || r.status === "completed"),
      rejected: filtered.filter((r) => r.status === "rejected" || r.status === "cancelled"),
      mine: filtered.filter((r) => r.submittedBy === (role ?? "self")),
      all: filtered,
    };
  }, [filtered, role]);

  const stats = useMemo(() => countByStatus(scoped), [scoped]);
  const overdue = scoped.filter(
    (r) => r.dueAt && r.dueAt < Date.now() && (r.status === "pending" || r.status === "under-review"),
  ).length;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard icon={<Clock className="h-4 w-4" />} label="Pending" value={stats.pending + stats["under-review"]} tone="amber" />
          <StatCard icon={<AlertTriangle className="h-4 w-4" />} label="Overdue" value={overdue} tone="red" />
          <StatCard icon={<CheckCircle2 className="h-4 w-4" />} label="Approved" value={stats.approved + stats.completed} tone="green" />
          <StatCard icon={<XCircle className="h-4 w-4" />} label="Rejected" value={stats.rejected} tone="muted" />
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2"><InboxIcon className="h-4 w-4" /> Approval Inbox</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                {perms.approve ? "You have approval authority." : "Read-only view (submitters)."}
              </p>
            </div>
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search reference, title, requester…"
                  className="pl-8 md:w-72"
                />
              </div>
              <Select value={docType} onValueChange={setDocType}>
                <SelectTrigger className="md:w-52"><SelectValue placeholder="Document type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All document types</SelectItem>
                  {DOC_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <QuickSubmit
                companyId={companyId ?? null}
                branchId={branchId ?? null}
                submittedBy={role ?? "self"}
              />
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList>
                <TabsTrigger value="pending">Pending ({buckets.pending.length})</TabsTrigger>
                <TabsTrigger value="approved">Approved ({buckets.approved.length})</TabsTrigger>
                <TabsTrigger value="rejected">Rejected ({buckets.rejected.length})</TabsTrigger>
                <TabsTrigger value="mine">My Requests ({buckets.mine.length})</TabsTrigger>
                <TabsTrigger value="all">History ({buckets.all.length})</TabsTrigger>
              </TabsList>
              {(["pending", "approved", "rejected", "mine", "all"] as const).map((k) => (
                <TabsContent key={k} value={k}>
                  <RequestList items={buckets[k]} />
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function StatCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone: "amber" | "red" | "green" | "muted" }) {
  const map = {
    amber: "border-amber-500/30 bg-amber-500/5",
    red: "border-destructive/30 bg-destructive/5",
    green: "border-emerald-500/30 bg-emerald-500/5",
    muted: "border-border bg-muted/30",
  };
  return (
    <div className={cn("rounded-lg border p-4", map[tone])}>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">{icon}{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function RequestList({ items }: { items: WorkflowRequest[] }) {
  if (items.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-muted-foreground">
        No requests match the current filter.
      </div>
    );
  }
  return (
    <div className="divide-y">
      {items.map((r) => {
        const badge = STATUS_BADGE[r.status];
        const isOverdue = r.dueAt && r.dueAt < Date.now() && (r.status === "pending" || r.status === "under-review");
        return (
          <Link
            key={r.id}
            to="/approvals/$id"
            params={{ id: r.id }}
            className="flex items-center justify-between gap-3 py-3 px-2 rounded-md hover:bg-muted/50 transition"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium truncate">{r.title}</span>
                <Badge variant="secondary" className="text-[10px]">{r.reference}</Badge>
                {isOverdue && <Badge className="bg-destructive/15 text-destructive text-[10px]">Overdue</Badge>}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {r.documentType} • by {r.submittedBy} • {formatDistanceToNow(r.submittedAt, { addSuffix: true })}
                {r.amount != null && <> • {r.amount.toLocaleString()} {r.currency ?? ""}</>}
              </div>
            </div>
            <Badge className={cn("text-xs", badge.className)}>{badge.label}</Badge>
          </Link>
        );
      })}
    </div>
  );
}

function QuickSubmit({ companyId, branchId, submittedBy }: { companyId: string | null; branchId: string | null; submittedBy: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<DocumentType>("purchase-order");
  if (!open) {
    return (
      <Button size="sm" variant="default" onClick={() => setOpen(true)}>
        <Send className="h-4 w-4 mr-1" /> New request
      </Button>
    );
  }
  return (
    <div className="flex flex-col gap-2 rounded-md border p-3 md:flex-row md:items-center">
      <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="md:w-56" />
      <Select value={type} onValueChange={(v) => setType(v as DocumentType)}>
        <SelectTrigger className="md:w-48"><SelectValue /></SelectTrigger>
        <SelectContent>
          {DOC_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
        </SelectContent>
      </Select>
      <Input placeholder="Amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="md:w-32" />
      <Button
        size="sm"
        disabled={!title.trim()}
        onClick={() => {
          submitRequest({
            title: title.trim(),
            documentType: type,
            submittedBy,
            companyId,
            branchId,
            amount: amount ? Number(amount) : undefined,
            currency: "AFN",
          });
          setTitle(""); setAmount(""); setOpen(false);
        }}
      >Submit</Button>
      <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
    </div>
  );
}
