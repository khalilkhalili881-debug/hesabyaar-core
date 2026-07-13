import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useActiveCompany } from "@/lib/active-company";
import {
  collectSnapshot,
  deriveNotifications,
  DEFAULT_ROLES,
  unifiedSearch,
  type ControlCenterSnapshot,
  type OperationalNotification,
  type SearchHit,
} from "@/lib/administration/control-center";

export const Route = createFileRoute("/_authenticated/administration/control-center")({
  component: ControlCenterPage,
  head: () => ({
    meta: [
      { title: "Enterprise Control Center — HesabYaar ERP" },
      {
        name: "description",
        content:
          "Unified administration dashboard: system health, sync, backup, offline, security, license and device visibility.",
      },
    ],
  }),
});

function ControlCenterPage() {
  const { companyId } = useActiveCompany();
  const [snap, setSnap] = useState<ControlCenterSnapshot | null>(null);
  const [notifications, setNotifications] = useState<OperationalNotification[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!companyId) return;
    setBusy(true);
    try {
      const s = await collectSnapshot(companyId);
      setSnap(s);
      setNotifications(deriveNotifications(s));
    } finally { setBusy(false); }
  }, [companyId]);

  useEffect(() => { void refresh(); }, [refresh]);

  useEffect(() => {
    if (!companyId || !query) { setHits([]); return; }
    const t = setTimeout(async () => {
      const r = await unifiedSearch(companyId, query);
      setHits(category === "all" ? r : r.filter((h) => h.category === category));
    }, 200);
    return () => clearTimeout(t);
  }, [companyId, query, category]);

  if (!companyId) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <h1 className="text-2xl font-semibold">Enterprise Control Center</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Select an active company to view administration dashboards.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Administration · v1.8.9
          </p>
          <h1 className="text-2xl font-semibold">Enterprise Control Center</h1>
          <p className="text-sm text-muted-foreground">
            Unified visibility across offline, sync, backup, files, security, license and devices.
          </p>
        </div>
        <button className="rounded border px-3 py-1.5 text-sm" onClick={refresh} disabled={busy}>
          {busy ? "Refreshing…" : "Refresh"}
        </button>
      </header>

      {/* System Overview */}
      <Section title="1 · System Overview">
        <div className="grid gap-3 md:grid-cols-4">
          {snap?.system.map((i) => (
            <Card key={i.key} label={i.label} tone={toneClass(i.tone)}>
              <div className="text-sm font-medium">{i.tone.toUpperCase()}</div>
              <div className="mt-1 text-xs text-muted-foreground">{i.detail}</div>
            </Card>
          ))}
        </div>
      </Section>

      {/* Notifications */}
      <Section title="Operational Alerts" right={<span className="text-xs text-muted-foreground">{notifications.length} active</span>}>
        {notifications.length === 0 ? (
          <p className="text-sm text-muted-foreground">All systems nominal.</p>
        ) : (
          <ul className="divide-y">
            {notifications.map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-3 py-2 text-sm">
                <div>
                  <div className="font-medium">
                    <span className={`mr-2 rounded px-1.5 py-0.5 text-[10px] uppercase ${badgeTone(n.level)}`}>{n.level}</span>
                    {n.title}
                  </div>
                  <div className="text-xs text-muted-foreground">{n.detail}</div>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(n.at).toLocaleTimeString()}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Offline */}
        <Section title="2 · Offline Status" link="/administration/offline">
          {snap && (
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <Row k="Mode" v={snap.offline.online ? "Online" : "Offline"} />
              <Row k="Local storage" v={fmtBytes(snap.offline.localStorageBytes)} />
              <Row k="Pending transactions" v={String(snap.offline.pendingTxns)} />
              <Row k="Pending files" v={String(snap.offline.pendingFiles)} />
              <Row k="Last activity" v={snap.offline.lastActivityAt ? new Date(snap.offline.lastActivityAt).toLocaleString() : "—"} />
            </dl>
          )}
        </Section>

        {/* Sync */}
        <Section title="3 · Synchronization Status" link="/administration/sync">
          {snap && (
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <Row k="Pending" v={String(snap.sync.pending)} />
              <Row k="Successful" v={String(snap.sync.succeeded)} />
              <Row k="Failed" v={String(snap.sync.failed)} />
              <Row k="Conflicts" v={String(snap.sync.conflicts)} />
              <Row k="Queue size" v={String(snap.sync.queueSize)} />
              <Row k="Last sync" v={snap.sync.lastSyncAt ? new Date(snap.sync.lastSyncAt).toLocaleString() : "—"} />
            </dl>
          )}
        </Section>

        {/* Backup */}
        <Section title="4 · Backup Health" link="/administration/backup">
          {snap && (
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <Row k="Backups on file" v={String(snap.backup.backupCount)} />
              <Row k="Corrupt" v={String(snap.backup.corruptCount)} />
              <Row k="Recovery ready" v={snap.backup.backupCount > 0 && snap.backup.corruptCount === 0 ? "Yes" : "Review"} />
              <Row k="Last backup" v={snap.backup.lastBackupAt ? new Date(snap.backup.lastBackupAt).toLocaleString() : "—"} />
            </dl>
          )}
        </Section>

        {/* Files */}
        <Section title="5 · Storage Health" link="/administration/files">
          {snap && (
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <Row k="Local storage" v={fmtBytes(snap.offline.localStorageBytes)} />
              <Row k="Pending uploads" v={String(snap.offline.pendingFiles)} />
              <Row k="Storage available" v={snap.backup.storageAvailable ? "Yes" : "No"} />
            </dl>
          )}
        </Section>

        {/* Security */}
        <Section title="6 · Security Status" link="/administration/authentication">
          {snap && (
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <Row k="Devices" v={String(snap.security.devices)} />
              <Row k="Trusted" v={String(snap.security.trustedDevices)} />
              <Row k="Revoked" v={String(snap.security.revokedDevices)} />
              <Row k="Recent events" v={String(snap.security.recentAuthEvents)} />
              <Row k="Last event" v={snap.security.lastEventAt ? new Date(snap.security.lastEventAt).toLocaleString() : "—"} />
            </dl>
          )}
        </Section>

        {/* License */}
        <Section title="7 · License Status" link="/administration/license">
          {snap && (
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <Row k="Plan" v={snap.license.plan ?? "—"} />
              <Row k="Status" v={snap.license.status} />
              <Row k="Days to expiry" v={String(snap.license.daysUntilExpiry)} />
              <Row k="Grace remaining" v={String(snap.license.graceRemaining)} />
              <Row k="Installations" v={String(snap.license.installations)} />
              <Row k="Active users" v={String(snap.license.activeUsers)} />
            </dl>
          )}
        </Section>

        {/* Device Activity */}
        <Section title="8 · Device Activity" link="/administration/devices">
          {snap && (
            <p className="text-sm text-muted-foreground">
              {snap.security.devices} registered device(s), {snap.security.trustedDevices} trusted,
              {" "}{snap.security.revokedDevices} revoked. Open Device Management to review.
            </p>
          )}
        </Section>
      </div>

      {/* Roles */}
      <Section title="Role Permissions">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Description</th>
                <th className="py-2">Permissions</th>
              </tr>
            </thead>
            <tbody>
              {DEFAULT_ROLES.map((r) => (
                <tr key={r.role} className="border-b">
                  <td className="py-2 pr-4 font-medium">{r.label}</td>
                  <td className="py-2 pr-4 text-muted-foreground">{r.description}</td>
                  <td className="py-2">
                    <div className="flex flex-wrap gap-1">
                      {r.permissions.map((p) => (
                        <span key={p} className="rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase">{p}</span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Unified Search */}
      <Section title="Search & Filter">
        <div className="flex flex-wrap gap-2">
          <input
            className="flex-1 min-w-[240px] rounded border px-3 py-2 text-sm"
            placeholder="Search logs, transactions, devices, backups, sync records…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="rounded border px-2 py-2 text-sm" value={category} onChange={(e) => setCategory(e.target.value)}>
            {["all","logs","transactions","devices","backups","sync","security"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <ul className="mt-3 divide-y text-sm">
          {hits.length === 0 && query && <li className="py-2 text-muted-foreground">No matches.</li>}
          {hits.map((h) => (
            <li key={`${h.category}_${h.id}`} className="grid grid-cols-[110px_1fr_auto] gap-3 py-2">
              <span className="rounded bg-muted px-1.5 py-0.5 text-center text-[10px] uppercase">{h.category}</span>
              <div>
                <div className="font-medium">{h.label}</div>
                <div className="text-xs text-muted-foreground">{h.detail}</div>
              </div>
              <span className="text-xs text-muted-foreground">
                {h.at ? new Date(h.at).toLocaleString() : ""}
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

function Section({
  title, right, link, children,
}: { title: string; right?: React.ReactNode; link?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border p-5">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        {link ? (
          <Link to={link} className="text-xs text-primary underline">Open →</Link>
        ) : right}
      </header>
      {children}
    </section>
  );
}

function Card({ label, tone, children }: { label: string; tone: string; children: React.ReactNode }) {
  return (
    <div className={`rounded-lg border p-4 ${tone}`}>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </>
  );
}

function toneClass(t: string) {
  switch (t) {
    case "ok": return "border-emerald-500/40";
    case "warn": return "border-amber-500/50";
    case "critical": return "border-destructive";
    default: return "";
  }
}

function badgeTone(l: string) {
  switch (l) {
    case "critical": return "bg-destructive text-destructive-foreground";
    case "warning": return "bg-amber-500/20 text-amber-700 dark:text-amber-300";
    default: return "bg-muted";
  }
}

function fmtBytes(n: number) {
  if (!n) return "0 B";
  const u = ["B","KB","MB","GB"];
  let i = 0; let v = n;
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
  return `${v.toFixed(1)} ${u[i]}`;
}
