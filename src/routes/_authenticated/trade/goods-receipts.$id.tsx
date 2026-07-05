import { createFileRoute, useParams } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/goods-receipts/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/trade/goods-receipts/$id" });
    return <TradeDocEditor docType="goods_receipt" id={id} />;
  },
});
