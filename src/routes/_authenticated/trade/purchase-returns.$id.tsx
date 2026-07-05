import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/purchase-returns/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/purchase-returns/$id" });
    return <TradeDocEditor docType="purchase_return" id={id} />;
  },
});
