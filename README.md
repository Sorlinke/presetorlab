# PresetorLab v2.0 — Full-Stack Web (Alight Motion `.ZIP` Skill)

Website etalase & Member Vault milik **Alvin** untuk menjual paket `.zip` skill AI pembuat video bergaya ala Alight Motion, lengkap dengan fitur **Racik Prompt**, **Dark/Light Mode**, **Login Google**, **Webhook Lynk.id**, dan **Private Storage Signed URL 60 detik**.

## Cara Jalankan & Uji Lokal

1. **Jalankan seluruh tes bug, error, & keamanan:**
   ```bash
   npm test
   ```
2. **Jalankan server lokal (preview langsung tanpa perlu akun cloud):**
   ```bash
   npx serve public
   # atau dengan Cloudflare Pages Functions:
   npx wrangler pages dev public
   ```
   Buka `http://localhost:8788` (Home) dan `http://localhost:8788/vault` (Member Vault — ada Dev Preview Switcher di lokal untuk mengetes state Unlocked, Locked RLS 0, Error 403, dan Skeleton).

## Cara Deploy ke Produksi (Rp0/bulan)

1. **Supabase:**
   - Buat proyek gratis di Supabase → buka **SQL Editor** → jalankan `supabase/migrations/001_init_presetorlab.sql`.
   - Aktifkan **Google OAuth** di *Authentication → Providers → Google*.
   - Unggah file `.zip` skill asli ke bucket **Private** `skill-presets` (folder `packs/`).
2. **Cloudflare Pages:**
   - Hubungkan repo GitHub ini ke Cloudflare Pages (`Build output directory: public`).
   - Isi **Environment Variables** di dashboard Cloudflare Pages sesuai `.env.example` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `LYNK_MERCHANT_KEY`).
3. **Konfigurasi Publik & Link Lynk.id:**
   - Buka `public/js/config.js`, isi `SUPABASE_PUBLIC_CONFIG` (URL & Anon Key publik) dan ganti URL `PLACEHOLDER` dengan link produk Lynk.id asli kamu.
4. **Webhook Lynk.id:**
   - Di Dashboard Lynk.id (*Settings → Integrations → Webhooks*), tempel `https://<domain-kamu>/api/webhook/lynk` dan salin `Merchant Key` ke Cloudflare Pages Environment Variables.

## Contoh Tes Webhook Lokal via `curl`

```bash
curl -X POST http://localhost:8788/api/webhook/lynk \
  -H "Content-Type: application/json" \
  -H "x-lynk-merchant-key: YOUR_LYNK_MERCHANT_KEY_SECRET" \
  -d '{
    "event": "order.paid",
    "data": {
      "order_id": "LYNK-TEST-001",
      "status": "paid",
      "customer_email": "alvin.test@gmail.com",
      "product_id": "PLACEHOLDER-MEMBER-LIFETIME"
    }
  }'
```
