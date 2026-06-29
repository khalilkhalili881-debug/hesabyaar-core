
REVOKE EXECUTE ON FUNCTION public.next_voucher_number(UUID, public.voucher_type) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.post_journal(UUID) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.reverse_journal(UUID, DATE, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.post_journal(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reverse_journal(UUID, DATE, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.next_voucher_number(UUID, public.voucher_type) TO authenticated;
