import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { PartnerProfilePage } from "@/components/crm/PartnerProfilePage";

export const Route = createFileRoute("/_authenticated/sales/customers/$id")({
  head: () => pageHead("Sales \u00b7 Customers \u00b7 Details | eKhata", "Sales \u00b7 Customers \u00b7 Details in eKhata: manage your business finances and daily operations."),

  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  return <PartnerProfilePage kind="customer" id={id} />;
}
