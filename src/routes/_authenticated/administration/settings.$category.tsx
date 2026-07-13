import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft, RotateCcw, Save, Shield, ExternalLink, Info,
} from "lucide-react";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  findCategory,
  SETTINGS_CATEGORIES,
  loadGeneral, saveGeneral, DEFAULT_GENERAL, type GeneralSettings,
  loadAppearance, saveAppearance, DEFAULT_APPEARANCE, type AppearanceSettings,
  loadSecurityLocal, saveSecurityLocal, DEFAULT_SECURITY, type SecuritySettings,
  loadAuditLocal, saveAuditLocal, DEFAULT_AUDIT, type AuditSettings,
  loadPermissions, savePermissions, DEFAULT_PERMISSIONS,
  ROLES, PERMISSION_MODULES, PERMISSION_ACTIONS,
  type PermissionMatrix, type RoleSlug, type PermissionAction,
  permissionCoverage,
  resetCategory,
  type SettingsCategorySlug,
} from "@/lib/settings";

export const Route = createFileRoute("/_authenticated/administration/settings/$category")({
  component: SettingsCategoryPage,
  head: ({ params }) => ({
    meta: [
      { title: `${params.category ?? "Category"} Settings — HesabYaar ERP` },
      { name: "description", content: `Configure ${params.category} in the HesabYaar Settings Center.` },
    ],
  }),
});

function SettingsCategoryPage() {
  const { category: slug } = Route.useParams();
  const meta = findCategory(slug);
  const router = useRouter();

  if (!meta) {
    return (
      <PageContainer>
        <PageHeader
          title="Unknown category"
          description={`No settings category named "${slug}".`}
          actions={
            <Button asChild variant="outline" size="sm">
              <Link to="/administration/settings">
                <ArrowLeft className="mr-1 h-4 w-4" /> Back
              </Link>
            </Button>
          }
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        icon={<span className="text-xl">{meta.emoji}</span>}
        title={`${meta.title} Settings`}
        description={meta.tagline}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link to="/administration/settings">
                <ArrowLeft className="mr-1 h-4 w-4" /> All settings
              </Link>
            </Button>
            {meta.linksTo ? (
              <Button asChild size="sm" variant="secondary">
                <Link to={meta.linksTo}>
                  Open module <ExternalLink className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      <CategoryBody slug={meta.slug} onReset={() => { resetCategory(meta.slug); router.invalidate(); }} />

      <div className="mt-6">
        <RelatedSettings currentSlug={meta.slug} />
      </div>
    </PageContainer>
  );
}

function CategoryBody({ slug, onReset }: { slug: SettingsCategorySlug; onReset: () => void }) {
  switch (slug) {
    case "general":       return <GeneralPanel onReset={onReset} />;
    case "appearance":    return <AppearancePanel onReset={onReset} />;
    case "security":      return <SecurityPanel onReset={onReset} />;
    case "audit":         return <AuditPanel onReset={onReset} />;
    case "roles":         return <RolesPanel onReset={onReset} />;
    case "localization":  return <LocalizationPanel onReset={onReset} />;
    case "company":       return <ReferencePanel title="Company Configuration" bullets={[
      "Company profile & multiple companies",
      "Fiscal year & financial periods",
      "Tax settings & default accounts",
      "Business information",
    ]} moduleLink="/onboarding" moduleLabel="Open Company Setup" />;
    case "branches":      return <ReferencePanel title="Branch Configuration" bullets={[
      "Branch registry & main branch",
      "Branch status (active / suspended)",
      "Branch permissions",
      "Branch defaults per company",
    ]} moduleLink="/onboarding" moduleLabel="Open Branch Setup" />;
    case "users":         return <ReferencePanel title="User Management" bullets={[
      "Users & invitations",
      "User status (active, suspended, locked)",
      "Role assignment",
      "Access history",
    ]} moduleLink="/administration/devices" moduleLabel="Trusted Devices & Sessions" />;
    case "authentication":return <ReferencePanel title="Authentication" bullets={[
      "Mobile OTP verification",
      "Email verification & recovery",
      "Login methods",
      "OTP providers & expiry",
    ]} moduleLink="/administration/authentication" moduleLabel="Open Authentication Settings" />;
    case "notifications": return <ReferencePanel title="Notifications" bullets={[
      "Notification categories",
      "User delivery preferences",
      "Alerts & announcements",
      "Delivery rules",
    ]} moduleLink="/administration/notifications" moduleLabel="Open Notification Center" />;
    case "offline":       return <ReferencePanel title="Offline" bullets={[
      "Offline mode toggle",
      "Local storage quota",
      "Queue limits",
      "Conflict policy",
    ]} moduleLink="/administration/offline" moduleLabel="Open Offline Settings" />;
    case "sync":          return <ReferencePanel title="Synchronization" bullets={[
      "Auto-sync",
      "Sync interval & retry",
      "Batch limits",
      "Conflict handling",
    ]} moduleLink="/administration/sync" moduleLabel="Open Sync Settings" />;
    case "backup":        return <ReferencePanel title="Backup" bullets={[
      "Schedule & retention",
      "Backup scope",
      "Storage location",
      "Restore permissions",
    ]} moduleLink="/administration/backup" moduleLabel="Open Backup Settings" />;
    case "storage":       return <ReferencePanel title="File Storage" bullets={[
      "Local storage location",
      "Retention policy",
      "Attachment quotas",
    ]} moduleLink="/administration/files" moduleLabel="Open File Storage" />;
    case "workflow":      return <ReferencePanel title="Workflow" bullets={[
      "Workflow rules",
      "Approval levels & approvers",
      "Escalation & delegation",
    ]} moduleLink="/administration/workflow" moduleLabel="Open Workflow Administration" />;
    case "license":       return <ReferencePanel title="License" bullets={[
      "License status & expiry",
      "Device usage",
      "Module entitlements",
    ]} moduleLink="/administration/license" moduleLabel="Open License Management" readOnly />;
    case "release":       return <ReferencePanel title="Release Management" bullets={[
      "Version registry",
      "Build metadata",
      "Release history & changelog",
    ]} moduleLink="/administration/about" moduleLabel="Open About & Releases" readOnly />;
  }
}

// ── Reusable footer ────────────────────────────────────────────────────────
function SaveBar({ onSave, onReset, dirty }: { onSave: () => void; onReset: () => void; dirty: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3">
      <p className="text-xs text-muted-foreground">
        {dirty ? "You have unsaved changes." : "All changes saved."}
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onReset}>
          <RotateCcw className="mr-1 h-4 w-4" /> Reset defaults
        </Button>
        <Button size="sm" onClick={onSave} disabled={!dirty}>
          <Save className="mr-1 h-4 w-4" /> Save changes
        </Button>
      </div>
    </div>
  );
}

// ── General ────────────────────────────────────────────────────────────────
function GeneralPanel({ onReset }: { onReset: () => void }) {
  const [state, setState] = useState<GeneralSettings>(DEFAULT_GENERAL);
  const [saved, setSaved] = useState<GeneralSettings>(DEFAULT_GENERAL);
  useEffect(() => { const v = loadGeneral(); setState(v); setSaved(v); }, []);
  const dirty = JSON.stringify(state) !== JSON.stringify(saved);
  const set = <K extends keyof GeneralSettings>(k: K, v: GeneralSettings[K]) => setState((s) => ({ ...s, [k]: v }));

  return (
    <SectionCard title="General">
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
        <Field label="Application Name">
          <Input value={state.applicationName} onChange={(e) => set("applicationName", e.target.value)} />
        </Field>
        <Field label="Company Name">
          <Input value={state.companyName} onChange={(e) => set("companyName", e.target.value)} />
        </Field>
        <Field label="Default Language">
          <Select value={state.defaultLanguage} onValueChange={(v) => set("defaultLanguage", v as GeneralSettings["defaultLanguage"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="fa">Dari (فارسی)</SelectItem>
              <SelectItem value="ps">Pashto (پښتو)</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Time Zone">
          <Input value={state.timeZone} onChange={(e) => set("timeZone", e.target.value)} />
        </Field>
        <Field label="Date Format">
          <Select value={state.dateFormat} onValueChange={(v) => set("dateFormat", v as GeneralSettings["dateFormat"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {["YYYY-MM-DD","DD/MM/YYYY","MM/DD/YYYY","DD MMM YYYY"].map((v) => (
                <SelectItem key={v} value={v}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Number Format">
          <Select value={state.numberFormat} onValueChange={(v) => set("numberFormat", v as GeneralSettings["numberFormat"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {["1,234.56","1.234,56","1 234.56","1,23,456.78"].map((v) => (
                <SelectItem key={v} value={v}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Decimal Precision">
          <Select value={String(state.decimalPrecision)} onValueChange={(v) => set("decimalPrecision", Number(v) as GeneralSettings["decimalPrecision"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {[0,2,3,4].map((v) => <SelectItem key={v} value={String(v)}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Default Currency">
          <Input value={state.defaultCurrency} onChange={(e) => set("defaultCurrency", e.target.value.toUpperCase())} />
        </Field>
      </div>
      <SaveBar
        dirty={dirty}
        onSave={() => { saveGeneral(state); setSaved(state); }}
        onReset={() => { onReset(); setState(DEFAULT_GENERAL); setSaved(DEFAULT_GENERAL); }}
      />
    </SectionCard>
  );
}

// ── Localization ───────────────────────────────────────────────────────────
function LocalizationPanel({ onReset }: { onReset: () => void }) {
  return <GeneralPanel onReset={onReset} />;
}

// ── Appearance ─────────────────────────────────────────────────────────────
function AppearancePanel({ onReset }: { onReset: () => void }) {
  const [state, setState] = useState<AppearanceSettings>(DEFAULT_APPEARANCE);
  const [saved, setSaved] = useState<AppearanceSettings>(DEFAULT_APPEARANCE);
  useEffect(() => { const v = loadAppearance(); setState(v); setSaved(v); }, []);
  const dirty = JSON.stringify(state) !== JSON.stringify(saved);
  const set = <K extends keyof AppearanceSettings>(k: K, v: AppearanceSettings[K]) => setState((s) => ({ ...s, [k]: v }));

  return (
    <SectionCard title="Appearance">
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
        <Field label="Theme">
          <Select value={state.theme} onValueChange={(v) => set("theme", v as AppearanceSettings["theme"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="system">System</SelectItem>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Density">
          <Select value={state.density} onValueChange={(v) => set("density", v as AppearanceSettings["density"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="comfortable">Comfortable</SelectItem>
              <SelectItem value="compact">Compact</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Layout">
          <Select value={state.layout} onValueChange={(v) => set("layout", v as AppearanceSettings["layout"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="sidebar">Sidebar</SelectItem>
              <SelectItem value="top-nav">Top navigation</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Accent Color">
          <Select value={state.accentColor} onValueChange={(v) => set("accentColor", v as AppearanceSettings["accentColor"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {["blue","indigo","emerald","amber","rose"].map((v) => (
                <SelectItem key={v} value={v}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <ToggleRow
          label="Show branding"
          hint="Display HesabYaar branding in the sidebar footer."
          value={state.showBranding}
          onChange={(v) => set("showBranding", v)}
        />
      </div>
      <SaveBar
        dirty={dirty}
        onSave={() => { saveAppearance(state); setSaved(state); }}
        onReset={() => { onReset(); setState(DEFAULT_APPEARANCE); setSaved(DEFAULT_APPEARANCE); }}
      />
    </SectionCard>
  );
}

// ── Security ───────────────────────────────────────────────────────────────
function SecurityPanel({ onReset }: { onReset: () => void }) {
  const [state, setState] = useState<SecuritySettings>(DEFAULT_SECURITY);
  const [saved, setSaved] = useState<SecuritySettings>(DEFAULT_SECURITY);
  useEffect(() => { const v = loadSecurityLocal(); setState(v); setSaved(v); }, []);
  const dirty = JSON.stringify(state) !== JSON.stringify(saved);
  const set = <K extends keyof SecuritySettings>(k: K, v: SecuritySettings[K]) => setState((s) => ({ ...s, [k]: v }));

  return (
    <SectionCard title="Security" description="Password, session, lockout and OTP requirements.">
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
        <NumberField label="Minimum password length" value={state.passwordMinLength} min={6} max={64} onChange={(v) => set("passwordMinLength", v)} />
        <NumberField label="Password expiry (days)" value={state.passwordExpiryDays} min={0} max={720} onChange={(v) => set("passwordExpiryDays", v)} />
        <ToggleRow label="Require uppercase" value={state.passwordRequireUppercase} onChange={(v) => set("passwordRequireUppercase", v)} />
        <ToggleRow label="Require number" value={state.passwordRequireNumber} onChange={(v) => set("passwordRequireNumber", v)} />
        <ToggleRow label="Require symbol" value={state.passwordRequireSymbol} onChange={(v) => set("passwordRequireSymbol", v)} />

        <Separator className="sm:col-span-2" />

        <NumberField label="Idle session timeout (minutes)" value={state.sessionIdleMinutes} min={5} max={480} onChange={(v) => set("sessionIdleMinutes", v)} />
        <NumberField label="Absolute session timeout (hours)" value={state.sessionAbsoluteHours} min={1} max={168} onChange={(v) => set("sessionAbsoluteHours", v)} />
        <NumberField label="Lock after failed logins" value={state.lockAfterFailedLogins} min={3} max={20} onChange={(v) => set("lockAfterFailedLogins", v)} />
        <NumberField label="Lock duration (minutes)" value={state.lockDurationMinutes} min={5} max={1440} onChange={(v) => set("lockDurationMinutes", v)} />

        <Separator className="sm:col-span-2" />

        <ToggleRow label="Require OTP for administrators" value={state.requireOtpForAdmins} onChange={(v) => set("requireOtpForAdmins", v)} />
        <ToggleRow label="Require trusted devices" value={state.requireTrustedDevices} onChange={(v) => set("requireTrustedDevices", v)} />
        <ToggleRow label="Audit every security change" hint="Recommended for enterprises." value={state.auditSecurityChanges} onChange={(v) => set("auditSecurityChanges", v)} />
      </div>
      <SaveBar
        dirty={dirty}
        onSave={() => { saveSecurityLocal(state); setSaved(state); }}
        onReset={() => { onReset(); setState(DEFAULT_SECURITY); setSaved(DEFAULT_SECURITY); }}
      />
    </SectionCard>
  );
}

// ── Audit ──────────────────────────────────────────────────────────────────
function AuditPanel({ onReset }: { onReset: () => void }) {
  const [state, setState] = useState<AuditSettings>(DEFAULT_AUDIT);
  const [saved, setSaved] = useState<AuditSettings>(DEFAULT_AUDIT);
  useEffect(() => { const v = loadAuditLocal(); setState(v); setSaved(v); }, []);
  const dirty = JSON.stringify(state) !== JSON.stringify(saved);
  const set = <K extends keyof AuditSettings>(k: K, v: AuditSettings[K]) => setState((s) => ({ ...s, [k]: v }));

  return (
    <SectionCard title="Audit" description="Which events to capture, how long to retain them, and who may export.">
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
        <NumberField label="Retention (days)" value={state.retentionDays} min={30} max={3650} onChange={(v) => set("retentionDays", v)} />
        <ToggleRow label="Capture logins & logouts" value={state.captureLogins} onChange={(v) => set("captureLogins", v)} />
        <ToggleRow label="Capture configuration changes" value={state.captureConfigChanges} onChange={(v) => set("captureConfigChanges", v)} />
        <ToggleRow label="Capture data changes" value={state.captureDataChanges} onChange={(v) => set("captureDataChanges", v)} />
        <ToggleRow label="Capture exports" value={state.captureExports} onChange={(v) => set("captureExports", v)} />
        <ToggleRow label="Allow CSV export" value={state.allowCsvExport} onChange={(v) => set("allowCsvExport", v)} />
      </div>
      <SaveBar
        dirty={dirty}
        onSave={() => { saveAuditLocal(state); setSaved(state); }}
        onReset={() => { onReset(); setState(DEFAULT_AUDIT); setSaved(DEFAULT_AUDIT); }}
      />
    </SectionCard>
  );
}

// ── Roles & Permissions ────────────────────────────────────────────────────
function RolesPanel({ onReset }: { onReset: () => void }) {
  const [matrix, setMatrix] = useState<PermissionMatrix>(DEFAULT_PERMISSIONS);
  const [saved, setSaved] = useState<PermissionMatrix>(DEFAULT_PERMISSIONS);
  useEffect(() => { const v = loadPermissions(); setMatrix(v); setSaved(v); }, []);
  const dirty = JSON.stringify(matrix) !== JSON.stringify(saved);

  const [activeRole, setActiveRole] = useState<RoleSlug>("admin");

  const toggle = (role: RoleSlug, mod: string, action: PermissionAction) => {
    setMatrix((m) => {
      const current = new Set(m[role]?.[mod as keyof (typeof m)[RoleSlug]] ?? []);
      if (current.has(action)) current.delete(action); else current.add(action);
      return { ...m, [role]: { ...m[role], [mod]: Array.from(current) } };
    });
  };

  return (
    <SectionCard
      title="Roles & Permissions"
      description="Module × action matrix. Owner is locked and always has full access."
      actions={<Badge variant="outline" className="gap-1"><Shield className="h-3 w-3" /> {ROLES.length} roles</Badge>}
    >
      <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-[240px_1fr]">
        <div className="space-y-1">
          {ROLES.map((r) => {
            const cov = permissionCoverage(matrix, r.slug);
            const active = activeRole === r.slug;
            return (
              <button
                key={r.slug}
                onClick={() => setActiveRole(r.slug)}
                className={`w-full rounded-md border px-3 py-2 text-left transition ${active ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{r.label}</span>
                  <Badge variant="secondary" className="text-[10px]">{cov}%</Badge>
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{r.description}</p>
                {r.locked ? <Badge variant="outline" className="mt-1 text-[10px]">Locked</Badge> : null}
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-2 pr-4">Module</th>
                {PERMISSION_ACTIONS.map((a) => (
                  <th key={a} className="px-2 py-2 text-center capitalize">{a}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSION_MODULES.map((m) => {
                const locked = activeRole === "owner";
                const granted = matrix[activeRole]?.[m.slug] ?? [];
                return (
                  <tr key={m.slug} className="border-t">
                    <td className="py-2 pr-4 font-medium">{m.label}</td>
                    {PERMISSION_ACTIONS.map((a) => {
                      const on = granted.includes(a);
                      return (
                        <td key={a} className="px-2 py-2 text-center">
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-primary"
                            checked={on}
                            disabled={locked}
                            onChange={() => toggle(activeRole, m.slug, a)}
                            aria-label={`${activeRole} ${m.slug} ${a}`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <SaveBar
        dirty={dirty}
        onSave={() => { savePermissions(matrix); setSaved(matrix); }}
        onReset={() => { onReset(); setMatrix(DEFAULT_PERMISSIONS); setSaved(DEFAULT_PERMISSIONS); }}
      />
    </SectionCard>
  );
}

// ── Reference (module deep-link) panel ─────────────────────────────────────
function ReferencePanel({
  title, bullets, moduleLink, moduleLabel, readOnly,
}: { title: string; bullets: string[]; moduleLink: string; moduleLabel: string; readOnly?: boolean }) {
  return (
    <SectionCard
      title={title}
      description="This category is managed inside a certified module. Open it to edit or review."
      actions={readOnly ? <Badge variant="outline">Read-only</Badge> : null}
    >
      <div className="p-5">
        <ul className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {bullets.map((b) => (
            <li key={b} className="flex items-start gap-2 text-sm">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
        <Button asChild size="sm">
          <Link to={moduleLink}>
            {moduleLabel} <ExternalLink className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </SectionCard>
  );
}

// ── Related list ───────────────────────────────────────────────────────────
function RelatedSettings({ currentSlug }: { currentSlug: string }) {
  const current = findCategory(currentSlug);
  const related = useMemo(
    () => SETTINGS_CATEGORIES.filter((c) => c.group === current?.group && c.slug !== currentSlug).slice(0, 4),
    [currentSlug, current],
  );
  if (!related.length) return null;
  return (
    <SectionCard title={`More in ${current?.group}`}>
      <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((c) => (
          <Link
            key={c.slug}
            to="/administration/settings/$category"
            params={{ category: c.slug }}
            className="flex items-start gap-3 rounded-lg border p-3 transition hover:border-primary/40 hover:shadow-sm"
          >
            <span className="text-xl">{c.emoji}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{c.title}</p>
              <p className="line-clamp-1 text-xs text-muted-foreground">{c.tagline}</p>
            </div>
          </Link>
        ))}
      </div>
    </SectionCard>
  );
}

// ── Primitives ─────────────────────────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function NumberField({ label, value, onChange, min, max }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <Field label={label}>
      <Input type="number" value={value} min={min} max={max}
        onChange={(e) => onChange(Number(e.target.value) || 0)} />
    </Field>
  );
}

function ToggleRow({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-md border p-3">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      <Switch checked={value} onCheckedChange={onChange} />
    </div>
  );
}
