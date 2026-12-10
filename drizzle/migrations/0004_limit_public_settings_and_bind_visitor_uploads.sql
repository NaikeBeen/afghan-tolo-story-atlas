DROP POLICY IF EXISTS "Visible rows or staff" ON public.site_settings;
DROP POLICY IF EXISTS "Visitors read visible rows" ON public.site_settings;

CREATE POLICY "Visitors read public contact settings" ON public.site_settings
  FOR SELECT TO anon, authenticated
  USING (key IN ('address','business_hours','phone_2','email_2','whatsapp','facebook','instagram','tiktok','youtube','linkedin'));

CREATE POLICY "Staff read all settings" ON public.site_settings
  FOR SELECT TO authenticated
  USING ((SELECT public.can_view('content')));

DROP POLICY IF EXISTS "Visitors add form attachments" ON storage.objects;

CREATE POLICY "Visitors add form attachments" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    bucket_id = 'private'
    AND name ~ '^(cooperation|quality|careers)/uploads/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|doc|docx|jpg|png)$'
    AND owner_id IS NOT DISTINCT FROM (SELECT auth.uid()::text)
  );