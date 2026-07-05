import { createFileRoute } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/debit-notes/new")({
  component: () => <TradeDocEditor docType="debit_note" />,
});
