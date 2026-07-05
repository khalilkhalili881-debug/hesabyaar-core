
-- =====================================================================
-- TRADE MANAGEMENT MODULE — Sales + Purchases
-- =====================================================================

DO $$ BEGIN
  CREATE TYPE public.trade_doc_type AS ENUM (
    'sales_quotation','sales_order','delivery_note','sales_invoice','sales_return','credit_note',
    'purchase_request','purchase_order','goods_receipt','purchase_invoice','purchase_return','debit_note'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.trade_doc_status AS ENUM (
    'draft','pending_approval','approved','rejected','ordered','picking','delivered',
    'received','invoiced','partially_invoiced','partially_delivered','partially_received',
    'completed','converted','cancelled','returned'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.trade_doc_series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_type public.trade_doc_type NOT NULL,
  prefix TEXT NOT NULL,
  padding INT NOT NULL DEFAULT 6,
  next_number BIGINT NOT NULL DEFAULT 1,
  yearly_reset BOOLEAN NOT NULL DEFAULT false,
  year_cursor INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (company_id, doc_type)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trade_doc_series TO authenticated;
GRANT ALL ON public.trade_doc_series TO service_role;
ALTER TABLE public.trade_doc_series ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tds member read" ON public.trade_doc_series FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "tds write" ON public.trade_doc_series FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

CREATE OR REPLACE FUNCTION public.next_trade_doc_no(_company UUID, _type public.trade_doc_type)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path='public' AS $$
DECLARE v_prefix TEXT; v_pad INT; v_next BIGINT; v_default TEXT;
BEGIN
  v_default := CASE _type
    WHEN 'sales_quotation' THEN 'SQ' WHEN 'sales_order' THEN 'SO' WHEN 'delivery_note' THEN 'DN'
    WHEN 'sales_invoice' THEN 'SI' WHEN 'sales_return' THEN 'SR' WHEN 'credit_note' THEN 'CN'
    WHEN 'purchase_request' THEN 'PR' WHEN 'purchase_order' THEN 'PO' WHEN 'goods_receipt' THEN 'GRN'
    WHEN 'purchase_invoice' THEN 'PI' WHEN 'purchase_return' THEN 'PRT' WHEN 'debit_note' THEN 'DBN'
    ELSE 'TRD' END;
  INSERT INTO public.trade_doc_series (company_id, doc_type, prefix, next_number)
    VALUES (_company, _type, v_default, 1)
    ON CONFLICT (company_id, doc_type) DO NOTHING;
  UPDATE public.trade_doc_series
    SET next_number = next_number + 1, updated_at = now()
    WHERE company_id = _company AND doc_type = _type
    RETURNING prefix, padding, next_number - 1 INTO v_prefix, v_pad, v_next;
  RETURN v_prefix || '-' || lpad(v_next::text, v_pad, '0');
END $$;

CREATE TABLE IF NOT EXISTS public.sales_quotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE, valid_until DATE,
  partner_id UUID REFERENCES public.business_partners(id), partner_name TEXT,
  contact_id UUID REFERENCES public.partner_contacts(id),
  currency_code TEXT NOT NULL DEFAULT 'USD', exchange_rate NUMERIC(20,6) NOT NULL DEFAULT 1,
  price_list_id UUID REFERENCES public.price_lists(id),
  payment_term_id UUID REFERENCES public.payment_terms(id),
  reference TEXT, notes TEXT, terms TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  subtotal NUMERIC(20,4) NOT NULL DEFAULT 0, discount_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  tax_total NUMERIC(20,4) NOT NULL DEFAULT 0, total NUMERIC(20,4) NOT NULL DEFAULT 0,
  converted_to_order_id UUID,
  approved_at TIMESTAMPTZ, approved_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sales_quotations TO authenticated;
GRANT ALL ON public.sales_quotations TO service_role;
ALTER TABLE public.sales_quotations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sq read" ON public.sales_quotations FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "sq write" ON public.sales_quotations FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE TRIGGER trg_sq_updated BEFORE UPDATE ON public.sales_quotations FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX IF NOT EXISTS ix_sq_cd ON public.sales_quotations(company_id, doc_date DESC);

CREATE TABLE IF NOT EXISTS public.sales_quotation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_id UUID NOT NULL REFERENCES public.sales_quotations(id) ON DELETE CASCADE,
  line_no INT NOT NULL,
  product_id UUID REFERENCES public.products(id), variant_id UUID REFERENCES public.product_variants(id),
  description TEXT, quantity NUMERIC(20,4) NOT NULL DEFAULT 1, uom_id UUID REFERENCES public.units_of_measure(id),
  unit_price NUMERIC(20,6) NOT NULL DEFAULT 0, discount_percent NUMERIC(9,4) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  tax_rate_id UUID REFERENCES public.tax_rates(id), tax_rate NUMERIC(9,4) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(20,4) NOT NULL DEFAULT 0, line_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sales_quotation_items TO authenticated;
GRANT ALL ON public.sales_quotation_items TO service_role;
ALTER TABLE public.sales_quotation_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sqi read" ON public.sales_quotation_items FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "sqi write" ON public.sales_quotation_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE INDEX IF NOT EXISTS ix_sqi_doc ON public.sales_quotation_items(doc_id);

CREATE TABLE IF NOT EXISTS public.sales_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id), warehouse_id UUID REFERENCES public.warehouses(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE, delivery_date DATE,
  partner_id UUID REFERENCES public.business_partners(id), partner_name TEXT,
  contact_id UUID REFERENCES public.partner_contacts(id),
  quotation_id UUID REFERENCES public.sales_quotations(id),
  currency_code TEXT NOT NULL DEFAULT 'USD', exchange_rate NUMERIC(20,6) NOT NULL DEFAULT 1,
  price_list_id UUID REFERENCES public.price_lists(id), payment_term_id UUID REFERENCES public.payment_terms(id),
  shipping_method_id UUID REFERENCES public.shipping_methods(id), shipping_address JSONB,
  reference TEXT, notes TEXT, terms TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  subtotal NUMERIC(20,4) NOT NULL DEFAULT 0, discount_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  tax_total NUMERIC(20,4) NOT NULL DEFAULT 0, shipping_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  total NUMERIC(20,4) NOT NULL DEFAULT 0,
  delivered_qty_total NUMERIC(20,4) NOT NULL DEFAULT 0, invoiced_qty_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  approved_at TIMESTAMPTZ, approved_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sales_orders TO authenticated;
GRANT ALL ON public.sales_orders TO service_role;
ALTER TABLE public.sales_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "so read" ON public.sales_orders FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "so write" ON public.sales_orders FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE TRIGGER trg_so_updated BEFORE UPDATE ON public.sales_orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX IF NOT EXISTS ix_so_cd ON public.sales_orders(company_id, doc_date DESC);

CREATE TABLE IF NOT EXISTS public.sales_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_id UUID NOT NULL REFERENCES public.sales_orders(id) ON DELETE CASCADE,
  line_no INT NOT NULL, product_id UUID REFERENCES public.products(id),
  variant_id UUID REFERENCES public.product_variants(id),
  description TEXT, quantity NUMERIC(20,4) NOT NULL DEFAULT 1,
  delivered_qty NUMERIC(20,4) NOT NULL DEFAULT 0, invoiced_qty NUMERIC(20,4) NOT NULL DEFAULT 0,
  uom_id UUID REFERENCES public.units_of_measure(id),
  unit_price NUMERIC(20,6) NOT NULL DEFAULT 0, discount_percent NUMERIC(9,4) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  tax_rate_id UUID REFERENCES public.tax_rates(id), tax_rate NUMERIC(9,4) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(20,4) NOT NULL DEFAULT 0, line_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  reservation_id UUID, notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sales_order_items TO authenticated;
GRANT ALL ON public.sales_order_items TO service_role;
ALTER TABLE public.sales_order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "soi read" ON public.sales_order_items FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "soi write" ON public.sales_order_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE INDEX IF NOT EXISTS ix_soi_doc ON public.sales_order_items(doc_id);

CREATE TABLE IF NOT EXISTS public.delivery_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id), warehouse_id UUID REFERENCES public.warehouses(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE,
  partner_id UUID REFERENCES public.business_partners(id), partner_name TEXT,
  sales_order_id UUID REFERENCES public.sales_orders(id),
  reference TEXT, notes TEXT, vehicle TEXT, driver TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  stock_txn_id UUID REFERENCES public.stock_transactions(id),
  posted_at TIMESTAMPTZ, posted_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.delivery_notes TO authenticated;
GRANT ALL ON public.delivery_notes TO service_role;
ALTER TABLE public.delivery_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "dn read" ON public.delivery_notes FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "dn write" ON public.delivery_notes FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'));
CREATE TRIGGER trg_dn_updated BEFORE UPDATE ON public.delivery_notes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.delivery_note_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_id UUID NOT NULL REFERENCES public.delivery_notes(id) ON DELETE CASCADE,
  sales_order_item_id UUID REFERENCES public.sales_order_items(id),
  line_no INT NOT NULL,
  product_id UUID REFERENCES public.products(id), variant_id UUID REFERENCES public.product_variants(id),
  description TEXT, quantity NUMERIC(20,4) NOT NULL DEFAULT 1,
  uom_id UUID REFERENCES public.units_of_measure(id),
  notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.delivery_note_items TO authenticated;
GRANT ALL ON public.delivery_note_items TO service_role;
ALTER TABLE public.delivery_note_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "dni read" ON public.delivery_note_items FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "dni write" ON public.delivery_note_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'));
CREATE INDEX IF NOT EXISTS ix_dni_doc ON public.delivery_note_items(doc_id);

CREATE TABLE IF NOT EXISTS public.sales_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id), warehouse_id UUID REFERENCES public.warehouses(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE, due_date DATE,
  partner_id UUID REFERENCES public.business_partners(id), partner_name TEXT,
  sales_order_id UUID REFERENCES public.sales_orders(id),
  delivery_note_id UUID REFERENCES public.delivery_notes(id),
  currency_code TEXT NOT NULL DEFAULT 'USD', exchange_rate NUMERIC(20,6) NOT NULL DEFAULT 1,
  price_list_id UUID REFERENCES public.price_lists(id), payment_term_id UUID REFERENCES public.payment_terms(id),
  tax_inclusive BOOLEAN NOT NULL DEFAULT false,
  reference TEXT, notes TEXT, terms TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  subtotal NUMERIC(20,4) NOT NULL DEFAULT 0, discount_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  tax_total NUMERIC(20,4) NOT NULL DEFAULT 0, total NUMERIC(20,4) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(20,4) NOT NULL DEFAULT 0, balance_due NUMERIC(20,4) NOT NULL DEFAULT 0,
  journal_entry_id UUID REFERENCES public.journal_entries(id),
  posted_at TIMESTAMPTZ, posted_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sales_invoices TO authenticated;
GRANT ALL ON public.sales_invoices TO service_role;
ALTER TABLE public.sales_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "si read" ON public.sales_invoices FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "si write" ON public.sales_invoices FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE TRIGGER trg_si_updated BEFORE UPDATE ON public.sales_invoices FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX IF NOT EXISTS ix_si_cd ON public.sales_invoices(company_id, doc_date DESC);

CREATE TABLE IF NOT EXISTS public.sales_invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_id UUID NOT NULL REFERENCES public.sales_invoices(id) ON DELETE CASCADE,
  sales_order_item_id UUID REFERENCES public.sales_order_items(id),
  line_no INT NOT NULL,
  product_id UUID REFERENCES public.products(id), variant_id UUID REFERENCES public.product_variants(id),
  description TEXT, quantity NUMERIC(20,4) NOT NULL DEFAULT 1,
  uom_id UUID REFERENCES public.units_of_measure(id),
  unit_price NUMERIC(20,6) NOT NULL DEFAULT 0, discount_percent NUMERIC(9,4) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  tax_rate_id UUID REFERENCES public.tax_rates(id), tax_rate NUMERIC(9,4) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(20,4) NOT NULL DEFAULT 0, line_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sales_invoice_items TO authenticated;
GRANT ALL ON public.sales_invoice_items TO service_role;
ALTER TABLE public.sales_invoice_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sii read" ON public.sales_invoice_items FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "sii write" ON public.sales_invoice_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE INDEX IF NOT EXISTS ix_sii_doc ON public.sales_invoice_items(doc_id);

CREATE TABLE IF NOT EXISTS public.sales_returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id), warehouse_id UUID REFERENCES public.warehouses(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE,
  partner_id UUID REFERENCES public.business_partners(id), partner_name TEXT,
  sales_invoice_id UUID REFERENCES public.sales_invoices(id),
  currency_code TEXT NOT NULL DEFAULT 'USD', exchange_rate NUMERIC(20,6) NOT NULL DEFAULT 1,
  reason TEXT, notes TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  subtotal NUMERIC(20,4) NOT NULL DEFAULT 0, tax_total NUMERIC(20,4) NOT NULL DEFAULT 0, total NUMERIC(20,4) NOT NULL DEFAULT 0,
  stock_txn_id UUID REFERENCES public.stock_transactions(id),
  journal_entry_id UUID REFERENCES public.journal_entries(id),
  posted_at TIMESTAMPTZ, posted_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sales_returns TO authenticated;
GRANT ALL ON public.sales_returns TO service_role;
ALTER TABLE public.sales_returns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sret read" ON public.sales_returns FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "sret write" ON public.sales_returns FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE TRIGGER trg_sret_updated BEFORE UPDATE ON public.sales_returns FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.sales_return_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_id UUID NOT NULL REFERENCES public.sales_returns(id) ON DELETE CASCADE,
  invoice_item_id UUID REFERENCES public.sales_invoice_items(id),
  line_no INT NOT NULL,
  product_id UUID REFERENCES public.products(id), variant_id UUID REFERENCES public.product_variants(id),
  description TEXT, quantity NUMERIC(20,4) NOT NULL DEFAULT 1,
  uom_id UUID REFERENCES public.units_of_measure(id),
  unit_price NUMERIC(20,6) NOT NULL DEFAULT 0,
  tax_rate NUMERIC(9,4) NOT NULL DEFAULT 0, tax_amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  line_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sales_return_items TO authenticated;
GRANT ALL ON public.sales_return_items TO service_role;
ALTER TABLE public.sales_return_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sreti read" ON public.sales_return_items FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "sreti write" ON public.sales_return_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE INDEX IF NOT EXISTS ix_sreti_doc ON public.sales_return_items(doc_id);

CREATE TABLE IF NOT EXISTS public.credit_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE,
  partner_id UUID REFERENCES public.business_partners(id), partner_name TEXT,
  sales_invoice_id UUID REFERENCES public.sales_invoices(id),
  sales_return_id UUID REFERENCES public.sales_returns(id),
  currency_code TEXT NOT NULL DEFAULT 'USD', exchange_rate NUMERIC(20,6) NOT NULL DEFAULT 1,
  amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  reason TEXT, notes TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  journal_entry_id UUID REFERENCES public.journal_entries(id),
  posted_at TIMESTAMPTZ, posted_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.credit_notes TO authenticated;
GRANT ALL ON public.credit_notes TO service_role;
ALTER TABLE public.credit_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cn read" ON public.credit_notes FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "cn write" ON public.credit_notes FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE TRIGGER trg_cn_updated BEFORE UPDATE ON public.credit_notes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.purchase_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id), warehouse_id UUID REFERENCES public.warehouses(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE, required_by DATE,
  department_id UUID REFERENCES public.departments(id), requested_by_user UUID,
  reference TEXT, notes TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  approved_at TIMESTAMPTZ, approved_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.purchase_requests TO authenticated;
GRANT ALL ON public.purchase_requests TO service_role;
ALTER TABLE public.purchase_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "prq read" ON public.purchase_requests FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "prq write" ON public.purchase_requests FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'));
CREATE TRIGGER trg_prq_updated BEFORE UPDATE ON public.purchase_requests FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.purchase_request_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_id UUID NOT NULL REFERENCES public.purchase_requests(id) ON DELETE CASCADE,
  line_no INT NOT NULL,
  product_id UUID REFERENCES public.products(id), variant_id UUID REFERENCES public.product_variants(id),
  description TEXT, quantity NUMERIC(20,4) NOT NULL DEFAULT 1,
  uom_id UUID REFERENCES public.units_of_measure(id),
  estimated_price NUMERIC(20,6) NOT NULL DEFAULT 0,
  notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.purchase_request_items TO authenticated;
GRANT ALL ON public.purchase_request_items TO service_role;
ALTER TABLE public.purchase_request_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "prqi read" ON public.purchase_request_items FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "prqi write" ON public.purchase_request_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'));
CREATE INDEX IF NOT EXISTS ix_prqi_doc ON public.purchase_request_items(doc_id);

CREATE TABLE IF NOT EXISTS public.purchase_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id), warehouse_id UUID REFERENCES public.warehouses(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE, expected_date DATE,
  partner_id UUID REFERENCES public.business_partners(id), partner_name TEXT,
  purchase_request_id UUID REFERENCES public.purchase_requests(id),
  currency_code TEXT NOT NULL DEFAULT 'USD', exchange_rate NUMERIC(20,6) NOT NULL DEFAULT 1,
  payment_term_id UUID REFERENCES public.payment_terms(id),
  shipping_method_id UUID REFERENCES public.shipping_methods(id),
  reference TEXT, notes TEXT, terms TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  subtotal NUMERIC(20,4) NOT NULL DEFAULT 0, discount_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  tax_total NUMERIC(20,4) NOT NULL DEFAULT 0, shipping_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  total NUMERIC(20,4) NOT NULL DEFAULT 0,
  received_qty_total NUMERIC(20,4) NOT NULL DEFAULT 0, invoiced_qty_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  approved_at TIMESTAMPTZ, approved_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.purchase_orders TO authenticated;
GRANT ALL ON public.purchase_orders TO service_role;
ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "po read" ON public.purchase_orders FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "po write" ON public.purchase_orders FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE TRIGGER trg_po_updated BEFORE UPDATE ON public.purchase_orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX IF NOT EXISTS ix_po_cd ON public.purchase_orders(company_id, doc_date DESC);

CREATE TABLE IF NOT EXISTS public.purchase_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_id UUID NOT NULL REFERENCES public.purchase_orders(id) ON DELETE CASCADE,
  line_no INT NOT NULL,
  product_id UUID REFERENCES public.products(id), variant_id UUID REFERENCES public.product_variants(id),
  description TEXT, quantity NUMERIC(20,4) NOT NULL DEFAULT 1,
  received_qty NUMERIC(20,4) NOT NULL DEFAULT 0, invoiced_qty NUMERIC(20,4) NOT NULL DEFAULT 0,
  uom_id UUID REFERENCES public.units_of_measure(id),
  unit_price NUMERIC(20,6) NOT NULL DEFAULT 0, discount_percent NUMERIC(9,4) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  tax_rate_id UUID REFERENCES public.tax_rates(id), tax_rate NUMERIC(9,4) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(20,4) NOT NULL DEFAULT 0, line_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.purchase_order_items TO authenticated;
GRANT ALL ON public.purchase_order_items TO service_role;
ALTER TABLE public.purchase_order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "poi read" ON public.purchase_order_items FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "poi write" ON public.purchase_order_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE INDEX IF NOT EXISTS ix_poi_doc ON public.purchase_order_items(doc_id);

CREATE TABLE IF NOT EXISTS public.goods_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id), warehouse_id UUID REFERENCES public.warehouses(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE,
  partner_id UUID REFERENCES public.business_partners(id), partner_name TEXT,
  purchase_order_id UUID REFERENCES public.purchase_orders(id),
  reference TEXT, notes TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  stock_txn_id UUID REFERENCES public.stock_transactions(id),
  posted_at TIMESTAMPTZ, posted_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.goods_receipts TO authenticated;
GRANT ALL ON public.goods_receipts TO service_role;
ALTER TABLE public.goods_receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "grn read" ON public.goods_receipts FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "grn write" ON public.goods_receipts FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'));
CREATE TRIGGER trg_grn_updated BEFORE UPDATE ON public.goods_receipts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.goods_receipt_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_id UUID NOT NULL REFERENCES public.goods_receipts(id) ON DELETE CASCADE,
  purchase_order_item_id UUID REFERENCES public.purchase_order_items(id),
  line_no INT NOT NULL,
  product_id UUID REFERENCES public.products(id), variant_id UUID REFERENCES public.product_variants(id),
  description TEXT, quantity NUMERIC(20,4) NOT NULL DEFAULT 1,
  unit_cost NUMERIC(20,6) NOT NULL DEFAULT 0,
  uom_id UUID REFERENCES public.units_of_measure(id),
  notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.goods_receipt_items TO authenticated;
GRANT ALL ON public.goods_receipt_items TO service_role;
ALTER TABLE public.goods_receipt_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "grni read" ON public.goods_receipt_items FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "grni write" ON public.goods_receipt_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager','inventory_clerk'));
CREATE INDEX IF NOT EXISTS ix_grni_doc ON public.goods_receipt_items(doc_id);

CREATE TABLE IF NOT EXISTS public.purchase_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id), warehouse_id UUID REFERENCES public.warehouses(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE, due_date DATE,
  partner_id UUID REFERENCES public.business_partners(id), partner_name TEXT,
  supplier_invoice_no TEXT,
  purchase_order_id UUID REFERENCES public.purchase_orders(id),
  goods_receipt_id UUID REFERENCES public.goods_receipts(id),
  currency_code TEXT NOT NULL DEFAULT 'USD', exchange_rate NUMERIC(20,6) NOT NULL DEFAULT 1,
  payment_term_id UUID REFERENCES public.payment_terms(id),
  tax_inclusive BOOLEAN NOT NULL DEFAULT false,
  reference TEXT, notes TEXT, terms TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  subtotal NUMERIC(20,4) NOT NULL DEFAULT 0, discount_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  tax_total NUMERIC(20,4) NOT NULL DEFAULT 0, total NUMERIC(20,4) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(20,4) NOT NULL DEFAULT 0, balance_due NUMERIC(20,4) NOT NULL DEFAULT 0,
  journal_entry_id UUID REFERENCES public.journal_entries(id),
  posted_at TIMESTAMPTZ, posted_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.purchase_invoices TO authenticated;
GRANT ALL ON public.purchase_invoices TO service_role;
ALTER TABLE public.purchase_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pi read" ON public.purchase_invoices FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "pi write" ON public.purchase_invoices FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE TRIGGER trg_pi_updated BEFORE UPDATE ON public.purchase_invoices FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX IF NOT EXISTS ix_pi_cd ON public.purchase_invoices(company_id, doc_date DESC);

CREATE TABLE IF NOT EXISTS public.purchase_invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_id UUID NOT NULL REFERENCES public.purchase_invoices(id) ON DELETE CASCADE,
  purchase_order_item_id UUID REFERENCES public.purchase_order_items(id),
  line_no INT NOT NULL,
  product_id UUID REFERENCES public.products(id), variant_id UUID REFERENCES public.product_variants(id),
  description TEXT, quantity NUMERIC(20,4) NOT NULL DEFAULT 1,
  uom_id UUID REFERENCES public.units_of_measure(id),
  unit_price NUMERIC(20,6) NOT NULL DEFAULT 0, discount_percent NUMERIC(9,4) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  tax_rate_id UUID REFERENCES public.tax_rates(id), tax_rate NUMERIC(9,4) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(20,4) NOT NULL DEFAULT 0, line_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.purchase_invoice_items TO authenticated;
GRANT ALL ON public.purchase_invoice_items TO service_role;
ALTER TABLE public.purchase_invoice_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pii read" ON public.purchase_invoice_items FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "pii write" ON public.purchase_invoice_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE INDEX IF NOT EXISTS ix_pii_doc ON public.purchase_invoice_items(doc_id);

CREATE TABLE IF NOT EXISTS public.purchase_returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id), warehouse_id UUID REFERENCES public.warehouses(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE,
  partner_id UUID REFERENCES public.business_partners(id), partner_name TEXT,
  purchase_invoice_id UUID REFERENCES public.purchase_invoices(id),
  currency_code TEXT NOT NULL DEFAULT 'USD', exchange_rate NUMERIC(20,6) NOT NULL DEFAULT 1,
  reason TEXT, notes TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  subtotal NUMERIC(20,4) NOT NULL DEFAULT 0, tax_total NUMERIC(20,4) NOT NULL DEFAULT 0, total NUMERIC(20,4) NOT NULL DEFAULT 0,
  stock_txn_id UUID REFERENCES public.stock_transactions(id),
  journal_entry_id UUID REFERENCES public.journal_entries(id),
  posted_at TIMESTAMPTZ, posted_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.purchase_returns TO authenticated;
GRANT ALL ON public.purchase_returns TO service_role;
ALTER TABLE public.purchase_returns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pret read" ON public.purchase_returns FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "pret write" ON public.purchase_returns FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE TRIGGER trg_pret_updated BEFORE UPDATE ON public.purchase_returns FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.purchase_return_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_id UUID NOT NULL REFERENCES public.purchase_returns(id) ON DELETE CASCADE,
  invoice_item_id UUID REFERENCES public.purchase_invoice_items(id),
  line_no INT NOT NULL,
  product_id UUID REFERENCES public.products(id), variant_id UUID REFERENCES public.product_variants(id),
  description TEXT, quantity NUMERIC(20,4) NOT NULL DEFAULT 1,
  uom_id UUID REFERENCES public.units_of_measure(id),
  unit_price NUMERIC(20,6) NOT NULL DEFAULT 0,
  tax_rate NUMERIC(9,4) NOT NULL DEFAULT 0, tax_amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  line_total NUMERIC(20,4) NOT NULL DEFAULT 0,
  notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.purchase_return_items TO authenticated;
GRANT ALL ON public.purchase_return_items TO service_role;
ALTER TABLE public.purchase_return_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "preti read" ON public.purchase_return_items FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "preti write" ON public.purchase_return_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE INDEX IF NOT EXISTS ix_preti_doc ON public.purchase_return_items(doc_id);

CREATE TABLE IF NOT EXISTS public.debit_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id),
  doc_no TEXT NOT NULL, doc_date DATE NOT NULL DEFAULT CURRENT_DATE,
  partner_id UUID REFERENCES public.business_partners(id), partner_name TEXT,
  purchase_invoice_id UUID REFERENCES public.purchase_invoices(id),
  purchase_return_id UUID REFERENCES public.purchase_returns(id),
  currency_code TEXT NOT NULL DEFAULT 'USD', exchange_rate NUMERIC(20,6) NOT NULL DEFAULT 1,
  amount NUMERIC(20,4) NOT NULL DEFAULT 0,
  reason TEXT, notes TEXT,
  status public.trade_doc_status NOT NULL DEFAULT 'draft',
  journal_entry_id UUID REFERENCES public.journal_entries(id),
  posted_at TIMESTAMPTZ, posted_by UUID,
  cancelled_at TIMESTAMPTZ, cancelled_by UUID, cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.debit_notes TO authenticated;
GRANT ALL ON public.debit_notes TO service_role;
ALTER TABLE public.debit_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "dbn read" ON public.debit_notes FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "dbn write" ON public.debit_notes FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));
CREATE TRIGGER trg_dbn_updated BEFORE UPDATE ON public.debit_notes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.trade_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_type public.trade_doc_type NOT NULL, doc_id UUID NOT NULL,
  from_status public.trade_doc_status, to_status public.trade_doc_status NOT NULL,
  notes TEXT, changed_by UUID, changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.trade_status_history TO authenticated;
GRANT ALL ON public.trade_status_history TO service_role;
ALTER TABLE public.trade_status_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tsh read" ON public.trade_status_history FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "tsh insert" ON public.trade_status_history FOR INSERT TO authenticated WITH CHECK (public.is_company_member(auth.uid(), company_id));
CREATE INDEX IF NOT EXISTS ix_tsh_doc ON public.trade_status_history(doc_type, doc_id);

CREATE TABLE IF NOT EXISTS public.trade_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_type public.trade_doc_type NOT NULL, doc_id UUID NOT NULL,
  step TEXT NOT NULL DEFAULT 'approve', status TEXT NOT NULL DEFAULT 'pending',
  requested_by UUID, reviewed_by UUID, reviewed_at TIMESTAMPTZ,
  notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.trade_approvals TO authenticated;
GRANT ALL ON public.trade_approvals TO service_role;
ALTER TABLE public.trade_approvals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ta read" ON public.trade_approvals FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "ta write" ON public.trade_approvals FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));

CREATE TABLE IF NOT EXISTS public.trade_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  doc_type public.trade_doc_type NOT NULL, doc_id UUID NOT NULL,
  name TEXT NOT NULL, url TEXT NOT NULL, mime_type TEXT, size_bytes BIGINT,
  uploaded_by UUID, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.trade_attachments TO authenticated;
GRANT ALL ON public.trade_attachments TO service_role;
ALTER TABLE public.trade_attachments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tatt read" ON public.trade_attachments FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY "tatt write" ON public.trade_attachments FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'));

-- Seed inactive posting-rule placeholders (accountant fills in accounts, then activates)
INSERT INTO public.posting_rules (company_id, code, name, voucher_type, description, is_active)
SELECT c.id, r.code, r.rname, r.vt::public.voucher_type, r.rdesc, false
FROM public.companies c
CROSS JOIN (VALUES
  ('TRADE_SALES_INVOICE','Sales Invoice (AR / Revenue)','sales','Configure AR debit + Revenue credit accounts'),
  ('TRADE_SALES_RETURN','Sales Return (Revenue / AR)','sales_return','Configure Revenue debit + AR credit accounts'),
  ('TRADE_CREDIT_NOTE','Credit Note (Revenue / AR)','sales_return','Configure Revenue debit + AR credit accounts'),
  ('TRADE_PURCHASE_INVOICE','Purchase Invoice (Purchase / AP)','purchase','Configure Purchase debit + AP credit accounts'),
  ('TRADE_PURCHASE_RETURN','Purchase Return (AP / Purchase)','purchase_return','Configure AP debit + Purchase credit accounts'),
  ('TRADE_DEBIT_NOTE','Debit Note (AP / Purchase)','purchase_return','Configure AP debit + Purchase credit accounts')
) AS r(code, rname, vt, rdesc)
ON CONFLICT DO NOTHING;
