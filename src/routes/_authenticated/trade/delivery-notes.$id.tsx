import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/delivery-notes/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/delivery-notes/$id" });
    return <TradeDocEditor docType="delivery_note" id={id} />;
  },
});
