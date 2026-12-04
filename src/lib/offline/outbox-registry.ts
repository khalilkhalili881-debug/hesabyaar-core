/** Registers which writes can be replayed from the offline outbox. */
import { saveTradeDoc } from "@/lib/trade/trade.functions";
import { createJournal } from "@/lib/accounting/journal-entries.functions";
import { createRecurringJournal, updateRecurringJournal } from "@/lib/accounting/recurring-journals.functions";
import { saveTreasuryTxn, saveAllocations } from "@/lib/treasury/treasury.functions";
import { saveCheque } from "@/lib/treasury/cheques.functions";
import { createStockTxn } from "@/lib/inventory/stock.functions";
import { outbox } from "./outbox";
import { OUTBOX_KEYS } from "./outbox-keys";

export * from "./outbox-keys";

outbox.register(OUTBOX_KEYS.trade, (data) => saveTradeDoc({ data: data as never }));
outbox.register(OUTBOX_KEYS.journal, (data) => createJournal({ data: data as never }));
outbox.register(OUTBOX_KEYS.recurringJournal, (data) => createRecurringJournal({ data: data as never }));
outbox.register(OUTBOX_KEYS.recurringUpdate, (data) => updateRecurringJournal({ data: data as never }));
outbox.register(OUTBOX_KEYS.treasury, (data) => saveTreasuryTxn({ data: data as never }));
outbox.register(OUTBOX_KEYS.allocations, (data) => saveAllocations({ data: data as never }));
outbox.register(OUTBOX_KEYS.cheque, (data) => saveCheque({ data: data as never }));
outbox.register(OUTBOX_KEYS.stock, (data) => createStockTxn({ data: data as never }));
