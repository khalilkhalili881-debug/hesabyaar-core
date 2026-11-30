import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Card, CardContent } from "@/components/ui/card";
import { useActiveCompany } from "@/lib/active-company";
import { productDashboard } from "@/lib/products/products.functions";
import { Package, PackageCheck, PackageX, Star, FileEdit } from "lucide-react";

export const Route = createFileRoute("/_authenticated/products/dashboard")({
  head: () => pageHead("Products \u00b7 Dashboard | eKhata", "Products \u00b7 Dashboard in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const fn = useServerFn(productDashboard);
  const { data } = useQuery({
    queryKey: ["product-dashboard", companyId], enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId! } }),
  });

  const stats = [
    { label: "Total", value: data?.total ?? 0, icon: Package, tone: "text-primary" },
    { label: "Active", value: data?.active ?? 0, icon: PackageCheck, tone: "text-emerald-600" },
    { label: "Draft", value: data?.draft ?? 0, icon: FileEdit, tone: "text-amber-600" },
    { label: "Featured", value: data?.featured ?? 0, icon: Star, tone: "text-yellow-600" },
    { label: "Archived", value: data?.archived ?? 0, icon: PackageX, tone: "text-rose-600" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Product Dashboard</h1>
        <p className="text-sm text-muted-foreground">Snapshot of your catalog.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-3 p-4">
              <s.icon className={`h-8 w-8 ${s.tone}`} />
              <div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
                <div className="text-2xl font-semibold">{s.value}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-4">
          <div className="mb-2 text-sm font-medium">By Product Type</div>
          <div className="space-y-1 text-sm">
            {Object.entries(data?.byType ?? {}).length === 0 ? (
              <div className="text-muted-foreground">No products yet.</div>
            ) : Object.entries(data?.byType ?? {}).map(([k, v]) => (
              <div key={k} className="flex justify-between border-b py-1 last:border-b-0">
                <span className="capitalize">{k}</span>
                <span className="font-mono">{v}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
