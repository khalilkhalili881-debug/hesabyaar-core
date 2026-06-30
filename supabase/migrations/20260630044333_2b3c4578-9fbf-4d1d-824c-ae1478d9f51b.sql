
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'app_role' AND e.enumlabel = 'warehouse_manager') THEN
    ALTER TYPE public.app_role ADD VALUE 'warehouse_manager';
  END IF;
END $$;
