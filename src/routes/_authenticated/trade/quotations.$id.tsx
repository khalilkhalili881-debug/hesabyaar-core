import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/quotations/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/quotations/$id" });
    return <TradeDocEditor docType="sales_quotation" id={id} />;
  },
});
