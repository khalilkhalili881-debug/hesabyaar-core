import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, type AppRole } from "@/lib/accounting/_helpers";
import { sanitizeSearchTerm } from "@/lib/query-safe";

const PRODUCT_READ: AppRole[] = ["owner", "admin", "accountant", "manager", "viewer"];
// warehouse_manager exists in DB enum
const PRODUCT_WRITE = ["owner", "admin", "accountant", "manager", "warehouse_manager"] as unknown as AppRole[];

const PROTECTED = new Set([
  "id", "company_id", "created_at", "updated_at", "deleted_at", "created_by", "updated_by",
]);

function clean(values: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(values)) {
    if (PROTECTED.has(k)) continue;
    if (v === "") { out[k] = null; continue; }
    out[k] = v;
  }
  return out;
}

/* ================= PRODUCTS ================= */

const ProductFilter = z.object({
  companyId: z.string().uuid(),
  search: z.string().optional(),
  status: z.string().optional(),
  productType: z.string().optional(),
  categoryId: z.string().uuid().optional().nullable(),
  brandId: z.string().uuid().optional().nullable(),
  tag: z.string().optional(),
  isFeatured: z.boolean().optional(),
  includeDeleted: z.boolean().optional().default(false),
  limit: z.number().int().min(1).max(500).optional().default(200),
  offset: z.number().int().min(0).optional().default(0),
});

export const listProducts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ProductFilter.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_READ);
    let q = context.supabase
      .from("products")
      .select("*, product_categories(name), brands(name), units_of_measure(name, code)", { count: "exact" })
      .eq("company_id", data.companyId);
    if (!data.includeDeleted) q = q.is("deleted_at", null);
    if (data.status) q = q.eq("status", data.status as never);
    if (data.productType) q = q.eq("product_type", data.productType as never);
    if (data.categoryId) q = q.eq("category_id", data.categoryId);
    if (data.brandId) q = q.eq("brand_id", data.brandId);
    if (data.isFeatured !== undefined) q = q.eq("is_featured", data.isFeatured);
    if (data.tag) q = q.contains("tags", [data.tag]);
    if (data.search) {
      const s = sanitizeSearchTerm(data.search);
      if (s) q = q.or(`name.ilike.%${s}%,sku.ilike.%${s}%,barcode.ilike.%${s}%,short_name.ilike.%${s}%`);
    }
    q = q.order("created_at", { ascending: false }).range(data.offset, data.offset + data.limit - 1);
    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], count: count ?? 0 };
  });

export const getProduct = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_READ);
    const { data: row, error } = await context.supabase
      .from("products")
      .select("*, product_categories(id,name), product_subcategories(id,name), brands(id,name), manufacturers(id,name), units_of_measure(id,name,code), tax_categories(id,name), tax_rates(id,name,rate)")
      .eq("id", data.id).eq("company_id", data.companyId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) throw new Error("Not found");
    return row;
  });

const ProductValues = z.record(z.string(), z.unknown());

export const createProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), values: ProductValues }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_WRITE);
    const v = clean(data.values);
    if (!v.name || String(v.name).trim() === "") throw new Error("Product name is required");
    if (!v.product_type) throw new Error("Product type is required");
    if (!v.unit_id) throw new Error("Unit is required");
    if (!v.category_id) throw new Error("Category is required");
    const payload = { ...v, company_id: data.companyId, created_by: context.userId, updated_by: context.userId };
    const { data: row, error } = await context.supabase
      .from("products").insert(payload as never).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), id: z.string().uuid(), values: ProductValues,
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_WRITE);
    const payload = { ...clean(data.values), updated_by: context.userId };
    const { data: row, error } = await context.supabase
      .from("products").update(payload as never)
      .eq("id", data.id).eq("company_id", data.companyId).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const archiveProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_WRITE);
    const { error } = await context.supabase.from("products")
      .update({ deleted_at: new Date().toISOString(), status: "archived" } as never)
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const restoreProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_WRITE);
    const { error } = await context.supabase.from("products")
      .update({ deleted_at: null, status: "active" } as never)
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const duplicateProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_WRITE);
    const { data: src, error } = await context.supabase.from("products")
      .select("*").eq("id", data.id).eq("company_id", data.companyId).single();
    if (error || !src) throw new Error(error?.message ?? "Not found");
    const src2 = src as Record<string, unknown>;
    const copy: Record<string, unknown> = { ...src2 };
    for (const k of ["id", "created_at", "updated_at", "deleted_at"]) delete copy[k];
    copy.name = `${src2.name as string} (Copy)`;
    copy.sku = src2.sku ? `${src2.sku as string}-COPY-${Date.now().toString(36)}` : null;
    copy.barcode = null;
    copy.status = "draft";
    copy.created_by = context.userId;
    copy.updated_by = context.userId;
    const { data: row, error: e2 } = await context.supabase.from("products").insert(copy as never).select().single();
    if (e2) throw new Error(e2.message);
    return row;
  });

export const bulkUpdateProducts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    ids: z.array(z.string().uuid()).min(1).max(500),
    values: ProductValues,
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_WRITE);
    const payload = { ...clean(data.values), updated_by: context.userId };
    const { error } = await context.supabase.from("products")
      .update(payload as never).in("id", data.ids).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true, count: data.ids.length };
  });

export const bulkArchiveProducts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    ids: z.array(z.string().uuid()).min(1).max(500),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_WRITE);
    const { error } = await context.supabase.from("products")
      .update({ deleted_at: new Date().toISOString(), status: "archived" } as never)
      .in("id", data.ids).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true, count: data.ids.length };
  });

export const importProducts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    rows: z.array(z.record(z.string(), z.unknown())).min(1).max(2000),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_WRITE);
    const errors: { row: number; error: string }[] = [];
    const ok: unknown[] = [];
    for (let i = 0; i < data.rows.length; i++) {
      const r = clean(data.rows[i]);
      if (!r.name) { errors.push({ row: i + 1, error: "Missing name" }); continue; }
      if (!r.product_type) r.product_type = "physical";
      if (!r.status) r.status = "active";
      const payload = { ...r, company_id: data.companyId, created_by: context.userId, updated_by: context.userId };
      const { data: row, error } = await context.supabase
        .from("products").insert(payload as never).select("id, name, sku").single();
      if (error) errors.push({ row: i + 1, error: error.message });
      else ok.push(row);
    }
    return { imported: ok.length, failed: errors.length, errors };
  });

/* ================= SUB-RESOURCES (generic) ================= */

const SubTables = z.enum([
  "product_variants", "product_barcodes", "product_images",
  "product_documents", "product_bundle_items", "product_relationships",
]);

export const listSub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    table: SubTables,
    productId: z.string().uuid().optional(),
    bundleId: z.string().uuid().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_READ);
    // Union of sub-tables → use loose typing to bypass narrowed column types
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q: any = (context.supabase.from(data.table) as any).select("*").eq("company_id", data.companyId);
    if (data.table === "product_bundle_items" && data.bundleId) {
      q = q.eq("bundle_product_id", data.bundleId);
    } else if (data.productId) {
      q = q.eq("product_id", data.productId);
    }
    const { data: rows, error } = await q.order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (JSON.parse(JSON.stringify(rows ?? [])) as any[]);
  });

export const createSub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    table: SubTables,
    values: z.record(z.string(), z.unknown()),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_WRITE);
    const payload = {
      ...clean(data.values),
      company_id: data.companyId,
      ...(("created_by" in (data.values ?? {})) ? {} : { created_by: context.userId }),
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: row, error } = await (context.supabase.from(data.table) as any)
      .insert(payload).select().single();
    if (error) throw new Error((error as { message: string }).message);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return JSON.parse(JSON.stringify(row)) as any;
  });

export const updateSub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    table: SubTables,
    id: z.string().uuid(),
    values: z.record(z.string(), z.unknown()),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_WRITE);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: row, error } = await (context.supabase.from(data.table) as any)
      .update(clean(data.values))
      .eq("id", data.id).eq("company_id", data.companyId).select().single();
    if (error) throw new Error((error as { message: string }).message);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return JSON.parse(JSON.stringify(row)) as any;
  });

export const deleteSub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), table: SubTables, id: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_WRITE);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (context.supabase.from(data.table) as any)
      .delete().eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error((error as { message: string }).message);
    return { ok: true };
  });

/* ================= PRICE HISTORY ================= */

export const listPriceHistory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), productId: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_READ);
    const { data: rows, error } = await context.supabase
      .from("product_price_history").select("*")
      .eq("company_id", data.companyId).eq("product_id", data.productId)
      .order("effective_from", { ascending: false }).limit(500);
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

/* ================= BARCODE LOOKUP (Barcode Manager / POS-ready) ================= */

export const lookupByBarcode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), code: z.string().min(1).max(200),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_READ);
    const [{ data: main }, { data: extra }, { data: variant }] = await Promise.all([
      context.supabase.from("products").select("*")
        .eq("company_id", data.companyId).eq("barcode", data.code).is("deleted_at", null).maybeSingle(),
      context.supabase.from("product_barcodes").select("*, products(*)")
        .eq("company_id", data.companyId).eq("code", data.code).maybeSingle(),
      context.supabase.from("product_variants").select("*, products(*)")
        .eq("company_id", data.companyId).eq("barcode", data.code).is("deleted_at", null).maybeSingle(),
    ]);
    return { product: main, barcode: extra, variant };
  });

/* ================= FAVORITES / RECENTLY VIEWED ================= */

export const toggleFavorite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), productId: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_READ);
    const { data: existing } = await context.supabase.from("favorite_products")
      .select("id").eq("user_id", context.userId).eq("product_id", data.productId).maybeSingle();
    if (existing) {
      await context.supabase.from("favorite_products").delete().eq("id", existing.id);
      return { favorited: false };
    }
    await context.supabase.from("favorite_products").insert({
      company_id: data.companyId, user_id: context.userId, product_id: data.productId,
    } as never);
    return { favorited: true };
  });

export const recordViewed = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), productId: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_READ);
    await context.supabase.from("recently_viewed_products").insert({
      company_id: data.companyId, user_id: context.userId, product_id: data.productId,
    } as never);
    return { ok: true };
  });

/* ================= DASHBOARD ================= */

export const productDashboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, PRODUCT_READ);
    const base = () => context.supabase.from("products").select("id", { count: "exact", head: true }).eq("company_id", data.companyId);
    const [total, active, draft, archived, featured, byType] = await Promise.all([
      base().is("deleted_at", null),
      base().is("deleted_at", null).eq("status", "active"),
      base().is("deleted_at", null).eq("status", "draft"),
      base().not("deleted_at", "is", null),
      base().is("deleted_at", null).eq("is_featured", true),
      context.supabase.from("products").select("product_type").eq("company_id", data.companyId).is("deleted_at", null),
    ]);
    const typeCounts: Record<string, number> = {};
    for (const r of byType.data ?? []) {
      const t = (r as { product_type: string }).product_type;
      typeCounts[t] = (typeCounts[t] ?? 0) + 1;
    }
    return {
      total: total.count ?? 0,
      active: active.count ?? 0,
      draft: draft.count ?? 0,
      archived: archived.count ?? 0,
      featured: featured.count ?? 0,
      byType: typeCounts,
    };
  });
