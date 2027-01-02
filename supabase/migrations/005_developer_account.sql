-- ============================================================================
-- Presetor.id: Grant Developer All-Access Account (erlanggasans021@gmail.com)
-- Aman & idempoten: memberi akses penuh semua kategori + RLS member_bundles.
-- ============================================================================

INSERT INTO public.entitlements
  (user_email, pack_id, lynk_order_id, status)
SELECT
  'erlanggasans021@gmail.com',
  p.id,
  'DEV-ALL-ACCESS-OWNER',
  'active'
FROM public.skill_packs p
WHERE p.slug = 'paket-all-access'
   OR p.purchase_type IN ('all_access_lifetime', 'member_lifetime')
ORDER BY (p.slug = 'paket-all-access') DESC
LIMIT 1
ON CONFLICT (lynk_order_id) DO UPDATE
SET status = 'active';
