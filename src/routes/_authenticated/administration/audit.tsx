import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Activity,
  AlertTriangle,
  Download,
  History,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import { useActiveCompany } from "@/lib/active-company";
import {
  useAuditEvents,
  filterEvents,
  downloadCSV,
  verifyChain,
  listAccess,
  recordAccess,
  clearLog,
  seedAuditIfNeeded,
  type AuditModule,
  type AuditSeverity,
  type AuditStatus,
  type AuditEvent,
} from "@/lib/audit";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/administration/audit")({
  head: () => pageHead("Administration \u00b7 Audit | eKhata", "Administration \u00b7 Audit in eKhata: manage your business finances and daily operations."),

  component: AuditCenter,
});

const MODULES: (AuditModule | "all")[] = [
  "all", "authentication", "users", "security", "accounting",
  "sales", "purchase", "inventory", "workflow", "system",
  "reporting", "administration",
];
const SEVERITIES: (AuditSeverity | "all")[] = ["all", "info", "notice", "warning", "critical"];
const STATUSES: (AuditStatus | "all")[] = ["all", "success", "failure", "pending"];

const SEV_TONE: Record<AuditSeverity, string> = {
  info: "bg-muted text-muted-foreground",
  notice: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  warning: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  critical: "bg-destructive/15 text-destructive",
};

function AuditCenter() {
  const { companyId, branchId, role } = useActiveCompany();
  useEffect(() => {
    seedAuditIfNeeded();
    recordAccess({ actor: role ?? "self", kind: "view", detail: "opened audit center" });
  }, [role]);

  const all = useAuditEvents();
  const scoped = useMemo(
    () =>
      all.filter(
        (e) =>
          (e.companyId === null || e.companyId === companyId || companyId === null) &&
          (e.branchId === null || e.branchId === branchId || branchId === null),
      ),
    [all, companyId, branchId],
  );

  const [query, setQuery] = useState("");
  const [mod, setMod] = useState<AuditModule | "all">("all");
  const [sev, setSev] = useState<AuditSeverity | "all">("all");
  const [status, setStatus] = useState<AuditStatus | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const filtered = useMemo(
    () =>
      filterEvents(scoped, {
        query,
        module: mod,
        severity: sev,
        status,
        from: from ? new Date(from).getTime() : undefined,
        to: to ? new Date(to).getTime() + 86_400_000 : undefined,
      }),
    [scoped, query, mod, sev, status, from, to],
  );

  const stats = useMemo(() => {
    const s = { total: scoped.length, critical: 0, warning: 0, failure: 0 };
    for (const e of scoped) {
      if (e.severity === "critical") s.critical++;
      if (e.severity === "warning") s.warning++;
      if (e.status === "failure") s.failure++;
    }
    return s;
  }, [scoped]);

  const chain = useMemo(() => verifyChain(scoped), [scoped]);
  const access = useMemo(() => listAccess(), [all]);
  const canAdmin = role === "owner" || role === "admin";

  function onExport() {
    downloadCSV(filtered, `audit-log-${new Date().toISOString().slice(0, 10)}.csv`);
    recordAccess({ actor: role ?? "self", kind: "export", detail: `exported ${filtered.length} events` });
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat icon={<History className="h-4 w-4" />} label="Events" value={stats.total} />
          <Stat icon={<AlertTriangle className="h-4 w-4" />} label="Critical" value={stats.critical} tone="red" />
          <Stat icon={<ShieldAlert className="h-4 w-4" />} label="Warnings" value={stats.warning} tone="amber" />
          <Stat icon={<Activity className="h-4 w-4" />} label="Failures" value={stats.failure} tone="red" />
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Audit Center</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Immutable, append-only event log. Chain integrity:{" "}
                <span className={cn(chain.valid ? "text-emerald-600" : "text-destructive font-semibold")}>
                  {chain.valid ? "verified" : `broken @ ${chain.brokenAt}`}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={onExport}>
                <Download className="h-4 w-4 mr-1" /> Export CSV
              </Button>
              {canAdmin && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => {
                    if (confirm("Clear the audit log? This action is itself audited.")) {
                      clearLog(role ?? "admin");
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-1" /> Clear
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 md:grid-cols-6">
              <div className="relative md:col-span-2">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" className="pl-8" />
              </div>
              <Select value={mod} onValueChange={(v) => setMod(v as AuditModule | "all")}>
                <SelectTrigger><SelectValue placeholder="Module" /></SelectTrigger>
                <SelectContent>
                  {MODULES.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={sev} onValueChange={(v) => setSev(v as AuditSeverity | "all")}>
                <SelectTrigger><SelectValue placeholder="Severity" /></SelectTrigger>
                <SelectContent>
                  {SEVERITIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={(v) => setStatus(v as AuditStatus | "all")}>
                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="From" />
            </div>

            <Separator className="my-4" />

            <Tabs defaultValue="events">
              <TabsList>
                <TabsTrigger value="events">Events ({filtered.length})</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                <TabsTrigger value="access">Access log</TabsTrigger>
              </TabsList>

              <TabsContent value="events">
                <EventsTable items={filtered} />
              </TabsContent>
              <TabsContent value="timeline">
                <Timeline items={filtered.slice(0, 60)} />
              </TabsContent>
              <TabsContent value="access">
                <div className="divide-y max-h-[400px] overflow-auto">
                  {access.length === 0 && (
                    <p className="text-sm text-muted-foreground py-6 text-center">No access records yet.</p>
                  )}
                  {access.map((a, i) => (
                    <div key={i} className="py-2 text-sm flex items-center gap-2">
                      <Badge variant="secondary" className="text-[10px] capitalize">{a.kind}</Badge>
                      <span className="font-medium">{a.actor}</span>
                      <span className="text-muted-foreground">{a.detail}</span>
                      <span className="ml-auto text-xs text-muted-foreground">
                        {format(a.at, "PPpp")}
                      </span>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function Stat({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone?: "red" | "amber" }) {
  return (
    <div className={cn(
      "rounded-lg border p-4",
      tone === "red" && "border-destructive/30 bg-destructive/5",
      tone === "amber" && "border-amber-500/30 bg-amber-500/5",
    )}>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">{icon}{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function EventsTable({ items }: { items: AuditEvent[] }) {
  if (items.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No events match the filter.</p>;
  }
  return (
    <div className="divide-y">
      {items.map((e) => (
        <div key={e.id} className="py-3 flex flex-col gap-1 md:flex-row md:items-center md:gap-3">
          <div className="text-xs text-muted-foreground md:w-40 tabular-nums">
            {format(e.timestamp, "PP p")}
          </div>
          <div className="flex flex-wrap items-center gap-1 md:w-56">
            <Badge variant="secondary" className="text-[10px] capitalize">{e.module}</Badge>
            <Badge variant="outline" className="text-[10px]">{e.action}</Badge>
            <Badge className={cn("text-[10px] capitalize", SEV_TONE[e.severity])}>{e.severity}</Badge>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm truncate">{e.description}</div>
            <div className="text-xs text-muted-foreground">
              {e.user}{e.role ? ` · ${e.role}` : ""}{e.documentId ? ` · ${e.documentType ?? "doc"}:${e.documentId}` : ""}
            </div>
          </div>
          <Badge variant={e.status === "success" ? "secondary" : "destructive"} className="text-[10px]">
            {e.status}
          </Badge>
        </div>
      ))}
    </div>
  );
}

function Timeline({ items }: { items: AuditEvent[] }) {
  if (items.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No events in range.</p>;
  }
  return (
    <ol className="space-y-3">
      {items.map((e) => (
        <li key={e.id} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className={cn(
              "h-2 w-2 rounded-full mt-2",
              e.severity === "critical" ? "bg-destructive" :
              e.severity === "warning" ? "bg-amber-500" :
              e.severity === "notice" ? "bg-blue-500" : "bg-muted-foreground",
            )} />
            <span className="flex-1 w-px bg-border" />
          </div>
          <div className="flex-1 pb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-muted-foreground">{format(e.timestamp, "PPpp")}</span>
              <Badge variant="outline" className="text-[10px]">{e.module}</Badge>
              <Badge className={cn("text-[10px]", SEV_TONE[e.severity])}>{e.severity}</Badge>
            </div>
            <div className="text-sm mt-0.5">{e.description}</div>
            <div className="text-xs text-muted-foreground">{e.user}{e.role ? ` · ${e.role}` : ""}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
