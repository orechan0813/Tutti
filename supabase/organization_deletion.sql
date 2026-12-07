BEGIN;

DROP FUNCTION IF EXISTS public.delete_school_data(uuid, uuid);

CREATE OR REPLACE FUNCTION public.delete_school_data(
  p_school_id uuid,
  p_owner_id uuid,
  p_dry_run boolean DEFAULT false
)
RETURNS uuid[]
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_orphaned_user_ids uuid[];
  v_external_owner_exists boolean := false;
  v_is_owner boolean := false;
BEGIN
  IF p_school_id IS NULL OR p_owner_id IS NULL THEN
    RAISE EXCEPTION '組織と管理者を確認できません。';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_school_id::text, 0)
  );
  IF NOT EXISTS (
    SELECT 1 FROM public.schools AS school WHERE school.id = p_school_id
  ) THEN
    RAISE EXCEPTION '削除対象の団体が見つかりません。';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.schools AS school
    JOIN public.school_memberships AS membership
      ON membership.school_id = school.id
     AND membership.user_id = p_owner_id
     AND membership.is_admin
    WHERE school.id = p_school_id
      AND school.created_by = p_owner_id
  ) INTO v_is_owner;

  IF NOT v_is_owner AND pg_catalog.to_regclass('public.school_owner_extra') IS NOT NULL THEN
    EXECUTE
      'SELECT EXISTS (
         SELECT 1
         FROM public.school_owner_extra AS owner_record
         JOIN public.school_memberships AS membership
           ON membership.school_id = owner_record.school_id
          AND membership.user_id = owner_record.user_id
          AND membership.is_admin
         WHERE owner_record.school_id = $1
           AND owner_record.user_id = $2
       )'
      INTO v_is_owner
      USING p_school_id, p_owner_id;
  END IF;

  IF NOT v_is_owner THEN
    RAISE EXCEPTION '団体の組織アカウント権限を確認できません。';
  END IF;

  PERFORM 1
  FROM public.school_memberships AS membership
  WHERE membership.user_id IN (
    SELECT affected.user_id
    FROM (
      SELECT target_membership.user_id
      FROM public.school_memberships AS target_membership
      WHERE target_membership.school_id = p_school_id
      UNION
      SELECT profile.id
      FROM public.profiles AS profile
      WHERE profile.school_id = p_school_id
    ) AS affected
  )
  ORDER BY membership.user_id, membership.school_id
  FOR UPDATE;

  PERFORM 1
  FROM public.schools AS school
  WHERE school.id = p_school_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION '削除対象の団体が見つかりません。';
  END IF;

  PERFORM 1
  FROM public.school_memberships AS membership
  WHERE membership.user_id IN (
    SELECT affected.user_id
    FROM (
      SELECT target_membership.user_id
      FROM public.school_memberships AS target_membership
      WHERE target_membership.school_id = p_school_id
      UNION
      SELECT profile.id
      FROM public.profiles AS profile
      WHERE profile.school_id = p_school_id
    ) AS affected
  )
  ORDER BY membership.user_id, membership.school_id
  FOR UPDATE;

  SELECT COALESCE(pg_catalog.array_agg(candidate.user_id), ARRAY[]::uuid[])
  INTO v_orphaned_user_ids
  FROM (
    SELECT affected.user_id
    FROM (
      SELECT membership.user_id
      FROM public.school_memberships AS membership
      WHERE membership.school_id = p_school_id
      UNION
      SELECT profile.id
      FROM public.profiles AS profile
      WHERE profile.school_id = p_school_id
    ) AS affected
    WHERE NOT EXISTS (
      SELECT 1
      FROM public.school_memberships AS remaining
      WHERE remaining.user_id = affected.user_id
        AND remaining.school_id <> p_school_id
    )
  ) AS candidate;

  IF EXISTS (
    SELECT 1
    FROM public.schools AS other_school
    WHERE other_school.id <> p_school_id
      AND other_school.created_by = ANY(v_orphaned_user_ids)
  ) THEN
    RAISE EXCEPTION '他の団体の作成者である部員がいます。先にその団体の管理者を引き継いでください。';
  END IF;

  IF pg_catalog.to_regclass('public.school_owner_extra') IS NOT NULL THEN
    EXECUTE
      'SELECT EXISTS (
         SELECT 1
         FROM public.school_owner_extra AS owner_record
         WHERE owner_record.school_id <> $1
           AND owner_record.user_id = ANY($2)
       )'
      INTO v_external_owner_exists
      USING p_school_id, v_orphaned_user_ids;
    IF v_external_owner_exists THEN
      RAISE EXCEPTION '他の団体の組織アカウントを引き継いでいる部員がいます。先に管理者を引き継いでください。';
    END IF;
  END IF;

  IF p_dry_run THEN
    RETURN v_orphaned_user_ids;
  END IF;

  UPDATE public.profiles AS profile
  SET school_id = (
    SELECT remaining.school_id
    FROM public.school_memberships AS remaining
    WHERE remaining.user_id = profile.id
      AND remaining.school_id <> p_school_id
    ORDER BY remaining.created_at, remaining.school_id
    LIMIT 1
  )
  WHERE profile.school_id = p_school_id
    AND EXISTS (
      SELECT 1
      FROM public.school_memberships AS remaining
      WHERE remaining.user_id = profile.id
        AND remaining.school_id <> p_school_id
    );

  DELETE FROM public.schedules WHERE school_id = p_school_id;
  DELETE FROM public.reports WHERE school_id = p_school_id;
  DELETE FROM public.songs WHERE school_id = p_school_id;
  DELETE FROM public.announcements WHERE school_id = p_school_id;
  DELETE FROM public.club_settings WHERE school_id = p_school_id;
  DELETE FROM public.equipment WHERE school_id = p_school_id;
  DELETE FROM public.profiles WHERE school_id = p_school_id;
  DELETE FROM public.school_memberships WHERE school_id = p_school_id;

  IF pg_catalog.to_regclass('public.school_owner_extra') IS NOT NULL THEN
    EXECUTE 'DELETE FROM public.school_owner_extra WHERE school_id = $1'
      USING p_school_id;
  END IF;
  IF pg_catalog.to_regclass('public.school_owner_transfers') IS NOT NULL THEN
    EXECUTE 'DELETE FROM public.school_owner_transfers WHERE school_id = $1'
      USING p_school_id;
  END IF;

  DELETE FROM public.schools WHERE id = p_school_id;
  RETURN v_orphaned_user_ids;
END;
$function$;

REVOKE ALL ON FUNCTION public.delete_school_data(uuid, uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_school_data(uuid, uuid, boolean) TO service_role;

COMMIT;
