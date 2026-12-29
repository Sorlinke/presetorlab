-- ============================================================================
-- PresetorLab v3.0: Development Seed Data (Multi-Category Packages + Satuan)
-- Ganti 'alvin.test@gmail.com' dengan Gmail pribadimu untuk uji /vault.
-- ============================================================================

INSERT INTO public.skill_packs
  (id, slug, code, title, purchase_type, category_slug, unlocks_categories, style_label, summary, duration_label, version, price_idr, lynk_product_id, lynk_checkout_url, is_published)
VALUES
  -- 5 Gaya Alight Motion (Satuan)
  ('11111111-1111-4111-8111-111111111101', 'am-01-arsip-kinetic', 'AM-01', 'Arsip Kinetic', 'single', 'alight-motion', ARRAY['alight-motion'], 'Alight Motion', 'Tipografi kinetik tegas ala editan AM dengan overshoot halus dan cut ritmis.', '00:18', 'v1.0', 10000, 'PLACEHOLDER-SATUAN-01', 'https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-01', TRUE),
  ('11111111-1111-4111-8111-111111111102', 'am-02-blueprint-zoom', 'AM-02', 'Blueprint Zoom', 'single', 'alight-motion', ARRAY['alight-motion'], 'Alight Motion', 'Transisi zoom kamera mulus dengan garis teknis blueprint dan gerak elastis.', '00:22', 'v1.0', 15000, 'PLACEHOLDER-SATUAN-02', 'https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-02', TRUE),
  ('11111111-1111-4111-8111-111111111103', 'am-03-sketsa-whip-cut', 'AM-03', 'Sketsa Whip Cut', 'single', 'alight-motion', ARRAY['alight-motion'], 'Alight Motion', 'Patahan whip-pan cepat ala AM lengkap dengan motion blur arah dan framing rapat.', '00:15', 'v1.0', 8000, 'PLACEHOLDER-SATUAN-03', 'https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-03', TRUE),
  ('11111111-1111-4111-8111-111111111104', 'am-04-geometrik-60', 'AM-04', 'Geometrik 60', 'single', 'alight-motion', ARRAY['alight-motion'], 'Alight Motion', 'Bentuk geometris 60fps dengan sinkronisasi ketukan dan rotasi keyframe presisi.', '00:20', 'v1.0', 12000, 'PLACEHOLDER-SATUAN-04', 'https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-04', TRUE),
  ('11111111-1111-4111-8111-111111111105', 'am-05-editorial-slide', 'AM-05', 'Editorial Slide', 'single', 'alight-motion', ARRAY['alight-motion'], 'Alight Motion', 'Gerakan kartu editorial bertumpuk dengan easing halus untuk konten reels.', '00:24', 'v1.0', 15000, 'PLACEHOLDER-SATUAN-05', 'https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-05', TRUE),

  -- Paket Lifetime per Kategori & All-Access (masing-masing punya produk Lynk.id sendiri)
  ('99999999-9999-4999-8999-999999999901', 'paket-alight-motion', 'PKT-AM', 'Paket Alight Motion', 'category_lifetime', 'alight-motion', ARRAY['alight-motion'], 'Alight Motion', 'Akses seumur hidup khusus seluruh koleksi gaya Alight Motion dan pembaruannya.', 'ALL', 'v1.0', 35000, 'PLACEHOLDER-PAKET-ALIGHT-MOTION', 'https://lynk.id/presetorlab/PLACEHOLDER-PAKET-ALIGHT-MOTION', TRUE),
  ('99999999-9999-4999-8999-999999999902', 'paket-animasi-2d', 'PKT-2D', 'Paket Animasi 2D', 'category_lifetime', 'animasi-2d', ARRAY['animasi-2d'], 'Animasi 2D', 'Akses seumur hidup khusus kategori Animasi 2D (segera hadir).', 'ALL', 'v1.0', 35000, 'PLACEHOLDER-PAKET-ANIMASI-2D', 'https://lynk.id/presetorlab/PLACEHOLDER-PAKET-ANIMASI-2D', FALSE),
  ('99999999-9999-4999-8999-999999999903', 'paket-motion-graphics', 'PKT-MG', 'Paket Motion Graphics', 'category_lifetime', 'motion-graphics', ARRAY['motion-graphics'], 'Motion Graphics', 'Akses seumur hidup khusus kategori Motion Graphics (segera hadir).', 'ALL', 'v1.0', 35000, 'PLACEHOLDER-PAKET-MOTION-GRAPHICS', 'https://lynk.id/presetorlab/PLACEHOLDER-PAKET-MOTION-GRAPHICS', FALSE),
  ('99999999-9999-4999-8999-999999999999', 'paket-all-access', 'PKT-ALL', 'Lifetime All-Access', 'all_access_lifetime', 'all', ARRAY['alight-motion', 'animasi-2d', 'motion-graphics', 'bonus'], 'All-Access', 'Akses seumur hidup ke semua kategori gaya plus kategori Bonus eksklusif.', 'ALL', 'v1.0', 79000, 'PLACEHOLDER-PAKET-ALL-ACCESS', 'https://lynk.id/presetorlab/PLACEHOLDER-PAKET-ALL-ACCESS', TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.skill_assets
  (pack_id, zip_filename, zip_size_kb, storage_path, install_guide_md, changelog)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'am-01-arsip-kinetic.zip', 420, 'packs/am-01-arsip-kinetic.zip', '1. Unduh file skill.\n2. Kirim file ke AI kalian.\n3. Ceritakan ide videomu.\n4. Jawab pertanyaan dari AI.', 'v1.0: Rilis perdana'),
  ('11111111-1111-4111-8111-111111111102', 'am-02-blueprint-zoom.zip', 510, 'packs/am-02-blueprint-zoom.zip', '1. Unduh file skill.\n2. Kirim file ke AI kalian.\n3. Ceritakan ide videomu.\n4. Jawab pertanyaan dari AI.', 'v1.0: Rilis perdana'),
  ('11111111-1111-4111-8111-111111111103', 'am-03-sketsa-whip-cut.zip', 380, 'packs/am-03-sketsa-whip-cut.zip', '1. Unduh file skill.\n2. Kirim file ke AI kalian.\n3. Ceritakan ide videomu.\n4. Jawab pertanyaan dari AI.', 'v1.0: Rilis perdana'),
  ('11111111-1111-4111-8111-111111111104', 'am-04-geometrik-60.zip', 465, 'packs/am-04-geometrik-60.zip', '1. Unduh file skill.\n2. Kirim file ke AI kalian.\n3. Ceritakan ide videomu.\n4. Jawab pertanyaan dari AI.', 'v1.0: Rilis perdana'),
  ('11111111-1111-4111-8111-111111111105', 'am-05-editorial-slide.zip', 490, 'packs/am-05-editorial-slide.zip', '1. Unduh file skill.\n2. Kirim file ke AI kalian.\n3. Ceritakan ide videomu.\n4. Jawab pertanyaan dari AI.', 'v1.0: Rilis perdana')
ON CONFLICT DO NOTHING;

-- Baris uji coba All-Access untuk testing /vault (ganti dengan Gmail asli kamu)
INSERT INTO public.entitlements (user_email, pack_id, lynk_order_id, status)
VALUES ('alvin.test@gmail.com', '99999999-9999-4999-8999-999999999999', 'DEV-SEED-ORDER-001', 'active')
ON CONFLICT (lynk_order_id) DO NOTHING;
