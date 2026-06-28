import { createFileRoute, Link } from "@tanstack/react-router";
import { useActiveCompany } from "@/lib/active-company";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ListTree, Calendar, CircleDollarSign, Settings } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const { company, role } = useActiveCompany();
  const tiles = [
    { to: "/accounting/chart-of-accounts", icon: ListTree, label: "Chart of Accounts" },
    { to: "/accounting/fiscal-years", icon: Calendar, label: "Fiscal Years" },
    { to: "/accounting/currencies", icon: CircleDollarSign, label: "Currencies" },
    { to: "/accounting/settings", icon: Settings, label: "Settings" },
  ] as const;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          {company ? `${company.name} · ${role}` : "Loading..."}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to}>
            <Card className="transition-colors hover:bg-accent">
              <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                <t.icon className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">{t.label}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Manage</CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
