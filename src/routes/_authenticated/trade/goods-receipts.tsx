import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/goods-receipts")({
  component: () => <TradeDocListPage docType="goods_receipt" />,
});
