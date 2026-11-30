import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { PartnerProfilePage } from "@/components/crm/PartnerProfilePage";

export const Route = createFileRoute("/_authenticated/purchase/suppliers/$id")({
  head: () => pageHead("Purchase \u00b7 Suppliers \u00b7 Details | eKhata", "Purchase \u00b7 Suppliers \u00b7 Details in eKhata: manage your business finances and daily operations."),

  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  return <PartnerProfilePage kind="supplier" id={id} />;
}
