-- ============================================================================
-- Presetor.id: Sinkronisasi Final Paket Lifetime, Video Editor & Google Drive v2.2
-- 100% Aman & Non-Destruktif (tidak menghapus tabel atau data pembelian lama).
-- ============================================================================

DO $$
DECLARE
  c_name TEXT;
BEGIN
  IF to_regclass('public.skill_packs') IS NOT NULL THEN
    FOR c_name IN
      SELECT conname FROM pg_constraint
      WHERE conrelid = 'public.skill_packs'::regclass
        AND contype = 'c'
        AND pg_get_constraintdef(oid) ILIKE '%category_slug%'
    LOOP
      EXECUTE format('ALTER TABLE public.skill_packs DROP CONSTRAINT %I', c_name);
    END LOOP;

    ALTER TABLE public.skill_packs
      ADD CONSTRAINT skill_packs_category_slug_check
      CHECK (category_slug IN ('alight-motion', 'animasi-2d', 'animasi-3d', 'video-editor', 'motion-graphics', 'bonus', 'all'));
  END IF;

  IF to_regclass('public.member_bundles') IS NOT NULL THEN
    FOR c_name IN
      SELECT conname FROM pg_constraint
      WHERE conrelid = 'public.member_bundles'::regclass
        AND contype = 'c'
        AND pg_get_constraintdef(oid) ILIKE '%category_slug%'
    LOOP
      EXECUTE format('ALTER TABLE public.member_bundles DROP CONSTRAINT %I', c_name);
    END LOOP;

    ALTER TABLE public.member_bundles
      ADD CONSTRAINT member_bundles_category_slug_check
      CHECK (category_slug IN ('alight-motion', 'animasi-2d', 'animasi-3d', 'video-editor', 'bonus'));
  END IF;
END $$;

-- 1. Sinkronisasi 4 Paket Lifetime (Alight Motion, Video Editor, Animasi, All-Access)
INSERT INTO public.skill_packs
  (id, slug, code, title, purchase_type, category_slug, unlocks_categories, style_label, summary, duration_label, version, price_idr, lynk_product_id, lynk_checkout_url, is_published)
VALUES
  ('99999999-9999-4999-8999-999999999901', 'paket-alight-motion', 'PKT-AM', 'Lifetime Alight Motion', 'category_lifetime', 'alight-motion', ARRAY['alight-motion'], 'Alight Motion', 'Akses seumur hidup kategori Alight Motion dengan update terus tanpa biaya tambahan.', 'ALL', 'v2.2', 39400, 'g4g4wgopgnk6', 'https://lynk.id/yorukai/g4g4wgopgnk6', TRUE),
  ('99999999-9999-4999-8999-999999999905', 'paket-video-editor', 'PKT-VE', 'Lifetime Video Editor', 'category_lifetime', 'video-editor', ARRAY['video-editor'], 'Video Editor', 'Akses seumur hidup kategori Video Editor dengan update terus tanpa biaya tambahan.', 'ALL', 'v2.2', 12000, 'd0m0zn66pj4g', 'https://lynk.id/yorukai/d0m0zn66pj4g', TRUE),
  ('99999999-9999-4999-8999-999999999904', 'paket-animasi', 'PKT-ANM', 'Lifetime Animasi', 'category_lifetime', 'animasi-2d', ARRAY['animasi-2d', 'animasi-3d'], 'Animasi 2D & 3D', 'Akses seumur hidup kategori Animasi 2D & Animasi 3D dengan update terus tanpa biaya tambahan.', 'ALL', 'v1.0', 0, 'PLACEHOLDER-PAKET-ANIMASI', 'https://lynk.id/yorukai/PLACEHOLDER-PAKET-ANIMASI', FALSE),
  ('99999999-9999-4999-8999-999999999999', 'paket-all-access', 'PKT-ALL', 'Lifetime All-Access', 'all_access_lifetime', 'all', ARRAY['alight-motion', 'video-editor', 'animasi-2d', 'animasi-3d', 'bonus'], 'All-Access', 'Akses seumur hidup semua kategori + Bonus dengan update terus tanpa biaya tambahan.', 'ALL', 'v2.2', 56750, '3kwk8gnglm2v', 'https://lynk.id/yorukai/3kwk8gnglm2v', TRUE)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  purchase_type = EXCLUDED.purchase_type,
  category_slug = EXCLUDED.category_slug,
  unlocks_categories = EXCLUDED.unlocks_categories,
  summary = EXCLUDED.summary,
  version = EXCLUDED.version,
  price_idr = EXCLUDED.price_idr,
  lynk_product_id = EXCLUDED.lynk_product_id,
  lynk_checkout_url = EXCLUDED.lynk_checkout_url,
  is_published = EXCLUDED.is_published;

UPDATE public.skill_packs
SET unlocks_categories = ARRAY['alight-motion', 'video-editor', 'animasi-2d', 'animasi-3d', 'bonus']
WHERE purchase_type IN ('all_access_lifetime', 'member_lifetime');

-- 2. Sinkronisasi Menu Unduh Skill Member (Google Drive v2.2 terbaru)
INSERT INTO public.member_bundles
  (category_slug, bundle_name, version, slash_command, expires_at, gdrive_download_url, is_published)
VALUES
  ('alight-motion', 'Skill Alight Motion', 'v2.2', '/presetor-motion', '2027-02-14', 'https://drive.google.com/file/d/1D5YTsEN7HsXXGlBDVwOQQCy0TauroN4w/view?usp=drive_link', TRUE),
  ('video-editor', 'Skill Video Editor', 'v2.2', '/presetor-editor', '2027-02-02', 'https://drive.google.com/file/d/1pnk4pGcz2C6V85irFin4wk5TYcEnshxD/view?usp=drive_link', TRUE),
  ('animasi-2d', 'Skill Animasi 2D', 'Segera Hadir', '/presetor-animasi2d', NULL, '', FALSE),
  ('animasi-3d', 'Skill Animasi 3D', 'Segera Hadir', '/presetor-animasi3d', NULL, '', FALSE),
  ('bonus', 'Skill Bonus All-Access', 'Segera Hadir', '/presetor-bonus', NULL, '', FALSE)
ON CONFLICT (category_slug) DO UPDATE SET
  bundle_name = EXCLUDED.bundle_name,
  version = EXCLUDED.version,
  slash_command = EXCLUDED.slash_command,
  expires_at = EXCLUDED.expires_at,
  gdrive_download_url = EXCLUDED.gdrive_download_url,
  is_published = EXCLUDED.is_published;

-- 3. Pastikan akun Developer (erlanggasans021@gmail.com) tetap aktif penuh
INSERT INTO public.entitlements (user_email, pack_id, lynk_order_id, status)
SELECT
  'erlanggasans021@gmail.com',
  p.id,
  'DEV-ALL-ACCESS-OWNER',
  'active'
FROM public.skill_packs p
WHERE p.slug = 'paket-all-access'
LIMIT 1
ON CONFLICT (lynk_order_id) DO UPDATE SET
  status = 'active',
  pack_id = EXCLUDED.pack_id;
