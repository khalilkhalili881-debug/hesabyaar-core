
-- =========================================================
-- Reporting Phase 2 — analytics RPCs
-- Read-only. No schema changes. Reconcile with certified ledger.
-- =========================================================

-- Monthly trend series -----------------------------------------------
CREATE OR REPLACE FUNCTION public.fin_monthly_trend(
  _company UUID, _from DATE, _to DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE(
  period_month DATE,
  revenue NUMERIC, cogs NUMERIC, opex NUMERIC,
  other_income NUMERIC, other_expense NUMERIC,
  net_profit NUMERIC,
  cash_in NUMERIC, cash_out NUMERIC, cash_net NUMERIC
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH months AS (
    SELECT generate_series(date_trunc('month', _from)::date,
                           date_trunc('month', _to)::date,
                           interval '1 month')::date AS m
  ), je AS (
    SELECT date_trunc('month', je.posting_date)::date AS m,
           a.account_class::text AS ac,
           COALESCE(l.credit,0) - COALESCE(l.debit,0) AS credit_signed,
           COALESCE(l.debit,0)  - COALESCE(l.credit,0) AS debit_signed
      FROM public.journal_entries je
      JOIN public.journal_entry_lines l ON l.journal_id = je.id
      JOIN public.chart_of_accounts a ON a.id = l.account_id
     WHERE je.company_id = _company AND je.status='posted'
       AND je.posting_date BETWEEN _from AND _to
       AND (_branch IS NULL OR je.branch_id = _branch)
  ), agg AS (
    SELECT m,
      COALESCE(SUM(CASE WHEN ac='revenue' THEN credit_signed END),0) AS revenue,
      COALESCE(SUM(CASE WHEN ac='cogs' THEN debit_signed END),0) AS cogs,
      COALESCE(SUM(CASE WHEN ac='operating_expense' THEN debit_signed END),0) AS opex,
      COALESCE(SUM(CASE WHEN ac='other_income' THEN credit_signed END),0) AS other_income,
      COALESCE(SUM(CASE WHEN ac='other_expense' THEN debit_signed END),0) AS other_expense
    FROM je GROUP BY m
  ), cash AS (
    SELECT date_trunc('month', doc_date)::date AS m,
      COALESCE(SUM(CASE WHEN doc_type::text IN ('cash_receipt','bank_receipt','petty_cash_topup','bank_to_cash') THEN amount ELSE 0 END),0) AS cash_in,
      COALESCE(SUM(CASE WHEN doc_type::text IN ('cash_payment','bank_payment','petty_cash_expense','cash_to_bank') THEN amount ELSE 0 END),0) AS cash_out
    FROM public.treasury_transactions
    WHERE company_id=_company AND status='posted'
      AND doc_date BETWEEN _from AND _to
      AND (_branch IS NULL OR branch_id = _branch)
    GROUP BY 1
  )
  SELECT months.m,
    COALESCE(agg.revenue,0), COALESCE(agg.cogs,0), COALESCE(agg.opex,0),
    COALESCE(agg.other_income,0), COALESCE(agg.other_expense,0),
    COALESCE(agg.revenue,0) - COALESCE(agg.cogs,0) - COALESCE(agg.opex,0)
      + COALESCE(agg.other_income,0) - COALESCE(agg.other_expense,0) AS net_profit,
    COALESCE(cash.cash_in,0), COALESCE(cash.cash_out,0),
    COALESCE(cash.cash_in,0) - COALESCE(cash.cash_out,0)
  FROM months
  LEFT JOIN agg ON agg.m = months.m
  LEFT JOIN cash ON cash.m = months.m
  WHERE public.is_company_member(auth.uid(), _company)
  ORDER BY months.m;
$$;

-- Aging (receivables / payables) -------------------------------------
CREATE OR REPLACE FUNCTION public.fin_aging(
  _company UUID, _entity TEXT, _as_of DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE(
  partner_id UUID, partner_name TEXT,
  current_bucket NUMERIC, d_30 NUMERIC, d_60 NUMERIC, d_90 NUMERIC, over_90 NUMERIC,
  total NUMERIC
) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _entity = 'receivable' THEN
    RETURN QUERY
    SELECT bp.id, bp.name,
      COALESCE(SUM(CASE WHEN _as_of - COALESCE(si.due_date, si.doc_date) <=  0 THEN si.balance_due END),0),
      COALESCE(SUM(CASE WHEN _as_of - COALESCE(si.due_date, si.doc_date) BETWEEN 1  AND 30 THEN si.balance_due END),0),
      COALESCE(SUM(CASE WHEN _as_of - COALESCE(si.due_date, si.doc_date) BETWEEN 31 AND 60 THEN si.balance_due END),0),
      COALESCE(SUM(CASE WHEN _as_of - COALESCE(si.due_date, si.doc_date) BETWEEN 61 AND 90 THEN si.balance_due END),0),
      COALESCE(SUM(CASE WHEN _as_of - COALESCE(si.due_date, si.doc_date) > 90 THEN si.balance_due END),0),
      COALESCE(SUM(si.balance_due),0)
    FROM public.sales_invoices si
    JOIN public.business_partners bp ON bp.id = si.partner_id
    WHERE si.company_id=_company AND si.deleted_at IS NULL
      AND si.status IN ('posted','partial')
      AND si.doc_date <= _as_of
      AND COALESCE(si.balance_due,0) > 0
      AND (_branch IS NULL OR si.branch_id=_branch)
    GROUP BY bp.id, bp.name
    HAVING COALESCE(SUM(si.balance_due),0) <> 0
    ORDER BY 7 DESC;
  ELSIF _entity = 'payable' THEN
    RETURN QUERY
    SELECT bp.id, bp.name,
      COALESCE(SUM(CASE WHEN _as_of - COALESCE(pi.due_date, pi.doc_date) <=  0 THEN pi.balance_due END),0),
      COALESCE(SUM(CASE WHEN _as_of - COALESCE(pi.due_date, pi.doc_date) BETWEEN 1  AND 30 THEN pi.balance_due END),0),
      COALESCE(SUM(CASE WHEN _as_of - COALESCE(pi.due_date, pi.doc_date) BETWEEN 31 AND 60 THEN pi.balance_due END),0),
      COALESCE(SUM(CASE WHEN _as_of - COALESCE(pi.due_date, pi.doc_date) BETWEEN 61 AND 90 THEN pi.balance_due END),0),
      COALESCE(SUM(CASE WHEN _as_of - COALESCE(pi.due_date, pi.doc_date) > 90 THEN pi.balance_due END),0),
      COALESCE(SUM(pi.balance_due),0)
    FROM public.purchase_invoices pi
    JOIN public.business_partners bp ON bp.id = pi.partner_id
    WHERE pi.company_id=_company AND pi.deleted_at IS NULL
      AND pi.status IN ('posted','partial')
      AND pi.doc_date <= _as_of
      AND COALESCE(pi.balance_due,0) > 0
      AND (_branch IS NULL OR pi.branch_id=_branch)
    GROUP BY bp.id, bp.name
    HAVING COALESCE(SUM(pi.balance_due),0) <> 0
    ORDER BY 7 DESC;
  ELSE
    RAISE EXCEPTION 'Unknown aging entity %', _entity;
  END IF;
END $$;

-- Account ledger drill-through --------------------------------------
CREATE OR REPLACE FUNCTION public.fin_account_ledger(
  _company UUID, _account UUID, _from DATE, _to DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE(
  journal_id UUID, line_id UUID, posting_date DATE,
  voucher_type TEXT, voucher_number TEXT,
  reference_module TEXT, reference_id UUID, reference_number TEXT,
  narration TEXT, description TEXT,
  debit NUMERIC, credit NUMERIC, running_balance NUMERIC
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH opening AS (
    SELECT COALESCE(SUM(l.debit),0) - COALESCE(SUM(l.credit),0) AS bal
      FROM public.journal_entry_lines l
      JOIN public.journal_entries je ON je.id = l.journal_id
     WHERE l.company_id=_company AND l.account_id=_account
       AND je.status='posted' AND je.posting_date < _from
       AND (_branch IS NULL OR je.branch_id=_branch)
  ), lines AS (
    SELECT je.id AS journal_id, l.id AS line_id, je.posting_date,
           je.voucher_type::text, je.voucher_number,
           je.reference_module, je.reference_id, je.reference_number,
           je.narration, l.description,
           COALESCE(l.debit,0) AS debit, COALESCE(l.credit,0) AS credit,
           SUM(COALESCE(l.debit,0) - COALESCE(l.credit,0)) OVER (
             ORDER BY je.posting_date, je.voucher_number, l.line_no
             ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
           ) AS running_delta
      FROM public.journal_entry_lines l
      JOIN public.journal_entries je ON je.id = l.journal_id
     WHERE l.company_id=_company AND l.account_id=_account
       AND je.status='posted' AND je.posting_date BETWEEN _from AND _to
       AND (_branch IS NULL OR je.branch_id=_branch)
  )
  SELECT journal_id, line_id, posting_date, voucher_type, voucher_number,
         reference_module, reference_id, reference_number,
         narration, description, debit, credit,
         (SELECT bal FROM opening) + running_delta
    FROM lines
   WHERE public.is_company_member(auth.uid(), _company)
   ORDER BY posting_date, voucher_number;
$$;

-- Budget vs Actual ---------------------------------------------------
CREATE OR REPLACE FUNCTION public.fin_budget_vs_actual(
  _company UUID, _budget UUID, _branch UUID DEFAULT NULL
) RETURNS TABLE(
  account_id UUID, code TEXT, name TEXT, account_class TEXT,
  period_month DATE, budget_amount NUMERIC, actual_amount NUMERIC,
  variance NUMERIC, variance_pct NUMERIC
) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_start DATE; v_end DATE;
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT start_date, end_date INTO v_start, v_end
    FROM public.budgets WHERE id=_budget AND company_id=_company AND deleted_at IS NULL;
  IF v_start IS NULL THEN RAISE EXCEPTION 'Budget not found'; END IF;

  RETURN QUERY
  WITH bud AS (
    SELECT bl.account_id, date_trunc('month', bl.period_month)::date AS m,
           SUM(bl.amount)::NUMERIC AS budget_amount
      FROM public.budget_lines bl
     WHERE bl.budget_id=_budget AND bl.company_id=_company
       AND (_branch IS NULL OR bl.branch_id=_branch OR bl.branch_id IS NULL)
     GROUP BY bl.account_id, date_trunc('month', bl.period_month)
  ), act AS (
    SELECT l.account_id, date_trunc('month', je.posting_date)::date AS m,
           SUM(CASE WHEN a.normal_balance='debit'
                    THEN COALESCE(l.debit,0)-COALESCE(l.credit,0)
                    ELSE COALESCE(l.credit,0)-COALESCE(l.debit,0) END)::NUMERIC AS actual_amount
      FROM public.journal_entry_lines l
      JOIN public.journal_entries je ON je.id=l.journal_id
      JOIN public.chart_of_accounts a ON a.id=l.account_id
     WHERE l.company_id=_company AND je.status='posted'
       AND je.posting_date BETWEEN v_start AND v_end
       AND (_branch IS NULL OR je.branch_id=_branch)
     GROUP BY l.account_id, date_trunc('month', je.posting_date)
  ), merged AS (
    SELECT COALESCE(bud.account_id, act.account_id) AS account_id,
           COALESCE(bud.m, act.m) AS m,
           COALESCE(bud.budget_amount,0) AS budget_amount,
           COALESCE(act.actual_amount,0) AS actual_amount
      FROM bud FULL OUTER JOIN act ON bud.account_id=act.account_id AND bud.m=act.m
  )
  SELECT m.account_id, a.code, a.name, a.account_class::text, m.m,
         m.budget_amount, m.actual_amount,
         (m.actual_amount - m.budget_amount),
         CASE WHEN m.budget_amount=0 THEN NULL
              ELSE ((m.actual_amount - m.budget_amount)/ABS(m.budget_amount))*100 END
    FROM merged m
    JOIN public.chart_of_accounts a ON a.id=m.account_id
   ORDER BY a.code, m.m;
END $$;

-- Forecast vs Actual ------------------------------------------------
CREATE OR REPLACE FUNCTION public.fin_forecast_vs_actual(
  _company UUID, _forecast UUID, _branch UUID DEFAULT NULL
) RETURNS TABLE(
  account_id UUID, code TEXT, name TEXT, account_class TEXT,
  period_month DATE, forecast_amount NUMERIC, actual_amount NUMERIC,
  variance NUMERIC, variance_pct NUMERIC
) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_start DATE; v_end DATE;
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT start_date, end_date INTO v_start, v_end
    FROM public.forecasts WHERE id=_forecast AND company_id=_company AND deleted_at IS NULL;
  IF v_start IS NULL THEN RAISE EXCEPTION 'Forecast not found'; END IF;

  RETURN QUERY
  WITH fc AS (
    SELECT fl.account_id, date_trunc('month', fl.period_month)::date AS m,
           SUM(fl.amount)::NUMERIC AS forecast_amount
      FROM public.forecast_lines fl
     WHERE fl.forecast_id=_forecast AND fl.company_id=_company
       AND (_branch IS NULL OR fl.branch_id=_branch OR fl.branch_id IS NULL)
     GROUP BY fl.account_id, date_trunc('month', fl.period_month)
  ), act AS (
    SELECT l.account_id, date_trunc('month', je.posting_date)::date AS m,
           SUM(CASE WHEN a.normal_balance='debit'
                    THEN COALESCE(l.debit,0)-COALESCE(l.credit,0)
                    ELSE COALESCE(l.credit,0)-COALESCE(l.debit,0) END)::NUMERIC AS actual_amount
      FROM public.journal_entry_lines l
      JOIN public.journal_entries je ON je.id=l.journal_id
      JOIN public.chart_of_accounts a ON a.id=l.account_id
     WHERE l.company_id=_company AND je.status='posted'
       AND je.posting_date BETWEEN v_start AND v_end
       AND (_branch IS NULL OR je.branch_id=_branch)
     GROUP BY l.account_id, date_trunc('month', je.posting_date)
  ), merged AS (
    SELECT COALESCE(fc.account_id, act.account_id) AS account_id,
           COALESCE(fc.m, act.m) AS m,
           COALESCE(fc.forecast_amount,0) AS forecast_amount,
           COALESCE(act.actual_amount,0) AS actual_amount
      FROM fc FULL OUTER JOIN act ON fc.account_id=act.account_id AND fc.m=act.m
  )
  SELECT m.account_id, a.code, a.name, a.account_class::text, m.m,
         m.forecast_amount, m.actual_amount,
         (m.actual_amount - m.forecast_amount),
         CASE WHEN m.forecast_amount=0 THEN NULL
              ELSE ((m.actual_amount - m.forecast_amount)/ABS(m.forecast_amount))*100 END
    FROM merged m
    JOIN public.chart_of_accounts a ON a.id=m.account_id
   ORDER BY a.code, m.m;
END $$;
