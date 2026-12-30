-- ============================================================================
-- Presetor.id: 0-Storage Supabase Upgrade (Google Drive Member Bundles)
-- Aman dijalankan di Supabase yang SUDAH LIVE!
-- Supabase hanya dipakai untuk Login Google + verifikasi Entitlements &
-- menyimpan link Google Drive paket Member secara terproteksi RLS.
-- TIDAK menghapus data/member lama, TIDAK memakai Supabase Storage.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.member_bundles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_slug TEXT NOT NULL UNIQUE CHECK (
    category_slug IN ('alight-motion', 'animasi-2d', 'motion-graphics', 'bonus')
  ),
  bundle_name TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT 'v8.0',
  slash_command TEXT NOT NULL,
  expires_at DATE,
  gdrive_download_url TEXT NOT NULL DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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

-- Seed awal 4 bundle gabungan (ganti gdrive_download_url dengan link Google Drive aslimu)
INSERT INTO public.member_bundles
  (category_slug, bundle_name, version, slash_command, expires_at, gdrive_download_url, is_published)
VALUES
  ('alight-motion', 'Skill Alight Motion', 'v8.0', '/presetor-motion', '2027-01-31', 'https://drive.google.com/file/d/PLACEHOLDER-SKILL-ALIGHT-MOTION-V8/view', TRUE),
  ('animasi-2d', 'Skill Animasi 2', 'Segera Hadir', '/presetor-animasi2', NULL, '', FALSE),
  ('motion-graphics', 'Skill Motion Graphics', 'Segera Hadir', '/presetor-mograph', NULL, '', FALSE),
  ('bonus', 'Skill Bonus All-Access', 'Segera Hadir', '/presetor-bonus', NULL, '', FALSE)
ON CONFLICT (category_slug) DO NOTHING;
