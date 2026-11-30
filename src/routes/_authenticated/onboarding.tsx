import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => pageHead("Onboarding | eKhata", "Onboarding in eKhata: manage your business finances and daily operations."),

  component: Onboarding,
});

const BUSINESS_TYPES = [
  "retail","wholesale","restaurant","construction","manufacturing","clothing","pharmacy","services","other",
] as const;

const CURRENCIES = ["USD","EUR","GBP","SAR","AED","PKR","INR","TRY","EGP","IQD","IRR"];

function Onboarding() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [businessType, setBusinessType] = useState<(typeof BUSINESS_TYPES)[number]>("services");
  const [currency, setCurrency] = useState("USD");
  const [fyMonth, setFyMonth] = useState(1);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("companies").insert({
      name,
      legal_name: legalName || null,
      business_type: businessType,
      base_currency_code: currency,
      fiscal_year_start_month: fyMonth,
      created_by: u.user.id,
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Company created");
    await qc.invalidateQueries({ queryKey: ["my-companies"] });
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="mx-auto max-w-2xl py-8">
      <div className="rounded-lg border bg-background p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Create your company</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          We'll set up your chart of accounts, fiscal year, and base currency.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <Label>Company name</Label>
            <Input required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label>Legal name (optional)</Label>
            <Input value={legalName} onChange={(e) => setLegalName(e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Business type</Label>
              <Select value={businessType} onValueChange={(v) => setBusinessType(v as never)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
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
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Fiscal year start month</Label>
              <Select value={String(fyMonth)} onValueChange={(v) => setFyMonth(Number(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <SelectItem key={m} value={String(m)}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button type="submit" disabled={loading} className="w-full sm:w-auto">
            {loading ? "Creating..." : "Create company"}
          </Button>
        </form>
      </div>
    </div>
  );
}
