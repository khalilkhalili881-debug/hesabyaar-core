import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/sales-invoices/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/sales-invoices/$id" });
    return <TradeDocEditor docType="sales_invoice" id={id} />;
  },
});
