import { createFileRoute } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/sales-invoices/new")({
  component: () => <TradeDocEditor docType="sales_invoice" />,
});
