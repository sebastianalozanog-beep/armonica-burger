ALTER TABLE public.products ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();

CREATE POLICY "admin_product_photos_write" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'productos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin_product_photos_update" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'productos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin_product_photos_delete" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'productos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin_product_photos_read" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'productos' AND public.has_role(auth.uid(), 'admin'));