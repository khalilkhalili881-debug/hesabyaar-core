import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES } from "@/lib/accounting/_helpers";
import { openBalance, sumPaidByInvoice } from "./open-balance";

/** Posted payments matched to the given invoices, summed per invoice. */
async function paidByInvoice(supabase: any, companyId: string, kind: "customer" | "supplier", ids: string[]) {
  const target = kind === "customer" ? "sales_invoice" : "purchase_invoice";
  const rows: Array<{ target_id: string; amount: number }> = [];
  for (let i = 0; i < ids.length; i += 150) {
    const { data, error } = await supabase
      .from("payment_allocations")
      .select("target_id, amount, treasury_transactions!inner(status, deleted_at)")
      .eq("company_id", companyId)
      .eq("target_type", target)
      .in("target_id", ids.slice(i, i + 150))
      .eq("treasury_transactions.status", "posted")
      .is("treasury_transactions.deleted_at", null);
    if (error) throw new Error(error.message);
    rows.push(...((data ?? []) as Array<{ target_id: string; amount: number }>));
  }
  return sumPaidByInvoice(rows);
}

/**
 * CRM analytics helpers — additive read-only aggregates over certified
 * sales_invoices / purchase_invoices / treasury_transactions data.
 * Does not modify posting rules, ledgers, or business logic.
 */

const Base = z.object({
  companyId: z.string().uuid(),
  partnerId: z.string().uuid(),
  from: z.string().optional(),
  to: z.string().optional(),
});

type Kind = "customer" | "supplier";

function bucket(days: number): "current" | "d1_30" | "d31_60" | "d61_90" | "d90p" {
  if (days <= 0) return "current";
  if (days <= 30) return "d1_30";
  if (days <= 60) return "d31_60";
  if (days <= 90) return "d61_90";
  return "d90p";
}

async function statementImpl(
  supabase: any,
  companyId: string,
  partnerId: string,
  kind: Kind,
  from?: string,
  to?: string,
) {

  const invTable = kind === "customer" ? "sales_invoices" : "purchase_invoices";
  const txnTypes = kind === "customer" ? ["receipt", "receipt_refund"] : ["payment", "payment_refund"];

  let invQ = supabase
    .from(invTable)
    .select("id, doc_no, doc_date, due_date, total, status, currency_code, journal_entry_id")
    .eq("company_id", companyId)
    .eq("partner_id", partnerId)
    .is("deleted_at", null)
    .order("doc_date", { ascending: true });
  if (from) invQ = invQ.gte("doc_date", from);
  if (to) invQ = invQ.lte("doc_date", to);
  const { data: invoices, error: e1 } = await invQ;
  if (e1) throw new Error(e1.message);

  let payQ = supabase
    .from("treasury_transactions")
    .select("id, doc_no, doc_date, doc_type, amount, currency_code, reference, description, status")
    .eq("company_id", companyId)
    .eq("partner_id", partnerId)
    .is("deleted_at", null)
    .in("doc_type", txnTypes as never)
    .order("doc_date", { ascending: true });
  if (from) payQ = payQ.gte("doc_date", from);
  if (to) payQ = payQ.lte("doc_date", to);
  const { data: payments, error: e2 } = await payQ;
  if (e2) throw new Error(e2.message);

  const rawInv = (invoices ?? []) as Array<Record<string, any>>;
  const paidMap = await paidByInvoice(supabase, companyId, kind, rawInv.map((r) => String(r.id)));
  // Unpaid = total minus posted payments matched to the invoice (same rule as the aging report).
  const inv: Array<Record<string, any>> = rawInv.map((r) => {
    const b = openBalance(r as any, paidMap.get(String(r.id)) ?? 0);
    return { ...r, paid_amount: b.paid, balance_due: b.open };
  });
  const pay = (payments ?? []) as Array<Record<string, any>>;

  const lines: Array<{
    date: string; doc_no: string | null; kind: "invoice" | "payment";
    debit: number; credit: number; balance: number; status: string;
  }> = [];
  const combined: Array<Record<string, any> & { _k: "invoice" | "payment" }> = ([
    ...inv.map((r) => ({ ...r, _k: "invoice" })),
    ...pay.map((r) => ({ ...r, _k: "payment" })),
  ] as Array<Record<string, any> & { _k: "invoice" | "payment" }>)
    .sort((a, b) => String(a.doc_date).localeCompare(String(b.doc_date)));



  let bal = 0;
  for (const r of combined) {
    const amt = Number(r.total ?? r.amount ?? 0) || 0;
    const isInv = r._k === "invoice";
    // customer invoice = debit (receivable up); customer payment = credit (receivable down).
    // supplier invoice = credit (payable up); supplier payment = debit (payable down).
    const debit = kind === "customer" ? (isInv ? amt : 0) : (isInv ? 0 : amt);
    const credit = kind === "customer" ? (isInv ? 0 : amt) : (isInv ? amt : 0);
    bal += debit - credit;
    lines.push({
      date: String(r.doc_date),
      doc_no: (r.doc_no as string | null) ?? null,
      kind: r._k,
      debit, credit, balance: bal,
      status: String(r.status ?? ""),
    });
  }

  // Aging on open invoices only
  const today = new Date();
  const aging = { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, d90p: 0, total: 0 };
  for (const r of inv) {
    const open = Number(r.balance_due ?? 0) || 0;
    if (open <= 0.0001) continue;
    const dueStr = (r.due_date as string) ?? (r.doc_date as string);
    const due = new Date(dueStr);
    const days = Math.floor((today.getTime() - due.getTime()) / 86400000);
    const b = bucket(days);
    aging[b] += open;
    aging.total += open;
  }

  const totals = {
    invoiced: inv.reduce((s, r) => s + (Number(r.total) || 0), 0),
    paid: inv.reduce((s, r) => s + (Number(r.paid_amount) || 0), 0),
    outstanding: inv.reduce((s, r) => s + (Number(r.balance_due) || 0), 0),
    invoiceCount: inv.length,
    paymentCount: pay.length,
  };

  return { kind, lines, invoices: inv, payments: pay, aging, totals };
}

export const getPartnerStatement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Base.extend({ kind: z.enum(["customer", "supplier"]) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    return statementImpl(context.supabase, data.companyId, data.partnerId, data.kind, data.from, data.to);
  });

const ListAgingInput = z.object({
  companyId: z.string().uuid(),
  kind: z.enum(["customer", "supplier"]),
  asOf: z.string().optional(),
  limit: z.number().int().min(1).max(500).optional().default(200),
});

export const listPartnerAging = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListAgingInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    // Same source as the aging report: invoice totals minus posted matched payments.
    const { data: rows, error } = await (context.supabase as any).rpc("fin_aging", {
      _company: data.companyId,
      _entity: data.kind === "customer" ? "receivable" : "payable",
      _as_of: (data.asOf ?? new Date().toISOString()).slice(0, 10),
    });
    if (error) throw new Error(error.message);
    const map = new Map<string, {
      partner_id: string; partner_name: string;
      current: number; d1_30: number; d31_60: number; d61_90: number; d90p: number; total: number;
    }>();
    for (const r of (rows ?? []) as Array<Record<string, any>>) {
      if (!r.partner_id) continue;
      map.set(String(r.partner_id), {
        partner_id: String(r.partner_id), partner_name: (r.partner_name as string) ?? "—",
        current: Number(r.current_bucket) || 0, d1_30: Number(r.d_30) || 0, d31_60: Number(r.d_60) || 0,
        d61_90: Number(r.d_90) || 0, d90p: Number(r.over_90) || 0, total: Number(r.total) || 0,
      });
    }
    const arr = Array.from(map.values()).sort((a, b) => b.total - a.total).slice(0, data.limit);
    const summary = arr.reduce((acc, r) => ({
      current: acc.current + r.current, d1_30: acc.d1_30 + r.d1_30,
      d31_60: acc.d31_60 + r.d31_60, d61_90: acc.d61_90 + r.d61_90,
      d90p: acc.d90p + r.d90p, total: acc.total + r.total,
    }), { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, d90p: 0, total: 0 });
    return { rows: arr, summary };
  });

const TopInput = z.object({
  companyId: z.string().uuid(),
  kind: z.enum(["customer", "supplier"]),
  from: z.string().optional(),
  to: z.string().optional(),
  limit: z.number().int().min(1).max(50).optional().default(10),
});

export const listTopPartners = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => TopInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const invTable = data.kind === "customer" ? "sales_invoices" : "purchase_invoices";
    let q = context.supabase
      .from(invTable)
      .select("partner_id, partner_name, total")
      .eq("company_id", data.companyId)
      .is("deleted_at", null)
      .limit(5000);
    if (data.from) q = q.gte("doc_date", data.from);
    if (data.to) q = q.lte("doc_date", data.to);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    const map = new Map<string, { partner_id: string; partner_name: string; total: number; count: number }>();
    for (const r of (rows ?? []) as Array<Record<string, any>>) {
      if (!r.partner_id) continue;
      const key = String(r.partner_id);
      const cur = map.get(key) ?? { partner_id: key, partner_name: (r.partner_name as string) ?? "—", total: 0, count: 0 };
      cur.total += Number(r.total) || 0;
      cur.count += 1;
      map.set(key, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total).slice(0, data.limit);
  });
