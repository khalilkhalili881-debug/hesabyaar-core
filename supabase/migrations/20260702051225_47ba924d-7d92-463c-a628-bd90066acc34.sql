
ALTER FUNCTION public.stock_txn_direction(public.stock_txn_type) SET search_path = public;

REVOKE EXECUTE ON FUNCTION public.next_stock_doc_no(uuid, public.stock_txn_type) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.post_stock_transaction(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.void_stock_transaction(uuid, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.reserve_stock(uuid, uuid, uuid, uuid, numeric, text, uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.release_reservation(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.recompute_low_stock_alerts(uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.next_stock_doc_no(uuid, public.stock_txn_type) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.post_stock_transaction(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.void_stock_transaction(uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.reserve_stock(uuid, uuid, uuid, uuid, numeric, text, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.release_reservation(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.recompute_low_stock_alerts(uuid) TO authenticated, service_role;
