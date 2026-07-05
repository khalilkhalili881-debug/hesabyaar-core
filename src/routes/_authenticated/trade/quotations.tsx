import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/quotations")({
  component: () => <TradeDocListPage docType="sales_quotation" />,
});
