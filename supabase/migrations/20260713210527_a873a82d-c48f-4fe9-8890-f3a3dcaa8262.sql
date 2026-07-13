
-- =========================================================
-- Server-side Governance Enforcement (additive, v2.0.3)
-- =========================================================

-- 1. Retention policies -----------------------------------
CREATE TABLE IF NOT EXISTS public.governance_retention_policies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  module TEXT NOT NULL,
  scope TEXT NOT NULL DEFAULT 'company',
  scope_id UUID,
  retention INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'years',
  archive_after_days INTEGER,
  auto_cleanup BOOLEAN NOT NULL DEFAULT false,
  legal_hold BOOLEAN NOT NULL DEFAULT false,
  financial_protected BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (company_id, module, scope, scope_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.governance_retention_policies TO authenticated;
GRANT ALL ON public.governance_retention_policies TO service_role;

ALTER TABLE public.governance_retention_policies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "gov_policies_select_members"
  ON public.governance_retention_policies FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));

CREATE POLICY "gov_policies_write_admins"
  ON public.governance_retention_policies FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin'));

-- 2. Archive entries --------------------------------------
CREATE TABLE IF NOT EXISTS public.governance_archive_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  module TEXT NOT NULL,
  record_id TEXT NOT NULL,
  record_label TEXT NOT NULL,
  reason TEXT,
  protected BOOLEAN NOT NULL DEFAULT false,
  archived_by UUID REFERENCES auth.users(id),
  archived_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  restored_by UUID REFERENCES auth.users(id),
  restored_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.governance_archive_entries TO authenticated;
GRANT ALL ON public.governance_archive_entries TO service_role;

ALTER TABLE public.governance_archive_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "gov_archives_select_members"
  ON public.governance_archive_entries FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));

CREATE POLICY "gov_archives_write_admins"
  ON public.governance_archive_entries FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin'));

CREATE INDEX IF NOT EXISTS idx_gov_archives_company_module
  ON public.governance_archive_entries(company_id, module);

-- 3. Enforcement events -----------------------------------
CREATE TABLE IF NOT EXISTS public.governance_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  actor UUID REFERENCES auth.users(id),
  module TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT,
  ok BOOLEAN NOT NULL DEFAULT true,
  severity TEXT NOT NULL DEFAULT 'info',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.governance_events TO authenticated;
GRANT ALL ON public.governance_events TO service_role;

ALTER TABLE public.governance_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "gov_events_select_members"
  ON public.governance_events FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));

CREATE POLICY "gov_events_insert_admins"
  ON public.governance_events FOR INSERT TO authenticated
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin'));

CREATE INDEX IF NOT EXISTS idx_gov_events_company_created
  ON public.governance_events(company_id, created_at DESC);

-- 4. updated_at triggers ----------------------------------
CREATE TRIGGER trg_gov_policies_updated
  BEFORE UPDATE ON public.governance_retention_policies
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_gov_archives_updated
  BEFORE UPDATE ON public.governance_archive_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Validation + enforcement functions -------------------
CREATE OR REPLACE FUNCTION public.governance_validate_policy(
  _module TEXT,
  _retention INT,
  _unit TEXT,
  _auto_cleanup BOOLEAN,
  _legal_hold BOOLEAN,
  _financial_protected BOOLEAN
) RETURNS VOID
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
BEGIN
  IF _module IS NULL OR length(_module) = 0 THEN
    RAISE EXCEPTION 'Module is required';
  END IF;
  IF _unit NOT IN ('days','months','years','forever') THEN
    RAISE EXCEPTION 'Invalid retention unit %', _unit;
  END IF;
  IF _unit <> 'forever' AND COALESCE(_retention,0) <= 0 THEN
    RAISE EXCEPTION 'Retention duration must be positive';
  END IF;
  IF _auto_cleanup AND (_financial_protected OR _module IN ('transactions','documents','audit')) THEN
    RAISE EXCEPTION 'Auto-cleanup is not allowed on financial-protected modules';
  END IF;
  IF _auto_cleanup AND _legal_hold THEN
    RAISE EXCEPTION 'Auto-cleanup cannot be enabled while a legal hold is active';
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.governance_archive_record(
  _company UUID,
  _module TEXT,
  _record_id TEXT,
  _record_label TEXT,
  _reason TEXT,
  _protected BOOLEAN DEFAULT false
) RETURNS public.governance_archive_entries
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_row public.governance_archive_entries;
BEGIN
  IF NOT public.has_company_role(auth.uid(), _company, 'owner','admin') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  IF _module IN ('transactions','documents','audit') OR _protected THEN
    -- Financial or protected: log the attempt but refuse.
    INSERT INTO public.governance_events(company_id, actor, module, action, detail, ok, severity)
    VALUES (_company, auth.uid(), _module, 'archive',
            'Blocked archive on protected record ' || COALESCE(_record_label, _record_id), false, 'critical');
    RAISE EXCEPTION 'Cannot archive financially-protected or legally-held records';
  END IF;

  INSERT INTO public.governance_archive_entries(
    company_id, module, record_id, record_label, reason, protected, archived_by
  ) VALUES (_company, _module, _record_id, _record_label, _reason, false, auth.uid())
  RETURNING * INTO v_row;

  INSERT INTO public.governance_events(company_id, actor, module, action, detail, ok, severity)
  VALUES (_company, auth.uid(), _module, 'archive',
          'Archived ' || COALESCE(_record_label, _record_id), true, 'info');

  RETURN v_row;
END $$;

CREATE OR REPLACE FUNCTION public.governance_restore_archive(_archive UUID)
RETURNS public.governance_archive_entries
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_row public.governance_archive_entries;
BEGIN
  SELECT * INTO v_row FROM public.governance_archive_entries WHERE id = _archive FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Archive entry not found'; END IF;
  IF NOT public.has_company_role(auth.uid(), v_row.company_id, 'owner','admin') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  UPDATE public.governance_archive_entries
     SET restored_at = now(), restored_by = auth.uid(), updated_at = now()
   WHERE id = _archive
   RETURNING * INTO v_row;

  INSERT INTO public.governance_events(company_id, actor, module, action, detail, ok, severity)
  VALUES (v_row.company_id, auth.uid(), v_row.module, 'restore',
          'Restored ' || COALESCE(v_row.record_label, v_row.record_id), true, 'info');
  RETURN v_row;
END $$;

CREATE OR REPLACE FUNCTION public.governance_log_event(
  _company UUID,
  _module TEXT,
  _action TEXT,
  _detail TEXT,
  _ok BOOLEAN DEFAULT true,
  _severity TEXT DEFAULT 'info'
) RETURNS public.governance_events
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_row public.governance_events;
BEGIN
  IF NOT public.has_company_role(auth.uid(), _company, 'owner','admin') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  INSERT INTO public.governance_events(company_id, actor, module, action, detail, ok, severity)
  VALUES (_company, auth.uid(), _module, _action, _detail, _ok, _severity)
  RETURNING * INTO v_row;
  RETURN v_row;
END $$;

-- 6. Policy insert/update guard ---------------------------
CREATE OR REPLACE FUNCTION public.governance_policy_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  PERFORM public.governance_validate_policy(
    NEW.module, NEW.retention, NEW.unit,
    NEW.auto_cleanup, NEW.legal_hold, NEW.financial_protected
  );
  IF TG_OP = 'INSERT' AND NEW.created_by IS NULL THEN
    NEW.created_by := auth.uid();
  END IF;
  NEW.updated_by := auth.uid();
  RETURN NEW;
END $$;

CREATE TRIGGER trg_gov_policy_guard
  BEFORE INSERT OR UPDATE ON public.governance_retention_policies
  FOR EACH ROW EXECUTE FUNCTION public.governance_policy_guard();
