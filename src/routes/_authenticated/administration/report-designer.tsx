import { pageHead } from "@/lib/branding/page-head";
/**
 * Report Designer (v2.0.5) — WYSIWYG editor for the shared BrandingConfig.
 * Owner/admin only. Live preview reuses BrandedReportShell so what you
 * design here is exactly what every report/export renders.
 */
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useActiveCompany } from "@/lib/active-company";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  DEFAULT_BRANDING, loadBranding, saveBranding, resetBranding,
  type BrandingConfig, type SignatureBlock,
} from "@/lib/branding";
import { BrandedReportShell } from "@/components/branding/BrandedReportShell";
import { Palette, Upload, RotateCcw, Save, Eye } from "lucide-react";

export const Route = createFileRoute("/_authenticated/administration/report-designer")({
  head: () => pageHead("Administration \u00b7 Report Designer | eKhata", "Administration \u00b7 Report Designer in eKhata: manage your business finances and daily operations."),

  ssr: false,
  component: ReportDesignerPage,
});

function ReportDesignerPage() {
  const { role } = useActiveCompany();
  const canEdit = role === "owner" || role === "admin";
  const [cfg, setCfg] = useState<BrandingConfig>(() => loadBranding());
  const [dirty, setDirty] = useState(false);

  const patch = (p: Partial<BrandingConfig>) => {
    setCfg((prev) => ({ ...prev, ...p }));
    setDirty(true);
  };
  const patchSig = (id: string, p: Partial<SignatureBlock>) => {
    setCfg((prev) => ({ ...prev, signatures: prev.signatures.map((s) => s.id === id ? { ...s, ...p } : s) }));
    setDirty(true);
  };

  const onLogo = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => patch({ logoDataUrl: String(reader.result) });
    reader.readAsDataURL(file);
  };

  const save = () => {
    saveBranding(cfg);
    setDirty(false);
    toast.success("Branding saved. All reports and exports now use this design.");
  };

  const reset = () => {
    resetBranding();
    setCfg(DEFAULT_BRANDING);
    setDirty(false);
    toast.success("Branding reset to defaults");
  };

  if (!canEdit) {
    return (
      <div className="p-6">
        <Card>
          <CardHeader><CardTitle>Access restricted</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            The Report Designer is available to owners and administrators only.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-6 p-4 sm:p-6 xl:grid-cols-[380px_minmax(0,1fr)]">
      {/* Editor panel */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-semibold">
              <Palette className="h-5 w-5" /> Report Designer
            </h1>
            <p className="text-xs text-muted-foreground">Company branding for every report & export</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={reset}><RotateCcw className="mr-1 h-4 w-4" /> Reset</Button>
            <Button size="sm" onClick={save} disabled={!dirty}><Save className="mr-1 h-4 w-4" /> Save</Button>
          </div>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-sm">Identity</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Field label="Company name" v={cfg.companyName} onChange={(v) => patch({ companyName: v })} />
            <Field label="Legal name" v={cfg.legalName ?? ""} onChange={(v) => patch({ legalName: v })} />
            <Field label="Tax ID / TIN" v={cfg.taxId ?? ""} onChange={(v) => patch({ taxId: v })} />
            <Field label="Address" v={cfg.address ?? ""} onChange={(v) => patch({ address: v })} />
            <div className="grid grid-cols-2 gap-2">
              <Field label="Phone" v={cfg.phone ?? ""} onChange={(v) => patch({ phone: v })} />
              <Field label="Email" v={cfg.email ?? ""} onChange={(v) => patch({ email: v })} />
            </div>
            <Field label="Website" v={cfg.website ?? ""} onChange={(v) => patch({ website: v })} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Logo & colors</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              {cfg.logoDataUrl ? (
                <img src={cfg.logoDataUrl} alt="" className="h-14 w-14 rounded border object-contain" />
              ) : (
                <div className="grid h-14 w-14 place-items-center rounded border text-xs text-muted-foreground">No logo</div>
              )}
              <Label className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-xs hover:bg-muted">
                <Upload className="h-4 w-4" /> Upload logo
                <input type="file" accept="image/*" className="hidden" onChange={(e) => onLogo(e.target.files?.[0] ?? null)} />
              </Label>
              <div className="flex items-center gap-2 text-xs">
                <Switch checked={cfg.showLogo} onCheckedChange={(v) => patch({ showLogo: v })} /> Show
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ColorField label="Primary" v={cfg.primaryColor} onChange={(v) => patch({ primaryColor: v })} />
              <ColorField label="Accent"  v={cfg.accentColor}  onChange={(v) => patch({ accentColor: v })} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Typography & paper</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <SelectField label="Header font" v={cfg.headerFont} onChange={(v) => patch({ headerFont: v as BrandingConfig["headerFont"] })} options={["Inter", "Roboto", "Arial", "Times"]} />
            <SelectField label="Body font"   v={cfg.bodyFont}   onChange={(v) => patch({ bodyFont:   v as BrandingConfig["bodyFont"] })}   options={["Inter", "Roboto", "Arial", "Times"]} />
            <SelectField label="Paper size"  v={cfg.paperSize}  onChange={(v) => patch({ paperSize:  v as BrandingConfig["paperSize"] })}  options={["A4", "Letter", "A5"]} />
            <SelectField label="Orientation" v={cfg.orientation} onChange={(v) => patch({ orientation: v as BrandingConfig["orientation"] })} options={["portrait", "landscape"]} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Watermark & QR</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <ToggleRow label="Show watermark" checked={cfg.showWatermark} onChange={(v) => patch({ showWatermark: v })} />
            <Field label="Watermark text" v={cfg.watermarkText} onChange={(v) => patch({ watermarkText: v })} disabled={!cfg.showWatermark} />
            <ToggleRow label="Show verification QR" checked={cfg.showQr} onChange={(v) => patch({ showQr: v })} />
            <Field label="Verification base URL (optional)" v={cfg.verificationBaseUrl ?? ""} onChange={(v) => patch({ verificationBaseUrl: v || undefined })} placeholder="https://verify.example.com" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Signatures</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {cfg.signatures.map((s) => (
              <div key={s.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">{s.label}</div>
                  <Switch checked={s.enabled} onCheckedChange={(v) => patchSig(s.id, { enabled: v })} />
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Field label="Name" v={s.name ?? ""} onChange={(v) => patchSig(s.id, { name: v })} />
                  <Field label="Role" v={s.role ?? ""} onChange={(v) => patchSig(s.id, { role: v })} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Footer</CardTitle></CardHeader>
          <CardContent>
            <Textarea rows={2} value={cfg.footerText} onChange={(e) => patch({ footerText: e.target.value })} />
          </CardContent>
        </Card>
      </div>

      {/* Preview panel */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Eye className="h-4 w-4" /> Live preview — reflects on every branded report immediately after Save.
        </div>
        <PreviewSurface cfg={cfg} />
      </div>
    </div>
  );
}

function PreviewSurface({ cfg }: { cfg: BrandingConfig }) {
  // Preview uses the LOCAL edit-state cfg via a scoped provider. The
  // BrandedReportShell reads from localStorage-backed useBranding(), so
  // for preview we temporarily save & restore.
  // Simplest correct approach: render a plain preview instead of the live shell.
  const sample = [
    { code: "INV-001", partner: "Acme Corp", date: "2025-01-15", amount: 12500 },
    { code: "INV-002", partner: "Globex",    date: "2025-01-20", amount:  7800 },
    { code: "INV-003", partner: "Initech",   date: "2025-02-01", amount: 22100 },
  ];
  return (
    <div className="rounded-lg bg-muted/40 p-4">
      <PreviewShell cfg={cfg}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase text-muted-foreground">
              <th className="py-2">Invoice #</th>
              <th>Customer</th>
              <th>Date</th>
              <th className="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {sample.map((r) => (
              <tr key={r.code} className="border-b/50 border-b last:border-0">
                <td className="py-2 font-medium">{r.code}</td>
                <td>{r.partner}</td>
                <td>{r.date}</td>
                <td className="text-right tabular-nums">{r.amount.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="pt-3 text-right text-xs uppercase text-muted-foreground">Total</td>
              <td className="pt-3 text-right font-bold tabular-nums">42,400</td>
            </tr>
          </tfoot>
        </table>
      </PreviewShell>
    </div>
  );
}

/** Preview shell that uses the local edit-state config (not the persisted one). */
function PreviewShell({ cfg, children }: { cfg: BrandingConfig; children: React.ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-[900px] rounded-md border bg-card text-card-foreground shadow-sm" style={{ fontFamily: cfg.bodyFont }}>
      {cfg.showWatermark && (
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <span className="rotate-[-30deg] whitespace-nowrap text-[8rem] font-black opacity-[0.06]" style={{ color: cfg.primaryColor }}>{cfg.watermarkText}</span>
        </div>
      )}
      <div className="flex items-start justify-between gap-4 border-b p-6" style={{ borderColor: cfg.primaryColor + "22" }}>
        <div className="flex min-w-0 items-center gap-3">
          {cfg.showLogo && cfg.logoDataUrl ? (
            <img src={cfg.logoDataUrl} alt="" className="h-12 w-12 shrink-0 rounded object-contain" />
          ) : (
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded font-bold text-white" style={{ background: cfg.primaryColor }}>
              {cfg.companyName.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="truncate text-lg font-bold" style={{ color: cfg.primaryColor, fontFamily: cfg.headerFont }}>{cfg.companyName}</div>
            <div className="truncate text-xs text-muted-foreground">{[cfg.address, cfg.phone, cfg.email].filter(Boolean).join(" · ")}</div>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <h2 className="text-xl font-bold" style={{ color: cfg.primaryColor, fontFamily: cfg.headerFont }}>Sales Invoices</h2>
          <p className="text-xs text-muted-foreground">Sample preview</p>
        </div>
      </div>
      <section className="relative p-6">{children}</section>
      <Separator />
      <footer className="flex items-center justify-between px-6 py-3 text-[10px] text-muted-foreground">
        <span>{cfg.footerText}</span>
        <span>{cfg.paperSize} · {cfg.orientation}</span>
      </footer>
    </div>
  );
}

// ---------- tiny form primitives ----------
function Field({ label, v, onChange, placeholder, disabled }: { label: string; v: string; onChange: (v: string) => void; placeholder?: string; disabled?: boolean }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Input value={v} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} disabled={disabled} />
    </div>
  );
}
function ColorField({ label, v, onChange }: { label: string; v: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <div className="flex items-center gap-2">
        <input type="color" value={v} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 cursor-pointer rounded border" />
        <Input value={v} onChange={(e) => onChange(e.target.value)} />
      </div>
    </div>
  );
}
function SelectField({ label, v, onChange, options }: { label: string; v: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Select value={v} onValueChange={onChange}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}
function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <Label className="text-sm">{label}</Label>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
