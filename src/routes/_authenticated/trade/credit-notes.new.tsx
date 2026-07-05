import { createFileRoute } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/credit-notes/new")({
  component: () => <TradeDocEditor docType="credit_note" />,
});
