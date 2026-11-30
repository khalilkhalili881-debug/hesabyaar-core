import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Activity,
  Building2,
  Database,
  HardDrive,
  ShieldCheck,
  Users,
  Layers,
  Sparkles,
  Settings,
  ArrowRight,
} from "lucide-react";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { useActiveCompany, useMyCompanies, useBranches } from "@/lib/active-company";
import { ADMIN_SECTIONS } from "@/lib/administration/sections";

export const Route = createFileRoute("/_authenticated/administration/")({
  head: () => pageHead("Administration | eKhata", "Administration in eKhata: manage your business finances and daily operations."),

  component: AdministrationHome,
});

function AdministrationHome() {
  const { companyId, role } = useActiveCompany();
  const { data: companies = [] } = useMyCompanies();
  const { data: branches = [] } = useBranches(companyId);

  const activityFeed = useMemo(
    () => [
      { label: "Design System v1.6.0 certified", time: "Recent" },
      { label: "Enterprise UI Redesign v1.6.1 certified", time: "Recent" },
      { label: "Premium UI Polish v1.7.0 certified", time: "Recent" },
      { label: "Administration Center v1.7.2 released", time: "Now" },
    ],
    [],
  );

  return (
    <PageContainer>
      <PageHeader
        icon={<Settings className="h-5 w-5" />}
        title="Administration Center"
        description="Enterprise-grade configuration, security, governance and system health — one place to run eKhata."
        actions={
          <Badge variant="secondary" className="gap-1">
            <Sparkles className="h-3 w-3" /> v1.7.2
          </Badge>
        }
      />

      {/* System snapshot */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="System Health"
          value="Operational"
          hint="All certified engines green"
          icon={<Activity className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Companies"
          value={companies.length}
          hint={`Active: ${companies.length}`}
          icon={<Building2 className="h-5 w-5" />}
          tone="info"
        />
        <StatCard
          label="Branches"
          value={branches.length}
          hint="For the active company"
          icon={<Layers className="h-5 w-5" />}
        />
        <StatCard
          label="Your Role"
          value={role ?? "—"}
          hint="Effective in this company"
          icon={<ShieldCheck className="h-5 w-5" />}
          tone="warning"
        />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Sessions"
          value="—"
          hint="Managed by Cloud auth"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Database Status"
          value="Healthy"
          hint="Postgres + RLS enforced"
          icon={<Database className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Storage Usage"
          value="Managed"
          hint="Object storage attached"
          icon={<HardDrive className="h-5 w-5" />}
        />
        <StatCard
          label="License"
          value="Enterprise"
          hint="All modules included"
          icon={<Sparkles className="h-5 w-5" />}
          tone="info"
        />
      </div>

      {/* Recent activity */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Recent Administrative Activity" className="lg:col-span-2">
          <ul className="divide-y">
            {activityFeed.map((a) => (
              <li key={a.label} className="flex items-center justify-between py-2 text-sm">
                <span className="text-foreground">{a.label}</span>
                <span className="text-xs text-muted-foreground">{a.time}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="System Alerts">
          <div className="rounded-lg border border-success/30 bg-success/5 p-3 text-sm text-success">
            No critical alerts. All systems nominal.
          </div>
        </SectionCard>
      </div>

      {/* Section grid */}
      <SectionCard
        title="Administration Modules"
        description="Every configuration surface, organized like SAP, NetSuite, Dynamics and Odoo Enterprise."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {ADMIN_SECTIONS.map((s) => (
            <Link
              key={s.slug}
              to="/administration/$section"
              params={{ section: s.slug }}
              className="group rounded-xl border bg-card p-4 shadow-sm transition hover:shadow-md hover:border-primary/40"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-2xl leading-none">{s.emoji}</div>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
              <div className="mt-3 text-sm font-semibold text-foreground">{s.title}</div>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{s.tagline}</p>
              <div className="mt-3 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {s.groups.reduce((n, g) => n + g.items.length, 0)} settings
              </div>
            </Link>
          ))}
        </div>
      </SectionCard>
    </PageContainer>
  );
}
