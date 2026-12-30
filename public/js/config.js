/**
 * Presetor.id: Konfigurasi Publik & Sumber Data Tunggal Katalog (ZERO SECRETS)
 * - Supabase hanya dipakai untuk Login Google & verifikasi Entitlements (0 Storage).
 * - Seluruh distribusi file .zip (Satuan & Member gabungan) menggunakan Google Drive.
 * - Harga Lifetime saat ini: Alight Motion Rp35.000, Animasi Rp20.000, All-Access Rp45.000.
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
 * - Animasi 2D (Segera Hadir, tercakup Paket Member Animasi atau All-Access)
 * - Animasi 3D (Segera Hadir, tercakup Paket Member Animasi atau All-Access)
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
    summary: "Editan foto jadi video motion ala Alight Motion lengkap dengan audio, transisi, dan teks.",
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
    tierLabel: "Paket Member Animasi atau All-Access",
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
    tierLabel: "Paket Member Animasi atau All-Access",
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
    version: "v1.0",
    slashCommand: "/presetor-motion",
    expiresAt: "2027-01-29",
    status: "available",
    gdriveDownloadUrl:
      "https://drive.google.com/file/d/1JLuc_5CxTrcjckQteIidbxXS0a856BfH/view?usp=drivesdk",
    releaseNote:
      "Berisi 6 gaya Alight Motion dalam 1 file .zip gabungan dengan slash command /presetor-motion dan Prompt ke-3 Custom.",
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
    releaseNote: "Segera hadir untuk pemilik Paket Member Animasi dan Lifetime All-Access.",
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
    releaseNote: "Segera hadir untuk pemilik Paket Member Animasi dan Lifetime All-Access.",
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
 * 3 Paket Lifetime Presetor.id (fitur Member sama lengkap, bedanya hanya kategori yang terbuka):
 * 1. Lifetime Alight Motion: Rp 35.000 -> buka Alight Motion
 * 2. Lifetime Member Animasi (2D & 3D): Rp 20.000 (Segera Hadir) -> buka Animasi 2D + Animasi 3D
 * 3. Lifetime All-Access (Keduanya + Bonus): Rp 45.000 -> buka Semua Kategori + Bonus
 */
export const PACKAGE_CATALOG = [
  {
    id: "99999999-9999-4999-8999-999999999901",
    slug: "paket-alight-motion",
    code: "PKT-AM",
    name: "Lifetime Alight Motion",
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
      "Update gaya Alight Motion baru gratis selamanya",
    ],
  },
  {
    id: "99999999-9999-4999-8999-999999999904",
    slug: "paket-animasi",
    code: "PKT-ANM",
    name: "Lifetime Member Animasi",
    shortName: "Animasi 2D & 3D",
    purchaseType: "category_lifetime",
    status: "coming_soon",
    unlocksCategories: ["animasi-2d", "animasi-3d"],
    includesBonus: false,
    originalPriceIdr: 35000,
    priceIdr: 20000,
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
    shortName: "Keduanya + Bonus",
    purchaseType: "all_access_lifetime",
    status: "available",
    unlocksCategories: ["alight-motion", "animasi-2d", "animasi-3d", "bonus"],
    includesBonus: true,
    originalPriceIdr: 55000,
    priceIdr: 45000,
    lynkProductId: "PLACEHOLDER-PAKET-ALL-ACCESS",
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-PAKET-ALL-ACCESS",
    tagline: "Buka Alight Motion, Animasi 2D & 3D, plus Bonus sekaligus.",
    bestFor: "Lebih hemat Rp10.000 dibanding beli terpisah, plus otomatis dapat kategori Bonus.",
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
 * Katalog Skill Sumber Tunggal (disinkronkan dari Google Sheet Presetor.id):
 * - 3 gaya lengkap (Video YouTube + Lynk.id aktif): Isih Tak Kangeni, Foto Kita Blur, Sayang Istimewa
 *   tampil di Hero, Kategori, Katalog Satuan, & Member Area.
 * - 3 gaya tambahan dalam bundle Member (Mario 3D, Blank Space, Minecraft So Asu)
 *   tampil di Member Area (/vault) dengan slash command & Prompt ke-3 Custom dari Sheet.
 */
export const SKILL_CATALOG = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    code: "AM-01",
    slug: "am-01-isih-tak-kangeni",
    styleSlug: "isih-tak-kangeni",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Isih Tak Kangeni",
    inputType: "Foto Saja",
    version: "v1.0",
    summary: "Editan foto estetik bernuansa chat & langit bergerak lengkap dengan audio siap pakai.",
    duration: "00:20",
    originalPriceIdr: 15000,
    priceIdr: 10000,
    zipFilename: "isih-tak-kangeni-satuan-v1-0-presetor.zip",
    zipSizeKb: 480,
    lynkCheckoutUrl: "https://lynk.id/yorukai/6l7kp72w75ep",
    previewVideoUrl: "https://youtube.com/shorts/ZpsxpOZC6X8",
    featuredInHero: true,
    artwork: "mario",
    heroLabel: "Alight Motion",
    prompts: {
      direct: "Pakai skill Isih Tak Kangeni ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Isih Tak Kangeni ini ya.",
      memberCustom:
        '/presetor-motion gaya isih-tak-kangeni: pakai foto-foto ini, ubah nama chat jadi "[nama]", kota jadi "[kota]", dan audio jika mau diganti.',
    },
    changelog: "v1.0: Rilis perdana Isih Tak Kangeni.",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    code: "AM-02",
    slug: "am-02-foto-kita-blur",
    styleSlug: "foto-kita-blur",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Foto Kita Blur",
    inputType: "Foto Saja",
    version: "v1.0",
    summary: "Transisi kamera 3D 60fps dengan efek blur sinematik dan binder folder foto.",
    duration: "00:22",
    originalPriceIdr: 18000,
    priceIdr: 12000,
    zipFilename: "foto-kita-blur-satuan-v1-0-presetor.zip",
    zipSizeKb: 510,
    lynkCheckoutUrl: "https://lynk.id/yorukai/ll5xygggl3ex",
    previewVideoUrl: "https://youtu.be/03mMRPBUdsE",
    featuredInHero: true,
    artwork: "blueprint",
    heroLabel: "Alight Motion",
    prompts: {
      direct: "Pakai skill Foto Kita Blur ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Foto Kita Blur ini ya.",
      memberCustom:
        '/presetor-motion gaya foto-kita-blur: pakai foto-foto ini, ubah label folder binder jadi "[nama folder]" dan teks akhir jadi "[teks kamu]".',
    },
    changelog: "v1.0: Rilis perdana Foto Kita Blur.",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    code: "AM-03",
    slug: "am-03-sayang-istimewa",
    styleSlug: "sayang-istimewa",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Sayang Istimewa",
    inputType: "Foto + IG",
    version: "v1.0",
    summary: "Editan foto romantis dengan stiker lucu, transisi lembut, dan tag username IG.",
    duration: "00:20",
    originalPriceIdr: 18000,
    priceIdr: 12000,
    zipFilename: "sayang-istimewa-satuan-v1-0-presetor.zip",
    zipSizeKb: 495,
    lynkCheckoutUrl: "https://lynk.id/yorukai/0q29j623585o",
    previewVideoUrl: "https://youtu.be/KkXdznIaGpQ",
    featuredInHero: true,
    artwork: "editorial",
    heroLabel: "Foto + IG",
    prompts: {
      direct: "Pakai skill Sayang Istimewa ini, ganti pakai foto-foto ini dan username IG @[nama ig kamu].",
      askFirst: "Pakai skill Sayang Istimewa ini ya.",
      memberCustom:
        '/presetor-motion gaya sayang-istimewa: pakai foto-foto ini, IG @[nama ig kamu], ubah teks jadi "[teks kamu]" dan warna aksen jadi "[warna]".',
    },
    changelog: "v1.0: Rilis perdana Sayang Istimewa dengan tag username IG.",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    code: "AM-04",
    slug: "am-04-mario-3d",
    styleSlug: "mario",
    category: "alight-motion",
    status: "available",
    satuanAvailable: false,
    title: "Mario 3D",
    inputType: "Foto Saja",
    version: "v1.0",
    summary: "Animasi foto 3D dinamis dengan kamera orbit (tersedia dalam paket Member Alight Motion).",
    duration: "00:18",
    originalPriceIdr: 18000,
    priceIdr: 12000,
    zipFilename: "mario-3d-satuan-v1-0-presetor.zip",
    zipSizeKb: 440,
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-MARIO",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "mario",
    heroLabel: "3D Motion",
    prompts: {
      direct: "Pakai skill Mario 3D ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Mario 3D ini ya.",
      memberCustom:
        '/presetor-motion gaya mario: pakai foto-foto ini, ubah teks akhir jadi "[teks kamu]", warna aksen jadi "[warna]", dan kecepatan [0.72x / 1.0x].',
    },
    changelog: "v1.0: Termasuk dalam bundle Member Skill Alight Motion.",
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    code: "AM-05",
    slug: "am-05-blank-space",
    styleSlug: "blank-space",
    category: "alight-motion",
    status: "available",
    satuanAvailable: false,
    title: "Blank Space",
    inputType: "Foto Saja",
    version: "v1.0",
    summary: "Editan foto bertema album polaroid & kalender bergerak (tersedia dalam paket Member).",
    duration: "00:24",
    originalPriceIdr: 15000,
    priceIdr: 10000,
    zipFilename: "blank-space-satuan-v1-0-presetor.zip",
    zipSizeKb: 460,
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-BLANK-SPACE",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "arsip",
    heroLabel: "Polaroid Edit",
    prompts: {
      direct: "Pakai skill Blank Space ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Blank Space ini ya.",
      memberCustom:
        '/presetor-motion gaya blank-space: pakai foto-foto ini, ubah username jadi "[nama]", tanggal jadi "[tanggal]", jam jadi "[jam]", dan credit jadi "[teks credit]".',
    },
    changelog: "v1.0: Termasuk dalam bundle Member Skill Alight Motion.",
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    code: "AM-06",
    slug: "am-06-minecraft-so-asu",
    styleSlug: "minecraft-so-asu",
    category: "alight-motion",
    status: "available",
    satuanAvailable: false,
    title: "Minecraft So Asu",
    inputType: "Foto Saja",
    version: "v1.0",
    summary: "Editan foto bertema blok Minecraft dengan beat cut cepat (tersedia dalam paket Member).",
    duration: "00:18",
    originalPriceIdr: 15000,
    priceIdr: 10000,
    zipFilename: "minecraft-so-asu-satuan-v1-0-presetor.zip",
    zipSizeKb: 430,
    lynkCheckoutUrl: "https://lynk.id/presetorid/PLACEHOLDER-SATUAN-MINECRAFT",
    previewVideoUrl: "",
    featuredInHero: false,
    artwork: "blueprint",
    heroLabel: "Voxel Beat",
    prompts: {
      direct: "Pakai skill Minecraft ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Minecraft ini ya.",
      memberCustom:
        '/presetor-motion gaya minecraft-so-asu: pakai foto-foto ini, ubah teks/warna aksen sesuai keinginan "[detail custom]".',
    },
    changelog: "v1.0: Termasuk dalam bundle Member Skill Alight Motion.",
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

export function getSatuanSkillsByCategory(categoryId) {
  return SKILL_CATALOG.filter(
    (s) =>
      s.status === "available" &&
      s.satuanAvailable !== false &&
      (categoryId === "all" || s.category === categoryId)
  );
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
