
REVOKE ALL ON FUNCTION public.fin_equity_changes(uuid, date, date, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fin_treasury_position(uuid, date, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fin_bank_reconciliation(uuid, uuid, date, date) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fin_inventory_valuation(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fin_expense_summary(uuid, date, date, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fin_tax_summary(uuid, date, date, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fin_cost_center_summary(uuid, date, date, uuid) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.fin_equity_changes(uuid, date, date, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.fin_treasury_position(uuid, date, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.fin_bank_reconciliation(uuid, uuid, date, date) TO authenticated;
GRANT EXECUTE ON FUNCTION public.fin_inventory_valuation(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.fin_expense_summary(uuid, date, date, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.fin_tax_summary(uuid, date, date, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.fin_cost_center_summary(uuid, date, date, uuid) TO authenticated;
