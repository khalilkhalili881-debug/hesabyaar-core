
-- ============ BUSINESS PARTNERS FOUNDATION ============

CREATE TYPE public.partner_type AS ENUM (
  'customer','supplier','customer_supplier','employee','transport','agent',
  'distributor','manufacturer','vendor','service_provider','government','ngo','other'
);
CREATE TYPE public.partner_status AS ENUM ('active','inactive','blocked','vip');
CREATE TYPE public.partner_address_kind AS ENUM ('billing','shipping','office','warehouse','factory','custom');
CREATE TYPE public.partner_contact_role AS ENUM ('owner','manager','sales','accounts','warehouse','support','other');
CREATE TYPE public.partner_activity_kind AS ENUM ('call','email','sms','whatsapp','meeting','note','task','other');
CREATE TYPE public.partner_loyalty_tier AS ENUM ('bronze','silver','gold','platinum','vip');
CREATE TYPE public.partner_loyalty_txn AS ENUM ('earn','redeem','adjust','expire');

-- ============ PARTNER CATEGORIES / GROUPS / TAGS ============

CREATE TABLE public.partner_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  UNIQUE(company_id, name)
);

CREATE TABLE public.partner_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  UNIQUE(company_id, name)
);

CREATE TABLE public.partner_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(company_id, name)
);

-- ============ BUSINESS PARTNERS ============

CREATE TABLE public.business_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  partner_code TEXT,
  partner_type public.partner_type NOT NULL DEFAULT 'customer',
  status public.partner_status NOT NULL DEFAULT 'active',
  -- Names
  company_name TEXT,
  display_name TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  -- Contact
  phone TEXT,
  mobile TEXT,
  whatsapp TEXT,
  email TEXT,
  website TEXT,
  -- IDs
  national_id TEXT,
  tax_number TEXT,
  business_license TEXT,
  -- Address (primary)
  country_id UUID REFERENCES public.countries(id),
  state_id UUID REFERENCES public.states(id),
  city_id UUID REFERENCES public.cities(id),
  address_line1 TEXT,
  address_line2 TEXT,
  postal_code TEXT,
  -- Defaults
  default_currency_code TEXT,
  default_language TEXT,
  default_price_list_id UUID REFERENCES public.price_lists(id) ON DELETE SET NULL,
  default_payment_term_id UUID REFERENCES public.payment_terms(id) ON DELETE SET NULL,
  category_id UUID REFERENCES public.partner_categories(id) ON DELETE SET NULL,
  group_id UUID REFERENCES public.partner_groups(id) ON DELETE SET NULL,
  -- Customer fields
  credit_limit NUMERIC(20,4) DEFAULT 0,
  credit_days INT DEFAULT 0,
  discount_percent NUMERIC(6,3) DEFAULT 0,
  -- Supplier fields
  supplier_rating INT,
  is_preferred_supplier BOOLEAN NOT NULL DEFAULT false,
  lead_time_days INT,
  minimum_order_qty NUMERIC(20,4),
  -- Accounting links
  ar_account_id UUID REFERENCES public.chart_of_accounts(id),
  ap_account_id UUID REFERENCES public.chart_of_accounts(id),
  -- Loyalty
  loyalty_enabled BOOLEAN NOT NULL DEFAULT false,
  loyalty_tier public.partner_loyalty_tier,
  loyalty_points NUMERIC(20,4) NOT NULL DEFAULT 0,
  -- Meta
  tags TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_vip BOOLEAN NOT NULL DEFAULT false,
  is_blocked BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  UNIQUE(company_id, partner_code)
);
CREATE INDEX idx_bp_company ON public.business_partners(company_id);
CREATE INDEX idx_bp_type ON public.business_partners(company_id, partner_type);
CREATE INDEX idx_bp_status ON public.business_partners(company_id, status);
CREATE INDEX idx_bp_name_trgm ON public.business_partners USING gin (display_name gin_trgm_ops);
CREATE INDEX idx_bp_email ON public.business_partners(company_id, email);
CREATE INDEX idx_bp_phone ON public.business_partners(company_id, phone);
CREATE INDEX idx_bp_tax ON public.business_partners(company_id, tax_number);

-- ============ CONTACTS ============

CREATE TABLE public.partner_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.business_partners(id) ON DELETE CASCADE,
  role public.partner_contact_role NOT NULL DEFAULT 'other',
  first_name TEXT,
  last_name TEXT,
  job_title TEXT,
  department TEXT,
  phone TEXT,
  mobile TEXT,
  whatsapp TEXT,
  email TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pc_partner ON public.partner_contacts(partner_id);

-- ============ ADDRESSES ============

CREATE TABLE public.partner_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.business_partners(id) ON DELETE CASCADE,
  kind public.partner_address_kind NOT NULL DEFAULT 'billing',
  label TEXT,
  attention_to TEXT,
  address_line1 TEXT,
  address_line2 TEXT,
  country_id UUID REFERENCES public.countries(id),
  state_id UUID REFERENCES public.states(id),
  city_id UUID REFERENCES public.cities(id),
  postal_code TEXT,
  phone TEXT,
  is_default BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pa_partner ON public.partner_addresses(partner_id);

-- ============ BANK ACCOUNTS ============

CREATE TABLE public.partner_bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.business_partners(id) ON DELETE CASCADE,
  bank_name TEXT NOT NULL,
  account_name TEXT,
  account_number TEXT,
  iban TEXT,
  swift TEXT,
  branch TEXT,
  currency_code TEXT,
  is_default BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pba_partner ON public.partner_bank_accounts(partner_id);

-- ============ DOCUMENTS ============

CREATE TABLE public.partner_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.business_partners(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT,
  url TEXT NOT NULL,
  mime_type TEXT,
  size_bytes BIGINT,
  expires_on DATE,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pd_partner ON public.partner_documents(partner_id);

-- ============ NOTES ============

CREATE TABLE public.partner_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.business_partners(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  pinned BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pn_partner ON public.partner_notes(partner_id);

-- ============ ACTIVITIES / COMMUNICATION HISTORY ============

CREATE TABLE public.partner_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.business_partners(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES public.partner_contacts(id) ON DELETE SET NULL,
  kind public.partner_activity_kind NOT NULL DEFAULT 'note',
  subject TEXT,
  body TEXT,
  direction TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  due_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  attachment_url TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pact_partner ON public.partner_activities(partner_id, occurred_at DESC);

-- ============ RELATIONSHIPS ============

CREATE TABLE public.partner_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.business_partners(id) ON DELETE CASCADE,
  related_partner_id UUID NOT NULL REFERENCES public.business_partners(id) ON DELETE CASCADE,
  relation_kind TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(partner_id, related_partner_id, relation_kind)
);

-- ============ LOYALTY ============

CREATE TABLE public.partner_loyalty_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.business_partners(id) ON DELETE CASCADE,
  txn_type public.partner_loyalty_txn NOT NULL,
  points NUMERIC(20,4) NOT NULL,
  balance_after NUMERIC(20,4),
  reference_module TEXT,
  reference_id UUID,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_plt_partner ON public.partner_loyalty_transactions(partner_id, created_at DESC);

-- ============ AUTO PARTNER CODE ============

CREATE OR REPLACE FUNCTION public.bp_assign_partner_code()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_prefix TEXT; v_seq BIGINT;
BEGIN
  IF NEW.partner_code IS NOT NULL AND NEW.partner_code <> '' THEN RETURN NEW; END IF;
  v_prefix := CASE NEW.partner_type
    WHEN 'customer' THEN 'CUS'
    WHEN 'supplier' THEN 'SUP'
    WHEN 'customer_supplier' THEN 'CSP'
    WHEN 'employee' THEN 'EMP'
    WHEN 'transport' THEN 'TRN'
    WHEN 'agent' THEN 'AGT'
    WHEN 'distributor' THEN 'DST'
    WHEN 'manufacturer' THEN 'MFG'
    WHEN 'vendor' THEN 'VND'
    WHEN 'service_provider' THEN 'SVC'
    WHEN 'government' THEN 'GOV'
    WHEN 'ngo' THEN 'NGO'
    ELSE 'PTR'
  END;
  SELECT COALESCE(MAX(NULLIF(regexp_replace(partner_code, '^[A-Z]+-', ''), '')::BIGINT), 0) + 1
    INTO v_seq
    FROM public.business_partners
    WHERE company_id = NEW.company_id AND partner_code LIKE v_prefix || '-%';
  NEW.partner_code := v_prefix || '-' || lpad(v_seq::text, 6, '0');
  RETURN NEW;
END $$;

CREATE TRIGGER bp_assign_code BEFORE INSERT ON public.business_partners
  FOR EACH ROW EXECUTE FUNCTION public.bp_assign_partner_code();

CREATE TRIGGER bp_set_updated_at BEFORE UPDATE ON public.business_partners
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER pc_set_updated_at BEFORE UPDATE ON public.partner_contacts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER pa_set_updated_at BEFORE UPDATE ON public.partner_addresses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER pba_set_updated_at BEFORE UPDATE ON public.partner_bank_accounts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER pd_set_updated_at BEFORE UPDATE ON public.partner_documents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER pn_set_updated_at BEFORE UPDATE ON public.partner_notes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER pact_set_updated_at BEFORE UPDATE ON public.partner_activities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER pcat_set_updated_at BEFORE UPDATE ON public.partner_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER pgrp_set_updated_at BEFORE UPDATE ON public.partner_groups
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ GRANTS ============

GRANT SELECT, INSERT, UPDATE, DELETE ON public.business_partners TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_contacts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_addresses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_bank_accounts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_documents TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_notes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_activities TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_relationships TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_loyalty_transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_groups TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_tags TO authenticated;
GRANT ALL ON public.business_partners, public.partner_contacts, public.partner_addresses,
  public.partner_bank_accounts, public.partner_documents, public.partner_notes,
  public.partner_activities, public.partner_relationships, public.partner_loyalty_transactions,
  public.partner_categories, public.partner_groups, public.partner_tags TO service_role;

-- ============ RLS ============

ALTER TABLE public.business_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_loyalty_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_tags ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE t TEXT;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'business_partners','partner_contacts','partner_addresses','partner_bank_accounts',
    'partner_documents','partner_notes','partner_activities','partner_relationships',
    'partner_loyalty_transactions','partner_categories','partner_groups','partner_tags'
  ]) LOOP
    EXECUTE format($f$
      CREATE POLICY "bp_read_%1$s" ON public.%1$I FOR SELECT TO authenticated
        USING (public.is_company_member(auth.uid(), company_id));
      CREATE POLICY "bp_write_%1$s" ON public.%1$I FOR ALL TO authenticated
        USING (public.is_company_member(auth.uid(), company_id))
        WITH CHECK (public.is_company_member(auth.uid(), company_id));
    $f$, t);
  END LOOP;
END $$;
