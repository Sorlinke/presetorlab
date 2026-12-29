/**
 * PresetorLab v2.0 — Public Configuration (ZERO SECRETS)
 * Ganti URL placeholder Lynk.id & kredensial publik Supabase di sini.
 * Jangan pernah menaruh SUPABASE_SERVICE_ROLE_KEY atau LYNK_MERCHANT_KEY di file ini.
 */

export const SUPABASE_PUBLIC_CONFIG = {
  url: globalThis.__PRESETORLAB_ENV__?.SUPABASE_URL || "https://dweucbnxkqjqfpruqdyo.supabase.co",
  anonKey: globalThis.__PRESETORLAB_ENV__?.SUPABASE_ANON_KEY || "sb_publishable_78H4KGnlZ7wU5eZwxJmi2w_6k-RwSrt",
};

export const LYNK_CONFIG = {
  // Jika masih berisi "PLACEHOLDER", tombol beli membuka modal Checkout Preview Mode (anti 404)
  memberLifetimeUrl: "https://lynk.id/presetorlab/PLACEHOLDER-MEMBER-LIFETIME",
  memberLifetimeOriginalPriceIdr: 50000,
  memberLifetimePriceIdr: 35000,
  memberLifetimeProductId: "PLACEHOLDER-MEMBER-LIFETIME",
};

export const STYLE_CATEGORY_LABEL = "GAYA ALA ALIGHT MOTION";

export const SKILL_CATALOG = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    code: "AM-01",
    slug: "am-01-arsip-kinetic",
    title: "Arsip Kinetic",
    summary: "Tipografi kinetik tegas ala editan AM dengan overshoot halus dan cut ritmis.",
    duration: "00:18",
    originalPriceIdr: 15000,
    priceIdr: 10000,
    zipFilename: "am-01-arsip-kinetic.zip",
    zipSizeKb: 420,
    version: "v1.0",
    lynkCheckoutUrl: "https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-01",
    previewVideoUrl: "",
    showOnHome: true,
    accentHex: "#7f5af0",
    promptBase:
      "Gunakan ZIP skill am-01-arsip-kinetic.zip untuk membuat video motion bergaya ala Alight Motion dengan tipografi kinetik tegas, overshoot keyframe bersih, dan beat-sync rapi.",
    installGuide:
      "1. Kirim file am-01-arsip-kinetic.zip ke AI kalian (Antigravity / Claude Code / Gemini).\n2. Kirim prompt racikan atau ide videomu.\n3. Jawab pertanyaan AI soal teks, warna, atau aset lalu render.",
    changelog: "v1.0 — Rilis perdana preset keyframe Arsip Kinetic.",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    code: "AM-02",
    slug: "am-02-blueprint-zoom",
    title: "Blueprint Zoom",
    summary: "Transisi zoom-in/zoom-out kamera mulus dengan grid teknis dan gerak elastis.",
    duration: "00:22",
    originalPriceIdr: 22000,
    priceIdr: 15000,
    zipFilename: "am-02-blueprint-zoom.zip",
    zipSizeKb: 510,
    version: "v1.0",
    lynkCheckoutUrl: "https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-02",
    previewVideoUrl: "",
    showOnHome: true,
    accentHex: "#2cb67d",
    promptBase:
      "Gunakan ZIP skill am-02-blueprint-zoom.zip untuk membuat video motion bergaya ala Alight Motion dengan kamera zoom elastis, kurva graph halus, dan aksen garis blueprint presisi.",
    installGuide:
      "1. Kirim file am-02-blueprint-zoom.zip ke AI kalian.\n2. Tempel prompt dari Racik Prompt.\n3. Jawab pertanyaan AI soal detail video lalu ekspor.",
    changelog: "v1.0 — Rilis perdana Blueprint Zoom dengan kurva graph responsif.",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    code: "AM-03",
    slug: "am-03-sketsa-whip-cut",
    title: "Sketsa Whip Cut",
    summary: "Patahan whip-pan cepat ala AM lengkap dengan motion blur arah dan framing rapat.",
    duration: "00:15",
    originalPriceIdr: 12000,
    priceIdr: 8000,
    zipFilename: "am-03-sketsa-whip-cut.zip",
    zipSizeKb: 380,
    version: "v1.0",
    lynkCheckoutUrl: "https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-03",
    previewVideoUrl: "",
    showOnHome: true,
    accentHex: "#f59e0b",
    promptBase:
      "Gunakan ZIP skill am-03-sketsa-whip-cut.zip untuk membuat video motion ala Alight Motion dengan transisi whip-pan cepat, directional blur terukur, dan pergantian adegan tajam.",
    installGuide:
      "1. Kirim am-03-sketsa-whip-cut.zip ke AI kalian.\n2. Kirim prompt beserta topik videomu.\n3. Jawab pertanyaan AI lalu jalankan render.",
    changelog: "v1.0 — Rilis perdana Sketsa Whip Cut.",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    code: "AM-04",
    slug: "am-04-geometrik-60",
    title: "Geometrik 60",
    summary: "Bentuk geometris 60fps dengan sinkronisasi ketukan dan rotasi keyframe presisi.",
    duration: "00:20",
    originalPriceIdr: 18000,
    priceIdr: 12000,
    zipFilename: "am-04-geometrik-60.zip",
    zipSizeKb: 465,
    version: "v1.0",
    lynkCheckoutUrl: "https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-04",
    previewVideoUrl: "",
    showOnHome: true,
    accentHex: "#38bdf8",
    promptBase:
      "Gunakan ZIP skill am-04-geometrik-60.zip untuk membuat video motion 60fps ala Alight Motion berbasis bentuk geometris tajam, rotasi bertahap, dan ritme konsisten.",
    installGuide:
      "1. Kirim am-04-geometrik-60.zip ke AI kalian.\n2. Kirim prompt racikan beserta topik videomu.\n3. Jawab pertanyaan AI dan render di 60fps.",
    changelog: "v1.0 — Rilis perdana Geometrik 60.",
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    code: "AM-05",
    slug: "am-05-editorial-slide",
    title: "Editorial Slide",
    summary: "Gerakan kartu editorial bertumpuk dengan easing silky khas editan reels modern.",
    duration: "00:24",
    originalPriceIdr: 22000,
    priceIdr: 15000,
    zipFilename: "am-05-editorial-slide.zip",
    zipSizeKb: 490,
    version: "v1.0",
    lynkCheckoutUrl: "https://lynk.id/presetorlab/PLACEHOLDER-SATUAN-05",
    previewVideoUrl: "",
    showOnHome: false,
    accentHex: "#a78bfa",
    promptBase:
      "Gunakan ZIP skill am-05-editorial-slide.zip untuk membuat video motion ala Alight Motion bergaya tumpukan kartu editorial dengan transisi geser halus dan hierarki teks jelas.",
    installGuide:
      "1. Kirim am-05-editorial-slide.zip ke AI kalian.\n2. Tempel prompt racikan dari Vault.\n3. Jawab pertanyaan AI dan render sesuai rasio target.",
    changelog: "v1.0 — Rilis eksklusif Member Vault.",
  },
];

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
