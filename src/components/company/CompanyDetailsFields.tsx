import type { CompanySetup } from "@/lib/auth/company-setup";
import { COMPANY_BUSINESS_TYPES, COMPANY_CURRENCIES } from "@/lib/auth/company-setup";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function CompanyDetailsFields({ value, onChange, section, disabled = false, financialReadOnly = false }: {
  value: CompanySetup; onChange: (value: CompanySetup) => void;
  section: "identity" | "financial"; disabled?: boolean; financialReadOnly?: boolean;
}) {
  const set = <K extends keyof CompanySetup>(key: K, next: CompanySetup[K]) => onChange({ ...value, [key]: next });
  if (section === "identity") return <div className="grid gap-4 sm:grid-cols-2">
    {([ ["name", "Company name", "text"], ["legal_name", "Legal name (optional)", "text"],
      ["email", "Company email", "email"], ["phone", "Company phone", "tel"],
      ["country", "Country", "text"], ["tax_id", "Tax identification number", "text"],
      ["address", "Company address", "text"] ] as const).map(([key, label, type]) =>
      <div key={key} className={key === "address" ? "sm:col-span-2" : ""}>
        <Label htmlFor={`company-${key}`}>{label}</Label>
        <Input id={`company-${key}`} type={type} required={key === "name"} disabled={disabled} value={value[key]} onChange={(e) => set(key, e.target.value)} />
      </div>)}
  </div>;
  return <div className="grid gap-4 sm:grid-cols-2">
    <div><Label>Business type</Label><Select value={value.business_type} disabled={disabled} onValueChange={(v) => set("business_type", v as CompanySetup["business_type"])}><SelectTrigger aria-label="Business type"><SelectValue /></SelectTrigger><SelectContent>{COMPANY_BUSINESS_TYPES.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent></Select></div>
    <div><Label>Base currency</Label><Select value={value.base_currency_code} disabled={disabled || financialReadOnly} onValueChange={(v) => set("base_currency_code", v)}><SelectTrigger aria-label="Base currency"><SelectValue /></SelectTrigger><SelectContent>{COMPANY_CURRENCIES.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent></Select></div>
    <div><Label>Fiscal year start month</Label><Select value={String(value.fiscal_year_start_month)} disabled={disabled || financialReadOnly} onValueChange={(v) => set("fiscal_year_start_month", Number(v))}><SelectTrigger aria-label="Fiscal year start month"><SelectValue /></SelectTrigger><SelectContent>{Array.from({ length: 12 }, (_, i) => i + 1).map((v) => <SelectItem key={v} value={String(v)}>{v}</SelectItem>)}</SelectContent></Select></div>
  </div>;
}