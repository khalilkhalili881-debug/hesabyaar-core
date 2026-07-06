// Treasury module doc-type registry.
export type TreasuryKind = "receipt" | "payment" | "transfer" | "fx";

export const TREASURY_DOC_TYPES = [
  "cash_receipt", "cash_payment", "bank_receipt", "bank_payment",
  "cash_transfer", "bank_transfer", "cash_to_bank", "bank_to_cash", "fx_exchange",
  "petty_cash_expense", "petty_cash_topup", "cash_adjustment",
] as const;
export type TreasuryDocType = typeof TREASURY_DOC_TYPES[number];

export const TREASURY_KINDS: Record<TreasuryKind, {
  label: string; plural: string; route: string;
  docTypes: TreasuryDocType[];
  defaultDocType: TreasuryDocType;
  hasPartner: boolean;
  hasToAccount: boolean;
}> = {
  receipt: {
    label: "Receipt", plural: "Receipts", route: "/treasury/receipts",
    docTypes: ["cash_receipt", "bank_receipt"], defaultDocType: "cash_receipt",
    hasPartner: true, hasToAccount: false,
  },
  payment: {
    label: "Payment", plural: "Payments", route: "/treasury/payments",
    docTypes: ["cash_payment", "bank_payment", "petty_cash_expense"], defaultDocType: "cash_payment",
    hasPartner: true, hasToAccount: false,
  },
  transfer: {
    label: "Transfer", plural: "Transfers", route: "/treasury/transfers",
    docTypes: ["cash_transfer", "bank_transfer", "cash_to_bank", "bank_to_cash", "petty_cash_topup"],
    defaultDocType: "bank_transfer",
    hasPartner: false, hasToAccount: true,
  },
  fx: {
    label: "Currency Exchange", plural: "Currency Exchanges", route: "/treasury/fx",
    docTypes: ["fx_exchange"], defaultDocType: "fx_exchange",
    hasPartner: false, hasToAccount: true,
  },
};

export const DOC_TYPE_LABELS: Record<TreasuryDocType, string> = {
  cash_receipt: "Cash Receipt",
  cash_payment: "Cash Payment",
  bank_receipt: "Bank Receipt",
  bank_payment: "Bank Payment",
  cash_transfer: "Cash → Cash",
  bank_transfer: "Bank → Bank",
  cash_to_bank: "Cash → Bank",
  bank_to_cash: "Bank → Cash",
  fx_exchange: "Currency Exchange",
  petty_cash_expense: "Petty Cash Expense",
  petty_cash_topup: "Petty Cash Top-up",
  cash_adjustment: "Cash Adjustment",
};

export const POSTING_RULE_FOR: Record<TreasuryDocType, string> = {
  cash_receipt: "TREASURY_CASH_RECEIPT",
  cash_payment: "TREASURY_CASH_PAYMENT",
  bank_receipt: "TREASURY_BANK_RECEIPT",
  bank_payment: "TREASURY_BANK_PAYMENT",
  cash_transfer: "TREASURY_TRANSFER",
  bank_transfer: "TREASURY_TRANSFER",
  cash_to_bank: "TREASURY_TRANSFER",
  bank_to_cash: "TREASURY_TRANSFER",
  fx_exchange: "TREASURY_FX_EXCHANGE",
  petty_cash_expense: "TREASURY_CASH_PAYMENT",
  petty_cash_topup: "TREASURY_TRANSFER",
  cash_adjustment: "TREASURY_CASH_PAYMENT",
};

export const VOUCHER_FOR: Record<TreasuryDocType, string> = {
  cash_receipt: "cash_receipt",
  cash_payment: "cash_payment",
  bank_receipt: "bank_receipt",
  bank_payment: "bank_payment",
  cash_transfer: "general_journal",
  bank_transfer: "general_journal",
  cash_to_bank: "general_journal",
  bank_to_cash: "general_journal",
  fx_exchange: "general_journal",
  petty_cash_expense: "cash_payment",
  petty_cash_topup: "general_journal",
  cash_adjustment: "adjustment",
};

export const TREASURY_STATUS_COLOR: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  posted: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
  cancelled: "bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-100",
};

export const CHEQUE_STATUS_COLOR: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
  deposited: "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-100",
  cleared: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
  bounced: "bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-100",
  cancelled: "bg-muted text-muted-foreground",
  returned: "bg-slate-200 text-slate-800",
};
