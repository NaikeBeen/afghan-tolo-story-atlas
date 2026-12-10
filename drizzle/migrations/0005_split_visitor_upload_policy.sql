DROP POLICY IF EXISTS "Visitors add form attachments" ON storage.objects;

CREATE POLICY "Signed-in people add their own form attachments" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'private'
    AND owner_id = (SELECT auth.uid()::text)
    AND name ~ '^(cooperation|quality|careers)/uploads/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|doc|docx|jpg|png)$'
  );

CREATE POLICY "Visitors add unowned form attachments" ON storage.objects
  FOR INSERT TO anon
  WITH CHECK (
    bucket_id = 'private'
    AND owner_id IS NULL
    AND (SELECT auth.uid()) IS NULL
    AND name ~ '^(cooperation|quality|careers)/uploads/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|doc|docx|jpg|png)$'
  );