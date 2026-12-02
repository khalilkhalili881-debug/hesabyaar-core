/** Registers which writes can be replayed from the offline outbox. */
import { saveTradeDoc } from "@/lib/trade/trade.functions";
import { outbox } from "./outbox";

export const OUTBOX_TRADE_SAVE = "trade.saveTradeDoc";

outbox.register(OUTBOX_TRADE_SAVE, (data) =>
  saveTradeDoc({ data: data as never }),
);
