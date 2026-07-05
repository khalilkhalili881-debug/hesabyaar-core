// Trade module document registry. Keys are stable and match trade_doc_type enum.
export const TRADE_DOCS = {
  sales_quotation: {
    label: "Quotation", plural: "Quotations", side: "sales" as const,
    headerTable: "sales_quotations", itemTable: "sales_quotation_items",
    hasItems: true, hasTotals: true, hasStockPosting: false, invoicePostRule: null,
    route: "/trade/quotations",
  },
  sales_order: {
    label: "Sales Order", plural: "Sales Orders", side: "sales" as const,
    headerTable: "sales_orders", itemTable: "sales_order_items",
    hasItems: true, hasTotals: true, hasStockPosting: false, invoicePostRule: null,
    route: "/trade/sales-orders",
  },
  delivery_note: {
    label: "Delivery Note", plural: "Delivery Notes", side: "sales" as const,
    headerTable: "delivery_notes", itemTable: "delivery_note_items",
    hasItems: true, hasTotals: false, hasStockPosting: true, stockTxnType: "sales_issue" as const,
    invoicePostRule: null,
    route: "/trade/delivery-notes",
  },
  sales_invoice: {
    label: "Sales Invoice", plural: "Sales Invoices", side: "sales" as const,
    headerTable: "sales_invoices", itemTable: "sales_invoice_items",
    hasItems: true, hasTotals: true, hasStockPosting: false, invoicePostRule: "TRADE_SALES_INVOICE" as const,
    route: "/trade/sales-invoices",
  },
  sales_return: {
    label: "Sales Return", plural: "Sales Returns", side: "sales" as const,
    headerTable: "sales_returns", itemTable: "sales_return_items",
    hasItems: true, hasTotals: true, hasStockPosting: true, stockTxnType: "sales_return" as const,
    invoicePostRule: "TRADE_SALES_RETURN" as const,
    route: "/trade/sales-returns",
  },
  credit_note: {
    label: "Credit Note", plural: "Credit Notes", side: "sales" as const,
    headerTable: "credit_notes", itemTable: null,
    hasItems: false, hasTotals: true, hasStockPosting: false, invoicePostRule: "TRADE_CREDIT_NOTE" as const,
    route: "/trade/credit-notes",
  },
  purchase_request: {
    label: "Purchase Request", plural: "Purchase Requests", side: "purchase" as const,
    headerTable: "purchase_requests", itemTable: "purchase_request_items",
    hasItems: true, hasTotals: false, hasStockPosting: false, invoicePostRule: null,
    route: "/trade/purchase-requests",
  },
  purchase_order: {
    label: "Purchase Order", plural: "Purchase Orders", side: "purchase" as const,
    headerTable: "purchase_orders", itemTable: "purchase_order_items",
    hasItems: true, hasTotals: true, hasStockPosting: false, invoicePostRule: null,
    route: "/trade/purchase-orders",
  },
  goods_receipt: {
    label: "Goods Receipt", plural: "Goods Receipts", side: "purchase" as const,
    headerTable: "goods_receipts", itemTable: "goods_receipt_items",
    hasItems: true, hasTotals: false, hasStockPosting: true, stockTxnType: "purchase_receipt" as const,
    invoicePostRule: null,
    route: "/trade/goods-receipts",
  },
  purchase_invoice: {
    label: "Purchase Invoice", plural: "Purchase Invoices", side: "purchase" as const,
    headerTable: "purchase_invoices", itemTable: "purchase_invoice_items",
    hasItems: true, hasTotals: true, hasStockPosting: false, invoicePostRule: "TRADE_PURCHASE_INVOICE" as const,
    route: "/trade/purchase-invoices",
  },
  purchase_return: {
    label: "Purchase Return", plural: "Purchase Returns", side: "purchase" as const,
    headerTable: "purchase_returns", itemTable: "purchase_return_items",
    hasItems: true, hasTotals: true, hasStockPosting: true, stockTxnType: "purchase_return" as const,
    invoicePostRule: "TRADE_PURCHASE_RETURN" as const,
    route: "/trade/purchase-returns",
  },
  debit_note: {
    label: "Debit Note", plural: "Debit Notes", side: "purchase" as const,
    headerTable: "debit_notes", itemTable: null,
    hasItems: false, hasTotals: true, hasStockPosting: false, invoicePostRule: "TRADE_DEBIT_NOTE" as const,
    route: "/trade/debit-notes",
  },
} as const;

export type TradeDocType = keyof typeof TRADE_DOCS;
export const TRADE_DOC_TYPES = Object.keys(TRADE_DOCS) as TradeDocType[];
