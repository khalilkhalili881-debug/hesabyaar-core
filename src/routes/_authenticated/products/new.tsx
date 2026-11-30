import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductForm } from "@/components/products/ProductForm";
import { useActiveCompany } from "@/lib/active-company";
import { createProduct } from "@/lib/products/products.functions";

export const Route = createFileRoute("/_authenticated/products/new")({
  head: () => pageHead("Products \u00b7 New | eKhata", "Products \u00b7 New in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const nav = useNavigate();
  const createFn = useServerFn(createProduct);
  const m = useMutation({
    mutationFn: (values: Record<string, unknown>) => createFn({ data: { companyId: companyId!, values } }),
    onSuccess: (row) => { toast.success("Product created"); nav({ to: "/products/$id", params: { id: (row as { id: string }).id } }); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New Product</h1>
        <p className="text-sm text-muted-foreground">Add a new product to your catalog.</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Details</CardTitle></CardHeader>
        <CardContent>
          <ProductForm submitting={m.isPending} onSubmit={(v) => m.mutate(v)} submitLabel="Create Product" />
        </CardContent>
      </Card>
    </div>
  );
}
