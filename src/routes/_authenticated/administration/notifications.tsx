import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Megaphone, Bell, Trash2, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { useActiveCompany } from "@/lib/active-company";
import {
  loadPreferences,
  savePreferences,
  ensureDesktopPermission,
  DEFAULT_PREFERENCES,
  listAnnouncements,
  publishAnnouncement,
  retireAnnouncement,
  listAudit,
  pushNotification,
  type NotifCategory,
  type NotifPreferences,
  type NotifPriority,
  type NotifRole,
  type Announcement,
} from "@/lib/notifications";

export const Route = createFileRoute("/_authenticated/administration/notifications")({
  head: () => pageHead("Administration \u00b7 Notifications | eKhata", "Administration \u00b7 Notifications in eKhata: manage your business finances and daily operations."),

  component: NotificationAdminPage,
});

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

const ROLES: NotifRole[] = [
  "owner",
  "sysadmin",
  "admin",
  "manager",
  "accountant",
  "sales",
  "purchase",
  "inventory",
  "cashier",
  "auditor",
];

function NotificationAdminPage() {
  const { role, companyId, branchId } = useActiveCompany();
  const isOwner = role === "owner" || role === "admin";
  const [prefs, setPrefs] = useState<NotifPreferences>(() => loadPreferences());
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => listAnnouncements());

  function commit(next: NotifPreferences) {
    setPrefs(next);
    savePreferences(next);
  }

  function toggleCategory(c: NotifCategory) {
    const set = new Set(prefs.mutedCategories);
    if (set.has(c)) set.delete(c);
    else set.add(c);
    commit({ ...prefs, mutedCategories: [...set] });
  }

  async function toggleDesktop(on: boolean) {
    if (on) {
      const ok = await ensureDesktopPermission();
      if (!ok) {
        toast.error("Browser denied notification permission.");
        return;
      }
    }
    commit({ ...prefs, desktop: on });
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <Bell className="h-6 w-6" /> Notification Center
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure delivery channels, mute categories, publish announcements and review the
          notification audit trail.
        </p>
      </div>

      <Tabs defaultValue="preferences">
        <TabsList>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
          <TabsTrigger value="audit">Audit</TabsTrigger>
        </TabsList>

        <TabsContent value="preferences" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Delivery channels</CardTitle>
              <CardDescription>
                Desktop is browser-native. Email, SMS and Push are future-ready toggles — the
                integrations connect once organizations wire up their provider.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <ChannelRow
                label="In-app notifications"
                description="Always on — delivered to the header bell and the Enterprise Inbox."
                checked
                disabled
              />
              <ChannelRow
                label="Desktop notifications"
                description="OS-level notifications when the tab is in the background."
                checked={prefs.desktop}
                onChange={toggleDesktop}
              />
              <ChannelRow
                label="Email (future ready)"
                description="Send a copy to the account email once an SMTP provider is connected."
                checked={prefs.email}
                onChange={(v) => commit({ ...prefs, email: v })}
              />
              <ChannelRow
                label="SMS (future ready)"
                description="Bind to the OTP SMS provider once configured in Authentication settings."
                checked={prefs.sms}
                onChange={(v) => commit({ ...prefs, sms: v })}
              />
              <ChannelRow
                label="Push (future ready)"
                description="Web-push channel for the enterprise mobile companion apps."
                checked={prefs.push}
                onChange={(v) => commit({ ...prefs, push: v })}
              />
              <div className="flex items-end justify-end sm:col-span-2">
                <Button variant="ghost" size="sm" onClick={() => commit(DEFAULT_PREFERENCES)}>
                  Reset to defaults
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Muted categories</CardTitle>
              <CardDescription>
                Muted categories are suppressed from the bell, drawer, and inbox. The audit trail
                still records their delivery.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {CATS.map((c) => {
                const muted = prefs.mutedCategories.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCategory(c)}
                    className={`rounded-full border px-3 py-1 text-xs capitalize transition ${
                      muted
                        ? "border-muted-foreground/30 bg-muted text-muted-foreground line-through"
                        : "border-primary/40 bg-primary/5 text-primary"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="announcements" className="mt-4 space-y-4">
          {isOwner ? (
            <AnnouncementComposer
              defaultCompanyId={companyId ?? null}
              defaultBranchId={branchId ?? null}
              onPublished={(a) => {
                setAnnouncements([a, ...announcements]);
                // Also broadcast as a notification so subscribers see it immediately.
                pushNotification({
                  title: a.title,
                  message: a.message,
                  category: "announcement",
                  priority: a.priority,
                  companyId: a.companyId,
                  branchId: a.branchId,
                  audienceRoles: a.audienceRoles,
                });
              }}
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" /> Restricted
                </CardTitle>
                <CardDescription>
                  Publishing announcements is reserved for the Owner and System Administrator.
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Published announcements</CardTitle>
              <CardDescription>
                Announcements are visible to the configured audience while active.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {announcements.length === 0 ? (
                <p className="p-6 text-sm text-muted-foreground">No announcements yet.</p>
              ) : (
                <ul className="divide-y">
                  {announcements.map((a) => (
                    <li key={a.id} className="flex items-start gap-3 p-4">
                      <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{a.title}</span>
                          <Badge variant="outline" className="h-4 text-[10px] capitalize">
                            {a.priority}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground">
                            Published {formatDistanceToNow(a.publishedAt, { addSuffix: true })}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{a.message}</p>
                        <div className="mt-1 text-[11px] text-muted-foreground">
                          Audience: {a.audienceRoles.length ? a.audienceRoles.join(", ") : "everyone"} · Company:{" "}
                          {a.companyId ?? "all"} · Branch: {a.branchId ?? "all"}
                        </div>
                      </div>
                      {isOwner && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => {
                            retireAnnouncement(a.id);
                            setAnnouncements(announcements.filter((x) => x.id !== a.id));
                          }}
                          aria-label="Retire announcement"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="mt-4">
          <AuditTable />
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

function ChannelRow({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange?: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-md border p-3">
      <div>
        <div className="text-sm font-medium">{label}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled || !onChange}
        aria-label={label}
      />
    </div>
  );
}

function AnnouncementComposer({
  defaultCompanyId,
  defaultBranchId,
  onPublished,
}: {
  defaultCompanyId: string | null;
  defaultBranchId: string | null;
  onPublished: (a: Announcement) => void;
}) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<NotifPriority>("medium");
  const [audienceRoles, setAudienceRoles] = useState<NotifRole[]>([]);
  const [scope, setScope] = useState<"company" | "all">("company");
  const [start, setStart] = useState<string>(() => new Date().toISOString().slice(0, 16));
  const [end, setEnd] = useState<string>("");
  const [loading, setLoading] = useState(false);

  function toggleRole(r: NotifRole) {
    setAudienceRoles((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error("Title and message are required.");
      return;
    }
    setLoading(true);
    const rec = publishAnnouncement({
      title: title.trim(),
      message: message.trim(),
      priority,
      audienceRoles,
      companyId: scope === "company" ? defaultCompanyId : null,
      branchId: scope === "company" ? defaultBranchId : null,
      startAt: start ? new Date(start).getTime() : Date.now(),
      endAt: end ? new Date(end).getTime() : null,
    });
    onPublished(rec);
    setTitle("");
    setMessage("");
    setLoading(false);
    toast.success("Announcement published.");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Publish announcement</CardTitle>
        <CardDescription>
          Broadcasts appear as a banner and land in every eligible user's inbox.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handlePublish} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="ann-t">Title</Label>
              <Input id="ann-t" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="ann-m">Message</Label>
              <Textarea id="ann-m" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as NotifPriority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Scope</Label>
              <Select value={scope} onValueChange={(v) => setScope(v as "company" | "all")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="company">Active company &amp; branch</SelectItem>
                  <SelectItem value="all">All companies</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ann-s">Start</Label>
              <Input
                id="ann-s"
                type="datetime-local"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ann-e">End (optional)</Label>
              <Input
                id="ann-e"
                type="datetime-local"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label className="text-sm">Audience roles</Label>
            <p className="mt-1 text-xs text-muted-foreground">
              Leave empty to broadcast to everyone within scope.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ROLES.map((r) => {
                const on = audienceRoles.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => toggleRole(r)}
                    className={`rounded-full border px-3 py-1 text-xs capitalize transition ${
                      on
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-muted-foreground/20 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {r}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Megaphone className="mr-2 h-4 w-4" />}
              Publish
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function AuditTable() {
  const entries = useMemo(() => listAudit(), []);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification audit trail</CardTitle>
        <CardDescription>
          Local ring buffer of the last {entries.length} notification-lifecycle events.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {entries.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No audit entries yet.</p>
        ) : (
          <div className="max-h-[60vh] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">When</th>
                  <th className="px-3 py-2">Event</th>
                  <th className="px-3 py-2">Title</th>
                  <th className="px-3 py-2">Category</th>
                  <th className="px-3 py-2">Priority</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id} className="border-t">
                    <td className="whitespace-nowrap px-3 py-2 text-xs text-muted-foreground">
                      {formatDistanceToNow(e.at, { addSuffix: true })}
                    </td>
                    <td className="px-3 py-2 capitalize">{e.kind}</td>
                    <td className="px-3 py-2">{e.title ?? "—"}</td>
                    <td className="px-3 py-2 capitalize">{e.category ?? "—"}</td>
                    <td className="px-3 py-2 capitalize">{e.priority ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
