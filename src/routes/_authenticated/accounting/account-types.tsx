import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/accounting/account-types")({
  head: () => pageHead("Accounting \u00b7 Account Types | eKhata", "Accounting \u00b7 Account Types in eKhata: manage your business finances and daily operations."),

  component: AccountTypesPage,
});

const TYPES = [
  { class: "asset", group: "Assets", normal: "Debit", desc: "Resources owned by the business" },
  { class: "current_asset", group: "Assets", normal: "Debit", desc: "Convertible to cash within 12 months" },
  { class: "non_current_asset", group: "Assets", normal: "Debit", desc: "Long-term and fixed assets" },
  { class: "liability", group: "Liabilities", normal: "Credit", desc: "Obligations owed to others" },
  { class: "current_liability", group: "Liabilities", normal: "Credit", desc: "Due within 12 months" },
  { class: "long_term_liability", group: "Liabilities", normal: "Credit", desc: "Due beyond 12 months" },
  { class: "equity", group: "Equity", normal: "Credit", desc: "Owner's stake in the business" },
  { class: "revenue", group: "Income", normal: "Credit", desc: "Income from primary activities" },
  { class: "cogs", group: "Expenses", normal: "Debit", desc: "Cost of goods sold" },
  { class: "operating_expense", group: "Expenses", normal: "Debit", desc: "Day-to-day operating costs" },
  { class: "other_income", group: "Income", normal: "Credit", desc: "Income from non-primary activities" },
  { class: "other_expense", group: "Expenses", normal: "Debit", desc: "Non-operating expenses" },
  { class: "tax", group: "Liabilities", normal: "Credit", desc: "Tax payable accounts" },
  { class: "contra", group: "Adjustments", normal: "Debit", desc: "Reductions to other accounts" },
];

function AccountTypesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Account Types</h1>
        <p className="text-sm text-muted-foreground">
          System-defined IFRS account classes used across the Chart of Accounts.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TYPES.map((t) => (
          <Card key={t.class}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="font-mono text-sm">{t.class}</span>
                <Badge variant={t.normal === "Debit" ? "default" : "secondary"}>{t.normal}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium">{t.group}</div>
              <p className="text-xs text-muted-foreground mt-1">{t.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
