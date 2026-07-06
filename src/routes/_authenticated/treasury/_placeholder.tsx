import { createFileRoute, useParams } from "@tanstack/react-router";
import { TreasuryTxnListPage } from "@/components/treasury/TreasuryTxnListPage";
import { TreasuryTxnEditor } from "@/components/treasury/TreasuryTxnEditor";

export const ReceiptsList = createFileRoute("/_authenticated/treasury/receipts")({
  component: () => <TreasuryTxnListPage kind="receipt" />,
});
export const ReceiptsNew = createFileRoute("/_authenticated/treasury/receipts/new")({
  component: () => <TreasuryTxnEditor kind="receipt" />,
});
export const ReceiptsDetail = createFileRoute("/_authenticated/treasury/receipts/$id")({
  component: () => {
    const { id } = useParams({ from: "/_authenticated/treasury/receipts/$id" });
    return <TreasuryTxnEditor kind="receipt" id={id} />;
  },
});
