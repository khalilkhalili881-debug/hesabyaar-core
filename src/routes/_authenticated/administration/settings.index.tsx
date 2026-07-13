import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Settings, Search, ArrowRight, Sparkles, Shield, Lock } from "lucide-react";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  SETTINGS_CATEGORIES,
  type SettingsCategoryMeta,
  ROLES,
  PERMISSION_MODULES,
  PERMISSION_ACTIONS,
} from "@/lib/settings";
import { VERSION } from "@/lib/release";

export const Route = createFileRoute("/_authenticated/administration/settings/")({
  component: SettingsHome,
  head: () => ({
    meta: [
      { title: "Settings Center — HesabYaar ERP" },
      {
        name: "description",
        content:
          "Unified enterprise settings center: general, security, roles, notifications, backup, appearance and localization.",
      },
    ],
  }),
});

function SettingsHome() {
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = SETTINGS_CATEGORIES.filter(
      (c) =>
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.slug.includes(q),
    );
    const map = new Map<string, SettingsCategoryMeta[]>();
    for (const c of filtered) {
      const arr = map.get(c.group) ?? [];
      arr.push(c);
      map.set(c.group, arr);
    }
    return Array.from(map.entries());
  }, [query]);

  return (
    <PageContainer>
      <PageHeader
        icon={<Settings className="h-5 w-5" />}
        title="Settings Center"
        description="One unified place to manage configuration, security, permissions and preferences."
        actions={
          <Badge variant="secondary" className="gap-1">
            <Sparkles className="h-3 w-3" /> {VERSION.displayVersion}
          </Badge>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Categories"
          value={SETTINGS_CATEGORIES.length}
          hint="Configuration modules"
          icon={<Settings className="h-5 w-5" />}
          tone="info"
        />
        <StatCard
          label="Roles"
          value={ROLES.length}
          hint="Enterprise role catalog"
          icon={<Shield className="h-5 w-5" />}
        />
        <StatCard
          label="Permissions"
          value={PERMISSION_MODULES.length * PERMISSION_ACTIONS.length}
          hint={`${PERMISSION_MODULES.length} modules × ${PERMISSION_ACTIONS.length} actions`}
          icon={<Lock className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Change Audit"
          value="Enabled"
          hint="Every setting change is audited"
          icon={<Sparkles className="h-5 w-5" />}
          tone="success"
        />
      </div>

      <SectionCard
        title="Browse settings"
        description="Search across every configuration surface."
        actions={
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search settings…"
              className="pl-8"
            />
          </div>
        }
      >
        <div className="space-y-6 p-5">
          {groups.length === 0 ? (
            <p className="text-sm text-muted-foreground">No settings match “{query}”.</p>
          ) : (
            groups.map(([group, items]) => (
              <div key={group}>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {group}
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {items.map((c) => (
                    <Link
                      key={c.slug}
                      to="/administration/settings/$category"
                      params={{ category: c.slug }}
                      className="group flex items-start gap-3 rounded-lg border bg-card p-4 transition hover:border-primary/40 hover:shadow-sm"
                    >
                      <div className="text-2xl leading-none">{c.emoji}</div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="truncate text-sm font-semibold">{c.title}</h4>
                          {c.readOnly ? (
                            <Badge variant="outline" className="text-[10px]">
                              Read-only
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                          {c.tagline}
                        </p>
                      </div>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </SectionCard>
    </PageContainer>
  );
}
