-- ============================================================================
-- PresetorLab v2.0 — Initial Schema & Strict Row Level Security (Supabase)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Metadata Publik Paket Skill (.zip satuan & Member Lifetime)
CREATE TABLE IF NOT EXISTS public.skill_packs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  purchase_type TEXT NOT NULL CHECK (purchase_type IN ('single', 'member_lifetime')),
  style_label TEXT NOT NULL DEFAULT 'Ala Alight Motion',
  summary TEXT NOT NULL,
  preview_video_url TEXT DEFAULT '',
  duration_label TEXT DEFAULT '00:18',
  version TEXT NOT NULL DEFAULT 'v1.0',
  price_idr INTEGER NOT NULL CHECK (price_idr >= 0),
  prompt_options_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  lynk_product_id TEXT,
  lynk_checkout_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Aset Berbayar (.zip di Private Bucket) — TERKUNCI RLS TOTAL UNTUK NON-MEMBER
CREATE TABLE IF NOT EXISTS public.skill_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pack_id UUID NOT NULL REFERENCES public.skill_packs(id) ON DELETE CASCADE,
  zip_filename TEXT NOT NULL,
  zip_size_kb INTEGER NOT NULL DEFAULT 0,
  storage_path TEXT NOT NULL CHECK (storage_path ~ '^[a-zA-Z0-9._/-]+\.zip$' AND storage_path NOT LIKE '%..%'),
  install_guide_md TEXT NOT NULL,
  changelog TEXT NOT NULL DEFAULT 'v1.0 — Rilis perdana',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Hak Akses Member Lifetime (Diisi eksklusif oleh server Webhook Lynk.id)
CREATE TABLE IF NOT EXISTS public.entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email TEXT NOT NULL CHECK (user_email = LOWER(user_email)),
  pack_id UUID NOT NULL REFERENCES public.skill_packs(id) ON DELETE RESTRICT,
  lynk_order_id TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_entitlements_email_lower ON public.entitlements (LOWER(user_email));
CREATE INDEX IF NOT EXISTS idx_skill_assets_pack_id ON public.skill_assets (pack_id);
CREATE INDEX IF NOT EXISTS idx_skill_packs_lynk_product ON public.skill_packs (lynk_product_id);

-- ============================================================================
-- STRICT ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.skill_packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_packs FORCE ROW LEVEL SECURITY;

ALTER TABLE public.skill_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_assets FORCE ROW LEVEL SECURITY;

ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entitlements FORCE ROW LEVEL SECURITY;

-- skill_packs: publik hanya boleh SELECT yang sudah published
DROP POLICY IF EXISTS "Public can view published skill packs" ON public.skill_packs;
CREATE POLICY "Public can view published skill packs"
  ON public.skill_packs
  FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE);

-- entitlements: user login hanya boleh SELECT miliknya sendiri; INSERT/UPDATE/DELETE diblokir dari klien
DROP POLICY IF EXISTS "Users can view own entitlements" ON public.entitlements;
CREATE POLICY "Users can view own entitlements"
  ON public.entitlements
  FOR SELECT
  TO authenticated
  USING (LOWER(user_email) = LOWER(auth.jwt() ->> 'email'));

-- skill_assets: anon DIBLOKIR TOTAL (0 baris); authenticated hanya jika Member Lifetime aktif
DROP POLICY IF EXISTS "Active lifetime members can view skill assets" ON public.skill_assets;
CREATE POLICY "Active lifetime members can view skill assets"
  ON public.skill_assets
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.entitlements e
      JOIN public.skill_packs p ON p.id = e.pack_id
      WHERE LOWER(e.user_email) = LOWER(auth.jwt() ->> 'email')
        AND e.status = 'active'
        AND p.purchase_type = 'member_lifetime'
    )
  );

-- ============================================================================
-- PRIVATE STORAGE BUCKET (`skill-presets`) — PUBLIC = FALSE
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('skill-presets', 'skill-presets', FALSE)
ON CONFLICT (id) DO UPDATE SET public = FALSE;
