import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, TREASURY_WRITE, TREASURY_POST, TREASURY_ADMIN } from "@/lib/accounting/_helpers";
import { sanitizeSearchTerm } from "@/lib/query-safe";
import { POSTING_RULE_FOR, TREASURY_DOC_TYPES, VOUCHER_FOR, type TreasuryDocType } from "./config";

const DocType = z.enum(TREASURY_DOC_TYPES as unknown as [TreasuryDocType, ...TreasuryDocType[]]);

// ================ ACCOUNTS ================
const AccountInput = z.object({
  companyId: z.string().uuid(),
  id: z.string().uuid().optional(),
  branch_id: z.string().uuid().nullish(),
  code: z.string().max(40).nullish(),
  name: z.string().trim().min(1).max(160),
  account_type: z.enum(["cash", "petty_cash", "bank_current", "bank_savings", "bank_fx"]),
  currency_code: z.string().length(3),
  gl_account_id: z.string().uuid().nullish(),
  bank_name: z.string().max(160).nullish(),
  bank_branch: z.string().max(160).nullish(),
  account_number: z.string().max(60).nullish(),
  iban: z.string().max(50).nullish(),
  swift: z.string().max(20).nullish(),
  opening_balance: z.number().default(0),
  is_active: z.boolean().default(true),
  notes: z.string().nullish(),
});

export const listTreasuryAccounts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    accountType: z.string().optional(),
    activeOnly: z.boolean().optional().default(false),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const sb = context.supabase as any;
    let q = sb.from("treasury_accounts").select("*, chart_of_accounts(code, name)")
      .eq("company_id", data.companyId).is("deleted_at", null);
    if (data.accountType) q = q.eq("account_type", data.accountType);
    if (data.activeOnly) q = q.eq("is_active", true);
    q = q.order("account_type").order("name");
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const saveTreasuryAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => AccountInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TREASURY_ADMIN);
    const sb = context.supabase as any;
    const { companyId, id, ...patch } = data;
    if (id) {
      const { data: row, error } = await sb.from("treasury_accounts")
        .update(patch).eq("id", id).eq("company_id", companyId).select().single();
      if (error) throw new Error(error.message);
      return row;
    }
    const { data: row, error } = await sb.from("treasury_accounts")
      .insert({ ...patch, company_id: companyId, created_by: context.userId })
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const archiveTreasuryAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TREASURY_ADMIN);
    const sb = context.supabase as any;
    const { error } = await sb.from("treasury_accounts")
      .update({ deleted_at: new Date().toISOString(), is_active: false })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// Balance = opening + sum(posted receipts in) - sum(posted payments out) + transfers.
export const getAccountBalances = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const sb = context.supabase as any;
    const { data: accounts, error: aErr } = await sb.from("treasury_accounts")
      .select("id, name, code, account_type, currency_code, opening_balance, is_active")
      .eq("company_id", data.companyId).is("deleted_at", null);
    if (aErr) throw new Error(aErr.message);
    const { data: txns, error: tErr } = await sb.from("treasury_transactions")
      .select("from_account_id, to_account_id, doc_type, amount, to_amount, status")
      .eq("company_id", data.companyId).eq("status", "posted");
    if (tErr) throw new Error(tErr.message);
    const bal = new Map<string, number>();
    for (const a of accounts ?? []) bal.set(a.id, Number(a.opening_balance ?? 0));
    for (const t of txns ?? []) {
      const isReceipt = t.doc_type === "cash_receipt" || t.doc_type === "bank_receipt";
      const isPayment = t.doc_type === "cash_payment" || t.doc_type === "bank_payment" ||
        t.doc_type === "petty_cash_expense" || t.doc_type === "cash_adjustment";
      const isTransfer = !isReceipt && !isPayment;
      const amount = Number(t.amount ?? 0);
      const toAmount = Number(t.to_amount ?? amount);
      if (isReceipt && t.from_account_id) bal.set(t.from_account_id, (bal.get(t.from_account_id) ?? 0) + amount);
      if (isPayment && t.from_account_id) bal.set(t.from_account_id, (bal.get(t.from_account_id) ?? 0) - amount);
      if (isTransfer) {
        if (t.from_account_id) bal.set(t.from_account_id, (bal.get(t.from_account_id) ?? 0) - amount);
        if (t.to_account_id) bal.set(t.to_account_id, (bal.get(t.to_account_id) ?? 0) + toAmount);
      }
    }
    return (accounts ?? []).map((a: any) => ({ ...a, balance: bal.get(a.id) ?? 0 }));
  });

// ================ TRANSACTIONS ================
const HeaderInput = z.object({
  companyId: z.string().uuid(),
  id: z.string().uuid().optional(),
  doc_type: DocType,
  doc_date: z.string(),
  branch_id: z.string().uuid().nullish(),
  from_account_id: z.string().uuid().nullish(),
  to_account_id: z.string().uuid().nullish(),
  partner_id: z.string().uuid().nullish(),
  payment_method_id: z.string().uuid().nullish(),
  currency_code: z.string().length(3),
  exchange_rate: z.number().default(1),
  amount: z.number().positive(),
  to_amount: z.number().nullish(),
  to_exchange_rate: z.number().nullish(),
  reference: z.string().nullish(),
  description: z.string().nullish(),
});

export const listTreasuryTxns = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    docTypes: z.array(DocType).optional(),
    status: z.string().optional(),
    partnerId: z.string().uuid().nullish(),
    accountId: z.string().uuid().nullish(),
    fromDate: z.string().optional(),
    toDate: z.string().optional(),
    search: z.string().optional().default(""),
    page: z.number().int().min(1).default(1),
    pageSize: z.number().int().min(1).max(200).default(50),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const sb = context.supabase as any;
    let q = sb.from("treasury_transactions")
      .select("*, business_partners(id, display_name), from_account:from_account_id(id,name,currency_code), to_account:to_account_id(id,name,currency_code)", { count: "exact" })
      .eq("company_id", data.companyId).is("deleted_at", null);
    if (data.docTypes?.length) q = q.in("doc_type", data.docTypes);
    if (data.status) q = q.eq("status", data.status);
    if (data.partnerId) q = q.eq("partner_id", data.partnerId);
    if (data.accountId) q = q.or(`from_account_id.eq.${data.accountId},to_account_id.eq.${data.accountId}`);
    if (data.fromDate) q = q.gte("doc_date", data.fromDate);
    if (data.toDate) q = q.lte("doc_date", data.toDate);
    if (data.search) { const s = sanitizeSearchTerm(data.search); if (s) q = q.or(`doc_no.ilike.%${s}%,reference.ilike.%${s}%,description.ilike.%${s}%`); }
    const from = (data.page - 1) * data.pageSize;
    q = q.order("doc_date", { ascending: false }).order("created_at", { ascending: false })
      .range(from, from + data.pageSize - 1);
    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], total: count ?? 0 };
  });

export const getTreasuryTxn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const sb = context.supabase as any;
    const { data: header, error } = await sb.from("treasury_transactions")
      .select("*, business_partners(id, display_name), from_account:from_account_id(id,name,currency_code), to_account:to_account_id(id,name,currency_code)")
      .eq("id", data.id).eq("company_id", data.companyId).single();
    if (error) throw new Error(error.message);
    const { data: allocations } = await sb.from("payment_allocations")
      .select("*").eq("treasury_txn_id", data.id);
    return { header, allocations: allocations ?? [] };
  });

export const saveTreasuryTxn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => HeaderInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TREASURY_WRITE);
    const sb = context.supabase as any;
    const { companyId, id, ...rest } = data;
    const amountBase = Number(rest.amount) * Number(rest.exchange_rate ?? 1);
    const patch: Record<string, unknown> = { ...rest, company_id: companyId, amount_base: amountBase };
    if (id) {
      // block editing posted docs
      const { data: cur } = await sb.from("treasury_transactions").select("status").eq("id", id).eq("company_id", companyId).single();
      if (cur?.status !== "draft") throw new Error("Only draft transactions can be edited");
      const { data: row, error } = await sb.from("treasury_transactions")
        .update(patch).eq("id", id).eq("company_id", companyId).select().single();
      if (error) throw new Error(error.message);
      return row;
    }
    const { data: docNo, error: nErr } = await sb.rpc("next_treasury_doc_no", {
      _company: companyId, _type: rest.doc_type,
    });
    if (nErr) throw new Error(nErr.message);
    const { data: row, error } = await sb.from("treasury_transactions")
      .insert({ ...patch, doc_no: docNo, status: "draft", created_by: context.userId })
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteTreasuryTxn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TREASURY_WRITE);
    const sb = context.supabase as any;
    const { data: cur } = await sb.from("treasury_transactions").select("status").eq("id", data.id).eq("company_id", data.companyId).single();
    if (cur?.status !== "draft") throw new Error("Only draft transactions can be deleted");
    const { error } = await sb.from("treasury_transactions")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---- Post: build a JE using posting rules and call post_journal ----
export const postTreasuryTxn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TREASURY_POST);
    const sb = context.supabase as any;

    const { data: txn, error } = await sb.from("treasury_transactions")
      .select("*").eq("id", data.id).eq("company_id", data.companyId).single();
    if (error) throw new Error(error.message);
    if (txn.status !== "draft") throw new Error("Only draft transactions can be posted");
    if (txn.journal_entry_id) throw new Error("Already posted");

    const ruleCode = POSTING_RULE_FOR[txn.doc_type as TreasuryDocType];
    const voucherType = VOUCHER_FOR[txn.doc_type as TreasuryDocType];

    const { data: rule } = await sb.from("posting_rules")
      .select("*").eq("company_id", data.companyId).eq("code", ruleCode).maybeSingle();
    if (!rule || !rule.is_active) {
      throw new Error(`Posting rule ${ruleCode} is missing or inactive. Configure it under Accounting → Posting Rules.`);
    }

    // Resolve accounts:
    // - Receipts:  Debit = from_account.gl_account | rule.debit_account_id     ; Credit = rule.credit_account_id (AR / income)
    // - Payments:  Debit = rule.debit_account_id (AP / expense)                 ; Credit = from_account.gl_account | rule.credit_account_id
    // - Transfers: Debit = to_account.gl_account | rule.debit_account_id       ; Credit = from_account.gl_account | rule.credit_account_id
    const isReceipt = txn.doc_type === "cash_receipt" || txn.doc_type === "bank_receipt";
    const isPayment = txn.doc_type === "cash_payment" || txn.doc_type === "bank_payment"
      || txn.doc_type === "petty_cash_expense" || txn.doc_type === "cash_adjustment";

    let fromGl: string | null = null;
    let toGl: string | null = null;
    if (txn.from_account_id) {
      const { data: fa } = await sb.from("treasury_accounts").select("gl_account_id, currency_code")
        .eq("id", txn.from_account_id).single();
      fromGl = fa?.gl_account_id ?? null;
    }
    if (txn.to_account_id) {
      const { data: ta } = await sb.from("treasury_accounts").select("gl_account_id, currency_code")
        .eq("id", txn.to_account_id).single();
      toGl = ta?.gl_account_id ?? null;
    }

    let debitAcc: string | null; let creditAcc: string | null;
    if (isReceipt) {
      debitAcc = fromGl ?? rule.debit_account_id;
      creditAcc = rule.credit_account_id;
    } else if (isPayment) {
      debitAcc = rule.debit_account_id;
      creditAcc = fromGl ?? rule.credit_account_id;
    } else {
      // transfer / fx
      debitAcc = toGl ?? rule.debit_account_id;
      creditAcc = fromGl ?? rule.credit_account_id;
    }
    if (!debitAcc || !creditAcc) {
      throw new Error(`Posting rule ${ruleCode} needs a debit and credit GL account (or link a GL account to the treasury account).`);
    }

    const amount = Number(txn.amount);
    const toAmount = Number(txn.to_amount ?? amount);
    const fxGainLoss = (isReceipt || isPayment) ? 0 : Number((toAmount - amount).toFixed(4));

    const { data: voucher, error: vErr } = await sb.rpc("next_voucher_number", {
      _company: data.companyId, _type: voucherType,
    });
    if (vErr) throw new Error(vErr.message);

    const { data: period } = await sb.from("accounting_periods")
      .select("id, fiscal_year_id").eq("company_id", data.companyId)
      .lte("start_date", txn.doc_date).gte("end_date", txn.doc_date).maybeSingle();

    const { data: settings } = await sb.from("accounting_settings")
      .select("default_currency_code").eq("company_id", data.companyId).maybeSingle();
    const currency = txn.currency_code || settings?.default_currency_code || "USD";

    const { data: header, error: hErr } = await sb.from("journal_entries").insert({
      company_id: data.companyId, branch_id: txn.branch_id ?? null,
      fiscal_year_id: period?.fiscal_year_id ?? null, period_id: period?.id ?? null,
      voucher_type: voucherType, voucher_number: voucher,
      posting_date: txn.doc_date, reference_number: txn.doc_no,
      reference_module: `treasury.${txn.doc_type}`, reference_id: txn.id,
      narration: txn.description || `${txn.doc_type} ${txn.doc_no}`, status: "draft",
      currency_code: currency, total_debit: amount, total_credit: amount,
      created_by: context.userId,
    }).select().single();
    if (hErr) throw new Error(hErr.message);

    const lines: any[] = [
      { journal_id: header.id, company_id: data.companyId, line_no: 1,
        account_id: debitAcc, debit: amount, credit: 0,
        currency_code: currency, exchange_rate: txn.exchange_rate ?? 1,
        branch_id: txn.branch_id ?? null, description: header.narration },
      { journal_id: header.id, company_id: data.companyId, line_no: 2,
        account_id: creditAcc, debit: 0, credit: amount,
        currency_code: currency, exchange_rate: txn.exchange_rate ?? 1,
        branch_id: txn.branch_id ?? null, description: header.narration },
    ];

    // FX gain/loss adjustment (transfer/fx where receiving amount differs from expected conversion)
    if (fxGainLoss !== 0) {
      const gainRuleCode = fxGainLoss > 0 ? "TREASURY_FX_GAIN" : "TREASURY_FX_LOSS";
      const { data: gainRule } = await sb.from("posting_rules")
        .select("debit_account_id, credit_account_id").eq("company_id", data.companyId).eq("code", gainRuleCode).maybeSingle();
      const gainAcc = fxGainLoss > 0 ? gainRule?.credit_account_id : gainRule?.debit_account_id;
      if (gainAcc) {
        // rebalance: add gain/loss line and adjust totals
        lines.push({
          journal_id: header.id, company_id: data.companyId, line_no: 3,
          account_id: gainAcc,
          debit: fxGainLoss < 0 ? Math.abs(fxGainLoss) : 0,
          credit: fxGainLoss > 0 ? fxGainLoss : 0,
          currency_code: currency, exchange_rate: 1,
          branch_id: txn.branch_id ?? null, description: `FX ${fxGainLoss > 0 ? "gain" : "loss"}`,
        });
        const newTotal = amount + Math.abs(fxGainLoss);
        await sb.from("journal_entries").update({ total_debit: newTotal, total_credit: newTotal }).eq("id", header.id);
        // Increase whichever side is short
        if (fxGainLoss > 0) {
          lines[0].debit = newTotal; // more DR to match new CR (credit + gain)
        } else {
          lines[1].credit = newTotal;
        }
      }
    }

    const { error: lErr } = await sb.from("journal_entry_lines").insert(lines);
    if (lErr) { await sb.from("journal_entries").delete().eq("id", header.id); throw new Error(lErr.message); }

    const { error: pErr } = await sb.rpc("post_journal", { _je_id: header.id });
    if (pErr) throw new Error(pErr.message);

    await sb.from("treasury_transactions").update({
      status: "posted", journal_entry_id: header.id,
      posted_at: new Date().toISOString(), posted_by: context.userId,
      fx_gain_loss: fxGainLoss,
    }).eq("id", txn.id);

    await sb.from("audit_trail").insert({
      company_id: data.companyId, entity: "treasury_transaction", entity_id: txn.id,
      action: "post", user_id: context.userId,
      details: { voucher_number: voucher, amount },
    });

    return { journal_entry_id: header.id, voucher_number: voucher };
  });

export const cancelTreasuryTxn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), id: z.string().uuid(), reason: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TREASURY_POST);
    const sb = context.supabase as any;
    const { data: txn } = await sb.from("treasury_transactions").select("*").eq("id", data.id).eq("company_id", data.companyId).single();
    if (!txn) throw new Error("Not found");
    if (txn.status === "cancelled") return { ok: true };

    if (txn.journal_entry_id) {
      await sb.rpc("reverse_journal", {
        _je_id: txn.journal_entry_id,
        _posting_date: new Date().toISOString().slice(0, 10),
        _narration: `Reversal of ${txn.doc_no}${data.reason ? ": " + data.reason : ""}`,
      });
    }
    await sb.from("treasury_transactions").update({
      status: "cancelled",
      cancelled_at: new Date().toISOString(),
      cancelled_by: context.userId,
      cancel_reason: data.reason ?? null,
    }).eq("id", data.id);
    await sb.from("audit_trail").insert({
      company_id: data.companyId, entity: "treasury_transaction", entity_id: data.id,
      action: "cancel", user_id: context.userId, details: { reason: data.reason ?? null },
    });
    return { ok: true };
  });

// ================ ALLOCATIONS ================
const AllocInput = z.object({
  companyId: z.string().uuid(),
  treasury_txn_id: z.string().uuid(),
  lines: z.array(z.object({
    id: z.string().uuid().optional(),
    target_type: z.enum(["sales_invoice", "purchase_invoice", "credit_note", "debit_note", "advance"]),
    target_id: z.string().uuid(),
    amount: z.number().positive(),
    currency_code: z.string().length(3),
    notes: z.string().nullish(),
  })),
});

export const saveAllocations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => AllocInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TREASURY_WRITE);
    const sb = context.supabase as any;
    const { data: txn } = await sb.from("treasury_transactions")
      .select("amount").eq("id", data.treasury_txn_id).eq("company_id", data.companyId).single();
    if (!txn) throw new Error("Transaction not found");
    const total = data.lines.reduce((s, l) => s + Number(l.amount), 0);
    if (total > Number(txn.amount) + 0.001) throw new Error(`Allocations (${total}) exceed transaction amount (${txn.amount})`);
    await sb.from("payment_allocations").delete().eq("treasury_txn_id", data.treasury_txn_id);
    if (data.lines.length) {
      const rows = data.lines.map((l) => ({
        company_id: data.companyId, treasury_txn_id: data.treasury_txn_id,
        target_type: l.target_type, target_id: l.target_id,
        amount: l.amount, currency_code: l.currency_code, notes: l.notes ?? null,
        created_by: context.userId,
      }));
      const { error } = await sb.from("payment_allocations").insert(rows);
      if (error) throw new Error(error.message);
    }
    return { ok: true, total };
  });

// Lists outstanding invoices for a partner (sales or purchase) — approximate: uses trade doc totals
// minus already-allocated amounts.
export const listOutstandingDocs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    partnerId: z.string().uuid(),
    side: z.enum(["customer", "supplier"]),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const sb = context.supabase as any;
    const invTable = data.side === "customer" ? "sales_invoices" : "purchase_invoices";
    const targetType = data.side === "customer" ? "sales_invoice" : "purchase_invoice";
    const { data: invs, error } = await sb.from(invTable)
      .select("id, doc_no, doc_date, total, currency_code, status")
      .eq("company_id", data.companyId).eq("partner_id", data.partnerId)
      .in("status", ["approved", "posted", "completed", "partial", "unpaid"])
      .is("deleted_at", null).order("doc_date", { ascending: true });
    if (error) throw new Error(error.message);
    const ids = (invs ?? []).map((r: any) => r.id);
    let allocMap = new Map<string, number>();
    if (ids.length) {
      const { data: allocs } = await sb.from("payment_allocations")
        .select("target_id, amount")
        .eq("company_id", data.companyId).eq("target_type", targetType).in("target_id", ids);
      for (const a of allocs ?? []) allocMap.set(a.target_id, (allocMap.get(a.target_id) ?? 0) + Number(a.amount));
    }
    return (invs ?? [])
      .map((r: any) => ({
        ...r, allocated: allocMap.get(r.id) ?? 0,
        outstanding: Math.max(0, Number(r.total ?? 0) - (allocMap.get(r.id) ?? 0)),
      }))
      .filter((r: any) => r.outstanding > 0.001);
  });
