import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Archive,
  Check,
  Inbox as InboxIcon,
  Paperclip,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useActiveCompany } from "@/lib/active-company";
import {
  useNotifications,
  markRead,
  archive,
  unarchive,
  removeNotification,
  type NotifCategory,
  type NotifPriority,
  type NotifRole,
} from "@/lib/notifications";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/inbox")({
  head: () => pageHead("Inbox | eKhata", "Inbox in eKhata: manage your business finances and daily operations."),

  component: InboxPage,
});

const PAGE_SIZE = 20;

function mapRole(r: string | null): NotifRole | null {
  if (!r) return null;
  if (r === "owner") return "owner";
  if (r === "admin") return "admin";
  if (r === "accountant") return "accountant";
  if (r === "manager") return "manager";
  return "sales";
}

function InboxPage() {
  const { companyId, branchId, role } = useActiveCompany();
  const scope = useMemo(
    () => ({ role: mapRole(role), companyId: companyId ?? null, branchId: branchId ?? null }),
    [role, companyId, branchId],
  );
  const { items, unread } = useNotifications(scope);
  const [tab, setTab] = useState<"unread" | "all" | "archived">("all");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<NotifCategory | "all">("all");
  const [prio, setPrio] = useState<NotifPriority | "all">("all");
  const [page, setPage] = useState(0);

  const filtered = items.filter((n) => {
    if (tab === "unread" && n.status !== "unread") return false;
    if (tab === "archived" && n.status !== "archived") return false;
    if (tab === "all" && n.status === "archived") return false;
    if (cat !== "all" && n.category !== cat) return false;
    if (prio !== "all" && n.priority !== prio) return false;
    if (q) {
      const s = q.toLowerCase();
      if (!n.title.toLowerCase().includes(s) && !(n.message ?? "").toLowerCase().includes(s))
        return false;
    }
    return true;
  });

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <InboxIcon className="h-6 w-6" /> Enterprise Inbox
            {unread > 0 && (
              <Badge variant="destructive" className="h-5">
                {unread} unread
              </Badge>
            )}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Company- and role-scoped notifications across every module.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/administration/notifications">
            <ShieldAlert className="mr-2 h-4 w-4" /> Preferences &amp; Audit
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="gap-3 border-b">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(0);
                }}
                placeholder="Search title or message…"
                className="h-9 pl-7"
              />
            </div>
            <Select value={cat} onValueChange={(v) => { setCat(v as typeof cat); setPage(0); }}>
              <SelectTrigger className="h-9 w-[160px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {(
                  [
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
                  ] as NotifCategory[]
                ).map((c) => (
                  <SelectItem key={c} value={c} className="capitalize">
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={prio} onValueChange={(v) => { setPrio(v as typeof prio); setPage(0); }}>
              <SelectTrigger className="h-9 w-[140px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All priorities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Tabs value={tab} onValueChange={(v) => { setTab(v as typeof tab); setPage(0); }}>
            <TabsList>
              <TabsTrigger value="unread">Unread</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="archived">Archived</TabsTrigger>
            </TabsList>
            <TabsContent value={tab} />
          </Tabs>
          <CardTitle className="sr-only">Notifications</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {paged.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 p-12 text-center">
              <InboxIcon className="h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No notifications match your filters.</p>
            </div>
          ) : (
            <ul className="divide-y">
              {paged.map((n) => (
                <li
                  key={n.id}
                  className={cn(
                    "flex flex-col gap-2 px-4 py-3 hover:bg-muted/30 sm:flex-row sm:items-start",
                    n.status === "unread" && "bg-primary/[0.02]",
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className={cn("mt-0.5 h-2 w-2 shrink-0 rounded-full", n.status === "unread" ? "bg-primary" : "bg-muted-foreground/30")} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {n.to ? (
                          <Link to={n.to} onClick={() => markRead(n.id)} className="text-sm font-medium hover:underline">
                            {n.title}
                          </Link>
                        ) : (
                          <span className="text-sm font-medium">{n.title}</span>
                        )}
                        <Badge variant="outline" className="h-4 text-[10px] capitalize">
                          {n.category}
                        </Badge>
                        <Badge
                          variant={n.priority === "critical" ? "destructive" : "secondary"}
                          className="h-4 text-[10px] capitalize"
                        >
                          {n.priority}
                        </Badge>
                      </div>
                      {n.message && (
                        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{n.message}</p>
                      )}
                      {n.attachments && n.attachments.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-2 text-xs text-muted-foreground">
                          {n.attachments.map((a) => (
                            <span key={a.name} className="inline-flex items-center gap-1">
                              <Paperclip className="h-3 w-3" /> {a.name}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-1 text-[10px] text-muted-foreground">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 self-end sm:self-start">
                    {n.status === "unread" && (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => markRead(n.id)} aria-label="Mark as read">
                        <Check className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    {n.status === "archived" ? (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => unarchive(n.id)} aria-label="Restore">
                        <RotateCcw className="h-3.5 w-3.5" />
                      </Button>
                    ) : (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => archive(n.id)} aria-label="Archive">
                        <Archive className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeNotification(n.id)} aria-label="Delete">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {pageCount > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <div className="text-muted-foreground">
            Page {page + 1} of {pageCount} · {filtered.length} item{filtered.length === 1 ? "" : "s"}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>
              Previous
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))} disabled={page + 1 >= pageCount}>
              Next
            </Button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
