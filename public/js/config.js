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
 * 4 Kategori Utama Presetor.id:
 * - Alight Motion (Aktif)
 * - Animasi 2D (Segera Hadir, tercakup Paket Animasi 2D & 3D atau All-Access)
 * - Animasi 3D (Segera Hadir, tercakup Paket Animasi 2D & 3D atau All-Access)
 * - Bonus (Segera Hadir, khusus Lifetime All-Access)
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
    summary: "Editan keyframe tegas, 3D photo motion, whip cut, dan zoom dinamis.",
    packageSlug: "paket-alight-motion",
    accentTone: "coral",
  },
  {
    id: "animasi-2d",
    name: "Animasi 2D",
    bundleName: "Skill Animasi 2D",
    slashCommand: "/presetor-2d",
    status: "coming_soon",
    tierGroup: "category",
    tierLabel: "Paket Animasi (2D & 3D) atau All-Access",
    summary: "Animasi karakter 2D dan storytelling visual siap pakai. Segera hadir.",
    packageSlug: "paket-animasi",
    accentTone: "teal",
  },
  {
    id: "animasi-3d",
    name: "Animasi 3D",
    bundleName: "Skill Animasi 3D",
    slashCommand: "/presetor-3d",
    status: "coming_soon",
    tierGroup: "category",
    tierLabel: "Paket Animasi (2D & 3D) atau All-Access",
    summary: "Animasi adegan 3D sinematik dan kamera dinamis dari AI. Segera hadir.",
    packageSlug: "paket-animasi",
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
    summary: "Koleksi skill tambahan & transisi ekstra khusus Member All-Access. Segera hadir.",
    packageSlug: "paket-all-access",
    accentTone: "berry",
  },
];

/**
 * Menu Unduh Skill Member: 1 paket gabungan per kategori di Google Drive (0 Storage Supabase).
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
    gdriveDownloadUrl:
      "https://drive.google.com/drive/folders/1NSWEOLDlv6YXVz-KeX0bAzoJKlEA-BkD?usp=drive_link",
    releaseNote:
      "Seluruh gaya Alight Motion dalam 1 file gabungan dengan slash command /presetor-motion dan Prompt ke-3 Custom.",
  },
  {
    id: "bundle-animasi-2d",
    category: "animasi-2d",
    name: "Skill Animasi 2D",
    version: "Segera Hadir",
    slashCommand: "/presetor-2d",
    expiresAt: "",
    status: "coming_soon",
    gdriveDownloadUrl: "",
    releaseNote: "Segera hadir untuk pemilik Paket Animasi (2D & 3D) dan Lifetime All-Access.",
  },
  {
    id: "bundle-animasi-3d",
    category: "animasi-3d",
    name: "Skill Animasi 3D",
    version: "Segera Hadir",
    slashCommand: "/presetor-3d",
    expiresAt: "",
    status: "coming_soon",
    gdriveDownloadUrl: "",
    releaseNote: "Segera hadir untuk pemilik Paket Animasi (2D & 3D) dan Lifetime All-Access.",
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
    releaseNote: "Segera hadir khusus pemilik Lifetime All-Access.",
  },
];

/**
 * 3 Paket Lifetime Presetor.id (fitur Member sama semua, bedanya hanya kategori yang terbuka):
 * 1. Paket Alight Motion (Rp 35.000) -> buka Alight Motion
 * 2. Paket Animasi 2D & 3D (Segera Hadir) -> buka Animasi 2D + Animasi 3D
 * 3. Lifetime All-Access (Rp 79.000) -> buka Semua Kategori + Bonus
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
    tagline: "Buka kategori Alight Motion selamanya.",
    bestFor: "Pas untuk konten Reels, TikTok, dan Shorts bergaya Alight Motion.",
    highlights: [
      "Membuka kategori Alight Motion (1 paket gabungan Google Drive)",
      "Slash command /presetor-motion + Prompt ke-3 Custom Lengkap",
      "Update gaya Alight Motion terbaru seumur hidup",
    ],
  },
  {
    id: "99999999-9999-4999-8999-999999999904",
    slug: "paket-animasi",
    code: "PKT-ANM",
    name: "Paket Animasi (2D & 3D)",
    shortName: "Animasi 2D & 3D",
    purchaseType: "category_lifetime",
    status: "coming_soon",
    unlocksCategories: ["animasi-2d", "animasi-3d"],
    includesBonus: false,
    originalPriceIdr: 0,
    priceIdr: 0,
    lynkProductId: "PLACEHOLDER-PAKET-ANIMASI",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-PAKET-ANIMASI",
    tagline: "Buka kategori Animasi 2D dan Animasi 3D sekaligus.",
    bestFor: "Sedang disiapkan. Pemilik All-Access otomatis menerimanya saat rilis.",
    highlights: [
      "Membuka 2 kategori sekaligus: Animasi 2D & Animasi 3D",
      "Fitur Member sama lengkap: slash command & Prompt ke-3 Custom",
      "Unduh langsung via Google Drive saat dirilis",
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
    unlocksCategories: ["alight-motion", "animasi-2d", "animasi-3d", "bonus"],
    includesBonus: true,
    originalPriceIdr: 120000,
    priceIdr: 79000,
    lynkProductId: "PLACEHOLDER-PAKET-ALL-ACCESS",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-PAKET-ALL-ACCESS",
    tagline: "Buka semua kategori sekaligus + Bonus selamanya.",
    bestFor: "Langsung pakai Alight Motion hari ini, otomatis terbuka Animasi 2D, 3D, dan Bonus saat rilis.",
    highlights: [
      "Membuka semua kategori: Alight Motion, Animasi 2D, Animasi 3D, dan Bonus",
      "Slash command + Prompt ke-3 Custom Lengkap di seluruh kategori",
      "Bayar sekali, bebas unduh update terbaru via Google Drive selamanya",
    ],
  },
];

export const LYNK_CONFIG = {
  alightMotionPackage: PACKAGE_CATALOG[0],
  animasiPackage: PACKAGE_CATALOG[1],
  allAccessPackage: PACKAGE_CATALOG[2],
  memberLifetimeUrl: PACKAGE_CATALOG[2].lynkCheckoutUrl,
  memberLifetimeOriginalPriceIdr: PACKAGE_CATALOG[2].originalPriceIdr,
  memberLifetimePriceIdr: PACKAGE_CATALOG[2].priceIdr,
  memberLifetimeProductId: PACKAGE_CATALOG[2].lynkProductId,
};

/**
 * Katalog Skill Aktif (Sumber Tunggal: hanya tampilkan gaya yang benar-benar ada;
 * kategori Animasi 2D, Animasi 3D, & Bonus tidak diberi kotak preview kosong).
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
    summary: "Animasi foto 3D dinamis dengan kamera orbit dan transisi tegas.",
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
    summary: "Tipografi kinetik tegas ala AM dengan overshoot halus dan cut ritmis.",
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
    summary: "Transisi zoom kamera mulus dengan garis blueprint dan gerak elastis.",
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
    summary: "Patahan whip-pan cepat dengan motion blur dan tag username IG.",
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
    summary: "Bentuk geometris 60fps dengan rotasi keyframe dan ritme presisi.",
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
    summary: "Kartu editorial bertumpuk dengan easing halus dan kredit akun IG.",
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
];

export function getCategoryById(categoryId) {
  return STYLE_CATEGORIES.find((c) => c.id === categoryId) || STYLE_CATEGORIES[0];
}

export function getBundleByCategory(categoryId) {
  return MEMBER_BUNDLES.find((b) => b.category === categoryId) || MEMBER_BUNDLES[0];
}

export function getPackageBySlug(slug) {
  return PACKAGE_CATALOG.find((p) => p.slug === slug) || PACKAGE_CATALOG[2];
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
