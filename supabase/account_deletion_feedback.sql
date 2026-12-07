BEGIN;

CREATE TABLE IF NOT EXISTS public.account_deletion_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reason text NOT NULL CHECK (reason IN (
    'missing_features', 'difficult_to_use', 'infrequent_use',
    'switched_service', 'organization_closed', 'other'
  )),
  details text NOT NULL DEFAULT '' CHECK (length(details) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.account_deletion_feedback ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.account_deletion_feedback FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.account_deletion_feedback TO service_role;

COMMIT;
