import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  Check,
  Inbox,
  Archive,
  Trash2,
  Filter,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Info,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { formatDistanceToNow } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useActiveCompany } from "@/lib/active-company";
import {
  useNotifications,
  markRead,
  markAllRead,
  archive,
  removeNotification,
  flushOfflineQueue,
  seedNotificationsOnce,
  type Notification,
  type NotifCategory,
  type NotifPriority,
  type NotifRole,
} from "@/lib/notifications";
import { cn } from "@/lib/utils";

const CATEGORY_LABELS: Record<NotifCategory, string> = {
  system: "System",
  security: "Security",
  approval: "Approval",
  accounting: "Accounting",
  inventory: "Inventory",
  sales: "Sales",
  purchase: "Purchase",
  payment: "Payment",
  backup: "Backup",
  sync: "Sync",
  conflict: "Conflict",
  license: "License",
  authentication: "Authentication",
  monitoring: "Monitoring",
  reminder: "Reminder",
  announcement: "Announcement",
};

const PRIORITY_TONE: Record<NotifPriority, string> = {
  critical: "border-destructive/50 bg-destructive/5 text-destructive",
  high: "border-amber-500/40 bg-amber-500/5 text-amber-700 dark:text-amber-400",
  medium: "border-primary/30 bg-primary/5 text-primary",
  low: "border-muted-foreground/20 bg-muted/40 text-muted-foreground",
};

function priorityIcon(p: NotifPriority) {
  const cls = "h-4 w-4 shrink-0";
  switch (p) {
    case "critical":
      return <ShieldAlert className={cls} />;
    case "high":
      return <AlertTriangle className={cls} />;
    case "medium":
      return <Info className={cls} />;
    default:
      return <CheckCircle2 className={cls} />;
  }
}

/** Map company role → notification-role vocabulary. */
function mapRole(r: string | null): NotifRole | null {
  if (!r) return null;
  if (r === "owner") return "owner";
  if (r === "admin") return "admin";
  if (r === "accountant") return "accountant";
  if (r === "manager") return "manager";
  return "sales";
}

export function NotificationCenter() {
  const { companyId, branchId, role } = useActiveCompany();
  const scope = useMemo(
    () => ({ role: mapRole(role), companyId: companyId ?? null, branchId: branchId ?? null }),
    [role, companyId, branchId],
  );
  const { items, unread } = useNotifications(scope);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"unread" | "all" | "archived">("unread");
  const [q, setQ] = useState("");
  const [cats, setCats] = useState<NotifCategory[]>([]);

  useEffect(() => {
    seedNotificationsOnce();
  }, []);

  // Bridge live network state → offline queue flushing.
  useEffect(() => {
    const flush = () => flushOfflineQueue();
    window.addEventListener("online", flush);
    return () => window.removeEventListener("online", flush);
  }, []);

  // Live system alerts (backwards-compat) — surfaced at the top of the drawer.
  const { data: sysAlerts = [] } = useQuery({
    enabled: !!companyId && open,
    queryKey: ["notif-sys-alerts", companyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("alert_events")
        .select("id, title, message, severity, created_at")
        .eq("company_id", companyId!)
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(20);
      return data ?? [];
    },
    refetchInterval: 60_000,
  });

  const online = typeof navigator === "undefined" ? true : navigator.onLine;

  const filtered = items.filter((n) => {
    if (tab === "unread" && n.status !== "unread") return false;
    if (tab === "archived" && n.status !== "archived") return false;
    if (tab === "all" && n.status === "archived") return false;
    if (cats.length && !cats.includes(n.category)) return false;
    if (q) {
      const s = q.toLowerCase();
      if (!n.title.toLowerCase().includes(s) && !(n.message ?? "").toLowerCase().includes(s))
        return false;
    }
    return true;
  });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications (${unread} unread)`}>
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <Badge
              className="absolute -right-0.5 -top-0.5 h-4 min-w-4 rounded-full px-1 text-[10px]"
              variant="destructive"
            >
              {unread > 99 ? "99+" : unread}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full max-w-md flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b p-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2">
              <Bell className="h-4 w-4" /> Notifications
              {unread > 0 && (
                <Badge variant="destructive" className="h-4 text-[10px]">
                  {unread} new
                </Badge>
              )}
            </SheetTitle>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {online ? "Live" : "Offline"}
            </div>
          </div>
        </SheetHeader>

        <div className="border-b p-3">
          <div className="flex gap-2">
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search notifications"
              className="h-8"
            />
            <Button
              variant="outline"
              size="sm"
              className="h-8 whitespace-nowrap"
              onClick={() => markAllRead({ companyId })}
              disabled={unread === 0}
            >
              <Check className="mr-1 h-3.5 w-3.5" /> Mark all read
            </Button>
          </div>
          <CategoryFilter selected={cats} onChange={setCats} />
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="flex min-h-0 flex-1 flex-col">
          <TabsList className="mx-3 mt-3 grid grid-cols-3">
            <TabsTrigger value="unread">Unread</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="archived">Archived</TabsTrigger>
          </TabsList>
          <TabsContent value={tab} className="mt-0 min-h-0 flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              {sysAlerts.length > 0 && tab !== "archived" && (
                <div className="border-b bg-muted/30 px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Live system alerts
                </div>
              )}
              {tab !== "archived" &&
                sysAlerts.map((a) => (
                  <div key={a.id} className="border-b px-3 py-3">
                    <div className="flex items-start gap-2">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-sm font-medium">{a.title}</div>
                          <Badge
                            variant={a.severity === "critical" ? "destructive" : "secondary"}
                            className="h-4 text-[10px]"
                          >
                            {a.severity}
                          </Badge>
                        </div>
                        {a.message && (
                          <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{a.message}</p>
                        )}
                        <div className="mt-1 flex items-center justify-between">
                          <span className="text-[10px] text-muted-foreground">
                            {formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}
                          </span>
                          <Link
                            to="/reports/alerts"
                            className="text-[11px] text-primary hover:underline"
                            onClick={() => setOpen(false)}
                          >
                            Review
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
                  <Inbox className="h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">You're all caught up.</p>
                </div>
              ) : (
                <ul>
                  {filtered.map((n) => (
                    <NotificationRow key={n.id} n={n} onNavigate={() => setOpen(false)} />
                  ))}
                </ul>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>

        <div className="flex items-center justify-between border-t p-3 text-xs">
          <Link
            to="/inbox"
            onClick={() => setOpen(false)}
            className="text-primary hover:underline"
          >
            Open Enterprise Inbox →
          </Link>
          <Link
            to="/administration/notifications"
            onClick={() => setOpen(false)}
            className="text-muted-foreground hover:underline"
          >
            Preferences
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function NotificationRow({ n, onNavigate }: { n: Notification; onNavigate: () => void }) {
  const unread = n.status === "unread";
  return (
    <li
      className={cn(
        "group flex gap-3 border-b px-3 py-3 text-sm hover:bg-muted/40",
        unread && "bg-primary/[0.02]",
      )}
    >
      <div className={cn("mt-0.5 rounded-md border p-1.5", PRIORITY_TONE[n.priority])}>
        {priorityIcon(n.priority)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            {unread && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
            <div className="truncate font-medium">{n.title}</div>
          </div>
          <Badge variant="outline" className="h-4 shrink-0 text-[10px] capitalize">
            {CATEGORY_LABELS[n.category]}
          </Badge>
        </div>
        {n.message && <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{n.message}</p>}
        <div className="mt-1 flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">
            {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
          </span>
          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            {unread && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => markRead(n.id)}
                aria-label="Mark as read"
              >
                <Check className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => archive(n.id)}
              aria-label="Archive"
            >
              <Archive className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => removeNotification(n.id)}
              aria-label="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
        {n.actions && n.actions.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {n.actions.map((a) =>
              a.to ? (
                <Button
                  key={a.id}
                  asChild
                  size="sm"
                  variant={a.kind === "primary" ? "default" : a.kind === "destructive" ? "destructive" : "outline"}
                  className="h-7"
                  onClick={() => {
                    markRead(n.id);
                    onNavigate();
                  }}
                >
                  <Link to={a.to}>{a.label}</Link>
                </Button>
              ) : (
                <Button
                  key={a.id}
                  size="sm"
                  variant={a.kind === "primary" ? "default" : "outline"}
                  className="h-7"
                  onClick={() => {
                    if (a.intent === "archive") archive(n.id);
                    else if (a.intent === "dismiss") removeNotification(n.id);
                    else markRead(n.id);
                  }}
                >
                  {a.label}
                </Button>
              ),
            )}
          </div>
        )}
      </div>
    </li>
  );
}

function CategoryFilter({
  selected,
  onChange,
}: {
  selected: NotifCategory[];
  onChange: (v: NotifCategory[]) => void;
}) {
  const CATS: NotifCategory[] = [
    "system",
    "security",
    "approval",
    "accounting",
    "inventory",
    "sales",
    "purchase",
    "payment",
    "backup",
    "sync",
    "conflict",
    "license",
    "authentication",
    "monitoring",
    "reminder",
    "announcement",
  ];
  return (
    <div className="mt-2 flex items-center gap-1.5 overflow-x-auto">
      <Filter className="h-3 w-3 shrink-0 text-muted-foreground" />
      {selected.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-[10px]"
          onClick={() => onChange([])}
        >
          Clear
        </Button>
      )}
      {CATS.map((c) => {
        const on = selected.includes(c);
        return (
          <button
            key={c}
            type="button"
            onClick={() =>
              onChange(on ? selected.filter((x) => x !== c) : [...selected, c])
            }
            className={cn(
              "shrink-0 rounded-full border px-2 py-0.5 text-[10px] capitalize transition",
              on
                ? "border-primary bg-primary/10 text-primary"
                : "border-muted-foreground/20 text-muted-foreground hover:bg-muted",
            )}
          >
            {CATEGORY_LABELS[c]}
          </button>
        );
      })}
    </div>
  );
}
