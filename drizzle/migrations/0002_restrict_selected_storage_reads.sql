DROP POLICY "Visitors read published images" ON storage.objects;
ALTER POLICY "Staff read module files" ON storage.objects TO authenticated USING (
  bucket_id = 'private'
  AND EXISTS (
    SELECT 1 FROM public.user_roles r
    WHERE r.user_id = (SELECT auth.uid())
  )
  AND public.can_view((storage.foldername(name))[1])
);