import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/sales-invoices/$id")({
  head: () => pageHead("Sales & Purchasing \u00b7 Sales Invoices \u00b7 Details | eKhata", "Sales & Purchasing \u00b7 Sales Invoices \u00b7 Details in eKhata: manage your business finances and daily operations."),

  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/sales-invoices/$id" });
    return <TradeDocEditor docType="sales_invoice" id={id} />;
  },
});
