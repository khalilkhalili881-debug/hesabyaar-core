import { createFileRoute } from "@tanstack/react-router";
import { PartnerProfilePage } from "@/components/crm/PartnerProfilePage";

export const Route = createFileRoute("/_authenticated/purchase/suppliers/$id")({
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  return <PartnerProfilePage kind="supplier" id={id} />;
}
