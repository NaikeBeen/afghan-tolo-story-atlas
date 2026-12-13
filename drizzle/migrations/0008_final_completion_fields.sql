ALTER TABLE public.company_documents ADD COLUMN is_sample boolean NOT NULL DEFAULT false;
ALTER TABLE public.clients ADD COLUMN country text, ADD COLUMN partnership_type text, ADD COLUMN is_sample boolean NOT NULL DEFAULT false;
ALTER TABLE public.events ADD COLUMN gallery_paths text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.news_articles ADD COLUMN gallery_paths text[] NOT NULL DEFAULT '{}', ADD COLUMN featured boolean NOT NULL DEFAULT false;

DROP POLICY "Visitors read visible rows" ON public.company_documents;
CREATE POLICY "Visitors read visible rows" ON public.company_documents FOR SELECT TO anon USING (published AND (verified OR is_sample));
DROP POLICY "Visible rows or staff" ON public.company_documents;
CREATE POLICY "Visible rows or staff" ON public.company_documents FOR SELECT TO authenticated USING ((published AND (verified OR is_sample)) OR (SELECT public.can_view('content')));

DROP POLICY "Visitors read public contact settings" ON public.site_settings;
CREATE POLICY "Visitors read public contact settings" ON public.site_settings FOR SELECT TO anon, authenticated
  USING (key = ANY (ARRAY['address','business_hours','phone_2','email_2','whatsapp','facebook','instagram','tiktok','youtube','linkedin','map_url','slogan']));