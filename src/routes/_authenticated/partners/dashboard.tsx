import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Users, Star, ShieldAlert, CircleDollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useActiveCompany } from "@/lib/active-company";
import { partnersDashboard } from "@/lib/partners/partners.functions";
import { PARTNER_TYPES } from "@/lib/partners/hooks";

export const Route = createFileRoute("/_authenticated/partners/dashboard")({
  head: () => pageHead("Partners \u00b7 Dashboard | eKhata", "Partners \u00b7 Dashboard in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const fn = useServerFn(partnersDashboard);
  const { data } = useQuery({
    queryKey: ["partners-dashboard", companyId], enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId! } }),
  });

  const stats = data ?? { total: 0, active: 0, blocked: 0, vip: 0, byType: {}, totalCredit: 0, totalPoints: 0 };
  const labelFor = (v: string) => PARTNER_TYPES.find((t) => t.value === v)?.label ?? v;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Partners Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of all business partners across your company.</p>
        </div>
        <Link to="/partners"><Button variant="outline" size="sm">All Partners</Button></Link>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        <Stat icon={<Users className="h-4 w-4" />} label="Total Partners" value={stats.total} />
        <Stat icon={<Star className="h-4 w-4 text-amber-500" />} label="VIP" value={stats.vip} />
        <Stat icon={<ShieldAlert className="h-4 w-4 text-rose-500" />} label="Blocked" value={stats.blocked} />
        <Stat icon={<CircleDollarSign className="h-4 w-4 text-emerald-500" />} label="Total Credit Limit" value={Number(stats.totalCredit).toFixed(2)} />
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">By Type</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {Object.entries(stats.byType).map(([k, v]) => (
              <div key={k} className="rounded-md border bg-muted/30 p-3">
                <div className="text-xs text-muted-foreground">{labelFor(k)}</div>
                <div className="text-2xl font-semibold">{v as number}</div>
              </div>
            ))}
            {Object.keys(stats.byType).length === 0 && (
              <div className="text-sm text-muted-foreground">No partners yet.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between pt-6">
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-2xl font-semibold">{value}</div>
        </div>
        <div className="rounded-md bg-muted p-2">{icon}</div>
      </CardContent>
    </Card>
  );
}
