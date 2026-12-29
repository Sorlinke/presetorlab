-- ============================================================================
-- PresetorLab v2.0 — Development Seed Data (Uji Coba Lokal / Vault)
-- Ganti 'alvin.test@gmail.com' dengan Gmail pribadimu untuk mengetes /vault.
-- ============================================================================

INSERT INTO public.skill_packs
  (id, slug, code, title, purchase_type, style_label, summary, duration_label, version, price_idr, lynk_product_id, lynk_checkout_url, is_published)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'am-01-arsip-kinetic', 'AM-01', 'Arsip Kinetic', 'single', 'Ala Alight Motion', 'Tipografi kinetik tegas ala editan AM dengan overshoot halus dan cut ritmis.', '00:18', 'v1.0', 10000, 'PLACEHOLDER-SATUAN-01', 'https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-01', TRUE),
  ('11111111-1111-4111-8111-111111111102', 'am-02-blueprint-zoom', 'AM-02', 'Blueprint Zoom', 'single', 'Ala Alight Motion', 'Transisi zoom-in/zoom-out kamera mulus dengan grid teknis dan gerak elastis.', '00:22', 'v1.0', 15000, 'PLACEHOLDER-SATUAN-02', 'https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-02', TRUE),
  ('11111111-1111-4111-8111-111111111103', 'am-03-sketsa-whip-cut', 'AM-03', 'Sketsa Whip Cut', 'single', 'Ala Alight Motion', 'Patahan whip-pan cepat ala AM lengkap dengan motion blur arah dan framing rapat.', '00:15', 'v1.0', 8000, 'PLACEHOLDER-SATUAN-03', 'https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-03', TRUE),
  ('11111111-1111-4111-8111-111111111104', 'am-04-geometrik-60', 'AM-04', 'Geometrik 60', 'single', 'Ala Alight Motion', 'Bentuk geometris 60fps dengan sinkronisasi ketukan dan rotasi keyframe presisi.', '00:20', 'v1.0', 12000, 'PLACEHOLDER-SATUAN-04', 'https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-04', TRUE),
  ('11111111-1111-4111-8111-111111111105', 'am-05-editorial-slide', 'AM-05', 'Editorial Slide', 'single', 'Ala Alight Motion', 'Gerakan kartu editorial bertumpuk dengan easing silky khas editan reels modern.', '00:24', 'v1.0', 15000, 'PLACEHOLDER-SATUAN-05', 'https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-05', TRUE),
  ('99999999-9999-4999-8999-999999999999', 'member-lifetime-all-access', 'VIP', 'Member Lifetime All-Access', 'member_lifetime', 'Ala Alight Motion', 'Akses seumur hidup ke seluruh koleksi .zip skill di Member Vault + rilis baru.', 'ALL', 'v1.0', 35000, 'PLACEHOLDER-MEMBER-LIFETIME', 'https://lynk.id/presetorlab/PLACEHOLDER-MEMBER-LIFETIME', TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.skill_assets
  (pack_id, zip_filename, zip_size_kb, storage_path, install_guide_md, changelog)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'am-01-arsip-kinetic.zip', 420, 'packs/am-01-arsip-kinetic.zip', '1. Ekstrak am-01-arsip-kinetic.zip ke folder skills AI.\n2. Kirim prompt racikan.', 'v1.0 — Rilis perdana'),
  ('11111111-1111-4111-8111-111111111102', 'am-02-blueprint-zoom.zip', 510, 'packs/am-02-blueprint-zoom.zip', '1. Pasang am-02-blueprint-zoom.zip ke AI.\n2. Kirim prompt racikan.', 'v1.0 — Rilis perdana'),
  ('11111111-1111-4111-8111-111111111103', 'am-03-sketsa-whip-cut.zip', 380, 'packs/am-03-sketsa-whip-cut.zip', '1. Pasang am-03-sketsa-whip-cut.zip ke AI.\n2. Kirim prompt racikan.', 'v1.0 — Rilis perdana'),
  ('11111111-1111-4111-8111-111111111104', 'am-04-geometrik-60.zip', 465, 'packs/am-04-geometrik-60.zip', '1. Pasang am-04-geometrik-60.zip ke AI.\n2. Kirim prompt racikan.', 'v1.0 — Rilis perdana'),
  ('11111111-1111-4111-8111-111111111105', 'am-05-editorial-slide.zip', 490, 'packs/am-05-editorial-slide.zip', '1. Pasang am-05-editorial-slide.zip ke AI.\n2. Kirim prompt racikan.', 'v1.0 — Rilis eksklusif Member Vault')
ON CONFLICT DO NOTHING;

-- Baris uji coba Member Lifetime untuk testing /vault (ganti dengan Gmail asli kamu)
INSERT INTO public.entitlements (user_email, pack_id, lynk_order_id, status)
VALUES ('erlanggasans021@gmail.com', '99999999-9999-4999-8999-999999999999', 'DEV-SEED-ORDER-001', 'active')
ON CONFLICT (lynk_order_id) DO NOTHING;
