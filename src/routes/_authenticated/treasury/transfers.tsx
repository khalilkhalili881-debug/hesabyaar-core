import { createFileRoute } from "@tanstack/react-router";
import { TreasuryTxnListPage } from "@/components/treasury/TreasuryTxnListPage";
export const Route = createFileRoute("/_authenticated/treasury/transfers")({
  component: () => <TreasuryTxnListPage kind="transfer" />,
});
