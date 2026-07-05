import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/purchase-orders/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/purchase-orders/$id" });
    return <TradeDocEditor docType="purchase_order" id={id} />;
  },
});
