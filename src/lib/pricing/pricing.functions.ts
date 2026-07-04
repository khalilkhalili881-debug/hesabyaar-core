import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, WRITE_ROLES, SETTINGS_ROLES } from "@/lib/accounting/_helpers";

// ============================================================================
// PRICE LIST ITEMS  (nested CRUD)
// ============================================================================

const ListItemsInput = z.object({
  companyId: z.string().uuid(),
  priceListId: z.string().uuid(),
});

export const listPriceListItems = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListItemsInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: rows, error } = await context.supabase
      .from("price_list_items")
      .select("*, products(id, name, sku)")
      .eq("company_id", data.companyId)
      .eq("price_list_id", data.priceListId)
      .is("deleted_at", null)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

const UpsertItemInput = z.object({
  companyId: z.string().uuid(),
  priceListId: z.string().uuid(),
  id: z.string().uuid().optional(),
  product_id: z.string().uuid(),
  variant_id: z.string().uuid().nullish(),
  min_qty: z.number().min(0).default(1),
  max_qty: z.number().nullish(),
  price: z.number().min(0),
  discount_percent: z.number().min(0).max(100).default(0),
  currency_code: z.string().trim().length(3).toUpperCase().nullish(),
  effective_from: z.string().nullish(),
  effective_to: z.string().nullish(),
  is_active: z.boolean().default(true),
  notes: z.string().nullish(),
});

export const upsertPriceListItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpsertItemInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { id, companyId, priceListId, ...values } = data;
    const payload = {
      ...values,
      company_id: companyId,
      price_list_id: priceListId,
      updated_by: context.userId,
    };
    if (id) {
      const { data: row, error } = await context.supabase
        .from("price_list_items").update(payload).eq("id", id).eq("company_id", companyId)
        .select().single();
      if (error) throw new Error(error.message);
      return row;
    }
    const { data: row, error } = await context.supabase
      .from("price_list_items").insert({ ...payload, created_by: context.userId })
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });

const DeleteItemInput = z.object({
  companyId: z.string().uuid(),
  id: z.string().uuid(),
});
export const deletePriceListItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => DeleteItemInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { error } = await context.supabase
      .from("price_list_items")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ============================================================================
// PRICE HISTORY
// ============================================================================

const HistoryInput = z.object({
  companyId: z.string().uuid(),
  productId: z.string().uuid().optional(),
  entity: z.string().optional(),
  limit: z.number().int().positive().max(500).default(100),
});

export const listPriceHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => HistoryInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    let q = context.supabase.from("price_change_history").select("*")
      .eq("company_id", data.companyId).order("created_at", { ascending: false }).limit(data.limit);
    if (data.productId) q = q.eq("product_id", data.productId);
    if (data.entity) q = q.eq("entity", data.entity);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

// ============================================================================
// PRICE APPROVALS (simple threshold workflow)
// ============================================================================

const RequestApprovalInput = z.object({
  companyId: z.string().uuid(),
  entity: z.string().min(1),
  entityId: z.string().uuid(),
  productId: z.string().uuid().optional(),
  priceListId: z.string().uuid().optional(),
  field: z.string().min(1),
  oldValue: z.number().nullable(),
  newValue: z.number(),
  reason: z.string().optional(),
  effectiveDate: z.string().optional(),
});

export const requestPriceApproval = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => RequestApprovalInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const pct = data.oldValue && data.oldValue !== 0
      ? Math.abs(((data.newValue - data.oldValue) / data.oldValue) * 100)
      : null;
    const { data: row, error } = await context.supabase
      .from("price_approvals").insert({
        company_id: data.companyId,
        entity: data.entity,
        entity_id: data.entityId,
        product_id: data.productId ?? null,
        price_list_id: data.priceListId ?? null,
        field: data.field,
        old_value: data.oldValue,
        new_value: data.newValue,
        change_percent: pct,
        reason: data.reason ?? null,
        effective_date: data.effectiveDate ?? new Date().toISOString().slice(0, 10),
        requested_by: context.userId,
        status: "pending",
      }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

const ListApprovalsInput = z.object({
  companyId: z.string().uuid(),
  status: z.enum(["pending", "approved", "rejected", "cancelled"]).optional(),
});
export const listPriceApprovals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListApprovalsInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    let q = context.supabase.from("price_approvals").select("*")
      .eq("company_id", data.companyId).order("created_at", { ascending: false });
    if (data.status) q = q.eq("status", data.status);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

const ReviewApprovalInput = z.object({
  companyId: z.string().uuid(),
  id: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
  notes: z.string().optional(),
});
export const reviewPriceApproval = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ReviewApprovalInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, SETTINGS_ROLES);
    const { data: approval, error: fetchErr } = await context.supabase
      .from("price_approvals").select("*").eq("id", data.id).eq("company_id", data.companyId).single();
    if (fetchErr || !approval) throw new Error(fetchErr?.message ?? "Approval not found");
    if (approval.status !== "pending") throw new Error("Approval already reviewed");

    // If approved, apply the change based on entity
    if (data.decision === "approved") {
      if (approval.entity === "product") {
        const patch: Record<string, unknown> = {};
        patch[approval.field] = approval.new_value;
        const { error } = await context.supabase
          .from("products").update(patch as never).eq("id", approval.entity_id).eq("company_id", data.companyId);
        if (error) throw new Error(error.message);
      } else if (approval.entity === "price_list_item") {
        const patch: Record<string, unknown> = {};
        patch[approval.field] = approval.new_value;
        const { error } = await context.supabase
          .from("price_list_items").update(patch as never).eq("id", approval.entity_id).eq("company_id", data.companyId);
        if (error) throw new Error(error.message);
      }
      // Log to history
      await context.supabase.from("price_change_history").insert({
        company_id: data.companyId,
        entity: approval.entity,
        entity_id: approval.entity_id,
        product_id: approval.product_id,
        price_list_id: approval.price_list_id,
        field: approval.field,
        old_value: approval.old_value,
        new_value: approval.new_value,
        reason: approval.reason,
        effective_date: approval.effective_date,
        approval_id: approval.id,
        changed_by: context.userId,
      });
    }

    const { data: row, error } = await context.supabase
      .from("price_approvals").update({
        status: data.decision,
        reviewed_by: context.userId,
        reviewed_at: new Date().toISOString(),
        review_notes: data.notes ?? null,
      }).eq("id", data.id).eq("company_id", data.companyId).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

// ============================================================================
// PRICING EVALUATOR
// ============================================================================

const ResolvePriceInput = z.object({
  companyId: z.string().uuid(),
  productId: z.string().uuid(),
  partnerId: z.string().uuid().nullish(),
  branchId: z.string().uuid().nullish(),
  warehouseId: z.string().uuid().nullish(),
  priceListId: z.string().uuid().nullish(),
  quantity: z.number().min(0).default(1),
  date: z.string().optional(),
  channel: z.string().optional(),
  couponCode: z.string().optional(),
});

export type ResolvedPrice = {
  productId: string;
  quantity: number;
  currency: string | null;
  basePrice: number;
  unitPrice: number;
  discountAmount: number;
  discountBreakdown: { source: string; label: string; amount: number }[];
  taxAmount: number;
  taxBreakdown: { rateId: string; label: string; rate: number; amount: number }[];
  subtotal: number;
  total: number;
  appliedRules: string[];
};

export const resolveProductPrice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ResolvePriceInput.parse(d))
  .handler(async ({ data, context }): Promise<ResolvedPrice> => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const supa = context.supabase;
    const date = data.date ?? new Date().toISOString().slice(0, 10);
    const applied: string[] = [];

    // 1. Load product
    const { data: product, error: pErr } = await supa
      .from("products").select("*")
      .eq("id", data.productId).eq("company_id", data.companyId).single();
    if (pErr || !product) throw new Error(pErr?.message ?? "Product not found");

    const p = product as unknown as {
      retail_price: number | null;
      cost_price: number | null;
      currency_code: string | null;
      category_id: string | null;
      brand_id: string | null;
      tax_category_id?: string | null;
    };

    // 2. Resolve price list — customer assignment > argument > default
    let priceListId = data.priceListId ?? null;
    if (!priceListId && data.partnerId) {
      const { data: cpl } = await supa
        .from("customer_price_lists").select("price_list_id, priority")
        .eq("company_id", data.companyId).eq("partner_id", data.partnerId).eq("is_active", true)
        .order("priority", { ascending: true }).limit(1).maybeSingle();
      if (cpl) priceListId = cpl.price_list_id;
    }
    if (!priceListId) {
      const { data: pl } = await supa
        .from("price_lists").select("id")
        .eq("company_id", data.companyId).eq("is_default", true).is("deleted_at", null).limit(1).maybeSingle();
      if (pl) priceListId = pl.id;
    }

    let basePrice = Number(p.retail_price ?? 0);
    const currency = p.currency_code;

    // 3. Look up price list item (quantity tier)
    if (priceListId) {
      const { data: items } = await supa
        .from("price_list_items").select("*")
        .eq("company_id", data.companyId).eq("price_list_id", priceListId)
        .eq("product_id", data.productId).eq("is_active", true).is("deleted_at", null);
      const tier = (items ?? [])
        .filter((it) => Number(it.min_qty) <= data.quantity && (!it.max_qty || Number(it.max_qty) >= data.quantity))
        .sort((a, b) => Number(b.min_qty) - Number(a.min_qty))[0];
      if (tier) {
        basePrice = Number(tier.price);
        applied.push(`price_list_item:${tier.id}`);
      }
    }

    // 4. Apply price rules (markup/markdown/min/max) matching product/category/brand
    const { data: rules } = await supa
      .from("price_rules").select("*")
      .eq("company_id", data.companyId).eq("is_active", true).is("deleted_at", null)
      .order("priority", { ascending: true });
    for (const r of rules ?? []) {
      if (r.product_id && r.product_id !== data.productId) continue;
      if (r.category_id && r.category_id !== p.category_id) continue;
      if (r.brand_id && r.brand_id !== p.brand_id) continue;
      if (r.partner_id && r.partner_id !== data.partnerId) continue;
      if (r.branch_id && r.branch_id !== data.branchId) continue;
      if (r.warehouse_id && r.warehouse_id !== data.warehouseId) continue;
      if (r.starts_at && new Date(r.starts_at) > new Date(date)) continue;
      if (r.ends_at && new Date(r.ends_at) < new Date(date)) continue;
      if (r.min_qty != null && data.quantity < Number(r.min_qty)) continue;
      if (r.max_qty != null && data.quantity > Number(r.max_qty)) continue;

      const v = Number(r.value);
      switch (r.rule_type) {
        case "fixed": basePrice = v; break;
        case "markup_percent": basePrice = basePrice * (1 + v / 100); break;
        case "markdown_percent": basePrice = basePrice * (1 - v / 100); break;
        case "cost_plus_margin": basePrice = Number(p.cost_price ?? 0) * (1 + v / 100); break;
        case "min_price": basePrice = Math.max(basePrice, v); break;
        case "max_price": basePrice = Math.min(basePrice, v); break;
      }
      applied.push(`price_rule:${r.code}`);
    }

    const unitPrice = Math.max(0, basePrice);
    const subtotalBeforeDiscount = unitPrice * data.quantity;

    // 5. Discounts
    const discountBreakdown: { source: string; label: string; amount: number }[] = [];
    let discountAmount = 0;

    const { data: drs } = await supa
      .from("discount_rules").select("*")
      .eq("company_id", data.companyId).eq("is_active", true).is("deleted_at", null)
      .order("priority", { ascending: true });
    for (const d of drs ?? []) {
      if (d.product_id && d.product_id !== data.productId) continue;
      if (d.category_id && d.category_id !== p.category_id) continue;
      if (d.brand_id && d.brand_id !== p.brand_id) continue;
      if (d.partner_id && d.partner_id !== data.partnerId) continue;
      if (d.branch_id && d.branch_id !== data.branchId) continue;
      if (d.starts_at && new Date(d.starts_at) > new Date(date)) continue;
      if (d.ends_at && new Date(d.ends_at) < new Date(date)) continue;
      if (d.min_qty != null && data.quantity < Number(d.min_qty)) continue;
      if (d.min_amount != null && subtotalBeforeDiscount < Number(d.min_amount)) continue;

      let amt = 0;
      const v = Number(d.value);
      switch (d.calc) {
        case "percent": amt = (subtotalBeforeDiscount - discountAmount) * (v / 100); break;
        case "amount": amt = v; break;
        case "buy_x_get_y": {
          const buy = Number(d.buy_qty ?? 1);
          const get = Number(d.get_qty ?? 0);
          if (buy > 0 && data.quantity >= buy) {
            const cycles = Math.floor(data.quantity / (buy + get));
            amt = cycles * get * unitPrice;
          }
          break;
        }
        case "tier": amt = subtotalBeforeDiscount * (v / 100); break;
        case "free_item": amt = 0; break;
      }
      if (d.max_amount != null) amt = Math.min(amt, Number(d.max_amount));
      if (amt > 0) {
        discountAmount += amt;
        discountBreakdown.push({ source: `discount_rule:${d.code}`, label: d.name, amount: amt });
      }
      if (!d.stackable) break;
    }

    // Coupon
    if (data.couponCode) {
      const { data: coupon } = await supa
        .from("coupon_codes").select("*, promotions(*)")
        .eq("company_id", data.companyId).eq("code", data.couponCode).eq("is_active", true).maybeSingle();
      if (coupon) {
        if (coupon.usage_limit && Number(coupon.usage_count) >= coupon.usage_limit) {
          // exhausted
        } else if (coupon.ends_at && new Date(coupon.ends_at) < new Date(date)) {
          // expired
        } else {
          const min = Number(coupon.min_amount ?? 0);
          if (subtotalBeforeDiscount >= min) {
            // If coupon is linked to a promotion with discount rules, they'd already fire above.
            // Otherwise apply a flat 0 (placeholder — customize per promotion metadata).
            applied.push(`coupon:${coupon.code}`);
          }
        }
      }
    }

    const subtotal = subtotalBeforeDiscount - discountAmount;

    // 6. Taxes
    const taxBreakdown: { rateId: string; label: string; rate: number; amount: number }[] = [];
    let taxAmount = 0;

    // Check exemption first
    let exempt = false;
    if (data.partnerId || p.category_id) {
      const { data: exemptions } = await supa
        .from("tax_exemptions").select("*")
        .eq("company_id", data.companyId).eq("is_active", true).is("deleted_at", null);
      exempt = (exemptions ?? []).some((e) =>
        (e.partner_id ? e.partner_id === data.partnerId : true) &&
        (e.category_id ? e.category_id === p.category_id : true) &&
        (!e.starts_at || new Date(e.starts_at) <= new Date(date)) &&
        (!e.ends_at || new Date(e.ends_at) >= new Date(date))
      );
    }

    if (!exempt) {
      const catId = p.tax_category_id ?? null;
      let taxQuery = supa.from("tax_rates").select("*")
        .eq("company_id", data.companyId).eq("is_active", true).is("deleted_at", null)
        .eq("applies_to_sales", true);
      if (catId) taxQuery = taxQuery.eq("category_id", catId);
      const { data: rates } = await taxQuery;
      let running = subtotal;
      for (const r of rates ?? []) {
        const rate = Number(r.rate);
        const base = r.is_compound ? running : subtotal;
        const amt = base * (rate / 100);
        taxAmount += amt;
        running += amt;
        taxBreakdown.push({ rateId: r.id, label: r.name, rate, amount: amt });
      }
    }

    return {
      productId: data.productId,
      quantity: data.quantity,
      currency,
      basePrice,
      unitPrice,
      discountAmount,
      discountBreakdown,
      taxAmount,
      taxBreakdown,
      subtotal,
      total: subtotal + taxAmount,
      appliedRules: applied,
    };
  });

// ============================================================================
// COUPON VALIDATION
// ============================================================================

const ValidateCouponInput = z.object({
  companyId: z.string().uuid(),
  code: z.string().min(1),
  partnerId: z.string().uuid().optional(),
});

export const validateCoupon = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ValidateCouponInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: coupon, error } = await context.supabase
      .from("coupon_codes").select("*")
      .eq("company_id", data.companyId).eq("code", data.code).maybeSingle();
    if (error) throw new Error(error.message);
    if (!coupon) return { valid: false, reason: "Coupon not found" };
    if (!coupon.is_active) return { valid: false, reason: "Coupon inactive" };
    const now = new Date();
    if (coupon.starts_at && new Date(coupon.starts_at) > now) return { valid: false, reason: "Not yet active" };
    if (coupon.ends_at && new Date(coupon.ends_at) < now) return { valid: false, reason: "Expired" };
    if (coupon.usage_limit && Number(coupon.usage_count) >= coupon.usage_limit) {
      return { valid: false, reason: "Usage limit reached" };
    }
    if (coupon.partner_id && coupon.partner_id !== data.partnerId) {
      return { valid: false, reason: "Not eligible for this customer" };
    }
    if (data.partnerId && coupon.per_customer_limit) {
      const { count } = await context.supabase
        .from("coupon_usage").select("*", { count: "exact", head: true })
        .eq("company_id", data.companyId).eq("coupon_id", coupon.id).eq("partner_id", data.partnerId);
      if ((count ?? 0) >= coupon.per_customer_limit) {
        return { valid: false, reason: "Per-customer limit reached" };
      }
    }
    return { valid: true, coupon };
  });
