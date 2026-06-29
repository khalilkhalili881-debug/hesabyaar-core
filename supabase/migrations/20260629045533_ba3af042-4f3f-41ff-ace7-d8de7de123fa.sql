
-- ============== ENUMS ==============
DO $$ BEGIN
  CREATE TYPE public.voucher_type AS ENUM (
    'general_journal','cash_receipt','cash_payment','bank_receipt','bank_payment',
    'sales','sales_return','purchase','purchase_return','expense','adjustment',
    'transfer','opening_balance','closing_entry','depreciation','payroll','loan','interest'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.journal_status AS ENUM (
    'draft','pending','approved','posted','cancelled','rejected','reversed'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============== VOUCHER SERIES ==============
CREATE TABLE IF NOT EXISTS public.voucher_series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  voucher_type public.voucher_type NOT NULL,
  prefix TEXT NOT NULL,
  padding INT NOT NULL DEFAULT 6 CHECK (padding BETWEEN 1 AND 12),
  next_number BIGINT NOT NULL DEFAULT 1 CHECK (next_number > 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID,
  UNIQUE (company_id, voucher_type)
);
CREATE INDEX IF NOT EXISTS voucher_series_company_idx ON public.voucher_series(company_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.voucher_series TO authenticated;
GRANT ALL ON public.voucher_series TO service_role;
ALTER TABLE public.voucher_series ENABLE ROW LEVEL SECURITY;
CREATE POLICY voucher_series_read ON public.voucher_series FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY voucher_series_write ON public.voucher_series FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));
CREATE TRIGGER voucher_series_set_updated BEFORE UPDATE ON public.voucher_series
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============== POSTING RULES ==============
CREATE TABLE IF NOT EXISTS public.posting_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  voucher_type public.voucher_type NOT NULL,
  debit_account_id UUID REFERENCES public.chart_of_accounts(id),
  credit_account_id UUID REFERENCES public.chart_of_accounts(id),
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID,
  deleted_at TIMESTAMPTZ,
  UNIQUE (company_id, code)
);
CREATE INDEX IF NOT EXISTS posting_rules_company_idx ON public.posting_rules(company_id, voucher_type);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.posting_rules TO authenticated;
GRANT ALL ON public.posting_rules TO service_role;
ALTER TABLE public.posting_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY posting_rules_read ON public.posting_rules FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY posting_rules_write ON public.posting_rules FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin'));
CREATE TRIGGER posting_rules_set_updated BEFORE UPDATE ON public.posting_rules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============== ACCOUNTING LOCKS ==============
CREATE TABLE IF NOT EXISTS public.accounting_locks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  lock_until DATE NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID
);
CREATE INDEX IF NOT EXISTS accounting_locks_company_idx ON public.accounting_locks(company_id, lock_until DESC);
GRANT SELECT, INSERT, DELETE ON public.accounting_locks TO authenticated;
GRANT ALL ON public.accounting_locks TO service_role;
ALTER TABLE public.accounting_locks ENABLE ROW LEVEL SECURITY;
CREATE POLICY accounting_locks_read ON public.accounting_locks FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY accounting_locks_write ON public.accounting_locks FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin'));

-- ============== JOURNAL ENTRIES ==============
CREATE TABLE IF NOT EXISTS public.journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id),
  fiscal_year_id UUID REFERENCES public.fiscal_years(id),
  period_id UUID REFERENCES public.accounting_periods(id),
  voucher_type public.voucher_type NOT NULL DEFAULT 'general_journal',
  voucher_number TEXT NOT NULL,
  posting_date DATE NOT NULL,
  reference_number TEXT,
  reference_module TEXT,
  reference_id UUID,
  narration TEXT,
  status public.journal_status NOT NULL DEFAULT 'draft',
  total_debit NUMERIC(20,6) NOT NULL DEFAULT 0,
  total_credit NUMERIC(20,6) NOT NULL DEFAULT 0,
  currency_code TEXT NOT NULL,
  reverses_id UUID REFERENCES public.journal_entries(id),
  reversed_by_id UUID REFERENCES public.journal_entries(id),
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  posted_by UUID,
  posted_at TIMESTAMPTZ,
  cancelled_by UUID,
  cancelled_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  UNIQUE (company_id, voucher_number)
);
CREATE INDEX IF NOT EXISTS je_company_status_idx ON public.journal_entries(company_id, status, posting_date DESC);
CREATE INDEX IF NOT EXISTS je_period_idx ON public.journal_entries(period_id);
CREATE INDEX IF NOT EXISTS je_reference_idx ON public.journal_entries(reference_module, reference_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journal_entries TO authenticated;
GRANT ALL ON public.journal_entries TO service_role;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY je_read ON public.journal_entries FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY je_write ON public.journal_entries FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));
CREATE TRIGGER je_set_updated BEFORE UPDATE ON public.journal_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============== JOURNAL ENTRY LINES ==============
CREATE TABLE IF NOT EXISTS public.journal_entry_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_id UUID NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  line_no INT NOT NULL,
  account_id UUID NOT NULL REFERENCES public.chart_of_accounts(id),
  debit NUMERIC(20,6) NOT NULL DEFAULT 0 CHECK (debit >= 0),
  credit NUMERIC(20,6) NOT NULL DEFAULT 0 CHECK (credit >= 0),
  currency_code TEXT NOT NULL,
  exchange_rate NUMERIC(20,8) NOT NULL DEFAULT 1 CHECK (exchange_rate > 0),
  branch_id UUID REFERENCES public.branches(id),
  cost_center TEXT,
  department TEXT,
  project TEXT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((debit = 0 AND credit > 0) OR (credit = 0 AND debit > 0))
);
CREATE INDEX IF NOT EXISTS jel_journal_idx ON public.journal_entry_lines(journal_id);
CREATE INDEX IF NOT EXISTS jel_account_idx ON public.journal_entry_lines(account_id);
CREATE INDEX IF NOT EXISTS jel_company_idx ON public.journal_entry_lines(company_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journal_entry_lines TO authenticated;
GRANT ALL ON public.journal_entry_lines TO service_role;
ALTER TABLE public.journal_entry_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY jel_read ON public.journal_entry_lines FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY jel_write ON public.journal_entry_lines FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

-- ============== AUDIT TRAIL ==============
CREATE TABLE IF NOT EXISTS public.audit_trail (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  entity TEXT NOT NULL,
  entity_id UUID,
  action TEXT NOT NULL,
  user_id UUID,
  ip_address TEXT,
  user_agent TEXT,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_company_idx ON public.audit_trail(company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS audit_entity_idx ON public.audit_trail(entity, entity_id);
GRANT SELECT, INSERT ON public.audit_trail TO authenticated;
GRANT ALL ON public.audit_trail TO service_role;
ALTER TABLE public.audit_trail ENABLE ROW LEVEL SECURITY;
CREATE POLICY audit_read ON public.audit_trail FOR SELECT TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));
CREATE POLICY audit_insert ON public.audit_trail FOR INSERT TO authenticated
  WITH CHECK (public.is_company_member(auth.uid(), company_id));

-- ============== VOUCHER NUMBER FUNCTION ==============
CREATE OR REPLACE FUNCTION public.next_voucher_number(_company UUID, _type public.voucher_type)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prefix TEXT; v_pad INT; v_next BIGINT;
  v_default TEXT;
BEGIN
  v_default := CASE _type
    WHEN 'general_journal' THEN 'JV'
    WHEN 'cash_receipt' THEN 'CR'
    WHEN 'cash_payment' THEN 'CP'
    WHEN 'bank_receipt' THEN 'BR'
    WHEN 'bank_payment' THEN 'BP'
    WHEN 'sales' THEN 'SI'
    WHEN 'sales_return' THEN 'SR'
    WHEN 'purchase' THEN 'PI'
    WHEN 'purchase_return' THEN 'PR'
    WHEN 'expense' THEN 'EX'
    WHEN 'adjustment' THEN 'AJ'
    WHEN 'transfer' THEN 'TR'
    WHEN 'opening_balance' THEN 'OB'
    WHEN 'closing_entry' THEN 'CL'
    WHEN 'depreciation' THEN 'DP'
    WHEN 'payroll' THEN 'PY'
    WHEN 'loan' THEN 'LN'
    WHEN 'interest' THEN 'IN'
    ELSE 'JV'
  END;

  INSERT INTO public.voucher_series(company_id, voucher_type, prefix, padding, next_number)
  VALUES (_company, _type, v_default, 6, 1)
  ON CONFLICT (company_id, voucher_type) DO NOTHING;

  UPDATE public.voucher_series
     SET next_number = next_number + 1, updated_at = now()
   WHERE company_id = _company AND voucher_type = _type
   RETURNING prefix, padding, next_number - 1 INTO v_prefix, v_pad, v_next;

  RETURN v_prefix || '-' || lpad(v_next::text, v_pad, '0');
END $$;

-- ============== BALANCE / EDIT GUARDS ==============
CREATE OR REPLACE FUNCTION public.je_prevent_edit_posted()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_status public.journal_status;
BEGIN
  IF TG_OP = 'DELETE' THEN
    SELECT status INTO v_status FROM public.journal_entries WHERE id = OLD.journal_id;
    IF v_status IN ('posted','reversed') THEN
      RAISE EXCEPTION 'Cannot modify lines of a posted journal entry. Use a reversal.';
    END IF;
    RETURN OLD;
  ELSE
    SELECT status INTO v_status FROM public.journal_entries WHERE id = NEW.journal_id;
    IF v_status IN ('posted','reversed','cancelled') THEN
      RAISE EXCEPTION 'Cannot modify lines of a % journal entry.', v_status;
    END IF;
    RETURN NEW;
  END IF;
END $$;

DROP TRIGGER IF EXISTS jel_guard ON public.journal_entry_lines;
CREATE TRIGGER jel_guard BEFORE INSERT OR UPDATE OR DELETE ON public.journal_entry_lines
  FOR EACH ROW EXECUTE FUNCTION public.je_prevent_edit_posted();

CREATE OR REPLACE FUNCTION public.je_header_guard()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status IN ('posted','reversed') THEN
      RAISE EXCEPTION 'Cannot delete a posted/reversed journal entry.';
    END IF;
    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.status = 'posted' AND NEW.status NOT IN ('posted','reversed') THEN
      RAISE EXCEPTION 'Posted entries can only transition to reversed.';
    END IF;
    IF OLD.status IN ('cancelled','reversed') AND NEW.status <> OLD.status THEN
      RAISE EXCEPTION 'Cannot change status of a % entry.', OLD.status;
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS je_header_guard ON public.journal_entries;
CREATE TRIGGER je_header_guard BEFORE UPDATE OR DELETE ON public.journal_entries
  FOR EACH ROW EXECUTE FUNCTION public.je_header_guard();

-- ============== POST JOURNAL ==============
CREATE OR REPLACE FUNCTION public.post_journal(_je_id UUID)
RETURNS public.journal_entries
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_je public.journal_entries;
  v_debit NUMERIC(20,6); v_credit NUMERIC(20,6); v_lines INT;
  v_period_status TEXT; v_lock DATE;
BEGIN
  SELECT * INTO v_je FROM public.journal_entries WHERE id = _je_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Journal entry not found'; END IF;

  IF NOT public.has_company_role(auth.uid(), v_je.company_id, 'owner','admin','accountant') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  IF v_je.status NOT IN ('draft','pending','approved') THEN
    RAISE EXCEPTION 'Cannot post entry in status %', v_je.status;
  END IF;

  SELECT COUNT(*), COALESCE(SUM(debit),0), COALESCE(SUM(credit),0)
    INTO v_lines, v_debit, v_credit
    FROM public.journal_entry_lines WHERE journal_id = _je_id;
  IF v_lines < 2 THEN RAISE EXCEPTION 'Journal must have at least two lines'; END IF;
  IF v_debit <> v_credit THEN
    RAISE EXCEPTION 'Journal not balanced: debit % vs credit %', v_debit, v_credit;
  END IF;

  -- Period control
  IF v_je.period_id IS NOT NULL THEN
    SELECT status INTO v_period_status FROM public.accounting_periods WHERE id = v_je.period_id;
    IF v_period_status IN ('closed','locked') THEN
      RAISE EXCEPTION 'Accounting period is %', v_period_status;
    END IF;
  END IF;

  -- Hard lock
  SELECT MAX(lock_until) INTO v_lock FROM public.accounting_locks WHERE company_id = v_je.company_id;
  IF v_lock IS NOT NULL AND v_je.posting_date <= v_lock THEN
    RAISE EXCEPTION 'Accounting is locked through %', v_lock;
  END IF;

  UPDATE public.journal_entries
     SET status = 'posted',
         total_debit = v_debit,
         total_credit = v_credit,
         posted_by = auth.uid(),
         posted_at = now(),
         updated_at = now()
   WHERE id = _je_id
   RETURNING * INTO v_je;

  INSERT INTO public.audit_trail(company_id, entity, entity_id, action, user_id, details)
  VALUES (v_je.company_id, 'journal_entry', v_je.id, 'post', auth.uid(),
          jsonb_build_object('voucher_number', v_je.voucher_number, 'total', v_debit));

  RETURN v_je;
END $$;

-- ============== REVERSE JOURNAL ==============
CREATE OR REPLACE FUNCTION public.reverse_journal(_je_id UUID, _posting_date DATE, _narration TEXT)
RETURNS public.journal_entries
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_src public.journal_entries; v_new public.journal_entries;
  v_voucher TEXT; v_period UUID;
BEGIN
  SELECT * INTO v_src FROM public.journal_entries WHERE id = _je_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Journal entry not found'; END IF;
  IF v_src.status <> 'posted' THEN RAISE EXCEPTION 'Only posted entries can be reversed'; END IF;
  IF v_src.reversed_by_id IS NOT NULL THEN RAISE EXCEPTION 'Entry already reversed'; END IF;
  IF NOT public.has_company_role(auth.uid(), v_src.company_id, 'owner','admin','accountant') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  v_voucher := public.next_voucher_number(v_src.company_id, v_src.voucher_type);
  SELECT id INTO v_period FROM public.accounting_periods
    WHERE company_id = v_src.company_id AND _posting_date BETWEEN start_date AND end_date
    ORDER BY start_date DESC LIMIT 1;

  INSERT INTO public.journal_entries(
    company_id, branch_id, fiscal_year_id, period_id, voucher_type, voucher_number,
    posting_date, reference_module, reference_id, narration, status, currency_code, reverses_id, created_by
  ) VALUES (
    v_src.company_id, v_src.branch_id, v_src.fiscal_year_id, v_period, v_src.voucher_type, v_voucher,
    _posting_date, 'reversal', v_src.id,
    COALESCE(_narration, 'Reversal of ' || v_src.voucher_number),
    'draft', v_src.currency_code, v_src.id, auth.uid()
  ) RETURNING * INTO v_new;

  INSERT INTO public.journal_entry_lines(
    journal_id, company_id, line_no, account_id, debit, credit,
    currency_code, exchange_rate, branch_id, cost_center, department, project, description
  )
  SELECT v_new.id, company_id, line_no, account_id, credit, debit,
         currency_code, exchange_rate, branch_id, cost_center, department, project,
         'Reversal: ' || COALESCE(description,'')
    FROM public.journal_entry_lines WHERE journal_id = v_src.id;

  PERFORM public.post_journal(v_new.id);

  UPDATE public.journal_entries SET status = 'reversed', reversed_by_id = v_new.id, updated_at = now()
   WHERE id = v_src.id;

  INSERT INTO public.audit_trail(company_id, entity, entity_id, action, user_id, details)
  VALUES (v_src.company_id, 'journal_entry', v_src.id, 'reverse', auth.uid(),
          jsonb_build_object('reversal_id', v_new.id, 'voucher_number', v_voucher));

  RETURN v_new;
END $$;
