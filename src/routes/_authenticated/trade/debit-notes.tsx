import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/debit-notes")({
  component: () => <TradeDocListPage docType="debit_note" />,
});
