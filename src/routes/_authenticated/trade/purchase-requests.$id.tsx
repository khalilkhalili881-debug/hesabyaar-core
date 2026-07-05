import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/purchase-requests/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/purchase-requests/$id" });
    return <TradeDocEditor docType="purchase_request" id={id} />;
  },
});
