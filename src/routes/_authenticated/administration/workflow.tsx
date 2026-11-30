import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Workflow, ShieldCheck, TrendingUp, ListChecks, AlertTriangle } from "lucide-react";
import {
  useDefinitions,
  toggleDefinition,
  useRequests,
  countByStatus,
  seedWorkflowIfNeeded,
} from "@/lib/workflow";
import { useEffect } from "react";

export const Route = createFileRoute("/_authenticated/administration/workflow")({
  head: () => pageHead("Administration \u00b7 Workflow | eKhata", "Administration \u00b7 Workflow in eKhata: manage your business finances and daily operations."),

  component: WorkflowAdminPage,
});

function WorkflowAdminPage() {
  useEffect(() => { seedWorkflowIfNeeded(); }, []);
  const defs = useDefinitions();
  const reqs = useRequests();
  const stats = useMemo(() => countByStatus(reqs), [reqs]);
  const overdue = reqs.filter(
    (r) => r.dueAt && r.dueAt < Date.now() && (r.status === "pending" || r.status === "under-review"),
  ).length;

  const byDoc = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of reqs) map.set(r.documentType, (map.get(r.documentType) ?? 0) + 1);
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [reqs]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <MetricCard icon={<ListChecks className="h-4 w-4" />} label="Definitions" value={defs.length} />
          <MetricCard icon={<Workflow className="h-4 w-4" />} label="Pending" value={stats.pending + stats["under-review"]} />
          <MetricCard icon={<AlertTriangle className="h-4 w-4" />} label="Overdue" value={overdue} tone="red" />
          <MetricCard icon={<TrendingUp className="h-4 w-4" />} label="Approved" value={stats.approved + stats.completed} tone="green" />
        </div>

        <Tabs defaultValue="definitions">
          <TabsList>
            <TabsTrigger value="definitions">Workflows</TabsTrigger>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="audit">Audit</TabsTrigger>
          </TabsList>

          <TabsContent value="definitions">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Workflow definitions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="divide-y">
                  {defs.map((d) => (
                    <div key={d.id} className="py-3 flex flex-col gap-2 md:flex-row md:items-center">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">{d.name}</span>
                          <Badge variant="secondary" className="text-[10px]">{d.documentType}</Badge>
                          <Badge variant="outline" className="text-[10px]">{d.mode}</Badge>
                          {d.rules && d.rules.length > 0 && (
                            <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-400 text-[10px]">
                              {d.rules.length} rule{d.rules.length > 1 ? "s" : ""}
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {d.steps.map((s) => s.label).join(" → ")}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{d.enabled ? "Enabled" : "Disabled"}</span>
                        <Switch checked={d.enabled} onCheckedChange={(v) => toggleDefinition(d.id, v)} />
                      </div>
                    </div>
                  ))}
                  {defs.length === 0 && (
                    <div className="py-8 text-center text-sm text-muted-foreground">No workflow definitions.</div>
                  )}
                </div>
                <Separator className="my-4" />
                <p className="text-xs text-muted-foreground">
                  Rule engine supports comparisons on amount, branch, company, department, role,
                  currency, supplier and customer. Definitions with the most specific matching rules
                  win when a document is submitted.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dashboard">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader><CardTitle className="text-base">Status distribution</CardTitle></CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {(Object.keys(stats) as (keyof typeof stats)[]).map((k) => (
                    <StatBar key={k} label={k} value={stats[k]} total={reqs.length} />
                  ))}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-base">Requests by document type</CardTitle></CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {byDoc.map(([k, v]) => (
                    <StatBar key={k} label={k} value={v} total={reqs.length} />
                  ))}
                  {byDoc.length === 0 && <p className="text-muted-foreground">No requests yet.</p>}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="audit">
            <Card>
              <CardHeader><CardTitle className="text-base">Recent workflow events</CardTitle></CardHeader>
              <CardContent>
                <div className="divide-y max-h-[500px] overflow-auto">
                  {reqs.flatMap((r) => r.events.map((ev) => ({ r, ev })))
                    .sort((a, b) => b.ev.at - a.ev.at)
                    .slice(0, 100)
                    .map(({ r, ev }) => (
                      <div key={ev.id} className="py-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-[10px]">{ev.action}</Badge>
                          <span className="font-medium">{r.title}</span>
                          <span className="text-xs text-muted-foreground ml-auto">
                            {new Date(ev.at).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {ev.actor} • {ev.fromStatus} → {ev.toStatus}
                          {ev.comment && ` • "${ev.comment}"`}
                        </div>
                      </div>
                    ))}
                  {reqs.length === 0 && (
                    <div className="py-8 text-center text-sm text-muted-foreground">No events yet.</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}

function MetricCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone?: "red" | "green" }) {
  return (
    <div className={
      "rounded-lg border p-4 " +
      (tone === "red" ? "border-destructive/30 bg-destructive/5" :
       tone === "green" ? "border-emerald-500/30 bg-emerald-500/5" : "bg-card")
    }>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">{icon}{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function StatBar({ label, value, total }: { label: string; value: number; total: number }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="capitalize">{label.replace("-", " ")}</span>
        <span className="tabular-nums text-muted-foreground">{value} ({pct}%)</span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden mt-1">
        <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
