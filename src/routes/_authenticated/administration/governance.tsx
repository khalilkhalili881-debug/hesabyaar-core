import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  Database,
  Download,
  FileWarning,
  Gauge,
  Lock,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { format } from "date-fns";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useActiveCompany } from "@/lib/active-company";
import {
  archiveRecord,
  buildCatalog,
  computeSnapshot,
  flushOfflineQueue,
  getProtection,
  listExports,
  listImports,
  listPrivacyRules,
  listQuality,
  recordExport,
  recordGovernanceEvent,
  restoreArchive,
  saveRetentionPolicy,
  setProtection,
  useGovernanceArchives,
  useGovernanceEvents,
  useGovernancePolicies,
  type FinancialProtection,
  type GovernanceModule,
  type QualityFinding,
  type RetentionPolicy,
} from "@/lib/governance";
import { VERSION } from "@/lib/release";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/administration/governance")({
  component: DataGovernanceCenter,
  head: () => ({
    meta: [
      { title: "Data Governance & Compliance — HesabYaar ERP" },
      {
        name: "description",
        content:
          "Enterprise Data Governance & Compliance Center: retention, archives, exports, quality, privacy and financial protection.",
      },
    ],
  }),
});

const MODULES: GovernanceModule[] = [
  "customers",
  "suppliers",
  "products",
  "transactions",
  "documents",
  "attachments",
  "users",
  "audit",
];

function DataGovernanceCenter() {
  const { role, companyId, branchId } = useActiveCompany();
  const actor = role ?? "self";

  useEffect(() => {
    flushOfflineQueue();
    recordGovernanceEvent({
      actor,
      module: "audit",
      action: "access",
      detail: "Opened Data Governance Center",
      severity: "info",
      companyId,
      branchId,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const policies = useGovernancePolicies();
  const archives = useGovernanceArchives();
  const events = useGovernanceEvents();
  const [, refresh] = useState(0);

  const snapshot = useMemo(() => computeSnapshot(), [policies, archives, events]);
  const catalog = useMemo(() => buildCatalog(), [policies]);
  const exportsList = listExports();
  const importsList = listImports();
  const quality = listQuality();
  const privacyRules = listPrivacyRules();
  const protection = getProtection();

  return (
    <PageContainer>
      <PageHeader
        icon={<ShieldCheck className="h-5 w-5" />}
        title="Data Governance & Compliance"
        description="Visibility, control and policy for enterprise data. Additive layer — certified financial logic is never bypassed."
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Shield className="h-3 w-3" /> {VERSION.displayVersion}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refresh((x) => x + 1)}
              className="gap-1"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Health Score"
          value={`${snapshot.healthScore}%`}
          hint="Composite compliance score"
          icon={<Gauge className="h-5 w-5" />}
          tone={snapshot.healthScore >= 80 ? "success" : snapshot.healthScore >= 50 ? "warning" : "danger"}
        />
        <StatCard
          label="Policies"
          value={snapshot.policiesConfigured}
          hint={`${snapshot.legalHolds} legal holds`}
          icon={<Shield className="h-5 w-5" />}
          tone="info"
        />
        <StatCard
          label="Exports (30d)"
          value={snapshot.exportsLast30d}
          hint={`${snapshot.accessEventsLast30d} access events`}
          icon={<Download className="h-5 w-5" />}
        />
        <StatCard
          label="Quality Issues"
          value={snapshot.qualityIssues}
          hint={`${snapshot.archivesTotal} archived records`}
          icon={<FileWarning className="h-5 w-5" />}
          tone={snapshot.qualityIssues > 0 ? "warning" : "success"}
        />
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="retention">Retention</TabsTrigger>
          <TabsTrigger value="archives">Archives</TabsTrigger>
          <TabsTrigger value="access">Access</TabsTrigger>
          <TabsTrigger value="exports">Exports</TabsTrigger>
          <TabsTrigger value="imports">Imports</TabsTrigger>
          <TabsTrigger value="quality">Quality</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
          <TabsTrigger value="protection">Financial Protection</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-4">
          <SectionCard
            title="Data catalog"
            description="Metadata inventory of all governed data surfaces."
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-muted-foreground">
                  <tr className="border-b">
                    <th className="py-2 text-left font-medium">Module</th>
                    <th className="py-2 text-left font-medium">Type</th>
                    <th className="py-2 text-right font-medium">Records</th>
                    <th className="py-2 text-right font-medium">Storage</th>
                    <th className="py-2 text-left font-medium">Owner</th>
                    <th className="py-2 text-left font-medium">Policy</th>
                    <th className="py-2 text-left font-medium">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {catalog.map((r) => (
                    <tr key={r.module} className="border-b last:border-0">
                      <td className="py-2 font-medium capitalize">
                        {r.label}
                        {r.financialProtected ? (
                          <Badge variant="outline" className="ml-2 gap-1 text-[10px]">
                            <Lock className="h-2.5 w-2.5" /> Protected
                          </Badge>
                        ) : null}
                      </td>
                      <td className="py-2 text-muted-foreground">{r.dataType}</td>
                      <td className="py-2 text-right tabular-nums">{r.recordCount.toLocaleString()}</td>
                      <td className="py-2 text-right tabular-nums text-muted-foreground">
                        {r.storageKb.toLocaleString()} KB
                      </td>
                      <td className="py-2 capitalize text-muted-foreground">{r.owner}</td>
                      <td className="py-2 text-muted-foreground">
                        {r.retentionPolicyId ? (
                          <Badge variant="secondary">Configured</Badge>
                        ) : (
                          <span className="text-xs">Not set</span>
                        )}
                      </td>
                      <td className="py-2 text-xs text-muted-foreground">
                        {format(new Date(r.lastUpdated), "yyyy-MM-dd HH:mm")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="retention" className="mt-4">
          <RetentionPanel actor={actor} policies={policies} />
        </TabsContent>

        <TabsContent value="archives" className="mt-4">
          <ArchivePanel actor={actor} />
        </TabsContent>

        <TabsContent value="access" className="mt-4">
          <SectionCard
            title="Data access log"
            description="Every access, export and policy change is captured and mirrored to the certified Audit Trail."
          >
            <div className="max-h-[520px] overflow-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-muted-foreground">
                  <tr className="border-b">
                    <th className="py-2 text-left font-medium">Time</th>
                    <th className="py-2 text-left font-medium">Actor</th>
                    <th className="py-2 text-left font-medium">Module</th>
                    <th className="py-2 text-left font-medium">Action</th>
                    <th className="py-2 text-left font-medium">Detail</th>
                    <th className="py-2 text-left font-medium">Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {events.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-muted-foreground">
                        No governance events recorded yet.
                      </td>
                    </tr>
                  ) : (
                    events.slice(0, 200).map((e) => (
                      <tr key={e.id} className="border-b last:border-0">
                        <td className="py-2 text-xs text-muted-foreground">
                          {format(new Date(e.at), "MMM dd HH:mm:ss")}
                        </td>
                        <td className="py-2">{e.actor}</td>
                        <td className="py-2 capitalize text-muted-foreground">{e.module}</td>
                        <td className="py-2 capitalize">{e.action}</td>
                        <td className="py-2 text-muted-foreground">{e.detail}</td>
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
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="exports" className="mt-4">
          <ExportPanel actor={actor} exportsList={exportsList} />
        </TabsContent>

        <TabsContent value="imports" className="mt-4">
          <ImportPanel importsList={importsList} />
        </TabsContent>

        <TabsContent value="quality" className="mt-4">
          <QualityPanel findings={quality} />
        </TabsContent>

        <TabsContent value="privacy" className="mt-4">
          <SectionCard
            title="Privacy controls"
            description="Field visibility, masking and role-based restrictions."
          >
            {privacyRules.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No privacy rules defined yet. Sensitive fields default to full visibility for
                privileged roles (owner, sysadmin, admin, auditor).
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {privacyRules.map((r) => (
                  <li key={r.id} className="flex items-center justify-between rounded border p-2">
                    <span>
                      <span className="font-medium">{r.field}</span>{" "}
                      <span className="text-muted-foreground">({r.module})</span>
                    </span>
                    <Badge variant="secondary" className="capitalize">
                      {r.masking} masking
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="protection" className="mt-4">
          <FinancialProtectionPanel actor={actor} value={protection} />
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}

// -------------------- Retention panel --------------------
function RetentionPanel({
  actor,
  policies,
}: {
  actor: string;
  policies: RetentionPolicy[];
}) {
  const [module, setModule] = useState<GovernanceModule>("customers");
  const [retention, setRetention] = useState(7);
  const [unit, setUnit] = useState<RetentionPolicy["unit"]>("years");
  const [legalHold, setLegalHold] = useState(false);
  const financialProtected = module === "transactions" || module === "audit" || module === "documents";

  return (
    <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
      <SectionCard title="New / update policy" description="Per-module retention with legal hold.">
        <div className="space-y-3">
          <div>
            <Label className="text-xs">Module</Label>
            <select
              className="mt-1 w-full rounded border bg-background px-2 py-1.5 text-sm"
              value={module}
              onChange={(e) => setModule(e.target.value as GovernanceModule)}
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
                onChange={(e) => setUnit(e.target.value as RetentionPolicy["unit"])}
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
          {financialProtected ? (
            <p className="rounded border border-amber-500/40 bg-amber-500/5 p-2 text-xs text-amber-700 dark:text-amber-400">
              <Lock className="mr-1 inline h-3 w-3" />
              Financial-protected module — auto cleanup is disabled by policy.
            </p>
          ) : null}
          <Button
            className="w-full"
            onClick={() =>
              saveRetentionPolicy(
                {
                  id: `pol_${module}_global`,
                  module,
                  scope: "global",
                  retention,
                  unit,
                  archiveAfterDays: unit === "forever" ? null : 365,
                  autoCleanup: !financialProtected,
                  legalHold,
                  financialProtected,
                  updatedAt: Date.now(),
                  updatedBy: actor,
                },
                actor,
              )
            }
          >
            Save policy
          </Button>
        </div>
      </SectionCard>

      <SectionCard title="Active policies" description={`${policies.length} configured`}>
        {policies.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No policies configured yet. Financial records remain protected by default.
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
                    {p.legalHold ? " · Legal hold" : ""}
                    {p.financialProtected ? " · Financial protected" : ""}
                  </div>
                </div>
                <Badge variant={p.autoCleanup ? "default" : "secondary"}>
                  {p.autoCleanup ? "Auto cleanup" : "Manual"}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}

// -------------------- Archive panel --------------------
function ArchivePanel({ actor }: { actor: string }) {
  const archives = useGovernanceArchives();
  const [query, setQuery] = useState("");
  const filtered = archives.filter(
    (a) =>
      !query ||
      a.recordLabel.toLowerCase().includes(query.toLowerCase()) ||
      a.module.includes(query.toLowerCase()),
  );

  return (
    <SectionCard
      title="Archive center"
      description="Search, review and restore archived records. Protected records cannot be purged."
      actions={
        <div className="relative w-64">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search archives…"
            className="pl-8"
          />
        </div>
      }
    >
      {filtered.length === 0 ? (
        <div className="py-6 text-center text-sm text-muted-foreground">
          <Archive className="mx-auto mb-2 h-6 w-6" />
          No archived records.
        </div>
      ) : (
        <ul className="divide-y">
          {filtered.map((a) => (
            <li key={a.id} className="flex items-center justify-between py-2 text-sm">
              <div>
                <div className="font-medium">
                  {a.recordLabel}
                  {a.protected ? (
                    <Badge variant="outline" className="ml-2 text-[10px]">
                      <Lock className="mr-1 h-2.5 w-2.5" /> Protected
                    </Badge>
                  ) : null}
                </div>
                <div className="text-xs text-muted-foreground">
                  {a.module} · archived by {a.archivedBy} on{" "}
                  {format(new Date(a.archivedAt), "yyyy-MM-dd")} — {a.reason}
                </div>
              </div>
              {a.restoredAt ? (
                <Badge variant="secondary">Restored</Badge>
              ) : (
                <Button size="sm" variant="outline" onClick={() => restoreArchive(actor, a.id)}>
                  Restore
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

// -------------------- Export panel --------------------
function ExportPanel({
  actor,
  exportsList,
}: {
  actor: string;
  exportsList: ReturnType<typeof listExports>;
}) {
  const [module, setModule] = useState<GovernanceModule>("customers");
  const [reason, setReason] = useState("");
  const [format, setFormat] = useState<"csv" | "excel" | "pdf">("csv");
  const [rowCount, setRowCount] = useState(100);
  const [approvalRequired, setApprovalRequired] = useState(false);

  return (
    <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
      <SectionCard title="Request export" description="All exports are audited.">
        <div className="space-y-3">
          <div>
            <Label className="text-xs">Module</Label>
            <select
              className="mt-1 w-full rounded border bg-background px-2 py-1.5 text-sm"
              value={module}
              onChange={(e) => setModule(e.target.value as GovernanceModule)}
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
              <Label className="text-xs">Format</Label>
              <select
                className="mt-1 w-full rounded border bg-background px-2 py-1.5 text-sm"
                value={format}
                onChange={(e) => setFormat(e.target.value as "csv" | "excel" | "pdf")}
              >
                <option value="csv">CSV</option>
                <option value="excel">Excel</option>
                <option value="pdf">PDF</option>
              </select>
            </div>
            <div>
              <Label className="text-xs">Row count</Label>
              <Input
                type="number"
                min={1}
                value={rowCount}
                onChange={(e) => setRowCount(Number(e.target.value))}
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <Label className="text-xs">Reason</Label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Regulatory disclosure"
              className="mt-1"
            />
          </div>
          <div className="flex items-center justify-between rounded border p-2">
            <span className="text-sm">Require approval</span>
            <Switch checked={approvalRequired} onCheckedChange={setApprovalRequired} />
          </div>
          <Button
            className="w-full"
            disabled={!reason.trim()}
            onClick={() => {
              recordExport({
                actor,
                module,
                format,
                reason: reason.trim(),
                rowCount,
                approvalRequired,
              });
              setReason("");
            }}
          >
            <Upload className="mr-1 h-4 w-4 rotate-180" /> Record export
          </Button>
        </div>
      </SectionCard>

      <SectionCard title="Export history" description={`${exportsList.length} recorded`}>
        {exportsList.length === 0 ? (
          <p className="text-sm text-muted-foreground">No exports recorded.</p>
        ) : (
          <ul className="divide-y">
            {exportsList.slice(0, 100).map((x) => (
              <li key={x.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <div className="font-medium">
                    {x.module} · {x.format.toUpperCase()} · {x.rowCount.toLocaleString()} rows
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {x.actor} · {format2(x.at)} — {x.reason}
                  </div>
                </div>
                <Badge variant={x.approvalRequired && x.approved === null ? "secondary" : "default"}>
                  {x.approvalRequired
                    ? x.approved === null
                      ? "Pending"
                      : x.approved
                        ? "Approved"
                        : "Rejected"
                    : "Recorded"}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}

function format2(t: number) {
  return format(new Date(t), "yyyy-MM-dd HH:mm");
}

// -------------------- Import panel --------------------
function ImportPanel({ importsList }: { importsList: ReturnType<typeof listImports> }) {
  return (
    <SectionCard
      title="Import validation history"
      description="Preview, duplicates, format and error tracking for every import."
    >
      {importsList.length === 0 ? (
        <div className="py-6 text-center text-sm text-muted-foreground">
          <Database className="mx-auto mb-2 h-6 w-6" />
          No imports recorded. Use the module-level importers; results are captured here.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="py-2 text-left font-medium">Time</th>
                <th className="py-2 text-left font-medium">Actor</th>
                <th className="py-2 text-left font-medium">Module</th>
                <th className="py-2 text-left font-medium">File</th>
                <th className="py-2 text-right font-medium">Valid</th>
                <th className="py-2 text-right font-medium">Duplicates</th>
                <th className="py-2 text-right font-medium">Invalid</th>
                <th className="py-2 text-left font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {importsList.map((r) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="py-2 text-xs text-muted-foreground">{format2(r.at)}</td>
                  <td className="py-2">{r.actor}</td>
                  <td className="py-2 capitalize">{r.module}</td>
                  <td className="py-2 text-xs">{r.filename}</td>
                  <td className="py-2 text-right tabular-nums">{r.validRows}</td>
                  <td className="py-2 text-right tabular-nums">{r.duplicateRows}</td>
                  <td className="py-2 text-right tabular-nums text-destructive">{r.invalidRows}</td>
                  <td className="py-2 capitalize">
                    <Badge variant={r.status === "committed" ? "default" : "secondary"}>{r.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}

// -------------------- Quality panel --------------------
function QualityPanel({ findings }: { findings: QualityFinding[] }) {
  return (
    <SectionCard
      title="Data quality"
      description="Missing information, duplicates, invalid values and incomplete profiles."
    >
      {findings.length === 0 ? (
        <div className="py-6 text-center text-sm text-muted-foreground">
          <ShieldCheck className="mx-auto mb-2 h-6 w-6" />
          No quality issues detected.
        </div>
      ) : (
        <ul className="divide-y">
          {findings.map((f) => (
            <li key={f.id} className="flex items-center justify-between py-2 text-sm">
              <div>
                <div className="font-medium capitalize">
                  {f.kind} · {f.field}
                </div>
                <div className="text-xs text-muted-foreground">
                  {f.module} · {f.count} record(s) affected
                </div>
              </div>
              <Badge
                variant="outline"
                className={cn(
                  "capitalize",
                  f.severity === "critical" && "border-destructive/40 text-destructive",
                  f.severity === "warning" && "border-amber-500/40 text-amber-600",
                )}
              >
                {f.severity}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

// -------------------- Financial protection panel --------------------
function FinancialProtectionPanel({
  actor,
  value,
}: {
  actor: string;
  value: FinancialProtection;
}) {
  const [state, setState] = useState(value);
  return (
    <SectionCard
      title="Financial data protection"
      description="Locks that guard certified financial data. Bypass is permanently disabled."
    >
      <div className="space-y-3">
        <ProtectionRow
          label="Financial period lock"
          hint="Prevents edits to periods marked closed by Accounting."
          value={state.periodLock}
          onChange={(v) => setState((s) => ({ ...s, periodLock: v }))}
        />
        <ProtectionRow
          label="Posted transaction lock"
          hint="Posted journal entries and vouchers remain immutable."
          value={state.postedTransactionLock}
          onChange={(v) => setState((s) => ({ ...s, postedTransactionLock: v }))}
        />
        <ProtectionRow
          label="Record lock"
          hint="Reserved records cannot be silently modified or deleted."
          value={state.recordLock}
          onChange={(v) => setState((s) => ({ ...s, recordLock: v }))}
        />
        <ProtectionRow
          label="Approval required for changes"
          hint="Any override to a protected record requires an approval workflow."
          value={state.approvalRequiredForChanges}
          onChange={(v) => setState((s) => ({ ...s, approvalRequiredForChanges: v }))}
        />
        <Separator />
        <div className="flex items-center justify-between rounded border border-emerald-500/30 bg-emerald-500/5 p-2 text-sm">
          <div>
            <div className="font-medium">Bypass blocked</div>
            <div className="text-xs text-muted-foreground">
              Enterprise invariant — cannot be disabled.
            </div>
          </div>
          <Badge className="bg-emerald-600 hover:bg-emerald-600">Enforced</Badge>
        </div>
        <Button
          onClick={() => {
            setProtection(state);
            recordGovernanceEvent({
              actor,
              module: "transactions",
              action: "policy-change",
              detail: "Updated financial protection settings",
              severity: "notice",
            });
          }}
        >
          Save protection settings
        </Button>
      </div>
    </SectionCard>
  );
}

function ProtectionRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded border p-2">
      <div>
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-muted-foreground">{hint}</div>
      </div>
      <Switch checked={value} onCheckedChange={onChange} />
    </div>
  );
}
