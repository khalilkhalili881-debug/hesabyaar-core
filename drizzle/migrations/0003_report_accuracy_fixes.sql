
-- Posted GL lines in company base currency (internal helper)
CREATE OR REPLACE FUNCTION public.fin_gl_lines(_company uuid)
RETURNS TABLE(journal_id uuid, line_id uuid, line_no int, account_id uuid, posting_date date, branch_id uuid,
              cost_center text, debit numeric, credit numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
  WITH base AS (SELECT base_currency_code AS cur FROM public.companies WHERE id = _company),
  raw AS (
    SELECT l.journal_id, l.id AS line_id, l.line_no, l.account_id, je.posting_date, je.branch_id, l.cost_center,
           COALESCE(l.debit,0) AS d, COALESCE(l.credit,0) AS c, l.currency_code,
           COALESCE(NULLIF(l.exchange_rate,0),1) AS r,
           MAX(NULLIF(COALESCE(NULLIF(l.exchange_rate,0),1),1)) OVER (PARTITION BY l.journal_id) AS jr
      FROM public.journal_entry_lines l
      JOIN public.journal_entries je ON je.id = l.journal_id
     WHERE l.company_id = _company AND je.company_id = _company
       AND je.status = 'posted' AND je.deleted_at IS NULL
  )
  SELECT raw.journal_id, raw.line_id, raw.line_no, raw.account_id, raw.posting_date, raw.branch_id, raw.cost_center,
         raw.d * x.rate, raw.c * x.rate
    FROM raw
    CROSS JOIN LATERAL (SELECT CASE
        WHEN raw.r <> 1 THEN raw.r
        WHEN raw.currency_code IS NOT NULL AND raw.currency_code <> (SELECT cur FROM base) AND raw.jr IS NOT NULL THEN raw.jr
        ELSE 1 END AS rate) x
   WHERE public.is_company_member(auth.uid(), _company);
$fn$;
REVOKE ALL ON FUNCTION public.fin_gl_lines(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.fin_trial_balance(_company uuid, _from date, _to date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(account_id uuid, code text, name text, account_class text, normal_balance text, debit numeric, credit numeric, balance numeric)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
  SELECT a.id, a.code, a.name, a.account_class::text, a.normal_balance::text,
         COALESCE(SUM(g.debit),0), COALESCE(SUM(g.credit),0),
         COALESCE(SUM(g.debit),0) - COALESCE(SUM(g.credit),0)
    FROM public.chart_of_accounts a
    LEFT JOIN public.fin_gl_lines(_company) g ON g.account_id = a.id
     AND g.posting_date BETWEEN _from AND _to
     AND (_branch IS NULL OR g.branch_id = _branch)
   WHERE a.company_id = _company AND a.deleted_at IS NULL AND a.is_group = false
     AND public.is_company_member(auth.uid(), _company)
   GROUP BY a.id, a.code, a.name, a.account_class, a.normal_balance
   ORDER BY a.code;
$fn$;

CREATE OR REPLACE FUNCTION public.fin_pnl(_company uuid, _from date, _to date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(section text, account_id uuid, code text, name text, amount numeric)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
  SELECT a.account_class::text, a.id, a.code, a.name,
    CASE WHEN a.normal_balance = 'credit'
      THEN COALESCE(SUM(g.credit),0) - COALESCE(SUM(g.debit),0)
      ELSE COALESCE(SUM(g.debit),0)  - COALESCE(SUM(g.credit),0)
    END
  FROM public.chart_of_accounts a
  LEFT JOIN public.fin_gl_lines(_company) g ON g.account_id = a.id
    AND g.posting_date BETWEEN _from AND _to
    AND (_branch IS NULL OR g.branch_id = _branch)
  WHERE a.company_id = _company AND a.deleted_at IS NULL AND a.is_group = false
    AND (a.account_class::text IN ('revenue','cogs','operating_expense','other_income','other_expense','contra')
         OR (a.account_class::text = 'tax' AND a.normal_balance = 'debit'))
    AND public.is_company_member(auth.uid(), _company)
  GROUP BY a.id, a.code, a.name, a.account_class, a.normal_balance
  ORDER BY a.code;
$fn$;

CREATE OR REPLACE FUNCTION public.fin_balance_sheet(_company uuid, _as_of date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(section text, account_id uuid, code text, name text, balance numeric)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
  WITH g AS (
    SELECT * FROM public.fin_gl_lines(_company) x
     WHERE x.posting_date <= _as_of AND (_branch IS NULL OR x.branch_id = _branch)
  ), accts AS (
    SELECT
      CASE
        WHEN a.account_class::text IN ('asset','current_asset','non_current_asset') THEN 'assets'
        WHEN a.account_class::text IN ('liability','current_liability','long_term_liability','tax') THEN 'liabilities'
        ELSE 'equity'
      END AS section,
      a.id, a.code, a.name,
      CASE
        WHEN a.account_class::text IN ('asset','current_asset','non_current_asset')
          THEN COALESCE(SUM(g.debit),0) - COALESCE(SUM(g.credit),0)
        ELSE COALESCE(SUM(g.credit),0) - COALESCE(SUM(g.debit),0)
      END AS balance
    FROM public.chart_of_accounts a
    LEFT JOIN g ON g.account_id = a.id
    WHERE a.company_id = _company AND a.deleted_at IS NULL AND a.is_group = false
      AND (a.account_class::text IN ('asset','current_asset','non_current_asset',
            'liability','current_liability','long_term_liability','equity')
           OR (a.account_class::text = 'tax' AND a.normal_balance = 'credit'))
    GROUP BY a.id, a.code, a.name, a.account_class
  ), earnings AS (
    SELECT COALESCE(SUM(g.credit),0) - COALESCE(SUM(g.debit),0) AS amt
      FROM g JOIN public.chart_of_accounts a ON a.id = g.account_id
     WHERE a.account_class::text IN ('revenue','cogs','operating_expense','other_income','other_expense','contra')
        OR (a.account_class::text = 'tax' AND a.normal_balance = 'debit')
  ), allrows AS (
    SELECT section, id, code, name, balance FROM accts
    UNION ALL
    SELECT 'equity', '00000000-0000-0000-0000-000000000000'::uuid, '—', 'Current earnings (not yet closed)', amt
      FROM earnings WHERE amt <> 0
  )
  SELECT section, id, code, name, balance FROM allrows
   WHERE public.is_company_member(auth.uid(), _company)
   ORDER BY (code = '—'), code;
$fn$;

CREATE OR REPLACE FUNCTION public.fin_kpi_snapshot(_company uuid, _from date, _to date, _branch uuid DEFAULT NULL::uuid)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
DECLARE
  v_revenue NUMERIC := 0; v_cogs NUMERIC := 0; v_opex NUMERIC := 0;
  v_other_income NUMERIC := 0; v_other_exp NUMERIC := 0; v_tax NUMERIC := 0;
  v_ar NUMERIC := 0; v_ap NUMERIC := 0;
  v_cash NUMERIC := 0; v_bank NUMERIC := 0; v_inv_value NUMERIC := 0;
  v_current_assets NUMERIC := 0; v_current_liab NUMERIC := 0; v_net NUMERIC := 0;
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;

  SELECT
    COALESCE(SUM(CASE WHEN section='revenue' THEN amount WHEN section='contra' THEN -amount ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN section='cogs' THEN amount ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN section='operating_expense' THEN amount ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN section='other_income' THEN amount ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN section='other_expense' THEN amount ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN section='tax' THEN amount ELSE 0 END),0)
  INTO v_revenue, v_cogs, v_opex, v_other_income, v_other_exp, v_tax
  FROM public.fin_pnl(_company, _from, _to, _branch);

  SELECT
    COALESCE(SUM(CASE WHEN a.code LIKE '113%' THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.code LIKE '211%' THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.code LIKE '111%' THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.code LIKE '112%' THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.code LIKE '12%' AND a.account_class::text IN ('asset','current_asset') THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.account_class::text = 'current_asset' THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.account_class::text = 'current_liability'
                       OR (a.account_class::text = 'tax' AND a.normal_balance = 'credit') THEN bs.balance ELSE 0 END),0)
  INTO v_ar, v_ap, v_cash, v_bank, v_inv_value, v_current_assets, v_current_liab
  FROM public.fin_balance_sheet(_company, _to, _branch) bs
  JOIN public.chart_of_accounts a ON a.id = bs.account_id;

  v_net := v_revenue - v_cogs - v_opex + v_other_income - v_other_exp - v_tax;

  RETURN jsonb_build_object(
    'from', _from, 'to', _to,
    'revenue', v_revenue, 'cogs', v_cogs,
    'gross_profit', v_revenue - v_cogs,
    'gross_margin_pct', CASE WHEN v_revenue<>0 THEN ((v_revenue-v_cogs)/v_revenue)*100 ELSE 0 END,
    'operating_expenses', v_opex,
    'operating_profit', v_revenue - v_cogs - v_opex,
    'other_income', v_other_income, 'other_expenses', v_other_exp,
    'net_profit', v_net,
    'net_margin_pct', CASE WHEN v_revenue<>0 THEN (v_net/v_revenue)*100 ELSE 0 END,
    'accounts_receivable', v_ar, 'accounts_payable', v_ap,
    'cash_position', v_cash, 'bank_position', v_bank,
    'inventory_value', v_inv_value,
    'current_assets', v_current_assets, 'current_liabilities', v_current_liab,
    'working_capital', v_current_assets - v_current_liab,
    'current_ratio', CASE WHEN v_current_liab<>0 THEN v_current_assets/v_current_liab ELSE NULL END,
    'quick_ratio', CASE WHEN v_current_liab<>0 THEN (v_current_assets - v_inv_value)/v_current_liab ELSE NULL END
  );
END $fn$;

CREATE OR REPLACE FUNCTION public.fin_account_ledger(_company uuid, _account uuid, _from date, _to date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(journal_id uuid, line_id uuid, posting_date date, voucher_type text, voucher_number text, reference_module text, reference_id uuid, reference_number text, narration text, description text, debit numeric, credit numeric, running_balance numeric)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
  WITH g AS (
    SELECT * FROM public.fin_gl_lines(_company) x
     WHERE x.account_id = _account AND x.posting_date <= _to
       AND (_branch IS NULL OR x.branch_id = _branch)
  ), opening AS (
    SELECT COALESCE(SUM(debit),0) - COALESCE(SUM(credit),0) AS bal FROM g WHERE posting_date < _from
  )
  SELECT je.id, g.line_id, je.posting_date, je.voucher_type::text, je.voucher_number,
         je.reference_module, je.reference_id, je.reference_number,
         je.narration, l.description, g.debit, g.credit,
         (SELECT bal FROM opening) + SUM(g.debit - g.credit) OVER (
            ORDER BY je.posting_date, je.voucher_number, g.line_no, g.line_id
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
    FROM g
    JOIN public.journal_entries je ON je.id = g.journal_id
    JOIN public.journal_entry_lines l ON l.id = g.line_id
   WHERE g.posting_date >= _from
     AND public.is_company_member(auth.uid(), _company)
   ORDER BY je.posting_date, je.voucher_number, g.line_no, g.line_id;
$fn$;

CREATE OR REPLACE FUNCTION public.fin_equity_changes(_company uuid, _from date, _to date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(account_id uuid, code text, name text, opening_balance numeric, contributions numeric, distributions numeric, net_profit_share numeric, closing_balance numeric)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
  WITH g AS (
    SELECT x.*, a.account_class::text AS ac, a.normal_balance::text AS nb
      FROM public.fin_gl_lines(_company) x
      JOIN public.chart_of_accounts a ON a.id = x.account_id
     WHERE x.posting_date <= _to AND (_branch IS NULL OR x.branch_id = _branch)
  ), eq AS (
    SELECT a.id, a.code, a.name,
           COALESCE(SUM(CASE WHEN g.posting_date < _from THEN g.credit - g.debit END),0) AS ob,
           COALESCE(SUM(CASE WHEN g.posting_date >= _from THEN g.credit END),0) AS cr,
           COALESCE(SUM(CASE WHEN g.posting_date >= _from THEN g.debit END),0) AS dr
      FROM public.chart_of_accounts a
      LEFT JOIN g ON g.account_id = a.id
     WHERE a.company_id=_company AND a.deleted_at IS NULL AND a.is_group=false AND a.account_class='equity'
     GROUP BY a.id, a.code, a.name
  ), pl AS (
    SELECT COALESCE(SUM(CASE WHEN posting_date < _from THEN credit - debit END),0) AS ob,
           COALESCE(SUM(CASE WHEN posting_date >= _from THEN credit - debit END),0) AS np
      FROM g
     WHERE ac IN ('revenue','cogs','operating_expense','other_income','other_expense','contra')
        OR (ac = 'tax' AND nb = 'debit')
  ), allrows AS (
    SELECT id, code, name, ob, cr, dr, 0::numeric AS np, ob + cr - dr AS cb FROM eq
    UNION ALL
    SELECT '00000000-0000-0000-0000-000000000000'::uuid, '—', 'Profit for the period (not yet closed)',
           ob, 0, 0, np, ob + np FROM pl WHERE ob <> 0 OR np <> 0
  )
  SELECT id, code, name, ob, cr, dr, np, cb FROM allrows
   WHERE public.is_company_member(auth.uid(), _company)
   ORDER BY (code = '—'), code;
$fn$;

CREATE OR REPLACE FUNCTION public.fin_expense_summary(_company uuid, _from date, _to date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(account_id uuid, code text, name text, account_class text, amount numeric, txn_count bigint)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
  SELECT a.id, a.code, a.name, a.account_class::text,
         COALESCE(SUM(g.debit - g.credit),0), COUNT(*)::bigint
    FROM public.fin_gl_lines(_company) g
    JOIN public.chart_of_accounts a ON a.id=g.account_id
   WHERE g.posting_date BETWEEN _from AND _to
     AND a.account_class IN ('operating_expense','other_expense','cogs')
     AND (_branch IS NULL OR g.branch_id=_branch)
     AND public.is_company_member(auth.uid(), _company)
   GROUP BY a.id, a.code, a.name, a.account_class
   HAVING COALESCE(SUM(g.debit - g.credit),0) <> 0
   ORDER BY 5 DESC;
$fn$;

CREATE OR REPLACE FUNCTION public.fin_cost_center_summary(_company uuid, _from date, _to date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(cost_center_code text, cost_center_name text, amount numeric, txn_count bigint)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
  SELECT COALESCE(cc.code, g.cost_center), COALESCE(cc.name, g.cost_center),
         COALESCE(SUM(g.debit - g.credit),0), COUNT(*)::bigint
    FROM public.fin_gl_lines(_company) g
    JOIN public.chart_of_accounts a ON a.id=g.account_id
    LEFT JOIN public.cost_centers cc ON cc.id::text = g.cost_center
   WHERE g.posting_date BETWEEN _from AND _to
     AND a.account_class IN ('operating_expense','other_expense','cogs')
     AND g.cost_center IS NOT NULL
     AND (_branch IS NULL OR g.branch_id=_branch)
     AND public.is_company_member(auth.uid(), _company)
   GROUP BY 1, 2
   ORDER BY 3 DESC;
$fn$;

CREATE OR REPLACE FUNCTION public.fin_cash_flow_summary(_company uuid, _from date, _to date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(inflow numeric, outflow numeric, net numeric)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
  WITH tx AS (
    SELECT
      COALESCE(SUM(CASE WHEN doc_type::text IN ('cash_receipt','bank_receipt') THEN amt ELSE 0 END),0) AS inflow,
      COALESCE(SUM(CASE WHEN doc_type::text IN ('cash_payment','bank_payment','petty_cash_expense','cash_adjustment') THEN amt ELSE 0 END),0) AS outflow
    FROM (
      SELECT doc_type, COALESCE(amount_base, COALESCE(amount,0) * COALESCE(NULLIF(exchange_rate,0),1)) AS amt
        FROM public.treasury_transactions
       WHERE company_id = _company AND status = 'posted' AND deleted_at IS NULL
         AND doc_date BETWEEN _from AND _to
         AND (_branch IS NULL OR branch_id = _branch)
    ) s
  )
  SELECT inflow, outflow, inflow - outflow FROM tx
  WHERE public.is_company_member(auth.uid(), _company);
$fn$;

CREATE OR REPLACE FUNCTION public.fin_monthly_trend(_company uuid, _from date, _to date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(period_month date, revenue numeric, cogs numeric, opex numeric, other_income numeric, other_expense numeric, net_profit numeric, cash_in numeric, cash_out numeric, cash_net numeric)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
  WITH months AS (
    SELECT generate_series(date_trunc('month', _from)::date, date_trunc('month', _to)::date, interval '1 month')::date AS m
  ), je AS (
    SELECT date_trunc('month', g.posting_date)::date AS m, a.account_class::text AS ac, a.normal_balance::text AS nb,
           g.credit - g.debit AS cs, g.debit - g.credit AS ds
      FROM public.fin_gl_lines(_company) g
      JOIN public.chart_of_accounts a ON a.id = g.account_id
     WHERE g.posting_date BETWEEN _from AND _to
       AND (_branch IS NULL OR g.branch_id = _branch)
  ), agg AS (
    SELECT m,
      COALESCE(SUM(CASE WHEN ac IN ('revenue','contra') THEN cs END),0) AS revenue,
      COALESCE(SUM(CASE WHEN ac='cogs' THEN ds END),0) AS cogs,
      COALESCE(SUM(CASE WHEN ac='operating_expense' THEN ds END),0) AS opex,
      COALESCE(SUM(CASE WHEN ac='other_income' THEN cs END),0) AS other_income,
      COALESCE(SUM(CASE WHEN ac='other_expense' THEN ds END),0) AS other_expense,
      COALESCE(SUM(CASE WHEN ac='tax' AND nb='debit' THEN ds END),0) AS tax
    FROM je GROUP BY m
  ), cash AS (
    SELECT date_trunc('month', doc_date)::date AS m,
      COALESCE(SUM(CASE WHEN doc_type::text IN ('cash_receipt','bank_receipt')
        THEN COALESCE(amount_base, COALESCE(amount,0) * COALESCE(NULLIF(exchange_rate,0),1)) ELSE 0 END),0) AS cash_in,
      COALESCE(SUM(CASE WHEN doc_type::text IN ('cash_payment','bank_payment','petty_cash_expense','cash_adjustment')
        THEN COALESCE(amount_base, COALESCE(amount,0) * COALESCE(NULLIF(exchange_rate,0),1)) ELSE 0 END),0) AS cash_out
    FROM public.treasury_transactions
    WHERE company_id=_company AND status='posted' AND deleted_at IS NULL
      AND doc_date BETWEEN _from AND _to
      AND (_branch IS NULL OR branch_id = _branch)
    GROUP BY 1
  )
  SELECT months.m,
    COALESCE(agg.revenue,0), COALESCE(agg.cogs,0), COALESCE(agg.opex,0),
    COALESCE(agg.other_income,0), COALESCE(agg.other_expense,0),
    COALESCE(agg.revenue,0) - COALESCE(agg.cogs,0) - COALESCE(agg.opex,0)
      + COALESCE(agg.other_income,0) - COALESCE(agg.other_expense,0) - COALESCE(agg.tax,0),
    COALESCE(cash.cash_in,0), COALESCE(cash.cash_out,0),
    COALESCE(cash.cash_in,0) - COALESCE(cash.cash_out,0)
  FROM months
  LEFT JOIN agg ON agg.m = months.m
  LEFT JOIN cash ON cash.m = months.m
  WHERE public.is_company_member(auth.uid(), _company)
  ORDER BY months.m;
$fn$;

CREATE OR REPLACE FUNCTION public.fin_aging(_company uuid, _entity text, _as_of date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(partner_id uuid, partner_name text, current_bucket numeric, d_30 numeric, d_60 numeric, d_90 numeric, over_90 numeric, total numeric)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _entity NOT IN ('receivable','payable') THEN RAISE EXCEPTION 'Unknown aging entity %', _entity; END IF;
  RETURN QUERY
  WITH inv AS (
    SELECT si.id, si.partner_id AS pid, si.partner_name AS pname, si.total AS tot, si.exchange_rate AS rate,
           _as_of - COALESCE(si.due_date, si.doc_date) AS days, 'sales_invoice'::text AS tt
      FROM public.sales_invoices si
     WHERE _entity = 'receivable' AND si.company_id=_company AND si.deleted_at IS NULL
       AND si.journal_entry_id IS NOT NULL AND si.status::text NOT IN ('draft','cancelled','rejected','returned')
       AND si.doc_date <= _as_of AND (_branch IS NULL OR si.branch_id=_branch)
    UNION ALL
    SELECT pi.id, pi.partner_id, pi.partner_name, pi.total, pi.exchange_rate,
           _as_of - COALESCE(pi.due_date, pi.doc_date), 'purchase_invoice'
      FROM public.purchase_invoices pi
     WHERE _entity = 'payable' AND pi.company_id=_company AND pi.deleted_at IS NULL
       AND pi.journal_entry_id IS NOT NULL AND pi.status::text NOT IN ('draft','cancelled','rejected','returned')
       AND pi.doc_date <= _as_of AND (_branch IS NULL OR pi.branch_id=_branch)
  ), paid AS (
    SELECT pa.target_type::text AS tt, pa.target_id, SUM(pa.amount) AS amt
      FROM public.payment_allocations pa
      JOIN public.treasury_transactions t ON t.id = pa.treasury_txn_id
     WHERE pa.company_id=_company AND t.status='posted' AND t.deleted_at IS NULL AND t.doc_date <= _as_of
     GROUP BY 1, 2
  ), o AS (
    SELECT inv.pid, inv.pname, inv.days,
           GREATEST(COALESCE(inv.tot,0) - COALESCE(paid.amt,0), 0) * COALESCE(NULLIF(inv.rate,0),1) AS open
      FROM inv LEFT JOIN paid ON paid.tt = inv.tt AND paid.target_id = inv.id
  )
  SELECT o.pid,
         COALESCE(NULLIF(MAX(bp.display_name),''), NULLIF(MAX(bp.company_name),''),
                  NULLIF(TRIM(CONCAT_WS(' ', MAX(bp.first_name), MAX(bp.last_name))),''), MAX(o.pname), '—')::text,
         COALESCE(SUM(CASE WHEN o.days <= 0 THEN o.open END),0),
         COALESCE(SUM(CASE WHEN o.days BETWEEN 1 AND 30 THEN o.open END),0),
         COALESCE(SUM(CASE WHEN o.days BETWEEN 31 AND 60 THEN o.open END),0),
         COALESCE(SUM(CASE WHEN o.days BETWEEN 61 AND 90 THEN o.open END),0),
         COALESCE(SUM(CASE WHEN o.days > 90 THEN o.open END),0),
         COALESCE(SUM(o.open),0)
    FROM o LEFT JOIN public.business_partners bp ON bp.id = o.pid
   WHERE o.open > 0.005
   GROUP BY o.pid
   ORDER BY 8 DESC;
END $fn$;

CREATE OR REPLACE FUNCTION public.fin_top_n(_company uuid, _entity text, _from date, _to date, _limit integer DEFAULT 10, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(id uuid, label text, amount numeric)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _entity = 'customer' THEN
    RETURN QUERY
      SELECT bp.id,
             COALESCE(NULLIF(bp.display_name,''), NULLIF(bp.company_name,''), NULLIF(TRIM(CONCAT_WS(' ', bp.first_name, bp.last_name)),''), '—')::text,
             COALESCE(SUM(si.total * COALESCE(NULLIF(si.exchange_rate,0),1)),0)::NUMERIC
        FROM public.sales_invoices si
        JOIN public.business_partners bp ON bp.id = si.partner_id
       WHERE si.company_id = _company AND si.doc_date BETWEEN _from AND _to
         AND si.journal_entry_id IS NOT NULL AND si.status::text NOT IN ('draft','cancelled','rejected','returned')
         AND si.deleted_at IS NULL
         AND (_branch IS NULL OR si.branch_id = _branch)
       GROUP BY bp.id, 2 ORDER BY 3 DESC LIMIT _limit;
  ELSIF _entity = 'supplier' THEN
    RETURN QUERY
      SELECT bp.id,
             COALESCE(NULLIF(bp.display_name,''), NULLIF(bp.company_name,''), NULLIF(TRIM(CONCAT_WS(' ', bp.first_name, bp.last_name)),''), '—')::text,
             COALESCE(SUM(pi.total * COALESCE(NULLIF(pi.exchange_rate,0),1)),0)::NUMERIC
        FROM public.purchase_invoices pi
        JOIN public.business_partners bp ON bp.id = pi.partner_id
       WHERE pi.company_id = _company AND pi.doc_date BETWEEN _from AND _to
         AND pi.journal_entry_id IS NOT NULL AND pi.status::text NOT IN ('draft','cancelled','rejected','returned')
         AND pi.deleted_at IS NULL
         AND (_branch IS NULL OR pi.branch_id = _branch)
       GROUP BY bp.id, 2 ORDER BY 3 DESC LIMIT _limit;
  ELSIF _entity = 'product' THEN
    RETURN QUERY
      SELECT p.id, p.name::text, COALESCE(SUM(sii.line_total * COALESCE(NULLIF(si.exchange_rate,0),1)),0)::NUMERIC
        FROM public.sales_invoice_items sii
        JOIN public.sales_invoices si ON si.id = sii.doc_id
        JOIN public.products p ON p.id = sii.product_id
       WHERE si.company_id = _company AND si.doc_date BETWEEN _from AND _to
         AND si.journal_entry_id IS NOT NULL AND si.status::text NOT IN ('draft','cancelled','rejected','returned')
         AND si.deleted_at IS NULL
         AND (_branch IS NULL OR si.branch_id = _branch)
       GROUP BY p.id, p.name ORDER BY 3 DESC LIMIT _limit;
  ELSIF _entity = 'expense' THEN
    RETURN QUERY
      SELECT a.id, a.name::text, COALESCE(SUM(g.debit - g.credit),0)::NUMERIC
        FROM public.fin_gl_lines(_company) g
        JOIN public.chart_of_accounts a ON a.id = g.account_id
       WHERE a.account_class::text IN ('operating_expense','other_expense')
         AND g.posting_date BETWEEN _from AND _to
         AND (_branch IS NULL OR g.branch_id = _branch)
       GROUP BY a.id, a.name ORDER BY 3 DESC LIMIT _limit;
  ELSE
    RAISE EXCEPTION 'Unknown entity %', _entity;
  END IF;
END $fn$;

CREATE OR REPLACE FUNCTION public.fin_tax_summary(_company uuid, _from date, _to date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(tax_rate_id uuid, tax_code text, tax_name text, tax_rate numeric, output_taxable numeric, output_tax numeric, input_taxable numeric, input_tax numeric, net_tax numeric)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  RETURN QUERY
  WITH sales AS (
    SELECT sii.tax_rate_id AS trid,
           COALESCE(SUM((sii.line_total - COALESCE(sii.tax_amount,0)) * COALESCE(NULLIF(si.exchange_rate,0),1)),0) AS taxable,
           COALESCE(SUM(COALESCE(sii.tax_amount,0) * COALESCE(NULLIF(si.exchange_rate,0),1)),0) AS tax
      FROM public.sales_invoice_items sii
      JOIN public.sales_invoices si ON si.id=sii.doc_id
     WHERE si.company_id=_company AND si.deleted_at IS NULL
       AND si.journal_entry_id IS NOT NULL AND si.status::text NOT IN ('draft','cancelled','rejected','returned')
       AND si.doc_date BETWEEN _from AND _to
       AND (_branch IS NULL OR si.branch_id=_branch)
     GROUP BY sii.tax_rate_id
  ), purch AS (
    SELECT pii.tax_rate_id AS trid,
           COALESCE(SUM((pii.line_total - COALESCE(pii.tax_amount,0)) * COALESCE(NULLIF(pi.exchange_rate,0),1)),0) AS taxable,
           COALESCE(SUM(COALESCE(pii.tax_amount,0) * COALESCE(NULLIF(pi.exchange_rate,0),1)),0) AS tax
      FROM public.purchase_invoice_items pii
      JOIN public.purchase_invoices pi ON pi.id=pii.doc_id
     WHERE pi.company_id=_company AND pi.deleted_at IS NULL
       AND pi.journal_entry_id IS NOT NULL AND pi.status::text NOT IN ('draft','cancelled','rejected','returned')
       AND pi.doc_date BETWEEN _from AND _to
       AND (_branch IS NULL OR pi.branch_id=_branch)
     GROUP BY pii.tax_rate_id
  ), ids AS (
    SELECT trid FROM sales UNION SELECT trid FROM purch
  )
  SELECT tr.id, tr.code, tr.name, tr.rate,
         COALESCE(s.taxable,0), COALESCE(s.tax,0),
         COALESCE(p.taxable,0), COALESCE(p.tax,0),
         COALESCE(s.tax,0) - COALESCE(p.tax,0)
    FROM ids
    LEFT JOIN public.tax_rates tr ON tr.id=ids.trid
    LEFT JOIN sales s ON s.trid IS NOT DISTINCT FROM ids.trid
    LEFT JOIN purch p ON p.trid IS NOT DISTINCT FROM ids.trid
   ORDER BY tr.code NULLS LAST;
END $fn$;

CREATE OR REPLACE FUNCTION public.fin_treasury_position(_company uuid, _as_of date, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(account_id uuid, code text, name text, account_type text, currency_code text, opening_balance numeric, inflow numeric, outflow numeric, closing_balance numeric)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
  WITH accts AS (
    SELECT id, code, name, account_type::text AS at, currency_code, COALESCE(opening_balance,0) AS ob
      FROM public.treasury_accounts
     WHERE company_id=_company AND deleted_at IS NULL
       AND (_branch IS NULL OR branch_id=_branch OR branch_id IS NULL)
  ), mv AS (
    SELECT COALESCE(t.from_account_id, t.to_account_id) AS aid, COALESCE(t.amount,0) AS i, 0::numeric AS o
      FROM public.treasury_transactions t
     WHERE t.company_id=_company AND t.status='posted' AND t.deleted_at IS NULL AND t.doc_date <= _as_of
       AND t.doc_type::text IN ('cash_receipt','bank_receipt')
    UNION ALL
    SELECT t.from_account_id, 0, COALESCE(t.amount,0)
      FROM public.treasury_transactions t
     WHERE t.company_id=_company AND t.status='posted' AND t.deleted_at IS NULL AND t.doc_date <= _as_of
       AND t.doc_type::text NOT IN ('cash_receipt','bank_receipt')
    UNION ALL
    SELECT t.to_account_id, COALESCE(t.to_amount, t.amount, 0), 0
      FROM public.treasury_transactions t
     WHERE t.company_id=_company AND t.status='posted' AND t.deleted_at IS NULL AND t.doc_date <= _as_of
       AND t.doc_type::text NOT IN ('cash_receipt','bank_receipt','cash_payment','bank_payment','petty_cash_expense','cash_adjustment')
  ), s AS (SELECT aid, SUM(i) AS i, SUM(o) AS o FROM mv WHERE aid IS NOT NULL GROUP BY aid)
  SELECT a.id, a.code, a.name, a.at, a.currency_code,
         a.ob, COALESCE(s.i,0), COALESCE(s.o,0),
         a.ob + COALESCE(s.i,0) - COALESCE(s.o,0)
    FROM accts a LEFT JOIN s ON s.aid=a.id
   WHERE public.is_company_member(auth.uid(), _company)
   ORDER BY a.code;
$fn$;

CREATE OR REPLACE FUNCTION public.fin_bank_reconciliation(_company uuid, _treasury_account uuid, _from date, _to date)
 RETURNS TABLE(gl_debit numeric, gl_credit numeric, gl_net numeric, treasury_in numeric, treasury_out numeric, treasury_net numeric, difference numeric, treasury_account_id uuid, gl_account_id uuid)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
DECLARE v_gl UUID;
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT ta.gl_account_id INTO v_gl FROM public.treasury_accounts ta
   WHERE ta.id=_treasury_account AND ta.company_id=_company;
  RETURN QUERY
  WITH g AS (
    SELECT COALESCE(SUM(l.debit),0) d, COALESCE(SUM(l.credit),0) c
      FROM public.journal_entry_lines l
      JOIN public.journal_entries je ON je.id=l.journal_id
     WHERE l.company_id=_company AND l.account_id=v_gl
       AND je.status='posted' AND je.deleted_at IS NULL AND je.posting_date BETWEEN _from AND _to
  ), t AS (
    SELECT
      COALESCE(SUM(CASE
        WHEN tt.doc_type::text IN ('cash_receipt','bank_receipt')
             AND COALESCE(tt.from_account_id, tt.to_account_id)=_treasury_account THEN tt.amount
        WHEN tt.doc_type::text NOT IN ('cash_receipt','bank_receipt','cash_payment','bank_payment','petty_cash_expense','cash_adjustment')
             AND tt.to_account_id=_treasury_account THEN COALESCE(tt.to_amount, tt.amount) END),0) tin,
      COALESCE(SUM(CASE
        WHEN tt.doc_type::text NOT IN ('cash_receipt','bank_receipt')
             AND tt.from_account_id=_treasury_account THEN tt.amount END),0) tout
      FROM public.treasury_transactions tt
     WHERE tt.company_id=_company AND tt.status='posted' AND tt.deleted_at IS NULL
       AND tt.doc_date BETWEEN _from AND _to
       AND (tt.to_account_id=_treasury_account OR tt.from_account_id=_treasury_account)
  )
  SELECT g.d, g.c, g.d-g.c, t.tin, t.tout, t.tin-t.tout,
         (g.d-g.c) - (t.tin-t.tout), _treasury_account, v_gl
    FROM g, t;
END $fn$;

-- Budget / forecast actuals: posted lines only, in base currency
CREATE OR REPLACE FUNCTION public.fin_budget_vs_actual(_company uuid, _budget uuid, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(account_id uuid, code text, name text, account_class text, period_month date, budget_amount numeric, actual_amount numeric, variance numeric, variance_pct numeric)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
DECLARE v_start DATE; v_end DATE;
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT b.start_date, b.end_date INTO v_start, v_end
    FROM public.budgets b WHERE b.id=_budget AND b.company_id=_company AND b.deleted_at IS NULL;
  IF v_start IS NULL THEN RAISE EXCEPTION 'Budget not found'; END IF;
  RETURN QUERY
  WITH bud AS (
    SELECT bl.account_id AS aid, date_trunc('month', bl.period_month)::date AS m, SUM(bl.amount)::NUMERIC AS amt
      FROM public.budget_lines bl
     WHERE bl.budget_id=_budget AND bl.company_id=_company
       AND (_branch IS NULL OR bl.branch_id=_branch OR bl.branch_id IS NULL)
     GROUP BY 1, 2
  ), act AS (
    SELECT g.account_id AS aid, date_trunc('month', g.posting_date)::date AS m,
           SUM(CASE WHEN a.normal_balance='debit' THEN g.debit-g.credit ELSE g.credit-g.debit END)::NUMERIC AS amt
      FROM public.fin_gl_lines(_company) g
      JOIN public.chart_of_accounts a ON a.id=g.account_id
     WHERE g.posting_date BETWEEN v_start AND v_end
       AND (_branch IS NULL OR g.branch_id=_branch)
     GROUP BY 1, 2
  ), merged AS (
    SELECT COALESCE(bud.aid, act.aid) AS aid, COALESCE(bud.m, act.m) AS m,
           COALESCE(bud.amt,0) AS b, COALESCE(act.amt,0) AS a
      FROM bud FULL OUTER JOIN act ON bud.aid=act.aid AND bud.m=act.m
  )
  SELECT mg.aid, c.code, c.name, c.account_class::text, mg.m, mg.b, mg.a, (mg.a - mg.b),
         CASE WHEN mg.b=0 THEN NULL ELSE ((mg.a - mg.b)/ABS(mg.b))*100 END
    FROM merged mg JOIN public.chart_of_accounts c ON c.id=mg.aid
   ORDER BY c.code, mg.m;
END $fn$;

CREATE OR REPLACE FUNCTION public.fin_forecast_vs_actual(_company uuid, _forecast uuid, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(account_id uuid, code text, name text, account_class text, period_month date, forecast_amount numeric, actual_amount numeric, variance numeric, variance_pct numeric)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $fn$
DECLARE v_start DATE; v_end DATE;
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT f.start_date, f.end_date INTO v_start, v_end
    FROM public.forecasts f WHERE f.id=_forecast AND f.company_id=_company AND f.deleted_at IS NULL;
  IF v_start IS NULL THEN RAISE EXCEPTION 'Forecast not found'; END IF;
  RETURN QUERY
  WITH fc AS (
    SELECT fl.account_id AS aid, date_trunc('month', fl.period_month)::date AS m, SUM(fl.amount)::NUMERIC AS amt
      FROM public.forecast_lines fl
     WHERE fl.forecast_id=_forecast AND fl.company_id=_company
       AND (_branch IS NULL OR fl.branch_id=_branch OR fl.branch_id IS NULL)
     GROUP BY 1, 2
  ), act AS (
    SELECT g.account_id AS aid, date_trunc('month', g.posting_date)::date AS m,
           SUM(CASE WHEN a.normal_balance='debit' THEN g.debit-g.credit ELSE g.credit-g.debit END)::NUMERIC AS amt
      FROM public.fin_gl_lines(_company) g
      JOIN public.chart_of_accounts a ON a.id=g.account_id
     WHERE g.posting_date BETWEEN v_start AND v_end
       AND (_branch IS NULL OR g.branch_id=_branch)
     GROUP BY 1, 2
  ), merged AS (
    SELECT COALESCE(fc.aid, act.aid) AS aid, COALESCE(fc.m, act.m) AS m,
           COALESCE(fc.amt,0) AS b, COALESCE(act.amt,0) AS a
      FROM fc FULL OUTER JOIN act ON fc.aid=act.aid AND fc.m=act.m
  )
  SELECT mg.aid, c.code, c.name, c.account_class::text, mg.m, mg.b, mg.a, (mg.a - mg.b),
         CASE WHEN mg.b=0 THEN NULL ELSE ((mg.a - mg.b)/ABS(mg.b))*100 END
    FROM merged mg JOIN public.chart_of_accounts c ON c.id=mg.aid
   ORDER BY c.code, mg.m;
END $fn$;
