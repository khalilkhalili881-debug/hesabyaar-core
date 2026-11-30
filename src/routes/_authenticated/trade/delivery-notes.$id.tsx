import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/delivery-notes/$id")({
  head: () => pageHead("Sales & Purchasing \u00b7 Delivery Notes \u00b7 Details | eKhata", "Sales & Purchasing \u00b7 Delivery Notes \u00b7 Details in eKhata: manage your business finances and daily operations."),

  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/delivery-notes/$id" });
    return <TradeDocEditor docType="delivery_note" id={id} />;
  },
});
