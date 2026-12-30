-- ============================================================================
-- Presetor.id: 0-Storage Supabase Upgrade (Google Drive Member Bundles + 3 Paket)
-- Aman dijalankan di Supabase yang SUDAH LIVE!
-- Supabase hanya dipakai untuk Login Google + verifikasi Entitlements &
-- menyimpan link Google Drive paket Member secara terproteksi RLS.
-- TIDAK menghapus data/member lama, TIDAK memakai Supabase Storage.
-- ============================================================================

-- 1. Pastikan constraint category_slug di skill_packs juga menerima 'animasi-3d'
DO $$
DECLARE
  c_name TEXT;
BEGIN
  IF to_regclass('public.skill_packs') IS NOT NULL THEN
    FOR c_name IN
      SELECT conname
      FROM pg_constraint
      WHERE conrelid = 'public.skill_packs'::regclass
        AND contype = 'c'
        AND pg_get_constraintdef(oid) ILIKE '%category_slug%'
    LOOP
      EXECUTE format('ALTER TABLE public.skill_packs DROP CONSTRAINT %I', c_name);
    END LOOP;

    ALTER TABLE public.skill_packs
      ADD CONSTRAINT skill_packs_category_slug_check
      CHECK (category_slug IN ('alight-motion', 'animasi-2d', 'animasi-3d', 'motion-graphics', 'bonus', 'all'));
  END IF;
END $$;

-- 2. Sinkronkan paket Lifetime di skill_packs (3 paket: Alight Motion, Animasi 2D & 3D, All-Access)
INSERT INTO public.skill_packs
  (id, slug, code, title, purchase_type, category_slug, unlocks_categories, style_label, summary, duration_label, version, price_idr, lynk_product_id, lynk_checkout_url, is_published)
VALUES
  ('99999999-9999-4999-8999-999999999904', 'paket-animasi', 'PKT-ANM', 'Lifetime Member Animasi', 'category_lifetime', 'animasi-2d', ARRAY['animasi-2d', 'animasi-3d'], 'Animasi 2D & 3D', 'Akses seumur hidup kategori Animasi 2D dan Animasi 3D (segera hadir).', 'ALL', 'v1.0', 20000, 'PLACEHOLDER-PAKET-ANIMASI', 'https://lynk.id/presetorid/PLACEHOLDER-PAKET-ANIMASI', FALSE)
ON CONFLICT (slug) DO NOTHING;

UPDATE public.skill_packs
SET unlocks_categories = ARRAY['alight-motion', 'animasi-2d', 'animasi-3d', 'bonus']
WHERE purchase_type IN ('all_access_lifetime', 'member_lifetime');

-- 3. Tabel RLS-protected `member_bundles` untuk link Google Drive paket Member (0 Storage)
CREATE TABLE IF NOT EXISTS public.member_bundles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_slug TEXT NOT NULL UNIQUE CHECK (
    category_slug IN ('alight-motion', 'animasi-2d', 'animasi-3d', 'bonus')
  ),
  bundle_name TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT 'v8.0',
  slash_command TEXT NOT NULL,
  expires_at DATE,
  gdrive_download_url TEXT NOT NULL DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Jika tabel sudah terlanjur dibuat sebelumnya, perbarui CHECK constraint agar mendukung 'animasi-3d'
DO $$
DECLARE
  c_name TEXT;
BEGIN
  FOR c_name IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.member_bundles'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%category_slug%'
  LOOP
    EXECUTE format('ALTER TABLE public.member_bundles DROP CONSTRAINT %I', c_name);
  END LOOP;

  ALTER TABLE public.member_bundles
    ADD CONSTRAINT member_bundles_category_slug_check
    CHECK (category_slug IN ('alight-motion', 'animasi-2d', 'animasi-3d', 'bonus'));
END $$;

ALTER TABLE public.member_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_bundles FORCE ROW LEVEL SECURITY;

-- anon DIBLOKIR TOTAL (0 baris: link Google Drive Member tidak bisa di-scrape publik).
-- authenticated hanya bisa melihat baris bundle pada kategori yang dibuka paket aktifnya.
DROP POLICY IF EXISTS "Members can view unlocked category bundles" ON public.member_bundles;
CREATE POLICY "Members can view unlocked category bundles"
  ON public.member_bundles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.entitlements e
      JOIN public.skill_packs owned_pack
        ON owned_pack.id = e.pack_id
      WHERE LOWER(e.user_email) = LOWER(auth.jwt() ->> 'email')
        AND e.status = 'active'
        AND (
          owned_pack.purchase_type IN ('all_access_lifetime', 'member_lifetime')
          OR (
            owned_pack.purchase_type = 'category_lifetime'
            AND member_bundles.category_slug = ANY(owned_pack.unlocks_categories)
          )
        )
    )
  );

-- Seed 4 bundle kategori (alight-motion sudah terisi folder Google Drive Presetor.id;
-- nanti bisa diganti ke link file .zip spesifik kapan saja langsung di Table Editor)
INSERT INTO public.member_bundles
  (category_slug, bundle_name, version, slash_command, expires_at, gdrive_download_url, is_published)
VALUES
  ('alight-motion', 'Skill Alight Motion', 'v1.0', '/presetor-motion', '2027-01-29', 'https://drive.google.com/file/d/1JLuc_5CxTrcjckQteIidbxXS0a856BfH/view?usp=drivesdk', TRUE),
  ('animasi-2d', 'Skill Animasi 2D', 'Segera Hadir', '/presetor-2d', NULL, '', FALSE),
  ('animasi-3d', 'Skill Animasi 3D', 'Segera Hadir', '/presetor-3d', NULL, '', FALSE),
  ('bonus', 'Skill Bonus All-Access', 'Segera Hadir', '/presetor-bonus', NULL, '', FALSE)
ON CONFLICT (category_slug) DO UPDATE
SET
  bundle_name = EXCLUDED.bundle_name,
  slash_command = EXCLUDED.slash_command,
  gdrive_download_url = CASE
    WHEN public.member_bundles.gdrive_download_url = ''
      OR public.member_bundles.gdrive_download_url ILIKE '%PLACEHOLDER%'
    THEN EXCLUDED.gdrive_download_url
    ELSE public.member_bundles.gdrive_download_url
  END,
  updated_at = NOW();
