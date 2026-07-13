import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Archive,
  Gauge,
  Lock,
  RefreshCw,
  Server,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useActiveCompany, canManageSettings } from "@/lib/active-company";
import {
  computeServerSnapshot,
  useArchiveServerRecord,
  useDeleteServerPolicy,
  useRestoreServerArchive,
  useServerArchives,
  useServerEvents,
  useServerPolicies,
  useUpsertServerPolicy,
  type ServerArchiveEntry,
  type ServerGovernanceEvent,
  type ServerGovernanceModule,
  type ServerRetentionPolicy,
  type ServerRetentionUnit,
} from "@/lib/governance/server-store";
import { VERSION } from "@/lib/release";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/administration/governance-server")({
  component: ServerGovernanceCenter,
  head: () => ({
    meta: [
      { title: "Server-Side Governance Enforcement — HesabYaar ERP" },
      {
        name: "description",
        content:
          "Enterprise server-side retention, archive and compliance enforcement backed by Row-Level Security.",
      },
    ],
  }),
});

const MODULES: ServerGovernanceModule[] = [
  "customers",
  "suppliers",
  "products",
  "transactions",
  "documents",
  "attachments",
  "users",
  "audit",
];

function ServerGovernanceCenter() {
  const { companyId, role } = useActiveCompany();
  const canManage = canManageSettings(role);

  const policiesQ = useServerPolicies(companyId);
  const archivesQ = useServerArchives(companyId);
  const eventsQ = useServerEvents(companyId);

  const snapshot = useMemo(
    () =>
      computeServerSnapshot({
        policies: policiesQ.data ?? [],
        archives: archivesQ.data ?? [],
        events: eventsQ.data ?? [],
      }),
    [policiesQ.data, archivesQ.data, eventsQ.data],
  );

  return (
    <PageContainer>
      <PageHeader
        icon={<Server className="h-5 w-5" />}
        title="Server-Side Governance Enforcement"
        description="Retention, archive and compliance policies enforced at the database with Row-Level Security. Additive layer — certified financial logic is never bypassed."
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Shield className="h-3 w-3" /> {VERSION.displayVersion}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                policiesQ.refetch();
                archivesQ.refetch();
                eventsQ.refetch();
              }}
              className="gap-1"
              aria-label="Refresh server governance data"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </Button>
          </div>
        }
      />

      {!companyId ? (
        <SectionCard title="No active company">
          <p className="text-sm text-muted-foreground">
            Select or create a company to view server-enforced governance state.
          </p>
        </SectionCard>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard
              label="Server Health"
              value={`${snapshot.healthScore}%`}
              hint="RLS-enforced compliance"
              icon={<Gauge className="h-5 w-5" />}
              tone={
                snapshot.healthScore >= 80
                  ? "success"
                  : snapshot.healthScore >= 50
                    ? "warning"
                    : "danger"
              }
            />
            <StatCard
              label="Server Policies"
              value={snapshot.policyCount}
              hint={`${snapshot.legalHolds} legal holds · ${snapshot.financialCovered} financial-protected`}
              icon={<Shield className="h-5 w-5" />}
              tone="info"
            />
            <StatCard
              label="Archived Records"
              value={snapshot.archives}
              hint={`${snapshot.restoredArchives} restored`}
              icon={<Archive className="h-5 w-5" />}
            />
            <StatCard
              label="Events (30d)"
              value={snapshot.eventsLast30d}
              hint={`${snapshot.criticalLast30d} critical`}
              icon={<ShieldCheck className="h-5 w-5" />}
              tone={snapshot.criticalLast30d > 0 ? "warning" : "success"}
            />
          </div>

          <Tabs defaultValue="policies">
            <TabsList>
              <TabsTrigger value="policies">Retention Policies</TabsTrigger>
              <TabsTrigger value="archives">Archives</TabsTrigger>
              <TabsTrigger value="events">Enforcement Log</TabsTrigger>
            </TabsList>

            <TabsContent value="policies" className="mt-4">
              <ServerPolicyPanel
                companyId={companyId}
                canManage={canManage}
                policies={policiesQ.data ?? []}
              />
            </TabsContent>

            <TabsContent value="archives" className="mt-4">
              <ServerArchivePanel
                companyId={companyId}
                canManage={canManage}
                archives={archivesQ.data ?? []}
              />
            </TabsContent>

            <TabsContent value="events" className="mt-4">
              <ServerEventsPanel events={eventsQ.data ?? []} />
            </TabsContent>
          </Tabs>
        </>
      )}
    </PageContainer>
  );
}

// ---------- Policies ----------
function ServerPolicyPanel({
  companyId,
  canManage,
  policies,
}: {
  companyId: string;
  canManage: boolean;
  policies: ReturnType<typeof useServerPolicies>["data"] extends readonly (infer T)[] ? T[] : never;
}) {
  const [module, setModule] = useState<ServerGovernanceModule>("customers");
  const [retention, setRetention] = useState(7);
  const [unit, setUnit] = useState<ServerRetentionUnit>("years");
  const [legalHold, setLegalHold] = useState(false);
  const [autoCleanup, setAutoCleanup] = useState(false);
  const financialProtected = ["transactions", "documents", "audit"].includes(module);

  const upsert = useUpsertServerPolicy();
  const del = useDeleteServerPolicy();

  const save = async () => {
    try {
      await upsert.mutateAsync({
        company_id: companyId,
        module,
        scope: "company",
        retention,
        unit,
        archive_after_days: unit === "forever" ? null : 365,
        auto_cleanup: financialProtected ? false : autoCleanup,
        legal_hold: legalHold,
        financial_protected: financialProtected,
      });
      toast.success("Policy saved to server");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save policy");
    }
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
      <SectionCard
        title="New / update server policy"
        description="Persisted with RLS + policy guard trigger."
      >
        {!canManage ? (
          <p className="text-sm text-muted-foreground">
            Only company owners and admins can create or edit server policies.
          </p>
        ) : (
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Module</Label>
              <select
                className="mt-1 w-full rounded border bg-background px-2 py-1.5 text-sm"
                value={module}
                onChange={(e) => setModule(e.target.value as ServerGovernanceModule)}
                aria-label="Module"
              >
                {MODULES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Retention</Label>
                <Input
                  type="number"
                  min={0}
                  value={retention}
                  onChange={(e) => setRetention(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Unit</Label>
                <select
                  className="mt-1 w-full rounded border bg-background px-2 py-1.5 text-sm"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as ServerRetentionUnit)}
                  aria-label="Retention unit"
                >
                  <option value="days">Days</option>
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                  <option value="forever">Forever</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-between rounded border p-2">
              <span className="text-sm">Legal hold</span>
              <Switch checked={legalHold} onCheckedChange={setLegalHold} />
            </div>
            <div className="flex items-center justify-between rounded border p-2">
              <span className="text-sm">Auto cleanup</span>
              <Switch
                checked={autoCleanup && !financialProtected}
                disabled={financialProtected}
                onCheckedChange={setAutoCleanup}
              />
            </div>
            {financialProtected ? (
              <p className="rounded border border-amber-500/40 bg-amber-500/5 p-2 text-xs text-amber-700 dark:text-amber-400">
                <Lock className="mr-1 inline h-3 w-3" />
                Financial-protected module — server refuses auto-cleanup and archive.
              </p>
            ) : null}
            <Button className="w-full" onClick={save} disabled={upsert.isPending}>
              {upsert.isPending ? "Saving…" : "Save to server"}
            </Button>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Server-enforced policies"
        description={`${policies.length} configured`}
      >
        {policies.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No server policies yet. Financial records remain protected by database triggers by default.
          </p>
        ) : (
          <ul className="divide-y">
            {policies.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <div className="font-medium capitalize">
                    {p.module}{" "}
                    <span className="text-xs text-muted-foreground">({p.scope})</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {p.unit === "forever" ? "Retain forever" : `${p.retention} ${p.unit}`}
                    {p.legal_hold ? " · Legal hold" : ""}
                    {p.financial_protected ? " · Financial protected" : ""}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={p.auto_cleanup ? "default" : "secondary"}>
                    {p.auto_cleanup ? "Auto cleanup" : "Manual"}
                  </Badge>
                  {canManage ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        del
                          .mutateAsync({ id: p.id, company_id: p.company_id })
                          .then(() => toast.success("Policy removed"))
                          .catch((e) =>
                            toast.error(e instanceof Error ? e.message : "Failed"),
                          )
                      }
                    >
                      Remove
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}

// ---------- Archives ----------
function ServerArchivePanel({
  companyId,
  canManage,
  archives,
}: {
  companyId: string;
  canManage: boolean;
  archives: ReturnType<typeof useServerArchives>["data"] extends readonly (infer T)[] ? T[] : never;
}) {
  const [module, setModule] = useState<ServerGovernanceModule>("customers");
  const [recordId, setRecordId] = useState("");
  const [label, setLabel] = useState("");
  const [reason, setReason] = useState("");

  const archive = useArchiveServerRecord();
  const restore = useRestoreServerArchive();

  const submit = async () => {
    if (!recordId || !label) {
      toast.error("Record id and label are required");
      return;
    }
    try {
      await archive.mutateAsync({
        company_id: companyId,
        module,
        record_id: recordId,
        record_label: label,
        reason,
      });
      toast.success("Archived on server");
      setRecordId("");
      setLabel("");
      setReason("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Archive blocked");
    }
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
      <SectionCard
        title="Archive a record"
        description="Server refuses financial or legally-held records."
      >
        {!canManage ? (
          <p className="text-sm text-muted-foreground">
            Only owners and admins can archive records on the server.
          </p>
        ) : (
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Module</Label>
              <select
                className="mt-1 w-full rounded border bg-background px-2 py-1.5 text-sm"
                value={module}
                onChange={(e) => setModule(e.target.value as ServerGovernanceModule)}
                aria-label="Module"
              >
                {MODULES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs">Record id</Label>
              <Input
                value={recordId}
                onChange={(e) => setRecordId(e.target.value)}
                placeholder="uuid or reference"
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Label</Label>
              <Input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Human-readable label"
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Reason</Label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Why archive?"
                className="mt-1"
              />
            </div>
            <Button className="w-full" onClick={submit} disabled={archive.isPending}>
              {archive.isPending ? "Archiving…" : "Archive on server"}
            </Button>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Server archive log"
        description={`${archives.length} entries`}
      >
        <div className="max-h-[520px] overflow-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="py-2 text-left font-medium">When</th>
                <th className="py-2 text-left font-medium">Module</th>
                <th className="py-2 text-left font-medium">Record</th>
                <th className="py-2 text-left font-medium">Reason</th>
                <th className="py-2 text-left font-medium">Status</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {archives.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-muted-foreground">
                    No archived records yet.
                  </td>
                </tr>
              ) : (
                archives.map((a) => (
                  <tr key={a.id} className="border-b last:border-0">
                    <td className="py-2 text-xs text-muted-foreground">
                      {format(new Date(a.archived_at), "MMM dd HH:mm")}
                    </td>
                    <td className="py-2 capitalize">{a.module}</td>
                    <td className="py-2">
                      <div className="font-medium">{a.record_label}</div>
                      <div className="text-xs text-muted-foreground">{a.record_id}</div>
                    </td>
                    <td className="py-2 text-muted-foreground">{a.reason ?? "—"}</td>
                    <td className="py-2">
                      {a.restored_at ? (
                        <Badge variant="secondary">Restored</Badge>
                      ) : (
                        <Badge variant="default">Archived</Badge>
                      )}
                    </td>
                    <td className="py-2 text-right">
                      {!a.restored_at && canManage ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            restore
                              .mutateAsync({ id: a.id, company_id: a.company_id })
                              .then(() => toast.success("Restored"))
                              .catch((e) =>
                                toast.error(e instanceof Error ? e.message : "Failed"),
                              )
                          }
                        >
                          Restore
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

// ---------- Events ----------
function ServerEventsPanel({
  events,
}: {
  events: ReturnType<typeof useServerEvents>["data"] extends readonly (infer T)[] ? T[] : never;
}) {
  return (
    <SectionCard
      title="Server enforcement log"
      description="Every policy change, archive attempt and restore is logged with RLS."
    >
      <div className="max-h-[520px] overflow-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr className="border-b">
              <th className="py-2 text-left font-medium">Time</th>
              <th className="py-2 text-left font-medium">Module</th>
              <th className="py-2 text-left font-medium">Action</th>
              <th className="py-2 text-left font-medium">Detail</th>
              <th className="py-2 text-left font-medium">Severity</th>
              <th className="py-2 text-left font-medium">Ok</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-muted-foreground">
                  No enforcement events yet.
                </td>
              </tr>
            ) : (
              events.map((e) => (
                <tr key={e.id} className="border-b last:border-0">
                  <td className="py-2 text-xs text-muted-foreground">
                    {format(new Date(e.created_at), "MMM dd HH:mm:ss")}
                  </td>
                  <td className="py-2 capitalize">{e.module}</td>
                  <td className="py-2 capitalize">{e.action}</td>
                  <td className="py-2 text-muted-foreground">{e.detail ?? "—"}</td>
                  <td className="py-2">
                    <Badge
                      variant="outline"
                      className={cn(
                        "capitalize",
                        e.severity === "critical" && "border-destructive/40 text-destructive",
                        e.severity === "warning" && "border-amber-500/40 text-amber-600",
                      )}
                    >
                      {e.severity}
                    </Badge>
                  </td>
                  <td className="py-2">
                    <Badge variant={e.ok ? "secondary" : "outline"}>{e.ok ? "OK" : "Blocked"}</Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
