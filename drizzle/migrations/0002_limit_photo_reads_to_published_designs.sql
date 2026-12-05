DROP POLICY IF EXISTS "Anyone can view jewellery photos" ON storage.objects;
CREATE POLICY "Visitors can view published jewellery photos" ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'jewellery-photos' AND EXISTS (SELECT 1 FROM public.designs d WHERE d.image_path = storage.objects.name));
CREATE POLICY "Owner can view all jewellery photos" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'jewellery-photos' AND public.has_role(auth.uid(), 'admin'::public.app_role));