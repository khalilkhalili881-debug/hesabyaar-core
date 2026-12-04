/** Stable keys for queued offline writes. Never rename: stored on devices. */
export const OUTBOX_KEYS = {
  trade: "trade.saveTradeDoc",
  journal: "accounting.createJournal",
  recurringJournal: "accounting.createRecurringJournal",
  recurringUpdate: "accounting.updateRecurringJournal",
  treasury: "treasury.saveTreasuryTxn",
  allocations: "treasury.saveAllocations",
  cheque: "treasury.saveCheque",
  stock: "inventory.createStockTxn",
} as const;
export const OUTBOX_TRADE_SAVE = OUTBOX_KEYS.trade;
