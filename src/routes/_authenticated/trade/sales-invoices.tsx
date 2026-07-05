import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/sales-invoices")({
  component: () => <TradeDocListPage docType="sales_invoice" />,
});
