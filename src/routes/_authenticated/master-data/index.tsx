import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Ruler, Boxes, Tag, Palette, Shirt, Layers, Building2, Truck, Receipt,
  CreditCard, ListChecks, BadgePercent, Warehouse, MapPin, Network,
  Briefcase, FolderKanban, Settings2, Globe2,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/master-data/")({
  head: () => pageHead("Master Data | eKhata", "Master Data in eKhata: manage your business finances and daily operations."),

  component: MasterDataDashboard,
});

type Item = { to: string; label: string; icon: typeof Ruler; group: string; desc?: string };

const ITEMS: Item[] = [
  { group: "Geo", to: "/master-data/countries", label: "Countries", icon: Globe2 },

  { group: "Measurement", to: "/master-data/measurement-categories", label: "Measurement Categories", icon: Ruler },
  { group: "Measurement", to: "/master-data/units-of-measure", label: "Units of Measure", icon: Boxes },

  { group: "Products", to: "/master-data/product-categories", label: "Product Categories", icon: Layers },
  { group: "Products", to: "/master-data/product-subcategories", label: "Product Subcategories", icon: Layers },
  { group: "Products", to: "/master-data/brands", label: "Brands", icon: Tag },
  { group: "Products", to: "/master-data/manufacturers", label: "Manufacturers", icon: Building2 },
  { group: "Products", to: "/master-data/colors", label: "Colors", icon: Palette },
  { group: "Products", to: "/master-data/sizes", label: "Sizes", icon: Shirt },
  { group: "Products", to: "/master-data/tags", label: "Tags", icon: Tag },

  { group: "Tax", to: "/master-data/tax-categories", label: "Tax Categories", icon: Receipt },
  { group: "Tax", to: "/master-data/tax-rates", label: "Tax Rates", icon: Receipt },

  { group: "Commerce", to: "/master-data/payment-terms", label: "Payment Terms", icon: ListChecks },
  { group: "Commerce", to: "/master-data/payment-methods", label: "Payment Methods", icon: CreditCard },
  { group: "Commerce", to: "/master-data/shipping-methods", label: "Shipping Methods", icon: Truck },
  { group: "Commerce", to: "/master-data/price-lists", label: "Price Lists", icon: BadgePercent },
  { group: "Commerce", to: "/master-data/discount-groups", label: "Discount Groups", icon: BadgePercent },

  { group: "Partners", to: "/master-data/expense-categories", label: "Expense Categories", icon: ListChecks },
  { group: "Partners", to: "/master-data/income-categories", label: "Income Categories", icon: ListChecks },
  { group: "Partners", to: "/master-data/supplier-categories", label: "Supplier Categories", icon: ListChecks },
  { group: "Partners", to: "/master-data/customer-categories", label: "Customer Categories", icon: ListChecks },

  { group: "Org", to: "/master-data/warehouses", label: "Warehouses", icon: Warehouse },
  { group: "Org", to: "/master-data/warehouse-locations", label: "Warehouse Locations", icon: MapPin },
  { group: "Org", to: "/master-data/departments", label: "Departments", icon: Network },
  { group: "Org", to: "/master-data/cost-centers", label: "Cost Centers", icon: Briefcase },
  { group: "Org", to: "/master-data/projects", label: "Projects", icon: FolderKanban },

  { group: "Advanced", to: "/master-data/custom-fields", label: "Custom Fields", icon: Settings2 },
];

function MasterDataDashboard() {
  const groups = Array.from(new Set(ITEMS.map((i) => i.group)));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Master Data</h1>
        <p className="text-sm text-muted-foreground">
          Central, reusable reference data used by every module.
        </p>
      </div>
      {groups.map((g) => (
        <div key={g} className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{g}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {ITEMS.filter((i) => i.group === g).map((i) => (
              <Link key={i.to} to={i.to}>
                <Card className="hover:bg-accent transition-colors">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <i.icon className="h-4 w-4 text-muted-foreground" />
                      {i.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">Manage</CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
