GRANT SELECT, INSERT, UPDATE, DELETE ON public.recurring_journals TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recurring_journal_lines TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recurring_journal_runs TO authenticated;
GRANT ALL ON public.recurring_journals TO service_role;
GRANT ALL ON public.recurring_journal_lines TO service_role;
GRANT ALL ON public.recurring_journal_runs TO service_role;