import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { PartnerDirectoryPage } from "@/components/crm/PartnerDirectoryPage";

export const Route = createFileRoute("/_authenticated/sales/customers/")({
  head: () => pageHead("Sales \u00b7 Customers | eKhata", "Sales \u00b7 Customers in eKhata: manage your business finances and daily operations."),

  component: () => <PartnerDirectoryPage kind="customer" />,
});
