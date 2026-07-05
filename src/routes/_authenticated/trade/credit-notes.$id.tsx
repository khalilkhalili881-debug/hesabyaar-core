import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/credit-notes/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/credit-notes/$id" });
    return <TradeDocEditor docType="credit_note" id={id} />;
  },
});
