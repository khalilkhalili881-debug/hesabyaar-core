import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/sales-returns/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/sales-returns/$id" });
    return <TradeDocEditor docType="sales_return" id={id} />;
  },
});
