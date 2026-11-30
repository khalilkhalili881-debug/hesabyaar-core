import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PartnerForm } from "@/components/partners/PartnerForm";
import { useActiveCompany } from "@/lib/active-company";
import { createPartner } from "@/lib/partners/partners.functions";

export const Route = createFileRoute("/_authenticated/partners/new")({
  head: () => pageHead("Partners \u00b7 New | eKhata", "Partners \u00b7 New in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const nav = useNavigate();
  const createFn = useServerFn(createPartner);
  const m = useMutation({
    mutationFn: (values: Record<string, unknown>) => createFn({ data: { companyId: companyId!, values } }),
    onSuccess: (row) => { toast.success("Partner created"); nav({ to: "/partners/$id", params: { id: (row as { id: string }).id } }); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New Business Partner</h1>
        <p className="text-sm text-muted-foreground">Add a customer, supplier, employee, or any business contact.</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Details</CardTitle></CardHeader>
        <CardContent>
          <PartnerForm submitting={m.isPending} onSubmit={(v) => m.mutate(v)} submitLabel="Create Partner" />
        </CardContent>
      </Card>
    </div>
  );
}
