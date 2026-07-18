
DROP POLICY IF EXISTS cities_read_all ON public.cities;
DROP POLICY IF EXISTS countries_read_all ON public.countries;
DROP POLICY IF EXISTS states_read_all ON public.states;

REVOKE SELECT ON public.cities FROM anon;
REVOKE SELECT ON public.countries FROM anon;
REVOKE SELECT ON public.states FROM anon;

GRANT SELECT ON public.cities TO authenticated;
GRANT SELECT ON public.countries TO authenticated;
GRANT SELECT ON public.states TO authenticated;

CREATE POLICY cities_read_authenticated ON public.cities FOR SELECT TO authenticated USING (true);
CREATE POLICY countries_read_authenticated ON public.countries FOR SELECT TO authenticated USING (true);
CREATE POLICY states_read_authenticated ON public.states FOR SELECT TO authenticated USING (true);
