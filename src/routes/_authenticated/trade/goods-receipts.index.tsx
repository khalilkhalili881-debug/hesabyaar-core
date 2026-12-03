import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/goods-receipts/")({
  head: () => pageHead("Sales & Purchasing \u00b7 Goods Receipts | eKhata", "Sales & Purchasing \u00b7 Goods Receipts in eKhata: manage your business finances and daily operations."),

  component: () => <TradeDocListPage docType="goods_receipt" />,
});
