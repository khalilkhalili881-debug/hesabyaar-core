import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Circle,
  XCircle,
  MinusCircle,
  Flag,
  History,
  Power,
} from "lucide-react";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CURRENT_RELEASE } from "@/lib/release/registry";
import {
  CHECKLIST,
  itemsByPhase,
  resetRun,
  setItemNote,
  setItemStatus,
  suggestedRollbackTarget,
  summarizePhase,
  triggerRollback,
  clearRollback,
  useReleaseRun,
  type ChecklistItem,
  type ChecklistPhase,
  type ItemStatus,
} from "@/lib/release/rollback";
import {
  FEATURE_FLAGS,
  killAllFeatureFlags,
  resetFeatureFlags,
  setFeatureFlag,
  useFeatureFlags,
} from "@/lib/release/feature-flags";

export const Route = createFileRoute("/_authenticated/administration/release-ops")({
  component: ReleaseOpsPage,
  head: () => ({
    meta: [
      { title: "Release Operations — HesabYaar ERP" },
      {
        name: "description",
        content:
          "Pre-deploy checklist, post-deploy validation, rollback workflow and runtime feature flag kill-switches.",
      },
    ],
  }),
});

function ReleaseOpsPage() {
  const run = useReleaseRun();
  const flags = useFeatureFlags();
  const target = useMemo(() => suggestedRollbackTarget(), []);

  const summaries = {
    "pre-deploy": summarizePhase("pre-deploy", run.statuses),
    "post-deploy": summarizePhase("post-deploy", run.statuses),
    rollback: summarizePhase("rollback", run.statuses),
  } as const;

  const postCriticalFail = summaries["post-deploy"].criticalFailed > 0;

  return (
    <PageContainer>
      <PageHeader
        title="Release Operations"
        description={`Deploy checklist, validation and rollback workflow for ${CURRENT_RELEASE.name} (v${CURRENT_RELEASE.version}).`}
        icon={<ShieldCheck className="h-5 w-5" />}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => resetRun()}>
              <RotateCcw className="mr-2 h-4 w-4" /> Reset run
            </Button>
            {run.rollbackTriggered ? (
              <Button variant="outline" size="sm" onClick={() => clearRollback()}>
                Clear rollback flag
              </Button>
            ) : (
              <Button variant="destructive" size="sm" onClick={() => triggerRollback()}>
                <ShieldAlert className="mr-2 h-4 w-4" /> Trigger rollback
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          label="Target release"
          value={`v${CURRENT_RELEASE.version}`}
          hint={CURRENT_RELEASE.name}
        />
        <PhaseStat label="Pre-deploy" summary={summaries["pre-deploy"]} />
        <PhaseStat label="Post-deploy" summary={summaries["post-deploy"]} />
        <PhaseStat label="Rollback" summary={summaries.rollback} />
      </div>

      {(postCriticalFail || run.rollbackTriggered) && (
        <SectionCard
          title="Rollback recommended"
          description={
            run.rollbackTriggered
              ? "Rollback flag is active. Work through the rollback checklist below."
              : "One or more critical post-deploy checks failed. Consider disabling non-certified features immediately."
          }
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="destructive" className="gap-1">
              <AlertTriangle className="h-3 w-3" /> Action required
            </Badge>
            {target && (
              <span className="text-sm text-muted-foreground">
                Suggested fallback:{" "}
                <span className="font-medium text-foreground">
                  v{target.version} — {target.name}
                </span>
              </span>
            )}
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="destructive" onClick={() => killAllFeatureFlags()}>
                <Power className="mr-2 h-4 w-4" /> Kill all feature flags
              </Button>
              <Button size="sm" variant="outline" onClick={() => resetFeatureFlags()}>
                Re-enable defaults
              </Button>
            </div>
          </div>
        </SectionCard>
      )}

      <Tabs defaultValue="pre-deploy" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pre-deploy">Pre-deploy</TabsTrigger>
          <TabsTrigger value="post-deploy">Post-deploy</TabsTrigger>
          <TabsTrigger value="rollback">Rollback</TabsTrigger>
          <TabsTrigger value="flags">Feature flags</TabsTrigger>
        </TabsList>

        <TabsContent value="pre-deploy" className="mt-4">
          <PhaseList phase="pre-deploy" run={run} />
        </TabsContent>
        <TabsContent value="post-deploy" className="mt-4">
          <PhaseList phase="post-deploy" run={run} />
        </TabsContent>
        <TabsContent value="rollback" className="mt-4">
          <PhaseList phase="rollback" run={run} />
        </TabsContent>
        <TabsContent value="flags" className="mt-4">
          <SectionCard
            title="Feature flag kill-switches"
            description="All flags default ON. Disable an enhancement to instantly fall back to certified baseline behavior."
            icon={Flag}
          >
            <div className="space-y-3">
              {FEATURE_FLAGS.map((f) => {
                const enabled = flags[f.id] ?? true;
                return (
                  <div
                    key={f.id}
                    className="flex items-start justify-between gap-4 rounded-lg border border-border/60 bg-background/50 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{f.label}</span>
                        <Badge variant="outline" className="text-xs">
                          {f.scope}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          added v{f.addedIn}
                        </Badge>
                        <RiskBadge risk={f.risk} />
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{f.description}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Fallback behavior: v{f.fallbackVersion}
                      </p>
                    </div>
                    <Switch
                      checked={enabled}
                      onCheckedChange={(v) => setFeatureFlag(f.id, v)}
                      aria-label={`Toggle ${f.label}`}
                    />
                  </div>
                );
              })}
            </div>
          </SectionCard>

          <SectionCard
            title="Rollback target"
            description="Suggested last-known-good release for redeployment."
            icon={History}
          >
            {target ? (
              <div className="flex flex-wrap items-center gap-3">
                <Badge>{`v${target.version}`}</Badge>
                <span className="font-medium">{target.name}</span>
                <span className="text-sm text-muted-foreground">
                  Built {target.buildDate} · {target.releaseId}
                </span>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No earlier enterprise-certified release available.
              </p>
            )}
          </SectionCard>
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}

function PhaseStat({
  label,
  summary,
}: {
  label: string;
  summary: ReturnType<typeof summarizePhase>;
}) {
  return (
    <StatCard
      label={label}
      value={`${summary.passed}/${summary.total}`}
      hint={
        summary.criticalFailed > 0
          ? `${summary.criticalFailed} critical failed`
          : summary.failed > 0
            ? `${summary.failed} failed`
            : summary.pending > 0
              ? `${summary.pending} pending`
              : "All checks passed"
      }
    />
  );
}

function PhaseList({
  phase,
  run,
}: {
  phase: ChecklistPhase;
  run: ReturnType<typeof useReleaseRun>;
}) {
  const items = itemsByPhase(phase);
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <ChecklistRow
          key={item.id}
          item={item}
          status={run.statuses[item.id] ?? "pending"}
          note={run.notes[item.id] ?? ""}
        />
      ))}
    </div>
  );
}

function ChecklistRow({
  item,
  status,
  note,
}: {
  item: ChecklistItem;
  status: ItemStatus;
  note: string;
}) {
  return (
    <div className="rounded-lg border border-border/60 bg-background/50 p-4">
      <div className="flex items-start gap-3">
        <StatusIcon status={status} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{item.title}</span>
            <SeverityBadge severity={item.severity} />
            <Badge variant="outline" className="text-xs">
              {item.owner}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
        </div>
        <div className="flex flex-wrap gap-1">
          <StatusButton current={status} value="passed" onClick={() => setItemStatus(item.id, "passed")}>
            Pass
          </StatusButton>
          <StatusButton current={status} value="failed" onClick={() => setItemStatus(item.id, "failed")}>
            Fail
          </StatusButton>
          <StatusButton current={status} value="skipped" onClick={() => setItemStatus(item.id, "skipped")}>
            Skip
          </StatusButton>
          <StatusButton current={status} value="pending" onClick={() => setItemStatus(item.id, "pending")}>
            Reset
          </StatusButton>
        </div>
      </div>
      <Separator className="my-3" />
      <Textarea
        value={note}
        onChange={(e) => setItemNote(item.id, e.target.value)}
        placeholder="Notes, evidence links, ticket ids…"
        className="min-h-[64px] text-sm"
      />
    </div>
  );
}

function StatusIcon({ status }: { status: ItemStatus }) {
  if (status === "passed") return <CheckCircle2 className="mt-1 h-5 w-5 text-emerald-500" />;
  if (status === "failed") return <XCircle className="mt-1 h-5 w-5 text-destructive" />;
  if (status === "skipped") return <MinusCircle className="mt-1 h-5 w-5 text-muted-foreground" />;
  return <Circle className="mt-1 h-5 w-5 text-muted-foreground" />;
}

function StatusButton({
  current,
  value,
  onClick,
  children,
}: {
  current: ItemStatus;
  value: ItemStatus;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const active = current === value;
  return (
    <Button
      size="sm"
      variant={active ? "default" : "outline"}
      onClick={onClick}
      className="h-7 px-2 text-xs"
    >
      {children}
    </Button>
  );
}

function SeverityBadge({ severity }: { severity: ChecklistItem["severity"] }) {
  if (severity === "critical")
    return <Badge variant="destructive" className="text-xs">Critical</Badge>;
  if (severity === "warning")
    return <Badge className="bg-amber-500 text-xs text-white hover:bg-amber-600">Warning</Badge>;
  return <Badge variant="secondary" className="text-xs">Info</Badge>;
}

function RiskBadge({ risk }: { risk: "low" | "medium" | "high" }) {
  if (risk === "high")
    return <Badge variant="destructive" className="text-xs">High risk</Badge>;
  if (risk === "medium")
    return <Badge className="bg-amber-500 text-xs text-white hover:bg-amber-600">Medium risk</Badge>;
  return <Badge variant="secondary" className="text-xs">Low risk</Badge>;
}
