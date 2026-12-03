import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/quotations/")({
  head: () => pageHead("Sales & Purchasing \u00b7 Quotations | eKhata", "Sales & Purchasing \u00b7 Quotations in eKhata: manage your business finances and daily operations."),

  component: () => <TradeDocListPage docType="sales_quotation" />,
});
