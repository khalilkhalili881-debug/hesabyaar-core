
DO $$ BEGIN
  CREATE TYPE public.treasury_account_type AS ENUM ('cash','petty_cash','bank_current','bank_savings','bank_fx');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.treasury_doc_type AS ENUM (
    'cash_receipt','cash_payment','bank_receipt','bank_payment',
    'cash_transfer','bank_transfer','cash_to_bank','bank_to_cash','fx_exchange',
    'petty_cash_expense','petty_cash_topup','cash_adjustment'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.treasury_status AS ENUM ('draft','posted','cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.cheque_direction AS ENUM ('issued','received');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.cheque_status AS ENUM ('pending','deposited','cleared','bounced','cancelled','returned');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.allocation_target AS ENUM ('sales_invoice','purchase_invoice','credit_note','debit_note','advance');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.cash_session_status AS ENUM ('open','closed','reconciled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- TREASURY ACCOUNTS
CREATE TABLE IF NOT EXISTS public.treasury_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id),
  code TEXT,
  name TEXT NOT NULL,
  account_type public.treasury_account_type NOT NULL,
  currency_code TEXT NOT NULL,
  gl_account_id UUID REFERENCES public.chart_of_accounts(id),
  bank_name TEXT,
  bank_branch TEXT,
  account_number TEXT,
  iban TEXT,
  swift TEXT,
  opening_balance NUMERIC(20,4) NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID
);
CREATE INDEX IF NOT EXISTS treasury_accounts_company_idx ON public.treasury_accounts(company_id, account_type);
CREATE UNIQUE INDEX IF NOT EXISTS treasury_accounts_company_code_key ON public.treasury_accounts(company_id, code) WHERE code IS NOT NULL AND deleted_at IS NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.treasury_accounts TO authenticated;
GRANT ALL ON public.treasury_accounts TO service_role;
ALTER TABLE public.treasury_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ta read" ON public.treasury_accounts FOR SELECT TO authenticated
  USING (is_company_member(auth.uid(), company_id));
CREATE POLICY "ta write" ON public.treasury_accounts FOR ALL TO authenticated
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role]));
CREATE TRIGGER treasury_accounts_updated_at BEFORE UPDATE ON public.treasury_accounts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- TREASURY DOC SERIES
CREATE TABLE IF NOT EXISTS public.treasury_doc_series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_type public.treasury_doc_type NOT NULL,
  prefix TEXT NOT NULL,
  padding INT NOT NULL DEFAULT 6,
  next_number BIGINT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (company_id, doc_type)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.treasury_doc_series TO authenticated;
GRANT ALL ON public.treasury_doc_series TO service_role;
ALTER TABLE public.treasury_doc_series ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tds read" ON public.treasury_doc_series FOR SELECT TO authenticated
  USING (is_company_member(auth.uid(), company_id));
CREATE POLICY "tds write" ON public.treasury_doc_series FOR ALL TO authenticated
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'accountant'::app_role]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'accountant'::app_role]));

CREATE OR REPLACE FUNCTION public.next_treasury_doc_no(_company uuid, _type public.treasury_doc_type)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_prefix TEXT; v_pad INT; v_next BIGINT; v_default TEXT;
BEGIN
  v_default := CASE _type
    WHEN 'cash_receipt' THEN 'CR' WHEN 'cash_payment' THEN 'CP'
    WHEN 'bank_receipt' THEN 'BR' WHEN 'bank_payment' THEN 'BP'
    WHEN 'cash_transfer' THEN 'CTR' WHEN 'bank_transfer' THEN 'BTR'
    WHEN 'cash_to_bank' THEN 'CTB' WHEN 'bank_to_cash' THEN 'BTC'
    WHEN 'fx_exchange' THEN 'FX'
    WHEN 'petty_cash_expense' THEN 'PCE' WHEN 'petty_cash_topup' THEN 'PCT'
    WHEN 'cash_adjustment' THEN 'CAJ'
    ELSE 'TRS' END;
  INSERT INTO public.treasury_doc_series(company_id, doc_type, prefix, next_number)
    VALUES (_company, _type, v_default, 1)
    ON CONFLICT (company_id, doc_type) DO NOTHING;
  UPDATE public.treasury_doc_series
    SET next_number = next_number + 1, updated_at = now()
    WHERE company_id = _company AND doc_type = _type
    RETURNING prefix, padding, next_number - 1 INTO v_prefix, v_pad, v_next;
  RETURN v_prefix || '-' || lpad(v_next::text, v_pad, '0');
END $$;

-- TREASURY TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.treasury_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id),
  doc_no TEXT NOT NULL,
  doc_type public.treasury_doc_type NOT NULL,
  doc_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status public.treasury_status NOT NULL DEFAULT 'draft',
  from_account_id UUID REFERENCES public.treasury_accounts(id),
  to_account_id UUID REFERENCES public.treasury_accounts(id),
  partner_id UUID REFERENCES public.business_partners(id),
  payment_method_id UUID REFERENCES public.payment_methods(id),
  currency_code TEXT NOT NULL,
  exchange_rate NUMERIC(20,8) NOT NULL DEFAULT 1,
  amount NUMERIC(20,4) NOT NULL,
  amount_base NUMERIC(20,4) NOT NULL DEFAULT 0,
  to_amount NUMERIC(20,4),
  to_exchange_rate NUMERIC(20,8),
  fx_gain_loss NUMERIC(20,4) NOT NULL DEFAULT 0,
  reference TEXT,
  description TEXT,
  journal_entry_id UUID REFERENCES public.journal_entries(id),
  cheque_id UUID,
  posted_at TIMESTAMPTZ,
  posted_by UUID,
  cancelled_at TIMESTAMPTZ,
  cancelled_by UUID,
  cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  UNIQUE (company_id, doc_no)
);
CREATE INDEX IF NOT EXISTS tt_company_type_idx ON public.treasury_transactions(company_id, doc_type, doc_date DESC);
CREATE INDEX IF NOT EXISTS tt_partner_idx ON public.treasury_transactions(partner_id);
CREATE INDEX IF NOT EXISTS tt_from_acc_idx ON public.treasury_transactions(from_account_id);
CREATE INDEX IF NOT EXISTS tt_to_acc_idx ON public.treasury_transactions(to_account_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.treasury_transactions TO authenticated;
GRANT ALL ON public.treasury_transactions TO service_role;
ALTER TABLE public.treasury_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tt read" ON public.treasury_transactions FOR SELECT TO authenticated
  USING (is_company_member(auth.uid(), company_id));
CREATE POLICY "tt write" ON public.treasury_transactions FOR ALL TO authenticated
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role,'cashier'::app_role,'accountant'::app_role]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role,'cashier'::app_role,'accountant'::app_role]));
CREATE TRIGGER treasury_transactions_updated_at BEFORE UPDATE ON public.treasury_transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- PAYMENT ALLOCATIONS
CREATE TABLE IF NOT EXISTS public.payment_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  treasury_txn_id UUID NOT NULL REFERENCES public.treasury_transactions(id) ON DELETE CASCADE,
  target_type public.allocation_target NOT NULL,
  target_id UUID NOT NULL,
  amount NUMERIC(20,4) NOT NULL,
  currency_code TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID
);
CREATE INDEX IF NOT EXISTS pa_txn_idx ON public.payment_allocations(treasury_txn_id);
CREATE INDEX IF NOT EXISTS pa_target_idx ON public.payment_allocations(target_type, target_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payment_allocations TO authenticated;
GRANT ALL ON public.payment_allocations TO service_role;
ALTER TABLE public.payment_allocations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pa read" ON public.payment_allocations FOR SELECT TO authenticated
  USING (is_company_member(auth.uid(), company_id));
CREATE POLICY "pa write" ON public.payment_allocations FOR ALL TO authenticated
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role,'cashier'::app_role,'accountant'::app_role]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role,'cashier'::app_role,'accountant'::app_role]));

-- CHEQUE BOOKS
CREATE TABLE IF NOT EXISTS public.cheque_books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  direction public.cheque_direction NOT NULL,
  account_id UUID REFERENCES public.treasury_accounts(id),
  book_no TEXT NOT NULL,
  prefix TEXT,
  start_no BIGINT NOT NULL DEFAULT 1,
  end_no BIGINT NOT NULL,
  next_no BIGINT NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cheque_books TO authenticated;
GRANT ALL ON public.cheque_books TO service_role;
ALTER TABLE public.cheque_books ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cb read" ON public.cheque_books FOR SELECT TO authenticated
  USING (is_company_member(auth.uid(), company_id));
CREATE POLICY "cb write" ON public.cheque_books FOR ALL TO authenticated
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role]));
CREATE TRIGGER cheque_books_updated_at BEFORE UPDATE ON public.cheque_books
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- CHEQUES
CREATE TABLE IF NOT EXISTS public.cheques (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id),
  direction public.cheque_direction NOT NULL,
  cheque_no TEXT NOT NULL,
  book_id UUID REFERENCES public.cheque_books(id),
  account_id UUID REFERENCES public.treasury_accounts(id),
  partner_id UUID REFERENCES public.business_partners(id),
  bank_name TEXT,
  amount NUMERIC(20,4) NOT NULL,
  currency_code TEXT NOT NULL,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  status public.cheque_status NOT NULL DEFAULT 'pending',
  treasury_txn_id UUID REFERENCES public.treasury_transactions(id),
  clear_txn_id UUID REFERENCES public.treasury_transactions(id),
  cleared_at TIMESTAMPTZ,
  bounced_at TIMESTAMPTZ,
  bounce_reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID
);
CREATE INDEX IF NOT EXISTS cheques_company_status_idx ON public.cheques(company_id, status, due_date);
CREATE INDEX IF NOT EXISTS cheques_partner_idx ON public.cheques(partner_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cheques TO authenticated;
GRANT ALL ON public.cheques TO service_role;
ALTER TABLE public.cheques ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ch read" ON public.cheques FOR SELECT TO authenticated
  USING (is_company_member(auth.uid(), company_id));
CREATE POLICY "ch write" ON public.cheques FOR ALL TO authenticated
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role,'cashier'::app_role,'accountant'::app_role]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role,'cashier'::app_role,'accountant'::app_role]));
CREATE TRIGGER cheques_updated_at BEFORE UPDATE ON public.cheques
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- CASH SESSIONS
CREATE TABLE IF NOT EXISTS public.cash_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id),
  account_id UUID NOT NULL REFERENCES public.treasury_accounts(id),
  session_no TEXT,
  opened_by UUID NOT NULL,
  opened_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  opening_amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  closed_by UUID,
  closed_at TIMESTAMPTZ,
  closing_amount NUMERIC(20,4),
  counted_amount NUMERIC(20,4),
  variance NUMERIC(20,4) NOT NULL DEFAULT 0,
  status public.cash_session_status NOT NULL DEFAULT 'open',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS cs_company_status_idx ON public.cash_sessions(company_id, status, opened_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cash_sessions TO authenticated;
GRANT ALL ON public.cash_sessions TO service_role;
ALTER TABLE public.cash_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cs read" ON public.cash_sessions FOR SELECT TO authenticated
  USING (is_company_member(auth.uid(), company_id));
CREATE POLICY "cs write" ON public.cash_sessions FOR ALL TO authenticated
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role,'cashier'::app_role]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role,'cashier'::app_role]));
CREATE TRIGGER cash_sessions_updated_at BEFORE UPDATE ON public.cash_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- TREASURY ATTACHMENTS
CREATE TABLE IF NOT EXISTS public.treasury_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  entity TEXT NOT NULL,
  entity_id UUID NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT,
  mime_type TEXT,
  uploaded_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS tra_entity_idx ON public.treasury_attachments(entity, entity_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.treasury_attachments TO authenticated;
GRANT ALL ON public.treasury_attachments TO service_role;
ALTER TABLE public.treasury_attachments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tra read" ON public.treasury_attachments FOR SELECT TO authenticated
  USING (is_company_member(auth.uid(), company_id));
CREATE POLICY "tra write" ON public.treasury_attachments FOR ALL TO authenticated
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role,'cashier'::app_role,'accountant'::app_role]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner'::app_role,'admin'::app_role,'finance_manager'::app_role,'treasurer'::app_role,'cashier'::app_role,'accountant'::app_role]));

-- SEED POSTING RULES for every company
INSERT INTO public.posting_rules(company_id, code, name, voucher_type, is_active)
SELECT c.id, r.code, r.name, r.vt::voucher_type, true
FROM public.companies c
CROSS JOIN (VALUES
  ('TREASURY_CASH_RECEIPT',  'Treasury: Cash Receipt',  'cash_receipt'),
  ('TREASURY_CASH_PAYMENT',  'Treasury: Cash Payment',  'cash_payment'),
  ('TREASURY_BANK_RECEIPT',  'Treasury: Bank Receipt',  'bank_receipt'),
  ('TREASURY_BANK_PAYMENT',  'Treasury: Bank Payment',  'bank_payment'),
  ('TREASURY_TRANSFER',      'Treasury: Transfer',      'general_journal'),
  ('TREASURY_FX_EXCHANGE',   'Treasury: FX Exchange',   'general_journal'),
  ('TREASURY_CHEQUE_CLEAR',  'Treasury: Cheque Clear',  'bank_receipt'),
  ('TREASURY_CHEQUE_BOUNCE', 'Treasury: Cheque Bounce', 'bank_payment'),
  ('TREASURY_FX_GAIN',       'Treasury: FX Gain',       'general_journal'),
  ('TREASURY_FX_LOSS',       'Treasury: FX Loss',       'general_journal')
) AS r(code, name, vt)
ON CONFLICT (company_id, code) DO NOTHING;
