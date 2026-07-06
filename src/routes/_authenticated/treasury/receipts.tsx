import { createFileRoute } from "@tanstack/react-router";
import { TreasuryTxnListPage } from "@/components/treasury/TreasuryTxnListPage";
export const Route = createFileRoute("/_authenticated/treasury/receipts")({
  component: () => <TreasuryTxnListPage kind="receipt" />,
});
