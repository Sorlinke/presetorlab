/**
 * Presetor.id: Konfigurasi Publik & Sumber Data Tunggal Katalog (ZERO SECRETS)
 * Disinkronkan dengan Spreadsheet Presetor.id terbaru:
 * - 10 gaya aktif (9 Alight Motion + 1 Video Editor: Kinetik Video)
 * - 3 Paket Lifetime kategori (Alight Motion Rp 39.400, Video Editor Rp 12.000, Animasi Segera Hadir)
 *   + 1 Paket Lifetime All-Access (Rp 56.750)
 * - Semua paket Lifetime mendapat update terus tanpa biaya tambahan.
 */

export const BRAND_NAME = "Presetor.id";

export const SUPABASE_PUBLIC_CONFIG = {
  url: globalThis.__PRESETORLAB_ENV__?.SUPABASE_URL || "https://dweucbnxkqjqfpruqdyo.supabase.co",
  anonKey:
    globalThis.__PRESETORLAB_ENV__?.SUPABASE_ANON_KEY ||
    "sb_publishable_78H4KGnlZ7wU5eZwxJmi2w_6k-RwSrt",
};

/**
 * 5 Kategori Presetor.id:
 * - Alight Motion (Aktif - 9 gaya)
 * - Video Editor (Aktif - 1 gaya: Kinetik Video)
 * - Animasi 2D (Segera Hadir -> Paket Lifetime Animasi / All-Access)
 * - Animasi 3D (Segera Hadir -> Paket Lifetime Animasi / All-Access)
 * - Bonus (Segera Hadir -> Khusus Lifetime All-Access)
 */
export const STYLE_CATEGORIES = [
  {
    id: "alight-motion",
    name: "Alight Motion",
    bundleName: "Skill Alight Motion",
    slashCommand: "/presetor-motion",
    status: "available",
    tierGroup: "category",
    tierLabel: "Lifetime Alight Motion atau All-Access",
    summary: "Editan foto jadi video motion ala Alight Motion lengkap dengan audio, transisi, dan teks.",
    packageSlug: "paket-alight-motion",
    accentTone: "coral",
  },
  {
    id: "video-editor",
    name: "Video Editor",
    bundleName: "Skill Video Editor",
    slashCommand: "/presetor-editor",
    status: "available",
    tierGroup: "category",
    tierLabel: "Lifetime Video Editor atau All-Access",
    summary: "Skill editing video & teks kinetik otomatis untuk konten cepat dan dinamis.",
    packageSlug: "paket-video-editor",
    accentTone: "coral",
  },
  {
    id: "animasi-2d",
    name: "Animasi 2D",
    bundleName: "Skill Animasi 2D",
    slashCommand: "/presetor-animasi2d",
    status: "coming_soon",
    tierGroup: "category",
    tierLabel: "Lifetime Animasi atau All-Access",
    summary: "Animasi karakter 2D dan storytelling visual siap pakai. Segera hadir.",
    packageSlug: "paket-animasi",
    accentTone: "teal",
  },
  {
    id: "animasi-3d",
    name: "Animasi 3D",
    bundleName: "Skill Animasi 3D",
    slashCommand: "/presetor-animasi3d",
    status: "coming_soon",
    tierGroup: "category",
    tierLabel: "Lifetime Animasi atau All-Access",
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
 * Menu Unduh Skill Member: 1 paket gabungan per kategori.
 */
export const MEMBER_BUNDLES = [
  {
    id: "bundle-alight-motion",
    category: "alight-motion",
    name: "Skill Alight Motion",
    version: "v2.2",
    slashCommand: "/presetor-motion",
    expiresAt: "2027-02-14",
    status: "available",
    gdriveDownloadUrl:
      "https://drive.google.com/file/d/1D5YTsEN7HsXXGlBDVwOQQCy0TauroN4w/view?usp=drive_link",
    releaseNote:
      "Paket gabungan Alight Motion siap pakai dengan update terus tanpa biaya tambahan.",
  },
  {
    id: "bundle-video-editor",
    category: "video-editor",
    name: "Skill Video Editor",
    version: "v2.2",
    slashCommand: "/presetor-editor",
    expiresAt: "2027-02-02",
    status: "available",
    gdriveDownloadUrl:
      "https://drive.google.com/file/d/1pnk4pGcz2C6V85irFin4wk5TYcEnshxD/view?usp=drive_link",
    releaseNote:
      "Paket gabungan Video Editor siap pakai dengan update terus tanpa biaya tambahan.",
  },
  {
    id: "bundle-animasi-2d",
    category: "animasi-2d",
    name: "Skill Animasi 2D",
    version: "Segera Hadir",
    slashCommand: "/presetor-animasi2d",
    expiresAt: "",
    status: "coming_soon",
    gdriveDownloadUrl: "",
    releaseNote: "Segera hadir untuk pemilik Lifetime Animasi dan Lifetime All-Access.",
  },
  {
    id: "bundle-animasi-3d",
    category: "animasi-3d",
    name: "Skill Animasi 3D",
    version: "Segera Hadir",
    slashCommand: "/presetor-animasi3d",
    expiresAt: "",
    status: "coming_soon",
    gdriveDownloadUrl: "",
    releaseNote: "Segera hadir untuk pemilik Lifetime Animasi dan Lifetime All-Access.",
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
 * 3 Paket Lifetime per kategori + 1 Paket Lifetime All-Access:
 * 1. Lifetime Alight Motion: Rp 39.400 (asli Rp 98.500, -60%)
 * 2. Lifetime Video Editor: Rp 12.000 (asli Rp 15.000, -20%)
 * 3. Lifetime Animasi (2D & 3D): Segera Hadir
 * 4. Lifetime All-Access: Rp 56.750 (asli Rp 113.500, -50%)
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
    originalPriceIdr: 98500,
    priceIdr: 39400,
    lynkProductId: "g4g4wgopgnk6",
    lynkCheckoutUrl: "https://lynk.id/yorukai/g4g4wgopgnk6",
    tagline: "Buka kategori Alight Motion dengan update terus tanpa biaya tambahan.",
    bestFor: "Pas untuk konten Reels, TikTok, dan Shorts bergaya Alight Motion.",
    highlights: [
      "Membuka seluruh gaya kategori Alight Motion di Member Area",
      "Slash command /presetor-motion & Prompt ke-3 Custom",
      "Dapat update gaya Alight Motion terus tanpa biaya tambahan",
    ],
  },
  {
    id: "99999999-9999-4999-8999-999999999905",
    slug: "paket-video-editor",
    code: "PKT-VE",
    name: "Lifetime Video Editor",
    shortName: "Video Editor",
    purchaseType: "category_lifetime",
    status: "available",
    unlocksCategories: ["video-editor"],
    includesBonus: false,
    originalPriceIdr: 15000,
    priceIdr: 12000,
    lynkProductId: "d0m0zn66pj4g",
    lynkCheckoutUrl: "https://lynk.id/yorukai/d0m0zn66pj4g",
    tagline: "Buka kategori Video Editor dengan update terus tanpa biaya tambahan.",
    bestFor: "Pas untuk edit video kinetik, teks dinamis, dan ritme konten cepat.",
    highlights: [
      "Membuka kategori Video Editor di Member Area",
      "Slash command /presetor-editor & Prompt ke-3 Custom",
      "Dapat update skill Video Editor terus tanpa biaya tambahan",
    ],
  },
  {
    id: "99999999-9999-4999-8999-999999999904",
    slug: "paket-animasi",
    code: "PKT-ANM",
    name: "Lifetime Animasi",
    shortName: "Animasi 2D & 3D",
    purchaseType: "category_lifetime",
    status: "coming_soon",
    unlocksCategories: ["animasi-2d", "animasi-3d"],
    includesBonus: false,
    originalPriceIdr: 0,
    priceIdr: 0,
    lynkProductId: "PLACEHOLDER-PAKET-ANIMASI",
    lynkCheckoutUrl: "https://lynk.id/yorukai/PLACEHOLDER-PAKET-ANIMASI",
    tagline: "Buka kategori Animasi 2D dan Animasi 3D sekaligus dalam satu paket.",
    bestFor: "Sedang disiapkan. Pemilik All-Access otomatis menerimanya saat rilis.",
    highlights: [
      "Membuka 2 kategori sekaligus: Animasi 2D & Animasi 3D",
      "Slash command & Prompt ke-3 Custom",
      "Dapat update terus tanpa biaya tambahan saat dirilis",
    ],
  },
  {
    id: "99999999-9999-4999-8999-999999999999",
    slug: "paket-all-access",
    code: "PKT-ALL",
    name: "Lifetime All-Access",
    shortName: "Semua Kategori + Bonus",
    purchaseType: "all_access_lifetime",
    status: "available",
    unlocksCategories: ["alight-motion", "video-editor", "animasi-2d", "animasi-3d", "bonus"],
    includesBonus: true,
    originalPriceIdr: 113500,
    priceIdr: 56750,
    lynkProductId: "3kwk8gnglm2v",
    lynkCheckoutUrl: "https://lynk.id/yorukai/3kwk8gnglm2v",
    tagline: "Buka semua kategori sekaligus (Alight Motion, Video Editor, Animasi, & Bonus).",
    bestFor: "Bayar sekali untuk semua kategori sekarang & mendatang, update terus tanpa biaya tambahan.",
    highlights: [
      "Membuka semua kategori: Alight Motion, Video Editor, Animasi 2D & 3D, dan Bonus",
      "Slash command & Prompt ke-3 Custom di seluruh kategori",
      "Update versi terbaru terus-menerus tanpa biaya tambahan",
    ],
  },
];

export const LYNK_CONFIG = {
  alightMotionPackage: PACKAGE_CATALOG[0],
  videoEditorPackage: PACKAGE_CATALOG[1],
  animasiPackage: PACKAGE_CATALOG[2],
  allAccessPackage: PACKAGE_CATALOG[3],
  memberLifetimeUrl: PACKAGE_CATALOG[3].lynkCheckoutUrl,
  memberLifetimeOriginalPriceIdr: PACKAGE_CATALOG[3].originalPriceIdr,
  memberLifetimePriceIdr: PACKAGE_CATALOG[3].priceIdr,
  memberLifetimeProductId: PACKAGE_CATALOG[3].lynkProductId,
};

/**
 * Katalog Skill Sumber Tunggal (10 Gaya Aktif: 9 Alight Motion + 1 Video Editor).
 */
export const SKILL_CATALOG = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    code: "AM-01",
    slug: "am-01-mario-3d",
    styleSlug: "mario",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Mario 3D",
    inputType: "Foto Saja",
    version: "v2.2",
    summary: "Animasi foto 3D dinamis dengan kamera orbit dan transisi beat rapat.",
    duration: "00:18",
    originalPriceIdr: 19000,
    priceIdr: 11400,
    zipFilename: "mario-3d-satuan-v2-2-presetor.zip",
    zipSizeKb: 440,
    lynkCheckoutUrl: "https://lynk.id/yorukai/odwdqyj2pqne",
    previewVideoUrl: "https://youtube.com/shorts/OwCtGJSnA_4?feature=share",
    featuredInHero: true,
    artwork: "mario",
    heroLabel: "Alight Motion",
    prompts: {
      direct: "Pakai skill Mario 3D ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Mario 3D ini ya.",
      memberDirect: "/presetor-motion gaya mario: ganti pakai foto-foto ini ya.",
      memberAskFirst: "/presetor-motion gaya mario",
      memberCustom:
        '/presetor-motion gaya mario: pakai foto-foto ini, ubah teks akhir jadi "[teks kamu]", warna aksen jadi "[warna]", dan kecepatan [0.72x / 1.0x].',
    },
    changelog: "v2.2: Pembaruan skill Mario 3D.",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    code: "AM-02",
    slug: "am-02-blank-space",
    styleSlug: "blank-space",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Blank Space",
    inputType: "Foto Saja",
    version: "v2.2",
    summary: "Editan foto bertema album polaroid dan kalender bergerak.",
    duration: "00:24",
    originalPriceIdr: 25000,
    priceIdr: 12500,
    zipFilename: "blank-space-satuan-v2-2-presetor.zip",
    zipSizeKb: 460,
    lynkCheckoutUrl: "https://lynk.id/yorukai/45y53okg7njz",
    previewVideoUrl: "https://youtube.com/shorts/KHiw9UKa7Y0?feature=share",
    featuredInHero: true,
    artwork: "arsip",
    heroLabel: "Alight Motion",
    prompts: {
      direct: "Pakai skill Blank Space ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Blank Space ini ya.",
      memberDirect: "/presetor-motion gaya blank-space: ganti pakai foto-foto ini ya.",
      memberAskFirst: "/presetor-motion gaya blank-space",
      memberCustom:
        '/presetor-motion gaya blank-space: pakai foto-foto ini, ubah username jadi "[nama]", tanggal jadi "[tanggal]", jam jadi "[jam]", dan credit jadi "[teks credit]".',
    },
    changelog: "v2.2: Pembaruan skill Blank Space.",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    code: "AM-03",
    slug: "am-03-isih-tak-kangeni",
    styleSlug: "isih-tak-kangeni",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Isih Tak Kangeni",
    inputType: "Foto Saja",
    version: "v1.0",
    summary: "Editan foto estetik bernuansa chat dan langit bergerak lengkap dengan audio siap pakai.",
    duration: "00:20",
    originalPriceIdr: 12000,
    priceIdr: 7800,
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
      memberDirect: "/presetor-motion gaya isih-tak-kangeni: ganti pakai foto-foto ini ya.",
      memberAskFirst: "/presetor-motion gaya isih-tak-kangeni",
      memberCustom:
        '/presetor-motion gaya isih-tak-kangeni: pakai foto-foto ini, ubah nama chat jadi "[nama]", kota jadi "[kota]", dan audio jika mau diganti.',
    },
    changelog: "v1.0: Rilis perdana Isih Tak Kangeni.",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    code: "AM-04",
    slug: "am-04-foto-kita-blur",
    styleSlug: "foto-kita-blur",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Foto Kita Blur",
    inputType: "Foto Saja",
    version: "v1.0",
    summary: "Transisi kamera 3D 60fps dengan efek blur sinematik dan binder folder foto.",
    duration: "00:22",
    originalPriceIdr: 12000,
    priceIdr: 7800,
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
      memberDirect: "/presetor-motion gaya foto-kita-blur: ganti pakai foto-foto ini ya.",
      memberAskFirst: "/presetor-motion gaya foto-kita-blur",
      memberCustom:
        '/presetor-motion gaya foto-kita-blur: pakai foto-foto ini, ubah label folder binder jadi "[nama folder]" dan teks akhir jadi "[teks kamu]".',
    },
    changelog: "v1.0: Rilis perdana Foto Kita Blur.",
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    code: "AM-05",
    slug: "am-05-minecraft-so-asu",
    styleSlug: "minecraft-so-asu",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Minecraft So Asu",
    inputType: "Foto Saja",
    version: "v2.2",
    summary: "Editan foto bertema blok Minecraft dengan beat cut cepat.",
    duration: "00:18",
    originalPriceIdr: 12000,
    priceIdr: 7800,
    zipFilename: "minecraft-so-asu-satuan-v2-2-presetor.zip",
    zipSizeKb: 430,
    lynkCheckoutUrl: "https://lynk.id/yorukai/4ylyeol901wn",
    previewVideoUrl: "https://youtube.com/shorts/un1w-0C2SoE?feature=share",
    featuredInHero: false,
    artwork: "blueprint",
    heroLabel: "Alight Motion",
    prompts: {
      direct: "Pakai skill Minecraft ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Minecraft ini ya.",
      memberDirect: "/presetor-motion gaya minecraft-so-asu: ganti pakai foto-foto ini ya.",
      memberAskFirst: "/presetor-motion gaya minecraft-so-asu",
      memberCustom:
        '/presetor-motion gaya minecraft-so-asu: pakai foto-foto ini, ubah teks/warna aksen sesuai keinginan "[detail custom]".',
    },
    changelog: "v2.2: Pembaruan skill Minecraft So Asu.",
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    code: "AM-06",
    slug: "am-06-sayang-istimewa",
    styleSlug: "sayang-istimewa",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Sayang Istimewa",
    inputType: "Foto + IG",
    version: "v1.0",
    summary: "Editan foto romantis dengan stiker lucu, transisi lembut, dan tag username IG.",
    duration: "00:20",
    originalPriceIdr: 9000,
    priceIdr: 6300,
    zipFilename: "sayang-istimewa-satuan-v1-0-presetor.zip",
    zipSizeKb: 495,
    lynkCheckoutUrl: "https://lynk.id/yorukai/0q29j623585o",
    previewVideoUrl: "https://youtu.be/KkXdznIaGpQ",
    featuredInHero: true,
    artwork: "editorial",
    heroLabel: "Alight Motion",
    prompts: {
      direct: "Pakai skill Sayang Istimewa ini, ganti pakai foto-foto ini dan username IG @[nama ig kamu].",
      askFirst: "Pakai skill Sayang Istimewa ini ya.",
      memberDirect:
        "/presetor-motion gaya sayang-istimewa: ganti pakai foto-foto ini dan username IG @[nama ig kamu].",
      memberAskFirst: "/presetor-motion gaya sayang-istimewa (foto & IG @[nama ig kamu] menyusul).",
      memberCustom:
        '/presetor-motion gaya sayang-istimewa: pakai foto-foto ini, IG @[nama ig kamu], ubah teks jadi "[teks kamu]" dan warna aksen jadi "[warna]".',
    },
    changelog: "v1.0: Rilis perdana Sayang Istimewa dengan tag username IG.",
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    code: "AM-07",
    slug: "am-07-merry-christmas",
    styleSlug: "merry-christmas",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Merry Christmas",
    inputType: "Foto Saja",
    version: "v2.2",
    summary: "Editan foto bernuansa liburan hangat dengan efek salju dan transisi halus.",
    duration: "00:20",
    originalPriceIdr: 12000,
    priceIdr: 9000,
    zipFilename: "merry-christmas-satuan-v2-2-presetor.zip",
    zipSizeKb: 470,
    lynkCheckoutUrl: "https://lynk.id/yorukai/0j7j37pgn3yl",
    previewVideoUrl: "https://youtu.be/QJKXMEPpI6I?si=82zTOGs86rwyxbx5",
    featuredInHero: false,
    artwork: "editorial",
    heroLabel: "Alight Motion",
    prompts: {
      direct: "Pakai skill Merry Christmas ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Merry Christmas ini ya.",
      memberDirect: "/presetor-motion gaya merry-christmas: ganti pakai foto-foto ini ya.",
      memberAskFirst: "/presetor-motion gaya merry-christmas",
      memberCustom:
        '/presetor-motion gaya merry-christmas: pakai foto-foto ini, ubah teks akhir jadi "[teks kamu]", warna aksen jadi "[warna]", dan audio sesuai keinginan.',
    },
    changelog: "v2.2: Rilis Merry Christmas.",
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    code: "AM-08",
    slug: "am-08-somh",
    styleSlug: "somh",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Shape of My Heart (SOMH)",
    inputType: "Foto Saja",
    version: "v2.2",
    summary: "Editan foto bergaya scrapbook estetik dengan catatan personal dan transisi kamera.",
    duration: "00:22",
    originalPriceIdr: 15000,
    priceIdr: 10500,
    zipFilename: "somh-satuan-v2-2-presetor.zip",
    zipSizeKb: 490,
    lynkCheckoutUrl: "https://lynk.id/yorukai/jl3ln3k513vn",
    previewVideoUrl: "https://youtu.be/5n5F4zBDV2s?si=4xq6quFnujZ8Zj5M",
    featuredInHero: false,
    artwork: "arsip",
    heroLabel: "Alight Motion",
    prompts: {
      direct: "Pakai skill Shape of My Heart ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Shape of My Heart ini ya.",
      memberDirect: "/presetor-motion gaya somh: ganti pakai foto-foto ini ya.",
      memberAskFirst: "/presetor-motion gaya somh",
      memberCustom:
        '/presetor-motion gaya somh: pakai foto-foto ini, ubah catatan scrapbook jadi "[teks kamu]", dan audio sesuai keinginan.',
    },
    changelog: "v2.2: Rilis Shape of My Heart (SOMH).",
  },
  {
    id: "11111111-1111-4111-8111-111111111109",
    code: "AM-09",
    slug: "am-09-typeku",
    styleSlug: "typeku",
    category: "alight-motion",
    status: "available",
    satuanAvailable: true,
    title: "Typeku",
    inputType: "Foto Saja",
    version: "v2.2",
    summary: "Editan foto dengan tipografi bergerak cepat dan tata letak bold.",
    duration: "00:20",
    originalPriceIdr: 25000,
    priceIdr: 15000,
    zipFilename: "typeku-satuan-v2-2-presetor.zip",
    zipSizeKb: 500,
    lynkCheckoutUrl: "https://lynk.id/yorukai/doyo0yvy02xr",
    previewVideoUrl: "https://youtu.be/F3Pie1gSuhg?si=z-EYE7mCfCT58uLE",
    featuredInHero: false,
    artwork: "mario",
    heroLabel: "Alight Motion",
    prompts: {
      direct: "Pakai skill Typeku ini, ganti pakai foto-foto ini ya.",
      askFirst: "Pakai skill Typeku ini ya.",
      memberDirect: "/presetor-motion gaya typeku: ganti pakai foto-foto ini ya.",
      memberAskFirst: "/presetor-motion gaya typeku",
      memberCustom:
        '/presetor-motion gaya typeku: pakai foto-foto ini, ubah teks tipografi jadi "[teks kamu]" dan warna aksen jadi "[warna]".',
    },
    changelog: "v2.2: Rilis Typeku.",
  },
  {
    id: "11111111-1111-4111-8111-111111111110",
    code: "VE-01",
    slug: "ve-01-kinetik-video",
    styleSlug: "kinetik-video",
    category: "video-editor",
    status: "available",
    satuanAvailable: true,
    title: "Kinetik Video",
    inputType: "Video / Teks",
    version: "v2.2",
    summary: "Edit video dengan tipografi kinetik ritmis dan penekanan kalimat otomatis.",
    duration: "00:22",
    originalPriceIdr: 13000,
    priceIdr: 10400,
    zipFilename: "kinetik-video-satuan-v2-2-presetor.zip",
    zipSizeKb: 520,
    lynkCheckoutUrl: "https://lynk.id/yorukai/enknqkxn6163",
    previewVideoUrl: "https://youtu.be/OWByHpc9KZs?si=qTt2roT6mysv6Xle",
    featuredInHero: false,
    artwork: "blueprint",
    heroLabel: "Video Editor",
    prompts: {
      direct: "Pakai skill Kinetik Video ini, edit pakai video/teks ini ya.",
      askFirst: "Pakai skill Kinetik Video ini ya.",
      memberDirect: "/presetor-editor gaya kinetik-video: edit pakai video/teks ini ya.",
      memberAskFirst: "/presetor-editor gaya kinetik-video",
      memberCustom:
        '/presetor-editor gaya kinetik-video: pakai video/teks ini, ubah font/warna aksen jadi "[warna]", dan tempo animasi sesuai keinginan.',
    },
    changelog: "v2.2: Rilis perdana Kinetik Video di kategori Video Editor.",
  },
];

export function getCategoryById(categoryId) {
  return STYLE_CATEGORIES.find((c) => c.id === categoryId) || STYLE_CATEGORIES[0];
}

export function getBundleByCategory(categoryId) {
  return MEMBER_BUNDLES.find((b) => b.category === categoryId) || MEMBER_BUNDLES[0];
}

export function getPackageBySlug(slug) {
  return PACKAGE_CATALOG.find((p) => p.slug === slug) || PACKAGE_CATALOG[3];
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
