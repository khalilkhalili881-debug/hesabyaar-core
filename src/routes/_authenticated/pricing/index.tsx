import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tag, Percent, Ticket, Layers, Landmark, ShieldCheck, History, CheckSquare, Calculator, Megaphone,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/pricing/")({
  head: () => pageHead("Pricing | eKhata", "Pricing in eKhata: manage your business finances and daily operations."),
 component: PricingHome });

const TILES = [
  { to: "/master-data/price-lists", icon: Tag, label: "Price Lists", desc: "Retail, wholesale, dealer, VIP..." },
  { to: "/pricing/price-rules", icon: Percent, label: "Price Rules", desc: "Markup, markdown, tier, time-based" },
  { to: "/pricing/campaigns", icon: Megaphone, label: "Campaigns", desc: "Marketing campaign windows" },
  { to: "/pricing/promotions", icon: Ticket, label: "Promotions", desc: "Auto, manual & coupon promotions" },
  { to: "/pricing/discount-rules", icon: Percent, label: "Discount Rules", desc: "Line, invoice, tier, BXGY" },
  { to: "/pricing/coupons", icon: Ticket, label: "Coupons", desc: "Single/multi-use with limits" },
  { to: "/pricing/tax-groups", icon: Layers, label: "Tax Groups", desc: "Combined tax stacks" },
  { to: "/pricing/tax-jurisdictions", icon: Landmark, label: "Tax Jurisdictions", desc: "Country, state, city" },
  { to: "/pricing/tax-exemptions", icon: ShieldCheck, label: "Tax Exemptions", desc: "Certificate-based" },
  { to: "/pricing/approvals", icon: CheckSquare, label: "Price Approvals", desc: "Above-threshold changes" },
  { to: "/pricing/history", icon: History, label: "Price History", desc: "Audit trail" },
  { to: "/pricing/evaluator", icon: Calculator, label: "Price Evaluator", desc: "Try the pricing engine" },
] as const;

function PricingHome() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Pricing, Discounts & Tax</h1>
        <p className="text-sm text-muted-foreground">
          Shared engine for Sales, Purchases, POS, Inventory, CRM and E-Commerce.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TILES.map((t) => (
          <Link key={t.to} to={t.to}>
            <Card className="hover:border-primary transition-colors">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <t.icon className="h-4 w-4 text-primary" />
                  {t.label}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">{t.desc}</CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
