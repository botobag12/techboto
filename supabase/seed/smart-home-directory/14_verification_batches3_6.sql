-- Verification batches 3-6.
SELECT entity_type,count(*) FROM public.directory_basic_listings WHERE status='basic-approved' GROUP BY entity_type ORDER BY entity_type;
SELECT count(*) AS brands_with_logos FROM public.brands WHERE logo_media_id IS NOT NULL;
