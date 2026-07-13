
CREATE TABLE IF NOT EXISTS public.report_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  report_key TEXT NOT NULL,
  template_id UUID REFERENCES public.report_templates(id) ON DELETE SET NULL,
  frequency TEXT NOT NULL CHECK (frequency IN ('daily','weekly','monthly','quarterly','yearly')),
  next_run_at TIMESTAMPTZ,
  last_run_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','cancelled')),
  params JSONB NOT NULL DEFAULT '{}'::jsonb,
  recipients TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.report_schedules TO authenticated;
GRANT ALL ON public.report_schedules TO service_role;
ALTER TABLE public.report_schedules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "report_schedules_read" ON public.report_schedules;
CREATE POLICY "report_schedules_read" ON public.report_schedules FOR SELECT TO authenticated
 USING (public.is_company_member(auth.uid(), company_id));
DROP POLICY IF EXISTS "report_schedules_write_own" ON public.report_schedules;
CREATE POLICY "report_schedules_write_own" ON public.report_schedules FOR ALL TO authenticated
 USING (user_id = auth.uid() AND public.is_company_member(auth.uid(), company_id))
 WITH CHECK (user_id = auth.uid() AND public.is_company_member(auth.uid(), company_id));

CREATE TABLE IF NOT EXISTS public.report_schedule_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL,
  schedule_id UUID NOT NULL REFERENCES public.report_schedules(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('running','success','failed')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  duration_ms INTEGER,
  triggered_by UUID,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.report_schedule_runs TO authenticated;
GRANT ALL ON public.report_schedule_runs TO service_role;
ALTER TABLE public.report_schedule_runs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "report_schedule_runs_read" ON public.report_schedule_runs;
CREATE POLICY "report_schedule_runs_read" ON public.report_schedule_runs FOR SELECT TO authenticated
 USING (public.is_company_member(auth.uid(), company_id));
DROP POLICY IF EXISTS "report_schedule_runs_write" ON public.report_schedule_runs;
CREATE POLICY "report_schedule_runs_write" ON public.report_schedule_runs FOR ALL TO authenticated
 USING (public.is_company_member(auth.uid(), company_id))
 WITH CHECK (public.is_company_member(auth.uid(), company_id));

DO $$ BEGIN
  CREATE TRIGGER trg_report_schedules_touch BEFORE UPDATE ON public.report_schedules
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS idx_report_schedules_company_next
  ON public.report_schedules(company_id, next_run_at);
CREATE INDEX IF NOT EXISTS idx_report_schedule_runs_sched
  ON public.report_schedule_runs(schedule_id, started_at DESC);

CREATE INDEX IF NOT EXISTS idx_je_company_date_status
  ON public.journal_entries(company_id, posting_date, status);
CREATE INDEX IF NOT EXISTS idx_jel_journal ON public.journal_entry_lines(journal_id);
CREATE INDEX IF NOT EXISTS idx_jel_account ON public.journal_entry_lines(account_id);
CREATE INDEX IF NOT EXISTS idx_treasury_txn_company_date
  ON public.treasury_transactions(company_id, doc_date, status);
CREATE INDEX IF NOT EXISTS idx_inventory_balances_scope
  ON public.inventory_balances(company_id, warehouse_id, product_id);

CREATE OR REPLACE FUNCTION public.fin_equity_changes(
  _company UUID, _from DATE, _to DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE(
  account_id UUID, code TEXT, name TEXT,
  opening_balance NUMERIC, contributions NUMERIC, distributions NUMERIC,
  net_profit_share NUMERIC, closing_balance NUMERIC
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH eq_accounts AS (
    SELECT id, code, name FROM public.chart_of_accounts
     WHERE company_id=_company AND deleted_at IS NULL
       AND is_group=false AND account_class='equity'
  ), opening AS (
    SELECT l.account_id,
           COALESCE(SUM(l.credit),0) - COALESCE(SUM(l.debit),0) AS bal
      FROM public.journal_entry_lines l
      JOIN public.journal_entries je ON je.id=l.journal_id
     WHERE je.company_id=_company AND je.status='posted'
       AND je.posting_date < _from
       AND (_branch IS NULL OR je.branch_id=_branch)
     GROUP BY l.account_id
  ), period AS (
    SELECT l.account_id,
           COALESCE(SUM(l.credit),0) AS credits,
           COALESCE(SUM(l.debit),0) AS debits
      FROM public.journal_entry_lines l
      JOIN public.journal_entries je ON je.id=l.journal_id
     WHERE je.company_id=_company AND je.status='posted'
       AND je.posting_date BETWEEN _from AND _to
       AND (_branch IS NULL OR je.branch_id=_branch)
     GROUP BY l.account_id
  ), np AS (
    SELECT
      COALESCE(SUM(CASE WHEN a.account_class='revenue' THEN COALESCE(l.credit,0)-COALESCE(l.debit,0) ELSE 0 END),0)
      - COALESCE(SUM(CASE WHEN a.account_class='cogs' THEN COALESCE(l.debit,0)-COALESCE(l.credit,0) ELSE 0 END),0)
      - COALESCE(SUM(CASE WHEN a.account_class='operating_expense' THEN COALESCE(l.debit,0)-COALESCE(l.credit,0) ELSE 0 END),0)
      + COALESCE(SUM(CASE WHEN a.account_class='other_income' THEN COALESCE(l.credit,0)-COALESCE(l.debit,0) ELSE 0 END),0)
      - COALESCE(SUM(CASE WHEN a.account_class='other_expense' THEN COALESCE(l.debit,0)-COALESCE(l.credit,0) ELSE 0 END),0)
      - COALESCE(SUM(CASE WHEN a.account_class='tax' THEN COALESCE(l.debit,0)-COALESCE(l.credit,0) ELSE 0 END),0) AS net_profit
    FROM public.journal_entry_lines l
    JOIN public.journal_entries je ON je.id=l.journal_id
    JOIN public.chart_of_accounts a ON a.id=l.account_id
   WHERE je.company_id=_company AND je.status='posted'
     AND je.posting_date BETWEEN _from AND _to
     AND (_branch IS NULL OR je.branch_id=_branch)
  ), eq_count AS (SELECT COUNT(*)::numeric AS c FROM eq_accounts)
  SELECT ea.id, ea.code, ea.name,
         COALESCE(o.bal,0),
         COALESCE(p.credits,0),
         COALESCE(p.debits,0),
         CASE WHEN (SELECT c FROM eq_count) > 0 THEN (SELECT net_profit FROM np) / (SELECT c FROM eq_count) ELSE 0 END,
         COALESCE(o.bal,0) + COALESCE(p.credits,0) - COALESCE(p.debits,0)
           + CASE WHEN (SELECT c FROM eq_count) > 0 THEN (SELECT net_profit FROM np) / (SELECT c FROM eq_count) ELSE 0 END
    FROM eq_accounts ea
    LEFT JOIN opening o ON o.account_id=ea.id
    LEFT JOIN period  p ON p.account_id=ea.id
   WHERE public.is_company_member(auth.uid(), _company)
   ORDER BY ea.code;
$$;

CREATE OR REPLACE FUNCTION public.fin_treasury_position(
  _company UUID, _as_of DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE(
  account_id UUID, code TEXT, name TEXT, account_type TEXT,
  currency_code TEXT, opening_balance NUMERIC,
  inflow NUMERIC, outflow NUMERIC, closing_balance NUMERIC
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH accts AS (
    SELECT id, code, name, account_type::text AS at, currency_code,
           COALESCE(opening_balance,0) AS ob
      FROM public.treasury_accounts
     WHERE company_id=_company AND deleted_at IS NULL
       AND (_branch IS NULL OR branch_id=_branch OR branch_id IS NULL)
  ), inflows AS (
    SELECT to_account_id AS aid, COALESCE(SUM(amount),0) AS amt
      FROM public.treasury_transactions
     WHERE company_id=_company AND status='posted'
       AND doc_date <= _as_of AND to_account_id IS NOT NULL
       AND (_branch IS NULL OR branch_id=_branch)
     GROUP BY to_account_id
  ), outflows AS (
    SELECT from_account_id AS aid, COALESCE(SUM(amount),0) AS amt
      FROM public.treasury_transactions
     WHERE company_id=_company AND status='posted'
       AND doc_date <= _as_of AND from_account_id IS NOT NULL
       AND (_branch IS NULL OR branch_id=_branch)
     GROUP BY from_account_id
  )
  SELECT a.id, a.code, a.name, a.at, a.currency_code,
         a.ob, COALESCE(i.amt,0), COALESCE(o.amt,0),
         a.ob + COALESCE(i.amt,0) - COALESCE(o.amt,0)
    FROM accts a
    LEFT JOIN inflows i ON i.aid=a.id
    LEFT JOIN outflows o ON o.aid=a.id
   WHERE public.is_company_member(auth.uid(), _company)
   ORDER BY a.code;
$$;

CREATE OR REPLACE FUNCTION public.fin_bank_reconciliation(
  _company UUID, _treasury_account UUID, _from DATE, _to DATE
) RETURNS TABLE(
  gl_debit NUMERIC, gl_credit NUMERIC, gl_net NUMERIC,
  treasury_in NUMERIC, treasury_out NUMERIC, treasury_net NUMERIC,
  difference NUMERIC, treasury_account_id UUID, gl_account_id UUID
) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_gl UUID;
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT gl_account_id INTO v_gl FROM public.treasury_accounts
   WHERE id=_treasury_account AND company_id=_company;
  RETURN QUERY
  WITH g AS (
    SELECT COALESCE(SUM(l.debit),0) d, COALESCE(SUM(l.credit),0) c
      FROM public.journal_entry_lines l
      JOIN public.journal_entries je ON je.id=l.journal_id
     WHERE l.company_id=_company AND l.account_id=v_gl
       AND je.status='posted' AND je.posting_date BETWEEN _from AND _to
  ), t AS (
    SELECT
      COALESCE(SUM(CASE WHEN to_account_id=_treasury_account THEN amount END),0) tin,
      COALESCE(SUM(CASE WHEN from_account_id=_treasury_account THEN amount END),0) tout
      FROM public.treasury_transactions
     WHERE company_id=_company AND status='posted'
       AND doc_date BETWEEN _from AND _to
       AND (to_account_id=_treasury_account OR from_account_id=_treasury_account)
  )
  SELECT g.d, g.c, g.d-g.c,
         t.tin, t.tout, t.tin-t.tout,
         (g.d-g.c) - (t.tin-t.tout),
         _treasury_account, v_gl
    FROM g, t;
END $$;

CREATE OR REPLACE FUNCTION public.fin_inventory_valuation(
  _company UUID, _warehouse UUID DEFAULT NULL
) RETURNS TABLE(
  warehouse_id UUID, warehouse_name TEXT,
  product_id UUID, product_sku TEXT, product_name TEXT,
  qty_on_hand NUMERIC, avg_cost NUMERIC, value NUMERIC
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT ib.warehouse_id, w.name, ib.product_id, p.sku, p.name,
         COALESCE(ib.qty_on_hand,0), COALESCE(ib.avg_cost,0),
         COALESCE(ib.qty_on_hand,0) * COALESCE(ib.avg_cost,0)
    FROM public.inventory_balances ib
    JOIN public.warehouses w ON w.id=ib.warehouse_id
    JOIN public.products p ON p.id=ib.product_id
   WHERE ib.company_id=_company
     AND (_warehouse IS NULL OR ib.warehouse_id=_warehouse)
     AND COALESCE(ib.qty_on_hand,0) <> 0
     AND public.is_company_member(auth.uid(), _company)
   ORDER BY w.name, p.sku;
$$;

CREATE OR REPLACE FUNCTION public.fin_expense_summary(
  _company UUID, _from DATE, _to DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE(
  account_id UUID, code TEXT, name TEXT, account_class TEXT,
  amount NUMERIC, txn_count BIGINT
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.id, a.code, a.name, a.account_class::text,
         COALESCE(SUM(COALESCE(l.debit,0)-COALESCE(l.credit,0)),0),
         COUNT(*)::bigint
    FROM public.journal_entry_lines l
    JOIN public.journal_entries je ON je.id=l.journal_id
    JOIN public.chart_of_accounts a ON a.id=l.account_id
   WHERE l.company_id=_company AND je.status='posted'
     AND je.posting_date BETWEEN _from AND _to
     AND a.account_class IN ('operating_expense','other_expense','cogs')
     AND (_branch IS NULL OR je.branch_id=_branch)
     AND public.is_company_member(auth.uid(), _company)
   GROUP BY a.id, a.code, a.name, a.account_class
   HAVING COALESCE(SUM(COALESCE(l.debit,0)-COALESCE(l.credit,0)),0) <> 0
   ORDER BY 5 DESC;
$$;

CREATE OR REPLACE FUNCTION public.fin_tax_summary(
  _company UUID, _from DATE, _to DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE(
  tax_rate_id UUID, tax_code TEXT, tax_name TEXT, tax_rate NUMERIC,
  output_taxable NUMERIC, output_tax NUMERIC,
  input_taxable  NUMERIC, input_tax  NUMERIC,
  net_tax NUMERIC
) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  RETURN QUERY
  WITH sales AS (
    SELECT sii.tax_rate_id,
           COALESCE(SUM(sii.line_total - COALESCE(sii.tax_amount,0)),0) AS taxable,
           COALESCE(SUM(sii.tax_amount),0) AS tax
      FROM public.sales_invoice_items sii
      JOIN public.sales_invoices si ON si.id=sii.doc_id
     WHERE sii.company_id=_company
       AND si.status::text IN ('invoiced','partially_invoiced','completed','approved','partial','posted')
       AND si.doc_date BETWEEN _from AND _to
       AND (_branch IS NULL OR si.branch_id=_branch)
     GROUP BY sii.tax_rate_id
  ), purch AS (
    SELECT pii.tax_rate_id,
           COALESCE(SUM(pii.line_total - COALESCE(pii.tax_amount,0)),0) AS taxable,
           COALESCE(SUM(pii.tax_amount),0) AS tax
      FROM public.purchase_invoice_items pii
      JOIN public.purchase_invoices pi ON pi.id=pii.doc_id
     WHERE pii.company_id=_company
       AND pi.status::text IN ('invoiced','partially_invoiced','completed','approved','partial','posted')
       AND pi.doc_date BETWEEN _from AND _to
       AND (_branch IS NULL OR pi.branch_id=_branch)
     GROUP BY pii.tax_rate_id
  ), ids AS (
    SELECT tax_rate_id FROM sales
    UNION SELECT tax_rate_id FROM purch
  )
  SELECT tr.id, tr.code, tr.name, tr.rate,
         COALESCE(s.taxable,0), COALESCE(s.tax,0),
         COALESCE(p.taxable,0), COALESCE(p.tax,0),
         COALESCE(s.tax,0) - COALESCE(p.tax,0)
    FROM ids
    LEFT JOIN public.tax_rates tr ON tr.id=ids.tax_rate_id
    LEFT JOIN sales s ON s.tax_rate_id=ids.tax_rate_id
    LEFT JOIN purch p ON p.tax_rate_id=ids.tax_rate_id
   ORDER BY tr.code NULLS LAST;
END $$;

CREATE OR REPLACE FUNCTION public.fin_cost_center_summary(
  _company UUID, _from DATE, _to DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE(
  cost_center_code TEXT, cost_center_name TEXT,
  amount NUMERIC, txn_count BIGINT
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(cc.code, l.cost_center) AS cost_center_code,
         COALESCE(cc.name, l.cost_center) AS cost_center_name,
         COALESCE(SUM(COALESCE(l.debit,0)-COALESCE(l.credit,0)),0),
         COUNT(*)::bigint
    FROM public.journal_entry_lines l
    JOIN public.journal_entries je ON je.id=l.journal_id
    JOIN public.chart_of_accounts a ON a.id=l.account_id
    LEFT JOIN public.cost_centers cc ON cc.id::text = l.cost_center
   WHERE l.company_id=_company AND je.status='posted'
     AND je.posting_date BETWEEN _from AND _to
     AND a.account_class IN ('operating_expense','other_expense','cogs')
     AND l.cost_center IS NOT NULL
     AND (_branch IS NULL OR je.branch_id=_branch)
     AND public.is_company_member(auth.uid(), _company)
   GROUP BY 1, 2
   ORDER BY 3 DESC;
$$;
