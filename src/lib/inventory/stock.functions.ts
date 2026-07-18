import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, SETTINGS_ROLES, type Supa } from "@/lib/accounting/_helpers";
import { sanitizeSearchTerm } from "@/lib/query-safe";
import type { Database } from "@/integrations/supabase/types";

const WRITE_ROLES = ["owner", "admin", "accountant", "warehouse_manager", "inventory_clerk"] as const;
type StockTxnType = Database["public"]["Enums"]["stock_txn_type"];

const uuid = z.string().uuid();

// ---------- Settings ----------
export const getInventorySettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { companyId: string }) => z.object({ companyId: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...READ_ROLES]);
    const { data: row, error } = await (context.supabase as Supa)
      .from("inventory_settings").select("*").eq("company_id", data.companyId).maybeSingle();
    if (error) throw new Error(error.message);
    return row ?? { company_id: data.companyId, valuation_method: "wac", allow_negative_stock: false,
      auto_generate_alerts: true, low_stock_notify_days: 7, expiry_notify_days: 30 };
  });

export const upsertInventorySettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: uuid,
    valuation_method: z.enum(["fifo", "wac"]),
    allow_negative_stock: z.boolean(),
    auto_generate_alerts: z.boolean(),
    low_stock_notify_days: z.number().int().min(0).max(365),
    expiry_notify_days: z.number().int().min(0).max(365),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...SETTINGS_ROLES]);
    const { companyId, ...rest } = data;
    const { data: row, error } = await (context.supabase as Supa)
      .from("inventory_settings")
      .upsert({ company_id: companyId, ...rest, updated_by: context.userId }, { onConflict: "company_id" })
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });

// ---------- Balances / Dashboard ----------
export const listBalances = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: uuid,
    warehouseId: uuid.optional().nullable(),
    search: z.string().optional().default(""),
    lowStockOnly: z.boolean().optional().default(false),
    page: z.number().int().min(1).default(1),
    pageSize: z.number().int().min(1).max(200).default(50),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...READ_ROLES]);
    const sb = context.supabase as Supa;
    // Aggregate per product across warehouses (unless warehouseId filter)
    let q = sb.from("inventory_balances")
      .select("id, warehouse_id, product_id, variant_id, batch_id, qty_on_hand, qty_reserved, qty_damaged, qty_expired, avg_cost, last_movement_at, warehouses(name), products!inner(id, name, sku, min_stock, unit_id, category_id)", { count: "exact" })
      .eq("company_id", data.companyId);
    if (data.warehouseId) q = q.eq("warehouse_id", data.warehouseId);
    if (data.search) { const s = sanitizeSearchTerm(data.search); if (s) q = q.ilike("products.name", `%${s}%`); }
    const from = (data.page - 1) * data.pageSize;
    q = q.order("last_movement_at", { ascending: false, nullsFirst: false }).range(from, from + data.pageSize - 1);
    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    let out = rows ?? [];
    if (data.lowStockOnly) {
      out = out.filter((r) => {
        const min = Number((r.products as { min_stock?: number } | null)?.min_stock ?? 0);
        return min > 0 && Number(r.qty_on_hand ?? 0) <= min;
      });
    }
    return { rows: out, total: count ?? 0 };
  });

export const inventoryDashboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { companyId: string }) => z.object({ companyId: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...READ_ROLES]);
    const sb = context.supabase as Supa;
    const [balances, txns, alerts] = await Promise.all([
      sb.from("inventory_balances").select("qty_on_hand, qty_reserved, avg_cost, product_id", { count: "exact" }).eq("company_id", data.companyId),
      sb.from("stock_transactions").select("id, txn_type, status", { count: "exact" }).eq("company_id", data.companyId).limit(500),
      sb.from("stock_alerts").select("id", { count: "exact", head: true }).eq("company_id", data.companyId).eq("status", "open"),
    ]);
    let totalValue = 0, totalQty = 0, reserved = 0;
    const productSet = new Set<string>();
    (balances.data ?? []).forEach((r) => {
      totalValue += Number(r.qty_on_hand) * Number(r.avg_cost);
      totalQty += Number(r.qty_on_hand);
      reserved += Number(r.qty_reserved);
      productSet.add(r.product_id);
    });
    return {
      totalValue, totalQty, reserved,
      distinctProducts: productSet.size,
      transactions: txns.count ?? 0,
      openAlerts: alerts.count ?? 0,
    };
  });

// ---------- Transactions ----------
const lineSchema = z.object({
  product_id: uuid,
  variant_id: uuid.nullable().optional(),
  batch_id: uuid.nullable().optional(),
  location_id: uuid.nullable().optional(),
  quantity: z.number().positive(),
  unit_cost: z.number().min(0).default(0),
  notes: z.string().nullable().optional(),
});

export const createStockTxn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: uuid,
    branch_id: uuid.nullable().optional(),
    warehouse_id: uuid,
    dest_warehouse_id: uuid.nullable().optional(),
    txn_type: z.enum(["opening","purchase_receipt","purchase_return","sales_issue","sales_return",
      "transfer_out","adjustment","damaged","lost","expired","production_consumption","production_output"]),
    txn_date: z.string(),
    reference_module: z.string().nullable().optional(),
    reference_id: uuid.nullable().optional(),
    notes: z.string().nullable().optional(),
    lines: z.array(lineSchema).min(1),
    post: z.boolean().default(false),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...WRITE_ROLES]);
    const sb = context.supabase as Supa;
    if (data.txn_type === "transfer_out" && !data.dest_warehouse_id) throw new Error("Transfer requires destination warehouse");
    if (data.dest_warehouse_id && data.dest_warehouse_id === data.warehouse_id) throw new Error("Source and destination warehouses must differ");

    const { data: docNo, error: docErr } = await sb.rpc("next_stock_doc_no", { _company: data.companyId, _type: data.txn_type });
    if (docErr) throw new Error(docErr.message);

    const { data: txn, error } = await sb.from("stock_transactions").insert({
      company_id: data.companyId,
      branch_id: data.branch_id ?? null,
      warehouse_id: data.warehouse_id,
      dest_warehouse_id: data.dest_warehouse_id ?? null,
      doc_no: docNo!,
      txn_type: data.txn_type,
      txn_date: data.txn_date,
      reference_module: data.reference_module ?? null,
      reference_id: data.reference_id ?? null,
      status: "draft",
      notes: data.notes ?? null,
      created_by: context.userId,
    }).select().single();
    if (error) throw new Error(error.message);

    const lines = data.lines.map((l, i) => ({
      txn_id: txn.id, company_id: data.companyId, line_no: i + 1,
      product_id: l.product_id, variant_id: l.variant_id ?? null,
      batch_id: l.batch_id ?? null, location_id: l.location_id ?? null,
      quantity: l.quantity, unit_cost: l.unit_cost, notes: l.notes ?? null,
      total_cost: l.quantity * l.unit_cost,
    }));
    const { error: lErr } = await sb.from("stock_transaction_lines").insert(lines);
    if (lErr) throw new Error(lErr.message);

    if (data.post) {
      const { data: posted, error: pErr } = await sb.rpc("post_stock_transaction", { _txn_id: txn.id });
      if (pErr) throw new Error(pErr.message);
      return posted;
    }
    return txn;
  });

export const postStockTxn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: uuid, id: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...WRITE_ROLES]);
    const { data: row, error } = await (context.supabase as Supa).rpc("post_stock_transaction", { _txn_id: data.id });
    if (error) throw new Error(error.message);
    return row;
  });

export const voidStockTxn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: uuid, id: uuid, reason: z.string().min(3) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...WRITE_ROLES]);
    const { data: row, error } = await (context.supabase as Supa).rpc("void_stock_transaction", { _txn_id: data.id, _reason: data.reason });
    if (error) throw new Error(error.message);
    return row;
  });

export const listStockTxns = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: uuid,
    warehouseId: uuid.nullable().optional(),
    txnType: z.string().nullable().optional(),
    status: z.string().nullable().optional(),
    search: z.string().optional().default(""),
    dateFrom: z.string().nullable().optional(),
    dateTo: z.string().nullable().optional(),
    page: z.number().int().min(1).default(1),
    pageSize: z.number().int().min(1).max(200).default(50),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...READ_ROLES]);
    const sb = context.supabase as Supa;
    let q = sb.from("stock_transactions")
      .select("id, doc_no, txn_type, status, txn_date, warehouse_id, dest_warehouse_id, notes, warehouses!stock_transactions_warehouse_id_fkey(name), dest:warehouses!stock_transactions_dest_warehouse_id_fkey(name)", { count: "exact" })
      .eq("company_id", data.companyId);
    if (data.warehouseId) q = q.or(`warehouse_id.eq.${data.warehouseId},dest_warehouse_id.eq.${data.warehouseId}`);
    if (data.txnType) q = q.eq("txn_type", data.txnType as StockTxnType);
    if (data.status) q = q.eq("status", data.status as "draft" | "posted" | "cancelled");
    if (data.search) { const s = sanitizeSearchTerm(data.search); if (s) q = q.ilike("doc_no", `%${s}%`); }
    if (data.dateFrom) q = q.gte("txn_date", data.dateFrom);
    if (data.dateTo) q = q.lte("txn_date", data.dateTo);
    const from = (data.page - 1) * data.pageSize;
    q = q.order("txn_date", { ascending: false }).order("created_at", { ascending: false }).range(from, from + data.pageSize - 1);
    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], total: count ?? 0 };
  });

export const getStockTxn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: uuid, id: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...READ_ROLES]);
    const sb = context.supabase as Supa;
    const [header, lines] = await Promise.all([
      sb.from("stock_transactions").select("*, warehouses!stock_transactions_warehouse_id_fkey(name), dest:warehouses!stock_transactions_dest_warehouse_id_fkey(name)").eq("id", data.id).single(),
      sb.from("stock_transaction_lines").select("*, products(name, sku), inventory_batches(batch_no)").eq("txn_id", data.id).order("line_no"),
    ]);
    if (header.error) throw new Error(header.error.message);
    if (lines.error) throw new Error(lines.error.message);
    return { header: header.data, lines: lines.data ?? [] };
  });

// ---------- Reservations ----------
export const listReservations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: uuid, status: z.string().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...READ_ROLES]);
    let q = (context.supabase as Supa).from("stock_reservations")
      .select("*, products(name, sku), warehouses(name)")
      .eq("company_id", data.companyId).order("created_at", { ascending: false }).limit(500);
    if (data.status) q = q.eq("status", data.status as "active" | "released" | "consumed" | "expired");
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const createReservation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: uuid, warehouse_id: uuid, product_id: uuid,
    variant_id: uuid.nullable().optional(), quantity: z.number().positive(),
    reference_module: z.string().nullable().optional(), reference_id: uuid.nullable().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await (context.supabase as Supa).rpc("reserve_stock", {
      _company: data.companyId, _warehouse: data.warehouse_id, _product: data.product_id,
      _variant: (data.variant_id ?? null) as string, _qty: data.quantity,
      _ref_module: (data.reference_module ?? null) as string, _ref_id: (data.reference_id ?? null) as string,
    });
    if (error) throw new Error(error.message);
    return row;
  });

export const releaseReservation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await (context.supabase as Supa).rpc("release_reservation", { _reservation: data.id });
    if (error) throw new Error(error.message);
    return row;
  });

// ---------- Alerts ----------
export const listAlerts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: uuid, status: z.string().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...READ_ROLES]);
    let q = (context.supabase as Supa).from("stock_alerts")
      .select("*, products(name, sku), warehouses(name)")
      .eq("company_id", data.companyId).order("created_at", { ascending: false }).limit(500);
    if (data.status) q = q.eq("status", data.status as "open" | "acknowledged" | "resolved");
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const recomputeAlerts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: n, error } = await (context.supabase as Supa).rpc("recompute_low_stock_alerts", { _company: data.companyId });
    if (error) throw new Error(error.message);
    return { generated: n };
  });

export const setAlertStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: uuid, id: uuid, status: z.enum(["open","acknowledged","resolved"]) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...WRITE_ROLES]);
    const { error } = await (context.supabase as Supa).from("stock_alerts")
      .update({ status: data.status, resolved_at: data.status === "resolved" ? new Date().toISOString() : null })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- Batches / Serials ----------
export const listBatches = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: uuid, productId: uuid.optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...READ_ROLES]);
    let q = (context.supabase as Supa).from("inventory_batches")
      .select("*, products(name, sku)").eq("company_id", data.companyId).order("created_at", { ascending: false }).limit(500);
    if (data.productId) q = q.eq("product_id", data.productId);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const upsertBatch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: uuid, id: uuid.optional(), product_id: uuid, batch_no: z.string().min(1),
    mfg_date: z.string().nullable().optional(), expiry_date: z.string().nullable().optional(),
    supplier_name: z.string().nullable().optional(), cost_price: z.number().nullable().optional(),
    notes: z.string().nullable().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...WRITE_ROLES]);
    const sb = context.supabase as Supa;
    const { companyId, id, ...values } = data;
    const payload = { ...values, company_id: companyId, created_by: context.userId };
    const query = id
      ? sb.from("inventory_batches").update(payload).eq("id", id).eq("company_id", companyId)
      : sb.from("inventory_batches").insert(payload);
    const { data: row, error } = await query.select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const listSerials = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: uuid, productId: uuid.optional(), status: z.string().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...READ_ROLES]);
    let q = (context.supabase as Supa).from("inventory_serials")
      .select("*, products(name, sku), warehouses(name)").eq("company_id", data.companyId).order("created_at", { ascending: false }).limit(500);
    if (data.productId) q = q.eq("product_id", data.productId);
    if (data.status) q = q.eq("status", data.status as "in_stock" | "reserved" | "sold" | "returned" | "damaged" | "lost");
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const upsertSerial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: uuid, id: uuid.optional(), product_id: uuid, serial_no: z.string().min(1),
    warehouse_id: uuid.nullable().optional(), status: z.enum(["in_stock","reserved","sold","returned","damaged","lost"]).default("in_stock"),
    warranty_until: z.string().nullable().optional(), notes: z.string().nullable().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...WRITE_ROLES]);
    const sb = context.supabase as Supa;
    const { companyId, id, ...values } = data;
    const payload = { ...values, company_id: companyId };
    const query = id
      ? sb.from("inventory_serials").update(payload).eq("id", id).eq("company_id", companyId)
      : sb.from("inventory_serials").insert(payload);
    const { data: row, error } = await query.select().single();
    if (error) throw new Error(error.message);
    return row;
  });

// ---------- Stock Counts ----------
export const listCounts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...READ_ROLES]);
    const { data: rows, error } = await (context.supabase as Supa).from("stock_counts")
      .select("*, warehouses(name)").eq("company_id", data.companyId)
      .order("count_date", { ascending: false }).limit(200);
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const createCount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: uuid, warehouse_id: uuid, count_date: z.string(), notes: z.string().nullable().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase as Supa, context.userId, data.companyId, [...WRITE_ROLES]);
    const sb = context.supabase as Supa;
    const { data: docNo, error: dErr } = await sb.rpc("next_stock_doc_no", { _company: data.companyId, _type: "count" });
    if (dErr) throw new Error(dErr.message);
    const { data: row, error } = await sb.from("stock_counts").insert({
      company_id: data.companyId, warehouse_id: data.warehouse_id, doc_no: docNo!,
      count_date: data.count_date, notes: data.notes ?? null, created_by: context.userId,
    }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });
