import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, WRITE_ROLES, type AppRole } from "@/lib/accounting/_helpers";
import { MASTER_TABLES, type MasterTable } from "./tables";

const WAREHOUSE_TABLES: MasterTable[] = ["warehouses", "warehouse_locations"];
// "warehouse_manager" exists in the DB enum but may not yet be reflected in generated types.
const WRITE_WITH_WH = [...WRITE_ROLES, "warehouse_manager" as AppRole];

function writeRolesFor(table: MasterTable): AppRole[] {
  return WAREHOUSE_TABLES.includes(table) ? WRITE_WITH_WH : WRITE_ROLES;
}

const TableEnum = z.enum(MASTER_TABLES);

const ListInput = z.object({
  table: TableEnum,
  companyId: z.string().uuid(),
  includeDeleted: z.boolean().optional().default(false),
});
const CreateInput = z.object({
  table: TableEnum,
  companyId: z.string().uuid(),
  values: z.record(z.string(), z.unknown()),
});
const UpdateInput = z.object({
  table: TableEnum,
  companyId: z.string().uuid(),
  id: z.string().uuid(),
  values: z.record(z.string(), z.unknown()),
});
const IdInput = z.object({
  table: TableEnum,
  companyId: z.string().uuid(),
  id: z.string().uuid(),
});

// Disallow client from setting these directly — server controls them.
const PROTECTED_FIELDS = new Set([
  "id",
  "company_id",
  "created_at",
  "updated_at",
  "deleted_at",
  "created_by",
  "updated_by",
]);
function sanitize(values: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(values)) {
    if (PROTECTED_FIELDS.has(k)) continue;
    if (v === "") {
      out[k] = null;
      continue;
    }
    out[k] = v;
  }
  return out;
}

export const listMaster = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    let q = context.supabase
      // table name is type-narrowed by zod to the whitelist
      .from(data.table as MasterTable)
      .select("*")
      .eq("company_id", data.companyId);
    if (!data.includeDeleted) q = q.is("deleted_at", null);
    const { data: rows, error } = await q.order("sort_order", { ascending: true }).order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const createMaster = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, writeRolesFor(data.table));
    const payload = {
      ...sanitize(data.values),
      company_id: data.companyId,
      created_by: context.userId,
      updated_by: context.userId,
    };
    const { data: row, error } = await context.supabase
      .from(data.table as MasterTable)
      .insert(payload as never)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateMaster = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, writeRolesFor(data.table));
    const payload = { ...sanitize(data.values), updated_by: context.userId };
    const { data: row, error } = await context.supabase
      .from(data.table as MasterTable)
      .update(payload as never)
      .eq("id", data.id)
      .eq("company_id", data.companyId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const archiveMaster = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, writeRolesFor(data.table));
    const { error } = await context.supabase
      .from(data.table as MasterTable)
      .update({ deleted_at: new Date().toISOString() } as never)
      .eq("id", data.id)
      .eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const restoreMaster = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, writeRolesFor(data.table));
    const { error } = await context.supabase
      .from(data.table as MasterTable)
      .update({ deleted_at: null } as never)
      .eq("id", data.id)
      .eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
