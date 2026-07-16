import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, WRITE_ROLES } from "@/lib/accounting/_helpers";

export type Frequency = "daily" | "weekly" | "monthly" | "quarterly" | "yearly";
export type ScheduleStatus = "active" | "paused" | "cancelled";

export function computeNextRun(from: Date, freq: Frequency): Date {
  const d = new Date(from);
  switch (freq) {
    case "daily":     d.setUTCDate(d.getUTCDate() + 1); break;
    case "weekly":    d.setUTCDate(d.getUTCDate() + 7); break;
    case "monthly":   d.setUTCMonth(d.getUTCMonth() + 1); break;
    case "quarterly": d.setUTCMonth(d.getUTCMonth() + 3); break;
    case "yearly":    d.setUTCFullYear(d.getUTCFullYear() + 1); break;
  }
  return d;
}

const CompanyOnly = z.object({ companyId: z.string().uuid() });

export const listSchedules = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CompanyOnly.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: rows, error } = await context.supabase
      .from("report_schedules" as any)
      .select("*")
      .eq("company_id", data.companyId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const listScheduleRuns = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    scheduleId: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: rows, error } = await context.supabase
      .from("report_schedule_runs" as any)
      .select("*")
      .eq("company_id", data.companyId)
      .eq("schedule_id", data.scheduleId)
      .order("started_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

const CreateInput = z.object({
  companyId: z.string().uuid(),
  branchId: z.string().uuid().optional().nullable(),
  name: z.string().min(1),
  reportKey: z.string().min(1),
  templateId: z.string().uuid().optional().nullable(),
  frequency: z.enum(["daily","weekly","monthly","quarterly","yearly"]),
  recipients: z.array(z.string().email()).default([]),
  params: z.record(z.string(), z.unknown()).default({}),
  notes: z.string().optional().nullable(),
});

export const createSchedule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const nextRun = computeNextRun(new Date(), data.frequency).toISOString();
    const { data: row, error } = await context.supabase
      .from("report_schedules" as any)
      .insert({
        company_id: data.companyId,
        branch_id: data.branchId ?? null,
        user_id: context.userId,
        name: data.name,
        report_key: data.reportKey,
        template_id: data.templateId ?? null,
        frequency: data.frequency,
        recipients: data.recipients,
        params: data.params,
        notes: data.notes ?? null,
        next_run_at: nextRun,
        status: "active",
      } as any)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const UpdateStatus = z.object({
  companyId: z.string().uuid(),
  id: z.string().uuid(),
  status: z.enum(["active","paused","cancelled"]),
});
export const updateScheduleStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateStatus.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { error } = await context.supabase
      .from("report_schedules" as any)
      .update({ status: data.status } as any)
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteSchedule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), id: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { error } = await context.supabase
      .from("report_schedules" as any)
      .delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// "Run Now" — logs a run and advances next_run_at. No delivery yet (scheduler foundation only).
export const runScheduleNow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), id: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const startedAt = new Date();
    const { data: sched, error: e0 } = await context.supabase
      .from("report_schedules" as any)
      .select("id, frequency, status")
      .eq("id", data.id).maybeSingle();
    if (e0) throw new Error(e0.message);
    if (!sched) throw new Error("Schedule not found");
    if ((sched as any).status !== "active") throw new Error("Schedule is not active");

    const { data: run, error: e1 } = await context.supabase
      .from("report_schedule_runs" as any)
      .insert({
        company_id: data.companyId,
        schedule_id: data.id,
        status: "running",
        started_at: startedAt.toISOString(),
        triggered_by: context.userId,
      } as any)
      .select("id").single();
    if (e1) throw new Error(e1.message);

    // No delivery pipeline yet — mark success immediately.
    const finishedAt = new Date();
    const durationMs = finishedAt.getTime() - startedAt.getTime();
    const nextRun = computeNextRun(finishedAt, (sched as any).frequency);
    await context.supabase.from("report_schedule_runs" as any).update({
      status: "success",
      finished_at: finishedAt.toISOString(),
      duration_ms: durationMs,
    } as any).eq("id", (run as any).id);
    await context.supabase.from("report_schedules" as any).update({
      last_run_at: finishedAt.toISOString(),
      next_run_at: nextRun.toISOString(),
    } as any).eq("id", data.id);

    return { ok: true, runId: (run as any).id, nextRun: nextRun.toISOString() };
  });
