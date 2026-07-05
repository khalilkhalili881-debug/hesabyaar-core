import { createFileRoute } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/goods-receipts/new")({
  component: () => <TradeDocEditor docType="goods_receipt" />,
});
