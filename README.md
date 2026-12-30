# Presetor.id: Skill AI Video Motion Graphics 3D & Animasi (0 Storage Supabase)

Website etalase dan Member Area milik **Alvin** dengan arsitektur ringan **0 Storage Supabase**:
- **Supabase** hanya dipakai untuk **Login Google (Auth)** + verifikasi hak akses paket Member (`entitlements` & tabel `member_bundles` terproteksi RLS).
- **Google Drive** dipakai untuk distribusi seluruh file `.zip` (satuan via Lynk.id & paket `.zip` gabungan Member di **Menu Unduh Skill**).
- **Single-Source Catalog** di `public/js/config.js`: tambah 1 skill baru -> otomatis muncul di **Katalog Satuan** (lengkap dengan Preview Prompt 1 & 2 sebelum beli) sekaligus tersinkron ke **Katalog Gaya Member** (3 tab prompt + Slash Command + Prompt ke-3 Custom Lengkap) dan terhitung otomatis di **Menu Unduh Skill**.

## Cara Jalankan & Uji Lokal

```powershell
npm test
npx serve public
```

## Cara Update Supabase ke Mode 0-Storage Google Drive

1. Jalankan [003_gdrive_zero_storage.sql](supabase/migrations/003_gdrive_zero_storage.sql) di **Supabase -> SQL Editor** (aman, tidak menghapus data/member lama).
2. Buka **Supabase -> Table Editor -> `member_bundles`**, lalu isi kolom `gdrive_download_url`, `version`, dan `expires_at` sesuai hasil build dari alat lokal `presetor-packager` (`PRESETOR_BUILDER.bat`).
3. Tidak perlu mengunggah file `.zip` apa pun ke Supabase Storage!
