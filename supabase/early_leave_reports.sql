ALTER TABLE public.reports
  DROP CONSTRAINT IF EXISTS reports_kind_check,
  DROP CONSTRAINT IF EXISTS reports_arrival_only_for_absence,
  DROP CONSTRAINT IF EXISTS reports_arrival_only_for_attendance;

ALTER TABLE public.reports
  ADD CONSTRAINT reports_kind_check
    CHECK (kind IN ('absence', 'early_leave', 'purchase_repair', 'lost_found')),
  ADD CONSTRAINT reports_arrival_only_for_attendance
    CHECK (arrival_at IS NULL OR kind IN ('absence', 'early_leave'));
