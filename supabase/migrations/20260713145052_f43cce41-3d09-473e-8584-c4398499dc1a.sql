CREATE OR REPLACE FUNCTION public.fin_top_n(_company uuid, _entity text, _from date, _to date, _limit integer DEFAULT 10, _branch uuid DEFAULT NULL::uuid)
 RETURNS TABLE(id uuid, label text, amount numeric)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _entity = 'customer' THEN
    RETURN QUERY
      SELECT bp.id,
             COALESCE(NULLIF(bp.display_name,''), NULLIF(bp.company_name,''), TRIM(CONCAT_WS(' ', bp.first_name, bp.last_name)))::text,
             COALESCE(SUM(si.total),0)::NUMERIC
        FROM public.sales_invoices si
        JOIN public.business_partners bp ON bp.id = si.partner_id
       WHERE si.company_id = _company
         AND si.doc_date BETWEEN _from AND _to
         AND si.status IN ('approved','invoiced','partially_invoiced','partially_delivered','delivered','completed')
         AND si.deleted_at IS NULL
         AND (_branch IS NULL OR si.branch_id = _branch)
       GROUP BY bp.id, 2 ORDER BY 3 DESC LIMIT _limit;
  ELSIF _entity = 'supplier' THEN
    RETURN QUERY
      SELECT bp.id,
             COALESCE(NULLIF(bp.display_name,''), NULLIF(bp.company_name,''), TRIM(CONCAT_WS(' ', bp.first_name, bp.last_name)))::text,
             COALESCE(SUM(pi.total),0)::NUMERIC
        FROM public.purchase_invoices pi
        JOIN public.business_partners bp ON bp.id = pi.partner_id
       WHERE pi.company_id = _company
         AND pi.doc_date BETWEEN _from AND _to
         AND pi.status IN ('approved','invoiced','partially_invoiced','partially_received','received','completed')
         AND pi.deleted_at IS NULL
         AND (_branch IS NULL OR pi.branch_id = _branch)
       GROUP BY bp.id, 2 ORDER BY 3 DESC LIMIT _limit;
  ELSIF _entity = 'product' THEN
    RETURN QUERY
      SELECT p.id, p.name::text, COALESCE(SUM(sii.line_total),0)::NUMERIC
        FROM public.sales_invoice_items sii
        JOIN public.sales_invoices si ON si.id = sii.doc_id
        JOIN public.products p ON p.id = sii.product_id
       WHERE si.company_id = _company
         AND si.doc_date BETWEEN _from AND _to
         AND si.status IN ('approved','invoiced','partially_invoiced','partially_delivered','delivered','completed')
         AND si.deleted_at IS NULL
         AND (_branch IS NULL OR si.branch_id = _branch)
       GROUP BY p.id, p.name ORDER BY 3 DESC LIMIT _limit;
  ELSIF _entity = 'expense' THEN
    RETURN QUERY
      SELECT a.id, a.name::text,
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
END $function$;