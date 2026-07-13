import { createFileRoute } from "@tanstack/react-router";
import { PartnerDirectoryPage } from "@/components/crm/PartnerDirectoryPage";

export const Route = createFileRoute("/_authenticated/sales/customers/")({
  component: () => <PartnerDirectoryPage kind="customer" />,
});
