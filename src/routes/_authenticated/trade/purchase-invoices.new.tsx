import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/purchase-invoices/new")({
  head: () => pageHead("Sales & Purchasing \u00b7 Purchase Invoices \u00b7 New | eKhata", "Sales & Purchasing \u00b7 Purchase Invoices \u00b7 New in eKhata: manage your business finances and daily operations."),

  component: () => <TradeDocEditor docType="purchase_invoice" />,
});
