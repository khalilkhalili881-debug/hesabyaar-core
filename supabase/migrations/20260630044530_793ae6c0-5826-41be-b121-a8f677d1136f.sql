
-- ============================================================
-- MASTER DATA FOUNDATION — Phase 1 + 2 + Org & Advanced
-- ============================================================

DO $$ BEGIN
  CREATE TYPE public.custom_field_type AS ENUM ('text','number','date','checkbox','dropdown','multiselect');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE public.tax_calc_type AS ENUM ('inclusive','exclusive');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE public.discount_type AS ENUM ('percentage','fixed','buy_x_get_y');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE public.price_list_kind AS ENUM ('retail','wholesale','dealer','vip','special','seasonal','custom');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 1) GLOBAL GEO
-- ============================================================
CREATE TABLE IF NOT EXISTS public.countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  iso2 CHAR(2) NOT NULL UNIQUE,
  iso3 CHAR(3) UNIQUE,
  name TEXT NOT NULL,
  phone_code TEXT,
  currency_code CHAR(3),
  region TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.countries TO authenticated, anon;
GRANT ALL ON public.countries TO service_role;
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "countries_read_all" ON public.countries;
CREATE POLICY "countries_read_all" ON public.countries FOR SELECT USING (true);

CREATE TABLE IF NOT EXISTS public.states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
  code TEXT,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (country_id, name)
);
CREATE INDEX IF NOT EXISTS states_country_idx ON public.states(country_id);
GRANT SELECT ON public.states TO authenticated, anon;
GRANT ALL ON public.states TO service_role;
ALTER TABLE public.states ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "states_read_all" ON public.states;
CREATE POLICY "states_read_all" ON public.states FOR SELECT USING (true);

CREATE TABLE IF NOT EXISTS public.cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_id UUID NOT NULL REFERENCES public.states(id) ON DELETE CASCADE,
  country_id UUID NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (state_id, name)
);
CREATE INDEX IF NOT EXISTS cities_state_idx ON public.cities(state_id);
GRANT SELECT ON public.cities TO authenticated, anon;
GRANT ALL ON public.cities TO service_role;
ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "cities_read_all" ON public.cities;
CREATE POLICY "cities_read_all" ON public.cities FOR SELECT USING (true);

-- ============================================================
-- 2) Company-scoped tables
-- ============================================================
CREATE TABLE IF NOT EXISTS public.measurement_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT NOT NULL, name TEXT NOT NULL, description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, code)
);
CREATE TABLE IF NOT EXISTS public.units_of_measure (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.measurement_categories(id) ON DELETE SET NULL,
  code TEXT NOT NULL, name TEXT NOT NULL, symbol TEXT,
  is_base BOOLEAN NOT NULL DEFAULT FALSE,
  factor_to_base NUMERIC(20,8) NOT NULL DEFAULT 1,
  precision INT NOT NULL DEFAULT 2,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, code)
);
CREATE TABLE IF NOT EXISTS public.unit_conversions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  from_unit_id UUID NOT NULL REFERENCES public.units_of_measure(id) ON DELETE CASCADE,
  to_unit_id UUID NOT NULL REFERENCES public.units_of_measure(id) ON DELETE CASCADE,
  factor NUMERIC(20,8) NOT NULL CHECK (factor > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (company_id, from_unit_id, to_unit_id)
);

CREATE TABLE IF NOT EXISTS public.product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.product_categories(id) ON DELETE RESTRICT,
  code TEXT, name TEXT NOT NULL, description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID
);
CREATE UNIQUE INDEX IF NOT EXISTS product_categories_unique
  ON public.product_categories(company_id, name, COALESCE(parent_id, '00000000-0000-0000-0000-000000000000'::uuid));

CREATE TABLE IF NOT EXISTS public.product_subcategories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.product_categories(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL, description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, category_id, name)
);

CREATE TABLE IF NOT EXISTS public.brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL, website TEXT, notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);
CREATE TABLE IF NOT EXISTS public.manufacturers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL,
  country_id UUID REFERENCES public.countries(id),
  website TEXT, notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS public.colors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL, hex_value TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);
CREATE TABLE IF NOT EXISTS public.sizes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL, size_group TEXT,
  sort_order INT NOT NULL DEFAULT 0, is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID
);
CREATE UNIQUE INDEX IF NOT EXISTS sizes_unique
  ON public.sizes(company_id, name, COALESCE(size_group, ''));

CREATE TABLE IF NOT EXISTS public.tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL, color TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS public.tax_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL, description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);
CREATE TABLE IF NOT EXISTS public.tax_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.tax_categories(id) ON DELETE SET NULL,
  code TEXT, name TEXT NOT NULL,
  rate NUMERIC(8,4) NOT NULL CHECK (rate >= 0 AND rate <= 100),
  calc_type public.tax_calc_type NOT NULL DEFAULT 'exclusive',
  is_compound BOOLEAN NOT NULL DEFAULT FALSE,
  applies_to_sales BOOLEAN NOT NULL DEFAULT TRUE,
  applies_to_purchases BOOLEAN NOT NULL DEFAULT TRUE,
  account_id UUID REFERENCES public.chart_of_accounts(id),
  effective_from DATE, effective_to DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS public.payment_terms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL,
  net_days INT NOT NULL DEFAULT 0,
  discount_percent NUMERIC(6,3) NOT NULL DEFAULT 0,
  discount_days INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);
CREATE TABLE IF NOT EXISTS public.payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL, kind TEXT,
  account_id UUID REFERENCES public.chart_of_accounts(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);
CREATE TABLE IF NOT EXISTS public.shipping_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL, carrier TEXT,
  base_cost NUMERIC(18,4) NOT NULL DEFAULT 0,
  estimated_days INT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS public.price_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL,
  kind public.price_list_kind NOT NULL DEFAULT 'retail',
  currency_code CHAR(3),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  effective_from DATE, effective_to DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);
CREATE TABLE IF NOT EXISTS public.discount_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL,
  discount_type public.discount_type NOT NULL DEFAULT 'percentage',
  value NUMERIC(18,4) NOT NULL DEFAULT 0,
  buy_qty INT, get_qty INT,
  effective_from DATE, effective_to DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS public.expense_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.expense_categories(id) ON DELETE RESTRICT,
  code TEXT, name TEXT NOT NULL,
  account_id UUID REFERENCES public.chart_of_accounts(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID
);
CREATE UNIQUE INDEX IF NOT EXISTS expense_categories_unique
  ON public.expense_categories(company_id, name, COALESCE(parent_id, '00000000-0000-0000-0000-000000000000'::uuid));

CREATE TABLE IF NOT EXISTS public.income_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.income_categories(id) ON DELETE RESTRICT,
  code TEXT, name TEXT NOT NULL,
  account_id UUID REFERENCES public.chart_of_accounts(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID
);
CREATE UNIQUE INDEX IF NOT EXISTS income_categories_unique
  ON public.income_categories(company_id, name, COALESCE(parent_id, '00000000-0000-0000-0000-000000000000'::uuid));

CREATE TABLE IF NOT EXISTS public.supplier_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL, description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);
CREATE TABLE IF NOT EXISTS public.customer_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL, description TEXT,
  default_price_list_id UUID REFERENCES public.price_lists(id),
  default_discount_group_id UUID REFERENCES public.discount_groups(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS public.warehouses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  code TEXT, name TEXT NOT NULL, address TEXT,
  city_id UUID REFERENCES public.cities(id),
  state_id UUID REFERENCES public.states(id),
  country_id UUID REFERENCES public.countries(id),
  manager_user_id UUID,
  is_main BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);
CREATE TABLE IF NOT EXISTS public.warehouse_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  warehouse_id UUID NOT NULL REFERENCES public.warehouses(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL,
  zone TEXT, aisle TEXT, rack TEXT, shelf TEXT, bin TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, warehouse_id, name)
);
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.departments(id) ON DELETE RESTRICT,
  code TEXT, name TEXT NOT NULL, manager_user_id UUID,
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);
CREATE TABLE IF NOT EXISTS public.cost_centers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.cost_centers(id) ON DELETE RESTRICT,
  code TEXT, name TEXT NOT NULL,
  department_id UUID REFERENCES public.departments(id),
  branch_id UUID REFERENCES public.branches(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  code TEXT, name TEXT NOT NULL, description TEXT,
  customer_id UUID, start_date DATE, end_date DATE,
  budget NUMERIC(18,4),
  status TEXT NOT NULL DEFAULT 'active',
  is_active BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS public.custom_field_definitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  entity TEXT NOT NULL, code TEXT NOT NULL, label TEXT NOT NULL,
  field_type public.custom_field_type NOT NULL,
  options JSONB, is_required BOOLEAN NOT NULL DEFAULT FALSE,
  default_value TEXT, help_text TEXT,
  sort_order INT NOT NULL DEFAULT 0, is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID,
  UNIQUE (company_id, entity, code)
);
CREATE TABLE IF NOT EXISTS public.attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  entity TEXT NOT NULL, entity_id UUID NOT NULL,
  file_name TEXT NOT NULL, storage_path TEXT NOT NULL,
  mime_type TEXT, size_bytes BIGINT, description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ, created_by UUID, updated_by UUID
);
CREATE INDEX IF NOT EXISTS attachments_entity_idx ON public.attachments(company_id, entity, entity_id);

-- ============================================================
-- 3) GRANTS + RLS for company-scoped tables
-- ============================================================
DO $$
DECLARE t TEXT;
DECLARE tables TEXT[] := ARRAY[
  'measurement_categories','units_of_measure','unit_conversions',
  'product_categories','product_subcategories','brands','manufacturers',
  'colors','sizes','tags',
  'tax_categories','tax_rates',
  'payment_terms','payment_methods','shipping_methods',
  'price_lists','discount_groups',
  'expense_categories','income_categories','supplier_categories','customer_categories',
  'warehouses','warehouse_locations',
  'departments','cost_centers','projects',
  'custom_field_definitions','attachments'
];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS "%1$s_read" ON public.%1$I', t);
    EXECUTE format($p$CREATE POLICY "%1$s_read" ON public.%1$I FOR SELECT
      USING (public.is_company_member(auth.uid(), company_id))$p$, t);
    EXECUTE format('DROP POLICY IF EXISTS "%1$s_write" ON public.%1$I', t);
    IF t IN ('warehouses','warehouse_locations') THEN
      EXECUTE format($p$CREATE POLICY "%1$s_write" ON public.%1$I FOR ALL
        USING (public.has_company_role(auth.uid(), company_id,
          'owner'::app_role,'admin'::app_role,'accountant'::app_role,'warehouse_manager'::app_role))
        WITH CHECK (public.has_company_role(auth.uid(), company_id,
          'owner'::app_role,'admin'::app_role,'accountant'::app_role,'warehouse_manager'::app_role))$p$, t);
    ELSE
      EXECUTE format($p$CREATE POLICY "%1$s_write" ON public.%1$I FOR ALL
        USING (public.has_company_role(auth.uid(), company_id,
          'owner'::app_role,'admin'::app_role,'accountant'::app_role))
        WITH CHECK (public.has_company_role(auth.uid(), company_id,
          'owner'::app_role,'admin'::app_role,'accountant'::app_role))$p$, t);
    END IF;
    EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at_%1$s ON public.%1$I', t);
    EXECUTE format('CREATE TRIGGER set_updated_at_%1$s BEFORE UPDATE ON public.%1$I
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', t);
  END LOOP;
END $$;

DROP TRIGGER IF EXISTS set_updated_at_countries ON public.countries;
CREATE TRIGGER set_updated_at_countries BEFORE UPDATE ON public.countries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS set_updated_at_states ON public.states;
CREATE TRIGGER set_updated_at_states BEFORE UPDATE ON public.states
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS set_updated_at_cities ON public.cities;
CREATE TRIGGER set_updated_at_cities BEFORE UPDATE ON public.cities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- 4) Geo seed
-- ============================================================
INSERT INTO public.countries(iso2, iso3, name, phone_code, currency_code, region) VALUES
 ('AF','AFG','Afghanistan','93','AFN','Asia'),
 ('PK','PAK','Pakistan','92','PKR','Asia'),
 ('AE','ARE','United Arab Emirates','971','AED','Asia'),
 ('US','USA','United States','1','USD','Americas'),
 ('GB','GBR','United Kingdom','44','GBP','Europe'),
 ('IN','IND','India','91','INR','Asia'),
 ('SA','SAU','Saudi Arabia','966','SAR','Asia'),
 ('TR','TUR','Turkey','90','TRY','Asia'),
 ('DE','DEU','Germany','49','EUR','Europe'),
 ('FR','FRA','France','33','EUR','Europe'),
 ('CA','CAN','Canada','1','CAD','Americas'),
 ('AU','AUS','Australia','61','AUD','Oceania'),
 ('CN','CHN','China','86','CNY','Asia'),
 ('JP','JPN','Japan','81','JPY','Asia'),
 ('IR','IRN','Iran','98','IRR','Asia'),
 ('IQ','IRQ','Iraq','964','IQD','Asia'),
 ('QA','QAT','Qatar','974','QAR','Asia'),
 ('KW','KWT','Kuwait','965','KWD','Asia'),
 ('OM','OMN','Oman','968','OMR','Asia'),
 ('BH','BHR','Bahrain','973','BHD','Asia'),
 ('EG','EGY','Egypt','20','EGP','Africa'),
 ('TJ','TJK','Tajikistan','992','TJS','Asia'),
 ('UZ','UZB','Uzbekistan','998','UZS','Asia'),
 ('TM','TKM','Turkmenistan','993','TMT','Asia')
ON CONFLICT (iso2) DO NOTHING;

INSERT INTO public.states(country_id, code, name)
SELECT c.id, x.code, x.name FROM public.countries c
CROSS JOIN (VALUES
  ('KAB','Kabul'),('HER','Herat'),('KAN','Kandahar'),('BAL','Balkh'),
  ('NAN','Nangarhar'),('BDS','Badakhshan'),('BDG','Badghis'),('BGL','Baghlan'),
  ('BAM','Bamyan'),('DAY','Daykundi'),('FRA','Farah'),('FYB','Faryab'),
  ('GHA','Ghazni'),('GHO','Ghor'),('HEL','Helmand'),('JOW','Jowzjan'),
  ('KAP','Kapisa'),('KHO','Khost'),('KNR','Kunar'),('KDZ','Kunduz'),
  ('LAG','Laghman'),('LOG','Logar'),('NIM','Nimroz'),('NUR','Nuristan'),
  ('PKA','Paktia'),('PKT','Paktika'),('PAN','Panjshir'),('PAR','Parwan'),
  ('SAM','Samangan'),('SAR','Sar-e Pol'),('TAK','Takhar'),('URU','Uruzgan'),
  ('WAR','Wardak'),('ZAB','Zabul')
) AS x(code,name)
WHERE c.iso2='AF'
ON CONFLICT (country_id, name) DO NOTHING;

INSERT INTO public.states(country_id, code, name)
SELECT c.id, x.code, x.name FROM public.countries c
CROSS JOIN (VALUES
  ('PB','Punjab'),('SD','Sindh'),('KP','Khyber Pakhtunkhwa'),('BA','Balochistan'),
  ('IS','Islamabad Capital Territory'),('GB','Gilgit-Baltistan'),('JK','Azad Kashmir')
) AS x(code,name)
WHERE c.iso2='PK'
ON CONFLICT (country_id, name) DO NOTHING;

INSERT INTO public.states(country_id, code, name)
SELECT c.id, x.code, x.name FROM public.countries c
CROSS JOIN (VALUES
  ('AZ','Abu Dhabi'),('DU','Dubai'),('SH','Sharjah'),('AJ','Ajman'),
  ('UQ','Umm Al Quwain'),('RK','Ras Al Khaimah'),('FU','Fujairah')
) AS x(code,name)
WHERE c.iso2='AE'
ON CONFLICT (country_id, name) DO NOTHING;
