-- ============================================================================
-- Presetor.id: Grant Developer All-Access Account (erlanggasans021@gmail.com)
-- Aman & idempoten: memberi akses penuh semua kategori + RLS member_bundles.
-- ============================================================================

INSERT INTO public.entitlements
  (user_email, pack_id, status, lynk_order_id, amount_idr)
SELECT
  'erlanggasans021@gmail.com',
  p.id,
  'active',
  'DEV-ALL-ACCESS-OWNER',
  0
FROM public.skill_packs p
WHERE p.slug = 'paket-all-access'
   OR p.purchase_type IN ('all_access_lifetime', 'member_lifetime')
ORDER BY (p.slug = 'paket-all-access') DESC
LIMIT 1
ON CONFLICT (user_email, pack_id) DO UPDATE
SET status = 'active';
