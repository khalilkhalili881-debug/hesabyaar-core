import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/purchase-invoices/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/purchase-invoices/$id" });
    return <TradeDocEditor docType="purchase_invoice" id={id} />;
  },
});
