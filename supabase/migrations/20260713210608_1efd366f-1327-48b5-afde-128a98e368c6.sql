
REVOKE ALL ON FUNCTION public.governance_validate_policy(TEXT, INT, TEXT, BOOLEAN, BOOLEAN, BOOLEAN) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.governance_archive_record(UUID, TEXT, TEXT, TEXT, TEXT, BOOLEAN) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.governance_restore_archive(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.governance_log_event(UUID, TEXT, TEXT, TEXT, BOOLEAN, TEXT) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.governance_validate_policy(TEXT, INT, TEXT, BOOLEAN, BOOLEAN, BOOLEAN) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.governance_archive_record(UUID, TEXT, TEXT, TEXT, TEXT, BOOLEAN) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.governance_restore_archive(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.governance_log_event(UUID, TEXT, TEXT, TEXT, BOOLEAN, TEXT) TO authenticated, service_role;
