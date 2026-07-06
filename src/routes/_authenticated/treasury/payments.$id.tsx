import { createFileRoute, useParams } from "@tanstack/react-router";
import { TreasuryTxnEditor } from "@/components/treasury/TreasuryTxnEditor";
export const Route = createFileRoute("/_authenticated/treasury/payments/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/treasury/payments/$id" });
    return <TreasuryTxnEditor kind="payment" id={id} />;
  },
});
