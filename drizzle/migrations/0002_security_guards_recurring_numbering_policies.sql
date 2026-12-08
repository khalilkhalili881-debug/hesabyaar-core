DO $mig$
DECLARE r record; v_def text; v_guard text;
BEGIN
  FOR r IN
    SELECT p.oid, p.proname FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND p.proname IN ('generate_due_recurring_journals','generate_recurring_journal','next_treasury_doc_no','next_trade_doc_no','next_stock_doc_no','next_voucher_number')
  LOOP
    v_def := pg_get_functiondef(r.oid);
    IF v_def LIKE '%-- sec-guard%' THEN CONTINUE; END IF;
    IF r.proname = 'generate_recurring_journal' THEN
      v_guard := E'\nBEGIN\n  -- sec-guard\n  IF auth.uid() IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.recurring_journals g WHERE g.id = _recurring AND public.has_company_role(auth.uid(), g.company_id, ''owner''::public.app_role, ''admin''::public.app_role, ''accountant''::public.app_role)) THEN\n    RAISE EXCEPTION ''Not authorized'' USING ERRCODE = ''42501'';\n  END IF;\n';
    ELSIF r.proname = 'generate_due_recurring_journals' THEN
      v_guard := E'\nBEGIN\n  -- sec-guard\n  IF auth.uid() IS NOT NULL AND NOT public.has_company_role(auth.uid(), _company, ''owner''::public.app_role, ''admin''::public.app_role, ''accountant''::public.app_role) THEN\n    RAISE EXCEPTION ''Not authorized'' USING ERRCODE = ''42501'';\n  END IF;\n';
    ELSE
      v_guard := E'\nBEGIN\n  -- sec-guard\n  IF auth.uid() IS NOT NULL AND NOT public.is_company_member(auth.uid(), _company) THEN\n    RAISE EXCEPTION ''Not authorized'' USING ERRCODE = ''42501'';\n  END IF;\n';
    END IF;
    v_def := regexp_replace(v_def, E'\nBEGIN\n', replace(v_guard, '\', '\\'));
    EXECUTE v_def;
  END LOOP;
END $mig$;

REVOKE EXECUTE ON FUNCTION public.generate_recurring_journal(uuid, date) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.generate_due_recurring_journals(uuid, date) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.next_treasury_doc_no(uuid, public.treasury_doc_type) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.next_trade_doc_no(uuid, public.trade_doc_type) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.next_stock_doc_no(uuid, public.stock_txn_type) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.next_voucher_number(uuid, public.voucher_type) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.generate_recurring_journal(uuid, date) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.generate_due_recurring_journals(uuid, date) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.next_treasury_doc_no(uuid, public.treasury_doc_type) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.next_trade_doc_no(uuid, public.trade_doc_type) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.next_stock_doc_no(uuid, public.stock_txn_type) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.next_voucher_number(uuid, public.voucher_type) TO authenticated, service_role;

DROP POLICY "as admin write" ON public.accounting_settings;
CREATE POLICY "as admin write" ON public.accounting_settings FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner'::public.app_role, 'admin'::public.app_role))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner'::public.app_role, 'admin'::public.app_role));

DROP POLICY alert_events_write ON public.alert_events;
CREATE POLICY alert_events_write ON public.alert_events FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner'::public.app_role, 'admin'::public.app_role, 'accountant'::public.app_role))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner'::public.app_role, 'admin'::public.app_role, 'accountant'::public.app_role));

DROP POLICY pli_write ON public.price_list_items;
CREATE POLICY pli_write ON public.price_list_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner'::public.app_role, 'admin'::public.app_role, 'accountant'::public.app_role))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner'::public.app_role, 'admin'::public.app_role, 'accountant'::public.app_role));