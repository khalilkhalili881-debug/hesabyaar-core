
-- Enums
DO $$ BEGIN CREATE TYPE public.valuation_method AS ENUM ('fifo','wac');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.stock_txn_type AS ENUM (
  'opening','purchase_receipt','purchase_return','sales_issue','sales_return',
  'transfer_out','transfer_in','adjustment','count','damaged','lost','expired',
  'production_consumption','production_output');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.stock_txn_status AS ENUM ('draft','posted','cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.stock_reservation_status AS ENUM ('active','released','consumed','expired');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.stock_count_status AS ENUM ('draft','in_progress','completed','cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.stock_alert_type AS ENUM ('low_stock','out_of_stock','expiring_soon','expired','overstock');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.stock_alert_status AS ENUM ('open','acknowledged','resolved');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.serial_status AS ENUM ('in_stock','reserved','sold','returned','damaged','lost');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Extend products
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS reorder_quantity NUMERIC(20,4),
  ADD COLUMN IF NOT EXISTS safety_stock NUMERIC(20,4),
  ADD COLUMN IF NOT EXISTS track_batches BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS track_serials BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS track_expiry BOOLEAN NOT NULL DEFAULT false;

-- Inventory settings
CREATE TABLE IF NOT EXISTS public.inventory_settings (
  company_id UUID PRIMARY KEY REFERENCES public.companies(id) ON DELETE CASCADE,
  valuation_method public.valuation_method NOT NULL DEFAULT 'wac',
  allow_negative_stock BOOLEAN NOT NULL DEFAULT false,
  auto_generate_alerts BOOLEAN NOT NULL DEFAULT true,
  low_stock_notify_days INT NOT NULL DEFAULT 7,
  expiry_notify_days INT NOT NULL DEFAULT 30,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID
);
GRANT SELECT, INSERT, UPDATE ON public.inventory_settings TO authenticated;
GRANT ALL ON public.inventory_settings TO service_role;
ALTER TABLE public.inventory_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY inv_settings_read ON public.inventory_settings FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY inv_settings_write ON public.inventory_settings FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin']::app_role[]));
CREATE TRIGGER set_updated_at_inv_settings BEFORE UPDATE ON public.inventory_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Batches
CREATE TABLE IF NOT EXISTS public.inventory_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  batch_no TEXT NOT NULL,
  mfg_date DATE,
  expiry_date DATE,
  supplier_name TEXT,
  cost_price NUMERIC(20,4),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID,
  UNIQUE (company_id, product_id, batch_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory_batches TO authenticated;
GRANT ALL ON public.inventory_batches TO service_role;
ALTER TABLE public.inventory_batches ENABLE ROW LEVEL SECURITY;
CREATE POLICY batches_read ON public.inventory_batches FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY batches_write ON public.inventory_batches FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]));
CREATE TRIGGER set_updated_at_batches BEFORE UPDATE ON public.inventory_batches
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Serials
CREATE TABLE IF NOT EXISTS public.inventory_serials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  batch_id UUID REFERENCES public.inventory_batches(id) ON DELETE SET NULL,
  serial_no TEXT NOT NULL,
  warehouse_id UUID REFERENCES public.warehouses(id) ON DELETE SET NULL,
  location_id UUID REFERENCES public.warehouse_locations(id) ON DELETE SET NULL,
  status public.serial_status NOT NULL DEFAULT 'in_stock',
  warranty_until DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (company_id, product_id, serial_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory_serials TO authenticated;
GRANT ALL ON public.inventory_serials TO service_role;
ALTER TABLE public.inventory_serials ENABLE ROW LEVEL SECURITY;
CREATE POLICY serials_read ON public.inventory_serials FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY serials_write ON public.inventory_serials FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]));
CREATE TRIGGER set_updated_at_serials BEFORE UPDATE ON public.inventory_serials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Balances
CREATE TABLE IF NOT EXISTS public.inventory_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  warehouse_id UUID NOT NULL REFERENCES public.warehouses(id) ON DELETE CASCADE,
  location_id UUID REFERENCES public.warehouse_locations(id) ON DELETE SET NULL,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
  batch_id UUID REFERENCES public.inventory_batches(id) ON DELETE SET NULL,
  qty_on_hand NUMERIC(20,4) NOT NULL DEFAULT 0,
  qty_reserved NUMERIC(20,4) NOT NULL DEFAULT 0,
  qty_damaged NUMERIC(20,4) NOT NULL DEFAULT 0,
  qty_expired NUMERIC(20,4) NOT NULL DEFAULT 0,
  avg_cost NUMERIC(20,6) NOT NULL DEFAULT 0,
  last_movement_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS ib_unique_key ON public.inventory_balances
  (company_id, warehouse_id, product_id, COALESCE(variant_id,'00000000-0000-0000-0000-000000000000'::uuid), COALESCE(batch_id,'00000000-0000-0000-0000-000000000000'::uuid));
CREATE INDEX IF NOT EXISTS ib_product_idx ON public.inventory_balances (company_id, product_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory_balances TO authenticated;
GRANT ALL ON public.inventory_balances TO service_role;
ALTER TABLE public.inventory_balances ENABLE ROW LEVEL SECURITY;
CREATE POLICY ib_read ON public.inventory_balances FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY ib_write ON public.inventory_balances FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]));

-- FIFO layers
CREATE TABLE IF NOT EXISTS public.inventory_cost_layers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  warehouse_id UUID NOT NULL REFERENCES public.warehouses(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
  batch_id UUID REFERENCES public.inventory_batches(id) ON DELETE SET NULL,
  qty_remaining NUMERIC(20,4) NOT NULL,
  unit_cost NUMERIC(20,6) NOT NULL,
  source_txn_line_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS cl_lookup_idx ON public.inventory_cost_layers
  (company_id, warehouse_id, product_id, variant_id, created_at) WHERE qty_remaining > 0;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory_cost_layers TO authenticated;
GRANT ALL ON public.inventory_cost_layers TO service_role;
ALTER TABLE public.inventory_cost_layers ENABLE ROW LEVEL SECURITY;
CREATE POLICY cl_read ON public.inventory_cost_layers FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY cl_write ON public.inventory_cost_layers FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]));

-- Doc series
CREATE TABLE IF NOT EXISTS public.stock_doc_series (
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  txn_type public.stock_txn_type NOT NULL,
  prefix TEXT NOT NULL,
  padding INT NOT NULL DEFAULT 6,
  next_number BIGINT NOT NULL DEFAULT 1,
  PRIMARY KEY (company_id, txn_type)
);
GRANT SELECT, INSERT, UPDATE ON public.stock_doc_series TO authenticated;
GRANT ALL ON public.stock_doc_series TO service_role;
ALTER TABLE public.stock_doc_series ENABLE ROW LEVEL SECURITY;
CREATE POLICY sds_read ON public.stock_doc_series FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY sds_write ON public.stock_doc_series FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin']::app_role[]));

-- Stock Transactions
CREATE TABLE IF NOT EXISTS public.stock_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  warehouse_id UUID NOT NULL REFERENCES public.warehouses(id) ON DELETE RESTRICT,
  dest_warehouse_id UUID REFERENCES public.warehouses(id) ON DELETE RESTRICT,
  doc_no TEXT NOT NULL,
  txn_type public.stock_txn_type NOT NULL,
  txn_date DATE NOT NULL DEFAULT CURRENT_DATE,
  reference_module TEXT,
  reference_id UUID,
  status public.stock_txn_status NOT NULL DEFAULT 'draft',
  notes TEXT,
  posted_at TIMESTAMPTZ,
  posted_by UUID,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (company_id, doc_no)
);
CREATE INDEX IF NOT EXISTS st_type_idx ON public.stock_transactions (company_id, txn_type, txn_date DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stock_transactions TO authenticated;
GRANT ALL ON public.stock_transactions TO service_role;
ALTER TABLE public.stock_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY st_read ON public.stock_transactions FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY st_write ON public.stock_transactions FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]));
CREATE TRIGGER set_updated_at_st BEFORE UPDATE ON public.stock_transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.stock_transaction_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  txn_id UUID NOT NULL REFERENCES public.stock_transactions(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  line_no INT NOT NULL DEFAULT 1,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  batch_id UUID REFERENCES public.inventory_batches(id) ON DELETE SET NULL,
  serial_id UUID REFERENCES public.inventory_serials(id) ON DELETE SET NULL,
  location_id UUID REFERENCES public.warehouse_locations(id) ON DELETE SET NULL,
  quantity NUMERIC(20,4) NOT NULL CHECK (quantity > 0),
  unit_cost NUMERIC(20,6) NOT NULL DEFAULT 0,
  total_cost NUMERIC(20,6) NOT NULL DEFAULT 0,
  notes TEXT
);
CREATE INDEX IF NOT EXISTS stl_txn_idx ON public.stock_transaction_lines (txn_id);
CREATE INDEX IF NOT EXISTS stl_product_idx ON public.stock_transaction_lines (company_id, product_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stock_transaction_lines TO authenticated;
GRANT ALL ON public.stock_transaction_lines TO service_role;
ALTER TABLE public.stock_transaction_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY stl_read ON public.stock_transaction_lines FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY stl_write ON public.stock_transaction_lines FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]));

-- Reservations
CREATE TABLE IF NOT EXISTS public.stock_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  warehouse_id UUID NOT NULL REFERENCES public.warehouses(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
  quantity NUMERIC(20,4) NOT NULL CHECK (quantity > 0),
  reference_module TEXT,
  reference_id UUID,
  status public.stock_reservation_status NOT NULL DEFAULT 'active',
  expires_at TIMESTAMPTZ,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stock_reservations TO authenticated;
GRANT ALL ON public.stock_reservations TO service_role;
ALTER TABLE public.stock_reservations ENABLE ROW LEVEL SECURITY;
CREATE POLICY sr_read ON public.stock_reservations FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY sr_write ON public.stock_reservations FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]));
CREATE TRIGGER set_updated_at_sr BEFORE UPDATE ON public.stock_reservations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Stock Counts
CREATE TABLE IF NOT EXISTS public.stock_counts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  warehouse_id UUID NOT NULL REFERENCES public.warehouses(id) ON DELETE CASCADE,
  doc_no TEXT NOT NULL,
  count_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status public.stock_count_status NOT NULL DEFAULT 'draft',
  notes TEXT,
  posted_txn_id UUID REFERENCES public.stock_transactions(id) ON DELETE SET NULL,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (company_id, doc_no)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stock_counts TO authenticated;
GRANT ALL ON public.stock_counts TO service_role;
ALTER TABLE public.stock_counts ENABLE ROW LEVEL SECURITY;
CREATE POLICY sc_read ON public.stock_counts FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY sc_write ON public.stock_counts FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]));
CREATE TRIGGER set_updated_at_sc BEFORE UPDATE ON public.stock_counts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.stock_count_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  count_id UUID NOT NULL REFERENCES public.stock_counts(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  batch_id UUID REFERENCES public.inventory_batches(id) ON DELETE SET NULL,
  location_id UUID REFERENCES public.warehouse_locations(id) ON DELETE SET NULL,
  expected_qty NUMERIC(20,4) NOT NULL DEFAULT 0,
  counted_qty NUMERIC(20,4) NOT NULL DEFAULT 0,
  variance NUMERIC(20,4) GENERATED ALWAYS AS (counted_qty - expected_qty) STORED,
  notes TEXT
);
CREATE INDEX IF NOT EXISTS sci_count_idx ON public.stock_count_items (count_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stock_count_items TO authenticated;
GRANT ALL ON public.stock_count_items TO service_role;
ALTER TABLE public.stock_count_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY sci_read ON public.stock_count_items FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY sci_write ON public.stock_count_items FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]));

-- Alerts
CREATE TABLE IF NOT EXISTS public.stock_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  warehouse_id UUID REFERENCES public.warehouses(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
  batch_id UUID REFERENCES public.inventory_batches(id) ON DELETE SET NULL,
  alert_type public.stock_alert_type NOT NULL,
  current_qty NUMERIC(20,4),
  threshold NUMERIC(20,4),
  message TEXT,
  status public.stock_alert_status NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS sa_open_idx ON public.stock_alerts (company_id, status) WHERE status = 'open';
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stock_alerts TO authenticated;
GRANT ALL ON public.stock_alerts TO service_role;
ALTER TABLE public.stock_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY sa_read ON public.stock_alerts FOR SELECT USING (is_company_member(auth.uid(), company_id));
CREATE POLICY sa_write ON public.stock_alerts FOR ALL
  USING (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]))
  WITH CHECK (has_company_role(auth.uid(), company_id, VARIADIC ARRAY['owner','admin','accountant','warehouse_manager','inventory_clerk']::app_role[]));

-- Functions
CREATE OR REPLACE FUNCTION public.next_stock_doc_no(_company UUID, _type public.stock_txn_type)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_prefix TEXT; v_pad INT; v_next BIGINT; v_default TEXT;
BEGIN
  v_default := CASE _type
    WHEN 'opening' THEN 'OP' WHEN 'purchase_receipt' THEN 'GRN' WHEN 'purchase_return' THEN 'PRT'
    WHEN 'sales_issue' THEN 'DO' WHEN 'sales_return' THEN 'SRT'
    WHEN 'transfer_out' THEN 'TRF' WHEN 'transfer_in' THEN 'TRF'
    WHEN 'adjustment' THEN 'ADJ' WHEN 'count' THEN 'CNT'
    WHEN 'damaged' THEN 'DMG' WHEN 'lost' THEN 'LST' WHEN 'expired' THEN 'EXP'
    WHEN 'production_consumption' THEN 'PRC' WHEN 'production_output' THEN 'PRO'
    ELSE 'STK' END;
  INSERT INTO public.stock_doc_series (company_id, txn_type, prefix, next_number)
    VALUES (_company, _type, v_default, 1)
    ON CONFLICT (company_id, txn_type) DO NOTHING;
  UPDATE public.stock_doc_series
    SET next_number = next_number + 1
    WHERE company_id = _company AND txn_type = _type
    RETURNING prefix, padding, next_number - 1 INTO v_prefix, v_pad, v_next;
  RETURN v_prefix || '-' || lpad(v_next::text, v_pad, '0');
END $$;

CREATE OR REPLACE FUNCTION public.stock_txn_direction(_type public.stock_txn_type)
RETURNS INT LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE _type
    WHEN 'opening' THEN 1 WHEN 'purchase_receipt' THEN 1 WHEN 'sales_return' THEN 1
    WHEN 'transfer_in' THEN 1 WHEN 'production_output' THEN 1
    WHEN 'purchase_return' THEN -1 WHEN 'sales_issue' THEN -1 WHEN 'transfer_out' THEN -1
    WHEN 'damaged' THEN -1 WHEN 'lost' THEN -1 WHEN 'expired' THEN -1
    WHEN 'production_consumption' THEN -1
    WHEN 'adjustment' THEN 1 WHEN 'count' THEN 1 ELSE 0 END
$$;

CREATE OR REPLACE FUNCTION public.post_stock_transaction(_txn_id UUID)
RETURNS public.stock_transactions LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_txn public.stock_transactions; v_method public.valuation_method; v_allow_neg BOOLEAN;
  v_line RECORD; v_dir INT; v_bal public.inventory_balances%ROWTYPE;
  v_layer RECORD; v_take NUMERIC(20,4); v_remaining NUMERIC(20,4); v_cost_out NUMERIC(20,6);
  v_wh UUID;
BEGIN
  SELECT * INTO v_txn FROM public.stock_transactions WHERE id = _txn_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Stock transaction not found'; END IF;
  IF v_txn.status <> 'draft' THEN RAISE EXCEPTION 'Only draft transactions can be posted (current: %)', v_txn.status; END IF;
  IF NOT public.has_company_role(auth.uid(), v_txn.company_id,
      'owner','admin','accountant','warehouse_manager','inventory_clerk') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  SELECT valuation_method, allow_negative_stock INTO v_method, v_allow_neg
    FROM public.inventory_settings WHERE company_id = v_txn.company_id;
  IF v_method IS NULL THEN v_method := 'wac'; v_allow_neg := false; END IF;

  v_dir := public.stock_txn_direction(v_txn.txn_type);
  IF v_txn.txn_type = 'transfer_out' AND v_txn.dest_warehouse_id IS NULL THEN
    RAISE EXCEPTION 'Transfer requires dest_warehouse_id';
  END IF;

  FOR v_line IN SELECT * FROM public.stock_transaction_lines WHERE txn_id = _txn_id ORDER BY line_no LOOP
    IF v_dir = -1 OR v_txn.txn_type = 'transfer_out' THEN
      v_wh := v_txn.warehouse_id;
      SELECT * INTO v_bal FROM public.inventory_balances
        WHERE company_id = v_txn.company_id AND warehouse_id = v_wh
          AND product_id = v_line.product_id
          AND variant_id IS NOT DISTINCT FROM v_line.variant_id
          AND batch_id IS NOT DISTINCT FROM v_line.batch_id
        FOR UPDATE;
      IF NOT FOUND THEN
        IF NOT v_allow_neg THEN RAISE EXCEPTION 'Insufficient stock for product % in warehouse %', v_line.product_id, v_wh; END IF;
        INSERT INTO public.inventory_balances(company_id,warehouse_id,location_id,product_id,variant_id,batch_id,qty_on_hand,avg_cost)
          VALUES (v_txn.company_id,v_wh,v_line.location_id,v_line.product_id,v_line.variant_id,v_line.batch_id,0,0)
          RETURNING * INTO v_bal;
      END IF;
      IF NOT v_allow_neg AND v_bal.qty_on_hand < v_line.quantity THEN
        RAISE EXCEPTION 'Insufficient stock (have %, need %) for product %', v_bal.qty_on_hand, v_line.quantity, v_line.product_id;
      END IF;

      IF v_method = 'fifo' THEN
        v_remaining := v_line.quantity; v_cost_out := 0;
        FOR v_layer IN
          SELECT * FROM public.inventory_cost_layers
           WHERE company_id = v_txn.company_id AND warehouse_id = v_wh
             AND product_id = v_line.product_id
             AND variant_id IS NOT DISTINCT FROM v_line.variant_id
             AND qty_remaining > 0
           ORDER BY created_at ASC, id ASC FOR UPDATE
        LOOP
          EXIT WHEN v_remaining <= 0;
          v_take := LEAST(v_layer.qty_remaining, v_remaining);
          v_cost_out := v_cost_out + v_take * v_layer.unit_cost;
          UPDATE public.inventory_cost_layers SET qty_remaining = qty_remaining - v_take WHERE id = v_layer.id;
          v_remaining := v_remaining - v_take;
        END LOOP;
        IF v_remaining > 0 THEN
          v_cost_out := v_cost_out + v_remaining * v_bal.avg_cost;
        END IF;
        UPDATE public.stock_transaction_lines
          SET unit_cost = CASE WHEN v_line.quantity>0 THEN v_cost_out/v_line.quantity ELSE 0 END,
              total_cost = v_cost_out WHERE id = v_line.id;
      ELSE
        v_cost_out := v_bal.avg_cost * v_line.quantity;
        UPDATE public.stock_transaction_lines
          SET unit_cost = v_bal.avg_cost, total_cost = v_cost_out WHERE id = v_line.id;
      END IF;

      UPDATE public.inventory_balances
        SET qty_on_hand = qty_on_hand - v_line.quantity,
            qty_damaged = qty_damaged + CASE WHEN v_txn.txn_type='damaged' THEN v_line.quantity ELSE 0 END,
            qty_expired = qty_expired + CASE WHEN v_txn.txn_type='expired' THEN v_line.quantity ELSE 0 END,
            last_movement_at = now(), updated_at = now()
        WHERE id = v_bal.id;
    END IF;

    IF v_dir = 1 OR v_txn.txn_type = 'transfer_out' THEN
      v_wh := CASE WHEN v_txn.txn_type = 'transfer_out' THEN v_txn.dest_warehouse_id ELSE v_txn.warehouse_id END;
      SELECT * INTO v_bal FROM public.inventory_balances
        WHERE company_id = v_txn.company_id AND warehouse_id = v_wh
          AND product_id = v_line.product_id
          AND variant_id IS NOT DISTINCT FROM v_line.variant_id
          AND batch_id IS NOT DISTINCT FROM v_line.batch_id
        FOR UPDATE;
      IF NOT FOUND THEN
        INSERT INTO public.inventory_balances(company_id,warehouse_id,location_id,product_id,variant_id,batch_id,qty_on_hand,avg_cost)
          VALUES (v_txn.company_id,v_wh,v_line.location_id,v_line.product_id,v_line.variant_id,v_line.batch_id,0,0)
          RETURNING * INTO v_bal;
      END IF;

      UPDATE public.inventory_balances
        SET avg_cost = CASE WHEN (qty_on_hand + v_line.quantity) > 0
                            THEN (qty_on_hand * avg_cost + v_line.quantity * v_line.unit_cost) / (qty_on_hand + v_line.quantity)
                            ELSE v_line.unit_cost END,
            qty_on_hand = qty_on_hand + v_line.quantity,
            last_movement_at = now(), updated_at = now()
        WHERE id = v_bal.id;

      IF v_method = 'fifo' THEN
        INSERT INTO public.inventory_cost_layers(company_id,warehouse_id,product_id,variant_id,batch_id,qty_remaining,unit_cost,source_txn_line_id)
          VALUES (v_txn.company_id,v_wh,v_line.product_id,v_line.variant_id,v_line.batch_id,v_line.quantity,v_line.unit_cost,v_line.id);
      END IF;

      UPDATE public.stock_transaction_lines
        SET total_cost = v_line.quantity * v_line.unit_cost WHERE id = v_line.id;
    END IF;
  END LOOP;

  UPDATE public.stock_transactions
     SET status = 'posted', posted_at = now(), posted_by = auth.uid()
     WHERE id = _txn_id RETURNING * INTO v_txn;
  RETURN v_txn;
END $$;

CREATE OR REPLACE FUNCTION public.void_stock_transaction(_txn_id UUID, _reason TEXT)
RETURNS public.stock_transactions LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_src public.stock_transactions; v_new public.stock_transactions; v_line RECORD;
        v_new_type public.stock_txn_type; v_new_wh UUID; v_new_dest UUID;
BEGIN
  SELECT * INTO v_src FROM public.stock_transactions WHERE id = _txn_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Not found'; END IF;
  IF v_src.status <> 'posted' THEN RAISE EXCEPTION 'Only posted transactions can be voided'; END IF;

  v_new_type := CASE v_src.txn_type
    WHEN 'opening' THEN 'adjustment'::stock_txn_type
    WHEN 'purchase_receipt' THEN 'purchase_return'::stock_txn_type
    WHEN 'purchase_return' THEN 'purchase_receipt'::stock_txn_type
    WHEN 'sales_issue' THEN 'sales_return'::stock_txn_type
    WHEN 'sales_return' THEN 'sales_issue'::stock_txn_type
    WHEN 'transfer_out' THEN 'transfer_out'::stock_txn_type
    ELSE 'adjustment'::stock_txn_type END;

  v_new_wh := CASE WHEN v_src.txn_type='transfer_out' THEN v_src.dest_warehouse_id ELSE v_src.warehouse_id END;
  v_new_dest := CASE WHEN v_src.txn_type='transfer_out' THEN v_src.warehouse_id ELSE NULL END;

  INSERT INTO public.stock_transactions(company_id,branch_id,warehouse_id,dest_warehouse_id,doc_no,txn_type,txn_date,reference_module,reference_id,status,notes,created_by)
    VALUES (v_src.company_id,v_src.branch_id,v_new_wh,v_new_dest,
            public.next_stock_doc_no(v_src.company_id, v_new_type),
            v_new_type, CURRENT_DATE, 'reversal', v_src.id, 'draft',
            COALESCE(_reason, 'Reversal of ' || v_src.doc_no), auth.uid())
    RETURNING * INTO v_new;

  FOR v_line IN SELECT * FROM public.stock_transaction_lines WHERE txn_id = _txn_id LOOP
    INSERT INTO public.stock_transaction_lines(txn_id,company_id,line_no,product_id,variant_id,batch_id,location_id,quantity,unit_cost,notes)
      VALUES (v_new.id, v_src.company_id, v_line.line_no, v_line.product_id, v_line.variant_id, v_line.batch_id,
              v_line.location_id, v_line.quantity, v_line.unit_cost, 'Reversal');
  END LOOP;

  PERFORM public.post_stock_transaction(v_new.id);
  UPDATE public.stock_transactions SET status = 'cancelled' WHERE id = v_src.id;
  RETURN v_new;
END $$;

CREATE OR REPLACE FUNCTION public.reserve_stock(_company UUID, _warehouse UUID, _product UUID, _variant UUID, _qty NUMERIC, _ref_module TEXT, _ref_id UUID)
RETURNS public.stock_reservations LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_avail NUMERIC; v_res public.stock_reservations;
BEGIN
  IF NOT public.has_company_role(auth.uid(), _company,
      'owner','admin','accountant','warehouse_manager','inventory_clerk') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  SELECT COALESCE(SUM(qty_on_hand - qty_reserved),0) INTO v_avail
    FROM public.inventory_balances
    WHERE company_id=_company AND warehouse_id=_warehouse AND product_id=_product
      AND variant_id IS NOT DISTINCT FROM _variant;
  IF v_avail < _qty THEN RAISE EXCEPTION 'Insufficient available stock (%, need %)', v_avail, _qty; END IF;

  INSERT INTO public.stock_reservations(company_id,warehouse_id,product_id,variant_id,quantity,reference_module,reference_id,created_by)
    VALUES (_company,_warehouse,_product,_variant,_qty,_ref_module,_ref_id,auth.uid())
    RETURNING * INTO v_res;

  UPDATE public.inventory_balances SET qty_reserved = qty_reserved + _qty
    WHERE company_id=_company AND warehouse_id=_warehouse AND product_id=_product
      AND variant_id IS NOT DISTINCT FROM _variant;
  RETURN v_res;
END $$;

CREATE OR REPLACE FUNCTION public.release_reservation(_reservation UUID)
RETURNS public.stock_reservations LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_res public.stock_reservations;
BEGIN
  SELECT * INTO v_res FROM public.stock_reservations WHERE id=_reservation FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Reservation not found'; END IF;
  IF v_res.status <> 'active' THEN RETURN v_res; END IF;
  IF NOT public.has_company_role(auth.uid(), v_res.company_id,
      'owner','admin','accountant','warehouse_manager','inventory_clerk') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  UPDATE public.inventory_balances SET qty_reserved = GREATEST(0, qty_reserved - v_res.quantity)
    WHERE company_id=v_res.company_id AND warehouse_id=v_res.warehouse_id AND product_id=v_res.product_id
      AND variant_id IS NOT DISTINCT FROM v_res.variant_id;
  UPDATE public.stock_reservations SET status='released', updated_at=now() WHERE id=_reservation RETURNING * INTO v_res;
  RETURN v_res;
END $$;

CREATE OR REPLACE FUNCTION public.recompute_low_stock_alerts(_company UUID)
RETURNS INT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_count INT := 0;
BEGIN
  IF NOT public.is_company_member(auth.uid(), _company) THEN RAISE EXCEPTION 'Forbidden'; END IF;

  UPDATE public.stock_alerts a SET status='resolved', resolved_at=now()
   WHERE a.company_id=_company AND a.status='open'
     AND a.alert_type IN ('low_stock','out_of_stock')
     AND NOT EXISTS (
       SELECT 1 FROM public.products p
       LEFT JOIN (SELECT product_id, SUM(qty_on_hand) qty FROM public.inventory_balances WHERE company_id=_company GROUP BY 1) b ON b.product_id=p.id
       WHERE p.id=a.product_id AND p.company_id=_company
         AND (COALESCE(b.qty,0) <= COALESCE(p.min_stock,0) OR COALESCE(b.qty,0)<=0)
     );

  INSERT INTO public.stock_alerts(company_id, product_id, alert_type, current_qty, threshold, message)
  SELECT _company, p.id,
         CASE WHEN COALESCE(b.qty,0) <= 0 THEN 'out_of_stock'::stock_alert_type ELSE 'low_stock'::stock_alert_type END,
         COALESCE(b.qty,0), p.min_stock,
         p.name || ': ' || COALESCE(b.qty,0)::text || ' on hand'
  FROM public.products p
  LEFT JOIN (SELECT product_id, SUM(qty_on_hand) qty FROM public.inventory_balances WHERE company_id=_company GROUP BY 1) b ON b.product_id=p.id
  WHERE p.company_id=_company AND p.track_inventory=true AND p.deleted_at IS NULL
    AND (COALESCE(b.qty,0) <= COALESCE(p.min_stock,0) OR COALESCE(b.qty,0) <= 0)
    AND COALESCE(p.min_stock,0) > 0
    AND NOT EXISTS (SELECT 1 FROM public.stock_alerts sa WHERE sa.company_id=_company AND sa.product_id=p.id
                    AND sa.status='open' AND sa.alert_type IN ('low_stock','out_of_stock'));
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END $$;
