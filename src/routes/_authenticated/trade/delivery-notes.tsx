import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/delivery-notes")({
  component: () => <TradeDocListPage docType="delivery_note" />,
});
