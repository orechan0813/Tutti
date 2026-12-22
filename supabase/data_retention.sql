-- 履歴・予定の保存期間を「作成から3年経過、4年目に入った時点」とする。
-- Supabase SQL Editorで実行する。pg_cronが利用可能であることが必要。

-- 実行前の確認用。結果が想定どおりか確認してから、下の関数と定期実行設定を適用する。
WITH cutoff AS (
  SELECT pg_catalog.now() - interval '3 years' AS expires_before
)
SELECT 'public.reports (完了・却下済み)'::text AS target, count(*)::bigint AS expired_rows
FROM public.reports, cutoff
WHERE status IN ('approved', 'resolved', 'rejected') AND created_at <= expires_before
UNION ALL
SELECT 'public.announcements', count(*)::bigint
FROM public.announcements, cutoff
WHERE created_at <= expires_before
UNION ALL
SELECT 'public.schedules (予定とcascadeされるschedule_items)', count(*)::bigint
FROM public.schedules, cutoff
WHERE created_at <= expires_before;

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

CREATE OR REPLACE FUNCTION public.cleanup_expired_records()
RETURNS TABLE (target text, deleted_rows bigint)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  cutoff_at timestamptz := pg_catalog.now() - interval '3 years';
  reports_deleted bigint;
  announcements_deleted bigint;
  schedules_deleted bigint;
BEGIN
  DELETE FROM public.reports
  WHERE status IN ('approved', 'resolved', 'rejected')
    AND created_at <= cutoff_at;
  GET DIAGNOSTICS reports_deleted = ROW_COUNT;

  DELETE FROM public.announcements
  WHERE created_at <= cutoff_at;
  GET DIAGNOSTICS announcements_deleted = ROW_COUNT;

  DELETE FROM public.schedules
  WHERE created_at <= cutoff_at;
  GET DIAGNOSTICS schedules_deleted = ROW_COUNT;

  RETURN QUERY
  SELECT 'public.reports'::text, reports_deleted
  UNION ALL SELECT 'public.announcements'::text, announcements_deleted
  UNION ALL SELECT 'public.schedules'::text, schedules_deleted;
END;
$function$;

REVOKE ALL ON FUNCTION public.cleanup_expired_records() FROM PUBLIC, anon, authenticated;

-- 同じSQLを再実行しても、この名前のジョブが重複しないように置き換える。
DO $block$
DECLARE
  existing_job_id bigint;
BEGIN
  SELECT jobid INTO existing_job_id
  FROM cron.job
  WHERE jobname = 'tutti-retention-cleanup'
  LIMIT 1;

  IF existing_job_id IS NOT NULL THEN
    PERFORM cron.unschedule(existing_job_id);
  END IF;

  PERFORM cron.schedule(
    'tutti-retention-cleanup',
    '0 3 * * *',
    'SELECT public.cleanup_expired_records();'
  );
END;
$block$;