-- ============================================================================
-- Presetor.id: Sinkronisasi Final Paket Lifetime, Video Editor & Google Drive v2.2
-- 100% Aman, Idempoten & Non-Destruktif (kebal bentrok ID/slug lama).
-- ============================================================================

DO $$
DECLARE
  c_name TEXT;
  rec RECORD;
BEGIN
  -- 0. Pastikan constraint category_slug mencakup 'video-editor'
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

  -- 1. Sinkronisasi aman 4 Paket Lifetime (cek by ID dulu, lalu slug, baru INSERT)
  FOR rec IN
    SELECT * FROM (VALUES
      ('99999999-9999-4999-8999-999999999901'::uuid, 'paket-alight-motion', 'PKT-AM', 'Lifetime Alight Motion', 'category_lifetime', 'alight-motion', ARRAY['alight-motion']::text[], 'Alight Motion', 'Akses seumur hidup kategori Alight Motion dengan update terus tanpa biaya tambahan.', 'v2.2', 39400, 'g4g4wgopgnk6', 'https://lynk.id/yorukai/g4g4wgopgnk6', TRUE),
      ('99999999-9999-4999-8999-999999999905'::uuid, 'paket-video-editor',  'PKT-VE', 'Lifetime Video Editor',  'category_lifetime', 'video-editor',  ARRAY['video-editor']::text[],  'Video Editor',  'Akses seumur hidup kategori Video Editor dengan update terus tanpa biaya tambahan.',  'v2.2', 12000, 'd0m0zn66pj4g', 'https://lynk.id/yorukai/d0m0zn66pj4g', TRUE),
      ('99999999-9999-4999-8999-999999999904'::uuid, 'paket-animasi',       'PKT-ANM','Lifetime Animasi',       'category_lifetime', 'animasi-2d',    ARRAY['animasi-2d','animasi-3d']::text[], 'Animasi 2D & 3D', 'Akses seumur hidup kategori Animasi 2D & Animasi 3D dengan update terus tanpa biaya tambahan.', 'v1.0', 0, 'PLACEHOLDER-PAKET-ANIMASI', 'https://lynk.id/yorukai/PLACEHOLDER-PAKET-ANIMASI', FALSE),
      ('99999999-9999-4999-8999-999999999999'::uuid, 'paket-all-access',    'PKT-ALL','Lifetime All-Access',    'all_access_lifetime','all',          ARRAY['alight-motion','video-editor','animasi-2d','animasi-3d','bonus']::text[], 'All-Access', 'Akses seumur hidup semua kategori + Bonus dengan update terus tanpa biaya tambahan.', 'v2.2', 56750, '3kwk8gnglm2v', 'https://lynk.id/yorukai/3kwk8gnglm2v', TRUE)
    ) AS t(p_id, p_slug, p_code, p_title, p_type, p_cat, p_unlocks, p_style, p_summary, p_ver, p_price, p_pid, p_url, p_pub)
  LOOP
    IF EXISTS (SELECT 1 FROM public.skill_packs WHERE id = rec.p_id) THEN
      UPDATE public.skill_packs
      SET
        slug = CASE
          WHEN EXISTS (SELECT 1 FROM public.skill_packs s2 WHERE s2.slug = rec.p_slug AND s2.id <> rec.p_id)
          THEN slug
          ELSE rec.p_slug
        END,
        code = rec.p_code,
        title = rec.p_title,
        purchase_type = rec.p_type,
        category_slug = rec.p_cat,
        unlocks_categories = rec.p_unlocks,
        style_label = rec.p_style,
        summary = rec.p_summary,
        version = rec.p_ver,
        price_idr = rec.p_price,
        lynk_product_id = rec.p_pid,
        lynk_checkout_url = rec.p_url,
        is_published = rec.p_pub
      WHERE id = rec.p_id;
    ELSIF EXISTS (SELECT 1 FROM public.skill_packs WHERE slug = rec.p_slug) THEN
      UPDATE public.skill_packs
      SET
        code = rec.p_code,
        title = rec.p_title,
        purchase_type = rec.p_type,
        category_slug = rec.p_cat,
        unlocks_categories = rec.p_unlocks,
        style_label = rec.p_style,
        summary = rec.p_summary,
        version = rec.p_ver,
        price_idr = rec.p_price,
        lynk_product_id = rec.p_pid,
        lynk_checkout_url = rec.p_url,
        is_published = rec.p_pub
      WHERE slug = rec.p_slug;
    ELSE
      INSERT INTO public.skill_packs
        (id, slug, code, title, purchase_type, category_slug, unlocks_categories, style_label, summary, duration_label, version, price_idr, lynk_product_id, lynk_checkout_url, is_published)
      VALUES
        (rec.p_id, rec.p_slug, rec.p_code, rec.p_title, rec.p_type, rec.p_cat, rec.p_unlocks, rec.p_style, rec.p_summary, 'ALL', rec.p_ver, rec.p_price, rec.p_pid, rec.p_url, rec.p_pub);
    END IF;
  END LOOP;
END $$;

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
WHERE p.id = '99999999-9999-4999-8999-999999999999'
   OR p.slug = 'paket-all-access'
   OR p.purchase_type IN ('all_access_lifetime', 'member_lifetime')
ORDER BY (p.id = '99999999-9999-4999-8999-999999999999') DESC
LIMIT 1
ON CONFLICT (lynk_order_id) DO UPDATE SET
  status = 'active',
  pack_id = EXCLUDED.pack_id;
