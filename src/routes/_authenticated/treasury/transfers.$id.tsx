import { createFileRoute, useParams } from "@tanstack/react-router";
import { TreasuryTxnEditor } from "@/components/treasury/TreasuryTxnEditor";
export const Route = createFileRoute("/_authenticated/treasury/transfers/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/treasury/transfers/$id" });
    return <TreasuryTxnEditor kind="transfer" id={id} />;
  },
});
