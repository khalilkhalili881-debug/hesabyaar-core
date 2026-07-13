import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  activateLicense,
  auditLog,
  changePlan,
  currentLicense,
  deactivateLicense,
  listInstallations,
  planLabel,
  registerInstallation,
  revokeInstallation,
  updateModule,
  usage,
  validate,
  type LicensePlan,
  type LicenseRecord,
  type ValidationResult,
} from "@/lib/license";

export const Route = createFileRoute("/_authenticated/administration/license")({
  component: LicensePage,
  head: () => ({
    meta: [
      { title: "License Management — HesabYaar ERP" },
      {
        name: "description",
        content:
          "Enterprise license management — cloud, offline, enterprise and self-hosted licensing with grace periods and installation tracking.",
      },
    ],
  }),
});

const PLANS: LicensePlan[] = ["cloud", "offline", "enterprise", "self-hosted", "trial"];

function LicensePage() {
  const [license, setLicense] = useState<LicenseRecord | null>(null);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setLicense(currentLicense());
    setResult(validate());
  }, [tick]);

  const bump = () => setTick((t) => t + 1);
  const u = useMemo(() => usage(), [tick]);
  const installs = useMemo(() => listInstallations(), [tick]);
  const events = useMemo(() => auditLog().slice(0, 60), [tick]);

  const [form, setForm] = useState({
    company: "Demo Company",
    owner: "System Administrator",
    plan: "offline" as LicensePlan,
    maxUsers: 10,
    maxBranches: 3,
  });

  const onActivate = () => {
    activateLicense({
      company: form.company,
      owner: form.owner,
      plan: form.plan,
      maxUsers: Number(form.maxUsers) || 1,
      maxBranches: Number(form.maxBranches) || 1,
    });
    bump();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          Administration · v1.8.8
        </p>
        <h1 className="text-2xl font-semibold">License Management</h1>
        <p className="text-sm text-muted-foreground">
          Enterprise license framework supporting cloud, offline, enterprise and self-hosted
          deployments. Certified business functionality is never gated during grace periods.
        </p>
      </header>

      {/* Status cards */}
      <section className="grid gap-4 md:grid-cols-4">
        <StatCard
          label="Status"
          value={result ? result.status.toUpperCase() : "—"}
          tone={result?.ok ? "ok" : "warn"}
        />
        <StatCard
          label="Plan"
          value={license ? planLabel(license.plan) : "No license"}
        />
        <StatCard
          label="Expires in"
          value={
            result
              ? result.daysUntilExpiry >= 0
                ? `${result.daysUntilExpiry} days`
                : `${Math.abs(result.daysUntilExpiry)} days overdue`
              : "—"
          }
        />
        <StatCard
          label="Grace remaining"
          value={
            license?.gracePeriodDays === -1
              ? "Unlimited"
              : result
                ? `${result.graceRemainingDays} days`
                : "—"
          }
        />
      </section>

      {/* Current license */}
      <section className="rounded-lg border p-5">
        <h2 className="text-lg font-semibold">Current License</h2>
        {license ? (
          <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
            <Row k="License ID" v={license.licenseId} />
            <Row k="Company" v={license.company} />
            <Row k="Owner" v={license.owner} />
            <Row k="Plan" v={planLabel(license.plan)} />
            <Row k="Activated" v={new Date(license.activatedAt).toLocaleString()} />
            <Row k="Expires" v={new Date(license.expiresAt).toLocaleString()} />
            <Row k="Max users" v={String(license.maxUsers)} />
            <Row k="Max branches" v={String(license.maxBranches)} />
            <Row k="Installation" v={license.installationId} />
            <Row k="Issued by" v={license.issuedBy} />
            <Row
              k="Grace policy"
              v={license.gracePeriodDays === -1 ? "Unlimited (Enterprise/Self-hosted)" : `${license.gracePeriodDays} days`}
            />
            <Row k="Signature" v={license.signature} />
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No license installed yet.</p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button className="rounded border px-3 py-1.5 text-sm" onClick={() => { validate(); bump(); }}>
            Validate now
          </button>
          {license && license.status !== "inactive" && (
            <button
              className="rounded border px-3 py-1.5 text-sm"
              onClick={() => { deactivateLicense(); bump(); }}
            >
              Deactivate
            </button>
          )}
          {license && (
            <select
              className="rounded border px-2 py-1.5 text-sm"
              value={license.plan}
              onChange={(e) => { changePlan(e.target.value as LicensePlan); bump(); }}
            >
              {PLANS.map((p) => (
                <option key={p} value={p}>{planLabel(p)}</option>
              ))}
            </select>
          )}
        </div>
      </section>

      {/* Activate / re-activate */}
      <section className="rounded-lg border p-5">
        <h2 className="text-lg font-semibold">Activate License</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Owner / System Administrator only. Generates a locally-signed license record and
          registers this device as the primary installation.
        </p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Field label="Company">
            <input className="w-full rounded border px-2 py-1 text-sm" value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })} />
          </Field>
          <Field label="Owner">
            <input className="w-full rounded border px-2 py-1 text-sm" value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })} />
          </Field>
          <Field label="Plan">
            <select className="w-full rounded border px-2 py-1 text-sm" value={form.plan}
              onChange={(e) => setForm({ ...form, plan: e.target.value as LicensePlan })}>
              {PLANS.map((p) => <option key={p} value={p}>{planLabel(p)}</option>)}
            </select>
          </Field>
          <Field label="Max users">
            <input type="number" min={1} className="w-full rounded border px-2 py-1 text-sm"
              value={form.maxUsers}
              onChange={(e) => setForm({ ...form, maxUsers: Number(e.target.value) })} />
          </Field>
          <Field label="Max branches">
            <input type="number" min={1} className="w-full rounded border px-2 py-1 text-sm"
              value={form.maxBranches}
              onChange={(e) => setForm({ ...form, maxBranches: Number(e.target.value) })} />
          </Field>
        </div>
        <button className="mt-3 rounded bg-primary px-3 py-1.5 text-sm text-primary-foreground" onClick={onActivate}>
          Activate
        </button>
      </section>

      {/* Modules */}
      {license && (
        <section className="rounded-lg border p-5">
          <h2 className="text-lg font-semibold">Module Entitlements</h2>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {license.modules.map((m) => (
              <label key={m.key} className="flex items-center justify-between rounded border px-3 py-2 text-sm">
                <span>{m.label}</span>
                <input
                  type="checkbox"
                  checked={m.enabled}
                  onChange={(e) => { updateModule(m.key, e.target.checked); bump(); }}
                />
              </label>
            ))}
          </div>
        </section>
      )}

      {/* Usage */}
      <section className="rounded-lg border p-5">
        <h2 className="text-lg font-semibold">Usage</h2>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-4">
          <Row k="Active users" v={String(u.users)} />
          <Row k="Active branches" v={String(u.branches)} />
          <Row k="Last validated" v={u.lastValidatedAt ? new Date(u.lastValidatedAt).toLocaleString() : "—"} />
          <Row k="Last online" v={u.lastOnlineAt ? new Date(u.lastOnlineAt).toLocaleString() : "—"} />
        </div>
      </section>

      {/* Installations */}
      <section className="rounded-lg border p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Installations</h2>
          <button
            className="rounded border px-3 py-1.5 text-sm"
            onClick={() => { registerInstallation(`Device ${installs.length + 1}`); bump(); }}
          >
            Register this device
          </button>
        </div>
        <ul className="mt-3 divide-y text-sm">
          {installs.length === 0 && <li className="py-2 text-muted-foreground">No installations registered.</li>}
          {installs.map((i) => (
            <li key={i.installationId} className="flex items-center justify-between py-2">
              <div>
                <div className="font-medium">{i.deviceLabel} {i.active ? "" : "· revoked"}</div>
                <div className="text-xs text-muted-foreground">
                  {i.installationId} · registered {new Date(i.registeredAt).toLocaleDateString()}
                </div>
              </div>
              {i.active && (
                <button className="rounded border px-2 py-1 text-xs"
                  onClick={() => { revokeInstallation(i.installationId); bump(); }}>
                  Revoke
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Audit */}
      <section className="rounded-lg border p-5">
        <h2 className="text-lg font-semibold">Audit Log</h2>
        <ul className="mt-3 divide-y text-sm">
          {events.length === 0 && <li className="py-2 text-muted-foreground">No events yet.</li>}
          {events.map((e) => (
            <li key={e.id} className="grid grid-cols-[160px_140px_1fr] gap-3 py-2">
              <span className="text-xs text-muted-foreground">{new Date(e.at).toLocaleString()}</span>
              <span className="font-medium">{e.action}</span>
              <span className="text-muted-foreground">{e.detail ?? ""}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3 border-b pb-1">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-mono text-xs">{v}</span>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-xs text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function StatCard({ label, value, tone }: { label: string; value: string; tone?: "ok" | "warn" }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 text-lg font-semibold ${tone === "warn" ? "text-destructive" : ""}`}>{value}</div>
    </div>
  );
}
