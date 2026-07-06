import { createFileRoute, useParams } from "@tanstack/react-router";
import { TreasuryTxnEditor } from "@/components/treasury/TreasuryTxnEditor";
export const Route = createFileRoute("/_authenticated/treasury/receipts/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/treasury/receipts/$id" });
    return <TreasuryTxnEditor kind="receipt" id={id} />;
  },
});
