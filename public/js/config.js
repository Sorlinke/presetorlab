/**
 * Presetor.id: Konfigurasi Publik (ZERO SECRETS)
 * Atur kategori, nama paket, harga, dan link produk Lynk.id terpisah di sini.
 * Jangan pernah menaruh SUPABASE_SERVICE_ROLE_KEY atau LYNK_MERCHANT_KEY di file ini.
 */

export const BRAND_NAME = "Presetor.id";

export const SUPABASE_PUBLIC_CONFIG = {
  url: globalThis.__PRESETORLAB_ENV__?.SUPABASE_URL || "https://dweucbnxkqjqfpruqdyo.supabase.co",
  anonKey:
    globalThis.__PRESETORLAB_ENV__?.SUPABASE_ANON_KEY ||
    "sb_publishable_78H4KGnlZ7wU5eZwxJmi2w_6k-RwSrt",
};

/**
 * 4 Kategori Utama di dalam menu Gaya & Etalase Depan.
 * Untuk mengaktifkan kategori yang masih "coming_soon", cukup ubah status -> "available".
 */
export const STYLE_CATEGORIES = [
  {
    id: "alight-motion",
    name: "Alight Motion",
    status: "available",
    tierGroup: "category",
    tierLabel: "Paket Alight Motion atau All-Access",
    summary:
      "Gaya editan keyframe tegas, overshoot elastis, transisi whip cepat, dan kamera zoom ala Alight Motion.",
    packageSlug: "paket-alight-motion",
    accentTone: "vermilion",
  },
  {
    id: "animasi-2d",
    name: "Animasi 2D",
    status: "coming_soon",
    tierGroup: "category",
    tierLabel: "Paket Animasi 2D atau All-Access",
    summary:
      "Animasi karakter 2D, storytelling flat-vector, dan adegan narasi bergaya komik yang langsung dirakit AI.",
    packageSlug: "paket-animasi-2d",
    accentTone: "teal",
  },
  {
    id: "motion-graphics",
    name: "Motion Graphics",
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
    status: "coming_soon",
    tierGroup: "all_access_only",
    tierLabel: "Khusus Lifetime All-Access",
    summary:
      "Koleksi skill tambahan, pack transisi ekstra, dan preset eksperimental khusus member Lifetime All-Access.",
    packageSlug: "paket-all-access",
    accentTone: "espresso",
  },
];

/**
 * Daftar Paket Lifetime dengan Lynk.id terpisah per paket.
 * Setiap paket menentukan kategori mana saja yang otomatis terbuka di Member Area (/vault).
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
    tagline: "Bayar sekali untuk semua gaya kategori Alight Motion.",
    bestFor:
      "Pas buat kamu yang fokus bikin konten reels atau shorts bergaya editan Alight Motion tanpa butuh kategori lain.",
    highlights: [
      "Buka seluruh gaya Alight Motion (5 gaya aktif + rilis baru kategori ini)",
      "Akses Member Area (/vault) via Login Google & simpan Favoritku",
      "Alat Racik Prompt otomatis di setiap gaya yang terbuka",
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
    tagline: "Semua kategori gaya sekarang & mendatang, plus kategori Bonus eksklusif.",
    bestFor:
      "Pas buat kreator yang ingin langsung punya Alight Motion hari ini, otomatis dapat Animasi 2D & Motion Graphics saat rilis, plus kategori Bonus.",
    highlights: [
      "Akses semua kategori: Alight Motion, Animasi 2D, Motion Graphics",
      "Termasuk kategori Bonus eksklusif khusus All-Access",
      "Bayar sekali, bebas unduh semua rilis gaya baru selamanya",
    ],
  },
  {
    id: "99999999-9999-4999-8999-999999999902",
    slug: "paket-animasi-2d",
    code: "PKT-2D",
    name: "Paket Animasi 2D",
    shortName: "Animasi 2D",
    purchaseType: "category_lifetime",
    status: "coming_soon",
    unlocksCategories: ["animasi-2d"],
    includesBonus: false,
    originalPriceIdr: 50000,
    priceIdr: 35000,
    lynkProductId: "PLACEHOLDER-PAKET-ANIMASI-2D",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-PAKET-ANIMASI-2D",
    tagline: "Khusus seluruh gaya kategori Animasi 2D (segera hadir).",
    bestFor: "Sedang dalam tahap produksi. Pembeli All-Access otomatis menerimanya saat rilis.",
    highlights: [
      "Seluruh koleksi gaya Animasi 2D saat rilis",
      "Akses Member Area (/vault) seumur hidup",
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
    tagline: "Khusus seluruh gaya kategori Motion Graphics (segera hadir).",
    bestFor: "Sedang dalam tahap produksi. Pembeli All-Access otomatis menerimanya saat rilis.",
    highlights: [
      "Seluruh koleksi gaya Motion Graphics saat rilis",
      "Akses Member Area (/vault) seumur hidup",
    ],
  },
];

// Alias cepat untuk kode lama & konfigurasi utama
export const LYNK_CONFIG = {
  alightMotionPackage: PACKAGE_CATALOG[0],
  allAccessPackage: PACKAGE_CATALOG[1],
  memberLifetimeUrl: PACKAGE_CATALOG[1].lynkCheckoutUrl,
  memberLifetimeOriginalPriceIdr: PACKAGE_CATALOG[1].originalPriceIdr,
  memberLifetimePriceIdr: PACKAGE_CATALOG[1].priceIdr,
  memberLifetimeProductId: PACKAGE_CATALOG[1].lynkProductId,
};

/**
 * Katalog Gaya Lengkap (5 gaya Alight Motion siap beli/unduh + pratinjau kategori Segera Hadir).
 */
export const SKILL_CATALOG = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    code: "AM-01",
    slug: "am-01-arsip-kinetic",
    category: "alight-motion",
    status: "available",
    title: "Arsip Kinetic",
    summary: "Tipografi kinetik tegas ala editan AM dengan overshoot halus dan cut ritmis.",
    duration: "00:18",
    originalPriceIdr: 15000,
    priceIdr: 10000,
    zipFilename: "am-01-arsip-kinetic.zip",
    zipSizeKb: 420,
    version: "v1.0",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-01",
    previewVideoUrl: "",
    featuredInHero: true,
    artwork: "arsip",
    heroLabel: "Tipografi Arsip",
    promptBase:
      "Gunakan skill am-01-arsip-kinetic.zip untuk membuat video motion bergaya Alight Motion dengan tipografi kinetik tegas, overshoot keyframe bersih, dan sinkron ketukan rapi.",
    changelog: "v1.0: Rilis perdana preset keyframe Arsip Kinetic.",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    code: "AM-02",
    slug: "am-02-blueprint-zoom",
    category: "alight-motion",
    status: "available",
    title: "Blueprint Zoom",
    summary: "Transisi zoom kamera mulus dengan garis teknis blueprint dan gerak elastis.",
    duration: "00:22",
    originalPriceIdr: 22000,
    priceIdr: 15000,
    zipFilename: "am-02-blueprint-zoom.zip",
    zipSizeKb: 510,
    version: "v1.0",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-02",
    previewVideoUrl: "",
    featuredInHero: true,
    artwork: "blueprint",
    heroLabel: "Kamera Blueprint",
    promptBase:
      "Gunakan skill am-02-blueprint-zoom.zip untuk membuat video motion bergaya Alight Motion dengan kamera zoom elastis, kurva graph halus, dan sorotan garis blueprint presisi.",
    changelog: "v1.0: Rilis perdana Blueprint Zoom dengan kurva graph responsif.",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    code: "AM-03",
    slug: "am-03-sketsa-whip-cut",
    category: "alight-motion",
    status: "available",
    title: "Sketsa Whip Cut",
    summary: "Patahan whip-pan cepat ala AM lengkap dengan motion blur arah dan framing rapat.",
    duration: "00:15",
    originalPriceIdr: 12000,
    priceIdr: 8000,
    zipFilename: "am-03-sketsa-whip-cut.zip",
    zipSizeKb: 380,
    version: "v1.0",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-03",
    previewVideoUrl: "",
    featuredInHero: true,
    artwork: "sketsa",
    heroLabel: "Whip Cut Cepat",
    promptBase:
      "Gunakan skill am-03-sketsa-whip-cut.zip untuk membuat video motion bergaya Alight Motion dengan transisi whip-pan cepat, directional blur terukur, dan pergantian adegan tajam.",
    changelog: "v1.0: Rilis perdana Sketsa Whip Cut.",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    code: "AM-04",
    slug: "am-04-geometrik-60",
    category: "alight-motion",
    status: "available",
    title: "Geometrik 60",
    summary: "Bentuk geometris 60fps dengan sinkronisasi ketukan dan rotasi keyframe presisi.",
    duration: "00:20",
    originalPriceIdr: 18000,
    priceIdr: 12000,
    zipFilename: "am-04-geometrik-60.zip",
    zipSizeKb: 465,
    version: "v1.0",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-04",
    previewVideoUrl: "",
    featuredInHero: true,
    artwork: "geometrik",
    heroLabel: "Poster Geometrik",
    promptBase:
      "Gunakan skill am-04-geometrik-60.zip untuk membuat video motion 60fps bergaya Alight Motion berbasis bentuk geometris tajam, rotasi bertahap, dan ritme konsisten.",
    changelog: "v1.0: Rilis perdana Geometrik 60.",
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    code: "AM-05",
    slug: "am-05-editorial-slide",
    category: "alight-motion",
    status: "available",
    title: "Editorial Slide",
    summary: "Gerakan kartu editorial bertumpuk dengan easing halus untuk konten reels modern.",
    duration: "00:24",
    originalPriceIdr: 22000,
    priceIdr: 15000,
    zipFilename: "am-05-editorial-slide.zip",
    zipSizeKb: 490,
    version: "v1.0",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-05",
    previewVideoUrl: "",
    featuredInHero: true,
    artwork: "editorial",
    heroLabel: "Kartu Editorial",
    promptBase:
      "Gunakan skill am-05-editorial-slide.zip untuk membuat video motion bergaya Alight Motion dengan tumpukan kartu editorial, transisi geser halus, dan hierarki teks jelas.",
    changelog: "v1.0: Rilis perdana Editorial Slide.",
  },

  // Kategori Segera Hadir (Jujur berlabel Segera Hadir, siap diaktifkan saat skill dirilis)
  {
    id: "22222222-2222-4222-8222-222222222201",
    code: "2D-01",
    slug: "2d-01-kronik-flat-paper",
    category: "animasi-2d",
    status: "coming_soon",
    title: "Kronik Flat Paper",
    summary: "Animasi cerita 2D bergaya potongan kertas vektor dengan kamera geser mulus.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    version: "Segera Hadir",
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-2d-a",
    heroLabel: "Animasi 2D",
    promptBase: "",
    changelog: "Sedang disiapkan untuk rilis kategori Animasi 2D.",
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    code: "2D-02",
    slug: "2d-02-karakter-dialog",
    category: "animasi-2d",
    status: "coming_soon",
    title: "Karakter Dialog",
    summary: "Adegan percakapan karakter 2D ekspresif lengkap dengan transisi panel komik.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    version: "Segera Hadir",
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-2d-b",
    heroLabel: "Animasi 2D",
    promptBase: "",
    changelog: "Sedang disiapkan untuk rilis kategori Animasi 2D.",
  },
  {
    id: "33333333-3333-4333-8333-333333333301",
    code: "MG-01",
    slug: "mg-01-explainer-angka",
    category: "motion-graphics",
    status: "coming_soon",
    title: "Explainer Angka",
    summary: "Infografis statistik bergerak dan bagan perbandingan bersih untuk video edukasi.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    version: "Segera Hadir",
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-mg-a",
    heroLabel: "Motion Graphics",
    promptBase: "",
    changelog: "Sedang disiapkan untuk rilis kategori Motion Graphics.",
  },
  {
    id: "33333333-3333-4333-8333-333333333302",
    code: "MG-02",
    slug: "mg-02-kartu-fakta",
    category: "motion-graphics",
    status: "coming_soon",
    title: "Kartu Fakta",
    summary: "Tampilan kartu fakta bergaya dokumenter singkat dengan highlight teks dinamis.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    version: "Segera Hadir",
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-mg-b",
    heroLabel: "Motion Graphics",
    promptBase: "",
    changelog: "Sedang disiapkan untuk rilis kategori Motion Graphics.",
  },
  {
    id: "44444444-4444-4444-8444-444444444401",
    code: "BN-01",
    slug: "bn-01-transisi-ekstra",
    category: "bonus",
    status: "coming_soon",
    title: "Pack Transisi Ekstra",
    summary: "Kumpulan transisi cepat lintas gaya khusus pemegang paket Lifetime All-Access.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    version: "Segera Hadir",
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-bonus-a",
    heroLabel: "Bonus",
    promptBase: "",
    changelog: "Eksklusif untuk pemegang Lifetime All-Access.",
  },
  {
    id: "44444444-4444-4444-8444-444444444402",
    code: "BN-02",
    slug: "bn-02-beat-sync-helper",
    category: "bonus",
    status: "coming_soon",
    title: "Beat Sync Helper",
    summary: "Utilitas sinkronisasi ketukan audio agar potongan klip lebih pas dengan musik.",
    duration: "Segera",
    originalPriceIdr: 0,
    priceIdr: 0,
    zipFilename: "",
    zipSizeKb: 0,
    version: "Segera Hadir",
    lynkCheckoutUrl: "",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "coming-bonus-b",
    heroLabel: "Bonus",
    promptBase: "",
    changelog: "Eksklusif untuk pemegang Lifetime All-Access.",
  },
];

export function getCategoryById(categoryId) {
  return STYLE_CATEGORIES.find((c) => c.id === categoryId) || STYLE_CATEGORIES[0];
}

export function getPackageBySlug(slug) {
  return PACKAGE_CATALOG.find((p) => p.slug === slug) || PACKAGE_CATALOG[1];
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
