import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/purchase-invoices/$id")({
  head: () => pageHead("Sales & Purchasing \u00b7 Purchase Invoices \u00b7 Details | eKhata", "Sales & Purchasing \u00b7 Purchase Invoices \u00b7 Details in eKhata: manage your business finances and daily operations."),

  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/purchase-invoices/$id" });
    return <TradeDocEditor docType="purchase_invoice" id={id} />;
  },
});
