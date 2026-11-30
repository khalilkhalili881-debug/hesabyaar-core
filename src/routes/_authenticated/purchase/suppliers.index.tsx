import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { PartnerDirectoryPage } from "@/components/crm/PartnerDirectoryPage";

export const Route = createFileRoute("/_authenticated/purchase/suppliers/")({
  head: () => pageHead("Purchase \u00b7 Suppliers | eKhata", "Purchase \u00b7 Suppliers in eKhata: manage your business finances and daily operations."),

  component: () => <PartnerDirectoryPage kind="supplier" />,
});
