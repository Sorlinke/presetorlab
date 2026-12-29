-- ============================================================================
-- PresetorLab v2.0 -> v3.0: SAFE NON-DESTRUCTIVE UPGRADE MIGRATION
-- Aman dijalankan langsung di Supabase yang SUDAH LIVE!
-- TIDAK menghapus tabel, TIDAK menghapus member/entitlements lama,
-- dan TIDAK menyentuh file .zip di Private Bucket `skill-presets`.
-- ============================================================================

-- 1. Tambahkan kolom baru secara aman jika belum ada
ALTER TABLE public.skill_packs
  ADD COLUMN IF NOT EXISTS category_slug TEXT NOT NULL DEFAULT 'alight-motion';

ALTER TABLE public.skill_packs
  ADD COLUMN IF NOT EXISTS unlocks_categories TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

-- 2. Perluas CHECK constraint `purchase_type` (tetap menerima 'member_lifetime' lama)
DO $$
DECLARE
  c_name TEXT;
BEGIN
  FOR c_name IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.skill_packs'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%purchase_type%'
  LOOP
    EXECUTE format('ALTER TABLE public.skill_packs DROP CONSTRAINT %I', c_name);
  END LOOP;
END $$;

ALTER TABLE public.skill_packs
  ADD CONSTRAINT skill_packs_purchase_type_check
  CHECK (purchase_type IN ('single', 'member_lifetime', 'category_lifetime', 'all_access_lifetime'));

-- 3. Tambahkan CHECK constraint `category_slug`
DO $$
DECLARE
  c_name TEXT;
BEGIN
  FOR c_name IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.skill_packs'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%category_slug%'
  LOOP
    EXECUTE format('ALTER TABLE public.skill_packs DROP CONSTRAINT %I', c_name);
  END LOOP;
END $$;

ALTER TABLE public.skill_packs
  ADD CONSTRAINT skill_packs_category_slug_check
  CHECK (category_slug IN ('alight-motion', 'animasi-2d', 'motion-graphics', 'bonus', 'all'));

CREATE INDEX IF NOT EXISTS idx_skill_packs_category ON public.skill_packs (category_slug);

-- 4. Isi metadata kategori untuk row lama tanpa menghapus data/entitlements yang sudah ada
UPDATE public.skill_packs
SET
  category_slug = 'alight-motion',
  unlocks_categories = ARRAY['alight-motion']
WHERE purchase_type = 'single'
  AND (unlocks_categories IS NULL OR cardinality(unlocks_categories) = 0);

-- Upgrade paket lama 'member-lifetime-all-access' (UUID 99999999-...) agar member lama
-- otomatis tetap aktif sebagai All-Access (atau ubah ke 'category_lifetime' + ARRAY['alight-motion'] jika diinginkan)
UPDATE public.skill_packs
SET
  purchase_type = 'all_access_lifetime',
  category_slug = 'all',
  unlocks_categories = ARRAY['alight-motion', 'animasi-2d', 'motion-graphics', 'bonus']
WHERE purchase_type = 'member_lifetime';

-- 5. Tambahkan paket per-kategori baru (tidak menimpa row yang sudah ada di DB live)
INSERT INTO public.skill_packs
  (id, slug, code, title, purchase_type, category_slug, unlocks_categories, style_label, summary, duration_label, version, price_idr, lynk_product_id, lynk_checkout_url, is_published)
VALUES
  ('99999999-9999-4999-8999-999999999901', 'paket-alight-motion', 'PKT-AM', 'Paket Alight Motion', 'category_lifetime', 'alight-motion', ARRAY['alight-motion'], 'Alight Motion', 'Akses seumur hidup khusus seluruh koleksi gaya Alight Motion dan pembaruannya.', 'ALL', 'v1.0', 35000, 'PLACEHOLDER-PAKET-ALIGHT-MOTION', 'https://lynk.id/presetorlab/PLACEHOLDER-PAKET-ALIGHT-MOTION', TRUE),
  ('99999999-9999-4999-8999-999999999902', 'paket-animasi-2d', 'PKT-2D', 'Paket Animasi 2D', 'category_lifetime', 'animasi-2d', ARRAY['animasi-2d'], 'Animasi 2D', 'Akses seumur hidup khusus kategori Animasi 2D (segera hadir).', 'ALL', 'v1.0', 35000, 'PLACEHOLDER-PAKET-ANIMASI-2D', 'https://lynk.id/presetorlab/PLACEHOLDER-PAKET-ANIMASI-2D', FALSE),
  ('99999999-9999-4999-8999-999999999903', 'paket-motion-graphics', 'PKT-MG', 'Paket Motion Graphics', 'category_lifetime', 'motion-graphics', ARRAY['motion-graphics'], 'Motion Graphics', 'Akses seumur hidup khusus kategori Motion Graphics (segera hadir).', 'ALL', 'v1.0', 35000, 'PLACEHOLDER-PAKET-MOTION-GRAPHICS', 'https://lynk.id/presetorlab/PLACEHOLDER-PAKET-MOTION-GRAPHICS', FALSE)
ON CONFLICT (slug) DO NOTHING;

-- Tambahkan paket All-Access hanya jika ID 99999999-... belum dipakai paket lama
INSERT INTO public.skill_packs
  (id, slug, code, title, purchase_type, category_slug, unlocks_categories, style_label, summary, duration_label, version, price_idr, lynk_product_id, lynk_checkout_url, is_published)
VALUES
  ('99999999-9999-4999-8999-999999999999', 'paket-all-access', 'PKT-ALL', 'Lifetime All-Access', 'all_access_lifetime', 'all', ARRAY['alight-motion', 'animasi-2d', 'motion-graphics', 'bonus'], 'All-Access', 'Akses seumur hidup ke semua kategori gaya plus kategori Bonus eksklusif.', 'ALL', 'v1.0', 79000, 'PLACEHOLDER-PAKET-ALL-ACCESS', 'https://lynk.id/presetorlab/PLACEHOLDER-PAKET-ALL-ACCESS', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 6. Perbarui RLS policy `skill_assets` (support paket kategori, All-Access, & legacy member_lifetime)
DROP POLICY IF EXISTS "Active lifetime members can view skill assets" ON public.skill_assets;
DROP POLICY IF EXISTS "Members can view unlocked category assets" ON public.skill_assets;
CREATE POLICY "Members can view unlocked category assets"
  ON public.skill_assets
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.skill_packs target_pack
      JOIN public.entitlements e
        ON LOWER(e.user_email) = LOWER(auth.jwt() ->> 'email')
       AND e.status = 'active'
      JOIN public.skill_packs owned_pack
        ON owned_pack.id = e.pack_id
      WHERE target_pack.id = skill_assets.pack_id
        AND (
          owned_pack.purchase_type IN ('all_access_lifetime', 'member_lifetime')
          OR (
            owned_pack.purchase_type = 'category_lifetime'
            AND target_pack.category_slug = ANY(owned_pack.unlocks_categories)
          )
        )
    )
  );
