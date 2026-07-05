import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/debit-notes/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/debit-notes/$id" });
    return <TradeDocEditor docType="debit_note" id={id} />;
  },
});
