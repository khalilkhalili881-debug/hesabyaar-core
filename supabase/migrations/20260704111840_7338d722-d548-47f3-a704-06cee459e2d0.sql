
-- ============================================================================
-- Pricing, Discount & Tax Engine
-- ============================================================================

CREATE TYPE public.price_rule_type AS ENUM (
  'fixed', 'markup_percent', 'markdown_percent', 'cost_plus_margin',
  'min_price', 'max_price', 'quantity_break', 'time_based',
  'customer_specific', 'branch_specific', 'warehouse_specific'
);

CREATE TYPE public.discount_scope AS ENUM (
  'line', 'invoice', 'product', 'category', 'brand',
  'customer', 'supplier', 'seasonal', 'loyalty', 'coupon'
);

CREATE TYPE public.discount_calc AS ENUM ('percent', 'amount', 'buy_x_get_y', 'free_item', 'tier');

CREATE TYPE public.promotion_kind AS ENUM ('automatic', 'manual', 'coupon');

CREATE TYPE public.promotion_status AS ENUM ('draft', 'scheduled', 'active', 'paused', 'expired', 'archived');

CREATE TYPE public.coupon_scope AS ENUM ('single_use', 'multi_use', 'per_customer');

CREATE TYPE public.tax_kind AS ENUM (
  'vat', 'gst', 'sales', 'purchase', 'service', 'excise', 'withholding', 'custom'
);

CREATE TYPE public.tax_direction AS ENUM ('inclusive', 'exclusive');

CREATE TYPE public.jurisdiction_level AS ENUM ('country', 'state', 'city', 'zone', 'custom');

CREATE TYPE public.price_approval_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');

-- ---------------------------------------------------------------------------
-- PRICE LIST ITEMS  (product prices per price list, with quantity tiers)
-- ---------------------------------------------------------------------------
CREATE TABLE public.price_list_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  price_list_id UUID NOT NULL REFERENCES public.price_lists(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
  min_qty NUMERIC(20,4) NOT NULL DEFAULT 1,
  max_qty NUMERIC(20,4),
  price NUMERIC(20,4) NOT NULL,
  discount_percent NUMERIC(9,4) NOT NULL DEFAULT 0,
  currency_code TEXT,
  effective_from DATE,
  effective_to DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID
);
CREATE INDEX idx_pli_lookup ON public.price_list_items (company_id, price_list_id, product_id, variant_id);
CREATE INDEX idx_pli_effective ON public.price_list_items (company_id, effective_from, effective_to);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.price_list_items TO authenticated;
GRANT ALL ON public.price_list_items TO service_role;
ALTER TABLE public.price_list_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY pli_read ON public.price_list_items FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY pli_write ON public.price_list_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));

-- ---------------------------------------------------------------------------
-- CUSTOMER / SUPPLIER PRICE LIST ASSIGNMENTS
-- ---------------------------------------------------------------------------
CREATE TABLE public.customer_price_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.business_partners(id) ON DELETE CASCADE,
  price_list_id UUID NOT NULL REFERENCES public.price_lists(id) ON DELETE CASCADE,
  priority INTEGER NOT NULL DEFAULT 100,
  effective_from DATE,
  effective_to DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  UNIQUE (partner_id, price_list_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_price_lists TO authenticated;
GRANT ALL ON public.customer_price_lists TO service_role;
ALTER TABLE public.customer_price_lists ENABLE ROW LEVEL SECURITY;
CREATE POLICY cpl_read ON public.customer_price_lists FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY cpl_write ON public.customer_price_lists FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));

CREATE TABLE public.supplier_price_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.business_partners(id) ON DELETE CASCADE,
  price_list_id UUID NOT NULL REFERENCES public.price_lists(id) ON DELETE CASCADE,
  priority INTEGER NOT NULL DEFAULT 100,
  effective_from DATE,
  effective_to DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  UNIQUE (partner_id, price_list_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.supplier_price_lists TO authenticated;
GRANT ALL ON public.supplier_price_lists TO service_role;
ALTER TABLE public.supplier_price_lists ENABLE ROW LEVEL SECURITY;
CREATE POLICY spl_read ON public.supplier_price_lists FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY spl_write ON public.supplier_price_lists FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));

-- ---------------------------------------------------------------------------
-- PRICE RULES
-- ---------------------------------------------------------------------------
CREATE TABLE public.price_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  rule_type public.price_rule_type NOT NULL,
  price_list_id UUID REFERENCES public.price_lists(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.product_categories(id) ON DELETE CASCADE,
  brand_id UUID REFERENCES public.brands(id) ON DELETE CASCADE,
  partner_id UUID REFERENCES public.business_partners(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE CASCADE,
  warehouse_id UUID REFERENCES public.warehouses(id) ON DELETE CASCADE,
  value NUMERIC(20,6) NOT NULL DEFAULT 0,
  min_qty NUMERIC(20,4),
  max_qty NUMERIC(20,4),
  min_price NUMERIC(20,4),
  max_price NUMERIC(20,4),
  priority INTEGER NOT NULL DEFAULT 100,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  currency_code TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  UNIQUE (company_id, code)
);
CREATE INDEX idx_pr_lookup ON public.price_rules (company_id, is_active, priority);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.price_rules TO authenticated;
GRANT ALL ON public.price_rules TO service_role;
ALTER TABLE public.price_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY prr_read ON public.price_rules FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY prr_write ON public.price_rules FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));

-- ---------------------------------------------------------------------------
-- PRICE HISTORY  (immutable audit trail)
-- ---------------------------------------------------------------------------
CREATE TABLE public.price_change_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  entity TEXT NOT NULL,          -- 'product' | 'price_list_item' | 'price_rule'
  entity_id UUID NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  price_list_id UUID REFERENCES public.price_lists(id) ON DELETE SET NULL,
  field TEXT NOT NULL,           -- e.g. 'retail_price'
  old_value NUMERIC(20,6),
  new_value NUMERIC(20,6),
  currency_code TEXT,
  reason TEXT,
  effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
  approval_id UUID,
  changed_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pch_entity ON public.price_change_history (company_id, entity, entity_id, created_at DESC);
GRANT SELECT, INSERT ON public.price_change_history TO authenticated;
GRANT ALL ON public.price_change_history TO service_role;
ALTER TABLE public.price_change_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY pch_read ON public.price_change_history FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY pch_insert ON public.price_change_history FOR INSERT TO authenticated
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));

-- ---------------------------------------------------------------------------
-- PRICE APPROVALS
-- ---------------------------------------------------------------------------
CREATE TABLE public.price_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  entity TEXT NOT NULL,
  entity_id UUID NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  price_list_id UUID REFERENCES public.price_lists(id) ON DELETE SET NULL,
  field TEXT NOT NULL,
  old_value NUMERIC(20,6),
  new_value NUMERIC(20,6) NOT NULL,
  change_percent NUMERIC(9,4),
  reason TEXT,
  status public.price_approval_status NOT NULL DEFAULT 'pending',
  requested_by UUID,
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  review_notes TEXT,
  effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pa_status ON public.price_approvals (company_id, status, created_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.price_approvals TO authenticated;
GRANT ALL ON public.price_approvals TO service_role;
ALTER TABLE public.price_approvals ENABLE ROW LEVEL SECURITY;
CREATE POLICY pa_read ON public.price_approvals FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY pa_write ON public.price_approvals FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));

-- ---------------------------------------------------------------------------
-- PROMOTIONS & CAMPAIGNS
-- ---------------------------------------------------------------------------
CREATE TABLE public.discount_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  budget NUMERIC(20,4),
  is_active BOOLEAN NOT NULL DEFAULT true,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  UNIQUE (company_id, code)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.discount_campaigns TO authenticated;
GRANT ALL ON public.discount_campaigns TO service_role;
ALTER TABLE public.discount_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY dc_read ON public.discount_campaigns FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY dc_write ON public.discount_campaigns FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));

CREATE TABLE public.promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.discount_campaigns(id) ON DELETE SET NULL,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  kind public.promotion_kind NOT NULL DEFAULT 'automatic',
  status public.promotion_status NOT NULL DEFAULT 'draft',
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  priority INTEGER NOT NULL DEFAULT 100,
  stackable BOOLEAN NOT NULL DEFAULT false,
  requires_coupon BOOLEAN NOT NULL DEFAULT false,
  applies_to_channel TEXT,     -- 'pos'|'online'|'wholesale'|'all'
  usage_limit INTEGER,
  usage_count INTEGER NOT NULL DEFAULT 0,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  UNIQUE (company_id, code)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.promotions TO authenticated;
GRANT ALL ON public.promotions TO service_role;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
CREATE POLICY pm_read ON public.promotions FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY pm_write ON public.promotions FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));

-- ---------------------------------------------------------------------------
-- DISCOUNT RULES
-- ---------------------------------------------------------------------------
CREATE TABLE public.discount_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  promotion_id UUID REFERENCES public.promotions(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  scope public.discount_scope NOT NULL,
  calc public.discount_calc NOT NULL,
  value NUMERIC(20,6) NOT NULL DEFAULT 0,
  min_qty NUMERIC(20,4),
  min_amount NUMERIC(20,4),
  max_amount NUMERIC(20,4),
  buy_qty NUMERIC(20,4),
  get_qty NUMERIC(20,4),
  free_product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.product_categories(id) ON DELETE CASCADE,
  brand_id UUID REFERENCES public.brands(id) ON DELETE CASCADE,
  partner_id UUID REFERENCES public.business_partners(id) ON DELETE CASCADE,
  customer_category_id UUID REFERENCES public.customer_categories(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE CASCADE,
  priority INTEGER NOT NULL DEFAULT 100,
  stackable BOOLEAN NOT NULL DEFAULT false,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  UNIQUE (company_id, code)
);
CREATE INDEX idx_dr_lookup ON public.discount_rules (company_id, is_active, priority);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.discount_rules TO authenticated;
GRANT ALL ON public.discount_rules TO service_role;
ALTER TABLE public.discount_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY dr_read ON public.discount_rules FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY dr_write ON public.discount_rules FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));

-- ---------------------------------------------------------------------------
-- COUPONS
-- ---------------------------------------------------------------------------
CREATE TABLE public.coupon_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  promotion_id UUID REFERENCES public.promotions(id) ON DELETE SET NULL,
  code TEXT NOT NULL,
  scope public.coupon_scope NOT NULL DEFAULT 'multi_use',
  usage_limit INTEGER,
  usage_count INTEGER NOT NULL DEFAULT 0,
  per_customer_limit INTEGER,
  partner_id UUID REFERENCES public.business_partners(id) ON DELETE SET NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  min_amount NUMERIC(20,4),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  UNIQUE (company_id, code)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.coupon_codes TO authenticated;
GRANT ALL ON public.coupon_codes TO service_role;
ALTER TABLE public.coupon_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY cc_read ON public.coupon_codes FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY cc_write ON public.coupon_codes FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager'));

CREATE TABLE public.coupon_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  coupon_id UUID NOT NULL REFERENCES public.coupon_codes(id) ON DELETE CASCADE,
  partner_id UUID REFERENCES public.business_partners(id) ON DELETE SET NULL,
  reference_module TEXT,
  reference_id UUID,
  discount_amount NUMERIC(20,4),
  currency_code TEXT,
  used_by UUID,
  used_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cu_coupon ON public.coupon_usage (company_id, coupon_id, used_at DESC);
GRANT SELECT, INSERT ON public.coupon_usage TO authenticated;
GRANT ALL ON public.coupon_usage TO service_role;
ALTER TABLE public.coupon_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY cu_read ON public.coupon_usage FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY cu_insert ON public.coupon_usage FOR INSERT TO authenticated
  WITH CHECK (public.is_company_member(auth.uid(), company_id));

-- ---------------------------------------------------------------------------
-- TAX GROUPS / JURISDICTIONS / EXEMPTIONS
-- ---------------------------------------------------------------------------
CREATE TABLE public.tax_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  tax_kind public.tax_kind NOT NULL DEFAULT 'vat',
  direction public.tax_direction NOT NULL DEFAULT 'exclusive',
  is_compound BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  UNIQUE (company_id, code)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tax_groups TO authenticated;
GRANT ALL ON public.tax_groups TO service_role;
ALTER TABLE public.tax_groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY tg_read ON public.tax_groups FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY tg_write ON public.tax_groups FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

CREATE TABLE public.tax_group_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  tax_group_id UUID NOT NULL REFERENCES public.tax_groups(id) ON DELETE CASCADE,
  tax_rate_id UUID NOT NULL REFERENCES public.tax_rates(id) ON DELETE CASCADE,
  sequence INTEGER NOT NULL DEFAULT 1,
  UNIQUE (tax_group_id, tax_rate_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tax_group_rates TO authenticated;
GRANT ALL ON public.tax_group_rates TO service_role;
ALTER TABLE public.tax_group_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY tgr_read ON public.tax_group_rates FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY tgr_write ON public.tax_group_rates FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

CREATE TABLE public.tax_jurisdictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  level public.jurisdiction_level NOT NULL DEFAULT 'country',
  country_id UUID REFERENCES public.countries(id) ON DELETE SET NULL,
  state_id UUID REFERENCES public.states(id) ON DELETE SET NULL,
  city_id UUID REFERENCES public.cities(id) ON DELETE SET NULL,
  postal_code_pattern TEXT,
  tax_group_id UUID REFERENCES public.tax_groups(id) ON DELETE SET NULL,
  priority INTEGER NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID,
  UNIQUE (company_id, code)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tax_jurisdictions TO authenticated;
GRANT ALL ON public.tax_jurisdictions TO service_role;
ALTER TABLE public.tax_jurisdictions ENABLE ROW LEVEL SECURITY;
CREATE POLICY tj_read ON public.tax_jurisdictions FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY tj_write ON public.tax_jurisdictions FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

CREATE TABLE public.tax_exemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  partner_id UUID REFERENCES public.business_partners(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.product_categories(id) ON DELETE CASCADE,
  tax_group_id UUID REFERENCES public.tax_groups(id) ON DELETE CASCADE,
  tax_rate_id UUID REFERENCES public.tax_rates(id) ON DELETE CASCADE,
  certificate_number TEXT,
  reason TEXT,
  starts_at DATE,
  ends_at DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  created_by UUID,
  updated_by UUID
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tax_exemptions TO authenticated;
GRANT ALL ON public.tax_exemptions TO service_role;
ALTER TABLE public.tax_exemptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY te_read ON public.tax_exemptions FOR SELECT TO authenticated
  USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY te_write ON public.tax_exemptions FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant'));

-- ---------------------------------------------------------------------------
-- Pricing setting: approval threshold %
-- ---------------------------------------------------------------------------
ALTER TABLE public.accounting_settings
  ADD COLUMN IF NOT EXISTS price_approval_threshold_pct NUMERIC(9,4) NOT NULL DEFAULT 20;

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
CREATE TRIGGER trg_pli_updated BEFORE UPDATE ON public.price_list_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_cpl_updated BEFORE UPDATE ON public.customer_price_lists
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_spl_updated BEFORE UPDATE ON public.supplier_price_lists
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_pr_updated BEFORE UPDATE ON public.price_rules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_pa_updated BEFORE UPDATE ON public.price_approvals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_dc_updated BEFORE UPDATE ON public.discount_campaigns
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_pm_updated BEFORE UPDATE ON public.promotions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_dr_updated BEFORE UPDATE ON public.discount_rules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_cc_updated BEFORE UPDATE ON public.coupon_codes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_tg_updated BEFORE UPDATE ON public.tax_groups
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_tj_updated BEFORE UPDATE ON public.tax_jurisdictions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_te_updated BEFORE UPDATE ON public.tax_exemptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
