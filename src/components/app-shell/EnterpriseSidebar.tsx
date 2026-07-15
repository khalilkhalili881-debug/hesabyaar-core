import { useMemo } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { getVisibleModulesByCategory, type NavModule } from "@/lib/navigation/registry";

function groupBySubcategory(modules: NavModule[]): { subcategory: string | undefined; items: NavModule[] }[] {
  const map = new Map<string | undefined, NavModule[]>();
  for (const m of modules) {
    const key = m.subcategory;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(m);
  }
  return Array.from(map.entries()).map(([subcategory, items]) => ({ subcategory, items }));
}
import { useActiveCompany } from "@/lib/active-company";
import { useFavorites, useRecent } from "@/lib/navigation/user-prefs";
import { useEnterpriseStatus, toneClasses, type StatusTone } from "@/lib/status/enterprise-status";
import { cn } from "@/lib/utils";
import { ChevronDown, Star, Clock } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { VERSION } from "@/lib/release";

interface Props {
  onNav?: () => void;
  collapsed?: boolean;
}

export function EnterpriseSidebar({ onNav, collapsed }: Props) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { role } = useActiveCompany();
  const groups = useMemo(() => getVisibleModulesByCategory(role), [role]);
  const { favorites, isFavorite, toggle } = useFavorites();
  const { recent } = useRecent();
  const status = useEnterpriseStatus();

  const dynamicBadgeFor = (path: string): { count: number; tone: StatusTone } | null => {
    if (path === "/administration/sync" || path === "/administration/offline-queue") {
      const count = status.pendingSync + status.failedSync;
      if (!count) return null;
      return { count, tone: status.failedSync > 0 ? "critical" : "info" };
    }
    if (path === "/administration/conflicts") return status.conflicts ? { count: status.conflicts, tone: "warning" } : null;
    if (path === "/administration/backup") {
      if (status.backup.tone === "critical") return { count: 1, tone: "critical" };
      if (status.backup.tone === "warning") return { count: 1, tone: "warning" };
      return null;
    }
    if (path === "/administration/license") {
      if (status.license.tone === "critical" || status.license.tone === "warning") return { count: 1, tone: status.license.tone };
      return null;
    }
    if (path === "/administration/offline") return !status.online ? { count: 1, tone: "warning" } : null;
    if (path === "/accounting/approval-queue") return status.pendingApprovals ? { count: status.pendingApprovals, tone: "info" } : null;
    if (path === "/reports/alerts") return status.unreadAlerts ? { count: status.unreadAlerts, tone: "info" } : null;
    return null;
  };

  const favModules = useMemo(() => {
    const all = groups.flatMap((g) => g.modules);
    return favorites.map((p) => all.find((m) => m.to === p)).filter(Boolean) as typeof all;
  }, [groups, favorites]);

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + "/");

  return (
    <div className="flex h-full flex-col bg-background">
      <div className={cn("flex h-14 shrink-0 items-center gap-2 border-b px-4", collapsed && "justify-center px-2")}>
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground text-sm font-bold shrink-0">
          HY
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-sm font-semibold leading-tight">{VERSION.application}</div>
            <div className="text-[10px] text-muted-foreground">{VERSION.edition} {VERSION.displayVersion}</div>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <nav className="space-y-1 p-2">
          {!collapsed && favModules.length > 0 && (
            <div className="mb-2">
              <div className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <Star className="h-3 w-3" /> Favorites
              </div>
              {favModules.map((m) => (
                <NavLink key={`fav-${m.id}`} to={m.to} icon={m.icon} label={m.label} active={isActive(m.to)} onNav={onNav} collapsed={collapsed} />
              ))}
            </div>
          )}

          {!collapsed && recent.length > 0 && (
            <div className="mb-2">
              <div className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <Clock className="h-3 w-3" /> Recent
              </div>
              {recent.slice(0, 3).map((r) => (
                <Link
                  key={`rec-${r.path}`}
                  to={r.path}
                  onClick={onNav}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground truncate",
                  )}
                >
                  <Clock className="h-3 w-3 shrink-0" />
                  <span className="truncate">{r.label}</span>
                </Link>
              ))}
            </div>
          )}

          {groups.map(({ category, modules }) => {
            const hasActive = modules.some((m) => isActive(m.to));
            const Icon = category.icon;
            return (
              <Collapsible key={category.id} defaultOpen={hasActive || category.id === "dashboard"}>
                <CollapsibleTrigger
                  className={cn(
                    "group flex w-full items-center gap-2 rounded-md px-2 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    collapsed && "justify-center",
                  )}
                  title={category.label}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left truncate">{category.label}</span>
                      <ChevronDown className="h-3 w-3 transition-transform group-data-[state=closed]:-rotate-90" />
                    </>
                  )}
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-0.5 space-y-0.5">
                  {groupBySubcategory(modules).map(({ subcategory, items }) => (
                    <div key={subcategory ?? "_"} className="space-y-0.5">
                      {!collapsed && subcategory && (
                        <div className="mt-1 px-2 pt-1 pb-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                          {subcategory}
                        </div>
                      )}
                      {items.map((m) => (
                        <div key={m.id} className="group relative flex items-center">
                          <NavLink
                            to={m.to}
                            icon={m.icon}
                            label={m.label}
                            badge={m.badge}
                            featureFlag={m.featureFlag}
                            dynamicBadge={dynamicBadgeFor(m.to)}
                            active={isActive(m.to)}
                            onNav={onNav}
                            collapsed={collapsed}
                            indent
                          />
                          {!collapsed && (
                            <button
                              type="button"
                              aria-label={isFavorite(m.to) ? "Remove favorite" : "Add favorite"}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                toggle(m.to);
                              }}
                              className={cn(
                                "absolute right-1 top-1/2 -translate-y-1/2 rounded p-1 opacity-0 transition-opacity hover:bg-background group-hover:opacity-100",
                                isFavorite(m.to) && "opacity-100",
                              )}
                            >
                              <Star className={cn("h-3 w-3", isFavorite(m.to) ? "fill-primary text-primary" : "text-muted-foreground")} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </nav>
      </ScrollArea>


      {!collapsed && (
        <div className="border-t p-2 text-[10px] text-muted-foreground">
          <div className="flex items-center justify-between">
            <span>Enterprise Nav</span>
            <Button variant="ghost" size="sm" asChild className="h-6 text-[10px]">
              <a href="https://docs.hesabyaar.local/nav" target="_blank" rel="noreferrer">Docs</a>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function NavLink({
  to,
  icon: Icon,
  label,
  active,
  onNav,
  collapsed,
  indent,
  badge,
  featureFlag,
  dynamicBadge,
}: {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
  onNav?: () => void;
  collapsed?: boolean;
  indent?: boolean;
  badge?: string;
  featureFlag?: string;
  dynamicBadge?: { count: number; tone: StatusTone } | null;
}) {
  const dynCls = dynamicBadge ? toneClasses(dynamicBadge.tone) : null;
  return (
    <Link
      to={to}
      onClick={onNav}
      title={dynamicBadge ? `${label} — ${dynamicBadge.count}` : label}
      className={cn(
        "relative flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
        indent && !collapsed && "pl-7",
        collapsed && "justify-center px-2",
        active
          ? "bg-primary text-primary-foreground"
          : "text-foreground/80 hover:bg-accent hover:text-accent-foreground",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {collapsed && dynCls && (
        <span className={cn("absolute right-1 top-1 h-2 w-2 rounded-full ring-2 ring-background", dynCls.dot)} aria-hidden />
      )}
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{label}</span>
          {dynCls && (
            <span
              className={cn("inline-flex h-4 min-w-4 items-center justify-center rounded-full border px-1 text-[9px] font-semibold tabular-nums", dynCls.badge)}
              aria-label={`${dynamicBadge!.count} pending`}
            >
              {dynamicBadge!.count > 9 ? "9+" : dynamicBadge!.count}
            </span>
          )}
          {badge && (
            <Badge variant="secondary" className="h-4 px-1 text-[10px]">
              {badge}
            </Badge>
          )}
          {featureFlag === "beta" && <Badge className="h-4 px-1 text-[9px]">BETA</Badge>}
          {featureFlag === "premium" && <Badge variant="outline" className="h-4 px-1 text-[9px]">PRO</Badge>}
          {featureFlag === "experimental" && <Badge variant="outline" className="h-4 px-1 text-[9px]">EXP</Badge>}
        </>
      )}
    </Link>
  );
}
