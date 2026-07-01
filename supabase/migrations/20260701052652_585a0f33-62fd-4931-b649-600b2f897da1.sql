CREATE OR REPLACE FUNCTION public.products_track_price_history()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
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