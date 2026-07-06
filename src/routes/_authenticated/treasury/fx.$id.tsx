import { createFileRoute, useParams } from "@tanstack/react-router";
import { TreasuryTxnEditor } from "@/components/treasury/TreasuryTxnEditor";
export const Route = createFileRoute("/_authenticated/treasury/fx/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/treasury/fx/$id" });
    return <TreasuryTxnEditor kind="fx" id={id} />;
  },
});
