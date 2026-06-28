
-- =====================================================================
-- ENUMS
-- =====================================================================
CREATE TYPE public.app_role AS ENUM ('owner','admin','accountant','manager','viewer');
CREATE TYPE public.business_type AS ENUM ('retail','wholesale','restaurant','construction','manufacturing','clothing','pharmacy','services','other');
CREATE TYPE public.account_class AS ENUM (
  'asset','current_asset','non_current_asset',
  'liability','current_liability','long_term_liability',
  'equity','revenue','cogs','operating_expense','other_income','other_expense',
  'tax','contra'
);
CREATE TYPE public.normal_balance AS ENUM ('debit','credit');
CREATE TYPE public.period_status AS ENUM ('open','closed','locked','future');
CREATE TYPE public.inventory_method AS ENUM ('fifo','weighted_average');

-- =====================================================================
-- updated_at helper
-- =====================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

-- =====================================================================
-- PROFILES
-- =====================================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles self read"   ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "profiles self insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "profiles self update" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid());
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================================
-- COMPANIES
-- =====================================================================
CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  legal_name TEXT,
  business_type public.business_type NOT NULL DEFAULT 'services',
  tax_id TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  country TEXT,
  base_currency_code TEXT NOT NULL DEFAULT 'USD',
  fiscal_year_start_month SMALLINT NOT NULL DEFAULT 1 CHECK (fiscal_year_start_month BETWEEN 1 AND 12),
  logo_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.companies TO authenticated;
GRANT ALL ON public.companies TO service_role;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_companies_updated BEFORE UPDATE ON public.companies FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =====================================================================
-- BRANCHES
-- =====================================================================
CREATE TABLE public.branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT,
  address TEXT,
  phone TEXT,
  is_main BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  UNIQUE (company_id, name)
);
CREATE INDEX idx_branches_company ON public.branches(company_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.branches TO authenticated;
GRANT ALL ON public.branches TO service_role;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_branches_updated BEFORE UPDATE ON public.branches FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =====================================================================
-- USER_COMPANY_ROLES (scoped roles per company)
-- =====================================================================
CREATE TABLE public.user_company_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, company_id, role)
);
CREATE INDEX idx_ucr_user ON public.user_company_roles(user_id);
CREATE INDEX idx_ucr_company ON public.user_company_roles(company_id);
GRANT SELECT ON public.user_company_roles TO authenticated;
GRANT ALL ON public.user_company_roles TO service_role;
ALTER TABLE public.user_company_roles ENABLE ROW LEVEL SECURITY;

-- Security definer helpers (avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.is_company_member(_user UUID, _company UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_company_roles WHERE user_id = _user AND company_id = _company);
$$;
CREATE OR REPLACE FUNCTION public.has_company_role(_user UUID, _company UUID, VARIADIC _roles public.app_role[])
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_company_roles
    WHERE user_id = _user AND company_id = _company AND role = ANY(_roles)
  );
$$;

-- Policies referencing helpers
CREATE POLICY "ucr self read" ON public.user_company_roles
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_company_role(auth.uid(), company_id, 'owner','admin'));
CREATE POLICY "ucr owner/admin manage" ON public.user_company_roles
  FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin'));

-- Companies RLS
CREATE POLICY "companies member read" ON public.companies
  FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), id));
CREATE POLICY "companies creator insert" ON public.companies
  FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid());
CREATE POLICY "companies owner/admin update" ON public.companies
  FOR UPDATE TO authenticated USING (public.has_company_role(auth.uid(), id, 'owner','admin'));
CREATE POLICY "companies owner delete" ON public.companies
  FOR DELETE TO authenticated USING (public.has_company_role(auth.uid(), id, 'owner'));

-- Branches RLS
CREATE POLICY "branches member read" ON public.branches
  FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "branches admin write" ON public.branches
  FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','manager'));

-- =====================================================================
-- CURRENCIES (per company)
-- =====================================================================
CREATE TABLE public.currencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  symbol TEXT NOT NULL DEFAULT '$',
  precision SMALLINT NOT NULL DEFAULT 2 CHECK (precision BETWEEN 0 AND 6),
  is_base BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  exchange_rate NUMERIC(20,8) NOT NULL DEFAULT 1,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  UNIQUE (company_id, code)
);
CREATE INDEX idx_currencies_company ON public.currencies(company_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.currencies TO authenticated;
GRANT ALL ON public.currencies TO service_role;
ALTER TABLE public.currencies ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_currencies_updated BEFORE UPDATE ON public.currencies FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "currencies member read" ON public.currencies
  FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "currencies accountant write" ON public.currencies
  FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

-- Exchange rate history
CREATE TABLE public.exchange_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  currency_id UUID NOT NULL REFERENCES public.currencies(id) ON DELETE CASCADE,
  rate NUMERIC(20,8) NOT NULL,
  effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_exrates_currency ON public.exchange_rates(currency_id, effective_date DESC);
GRANT SELECT, INSERT ON public.exchange_rates TO authenticated;
GRANT ALL ON public.exchange_rates TO service_role;
ALTER TABLE public.exchange_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "exrates member read" ON public.exchange_rates
  FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "exrates accountant write" ON public.exchange_rates
  FOR INSERT TO authenticated WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

-- =====================================================================
-- FISCAL YEARS + PERIODS
-- =====================================================================
CREATE TABLE public.fiscal_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status public.period_status NOT NULL DEFAULT 'open',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  UNIQUE (company_id, name),
  CHECK (end_date > start_date)
);
CREATE INDEX idx_fy_company ON public.fiscal_years(company_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fiscal_years TO authenticated;
GRANT ALL ON public.fiscal_years TO service_role;
ALTER TABLE public.fiscal_years ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_fy_updated BEFORE UPDATE ON public.fiscal_years FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "fy member read" ON public.fiscal_years
  FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "fy accountant write" ON public.fiscal_years
  FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

CREATE TABLE public.accounting_periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  fiscal_year_id UUID NOT NULL REFERENCES public.fiscal_years(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status public.period_status NOT NULL DEFAULT 'open',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  UNIQUE (fiscal_year_id, name),
  CHECK (end_date >= start_date)
);
CREATE INDEX idx_ap_company ON public.accounting_periods(company_id);
CREATE INDEX idx_ap_fy ON public.accounting_periods(fiscal_year_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.accounting_periods TO authenticated;
GRANT ALL ON public.accounting_periods TO service_role;
ALTER TABLE public.accounting_periods ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_ap_updated BEFORE UPDATE ON public.accounting_periods FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "ap member read" ON public.accounting_periods
  FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "ap accountant write" ON public.accounting_periods
  FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

-- =====================================================================
-- CHART OF ACCOUNTS
-- =====================================================================
CREATE TABLE public.chart_of_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  parent_id UUID REFERENCES public.chart_of_accounts(id) ON DELETE RESTRICT,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  account_class public.account_class NOT NULL,
  normal_balance public.normal_balance NOT NULL,
  currency_code TEXT NOT NULL DEFAULT 'USD',
  description TEXT,
  is_group BOOLEAN NOT NULL DEFAULT false,
  is_system BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  UNIQUE (company_id, code)
);
CREATE INDEX idx_coa_company ON public.chart_of_accounts(company_id);
CREATE INDEX idx_coa_parent ON public.chart_of_accounts(parent_id);
CREATE INDEX idx_coa_class ON public.chart_of_accounts(account_class);
CREATE UNIQUE INDEX uniq_coa_name_per_parent ON public.chart_of_accounts(company_id, COALESCE(parent_id::text,''), lower(name)) WHERE deleted_at IS NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chart_of_accounts TO authenticated;
GRANT ALL ON public.chart_of_accounts TO service_role;
ALTER TABLE public.chart_of_accounts ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_coa_updated BEFORE UPDATE ON public.chart_of_accounts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "coa member read" ON public.chart_of_accounts
  FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "coa accountant write" ON public.chart_of_accounts
  FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

-- Prevent deleting parent with children (active)
CREATE OR REPLACE FUNCTION public.coa_prevent_delete_parent()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.chart_of_accounts WHERE parent_id = OLD.id AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'Cannot delete account with children. Remove or reassign child accounts first.';
  END IF;
  RETURN OLD;
END $$;
CREATE TRIGGER trg_coa_prevent_delete_parent BEFORE DELETE ON public.chart_of_accounts
  FOR EACH ROW EXECUTE FUNCTION public.coa_prevent_delete_parent();

-- =====================================================================
-- ACCOUNTING SETTINGS
-- =====================================================================
CREATE TABLE public.accounting_settings (
  company_id UUID PRIMARY KEY REFERENCES public.companies(id) ON DELETE CASCADE,
  default_currency_code TEXT NOT NULL DEFAULT 'USD',
  fiscal_year_start_month SMALLINT NOT NULL DEFAULT 1 CHECK (fiscal_year_start_month BETWEEN 1 AND 12),
  inventory_method public.inventory_method NOT NULL DEFAULT 'weighted_average',
  default_tax_rate NUMERIC(6,3) NOT NULL DEFAULT 0,
  default_discount NUMERIC(6,3) NOT NULL DEFAULT 0,
  decimal_precision SMALLINT NOT NULL DEFAULT 2 CHECK (decimal_precision BETWEEN 0 AND 6),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.accounting_settings TO authenticated;
GRANT ALL ON public.accounting_settings TO service_role;
ALTER TABLE public.accounting_settings ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_as_updated BEFORE UPDATE ON public.accounting_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE POLICY "as member read" ON public.accounting_settings
  FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "as admin write" ON public.accounting_settings
  FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

-- =====================================================================
-- SEED DEFAULT CHART OF ACCOUNTS ON COMPANY CREATE
-- =====================================================================
CREATE OR REPLACE FUNCTION public.seed_default_coa(_company_id UUID, _btype public.business_type)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_currency TEXT;
  v_root_assets UUID; v_root_liab UUID; v_root_eq UUID; v_root_rev UUID; v_root_cogs UUID; v_root_exp UUID;
  v_cur_assets UUID; v_ncur_assets UUID; v_cur_liab UUID;
BEGIN
  SELECT base_currency_code INTO v_currency FROM public.companies WHERE id = _company_id;

  -- Roots (groups)
  INSERT INTO public.chart_of_accounts(company_id,code,name,account_class,normal_balance,currency_code,is_group,is_system)
  VALUES (_company_id,'1000','Assets','asset','debit',v_currency,true,true) RETURNING id INTO v_root_assets;
  INSERT INTO public.chart_of_accounts(company_id,code,name,account_class,normal_balance,currency_code,is_group,is_system)
  VALUES (_company_id,'2000','Liabilities','liability','credit',v_currency,true,true) RETURNING id INTO v_root_liab;
  INSERT INTO public.chart_of_accounts(company_id,code,name,account_class,normal_balance,currency_code,is_group,is_system)
  VALUES (_company_id,'3000','Equity','equity','credit',v_currency,true,true) RETURNING id INTO v_root_eq;
  INSERT INTO public.chart_of_accounts(company_id,code,name,account_class,normal_balance,currency_code,is_group,is_system)
  VALUES (_company_id,'4000','Revenue','revenue','credit',v_currency,true,true) RETURNING id INTO v_root_rev;
  INSERT INTO public.chart_of_accounts(company_id,code,name,account_class,normal_balance,currency_code,is_group,is_system)
  VALUES (_company_id,'5000','Cost of Sales','cogs','debit',v_currency,true,true) RETURNING id INTO v_root_cogs;
  INSERT INTO public.chart_of_accounts(company_id,code,name,account_class,normal_balance,currency_code,is_group,is_system)
  VALUES (_company_id,'6000','Expenses','operating_expense','debit',v_currency,true,true) RETURNING id INTO v_root_exp;

  -- Subgroups
  INSERT INTO public.chart_of_accounts(company_id,parent_id,code,name,account_class,normal_balance,currency_code,is_group,is_system)
  VALUES (_company_id,v_root_assets,'1100','Current Assets','current_asset','debit',v_currency,true,true) RETURNING id INTO v_cur_assets;
  INSERT INTO public.chart_of_accounts(company_id,parent_id,code,name,account_class,normal_balance,currency_code,is_group,is_system)
  VALUES (_company_id,v_root_assets,'1300','Fixed Assets','non_current_asset','debit',v_currency,true,true) RETURNING id INTO v_ncur_assets;
  INSERT INTO public.chart_of_accounts(company_id,parent_id,code,name,account_class,normal_balance,currency_code,is_group,is_system)
  VALUES (_company_id,v_root_liab,'2100','Current Liabilities','current_liability','credit',v_currency,true,true) RETURNING id INTO v_cur_liab;

  -- Leaf accounts
  INSERT INTO public.chart_of_accounts(company_id,parent_id,code,name,account_class,normal_balance,currency_code,is_system) VALUES
    (_company_id,v_cur_assets,'1110','Cash','current_asset','debit',v_currency,true),
    (_company_id,v_cur_assets,'1120','Bank','current_asset','debit',v_currency,true),
    (_company_id,v_cur_assets,'1130','Accounts Receivable','current_asset','debit',v_currency,true),
    (_company_id,v_cur_assets,'1200','Inventory','current_asset','debit',v_currency,true),
    (_company_id,v_cur_liab,'2110','Accounts Payable','current_liability','credit',v_currency,true),
    (_company_id,v_cur_liab,'2120','Tax Payable','tax','credit',v_currency,true),
    (_company_id,v_root_eq,'3100','Capital','equity','credit',v_currency,true),
    (_company_id,v_root_eq,'3200','Owner Drawings','equity','debit',v_currency,true),
    (_company_id,v_root_eq,'3300','Retained Earnings','equity','credit',v_currency,true),
    (_company_id,v_root_rev,'4100','Sales','revenue','credit',v_currency,true),
    (_company_id,v_root_cogs,'5100','Purchase','cogs','debit',v_currency,true),
    (_company_id,v_root_cogs,'5200','Cost of Goods Sold','cogs','debit',v_currency,true),
    (_company_id,v_root_exp,'6100','Salary Expense','operating_expense','debit',v_currency,true),
    (_company_id,v_root_exp,'6200','Rent Expense','operating_expense','debit',v_currency,true),
    (_company_id,v_root_exp,'6300','Electricity Expense','operating_expense','debit',v_currency,true),
    (_company_id,v_root_exp,'6400','Internet Expense','operating_expense','debit',v_currency,true),
    (_company_id,v_root_exp,'6500','Transportation Expense','operating_expense','debit',v_currency,true),
    (_company_id,v_root_exp,'6600','Marketing Expense','operating_expense','debit',v_currency,true);

  -- Business-type extras
  IF _btype IN ('restaurant') THEN
    INSERT INTO public.chart_of_accounts(company_id,parent_id,code,name,account_class,normal_balance,currency_code,is_system) VALUES
      (_company_id,v_root_cogs,'5300','Food & Beverage Cost','cogs','debit',v_currency,true),
      (_company_id,v_root_exp,'6700','Kitchen Supplies','operating_expense','debit',v_currency,true);
  ELSIF _btype IN ('construction') THEN
    INSERT INTO public.chart_of_accounts(company_id,parent_id,code,name,account_class,normal_balance,currency_code,is_system) VALUES
      (_company_id,v_root_cogs,'5300','Materials Cost','cogs','debit',v_currency,true),
      (_company_id,v_root_cogs,'5400','Subcontractor Cost','cogs','debit',v_currency,true),
      (_company_id,v_ncur_assets,'1310','Equipment','non_current_asset','debit',v_currency,true);
  ELSIF _btype IN ('manufacturing') THEN
    INSERT INTO public.chart_of_accounts(company_id,parent_id,code,name,account_class,normal_balance,currency_code,is_system) VALUES
      (_company_id,v_root_cogs,'5300','Raw Materials','cogs','debit',v_currency,true),
      (_company_id,v_root_cogs,'5400','Direct Labor','cogs','debit',v_currency,true),
      (_company_id,v_root_cogs,'5500','Manufacturing Overhead','cogs','debit',v_currency,true);
  ELSIF _btype IN ('pharmacy') THEN
    INSERT INTO public.chart_of_accounts(company_id,parent_id,code,name,account_class,normal_balance,currency_code,is_system) VALUES
      (_company_id,v_cur_assets,'1210','Medicine Inventory','current_asset','debit',v_currency,true),
      (_company_id,v_root_exp,'6700','Pharmacy License Fees','operating_expense','debit',v_currency,true);
  ELSIF _btype IN ('clothing','retail','wholesale') THEN
    INSERT INTO public.chart_of_accounts(company_id,parent_id,code,name,account_class,normal_balance,currency_code,is_system) VALUES
      (_company_id,v_root_rev,'4200','Sales Returns','contra','debit',v_currency,true),
      (_company_id,v_root_rev,'4300','Sales Discounts','contra','debit',v_currency,true);
  END IF;
END $$;

-- Trigger to bootstrap company resources
CREATE OR REPLACE FUNCTION public.handle_new_company()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_fy UUID; v_start DATE; v_end DATE; v_uid UUID;
BEGIN
  v_uid := COALESCE(NEW.created_by, auth.uid());
  -- Grant owner role to creator
  IF v_uid IS NOT NULL THEN
    INSERT INTO public.user_company_roles(user_id, company_id, role)
    VALUES (v_uid, NEW.id, 'owner') ON CONFLICT DO NOTHING;
  END IF;
  -- Main branch
  INSERT INTO public.branches(company_id, name, code, is_main, created_by)
  VALUES (NEW.id, 'Main Branch', 'MAIN', true, v_uid);
  -- Base currency
  INSERT INTO public.currencies(company_id, code, name, symbol, precision, is_base, exchange_rate, created_by)
  VALUES (NEW.id, NEW.base_currency_code, NEW.base_currency_code, '$', 2, true, 1, v_uid);
  -- Accounting settings
  INSERT INTO public.accounting_settings(company_id, default_currency_code, fiscal_year_start_month)
  VALUES (NEW.id, NEW.base_currency_code, NEW.fiscal_year_start_month);
  -- Fiscal year + 12 monthly periods
  v_start := make_date(EXTRACT(YEAR FROM now())::int, NEW.fiscal_year_start_month, 1);
  v_end := (v_start + INTERVAL '1 year - 1 day')::date;
  INSERT INTO public.fiscal_years(company_id, name, start_date, end_date, status, created_by)
  VALUES (NEW.id, 'FY ' || EXTRACT(YEAR FROM v_start)::text, v_start, v_end, 'open', v_uid)
  RETURNING id INTO v_fy;
  INSERT INTO public.accounting_periods(company_id, fiscal_year_id, name, start_date, end_date, status, created_by)
  SELECT NEW.id, v_fy,
    to_char(v_start + (n || ' month')::interval, 'YYYY-MM'),
    (v_start + (n || ' month')::interval)::date,
    (v_start + ((n+1) || ' month')::interval - INTERVAL '1 day')::date,
    'open', v_uid
  FROM generate_series(0,11) n;
  -- Default chart of accounts
  PERFORM public.seed_default_coa(NEW.id, NEW.business_type);
  RETURN NEW;
END $$;
CREATE TRIGGER on_company_created AFTER INSERT ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_company();
