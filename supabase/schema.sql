BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE TABLE IF NOT EXISTS public.schools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_name text NOT NULL,
  club_name text NOT NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  invite_code text NOT NULL DEFAULT upper(encode(gen_random_bytes(6), 'hex')),
  welcome_email_sent_at timestamptz,
  google_account_email text,
  google_drive_folder_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT schools_names_not_blank CHECK (
    length(trim(school_name)) > 0 AND length(trim(club_name)) > 0
  )
);

ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS invite_code text;
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS welcome_email_sent_at timestamptz;
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;
UPDATE public.schools
SET invite_code = upper(encode(gen_random_bytes(6), 'hex'))
WHERE invite_code IS NULL OR length(trim(invite_code)) = 0;
ALTER TABLE public.schools
  ALTER COLUMN invite_code SET DEFAULT upper(encode(gen_random_bytes(6), 'hex')),
  ALTER COLUMN invite_code SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS schools_invite_code_uidx
  ON public.schools (invite_code);

COMMENT ON COLUMN public.schools.google_account_email IS
  'Email identifier only. Never store Google passwords or OAuth tokens here.';
COMMENT ON COLUMN public.schools.google_drive_folder_url IS
  'Drive folder URL only; enforce Google access through Google OAuth, not this URL.';

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE RESTRICT,
  full_name text NOT NULL,
  part text,
  grade smallint,
  grade_as_of date,
  is_admin boolean NOT NULL DEFAULT false,
  is_onboarded boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_name_not_blank CHECK (length(trim(full_name)) > 0)
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS grade smallint;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS grade_as_of date;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_onboarded boolean NOT NULL DEFAULT true;
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_grade_range_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_grade_range_check
  CHECK (grade IS NULL OR grade BETWEEN 1 AND 3);
UPDATE public.profiles
SET grade_as_of = (pg_catalog.timezone('Asia/Tokyo', pg_catalog.now()))::date
WHERE grade IS NOT NULL AND grade_as_of IS NULL;

CREATE TABLE IF NOT EXISTS public.school_memberships (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  part text,
  grade smallint CHECK (grade IS NULL OR grade BETWEEN 1 AND 3),
  grade_as_of date,
  is_admin boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, school_id),
  CONSTRAINT school_memberships_name_not_blank CHECK (length(trim(full_name)) > 0)
);

CREATE TABLE IF NOT EXISTS public.account_deletion_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reason text NOT NULL CHECK (reason IN (
    'missing_features', 'difficult_to_use', 'infrequent_use',
    'switched_service', 'organization_closed', 'other'
  )),
  details text NOT NULL DEFAULT '' CHECK (length(details) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.school_memberships (user_id, school_id, full_name, part, grade, grade_as_of, is_admin)
SELECT id, school_id, full_name, part, grade, grade_as_of, is_admin
FROM public.profiles
ON CONFLICT (user_id, school_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE RESTRICT,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  location text NOT NULL,
  created_by uuid DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT schedules_title_not_blank CHECK (length(trim(title)) > 0),
  CONSTRAINT schedules_location_not_blank CHECK (length(trim(location)) > 0),
  CONSTRAINT schedules_end_after_start CHECK (ends_at IS NULL OR ends_at > starts_at)
);

CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE RESTRICT,
  reporter_id uuid DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE SET NULL,
  kind text NOT NULL CHECK (kind IN ('absence', 'early_leave', 'purchase_repair', 'lost_found')),
  report_date date NOT NULL DEFAULT CURRENT_DATE,
  title text NOT NULL,
  reason text NOT NULL DEFAULT '',
  arrival_at time,
  photo_url text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'resolved')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reports_title_not_blank CHECK (length(trim(title)) > 0),
  CONSTRAINT reports_arrival_only_for_attendance CHECK (arrival_at IS NULL OR kind IN ('absence', 'early_leave'))
);

CREATE TABLE IF NOT EXISTS public.songs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE RESTRICT,
  title text NOT NULL,
  sort_reading text NOT NULL,
  composer text NOT NULL DEFAULT '',
  arranger text,
  drive_url text,
  youtube_url text,
  audio_file_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT songs_title_not_blank CHECK (length(trim(title)) > 0),
  CONSTRAINT songs_sort_reading_not_blank CHECK (length(trim(sort_reading)) > 0)
);

CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE RESTRICT,
  author_id uuid DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE SET NULL,
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT announcements_title_not_blank CHECK (length(trim(title)) > 0)
);

ALTER TABLE public.schedules ALTER COLUMN created_by DROP NOT NULL;
ALTER TABLE public.schedules DROP CONSTRAINT IF EXISTS schedules_created_by_fkey;
ALTER TABLE public.schedules ADD CONSTRAINT schedules_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.reports ALTER COLUMN reporter_id DROP NOT NULL;
ALTER TABLE public.reports DROP CONSTRAINT IF EXISTS reports_reporter_id_fkey;
ALTER TABLE public.reports ADD CONSTRAINT reports_reporter_id_fkey
  FOREIGN KEY (reporter_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.announcements ALTER COLUMN author_id DROP NOT NULL;
ALTER TABLE public.announcements DROP CONSTRAINT IF EXISTS announcements_author_id_fkey;
ALTER TABLE public.announcements ADD CONSTRAINT announcements_author_id_fkey
  FOREIGN KEY (author_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.club_settings (
  school_id uuid PRIMARY KEY REFERENCES public.schools(id) ON DELETE RESTRICT,
  theme_page text NOT NULL DEFAULT '#f3f5ef' CHECK (theme_page ~ '^#[0-9A-Fa-f]{6}$'),
  theme_ink text NOT NULL DEFAULT '#19332f' CHECK (theme_ink ~ '^#[0-9A-Fa-f]{6}$'),
  theme_font text NOT NULL DEFAULT 'DM Sans' CHECK (theme_font IN ('DM Sans', 'Noto Sans JP')),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.equipment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE RESTRICT,
  name text NOT NULL,
  borrower_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  borrowed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT equipment_name_not_blank CHECK (length(trim(name)) > 0),
  CONSTRAINT equipment_borrowed_state_consistent CHECK (
    (borrower_id IS NULL) = (borrowed_at IS NULL)
  )
);

CREATE OR REPLACE FUNCTION private.provision_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  registration_mode text;
  full_name_value text;
  school_name_value text;
  club_name_value text;
  invite_code_value text;
  part_value text;
  grade_text text;
  grade_value smallint;
  grade_as_of_value date;
  school_id_value uuid;
  admin_value boolean;
BEGIN
  registration_mode := NEW.raw_user_meta_data ->> 'registration_mode';
  IF registration_mode IS NULL OR pg_catalog.btrim(registration_mode) = '' THEN
    RETURN NEW;
  END IF;
  full_name_value := nullif(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'full_name'), '');
  part_value := nullif(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'part'), '');
  grade_text := nullif(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'grade'), '');

  IF full_name_value IS NULL THEN
    RAISE EXCEPTION '氏名を入力してください。';
  END IF;

  IF registration_mode = 'create' THEN
    school_name_value := nullif(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'school_name'), '');
    club_name_value := nullif(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'club_name'), '');
    IF school_name_value IS NULL OR club_name_value IS NULL THEN
      RAISE EXCEPTION '学校名と部活・団体名を入力してください。';
    END IF;

    INSERT INTO public.schools (school_name, club_name, created_by)
    VALUES (school_name_value, club_name_value, NEW.id)
    RETURNING id INTO school_id_value;
    admin_value := true;
  ELSIF registration_mode = 'join' THEN
    IF grade_text IS NULL OR grade_text !~ '^[1-3]$' THEN
      RAISE EXCEPTION '学年を選択してください。';
    END IF;
    grade_value := grade_text::smallint;
    grade_as_of_value := (pg_catalog.timezone('Asia/Tokyo', pg_catalog.now()))::date;
    invite_code_value := pg_catalog.upper(
      pg_catalog.btrim(NEW.raw_user_meta_data ->> 'invite_code')
    );
    IF invite_code_value IS NULL OR invite_code_value !~ '^[0-9A-F]{12}$' THEN
      RAISE EXCEPTION '招待コードの形式が正しくありません。';
    END IF;

    SELECT s.id INTO school_id_value
    FROM public.schools AS s
    WHERE s.invite_code = invite_code_value;
    IF school_id_value IS NULL THEN
      RAISE EXCEPTION '招待コードが見つかりません。コードを確認してください。';
    END IF;
    admin_value := false;
  ELSE
    RAISE EXCEPTION '登録方法が正しくありません。';
  END IF;

  INSERT INTO public.profiles (id, school_id, full_name, part, grade, grade_as_of, is_admin)
  VALUES (NEW.id, school_id_value, full_name_value, part_value, grade_value, grade_as_of_value, admin_value);
  INSERT INTO public.school_memberships (user_id, school_id, full_name, part, grade, grade_as_of, is_admin)
  VALUES (NEW.id, school_id_value, full_name_value, part_value, grade_value, grade_as_of_value, admin_value)
  ON CONFLICT (user_id, school_id) DO NOTHING;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION private.provision_auth_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS provision_profile_after_signup ON auth.users;
CREATE TRIGGER provision_profile_after_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.provision_auth_user();

CREATE OR REPLACE FUNCTION public.complete_profile_onboarding(
  p_registration_mode text,
  p_full_name text,
  p_grade smallint,
  p_part text,
  p_school_name text,
  p_club_name text,
  p_invite_code text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  user_id_value uuid := (SELECT auth.uid());
  school_id_value uuid;
  full_name_value text := nullif(pg_catalog.btrim(p_full_name), '');
  part_value text := nullif(pg_catalog.btrim(p_part), '');
  school_name_value text;
  club_name_value text;
  invite_code_value text;
  existing_profile public.profiles%ROWTYPE;
  grade_value smallint := p_grade;
  grade_as_of_value date;
  admin_value boolean := false;
BEGIN
  IF user_id_value IS NULL THEN
    RAISE EXCEPTION '認証が必要です。';
  END IF;

  SELECT profile.* INTO existing_profile
  FROM public.profiles AS profile
  WHERE profile.id = user_id_value
  FOR UPDATE;

  IF FOUND THEN
    IF existing_profile.is_onboarded THEN
      RETURN existing_profile.school_id;
    END IF;
    school_id_value := existing_profile.school_id;
    admin_value := existing_profile.is_admin;
    IF existing_profile.is_admin THEN
      full_name_value := existing_profile.full_name;
      part_value := existing_profile.part;
      grade_value := existing_profile.grade;
      grade_as_of_value := existing_profile.grade_as_of;
      UPDATE public.profiles SET is_onboarded = true WHERE id = user_id_value;
    ELSE
      IF full_name_value IS NULL THEN
        RAISE EXCEPTION 'ニックネーム・氏名を入力してください。';
      END IF;
      IF p_grade IS NULL OR p_grade NOT BETWEEN 1 AND 3 THEN
        RAISE EXCEPTION '学年を選択してください。';
      END IF;
      grade_value := p_grade;
      grade_as_of_value := (pg_catalog.timezone('Asia/Tokyo', pg_catalog.now()))::date;
      UPDATE public.profiles
      SET full_name = full_name_value,
          part = part_value,
          grade = grade_value,
          grade_as_of = grade_as_of_value,
          is_onboarded = true
      WHERE id = user_id_value;
    END IF;
  ELSIF p_registration_mode = 'create' THEN
    school_name_value := nullif(pg_catalog.btrim(p_school_name), '');
    club_name_value := nullif(pg_catalog.btrim(p_club_name), '');
    IF school_name_value IS NULL OR club_name_value IS NULL THEN
      RAISE EXCEPTION '学校名と部活・団体名を入力してください。';
    END IF;
    full_name_value := coalesce(
      full_name_value,
      school_name_value || ' ' || club_name_value || ' 管理者'
    );
    part_value := NULL;
    grade_value := NULL;
    grade_as_of_value := NULL;
    INSERT INTO public.schools (school_name, club_name, created_by)
    VALUES (school_name_value, club_name_value, user_id_value)
    RETURNING id INTO school_id_value;
    admin_value := true;
  ELSIF p_registration_mode = 'join' THEN
    IF full_name_value IS NULL THEN
      RAISE EXCEPTION 'ニックネーム・氏名を入力してください。';
    END IF;
    IF p_grade IS NULL OR p_grade NOT BETWEEN 1 AND 3 THEN
      RAISE EXCEPTION '学年を選択してください。';
    END IF;
    grade_value := p_grade;
    grade_as_of_value := (pg_catalog.timezone('Asia/Tokyo', pg_catalog.now()))::date;
    invite_code_value := pg_catalog.upper(pg_catalog.btrim(p_invite_code));
    IF invite_code_value IS NULL OR invite_code_value !~ '^[0-9A-F]{12}$' THEN
      RAISE EXCEPTION '招待コードは12桁の英数字で入力してください。';
    END IF;
    SELECT school.id INTO school_id_value
    FROM public.schools AS school
    WHERE school.invite_code = invite_code_value;
    IF school_id_value IS NULL THEN
      RAISE EXCEPTION '招待コードが見つかりません。コードを確認してください。';
    END IF;
  ELSE
    RAISE EXCEPTION '登録方法を選択してください。';
  END IF;

  IF existing_profile.id IS NOT NULL THEN
    UPDATE public.school_memberships
    SET full_name = full_name_value,
        part = part_value,
        grade = grade_value,
        grade_as_of = grade_as_of_value
    WHERE user_id = user_id_value AND school_id = school_id_value;
    IF NOT FOUND THEN
      INSERT INTO public.school_memberships (user_id, school_id, full_name, part, grade, grade_as_of, is_admin)
      VALUES (user_id_value, school_id_value, full_name_value, part_value, grade_value, grade_as_of_value, admin_value);
    END IF;
  ELSE
    INSERT INTO public.profiles (id, school_id, full_name, part, grade, grade_as_of, is_admin, is_onboarded)
    VALUES (user_id_value, school_id_value, full_name_value, part_value, grade_value, grade_as_of_value, admin_value, true);
    INSERT INTO public.school_memberships (user_id, school_id, full_name, part, grade, grade_as_of, is_admin)
    VALUES (user_id_value, school_id_value, full_name_value, part_value, grade_value, grade_as_of_value, admin_value)
    ON CONFLICT (user_id, school_id) DO NOTHING;
  END IF;

  RETURN school_id_value;
END;
$function$;

REVOKE ALL ON FUNCTION public.complete_profile_onboarding(text, text, smallint, text, text, text, text)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_profile_onboarding(text, text, smallint, text, text, text, text)
  TO authenticated;

CREATE INDEX IF NOT EXISTS profiles_school_id_idx ON public.profiles (school_id);
CREATE INDEX IF NOT EXISTS profiles_school_grade_name_idx ON public.profiles (school_id, grade, full_name);
CREATE INDEX IF NOT EXISTS school_memberships_school_grade_name_idx ON public.school_memberships (school_id, grade, full_name);
CREATE INDEX IF NOT EXISTS schedules_school_starts_idx ON public.schedules (school_id, starts_at);
CREATE INDEX IF NOT EXISTS reports_school_date_idx ON public.reports (school_id, report_date DESC);
CREATE INDEX IF NOT EXISTS reports_school_status_idx ON public.reports (school_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS songs_school_sort_idx ON public.songs (school_id, sort_reading);
CREATE INDEX IF NOT EXISTS announcements_school_created_idx ON public.announcements (school_id, created_at DESC);
CREATE INDEX IF NOT EXISTS equipment_school_name_idx ON public.equipment (school_id, name);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS schools_set_updated_at ON public.schools;
CREATE TRIGGER schools_set_updated_at
  BEFORE UPDATE ON public.schools
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS school_memberships_set_updated_at ON public.school_memberships;
CREATE TRIGGER school_memberships_set_updated_at
  BEFORE UPDATE ON public.school_memberships
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS schedules_set_updated_at ON public.schedules;
CREATE TRIGGER schedules_set_updated_at
  BEFORE UPDATE ON public.schedules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS reports_set_updated_at ON public.reports;
CREATE TRIGGER reports_set_updated_at
  BEFORE UPDATE ON public.reports
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS songs_set_updated_at ON public.songs;
CREATE TRIGGER songs_set_updated_at
  BEFORE UPDATE ON public.songs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS club_settings_set_updated_at ON public.club_settings;
CREATE TRIGGER club_settings_set_updated_at
  BEFORE UPDATE ON public.club_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS equipment_set_updated_at ON public.equipment;
CREATE TRIGGER equipment_set_updated_at
  BEFORE UPDATE ON public.equipment
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Resolve the tenant from the authenticated user's server-provisioned profile.
-- SECURITY DEFINER avoids recursive profile RLS; the fixed empty search_path
-- and schema-qualified object names prevent search_path substitution attacks.
CREATE OR REPLACE FUNCTION private.current_school_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT p.school_id
  FROM public.profiles AS p
  WHERE p.id = (SELECT auth.uid())
  LIMIT 1
$function$;

CREATE OR REPLACE FUNCTION private.is_school_member(target_school_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.school_memberships AS m
    WHERE m.user_id = (SELECT auth.uid())
      AND m.school_id = target_school_id
  )
$function$;

CREATE OR REPLACE FUNCTION private.is_school_admin(target_school_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.school_memberships AS m
    WHERE m.user_id = (SELECT auth.uid())
      AND m.school_id = target_school_id
      AND m.is_admin
  )
$function$;

REVOKE ALL ON FUNCTION private.current_school_id() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_school_member(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_school_admin(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.current_school_id() TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_school_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_school_admin(uuid) TO authenticated;

ALTER TABLE public.school_memberships ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.club_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_deletion_feedback ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.account_deletion_feedback FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.account_deletion_feedback TO service_role;

DROP POLICY IF EXISTS school_memberships_read_group ON public.school_memberships;
CREATE POLICY school_memberships_read_group ON public.school_memberships
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT private.is_school_admin(school_id))
  );

DROP POLICY IF EXISTS schools_read_same_tenant ON public.schools;
CREATE POLICY schools_read_same_tenant ON public.schools
  FOR SELECT TO authenticated
  USING ((SELECT private.is_school_member(id)));

DROP POLICY IF EXISTS schools_update_admin ON public.schools;
CREATE POLICY schools_update_admin ON public.schools
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_school_admin(id)))
  WITH CHECK ((SELECT private.is_school_admin(id)));

DROP POLICY IF EXISTS profiles_read_same_tenant ON public.profiles;
CREATE POLICY profiles_read_same_tenant ON public.profiles
  FOR SELECT TO authenticated
  USING ((id = (SELECT auth.uid())) OR (SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS profiles_insert_admin ON public.profiles;
CREATE POLICY profiles_insert_admin ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_school_admin(school_id)));

DROP POLICY IF EXISTS profiles_update_self_or_admin ON public.profiles;
CREATE POLICY profiles_update_self_or_admin ON public.profiles
  FOR UPDATE TO authenticated
  USING (
    (id = (SELECT auth.uid()) AND school_id = (SELECT private.current_school_id()))
    OR (SELECT private.is_school_admin(school_id))
  )
  WITH CHECK (
    school_id = (SELECT private.current_school_id())
    AND (
      id = (SELECT auth.uid())
      OR (SELECT private.is_school_admin(school_id))
    )
    AND (NOT is_admin OR (SELECT private.is_school_admin(school_id)))
  );

DROP POLICY IF EXISTS profiles_delete_admin ON public.profiles;
CREATE POLICY profiles_delete_admin ON public.profiles
  FOR DELETE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)));

DROP POLICY IF EXISTS schedules_read_same_tenant ON public.schedules;
CREATE POLICY schedules_read_same_tenant ON public.schedules
  FOR SELECT TO authenticated
  USING ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS schedules_insert_admin ON public.schedules;
CREATE POLICY schedules_insert_admin ON public.schedules
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT private.is_school_member(school_id))
    AND created_by = (SELECT auth.uid())
    AND (SELECT private.is_school_admin(school_id))
  );

DROP POLICY IF EXISTS schedules_update_admin ON public.schedules;
CREATE POLICY schedules_update_admin ON public.schedules
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)))
  WITH CHECK ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS schedules_delete_admin ON public.schedules;
CREATE POLICY schedules_delete_admin ON public.schedules
  FOR DELETE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)));

DROP POLICY IF EXISTS reports_read_same_tenant ON public.reports;
CREATE POLICY reports_read_same_tenant ON public.reports
  FOR SELECT TO authenticated
  USING ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS reports_insert_same_tenant ON public.reports;
CREATE POLICY reports_insert_same_tenant ON public.reports
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT private.is_school_member(school_id))
    AND reporter_id = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS reports_update_admin ON public.reports;
CREATE POLICY reports_update_admin ON public.reports
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)))
  WITH CHECK ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS reports_delete_admin ON public.reports;
CREATE POLICY reports_delete_admin ON public.reports
  FOR DELETE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)));

DROP POLICY IF EXISTS songs_read_same_tenant ON public.songs;
CREATE POLICY songs_read_same_tenant ON public.songs
  FOR SELECT TO authenticated
  USING ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS songs_insert_admin ON public.songs;
CREATE POLICY songs_insert_admin ON public.songs
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_school_admin(school_id)));

DROP POLICY IF EXISTS songs_update_admin ON public.songs;
CREATE POLICY songs_update_admin ON public.songs
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)))
  WITH CHECK ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS songs_delete_admin ON public.songs;
CREATE POLICY songs_delete_admin ON public.songs
  FOR DELETE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)));

DROP POLICY IF EXISTS announcements_read_same_tenant ON public.announcements;
CREATE POLICY announcements_read_same_tenant ON public.announcements
  FOR SELECT TO authenticated
  USING ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS announcements_insert_admin ON public.announcements;
CREATE POLICY announcements_insert_admin ON public.announcements
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT private.is_school_member(school_id))
    AND author_id = (SELECT auth.uid())
    AND (SELECT private.is_school_admin(school_id))
  );

DROP POLICY IF EXISTS announcements_delete_admin ON public.announcements;
CREATE POLICY announcements_delete_admin ON public.announcements
  FOR DELETE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)));

DROP POLICY IF EXISTS club_settings_read_same_tenant ON public.club_settings;
CREATE POLICY club_settings_read_same_tenant ON public.club_settings
  FOR SELECT TO authenticated
  USING ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS club_settings_insert_admin ON public.club_settings;
CREATE POLICY club_settings_insert_admin ON public.club_settings
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT private.is_school_member(school_id))
    AND (SELECT private.is_school_admin(school_id))
  );

DROP POLICY IF EXISTS club_settings_update_admin ON public.club_settings;
CREATE POLICY club_settings_update_admin ON public.club_settings
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)))
  WITH CHECK ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS equipment_read_same_tenant ON public.equipment;
CREATE POLICY equipment_read_same_tenant ON public.equipment
  FOR SELECT TO authenticated
  USING ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS equipment_insert_admin ON public.equipment;
CREATE POLICY equipment_insert_admin ON public.equipment
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_school_admin(school_id)));

DROP POLICY IF EXISTS equipment_update_admin ON public.equipment;
CREATE POLICY equipment_update_admin ON public.equipment
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)))
  WITH CHECK ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS equipment_delete_admin ON public.equipment;
CREATE POLICY equipment_delete_admin ON public.equipment
  FOR DELETE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)));

-- RLS is necessary but table privileges are also required for Supabase roles.
REVOKE ALL ON TABLE public.schools, public.profiles, public.schedules,
  public.school_memberships, public.reports, public.songs, public.announcements, public.club_settings,
  public.equipment FROM anon, authenticated;

GRANT SELECT ON TABLE public.schools TO authenticated;
GRANT SELECT ON TABLE public.school_memberships TO authenticated;
GRANT UPDATE (school_name, club_name, google_account_email, google_drive_folder_url)
  ON public.schools TO authenticated;

GRANT SELECT, DELETE ON TABLE public.profiles TO authenticated;
GRANT INSERT (id, school_id, full_name, part, is_admin)
  ON public.profiles TO authenticated;
GRANT UPDATE (full_name, part, is_admin) ON public.profiles TO authenticated;

GRANT SELECT, DELETE ON TABLE public.schedules TO authenticated;
GRANT INSERT (school_id, title, content, starts_at, ends_at, location)
  ON public.schedules TO authenticated;
GRANT UPDATE (title, content, starts_at, ends_at, location)
  ON public.schedules TO authenticated;

GRANT SELECT, DELETE ON TABLE public.reports TO authenticated;
GRANT INSERT (school_id, kind, report_date, title, reason, arrival_at, photo_url)
  ON public.reports TO authenticated;
GRANT UPDATE (status) ON public.reports TO authenticated;

GRANT SELECT, DELETE ON TABLE public.songs TO authenticated;
GRANT INSERT (school_id, title, sort_reading, composer, arranger, drive_url, youtube_url, audio_file_path)
  ON public.songs TO authenticated;
GRANT UPDATE (title, sort_reading, composer, arranger, drive_url, youtube_url, audio_file_path)
  ON public.songs TO authenticated;

GRANT SELECT, DELETE ON TABLE public.announcements TO authenticated;
GRANT INSERT (school_id, author_id, title, body)
  ON public.announcements TO authenticated;

GRANT SELECT ON TABLE public.club_settings TO authenticated;
GRANT INSERT (school_id, theme_page, theme_ink, theme_font)
  ON public.club_settings TO authenticated;
GRANT UPDATE (theme_page, theme_ink, theme_font)
  ON public.club_settings TO authenticated;

GRANT SELECT ON TABLE public.equipment TO authenticated;
GRANT INSERT (school_id, name, borrower_id, borrowed_at)
  ON public.equipment TO authenticated;
GRANT UPDATE (name, borrower_id, borrowed_at)
  ON public.equipment TO authenticated;
GRANT DELETE ON TABLE public.equipment TO authenticated;

-- The auth.users trigger provisions the initial school/profile atomically.
-- Never expose the service-role key to clients.

-- Store report photos in a private bucket at <school_id>/<unique-file-name>.
INSERT INTO storage.buckets (id, name, public)
VALUES ('report-photos', 'report-photos', false)
ON CONFLICT (id) DO UPDATE SET public = false;

INSERT INTO storage.buckets (id, name, public)
VALUES ('song-audio', 'song-audio', false)
ON CONFLICT (id) DO UPDATE SET public = false;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'announcement-files',
  'announcement-files',
  false,
  52428800,
  ARRAY[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/avif',
    'image/heic',
    'image/heif',
    'image/bmp',
    'image/tiff'
  ]
)
ON CONFLICT (id) DO UPDATE
SET public = false,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS report_photos_read_same_tenant ON storage.objects;
CREATE POLICY report_photos_read_same_tenant ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'report-photos'
    AND (SELECT private.is_school_member(((storage.foldername(name))[1])::uuid))
  );

DROP POLICY IF EXISTS report_photos_upload_same_tenant ON storage.objects;
CREATE POLICY report_photos_upload_same_tenant ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'report-photos'
    AND (SELECT private.is_school_member(((storage.foldername(name))[1])::uuid))
  );

DROP POLICY IF EXISTS report_photos_delete_admin ON storage.objects;
CREATE POLICY report_photos_delete_admin ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'report-photos'
    AND (SELECT private.is_school_admin(((storage.foldername(name))[1])::uuid))
  );

DROP POLICY IF EXISTS song_audio_read_same_tenant ON storage.objects;
CREATE POLICY song_audio_read_same_tenant ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'song-audio'
    AND (SELECT private.is_school_member(((storage.foldername(name))[1])::uuid))
  );

DROP POLICY IF EXISTS song_audio_upload_admin ON storage.objects;
CREATE POLICY song_audio_upload_admin ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'song-audio'
    AND (SELECT private.is_school_admin(((storage.foldername(name))[1])::uuid))
  );

DROP POLICY IF EXISTS song_audio_update_admin ON storage.objects;
CREATE POLICY song_audio_update_admin ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'song-audio'
    AND (SELECT private.is_school_admin(((storage.foldername(name))[1])::uuid))
  )
  WITH CHECK (
    bucket_id = 'song-audio'
    AND (SELECT private.is_school_admin(((storage.foldername(name))[1])::uuid))
  );

DROP POLICY IF EXISTS song_audio_delete_admin ON storage.objects;
CREATE POLICY song_audio_delete_admin ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'song-audio'
    AND (SELECT private.is_school_admin(((storage.foldername(name))[1])::uuid))
  );

DROP POLICY IF EXISTS announcement_files_read_same_tenant ON storage.objects;
CREATE POLICY announcement_files_read_same_tenant ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'announcement-files'
    AND (SELECT private.is_school_member(((storage.foldername(name))[1])::uuid))
  );

DROP POLICY IF EXISTS announcement_files_upload_admin ON storage.objects;
CREATE POLICY announcement_files_upload_admin ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'announcement-files'
    AND (SELECT private.is_school_admin(((storage.foldername(name))[1])::uuid))
  );

-- Realtime only works for tables included in the Supabase publication.
DO $publication$
DECLARE
  table_name text;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_publication WHERE pubname = 'supabase_realtime'
  ) THEN
    RAISE EXCEPTION 'Supabase publication supabase_realtime does not exist';
  END IF;

  FOREACH table_name IN ARRAY ARRAY[
    'schools', 'profiles', 'school_memberships', 'schedules', 'reports', 'songs',
    'announcements', 'club_settings', 'equipment'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_catalog.pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = table_name
    ) THEN
      EXECUTE pg_catalog.format(
        'ALTER PUBLICATION %I ADD TABLE public.%I',
        'supabase_realtime', table_name
      );
    END IF;
  END LOOP;
END;
$publication$;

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