BEGIN;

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

COMMIT;
