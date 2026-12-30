-- ============================================================================
-- Presetor.id: Sinkronisasi Harga Paket Terbaru & Link Google Drive Member v1.0
-- Aman dijalankan setelah 003_gdrive_zero_storage.sql (hanya UPDATE metadata).
-- ============================================================================

UPDATE public.member_bundles
SET
  bundle_name = 'Skill Alight Motion',
  version = 'v1.0',
  slash_command = '/presetor-motion',
  expires_at = '2027-01-29',
  gdrive_download_url = 'https://drive.google.com/file/d/1JLuc_5CxTrcjckQteIidbxXS0a856BfH/view?usp=drivesdk',
  is_published = TRUE,
  updated_at = NOW()
WHERE category_slug = 'alight-motion';

UPDATE public.skill_packs
SET price_idr = 35000
WHERE slug = 'paket-alight-motion';

UPDATE public.skill_packs
SET price_idr = 20000
WHERE slug = 'paket-animasi';

UPDATE public.skill_packs
SET price_idr = 45000
WHERE slug = 'paket-all-access'
   OR purchase_type IN ('all_access_lifetime', 'member_lifetime');
