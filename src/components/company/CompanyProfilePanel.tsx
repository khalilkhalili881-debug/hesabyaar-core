import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Upload, X, Save } from "lucide-react";
import { useActiveCompany, canManageSettings } from "@/lib/active-company";
import { useCompanyProfile, saveCompanyProfile, type CompanyProfileInput } from "@/lib/company/profile";
import { CompanyDetailsFields } from "./CompanyDetailsFields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandLogo } from "@/components/ui/brand-logo";
import { useT } from "@/lib/i18n";

export function CompanyProfilePanel() {
  const { companyId, role } = useActiveCompany();
  const profile = useCompanyProfile(companyId);
  if (!companyId) return <p>Select a company first.</p>;
  if (profile.isError) return <p role="alert">{profile.error.message}</p>;
  if (!profile.data) return <p>Loading...</p>;
  return <ProfileForm key={`${companyId}:${profile.data.updated_at}`} profile={profile.data} editable={canManageSettings(role)} />;
}

function ProfileForm({ profile, editable }: { profile: NonNullable<ReturnType<typeof useCompanyProfile>["data"]>; editable: boolean }) {
  const t = useT();
  const qc = useQueryClient();
  const [values, setValues] = useState<CompanyProfileInput>({
    name: profile.name, legal_name: profile.legal_name ?? "", email: profile.email ?? "", phone: profile.phone ?? "",
    address: profile.address ?? "", country: profile.country ?? "", tax_id: profile.tax_id ?? "",
    business_type: profile.business_type, base_currency_code: profile.base_currency_code,
    fiscal_year_start_month: profile.fiscal_year_start_month, website: profile.website ?? "", registration_number: profile.registration_number ?? "",
  });
  const initial = useRef(JSON.stringify(values));
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [removeLogo, setRemoveLogo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const chooser = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const logo = removeLogo ? "" : preview || profile.logoDataUrl;
  const dirty = initial.current !== JSON.stringify(values) || !!file || removeLogo;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!editable || busy) return;
    setBusy(true); setError("");
    try {
      await saveCompanyProfile(profile.id, values, file, removeLogo);
      await Promise.all([qc.invalidateQueries({ queryKey: ["company-profile", profile.id] }), qc.invalidateQueries({ queryKey: ["my-companies"] })]);
      toast.success(t("Company profile saved"));
    } catch (err) { setError(err instanceof Error ? err.message : t("Company profile could not be saved.")); }
    finally { setBusy(false); }
  }

  return <form onSubmit={submit} className="max-w-3xl space-y-6">
    {!editable && <p className="text-sm text-muted-foreground">{t("Only company owners and administrators can edit this profile.")}</p>}
    <section className="space-y-4 border-b pb-6">
      <h2 className="text-lg font-semibold">{t("Company profile")}</h2>
      <div className="flex flex-wrap items-center gap-3">
        {logo ? <img src={logo} alt={`${values.name} logo`} className="h-20 w-20 rounded border object-contain" /> : <BrandLogo variant="mark" className="h-16 w-20" />}
        {editable && <>
          <input ref={chooser} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" aria-label="Company logo" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setRemoveLogo(false); }} />
          <Button type="button" variant="outline" disabled={busy} onClick={() => chooser.current?.click()}><Upload className="h-4 w-4" />{t("Upload logo")}</Button>
          {(logo || profile.logo_url) && <Button type="button" variant="ghost" size="icon" aria-label={t("Remove logo")} disabled={busy} onClick={() => { setFile(null); setRemoveLogo(true); if (chooser.current) chooser.current.value = ""; }}><X className="h-4 w-4" /></Button>}
        </>}
      </div>
      {profile.logoError && <p role="alert" className="text-sm text-destructive">{t("Logo could not be loaded.")} {profile.logoError}</p>}
      <CompanyDetailsFields section="identity" value={values} disabled={!editable || busy} onChange={(next) => setValues((current) => ({ ...current, ...next }))} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="company-website">{t("Website")}</Label><Input id="company-website" type="url" value={values.website} disabled={!editable || busy} onChange={(e) => setValues({ ...values, website: e.target.value })} /></div>
        <div><Label htmlFor="company-registration">{t("Business registration number")}</Label><Input id="company-registration" value={values.registration_number} disabled={!editable || busy} onChange={(e) => setValues({ ...values, registration_number: e.target.value })} /></div>
      </div>
    </section>
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">{t("Financial setup")}</h2>
      <CompanyDetailsFields section="financial" value={values} disabled={!editable || busy} financialReadOnly onChange={(next) => setValues((current) => ({ ...current, ...next }))} />
    </section>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {editable && <Button type="submit" disabled={!dirty || busy}><Save className="h-4 w-4" />{t(busy ? "Saving..." : "Save changes")}</Button>}
  </form>;
}