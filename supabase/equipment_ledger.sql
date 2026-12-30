-- 楽器・備品台帳。個体ごとの管理情報と、部員が更新する稼働状況を分離して保持します。
BEGIN;

CREATE TABLE IF NOT EXISTS public.equipment_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL DEFAULT '備品',
  management_code text,
  condition text NOT NULL DEFAULT '良好',
  usage_status text NOT NULL DEFAULT '空き（保管中）',
  current_user_name text,
  shareable_to_gatti boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT equipment_ledger_name_not_blank CHECK (pg_catalog.length(pg_catalog.btrim(name)) > 0),
  CONSTRAINT equipment_ledger_name_len CHECK (pg_catalog.length(name) <= 120),
  CONSTRAINT equipment_ledger_category_len CHECK (pg_catalog.length(category) <= 40),
  CONSTRAINT equipment_ledger_management_code_len CHECK (management_code IS NULL OR pg_catalog.length(management_code) <= 80),
  CONSTRAINT equipment_ledger_condition_valid CHECK (condition IN ('良好', '要調整', '修理中', '不良')),
  CONSTRAINT equipment_ledger_usage_status_valid CHECK (usage_status IN ('使用中', '空き（保管中）', '貸出可', '修理・調整中')),
  CONSTRAINT equipment_ledger_current_user_name_len CHECK (current_user_name IS NULL OR pg_catalog.length(current_user_name) <= 120),
  CONSTRAINT equipment_ledger_notes_len CHECK (notes IS NULL OR pg_catalog.length(notes) <= 2000)
);

CREATE INDEX IF NOT EXISTS equipment_ledger_school_name_idx
  ON public.equipment_ledger (school_id, name);
CREATE INDEX IF NOT EXISTS equipment_ledger_school_status_idx
  ON public.equipment_ledger (school_id, usage_status, category);

CREATE OR REPLACE FUNCTION private.equipment_ledger_set_audit_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at := pg_catalog.now();
  NEW.updated_by := auth.uid();
  RETURN NEW;
END;
$function$;
REVOKE ALL ON FUNCTION private.equipment_ledger_set_audit_fields() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS equipment_ledger_set_audit_fields ON public.equipment_ledger;
CREATE TRIGGER equipment_ledger_set_audit_fields
  BEFORE INSERT OR UPDATE ON public.equipment_ledger
  FOR EACH ROW EXECUTE FUNCTION private.equipment_ledger_set_audit_fields();

ALTER TABLE public.equipment_ledger ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.equipment_ledger FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS equipment_ledger_read_member ON public.equipment_ledger;
CREATE POLICY equipment_ledger_read_member ON public.equipment_ledger
  FOR SELECT TO authenticated
  USING ((SELECT private.is_school_member(school_id)));

DROP POLICY IF EXISTS equipment_ledger_insert_admin ON public.equipment_ledger;
CREATE POLICY equipment_ledger_insert_admin ON public.equipment_ledger
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_school_admin(school_id)));

DROP POLICY IF EXISTS equipment_ledger_update_admin ON public.equipment_ledger;
CREATE POLICY equipment_ledger_update_admin ON public.equipment_ledger
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)))
  WITH CHECK ((SELECT private.is_school_admin(school_id)));

DROP POLICY IF EXISTS equipment_ledger_delete_admin ON public.equipment_ledger;
CREATE POLICY equipment_ledger_delete_admin ON public.equipment_ledger
  FOR DELETE TO authenticated
  USING ((SELECT private.is_school_admin(school_id)));

GRANT SELECT ON TABLE public.equipment_ledger TO authenticated;
GRANT INSERT (school_id, name, category, management_code, condition, usage_status, current_user_name, shareable_to_gatti, notes)
  ON public.equipment_ledger TO authenticated;
GRANT UPDATE (name, category, management_code, condition, usage_status, current_user_name, shareable_to_gatti, notes)
  ON public.equipment_ledger TO authenticated;
GRANT DELETE ON TABLE public.equipment_ledger TO authenticated;

CREATE OR REPLACE FUNCTION public.set_equipment_ledger_status(
  p_item_id uuid,
  p_usage_status text,
  p_current_user_name text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  target_school_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'ログインが必要です。';
  END IF;

  IF p_usage_status NOT IN ('使用中', '空き（保管中）', '貸出可', '修理・調整中') THEN
    RAISE EXCEPTION '使用ステータスが正しくありません。';
  END IF;

  SELECT school_id INTO target_school_id
  FROM public.equipment_ledger
  WHERE id = p_item_id;

  IF target_school_id IS NULL OR NOT private.is_school_member(target_school_id) THEN
    RAISE EXCEPTION 'この台帳を更新する権限がありません。';
  END IF;

  UPDATE public.equipment_ledger
  SET usage_status = p_usage_status,
      current_user_name = CASE
        WHEN p_usage_status = '空き（保管中）' THEN NULL
        ELSE NULLIF(pg_catalog.btrim(p_current_user_name), '')
      END
  WHERE id = p_item_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.set_equipment_ledger_status(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_equipment_ledger_status(uuid, text, text) TO authenticated;

COMMIT;