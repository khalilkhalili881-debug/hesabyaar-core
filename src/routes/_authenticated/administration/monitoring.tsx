import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Download,
  Gauge,
  HeartPulse,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { VERSION } from "@/lib/release";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { useEnterpriseStatus, toneClasses } from "@/lib/status/enterprise-status";
import { deriveAlerts, type MonitoringAlert } from "@/lib/monitoring/alerts";
import {
  monitoringLogger,
  exportLogsAsCsv,
  installGlobalErrorCapture,
  type LogCategory,
  type LogEntry,
  type LogSeverity,
} from "@/lib/monitoring/logger";
import { samplePerformance, type PerformanceSnapshot } from "@/lib/monitoring/performance";
import { runHealthChecks, type HealthReport, type CheckStatus } from "@/lib/monitoring/health";
import { useActiveCompany } from "@/lib/active-company";

export const Route = createFileRoute("/_authenticated/administration/monitoring")({
  head: () => pageHead("Administration \u00b7 Monitoring | eKhata", "Administration \u00b7 Monitoring in eKhata: manage your business finances and daily operations."),

  component: MonitoringPage,
});

const SEVERITIES: LogSeverity[] = ["debug", "info", "warn", "error", "critical"];
const CATEGORIES: LogCategory[] = [
  "system",
  "security",
  "accounting",
  "reporting",
  "sync",
  "backup",
  "offline",
  "authentication",
  "administration",
  "performance",
  "network",
];

function checkTone(s: CheckStatus): string {
  switch (s) {
    case "pass":
      return "text-emerald-600 dark:text-emerald-400";
    case "warn":
      return "text-amber-600 dark:text-amber-400";
    case "fail":
      return "text-red-600 dark:text-red-400";
    default:
      return "text-muted-foreground";
  }
}

function severityTone(s: LogSeverity): string {
  switch (s) {
    case "critical":
      return "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400";
    case "error":
      return "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400";
    case "warn":
      return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400";
    case "info":
      return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

function alertTone(s: MonitoringAlert["severity"]) {
  return s === "critical"
    ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400"
    : s === "warning"
      ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
      : "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400";
}

function download(name: string, content: string, mime = "text/csv") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function MonitoringPage() {
  const { companyId } = useActiveCompany();
  const status = useEnterpriseStatus();
  const alerts = useMemo(() => deriveAlerts(status), [status]);

  const [logs, setLogs] = useState<LogEntry[]>(() => monitoringLogger.list());
  const [perf, setPerf] = useState<PerformanceSnapshot | null>(null);
  const [health, setHealth] = useState<HealthReport | null>(null);
  const [runningHealth, setRunningHealth] = useState(false);

  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState<LogSeverity | "all">("all");
  const [category, setCategory] = useState<LogCategory | "all">("all");

  // First mount: install capture + initial samples
  useEffect(() => {
    installGlobalErrorCapture();
    monitoringLogger.info("administration", "Monitoring center opened");
    const unsub = monitoringLogger.subscribe(setLogs);
    void samplePerformance().then(setPerf);
    return unsub;
  }, []);

  // Refresh perf every 20s
  useEffect(() => {
    const id = window.setInterval(() => {
      void samplePerformance().then(setPerf);
    }, 20_000);
    return () => window.clearInterval(id);
  }, []);

  async function runDiagnostics() {
    setRunningHealth(true);
    try {
      const report = await runHealthChecks(companyId ?? null);
      setHealth(report);
      monitoringLogger.info("system", `Self-diagnostics completed: ${report.overall}`, {
        overall: report.overall,
      });
    } finally {
      setRunningHealth(false);
    }
  }

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs
      .slice()
      .reverse()
      .filter((l) => {
        if (severity !== "all" && l.severity !== severity) return false;
        if (category !== "all" && l.category !== category) return false;
        if (q && !`${l.message} ${l.route ?? ""}`.toLowerCase().includes(q)) return false;
        return true;
      });
  }, [logs, severity, category, search]);

  const overall = health?.overall ?? (alerts.some((a) => a.severity === "critical") ? "fail" : alerts.length ? "warn" : "pass");
  const overallLabel = overall === "pass" ? "Healthy" : overall === "warn" ? "Warnings" : "Attention required";

  return (
    <PageContainer>
      <PageHeader
        icon={<HeartPulse className="h-5 w-5" />}
        title="Monitoring & Observability"
        description="Live enterprise health, alerts, performance metrics and structured logs."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{VERSION.displayVersion}</Badge>
            <Button size="sm" variant="outline" onClick={runDiagnostics} disabled={runningHealth}>
              <RefreshCw className={`mr-2 h-4 w-4 ${runningHealth ? "animate-spin" : ""}`} />
              Run diagnostics
            </Button>
          </div>
        }
      />

      {/* Overall snapshot */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Overall Health"
          value={overallLabel}
          hint={health ? `Checked ${new Date(health.generatedAt).toLocaleTimeString()}` : "Run diagnostics to verify"}
          icon={<Activity className="h-5 w-5" />}
          tone={overall === "pass" ? "success" : overall === "warn" ? "warning" : "danger"}
        />
        <StatCard
          label="Open Alerts"
          value={alerts.length}
          hint={`${alerts.filter((a) => a.severity === "critical").length} critical`}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone={alerts.some((a) => a.severity === "critical") ? "danger" : alerts.length ? "warning" : "success"}
        />
        <StatCard
          label="Pending Sync"
          value={status.pendingSync}
          hint={`${status.failedSync} failed · ${status.conflicts} conflicts`}
          icon={<RefreshCw className="h-5 w-5" />}
          tone={status.failedSync ? "danger" : status.pendingSync ? "warning" : "success"}
        />
        <StatCard
          label="Memory"
          value={perf?.memoryUsedMb ? `${perf.memoryUsedMb} MB` : "—"}
          hint={perf?.memoryLimitMb ? `of ${perf.memoryLimitMb} MB limit` : "unavailable"}
          icon={<Gauge className="h-5 w-5" />}
          tone="info"
        />
      </div>

      {/* Alert Center */}
      <SectionCard
        title="Alert Center"
        description="Signals derived from live enterprise status."
        className="mb-6"
      >
        {alerts.length === 0 ? (
          <div className="flex items-center gap-2 rounded-md border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> All systems nominal — no active alerts.
          </div>
        ) : (
          <ul className="space-y-2">
            {alerts.map((a) => (
              <li
                key={a.id}
                className={`flex items-start justify-between gap-3 rounded-md border p-3 ${alertTone(a.severity)}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <ShieldAlert className="h-4 w-4" />
                    {a.title}
                    <span className="rounded-full border border-current/30 px-2 py-0.5 text-[10px] uppercase tracking-wide opacity-80">
                      {a.category}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs opacity-90">{a.detail}</p>
                </div>
                {a.href ? (
                  <a href={a.href} className="shrink-0 text-xs underline underline-offset-2">
                    Open
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* System Health */}
      <SectionCard
        title="System Health"
        description="Live checks across every enterprise subsystem."
        className="mb-6"
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              health && download(`health-${health.generatedAt}.csv`, healthToCsv(health))
            }
            disabled={!health}
          >
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
        }
      >
        {!health ? (
          <p className="text-sm text-muted-foreground">
            Click <span className="font-medium">Run diagnostics</span> to execute a full self health check.
          </p>
        ) : (
          <ul className="divide-y">
            {health.checks.map((c) => (
              <li key={c.key} className="flex items-center justify-between py-2 text-sm">
                <div className="flex items-center gap-3">
                  {c.status === "pass" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : c.status === "warn" ? (
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                  ) : c.status === "fail" ? (
                    <XCircle className="h-4 w-4 text-red-500" />
                  ) : (
                    <div className="h-4 w-4 rounded-full bg-muted-foreground/30" />
                  )}
                  <div>
                    <div className="font-medium text-foreground">{c.label}</div>
                    <div className={`text-xs ${checkTone(c.status)}`}>{c.detail}</div>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{c.durationMs} ms</span>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* Performance */}
      <SectionCard
        title="Performance Metrics"
        description="Sampled from the browser performance API (client-side only)."
        className="mb-6"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <MetricTile label="Startup" value={fmtMs(perf?.startupMs)} />
          <MetricTile label="DOM Ready" value={fmtMs(perf?.domContentLoadedMs)} />
          <MetricTile label="Load Event" value={fmtMs(perf?.loadEventMs)} />
          <MetricTile label="FCP" value={fmtMs(perf?.firstContentfulPaintMs)} />
          <MetricTile label="Memory Used" value={fmtMb(perf?.memoryUsedMb)} />
          <MetricTile label="Memory Limit" value={fmtMb(perf?.memoryLimitMb)} />
          <MetricTile label="Storage Used" value={fmtMb(perf?.storageUsedMb)} />
          <MetricTile label="Storage Quota" value={fmtMb(perf?.storageQuotaMb)} />
        </div>
      </SectionCard>

      {/* Logs */}
      <SectionCard
        title="Structured Logs"
        description={`${filteredLogs.length} of ${logs.length} entries · captured on this device`}
        actions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => download(`logs-${Date.now()}.csv`, exportLogsAsCsv(filteredLogs))}
              disabled={filteredLogs.length === 0}
            >
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                monitoringLogger.clear();
                monitoringLogger.info("administration", "Logs cleared by administrator");
              }}
            >
              Clear
            </Button>
          </div>
        }
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Input
            placeholder="Search logs…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
          <Select value={severity} onValueChange={(v) => setSeverity(v as LogSeverity | "all")}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All severities</SelectItem>
              {SEVERITIES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={category} onValueChange={(v) => setCategory(v as LogCategory | "all")}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {filteredLogs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No log entries match the current filters.</p>
        ) : (
          <div className="max-h-[420px] overflow-auto rounded-md border">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-muted/60 text-left text-[10px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-2 py-1.5">Time</th>
                  <th className="px-2 py-1.5">Severity</th>
                  <th className="px-2 py-1.5">Category</th>
                  <th className="px-2 py-1.5">Message</th>
                  <th className="px-2 py-1.5">Route</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((l) => (
                  <tr key={l.id} className="border-t align-top">
                    <td className="px-2 py-1.5 whitespace-nowrap text-muted-foreground">
                      {new Date(l.ts).toLocaleTimeString()}
                    </td>
                    <td className="px-2 py-1.5">
                      <span
                        className={`inline-block rounded border px-1.5 py-0.5 text-[10px] uppercase ${severityTone(l.severity)}`}
                      >
                        {l.severity}
                      </span>
                    </td>
                    <td className="px-2 py-1.5 text-muted-foreground">{l.category}</td>
                    <td className="px-2 py-1.5 text-foreground">{l.message}</td>
                    <td className="px-2 py-1.5 text-muted-foreground">{l.route ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Session bar footer */}
      <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className={`inline-flex items-center gap-1 ${toneClasses(status.online ? "healthy" : "warning").text}`}>
          <span className={`h-2 w-2 rounded-full ${toneClasses(status.online ? "healthy" : "warning").dot}`} />
          {status.online ? "Online" : "Offline"}
        </span>
        <span>Session {status.session.active ? "active" : "inactive"}</span>
        {status.session.expiresInMinutes != null ? (
          <span>{`· expires in ${status.session.expiresInMinutes} min`}</span>
        ) : null}
        {status.session.trustedDevice ? <span>· trusted device</span> : null}
      </div>
    </PageContainer>
  );
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-card p-3">
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-semibold text-foreground">{value}</div>
    </div>
  );
}

function fmtMs(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "—";
  return `${n} ms`;
}
function fmtMb(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "—";
  return `${n} MB`;
}

function healthToCsv(h: HealthReport): string {
  const header = ["timestamp", "check", "status", "detail", "durationMs"].join(",");
  const rows = h.checks.map((c) =>
    [h.generatedAt, c.key, c.status, JSON.stringify(c.detail), c.durationMs].join(","),
  );
  return [header, ...rows].join("\n");
}
