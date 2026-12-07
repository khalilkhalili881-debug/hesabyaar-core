import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useActiveCompany } from "@/lib/active-company";
import { createCompanyFromSetup } from "@/lib/auth/company-setup";
import { CompanyDetailsFields } from "@/components/company/CompanyDetailsFields";
import { emptyCompanyDetails } from "@/lib/company/profile";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => pageHead("Onboarding | eKhata", "Onboarding in eKhata: manage your business finances and daily operations."),

  component: Onboarding,
});

function Onboarding() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { setCompanyId } = useActiveCompany();
  const saving = useRef(false);
  const [step, setStep] = useState(1);
  const [details, setDetails] = useState(emptyCompanyDetails);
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
      const company = await createCompanyFromSetup(details);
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
          <div hidden={step !== 1}><CompanyDetailsFields section="identity" value={details} onChange={setDetails} disabled={loading} /></div>
          <div hidden={step !== 2}><CompanyDetailsFields section="financial" value={details} onChange={setDetails} disabled={loading} /></div>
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
