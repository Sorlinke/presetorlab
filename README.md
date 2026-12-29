# Presetor.id: Multi-Category Skill Store & Member Area

Website etalase dan Member Area milik **Alvin** untuk menjual koleksi skill AI pembuat video motion. Dilengkapi identitas visual orisinal **Warm Paper + Vermilion Orange + Espresso** (Light Mode default + Obsidian Dark toggle), Split Studio Hero dengan Monitor Preview `9:16` interaktif, Tabbed 4-Category Showcase (**Alight Motion**, **Animasi 2D**, **Motion Graphics**, **Bonus**), paket Lifetime terpisah per kategori & All-Access dengan link Lynk.id masing-masing, Galeri Beli Satuan dengan filter + pencarian, Timeline 4 Langkah Cara Pakai, Login Google, Racik Prompt khusus Member, Webhook Lynk.id, serta Private Storage Signed URL 60 detik.

## Cara Jalankan & Uji Lokal

1. **Jalankan seluruh tes fungsional, RLS per-kategori, keamanan, & anti-slop:**
   ```bash
   npm test
   ```
2. **Jalankan server lokal (preview langsung tanpa perlu akun cloud):**
   ```bash
   npx serve public
   # atau dengan Cloudflare Pages Functions:
   npx wrangler pages dev public
   ```
   Buka `http://localhost:3000` (atau `:8788`) untuk Home, dan `/vault` untuk Member Area.
   Untuk simulasi paket di lokal tanpa backend, tambahkan parameter:
   - `/vault` (default: Lifetime All-Access + Bonus)
   - `/vault?plan=alight-motion` (simulasi member Paket Alight Motion: tab Animasi 2D, Motion Graphics, dan Bonus tampil terkunci beserta banner upgrade)
   - `/vault?plan=locked` (simulasi akun login yang belum membeli paket)
   - `/vault?plan=unauth` (simulasi tampilan Login Google sebelum masuk)

## Cara Atur Kategori, Nama Paket, & Link Lynk.id

Buka `public/js/config.js`:
- **`STYLE_CATEGORIES`**: ubah `status: "coming_soon"` menjadi `"available"` saat kategori `animasi-2d`, `motion-graphics`, atau `bonus` siap dirilis.
- **`PACKAGE_CATALOG`**: isi `lynkProductId` dan `lynkCheckoutUrl` terpisah untuk tiap paket (`paket-alight-motion`, `paket-all-access`, `paket-animasi-2d`, `paket-motion-graphics`).
- **`SKILL_CATALOG`**: tambahkan gaya baru atau ganti `previewVideoUrl` (HTTPS MP4/WebM) dan `lynkCheckoutUrl` satuan per gaya.

## Cara Deploy ke Produksi (Rp0/bulan)

1. **Supabase:**
   - Buat proyek gratis di Supabase -> buka **SQL Editor** -> jalankan `supabase/migrations/001_init_presetorlab.sql` lalu `supabase/seed_dev.sql` (sesuaikan `lynk_product_id` asli kamu).
   - Aktifkan **Google OAuth** di *Authentication -> Providers -> Google*.
   - Unggah file `.zip` skill asli ke bucket **Private** `skill-presets` (folder `packs/`).
2. **Cloudflare Pages:**
   - Hubungkan repo GitHub ini ke Cloudflare Pages (`Build output directory: public`).
   - Isi **Environment Variables** sesuai `.env.example` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `LYNK_MERCHANT_KEY`).
3. **Webhook Lynk.id:**
   - Di Dashboard Lynk.id (*Settings -> Integrations -> Webhooks*), tempel `https://<domain-kamu>/api/webhook/lynk` dan salin `Merchant Key` ke Cloudflare Pages Environment Variables.
