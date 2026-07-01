CREATE EXTENSION IF NOT EXISTS pg_trgm;

DO $$ BEGIN CREATE TYPE public.product_type AS ENUM ('physical','service','digital','bundle','composite','variable'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.product_status AS ENUM ('draft','active','inactive','archived','discontinued'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.barcode_kind AS ENUM ('barcode','qr','internal','supplier','manufacturer','ean13','upc','isbn','other'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.price_tier AS ENUM ('cost','retail','wholesale','dealer','vip','online','seasonal','promotional'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.product_relation_kind AS ENUM ('related','cross_sell','up_sell','accessory','substitute','required_with'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  short_name TEXT,
  description TEXT,
  sku TEXT,
  barcode TEXT,
  qr_code TEXT,
  category_id UUID REFERENCES public.product_categories(id) ON DELETE SET NULL,
  subcategory_id UUID REFERENCES public.product_subcategories(id) ON DELETE SET NULL,
  brand_id UUID REFERENCES public.brands(id) ON DELETE SET NULL,
  manufacturer_id UUID REFERENCES public.manufacturers(id) ON DELETE SET NULL,
  unit_id UUID REFERENCES public.units_of_measure(id) ON DELETE SET NULL,
  tax_category_id UUID REFERENCES public.tax_categories(id) ON DELETE SET NULL,
  tax_rate_id UUID REFERENCES public.tax_rates(id) ON DELETE SET NULL,
  product_type public.product_type NOT NULL DEFAULT 'physical',
  status public.product_status NOT NULL DEFAULT 'draft',
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_sellable BOOLEAN NOT NULL DEFAULT true,
  is_purchasable BOOLEAN NOT NULL DEFAULT true,
  track_inventory BOOLEAN NOT NULL DEFAULT true,
  cost_price NUMERIC(20,4) NOT NULL DEFAULT 0,
  retail_price NUMERIC(20,4) NOT NULL DEFAULT 0,
  wholesale_price NUMERIC(20,4),
  dealer_price NUMERIC(20,4),
  vip_price NUMERIC(20,4),
  online_price NUMERIC(20,4),
  currency_code TEXT,
  weight NUMERIC(20,4),
  weight_unit TEXT,
  length NUMERIC(20,4),
  width NUMERIC(20,4),
  height NUMERIC(20,4),
  dimension_unit TEXT,
  hs_code TEXT,
  country_of_origin TEXT,
  min_stock NUMERIC(20,4),
  max_stock NUMERIC(20,4),
  reorder_level NUMERIC(20,4),
  primary_image_url TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX products_company_sku_uk ON public.products(company_id, lower(sku)) WHERE sku IS NOT NULL AND deleted_at IS NULL;
CREATE UNIQUE INDEX products_company_barcode_uk ON public.products(company_id, barcode) WHERE barcode IS NOT NULL AND deleted_at IS NULL;
CREATE INDEX products_company_status_idx ON public.products(company_id, status) WHERE deleted_at IS NULL;
CREATE INDEX products_name_trgm_idx ON public.products USING gin (name public.gin_trgm_ops);
CREATE INDEX products_tags_idx ON public.products USING gin (tags);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY products_select ON public.products FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY products_write ON public.products FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'));
CREATE TRIGGER products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT,
  barcode TEXT,
  cost_price NUMERIC(20,4) NOT NULL DEFAULT 0,
  selling_price NUMERIC(20,4) NOT NULL DEFAULT 0,
  wholesale_price NUMERIC(20,4),
  weight NUMERIC(20,4),
  length NUMERIC(20,4),
  width NUMERIC(20,4),
  height NUMERIC(20,4),
  image_url TEXT,
  attributes JSONB NOT NULL DEFAULT '{}'::jsonb,
  status public.product_status NOT NULL DEFAULT 'active',
  is_default BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX pv_company_sku_uk ON public.product_variants(company_id, lower(sku)) WHERE sku IS NOT NULL AND deleted_at IS NULL;
CREATE UNIQUE INDEX pv_company_barcode_uk ON public.product_variants(company_id, barcode) WHERE barcode IS NOT NULL AND deleted_at IS NULL;
CREATE INDEX pv_product_idx ON public.product_variants(product_id) WHERE deleted_at IS NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_variants TO authenticated;
GRANT ALL ON public.product_variants TO service_role;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
CREATE POLICY pv_select ON public.product_variants FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY pv_write ON public.product_variants FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'));
CREATE TRIGGER pv_updated_at BEFORE UPDATE ON public.product_variants FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.product_barcodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  kind public.barcode_kind NOT NULL DEFAULT 'barcode',
  is_primary BOOLEAN NOT NULL DEFAULT false,
  supplier_id UUID,
  note TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX pb_company_code_uk ON public.product_barcodes(company_id, code);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_barcodes TO authenticated;
GRANT ALL ON public.product_barcodes TO service_role;
ALTER TABLE public.product_barcodes ENABLE ROW LEVEL SECURITY;
CREATE POLICY pb_select ON public.product_barcodes FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY pb_write ON public.product_barcodes FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'));
CREATE TRIGGER pb_updated_at BEFORE UPDATE ON public.product_barcodes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  alt_text TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX pi_product_idx ON public.product_images(product_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_images TO authenticated;
GRANT ALL ON public.product_images TO service_role;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY pi_select ON public.product_images FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY pi_write ON public.product_images FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'));
CREATE TRIGGER pi_updated_at BEFORE UPDATE ON public.product_images FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.product_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  mime_type TEXT,
  size_bytes BIGINT,
  category TEXT,
  note TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX pd_product_idx ON public.product_documents(product_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_documents TO authenticated;
GRANT ALL ON public.product_documents TO service_role;
ALTER TABLE public.product_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY pd_select ON public.product_documents FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY pd_write ON public.product_documents FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'));
CREATE TRIGGER pd_updated_at BEFORE UPDATE ON public.product_documents FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.product_price_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
  tier public.price_tier NOT NULL,
  price NUMERIC(20,4) NOT NULL,
  old_price NUMERIC(20,4),
  currency_code TEXT,
  effective_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  note TEXT,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX pph_product_tier_idx ON public.product_price_history(product_id, tier, effective_from DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_price_history TO authenticated;
GRANT ALL ON public.product_price_history TO service_role;
ALTER TABLE public.product_price_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY pph_select ON public.product_price_history FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY pph_insert ON public.product_price_history FOR INSERT TO authenticated
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'));

CREATE TABLE public.product_bundle_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  bundle_product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  component_product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  component_variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  quantity NUMERIC(20,4) NOT NULL DEFAULT 1,
  unit_price NUMERIC(20,4),
  is_optional BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pbi_no_self CHECK (bundle_product_id <> component_product_id)
);
CREATE INDEX pbi_bundle_idx ON public.product_bundle_items(bundle_product_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_bundle_items TO authenticated;
GRANT ALL ON public.product_bundle_items TO service_role;
ALTER TABLE public.product_bundle_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY pbi_select ON public.product_bundle_items FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY pbi_write ON public.product_bundle_items FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'));
CREATE TRIGGER pbi_updated_at BEFORE UPDATE ON public.product_bundle_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.product_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  related_product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  kind public.product_relation_kind NOT NULL DEFAULT 'related',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pr_no_self CHECK (product_id <> related_product_id)
);
CREATE UNIQUE INDEX pr_uniq ON public.product_relationships(company_id, product_id, related_product_id, kind);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_relationships TO authenticated;
GRANT ALL ON public.product_relationships TO service_role;
ALTER TABLE public.product_relationships ENABLE ROW LEVEL SECURITY;
CREATE POLICY pr_select ON public.product_relationships FOR SELECT TO authenticated USING (public.is_company_member(auth.uid(), company_id));
CREATE POLICY pr_write ON public.product_relationships FOR ALL TO authenticated
  USING (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'))
  WITH CHECK (public.has_company_role(auth.uid(), company_id, 'owner','admin','accountant','manager','warehouse_manager'));

CREATE TABLE public.favorite_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX fp_uniq ON public.favorite_products(user_id, product_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.favorite_products TO authenticated;
GRANT ALL ON public.favorite_products TO service_role;
ALTER TABLE public.favorite_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY fp_own ON public.favorite_products FOR ALL TO authenticated
  USING (user_id = auth.uid() AND public.is_company_member(auth.uid(), company_id))
  WITH CHECK (user_id = auth.uid() AND public.is_company_member(auth.uid(), company_id));

CREATE TABLE public.recently_viewed_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX rvp_user_idx ON public.recently_viewed_products(user_id, viewed_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recently_viewed_products TO authenticated;
GRANT ALL ON public.recently_viewed_products TO service_role;
ALTER TABLE public.recently_viewed_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY rvp_own ON public.recently_viewed_products FOR ALL TO authenticated
  USING (user_id = auth.uid() AND public.is_company_member(auth.uid(), company_id))
  WITH CHECK (user_id = auth.uid() AND public.is_company_member(auth.uid(), company_id));

CREATE OR REPLACE FUNCTION public.products_track_price_history()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.cost_price IS DISTINCT FROM OLD.cost_price THEN
      INSERT INTO public.product_price_history(company_id, product_id, tier, price, old_price, currency_code, changed_by)
      VALUES (NEW.company_id, NEW.id, 'cost', NEW.cost_price, OLD.cost_price, NEW.currency_code, auth.uid());
    END IF;
    IF NEW.retail_price IS DISTINCT FROM OLD.retail_price THEN
      INSERT INTO public.product_price_history(company_id, product_id, tier, price, old_price, currency_code, changed_by)
      VALUES (NEW.company_id, NEW.id, 'retail', NEW.retail_price, OLD.retail_price, NEW.currency_code, auth.uid());
    END IF;
    IF NEW.wholesale_price IS DISTINCT FROM OLD.wholesale_price THEN
      INSERT INTO public.product_price_history(company_id, product_id, tier, price, old_price, currency_code, changed_by)
      VALUES (NEW.company_id, NEW.id, 'wholesale', COALESCE(NEW.wholesale_price,0), OLD.wholesale_price, NEW.currency_code, auth.uid());
    END IF;
    IF NEW.dealer_price IS DISTINCT FROM OLD.dealer_price THEN
      INSERT INTO public.product_price_history(company_id, product_id, tier, price, old_price, currency_code, changed_by)
      VALUES (NEW.company_id, NEW.id, 'dealer', COALESCE(NEW.dealer_price,0), OLD.dealer_price, NEW.currency_code, auth.uid());
    END IF;
    IF NEW.vip_price IS DISTINCT FROM OLD.vip_price THEN
      INSERT INTO public.product_price_history(company_id, product_id, tier, price, old_price, currency_code, changed_by)
      VALUES (NEW.company_id, NEW.id, 'vip', COALESCE(NEW.vip_price,0), OLD.vip_price, NEW.currency_code, auth.uid());
    END IF;
    IF NEW.online_price IS DISTINCT FROM OLD.online_price THEN
      INSERT INTO public.product_price_history(company_id, product_id, tier, price, old_price, currency_code, changed_by)
      VALUES (NEW.company_id, NEW.id, 'online', COALESCE(NEW.online_price,0), OLD.online_price, NEW.currency_code, auth.uid());
    END IF;
  ELSIF TG_OP = 'INSERT' THEN
    INSERT INTO public.product_price_history(company_id, product_id, tier, price, currency_code, changed_by)
    VALUES (NEW.company_id, NEW.id, 'retail', NEW.retail_price, NEW.currency_code, auth.uid()),
           (NEW.company_id, NEW.id, 'cost', NEW.cost_price, NEW.currency_code, auth.uid());
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER products_price_history_trg
AFTER INSERT OR UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.products_track_price_history();