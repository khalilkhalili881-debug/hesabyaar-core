import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useActiveCompany } from "@/lib/active-company";
import { COMPANY_BUSINESS_TYPES, COMPANY_CURRENCIES, createCompanyFromSetup, type CompanySetup } from "@/lib/auth/company-setup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => pageHead("Onboarding | eKhata", "Onboarding in eKhata: manage your business finances and daily operations."),

  component: Onboarding,
});

const BUSINESS_TYPES = COMPANY_BUSINESS_TYPES;

const CURRENCIES = COMPANY_CURRENCIES;

function Onboarding() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { setCompanyId } = useActiveCompany();
  const saving = useRef(false);
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [businessType, setBusinessType] = useState<(typeof BUSINESS_TYPES)[number]>("services");
  const [currency, setCurrency] = useState("USD");
  const [fyMonth, setFyMonth] = useState(1);
  const [contact, setContact] = useState({ email: "", phone: "", address: "", country: "", tax_id: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step === 1) { setStep(2); return; }
    if (saving.current) return;
    saving.current = true;
    setLoading(true);
    setError(null);
    try {
      const company = await createCompanyFromSetup({
        name, legal_name: legalName, business_type: businessType, ...contact,
        base_currency_code: currency, fiscal_year_start_month: fyMonth,
      });
      setCompanyId(company.id);
      await qc.invalidateQueries({ queryKey: ["my-companies"] });
      toast.success("Company created");
      await navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Company could not be created. Check your connection and try again.";
      setError(message);
      toast.error(message);
    } finally { saving.current = false; setLoading(false); }
  }

  return (
    <div className="mx-auto max-w-2xl py-8">
      <div className="bg-background p-6">
        <h1 className="text-xl font-semibold">Create your company</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          We'll set up your chart of accounts, fiscal year, and base currency.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <p className="text-sm font-medium text-muted-foreground">Step {step} of 2 · {step === 1 ? "Company details" : "Financial setup"}</p>
          <div hidden={step !== 1} className="space-y-4">
          <div>
            <Label htmlFor="company-name">Company name</Label>
            <Input id="company-name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="company-legal-name">Legal name (optional)</Label>
            <Input id="company-legal-name" value={legalName} onChange={(e) => setLegalName(e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {([ ["email", "Company email", "email"], ["phone", "Company phone", "tel"], ["country", "Country", "text"], ["tax_id", "Tax identification number", "text"] ] as const).map(([key, label, type]) => (
              <div key={key}><Label htmlFor={`company-${key}`}>{label}</Label><Input id={`company-${key}`} type={type} value={contact[key]} onChange={(e) => setContact((current) => ({ ...current, [key]: e.target.value }))} /></div>
            ))}
          </div>
          <div><Label htmlFor="company-address">Company address</Label><Input id="company-address" value={contact.address} onChange={(e) => setContact((current) => ({ ...current, address: e.target.value }))} /></div>
          </div>
          <div hidden={step !== 2}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Business type</Label>
              <Select value={businessType} onValueChange={(v) => setBusinessType(v as CompanySetup["business_type"])}>
                <SelectTrigger aria-label="Business type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {BUSINESS_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Base currency</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger aria-label="Base currency"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Fiscal year start month</Label>
              <Select value={String(fyMonth)} onValueChange={(v) => setFyMonth(Number(v))}>
                <SelectTrigger aria-label="Fiscal year start month"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <SelectItem key={m} value={String(m)}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex gap-2">
            {step === 2 && <Button type="button" variant="outline" disabled={loading} onClick={() => setStep(1)}>Back</Button>}
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading ? "Creating..." : step === 1 ? "Continue" : "Create company"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
