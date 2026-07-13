
-- Enums
DO $$ BEGIN
  CREATE TYPE public.budget_status AS ENUM ('draft','active','locked','archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE public.alert_severity AS ENUM ('info','warning','critical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE public.alert_status AS ENUM ('open','acknowledged','resolved','dismissed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE public.alert_kind AS ENUM (
    'revenue_drop','expense_spike','low_cash','negative_cashflow',
    'low_margin','low_stock','overstock','overdue_receivable',
    'overdue_payable','inactive_customer','inactive_inventory','custom'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- BUDGETS
CREATE TABLE IF NOT EXISTS public.budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  fiscal_year_id UUID REFERENCES public.fiscal_years(id) ON DELETE SET NULL,
  name TEXT NOT NULL, code TEXT, currency_code TEXT NOT NULL,
  status public.budget_status NOT NULL DEFAULT 'draft',
  start_date DATE NOT NULL, end_date DATE NOT NULL, notes TEXT,
  created_by UUID REFERENCES auth.users(id), updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_budgets_company ON public.budgets(company_id) WHERE deleted_at IS NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.budgets TO authenticated;
GRANT ALL ON public.budgets TO service_role;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "budgets_read" ON public.budgets FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "budgets_write" ON public.budgets FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'));

CREATE TABLE IF NOT EXISTS public.budget_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_id UUID NOT NULL REFERENCES public.budgets(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES public.chart_of_accounts(id) ON DELETE CASCADE,
  period_month DATE NOT NULL,
  amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  cost_center TEXT, department TEXT, project TEXT, notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_budget_lines_budget ON public.budget_lines(budget_id);
CREATE INDEX IF NOT EXISTS idx_budget_lines_account ON public.budget_lines(account_id, period_month);
CREATE UNIQUE INDEX IF NOT EXISTS ux_budget_lines_key_branch
  ON public.budget_lines(budget_id, account_id, period_month, branch_id) WHERE branch_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS ux_budget_lines_key_nobranch
  ON public.budget_lines(budget_id, account_id, period_month) WHERE branch_id IS NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.budget_lines TO authenticated;
GRANT ALL ON public.budget_lines TO service_role;
ALTER TABLE public.budget_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "budget_lines_read" ON public.budget_lines FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "budget_lines_write" ON public.budget_lines FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'));

-- FORECASTS
CREATE TABLE IF NOT EXISTS public.forecasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  fiscal_year_id UUID REFERENCES public.fiscal_years(id) ON DELETE SET NULL,
  name TEXT NOT NULL, code TEXT, currency_code TEXT NOT NULL,
  status public.budget_status NOT NULL DEFAULT 'draft',
  start_date DATE NOT NULL, end_date DATE NOT NULL,
  scenario TEXT DEFAULT 'base', notes TEXT,
  created_by UUID REFERENCES auth.users(id), updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_forecasts_company ON public.forecasts(company_id) WHERE deleted_at IS NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.forecasts TO authenticated;
GRANT ALL ON public.forecasts TO service_role;
ALTER TABLE public.forecasts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "forecasts_read" ON public.forecasts FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "forecasts_write" ON public.forecasts FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'));

CREATE TABLE IF NOT EXISTS public.forecast_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  forecast_id UUID NOT NULL REFERENCES public.forecasts(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES public.chart_of_accounts(id) ON DELETE CASCADE,
  period_month DATE NOT NULL,
  amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  cost_center TEXT, department TEXT, project TEXT, notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_forecast_lines_forecast ON public.forecast_lines(forecast_id);
CREATE INDEX IF NOT EXISTS idx_forecast_lines_account ON public.forecast_lines(account_id, period_month);
CREATE UNIQUE INDEX IF NOT EXISTS ux_forecast_lines_key_branch
  ON public.forecast_lines(forecast_id, account_id, period_month, branch_id) WHERE branch_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS ux_forecast_lines_key_nobranch
  ON public.forecast_lines(forecast_id, account_id, period_month) WHERE branch_id IS NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.forecast_lines TO authenticated;
GRANT ALL ON public.forecast_lines TO service_role;
ALTER TABLE public.forecast_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "forecast_lines_read" ON public.forecast_lines FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "forecast_lines_write" ON public.forecast_lines FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'));

-- REPORT TEMPLATES
CREATE TABLE IF NOT EXISTS public.report_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  report_key TEXT NOT NULL, name TEXT NOT NULL, description TEXT,
  is_shared BOOLEAN NOT NULL DEFAULT false,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  columns JSONB NOT NULL DEFAULT '[]'::jsonb,
  layout JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort JSONB NOT NULL DEFAULT '[]'::jsonb,
  grouping JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_report_templates_company_user ON public.report_templates(company_id, user_id);
CREATE INDEX IF NOT EXISTS idx_report_templates_key ON public.report_templates(report_key);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.report_templates TO authenticated;
GRANT ALL ON public.report_templates TO service_role;
ALTER TABLE public.report_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "report_templates_read" ON public.report_templates FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id)
         AND (user_id = auth.uid() OR is_shared = true));
CREATE POLICY "report_templates_write_own" ON public.report_templates FOR ALL TO authenticated
  USING (user_id = auth.uid() AND public.is_company_member(auth.uid(), company_id))
  WITH CHECK (user_id = auth.uid() AND public.is_company_member(auth.uid(), company_id));

CREATE TABLE IF NOT EXISTS public.report_favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  report_key TEXT NOT NULL,
  template_id UUID REFERENCES public.report_templates(id) ON DELETE CASCADE,
  label TEXT, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_report_favorites_tpl
  ON public.report_favorites(company_id, user_id, report_key, template_id) WHERE template_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS ux_report_favorites_notpl
  ON public.report_favorites(company_id, user_id, report_key) WHERE template_id IS NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.report_favorites TO authenticated;
GRANT ALL ON public.report_favorites TO service_role;
ALTER TABLE public.report_favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "report_favorites_own" ON public.report_favorites FOR ALL TO authenticated
  USING (user_id = auth.uid() AND public.is_company_member(auth.uid(), company_id))
  WITH CHECK (user_id = auth.uid() AND public.is_company_member(auth.uid(), company_id));

-- ALERTS
CREATE TABLE IF NOT EXISTS public.alert_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  kind public.alert_kind NOT NULL, name TEXT NOT NULL, description TEXT,
  severity public.alert_severity NOT NULL DEFAULT 'warning',
  threshold NUMERIC(20,4), comparison TEXT DEFAULT 'gt',
  window_days INT DEFAULT 30, enabled BOOLEAN NOT NULL DEFAULT true,
  notify_email BOOLEAN NOT NULL DEFAULT false,
  notify_inapp BOOLEAN NOT NULL DEFAULT true,
  recipients JSONB NOT NULL DEFAULT '[]'::jsonb,
  extra JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by UUID REFERENCES auth.users(id), updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_alert_configs_company ON public.alert_configs(company_id) WHERE deleted_at IS NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.alert_configs TO authenticated;
GRANT ALL ON public.alert_configs TO service_role;
ALTER TABLE public.alert_configs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "alert_configs_read" ON public.alert_configs FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "alert_configs_write" ON public.alert_configs FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'));

CREATE TABLE IF NOT EXISTS public.alert_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  config_id UUID REFERENCES public.alert_configs(id) ON DELETE SET NULL,
  kind public.alert_kind NOT NULL,
  severity public.alert_severity NOT NULL DEFAULT 'warning',
  status public.alert_status NOT NULL DEFAULT 'open',
  title TEXT NOT NULL, message TEXT,
  metric_value NUMERIC(20,4), threshold NUMERIC(20,4),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  triggered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  acknowledged_at TIMESTAMPTZ, acknowledged_by UUID REFERENCES auth.users(id),
  resolved_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_alert_events_company_status ON public.alert_events(company_id, status, triggered_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.alert_events TO authenticated;
GRANT ALL ON public.alert_events TO service_role;
ALTER TABLE public.alert_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "alert_events_read" ON public.alert_events FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "alert_events_write" ON public.alert_events FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'));

CREATE OR REPLACE FUNCTION public.reports_touch_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path=public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

DO $$ BEGIN CREATE TRIGGER trg_budgets_touch BEFORE UPDATE ON public.budgets
  FOR EACH ROW EXECUTE FUNCTION public.reports_touch_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER trg_budget_lines_touch BEFORE UPDATE ON public.budget_lines
  FOR EACH ROW EXECUTE FUNCTION public.reports_touch_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER trg_forecasts_touch BEFORE UPDATE ON public.forecasts
  FOR EACH ROW EXECUTE FUNCTION public.reports_touch_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER trg_forecast_lines_touch BEFORE UPDATE ON public.forecast_lines
  FOR EACH ROW EXECUTE FUNCTION public.reports_touch_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER trg_report_templates_touch BEFORE UPDATE ON public.report_templates
  FOR EACH ROW EXECUTE FUNCTION public.reports_touch_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER trg_alert_configs_touch BEFORE UPDATE ON public.alert_configs
  FOR EACH ROW EXECUTE FUNCTION public.reports_touch_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- =========================================================================
-- REPORTING RPCs
-- =========================================================================

CREATE OR REPLACE FUNCTION public.fin_trial_balance(
  _company UUID, _from DATE, _to DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE (
  account_id UUID, code TEXT, name TEXT, account_class TEXT, normal_balance TEXT,
  debit NUMERIC, credit NUMERIC, balance NUMERIC
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT a.id, a.code, a.name, a.account_class::text, a.normal_balance::text,
         COALESCE(SUM(l.debit),0), COALESCE(SUM(l.credit),0),
         COALESCE(SUM(l.debit),0) - COALESCE(SUM(l.credit),0)
    FROM public.chart_of_accounts a
    LEFT JOIN public.journal_entry_lines l ON l.account_id = a.id AND l.company_id = _company
    LEFT JOIN public.journal_entries je ON je.id = l.journal_id
     AND je.status = 'posted'
     AND je.posting_date BETWEEN _from AND _to
     AND (_branch IS NULL OR je.branch_id = _branch)
   WHERE a.company_id = _company AND a.deleted_at IS NULL AND a.is_group = false
     AND public.is_company_member(auth.uid(), _company)
   GROUP BY a.id, a.code, a.name, a.account_class, a.normal_balance
   ORDER BY a.code;
$$;

CREATE OR REPLACE FUNCTION public.fin_pnl(
  _company UUID, _from DATE, _to DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE (
  section TEXT, account_id UUID, code TEXT, name TEXT, amount NUMERIC
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT
    CASE a.account_class::text
      WHEN 'revenue' THEN 'revenue'
      WHEN 'cogs' THEN 'cogs'
      WHEN 'operating_expense' THEN 'operating_expense'
      WHEN 'other_income' THEN 'other_income'
      WHEN 'other_expense' THEN 'other_expense'
      WHEN 'tax' THEN 'tax'
      WHEN 'contra' THEN 'contra'
      ELSE 'other'
    END,
    a.id, a.code, a.name,
    CASE WHEN a.normal_balance = 'credit'
      THEN COALESCE(SUM(l.credit),0) - COALESCE(SUM(l.debit),0)
      ELSE COALESCE(SUM(l.debit),0)  - COALESCE(SUM(l.credit),0)
    END
  FROM public.chart_of_accounts a
  LEFT JOIN public.journal_entry_lines l ON l.account_id = a.id AND l.company_id = _company
  LEFT JOIN public.journal_entries je ON je.id = l.journal_id
    AND je.status='posted'
    AND je.posting_date BETWEEN _from AND _to
    AND (_branch IS NULL OR je.branch_id = _branch)
  WHERE a.company_id = _company AND a.deleted_at IS NULL AND a.is_group = false
    AND a.account_class::text IN ('revenue','cogs','operating_expense','other_income','other_expense','tax','contra')
    AND public.is_company_member(auth.uid(), _company)
  GROUP BY a.id, a.code, a.name, a.account_class, a.normal_balance
  ORDER BY a.code;
$$;

CREATE OR REPLACE FUNCTION public.fin_balance_sheet(
  _company UUID, _as_of DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE (
  section TEXT, account_id UUID, code TEXT, name TEXT, balance NUMERIC
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT
    CASE a.account_class::text
      WHEN 'asset' THEN 'assets'
      WHEN 'current_asset' THEN 'assets'
      WHEN 'non_current_asset' THEN 'assets'
      WHEN 'liability' THEN 'liabilities'
      WHEN 'current_liability' THEN 'liabilities'
      WHEN 'non_current_liability' THEN 'liabilities'
      WHEN 'equity' THEN 'equity'
      ELSE 'other'
    END,
    a.id, a.code, a.name,
    CASE WHEN a.normal_balance = 'debit'
      THEN COALESCE(SUM(l.debit),0)  - COALESCE(SUM(l.credit),0)
      ELSE COALESCE(SUM(l.credit),0) - COALESCE(SUM(l.debit),0)
    END
  FROM public.chart_of_accounts a
  LEFT JOIN public.journal_entry_lines l ON l.account_id = a.id AND l.company_id = _company
  LEFT JOIN public.journal_entries je ON je.id = l.journal_id
    AND je.status='posted'
    AND je.posting_date <= _as_of
    AND (_branch IS NULL OR je.branch_id = _branch)
  WHERE a.company_id = _company AND a.deleted_at IS NULL AND a.is_group = false
    AND a.account_class::text IN ('asset','current_asset','non_current_asset',
        'liability','current_liability','non_current_liability','equity')
    AND public.is_company_member(auth.uid(), _company)
  GROUP BY a.id, a.code, a.name, a.account_class, a.normal_balance
  ORDER BY a.code;
$$;

CREATE OR REPLACE FUNCTION public.fin_cash_flow_summary(
  _company UUID, _from DATE, _to DATE, _branch UUID DEFAULT NULL
) RETURNS TABLE (inflow NUMERIC, outflow NUMERIC, net NUMERIC)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  WITH tx AS (
    SELECT
      COALESCE(SUM(CASE WHEN direction='in'  THEN amt ELSE 0 END),0) AS inflow,
      COALESCE(SUM(CASE WHEN direction='out' THEN amt ELSE 0 END),0) AS outflow
    FROM (
      SELECT
        CASE
          WHEN doc_type::text IN ('cash_receipt','bank_receipt','petty_cash_topup','bank_to_cash') THEN 'in'
          WHEN doc_type::text IN ('cash_payment','bank_payment','petty_cash_expense','cash_to_bank') THEN 'out'
          ELSE 'neutral'
        END AS direction,
        COALESCE(amount,0) AS amt
      FROM public.treasury_transactions
      WHERE company_id = _company AND status = 'posted'
        AND doc_date BETWEEN _from AND _to
        AND (_branch IS NULL OR branch_id = _branch)
    ) s
  )
  SELECT inflow, outflow, inflow - outflow FROM tx
  WHERE public.is_company_member(auth.uid(), _company);
$$;

CREATE OR REPLACE FUNCTION public.fin_kpi_snapshot(
  _company UUID, _from DATE, _to DATE, _branch UUID DEFAULT NULL
) RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE
  v_revenue NUMERIC := 0; v_cogs NUMERIC := 0; v_opex NUMERIC := 0;
  v_other_income NUMERIC := 0; v_other_exp NUMERIC := 0;
  v_ar NUMERIC := 0; v_ap NUMERIC := 0;
  v_cash NUMERIC := 0; v_bank NUMERIC := 0; v_inv_value NUMERIC := 0;
  v_current_assets NUMERIC := 0; v_current_liab NUMERIC := 0;
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;

  SELECT
    COALESCE(SUM(CASE WHEN section='revenue' THEN amount ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN section='cogs' THEN amount ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN section='operating_expense' THEN amount ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN section='other_income' THEN amount ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN section='other_expense' THEN amount ELSE 0 END),0)
  INTO v_revenue, v_cogs, v_opex, v_other_income, v_other_exp
  FROM public.fin_pnl(_company, _from, _to, _branch);

  SELECT
    COALESCE(SUM(CASE WHEN a.code LIKE '113%' THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.code LIKE '211%' THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.code LIKE '111%' THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.code LIKE '112%' THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.code LIKE '12%'  THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.account_class::text = 'current_asset' THEN bs.balance ELSE 0 END),0),
    COALESCE(SUM(CASE WHEN a.account_class::text = 'current_liability' THEN bs.balance ELSE 0 END),0)
  INTO v_ar, v_ap, v_cash, v_bank, v_inv_value, v_current_assets, v_current_liab
  FROM public.fin_balance_sheet(_company, _to, _branch) bs
  JOIN public.chart_of_accounts a ON a.id = bs.account_id;

  RETURN jsonb_build_object(
    'from', _from, 'to', _to,
    'revenue', v_revenue, 'cogs', v_cogs,
    'gross_profit', v_revenue - v_cogs,
    'gross_margin_pct', CASE WHEN v_revenue<>0 THEN ((v_revenue-v_cogs)/v_revenue)*100 ELSE 0 END,
    'operating_expenses', v_opex,
    'operating_profit', v_revenue - v_cogs - v_opex,
    'other_income', v_other_income, 'other_expenses', v_other_exp,
    'net_profit', v_revenue - v_cogs - v_opex + v_other_income - v_other_exp,
    'net_margin_pct', CASE WHEN v_revenue<>0
      THEN ((v_revenue - v_cogs - v_opex + v_other_income - v_other_exp)/v_revenue)*100 ELSE 0 END,
    'accounts_receivable', v_ar, 'accounts_payable', v_ap,
    'cash_position', v_cash, 'bank_position', v_bank,
    'inventory_value', v_inv_value,
    'current_assets', v_current_assets, 'current_liabilities', v_current_liab,
    'working_capital', v_current_assets - v_current_liab,
    'current_ratio', CASE WHEN v_current_liab<>0 THEN v_current_assets/v_current_liab ELSE NULL END,
    'quick_ratio', CASE WHEN v_current_liab<>0
      THEN (v_current_assets - v_inv_value)/v_current_liab ELSE NULL END
  );
END $$;

CREATE OR REPLACE FUNCTION public.fin_top_n(
  _company UUID, _entity TEXT, _from DATE, _to DATE, _limit INT DEFAULT 10, _branch UUID DEFAULT NULL
) RETURNS TABLE (id UUID, label TEXT, amount NUMERIC)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _entity = 'customer' THEN
    RETURN QUERY
      SELECT bp.id, bp.name, COALESCE(SUM(si.total),0)::NUMERIC
        FROM public.sales_invoices si
        JOIN public.business_partners bp ON bp.id = si.partner_id
       WHERE si.company_id = _company
         AND si.doc_date BETWEEN _from AND _to
         AND si.status IN ('posted','paid','partial')
         AND si.deleted_at IS NULL
         AND (_branch IS NULL OR si.branch_id = _branch)
       GROUP BY bp.id, bp.name ORDER BY 3 DESC LIMIT _limit;
  ELSIF _entity = 'supplier' THEN
    RETURN QUERY
      SELECT bp.id, bp.name, COALESCE(SUM(pi.total),0)::NUMERIC
        FROM public.purchase_invoices pi
        JOIN public.business_partners bp ON bp.id = pi.partner_id
       WHERE pi.company_id = _company
         AND pi.doc_date BETWEEN _from AND _to
         AND pi.status IN ('posted','paid','partial')
         AND pi.deleted_at IS NULL
         AND (_branch IS NULL OR pi.branch_id = _branch)
       GROUP BY bp.id, bp.name ORDER BY 3 DESC LIMIT _limit;
  ELSIF _entity = 'product' THEN
    RETURN QUERY
      SELECT p.id, p.name, COALESCE(SUM(sii.line_total),0)::NUMERIC
        FROM public.sales_invoice_items sii
        JOIN public.sales_invoices si ON si.id = sii.doc_id
        JOIN public.products p ON p.id = sii.product_id
       WHERE si.company_id = _company
         AND si.doc_date BETWEEN _from AND _to
         AND si.status IN ('posted','paid','partial')
         AND si.deleted_at IS NULL
         AND (_branch IS NULL OR si.branch_id = _branch)
       GROUP BY p.id, p.name ORDER BY 3 DESC LIMIT _limit;
  ELSIF _entity = 'expense' THEN
    RETURN QUERY
      SELECT a.id, a.name,
             (COALESCE(SUM(l.debit),0) - COALESCE(SUM(l.credit),0))::NUMERIC
        FROM public.chart_of_accounts a
        JOIN public.journal_entry_lines l ON l.account_id = a.id AND l.company_id = _company
        JOIN public.journal_entries je ON je.id = l.journal_id
       WHERE a.company_id = _company AND a.deleted_at IS NULL AND a.is_group = false
         AND a.account_class::text IN ('operating_expense','other_expense')
         AND je.status='posted'
         AND je.posting_date BETWEEN _from AND _to
         AND (_branch IS NULL OR je.branch_id = _branch)
       GROUP BY a.id, a.name ORDER BY 3 DESC LIMIT _limit;
  ELSE
    RAISE EXCEPTION 'Unknown entity %', _entity;
  END IF;
END $$;

GRANT EXECUTE ON FUNCTION public.fin_trial_balance(UUID,DATE,DATE,UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.fin_pnl(UUID,DATE,DATE,UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.fin_balance_sheet(UUID,DATE,UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.fin_cash_flow_summary(UUID,DATE,DATE,UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.fin_kpi_snapshot(UUID,DATE,DATE,UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.fin_top_n(UUID,TEXT,DATE,DATE,INT,UUID) TO authenticated;
