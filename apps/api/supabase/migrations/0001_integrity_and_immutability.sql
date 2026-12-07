-- ============================================================================
-- FleetBucket Supabase PostgreSQL Integrity & Audit Immutability Migration
-- Run in Supabase SQL Editor after `npx prisma db push` or `npx prisma migrate deploy`
-- ============================================================================

-- 1. Enforce Single-Location Integrity Rule at the PostgreSQL Engine Level:
--    * VESSEL     -> vessel_id IS NOT NULL AND status = 'DEPLOYED'
--    * YARD       -> vessel_id IS NULL     AND status IN ('AVAILABLE', 'DAMAGED')
--    * REPAIR_BAY -> vessel_id IS NULL     AND status IN ('MAINTENANCE', 'DAMAGED')
ALTER TABLE public.buckets
DROP CONSTRAINT IF EXISTS chk_buckets_single_location_integrity;

ALTER TABLE public.buckets
ADD CONSTRAINT chk_buckets_single_location_integrity CHECK (
  (location_type = 'VESSEL'::location_type AND vessel_id IS NOT NULL AND status = 'DEPLOYED'::bucket_status)
  OR
  (location_type = 'YARD'::location_type AND vessel_id IS NULL AND status IN ('AVAILABLE'::bucket_status, 'DAMAGED'::bucket_status))
  OR
  (location_type = 'REPAIR_BAY'::location_type AND vessel_id IS NULL AND status IN ('MAINTENANCE'::bucket_status, 'DAMAGED'::bucket_status))
);

-- 2. Enforce Immutable Movement Audit Trail (Block UPDATE and DELETE on transfer_logs)
CREATE OR REPLACE FUNCTION public.prevent_transfer_logs_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Audit trail violation: transfer_logs records are immutable and cannot be %.', TG_OP;
END;
$$;

DROP TRIGGER IF EXISTS trg_transfer_logs_immutable ON public.transfer_logs;

CREATE TRIGGER trg_transfer_logs_immutable
BEFORE UPDATE OR DELETE ON public.transfer_logs
FOR EACH ROW
EXECUTE FUNCTION public.prevent_transfer_logs_mutation();
