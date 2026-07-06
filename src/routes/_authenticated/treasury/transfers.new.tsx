import { createFileRoute } from "@tanstack/react-router";
import { TreasuryTxnEditor } from "@/components/treasury/TreasuryTxnEditor";
export const Route = createFileRoute("/_authenticated/treasury/transfers/new")({
  component: () => <TreasuryTxnEditor kind="transfer" />,
});
