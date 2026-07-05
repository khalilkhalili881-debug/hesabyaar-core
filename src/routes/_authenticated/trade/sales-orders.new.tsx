import { createFileRoute } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/sales-orders/new")({
  component: () => <TradeDocEditor docType="sales_order" />,
});
