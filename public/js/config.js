/**
 * Presetor.id: Konfigurasi Publik & Sumber Data Tunggal Katalog (ZERO SECRETS)
 * - Supabase hanya dipakai untuk Login Google & verifikasi Entitlements (0 Storage).
 * - Seluruh distribusi file .zip (Satuan & Member gabungan) menggunakan Google Drive.
 * - Tambah 1 item di SKILL_CATALOG -> otomatis muncul di Katalog Satuan, Katalog Member,
 *   dan terhitung otomatis di Menu Unduh Skill sesuai kategorinya.
 */

export const BRAND_NAME = "Presetor.id";

export const SUPABASE_PUBLIC_CONFIG = {
  url: globalThis.__PRESETORLAB_ENV__?.SUPABASE_URL || "https://dweucbnxkqjqfpruqdyo.supabase.co",
  anonKey:
    globalThis.__PRESETORLAB_ENV__?.SUPABASE_ANON_KEY ||
    "sb_publishable_78H4KGnlZ7wU5eZwxJmi2w_6k-RwSrt",
};

/**
 * 4 Kategori Utama di Katalog Satuan & Katalog Gaya Member.
 * Untuk mengaktifkan kategori mendatang, cukup ubah status -> "available".
 */
export const STYLE_CATEGORIES = [
  {
    id: "alight-motion",
    name: "Alight Motion",
    bundleName: "Skill Alight Motion",
    slashCommand: "/presetor-motion",
    status: "available",
    tierGroup: "category",
    tierLabel: "Paket Alight Motion atau All-Access",
    summary:
      "Gaya editan keyframe tegas, 3D photo motion, overshoot elastis, transisi whip cepat, dan kamera zoom ala Alight Motion.",
    packageSlug: "paket-alight-motion",
    accentTone: "coral",
  },
  {
    id: "animasi-2d",
    name: "Animasi 2",
    bundleName: "Skill Animasi 2",
    slashCommand: "/presetor-animasi2",
    status: "coming_soon",
    tierGroup: "category",
    tierLabel: "Paket Animasi 2 atau All-Access",
    summary:
      "Animasi karakter 2D, storytelling flat-vector, dan adegan narasi bergaya komik yang langsung dirakit AI.",
    packageSlug: "paket-animasi-2d",
    accentTone: "teal",
  },
  {
    id: "motion-graphics",
    name: "Motion Graphics",
    bundleName: "Skill Motion Graphics",
    slashCommand: "/presetor-mograph",
    status: "coming_soon",
    tierGroup: "category",
    tierLabel: "Paket Motion Graphics atau All-Access",
    summary:
      "Video penjelasan, data bergerak, dan infografis editorial untuk konten edukasi maupun profil produk.",
    packageSlug: "paket-motion-graphics",
    accentTone: "stone",
  },
  {
    id: "bonus",
    name: "Bonus",
    bundleName: "Skill Bonus All-Access",
    slashCommand: "/presetor-bonus",
    status: "coming_soon",
    tierGroup: "all_access_only",
    tierLabel: "Khusus Lifetime All-Access",
    summary:
      "Koleksi skill tambahan, pack transisi ekstra, dan preset eksperimental khusus member Lifetime All-Access.",
    packageSlug: "paket-all-access",
    accentTone: "berry",
  },
];

/**
 * Menu Unduh Skill Member: 1 file .zip gabungan per kategori di Google Drive (0 Storage Supabase).
 * Saat rilis versi baru lewat PRESETOR_BUILDER.bat, cukup perbarui version, expiresAt, & gdriveDownloadUrl
 * (dan baris terkait di Supabase `member_bundles` untuk proteksi RLS produksi).
 */
export const MEMBER_BUNDLES = [
  {
    id: "bundle-alight-motion",
    category: "alight-motion",
    name: "Skill Alight Motion",
    version: "v8.0",
    slashCommand: "/presetor-motion",
    expiresAt: "2027-01-31",
    status: "available",
    gdriveDownloadUrl: "https://drive.google.com/file/d/PLACEHOLDER-SKILL-ALIGHT-MOTION-V8/view",
    releaseNote:
      "Berisi seluruh gaya Alight Motion dalam 1 file .zip gabungan dengan slash command /presetor-motion dan Prompt ke-3 kustomisasi lengkap.",
  },
  {
    id: "bundle-animasi-2d",
    category: "animasi-2d",
    name: "Skill Animasi 2",
    version: "Segera Hadir",
    slashCommand: "/presetor-animasi2",
    expiresAt: "",
    status: "coming_soon",
    gdriveDownloadUrl: "",
    releaseNote:
      "Paket gabungan kategori Animasi 2 sedang disiapkan. Member All-Access otomatis bisa mengunduh di sini saat rilis.",
  },
  {
    id: "bundle-motion-graphics",
    category: "motion-graphics",
    name: "Skill Motion Graphics",
    version: "Segera Hadir",
    slashCommand: "/presetor-mograph",
    expiresAt: "",
    status: "coming_soon",
    gdriveDownloadUrl: "",
    releaseNote:
      "Paket gabungan kategori Motion Graphics sedang disiapkan. Member All-Access otomatis bisa mengunduh di sini saat rilis.",
  },
  {
    id: "bundle-bonus",
    category: "bonus",
    name: "Skill Bonus All-Access",
    version: "Segera Hadir",
    slashCommand: "/presetor-bonus",
    expiresAt: "",
    status: "coming_soon",
    gdriveDownloadUrl: "",
    releaseNote:
      "Koleksi transisi ekstra & helper eksklusif khusus pemegang paket Lifetime All-Access.",
  },
];

/**
 * Daftar Paket Lifetime dengan link produk Lynk.id terpisah per paket.
 */
export const PACKAGE_CATALOG = [
  {
    id: "99999999-9999-4999-8999-999999999901",
    slug: "paket-alight-motion",
    code: "PKT-AM",
    name: "Paket Alight Motion",
    shortName: "Alight Motion",
    purchaseType: "category_lifetime",
    status: "available",
    unlocksCategories: ["alight-motion"],
    includesBonus: false,
    originalPriceIdr: 50000,
    priceIdr: 35000,
    lynkProductId: "PLACEHOLDER-PAKET-ALIGHT-MOTION",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-PAKET-ALIGHT-MOTION",
    tagline: "1 file .zip gabungan Skill Alight Motion + update berkala seumur hidup.",
    bestFor:
      "Pas buat kamu yang fokus bikin konten Reels, TikTok, atau Shorts bergaya Alight Motion tanpa butuh kategori lain.",
    highlights: [
      "1 file .zip gabungan (Skill Alight Motion) via Google Drive tanpa download satu per satu",
      "Akses slash command /presetor-motion + Prompt ke-3 kustomisasi lengkap khusus Member",
      "Rutin dapat gaya baru di Menu Unduh Skill seumur hidup",
    ],
  },
  {
    id: "99999999-9999-4999-8999-999999999999",
    slug: "paket-all-access",
    code: "PKT-ALL",
    name: "Lifetime All-Access",
    shortName: "All-Access + Bonus",
    purchaseType: "all_access_lifetime",
    status: "available",
    unlocksCategories: ["alight-motion", "animasi-2d", "motion-graphics", "bonus"],
    includesBonus: true,
    originalPriceIdr: 120000,
    priceIdr: 79000,
    lynkProductId: "PLACEHOLDER-PAKET-ALL-ACCESS",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-PAKET-ALL-ACCESS",
    tagline: "Semua paket .zip gabungan per kategori sekarang & mendatang, plus kategori Bonus.",
    bestFor:
      "Pas buat kreator yang ingin langsung memakai Skill Alight Motion hari ini, otomatis dapat Skill Animasi 2 & Motion Graphics saat rilis, plus Bonus.",
    highlights: [
      "Semua paket gabungan: Skill Alight Motion, Skill Animasi 2, & Skill Motion Graphics",
      "Eksklusif mencakup kategori Bonus + Prompt ke-3 custom lengkap di setiap gaya",
      "Bayar sekali, bebas unduh versi terbaru via Google Drive di Menu Unduh Skill selamanya",
    ],
  },
  {
    id: "99999999-9999-4999-8999-999999999902",
    slug: "paket-animasi-2d",
    code: "PKT-2D",
    name: "Paket Animasi 2",
    shortName: "Animasi 2",
    purchaseType: "category_lifetime",
    status: "coming_soon",
    unlocksCategories: ["animasi-2d"],
    includesBonus: false,
    originalPriceIdr: 50000,
    priceIdr: 35000,
    lynkProductId: "PLACEHOLDER-PAKET-ANIMASI-2D",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-PAKET-ANIMASI-2D",
    tagline: "Khusus paket gabungan Skill Animasi 2 (segera hadir).",
    bestFor: "Sedang dalam tahap produksi. Pembeli All-Access otomatis menerimanya saat rilis.",
    highlights: [
      "1 file .zip gabungan Skill Animasi 2 saat rilis",
      "Akses Member Area (/vault) via Login Google seumur hidup",
    ],
  },
  {
    id: "99999999-9999-4999-8999-999999999903",
    slug: "paket-motion-graphics",
    code: "PKT-MG",
    name: "Paket Motion Graphics",
    shortName: "Motion Graphics",
    purchaseType: "category_lifetime",
    status: "coming_soon",
    unlocksCategories: ["motion-graphics"],
    includesBonus: false,
    originalPriceIdr: 50000,
    priceIdr: 35000,
    lynkProductId: "PLACEHOLDER-PAKET-MOTION-GRAPHICS",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-PAKET-MOTION-GRAPHICS",
    tagline: "Khusus paket gabungan Skill Motion Graphics (segera hadir).",
    bestFor: "Sedang dalam tahap produksi. Pembeli All-Access otomatis menerimanya saat rilis.",
    highlights: [
      "1 file .zip gabungan Skill Motion Graphics saat rilis",
      "Akses Member Area (/vault) via Login Google seumur hidup",
    ],
  },
];

export const LYNK_CONFIG = {
  alightMotionPackage: PACKAGE_CATALOG[0],
  allAccessPackage: PACKAGE_CATALOG[1],
  memberLifetimeUrl: PACKAGE_CATALOG[1].lynkCheckoutUrl,
  memberLifetimeOriginalPriceIdr: PACKAGE_CATALOG[1].originalPriceIdr,
  memberLifetimePriceIdr: PACKAGE_CATALOG[1].priceIdr,
  memberLifetimeProductId: PACKAGE_CATALOG[1].lynkProductId,
};

/**
 * Katalog Skill Sumber Tunggal (Otomatis sinkron ke Katalog Satuan & Katalog Member).
 * Format tambah item baru: cukup isi title, category, styleSlug, inputType, version,
 * previewVideoUrl, lynkCheckoutUrl, & prompts (opsional; otomatis dibangkitkan bila kosong).
 */
export const SKILL_CATALOG = [
  {
    id: "11111111-1111-4111-8111-111111111106",
    code: "AM-01",
    slug: "am-01-mario-motion-3d",
    styleSlug: "mario",
    category: "alight-motion",
    status: "available",
    title: "Mario Motion 3D",
    inputType: "Foto Saja",
    version: "v8.0",
    summary: "Ubah koleksi foto jadi animasi 3D motion graphics dinamis dengan kamera orbit dan transisi tegas.",
    duration: "00:18",
    originalPriceIdr: 18000,
    priceIdr: 12000,
    zipFilename: "mario-motion-3d-satuan-v8-0-presetor.zip",
    zipSizeKb: 440,
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-MARIO",
    previewVideoUrl: "",
    featuredInHero: true,
    artwork: "mario",
    heroLabel: "3D Photo Motion",
    prompts: {
      direct: "Pakai skill Mario Motion 3D ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Mario Motion 3D ini ya.",
      memberCustom:
        '/presetor-motion gaya mario: pakai foto-foto ini, ubah teks akhir jadi "[teks kamu]", warna aksen jadi "[warna]", dan kecepatan [0.72x / 1.0x].',
    },
    changelog: "v8.0: Rilis terbaru Mario Motion 3D dengan kamera 3D lebih halus.",
  },
  {
    id: "11111111-1111-4111-8111-111111111101",
    code: "AM-02",
    slug: "am-02-arsip-kinetic",
    styleSlug: "arsip",
    category: "alight-motion",
    status: "available",
    title: "Arsip Kinetic",
    inputType: "Foto Saja",
    version: "v8.0",
    summary: "Tipografi kinetik tegas ala editan AM dengan overshoot halus dan cut ritmis dari foto kamu.",
    duration: "00:18",
    originalPriceIdr: 15000,
    priceIdr: 10000,
    zipFilename: "arsip-kinetic-satuan-v8-0-presetor.zip",
    zipSizeKb: 420,
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-01",
    previewVideoUrl: "",
    featuredInHero: true,
    artwork: "arsip",
    heroLabel: "Tipografi Arsip",
    changelog: "v8.0: Pembaruan keyframe Arsip Kinetic dan engine render cepat.",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    code: "AM-03",
    slug: "am-03-blueprint-zoom",
    styleSlug: "blueprint",
    category: "alight-motion",
    status: "available",
    title: "Blueprint Zoom",
    inputType: "Foto Saja",
    version: "v8.0",
    summary: "Transisi zoom kamera mulus dengan garis teknis blueprint dan gerak elastis.",
    duration: "00:22",
    originalPriceIdr: 22000,
    priceIdr: 15000,
    zipFilename: "blueprint-zoom-satuan-v8-0-presetor.zip",
    zipSizeKb: 510,
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-02",
    previewVideoUrl: "",
    featuredInHero: true,
    artwork: "blueprint",
    heroLabel: "Kamera Blueprint",
    changelog: "v8.0: Kurva graph zoom responsif di resolusi 9:16.",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    code: "AM-04",
    slug: "am-04-sketsa-whip-cut",
    styleSlug: "sketsa",
    category: "alight-motion",
    status: "available",
    title: "Sketsa Whip Cut",
    inputType: "Foto + IG",
    version: "v8.0",
    summary: "Patahan whip-pan cepat ala AM lengkap dengan motion blur arah dan tag username Instagram.",
    duration: "00:15",
    originalPriceIdr: 12000,
    priceIdr: 8000,
    zipFilename: "sketsa-whip-cut-satuan-v8-0-presetor.zip",
    zipSizeKb: 380,
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-03",
    previewVideoUrl: "",
    featuredInHero: true,
    artwork: "sketsa",
    heroLabel: "Whip Cut + IG",
    changelog: "v8.0: Tambahan slot username IG otomatis pada adegan penutup.",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    code: "AM-05",
    slug: "am-05-geometrik-60",
    styleSlug: "geometrik",
    category: "alight-motion",
    status: "available",
    title: "Geometrik 60",
    inputType: "Foto Saja",
    version: "v8.0",
    summary: "Bentuk geometris 60fps dengan sinkronisasi ketukan dan rotasi keyframe presisi.",
    duration: "00:20",
    originalPriceIdr: 18000,
    priceIdr: 12000,
    zipFilename: "geometrik-60-satuan-v8-0-presetor.zip",
    zipSizeKb: 465,
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-04",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "geometrik",
    heroLabel: "Poster Geometrik",
    changelog: "v8.0: Optimasi transisi 60fps Geometrik 60.",
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    code: "AM-06",
    slug: "am-06-editorial-slide",
    styleSlug: "editorial",
    category: "alight-motion",
    status: "available",
    title: "Editorial Slide",
    inputType: "Foto + IG",
    version: "v8.0",
    summary: "Gerakan kartu editorial bertumpuk dengan easing halus serta kredit akun Instagram di akhir.",
    duration: "00:24",
    originalPriceIdr: 22000,
    priceIdr: 15000,
    zipFilename: "editorial-slide-satuan-v8-0-presetor.zip",
    zipSizeKb: 490,
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-05",
    previewVideoUrl: "",
    featuredInHero: true,
    artwork: "editorial",
    heroLabel: "Editorial + IG",
    changelog: "v8.0: Dukungan tag username IG & transisi tumpuk terbaru.",
  },

  // Kategori Segera Hadir (Jujur berlabel Segera Hadir)
  {
    id: "22222222-2222-4222-8222-222222222201",
    code: "2D-01",
    slug: "2d-01-kronik-flat-paper",
    styleSlug: "kronik",
    category: "animasi-2d",
    status: "coming_soon",
    title: "Kronik Flat Paper",
    inputType: "Foto Saja",
    version: "Segera Hadir",
    summary: "Animasi cerita 2D bergaya potongan kertas vektor dengan kamera geser mulus.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-2d-a",
    heroLabel: "Animasi 2",
    changelog: "Sedang disiapkan untuk paket Skill Animasi 2.",
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    code: "2D-02",
    slug: "2d-02-karakter-dialog",
    styleSlug: "dialog",
    category: "animasi-2d",
    status: "coming_soon",
    title: "Karakter Dialog",
    inputType: "Foto + IG",
    version: "Segera Hadir",
    summary: "Adegan percakapan karakter 2D ekspresif lengkap dengan transisi panel komik.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-2d-b",
    heroLabel: "Animasi 2",
    changelog: "Sedang disiapkan untuk paket Skill Animasi 2.",
  },
  {
    id: "33333333-3333-4333-8333-333333333301",
    code: "MG-01",
    slug: "mg-01-explainer-angka",
    styleSlug: "angka",
    category: "motion-graphics",
    status: "coming_soon",
    title: "Explainer Angka",
    inputType: "Foto Saja",
    version: "Segera Hadir",
    summary: "Infografis statistik bergerak dan bagan perbandingan bersih untuk video edukasi.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-mg-a",
    heroLabel: "Motion Graphics",
    changelog: "Sedang disiapkan untuk paket Skill Motion Graphics.",
  },
  {
    id: "33333333-3333-4333-8333-333333333302",
    code: "MG-02",
    slug: "mg-02-kartu-fakta",
    styleSlug: "fakta",
    category: "motion-graphics",
    status: "coming_soon",
    title: "Kartu Fakta",
    inputType: "Foto + IG",
    version: "Segera Hadir",
    summary: "Tampilan kartu fakta bergaya dokumenter singkat dengan highlight teks dinamis.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-mg-b",
    heroLabel: "Motion Graphics",
    changelog: "Sedang disiapkan untuk paket Skill Motion Graphics.",
  },
  {
    id: "44444444-4444-4444-8444-444444444401",
    code: "BN-01",
    slug: "bn-01-transisi-ekstra",
    styleSlug: "transisi-ekstra",
    category: "bonus",
    status: "coming_soon",
    title: "Pack Transisi Ekstra",
    inputType: "Foto Saja",
    version: "Segera Hadir",
    summary: "Kumpulan transisi cepat lintas gaya khusus pemegang paket Lifetime All-Access.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-bonus-a",
    heroLabel: "Bonus",
    changelog: "Eksklusif untuk pemegang Lifetime All-Access.",
  },
  {
    id: "44444444-4444-4444-8444-444444444402",
    code: "BN-02",
    slug: "bn-02-beat-sync-helper",
    styleSlug: "beat-sync",
    category: "bonus",
    status: "coming_soon",
    title: "Beat Sync Helper",
    inputType: "Foto Saja",
    version: "Segera Hadir",
    summary: "Utilitas sinkronisasi ketukan audio agar potongan klip lebih pas dengan musik.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-bonus-b",
    heroLabel: "Bonus",
    changelog: "Eksklusif untuk pemegang Lifetime All-Access.",
  },
];

export function getCategoryById(categoryId) {
  return STYLE_CATEGORIES.find((c) => c.id === categoryId) || STYLE_CATEGORIES[0];
}

export function getBundleByCategory(categoryId) {
  return MEMBER_BUNDLES.find((b) => b.category === categoryId) || MEMBER_BUNDLES[0];
}

export function getPackageBySlug(slug) {
  return PACKAGE_CATALOG.find((p) => p.slug === slug) || PACKAGE_CATALOG[1];
}

export function getActiveSkillsByCategory(categoryId) {
  return SKILL_CATALOG.filter((s) => s.category === categoryId && s.status === "available");
}

export function formatIdr(amount) {
  return "Rp " + Number(amount || 0).toLocaleString("id-ID");
}

export function getDiscountPercent(originalPrice, salePrice) {
  const orig = Number(originalPrice || 0);
  const sale = Number(salePrice || 0);
  if (orig <= 0 || sale <= 0 || sale >= orig) return 0;
  return Math.round(((orig - sale) / orig) * 100);
}

export function isPlaceholderCheckoutUrl(url) {
  if (!url || typeof url !== "string") return true;
  return url.toUpperCase().includes("PLACEHOLDER");
}
