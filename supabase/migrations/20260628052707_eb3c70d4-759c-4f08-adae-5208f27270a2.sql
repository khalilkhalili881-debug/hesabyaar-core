
ALTER FUNCTION public.set_updated_at() SET search_path = public;
ALTER FUNCTION public.coa_prevent_delete_parent() SET search_path = public;

REVOKE EXECUTE ON FUNCTION public.has_company_role(UUID, UUID, public.app_role[]) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_company_member(UUID, UUID) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.seed_default_coa(UUID, public.business_type) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_company() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
