import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, type AppRole, type Supa } from "@/lib/accounting/_helpers";
import { sanitizeSearchTerm } from "@/lib/query-safe";
import { TRADE_DOCS, type TradeDocType } from "./config";
import { TRADE_SERVER_OWNED } from "@/lib/security/writable-columns";

const TRADE_WRITE: AppRole[] = ["owner", "admin", "accountant", "manager"];
const TRADE_WH_WRITE: AppRole[] = ["owner", "admin", "accountant", "manager", "warehouse_manager", "inventory_clerk"];

function docConfig(t: TradeDocType) {
  const c = TRADE_DOCS[t];
  if (!c) throw new Error(`Unknown doc type ${t}`);
  return c;
}
function writeRoles(t: TradeDocType) {
  const c = docConfig(t);
  return c.headerTable === "delivery_notes" || c.headerTable === "goods_receipts" ||
    c.headerTable === "purchase_requests" ? TRADE_WH_WRITE : TRADE_WRITE;
}

const DocTypeEnum = z.enum(Object.keys(TRADE_DOCS) as [TradeDocType, ...TradeDocType[]]);

// ---------- LIST ----------
export const listTradeDocs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    docType: DocTypeEnum,
    search: z.string().optional().default(""),
    status: z.string().optional(),
    partnerId: z.string().uuid().nullish(),
    fromDate: z.string().optional(),
    toDate: z.string().optional(),
    page: z.number().int().min(1).default(1),
    pageSize: z.number().int().min(1).max(200).default(50),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const cfg = docConfig(data.docType);
    const sb = context.supabase as unknown as Supa;
    let q = (sb as any).from(cfg.headerTable)
      .select("*, business_partners(id, display_name)", { count: "exact" })
      .eq("company_id", data.companyId).is("deleted_at", null);
    if (data.status) q = q.eq("status", data.status);
    if (data.partnerId) q = q.eq("partner_id", data.partnerId);
    if (data.fromDate) q = q.gte("doc_date", data.fromDate);
    if (data.toDate) q = q.lte("doc_date", data.toDate);
    if (data.search) { const s = sanitizeSearchTerm(data.search); if (s) q = q.or(`doc_no.ilike.%${s}%,reference.ilike.%${s}%,partner_name.ilike.%${s}%`); }
    const from = (data.page - 1) * data.pageSize;
    q = q.order("doc_date", { ascending: false }).order("created_at", { ascending: false })
      .range(from, from + data.pageSize - 1);
    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], total: count ?? 0 };
  });

// ---------- GET ONE ----------
export const getTradeDoc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), docType: DocTypeEnum, id: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const cfg = docConfig(data.docType);
    const sb = context.supabase as any;
    const { data: header, error } = await sb.from(cfg.headerTable)
      .select("*, business_partners(id, display_name)")
      .eq("id", data.id).eq("company_id", data.companyId).single();
    if (error) throw new Error(error.message);
    let items: any[] = [];
    if (cfg.itemTable) {
      const { data: it, error: ie } = await sb.from(cfg.itemTable)
        .select("*, products(id, name, sku)")
        .eq("doc_id", data.id).order("line_no");
      if (ie) throw new Error(ie.message);
      items = it ?? [];
    }
    const { data: history } = await sb.from("trade_status_history")
      .select("*").eq("doc_type", data.docType).eq("doc_id", data.id)
      .order("changed_at", { ascending: false });
    return { header, items, history: history ?? [] };
  });

// ---------- CREATE / UPDATE ----------
const ItemInput = z.object({
  id: z.string().uuid().optional(),
  line_no: z.number().int().default(1),
  product_id: z.string().uuid().nullish(),
  variant_id: z.string().uuid().nullish(),
  description: z.string().nullish(),
  quantity: z.number().default(1),
  uom_id: z.string().uuid().nullish(),
  unit_price: z.number().default(0),
  discount_percent: z.number().default(0),
  discount_amount: z.number().default(0),
  tax_rate_id: z.string().uuid().nullish(),
  tax_rate: z.number().default(0),
  tax_amount: z.number().default(0),
  line_total: z.number().default(0),
  notes: z.string().nullish(),
}).passthrough();

export const saveTradeDoc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), docType: DocTypeEnum,
    id: z.string().uuid().optional(),
    header: z.record(z.string(), z.any()),
    items: z.array(ItemInput).optional().default([]),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, writeRoles(data.docType));
    const cfg = docConfig(data.docType);
    const sb = context.supabase as any;

    // compute totals if items exist
    let totals: Record<string, number> = {};
    if (cfg.hasItems && cfg.hasTotals && data.items.length) {
      let subtotal = 0, discount_total = 0, tax_total = 0;
      for (const it of data.items) {
        const qty = Number(it.quantity ?? 0);
        const price = Number(it.unit_price ?? 0);
        const line = qty * price;
        const disc = Number(it.discount_amount ?? 0) + line * (Number(it.discount_percent ?? 0) / 100);
        const taxable = Math.max(0, line - disc);
        const tax = taxable * (Number(it.tax_rate ?? 0) / 100);
        (it as any).line_total = taxable + tax;
        (it as any).tax_amount = tax;
        subtotal += line;
        discount_total += disc;
        tax_total += tax;
      }
      totals = { subtotal, discount_total, tax_total, total: subtotal - discount_total + tax_total };
    }

    const clean: Record<string, unknown> = { ...data.header, ...totals, company_id: data.companyId };
    // Approval, posting and ownership fields are set only by their own server actions.
    for (const k of TRADE_SERVER_OWNED) delete clean[k];
    clean.company_id = data.companyId;
    // Status moves only through changeTradeDocStatus; a save keeps it (edit) or starts as draft (new).
    delete clean.status;

    let headerRow: any;
    if (data.id) {
      const { data: row, error } = await sb.from(cfg.headerTable)
        .update({ ...clean, updated_by: context.userId })
        .eq("id", data.id).eq("company_id", data.companyId).select().single();
      if (error) throw new Error(error.message);
      headerRow = row;
    } else {
      const { data: docNo, error: nErr } = await sb.rpc("next_trade_doc_no", {
        _company: data.companyId, _type: data.docType,
      });
      if (nErr) throw new Error(nErr.message);
      const { data: row, error } = await sb.from(cfg.headerTable)
        .insert({ ...clean, doc_no: clean.doc_no || docNo, created_by: context.userId, status: "draft" })
        .select().single();
      if (error) throw new Error(error.message);
      headerRow = row;
    }

    if (cfg.itemTable) {
      await sb.from(cfg.itemTable).delete().eq("doc_id", headerRow.id);
      if (data.items.length) {
        const rows = data.items.map((it, i) => ({
          ...it, id: undefined, created_at: undefined, updated_at: undefined, created_by: undefined,
          doc_id: headerRow.id, company_id: data.companyId,
          line_no: it.line_no || i + 1,
        }));
        const { error: iErr } = await sb.from(cfg.itemTable).insert(rows);
        if (iErr) throw new Error(iErr.message);
      }
    }

    return headerRow;
  });

// ---------- CHANGE STATUS (approve/reject/cancel/complete) ----------
export const changeTradeDocStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), docType: DocTypeEnum, id: z.string().uuid(),
    toStatus: z.string(), notes: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, writeRoles(data.docType));
    const cfg = docConfig(data.docType);
    const sb = context.supabase as any;
    const { data: cur, error: gErr } = await sb.from(cfg.headerTable)
      .select("status").eq("id", data.id).eq("company_id", data.companyId).single();
    if (gErr) throw new Error(gErr.message);
    const patch: Record<string, unknown> = { status: data.toStatus, updated_by: context.userId };
    if (data.toStatus === "approved") { patch.approved_at = new Date().toISOString(); patch.approved_by = context.userId; }
    if (data.toStatus === "cancelled") {
      patch.cancelled_at = new Date().toISOString(); patch.cancelled_by = context.userId;
      patch.cancel_reason = data.notes ?? null;
    }
    const { error } = await sb.from(cfg.headerTable).update(patch).eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    await sb.from("trade_status_history").insert({
      company_id: data.companyId, doc_type: data.docType, doc_id: data.id,
      from_status: cur.status, to_status: data.toStatus, notes: data.notes ?? null, changed_by: context.userId,
    });
    return { ok: true };
  });

// ---------- POST INVOICE-LIKE DOC (creates JE via posting rule) ----------
export const postTradeInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), docType: DocTypeEnum, id: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TRADE_WRITE);
    const cfg = docConfig(data.docType);
    if (!cfg.invoicePostRule) throw new Error(`${cfg.label} cannot be posted to accounting`);
    const sb = context.supabase as any;

    const { data: doc, error } = await sb.from(cfg.headerTable)
      .select("*").eq("id", data.id).eq("company_id", data.companyId).single();
    if (error) throw new Error(error.message);
    if (doc.journal_entry_id) throw new Error("Document already posted to accounting");
    if (doc.status === "cancelled") throw new Error("Cannot post a cancelled document");
    const amount = Number(doc.total ?? doc.amount ?? 0);
    if (amount <= 0) throw new Error("Document total must be positive");

    // Look up rule; must be active and have accounts.
    const { data: rule } = await sb.from("posting_rules").select("*")
      .eq("company_id", data.companyId).eq("code", cfg.invoicePostRule).maybeSingle();
    if (!rule || !rule.is_active || !rule.debit_account_id || !rule.credit_account_id) {
      throw new Error(`Configure posting rule ${cfg.invoicePostRule} (accounts + active) before posting`);
    }

    const { data: je, error: jErr } = await sb.rpc("post_journal", { _je_id: null }).then(() => ({ data: null, error: null })).catch(() => ({ data: null, error: null }));
    void je; void jErr;

    // Use createTransaction pattern inline
    const { data: voucher, error: vErr } = await sb.rpc("next_voucher_number", {
      _company: data.companyId, _type: rule.voucher_type,
    });
    if (vErr) throw new Error(vErr.message);

    const { data: settings } = await sb.from("accounting_settings")
      .select("default_currency_code").eq("company_id", data.companyId).maybeSingle();
    const currency = doc.currency_code || settings?.default_currency_code || "USD";

    const { data: period } = await sb.from("accounting_periods")
      .select("id, fiscal_year_id").eq("company_id", data.companyId)
      .lte("start_date", doc.doc_date).gte("end_date", doc.doc_date).maybeSingle();

    const { data: header, error: hErr } = await sb.from("journal_entries").insert({
      company_id: data.companyId, branch_id: doc.branch_id ?? null,
      fiscal_year_id: period?.fiscal_year_id ?? null, period_id: period?.id ?? null,
      voucher_type: rule.voucher_type, voucher_number: voucher,
      posting_date: doc.doc_date, reference_number: doc.doc_no,
      reference_module: data.docType, reference_id: doc.id,
      narration: `${cfg.label} ${doc.doc_no}`, status: "draft",
      currency_code: currency, total_debit: amount, total_credit: amount,
      created_by: context.userId,
    }).select().single();
    if (hErr) throw new Error(hErr.message);

    const { error: lErr } = await sb.from("journal_entry_lines").insert([
      { journal_id: header.id, company_id: data.companyId, line_no: 1,
        account_id: rule.debit_account_id, debit: amount, credit: 0,
        currency_code: currency, exchange_rate: doc.exchange_rate ?? 1,
        branch_id: doc.branch_id ?? null, description: `${cfg.label} ${doc.doc_no}` },
      { journal_id: header.id, company_id: data.companyId, line_no: 2,
        account_id: rule.credit_account_id, debit: 0, credit: amount,
        currency_code: currency, exchange_rate: doc.exchange_rate ?? 1,
        branch_id: doc.branch_id ?? null, description: `${cfg.label} ${doc.doc_no}` },
    ]);
    if (lErr) {
      await sb.from("journal_entries").delete().eq("id", header.id);
      throw new Error(lErr.message);
    }

    const { error: pErr } = await sb.rpc("post_journal", { _je_id: header.id });
    if (pErr) throw new Error(pErr.message);

    await sb.from(cfg.headerTable).update({
      journal_entry_id: header.id, posted_at: new Date().toISOString(),
      posted_by: context.userId, status: "completed",
    }).eq("id", doc.id);

    await sb.from("trade_status_history").insert({
      company_id: data.companyId, doc_type: data.docType, doc_id: doc.id,
      from_status: doc.status, to_status: "completed",
      notes: `Posted JE ${voucher}`, changed_by: context.userId,
    });

    return { journal_entry_id: header.id, voucher_number: voucher };
  });

// ---------- POST STOCK MOVEMENT (Delivery Note, Goods Receipt, Returns) ----------
export const postTradeStock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), docType: DocTypeEnum, id: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TRADE_WH_WRITE);
    const cfg = docConfig(data.docType);
    if (!cfg.hasStockPosting || !("stockTxnType" in cfg)) throw new Error(`${cfg.label} has no stock posting`);
    const sb = context.supabase as any;

    const { data: doc, error } = await sb.from(cfg.headerTable)
      .select("*").eq("id", data.id).eq("company_id", data.companyId).single();
    if (error) throw new Error(error.message);
    if (doc.stock_txn_id) throw new Error("Stock movement already posted");
    if (!doc.warehouse_id) throw new Error("Warehouse required");

    const { data: items, error: iErr } = await sb.from(cfg.itemTable!)
      .select("*").eq("doc_id", data.id).order("line_no");
    if (iErr) throw new Error(iErr.message);
    if (!items?.length) throw new Error("Document has no lines to post");

    const { data: docNo } = await sb.rpc("next_stock_doc_no", {
      _company: data.companyId, _type: cfg.stockTxnType,
    });
    const { data: txn, error: tErr } = await sb.from("stock_transactions").insert({
      company_id: data.companyId, branch_id: doc.branch_id ?? null,
      warehouse_id: doc.warehouse_id, doc_no: docNo,
      txn_type: cfg.stockTxnType, txn_date: doc.doc_date,
      reference_module: data.docType, reference_id: doc.id,
      status: "draft", notes: `From ${cfg.label} ${doc.doc_no}`,
      created_by: context.userId,
    }).select().single();
    if (tErr) throw new Error(tErr.message);

    const lines = items.map((it: any, i: number) => ({
      txn_id: txn.id, company_id: data.companyId, line_no: i + 1,
      product_id: it.product_id, variant_id: it.variant_id ?? null,
      quantity: Number(it.quantity ?? 0),
      unit_cost: Number(it.unit_cost ?? it.unit_price ?? 0),
    }));
    const { error: lErr } = await sb.from("stock_transaction_lines").insert(lines);
    if (lErr) { await sb.from("stock_transactions").delete().eq("id", txn.id); throw new Error(lErr.message); }

    const { error: pErr } = await sb.rpc("post_stock_transaction", { _txn_id: txn.id });
    if (pErr) throw new Error(pErr.message);

    await sb.from(cfg.headerTable).update({
      stock_txn_id: txn.id, posted_at: new Date().toISOString(), posted_by: context.userId,
      status: cfg.side === "sales" ? "delivered" : "received",
    }).eq("id", doc.id);

    return { stock_txn_id: txn.id };
  });

// ---------- CONVERT (quotation→order, order→delivery, order→invoice, PO→GRN, PO→invoice) ----------
export const convertTradeDoc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    fromType: DocTypeEnum, fromId: z.string().uuid(),
    toType: DocTypeEnum,
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TRADE_WRITE);
    const src = docConfig(data.fromType);
    const dst = docConfig(data.toType);
    const sb = context.supabase as any;
    const { data: header, error } = await sb.from(src.headerTable)
      .select("*").eq("id", data.fromId).eq("company_id", data.companyId).single();
    if (error) throw new Error(error.message);

    const { data: docNo } = await sb.rpc("next_trade_doc_no", {
      _company: data.companyId, _type: data.toType,
    });
    const link: Record<string, unknown> = {};
    if (data.fromType === "sales_quotation" && data.toType === "sales_order") link.quotation_id = header.id;
    if (data.fromType === "sales_order" && data.toType === "delivery_note") link.sales_order_id = header.id;
    if (data.fromType === "sales_order" && data.toType === "sales_invoice") link.sales_order_id = header.id;
    if (data.fromType === "delivery_note" && data.toType === "sales_invoice") link.delivery_note_id = header.id;
    if (data.fromType === "purchase_request" && data.toType === "purchase_order") link.purchase_request_id = header.id;
    if (data.fromType === "purchase_order" && data.toType === "goods_receipt") link.purchase_order_id = header.id;
    if (data.fromType === "purchase_order" && data.toType === "purchase_invoice") link.purchase_order_id = header.id;
    if (data.fromType === "goods_receipt" && data.toType === "purchase_invoice") link.goods_receipt_id = header.id;

    const newHeader: Record<string, unknown> = {
      company_id: data.companyId, doc_no: docNo, doc_date: new Date().toISOString().slice(0, 10),
      partner_id: header.partner_id, partner_name: header.partner_name,
      currency_code: header.currency_code ?? "USD",
      exchange_rate: header.exchange_rate ?? 1,
      branch_id: header.branch_id ?? null,
      warehouse_id: header.warehouse_id ?? null,
      subtotal: header.subtotal ?? 0, discount_total: header.discount_total ?? 0,
      tax_total: header.tax_total ?? 0, total: header.total ?? 0,
      status: "draft", created_by: context.userId, ...link,
    };
    const { data: newDoc, error: cErr } = await sb.from(dst.headerTable).insert(newHeader).select().single();
    if (cErr) throw new Error(cErr.message);

    if (src.itemTable && dst.itemTable) {
      const { data: items } = await sb.from(src.itemTable).select("*").eq("doc_id", header.id);
      if (items?.length) {
        const rows = items.map((it: any, i: number) => ({
          doc_id: newDoc.id, company_id: data.companyId, line_no: i + 1,
          product_id: it.product_id, variant_id: it.variant_id ?? null,
          description: it.description ?? null,
          quantity: it.quantity, uom_id: it.uom_id ?? null,
          unit_price: it.unit_price ?? 0,
          discount_percent: it.discount_percent ?? 0, discount_amount: it.discount_amount ?? 0,
          tax_rate_id: it.tax_rate_id ?? null, tax_rate: it.tax_rate ?? 0,
          tax_amount: it.tax_amount ?? 0, line_total: it.line_total ?? 0,
        }));
        await sb.from(dst.itemTable).insert(rows);
      }
    }

    if (data.fromType === "sales_quotation" && data.toType === "sales_order") {
      await sb.from("sales_quotations").update({ converted_to_order_id: newDoc.id, status: "converted" })
        .eq("id", header.id);
    }
    return newDoc;
  });

// ---------- DELETE DRAFT ----------
export const deleteTradeDoc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), docType: DocTypeEnum, id: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, writeRoles(data.docType));
    const cfg = docConfig(data.docType);
    const sb = context.supabase as any;
    const { data: cur } = await sb.from(cfg.headerTable).select("status")
      .eq("id", data.id).eq("company_id", data.companyId).single();
    if (cur?.status && !["draft", "rejected"].includes(cur.status)) {
      throw new Error("Only draft or rejected documents can be deleted");
    }
    const { error } = await sb.from(cfg.headerTable)
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- DASHBOARDS ----------
export const tradeDashboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    side: z.enum(["sales", "purchase"]),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const sb = context.supabase as any;
    const invTable = data.side === "sales" ? "sales_invoices" : "purchase_invoices";
    const orderTable = data.side === "sales" ? "sales_orders" : "purchase_orders";
    const [invRes, ordRes] = await Promise.all([
      sb.from(invTable).select("total, status, doc_date")
        .eq("company_id", data.companyId).is("deleted_at", null).limit(500)
        .order("doc_date", { ascending: false }),
      sb.from(orderTable).select("total, status")
        .eq("company_id", data.companyId).is("deleted_at", null).limit(500),
    ]);
    const invoices = invRes.data ?? [];
    const orders = ordRes.data ?? [];
    // Outstanding = invoice totals minus posted matched payments (aging report rule).
    const { data: agingRows } = await sb.rpc("fin_aging", {
      _company: data.companyId,
      _entity: data.side === "sales" ? "receivable" : "payable",
      _as_of: new Date().toISOString().slice(0, 10),
    });
    const outstanding = ((agingRows ?? []) as any[]).reduce((s: number, r: any) => s + Number(r.total ?? 0), 0);
    return {
      invoiceCount: invoices.length,
      invoiceTotal: invoices.reduce((s: number, r: any) => s + Number(r.total ?? 0), 0),
      outstanding,
      openOrders: orders.filter((o: any) => !["completed", "cancelled"].includes(o.status)).length,
      orderBacklog: orders
        .filter((o: any) => !["completed", "cancelled"].includes(o.status))
        .reduce((s: number, r: any) => s + Number(r.total ?? 0), 0),
    };
  });
