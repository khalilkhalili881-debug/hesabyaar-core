import { createFileRoute } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/delivery-notes/new")({
  component: () => <TradeDocEditor docType="delivery_note" />,
});
