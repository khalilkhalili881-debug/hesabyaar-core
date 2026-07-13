
-- Enums
DO $$ BEGIN
  CREATE TYPE public.recurring_frequency AS ENUM ('daily','weekly','monthly','quarterly','yearly');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.recurring_status AS ENUM ('draft','active','paused','cancelled','completed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Header table
CREATE TABLE public.recurring_journals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id),
  name TEXT NOT NULL,
  description TEXT,
  voucher_type public.voucher_type NOT NULL DEFAULT 'general_journal',
  currency_code TEXT NOT NULL,
  frequency public.recurring_frequency NOT NULL,
  interval_count INT NOT NULL DEFAULT 1 CHECK (interval_count > 0),
  start_date DATE NOT NULL,
  end_date DATE,
  next_run_date DATE NOT NULL,
  last_run_date DATE,
  status public.recurring_status NOT NULL DEFAULT 'draft',
  auto_post BOOLEAN NOT NULL DEFAULT true,
  require_approval BOOLEAN NOT NULL DEFAULT false,
  max_occurrences INT,
  occurrences_generated INT NOT NULL DEFAULT 0,
  narration_template TEXT,
  reference_prefix TEXT,
  notify_user_ids UUID[] NOT NULL DEFAULT '{}',
  total_debit NUMERIC(20,6) NOT NULL DEFAULT 0,
  total_credit NUMERIC(20,6) NOT NULL DEFAULT 0,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_rj_company ON public.recurring_journals(company_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_rj_due ON public.recurring_journals(company_id, next_run_date) WHERE status='active' AND deleted_at IS NULL;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.recurring_journals TO authenticated;
GRANT ALL ON public.recurring_journals TO service_role;
ALTER TABLE public.recurring_journals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "rj_read" ON public.recurring_journals FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "rj_write" ON public.recurring_journals FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'));

CREATE TRIGGER trg_rj_updated BEFORE UPDATE ON public.recurring_journals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Line table
CREATE TABLE public.recurring_journal_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recurring_id UUID NOT NULL REFERENCES public.recurring_journals(id) ON DELETE CASCADE,
  company_id UUID NOT NULL,
  line_no INT NOT NULL,
  account_id UUID NOT NULL REFERENCES public.chart_of_accounts(id),
  debit NUMERIC(20,6) NOT NULL DEFAULT 0,
  credit NUMERIC(20,6) NOT NULL DEFAULT 0,
  currency_code TEXT NOT NULL,
  exchange_rate NUMERIC(20,6) NOT NULL DEFAULT 1,
  branch_id UUID,
  cost_center TEXT,
  department TEXT,
  project TEXT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_rjl_recurring ON public.recurring_journal_lines(recurring_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.recurring_journal_lines TO authenticated;
GRANT ALL ON public.recurring_journal_lines TO service_role;
ALTER TABLE public.recurring_journal_lines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "rjl_read" ON public.recurring_journal_lines FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "rjl_write" ON public.recurring_journal_lines FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'));

-- Run log
CREATE TABLE public.recurring_journal_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recurring_id UUID NOT NULL REFERENCES public.recurring_journals(id) ON DELETE CASCADE,
  company_id UUID NOT NULL,
  run_date DATE NOT NULL,
  journal_id UUID REFERENCES public.journal_entries(id),
  status TEXT NOT NULL,
  error TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (recurring_id, run_date)
);
CREATE INDEX idx_rjr_recurring ON public.recurring_journal_runs(recurring_id);
CREATE INDEX idx_rjr_company ON public.recurring_journal_runs(company_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.recurring_journal_runs TO authenticated;
GRANT ALL ON public.recurring_journal_runs TO service_role;
ALTER TABLE public.recurring_journal_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "rjr_read" ON public.recurring_journal_runs FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "rjr_write" ON public.recurring_journal_runs FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','finance_manager'));

-- Date advance
CREATE OR REPLACE FUNCTION public.advance_recurring_date(_d DATE, _freq public.recurring_frequency, _n INT)
RETURNS DATE LANGUAGE sql IMMUTABLE SET search_path=public AS $$
  SELECT CASE _freq
    WHEN 'daily'     THEN _d + (_n || ' day')::interval
    WHEN 'weekly'    THEN _d + (_n || ' week')::interval
    WHEN 'monthly'   THEN _d + (_n || ' month')::interval
    WHEN 'quarterly' THEN _d + ((_n*3) || ' month')::interval
    WHEN 'yearly'    THEN _d + (_n || ' year')::interval
  END::date
$$;

-- Generation
CREATE OR REPLACE FUNCTION public.generate_recurring_journal(_recurring UUID, _as_of DATE DEFAULT CURRENT_DATE)
RETURNS UUID
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  v_rj public.recurring_journals; v_run public.recurring_journal_runs;
  v_voucher TEXT; v_period UUID; v_fy UUID; v_je UUID;
  v_next DATE; v_completed BOOLEAN := false;
BEGIN
  SELECT * INTO v_rj FROM public.recurring_journals WHERE id=_recurring FOR UPDATE;
  IF NOT FOUND OR v_rj.deleted_at IS NOT NULL THEN RAISE EXCEPTION 'Recurring journal not found'; END IF;
  IF v_rj.status <> 'active' THEN RAISE EXCEPTION 'Schedule is % (must be active)', v_rj.status; END IF;
  IF _as_of < v_rj.next_run_date THEN RAISE EXCEPTION 'Not yet due (next: %)', v_rj.next_run_date; END IF;
  IF v_rj.end_date IS NOT NULL AND v_rj.next_run_date > v_rj.end_date THEN
    UPDATE public.recurring_journals SET status='completed', updated_at=now() WHERE id=_recurring;
    RAISE EXCEPTION 'Schedule end date reached';
  END IF;

  -- duplicate guard
  INSERT INTO public.recurring_journal_runs(recurring_id, company_id, run_date, status, created_by)
    VALUES (_recurring, v_rj.company_id, v_rj.next_run_date, 'pending', auth.uid())
    RETURNING * INTO v_run;

  -- Voucher & period
  SELECT public.next_voucher_number(v_rj.company_id, v_rj.voucher_type) INTO v_voucher;
  SELECT id, fiscal_year_id INTO v_period, v_fy FROM public.accounting_periods
    WHERE company_id=v_rj.company_id AND v_rj.next_run_date BETWEEN start_date AND end_date
    ORDER BY start_date DESC LIMIT 1;

  -- Create JE header
  INSERT INTO public.journal_entries(
    company_id, branch_id, fiscal_year_id, period_id, voucher_type, voucher_number,
    posting_date, reference_module, reference_id, reference_number,
    narration, status, currency_code, total_debit, total_credit, created_by
  ) VALUES (
    v_rj.company_id, v_rj.branch_id, v_fy, v_period, v_rj.voucher_type, v_voucher,
    v_rj.next_run_date, 'recurring_journal', v_rj.id,
    COALESCE(v_rj.reference_prefix,'REC') || '-' || to_char(v_rj.next_run_date,'YYYYMMDD'),
    COALESCE(v_rj.narration_template, v_rj.name),
    CASE WHEN v_rj.require_approval THEN 'pending'::journal_status ELSE 'draft'::journal_status END,
    v_rj.currency_code, v_rj.total_debit, v_rj.total_credit, auth.uid()
  ) RETURNING id INTO v_je;

  -- Copy lines
  INSERT INTO public.journal_entry_lines(
    journal_id, company_id, line_no, account_id, debit, credit,
    currency_code, exchange_rate, branch_id, cost_center, department, project, description
  )
  SELECT v_je, v_rj.company_id, line_no, account_id, debit, credit,
         currency_code, exchange_rate, branch_id, cost_center, department, project,
         COALESCE(description, v_rj.name)
    FROM public.recurring_journal_lines WHERE recurring_id=_recurring
    ORDER BY line_no;

  -- Auto-post
  IF v_rj.auto_post AND NOT v_rj.require_approval THEN
    PERFORM public.post_journal(v_je);
  END IF;

  -- Advance
  v_next := public.advance_recurring_date(v_rj.next_run_date, v_rj.frequency, v_rj.interval_count);
  IF v_rj.end_date IS NOT NULL AND v_next > v_rj.end_date THEN v_completed := true; END IF;
  IF v_rj.max_occurrences IS NOT NULL AND v_rj.occurrences_generated + 1 >= v_rj.max_occurrences THEN v_completed := true; END IF;

  UPDATE public.recurring_journals
     SET last_run_date = v_rj.next_run_date,
         next_run_date = v_next,
         occurrences_generated = occurrences_generated + 1,
         status = CASE WHEN v_completed THEN 'completed'::recurring_status ELSE status END,
         updated_at = now()
   WHERE id = _recurring;

  UPDATE public.recurring_journal_runs
     SET status='generated', journal_id=v_je WHERE id=v_run.id;

  INSERT INTO public.audit_trail(company_id, entity, entity_id, action, user_id, details)
  VALUES (v_rj.company_id, 'recurring_journal', v_rj.id, 'generate', auth.uid(),
          jsonb_build_object('journal_id', v_je, 'voucher', v_voucher, 'run_date', v_rj.next_run_date));

  RETURN v_je;
END $$;

-- Batch generator
CREATE OR REPLACE FUNCTION public.generate_due_recurring_journals(_company UUID, _as_of DATE DEFAULT CURRENT_DATE)
RETURNS INT
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r RECORD; v_count INT := 0;
BEGIN
  IF NOT public.has_company_role(auth.uid(), _company, 'owner','admin','accountant','finance_manager') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  FOR r IN
    SELECT id FROM public.recurring_journals
     WHERE company_id=_company AND status='active' AND deleted_at IS NULL
       AND next_run_date <= _as_of
       AND (end_date IS NULL OR next_run_date <= end_date)
     ORDER BY next_run_date
  LOOP
    BEGIN
      PERFORM public.generate_recurring_journal(r.id, _as_of);
      v_count := v_count + 1;
    EXCEPTION WHEN unique_violation THEN
      -- already generated for that run_date
      NULL;
    WHEN OTHERS THEN
      INSERT INTO public.recurring_journal_runs(recurring_id, company_id, run_date, status, error, created_by)
        VALUES (r.id, _company, _as_of, 'failed', SQLERRM, auth.uid())
        ON CONFLICT DO NOTHING;
    END;
  END LOOP;
  RETURN v_count;
END $$;
