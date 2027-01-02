/**
 * Presetor.id: Satuan & Member Auto-Prompt Engine (Pure, Sanitized, XSS-Safe)
 * Otomatis membangkitkan:
 * - Satuan Prompt 1 (Kirim Foto/Video Langsung) & Prompt 2 (Tanya Dulu)
 * - Member Prompt 1, Prompt 2, & Prompt 3 (Custom Lengkap)
 *   memakai slash command kategori dan otomatis menyesuaikan Foto Saja, Foto + IG, atau Video / Teks.
 */

export const MEMBER_SPEED_OPTIONS = [
  { id: "0.72x", label: "0.72x (Sinematik)" },
  { id: "1.0x", label: "1.0x (Normal)" },
  { id: "1.2x", label: "1.2x (Cepat)" },
];

export const PROMPT_RATIOS = [
  { id: "9:16", label: "Portrait 9:16", spec: "portrait 9:16 (1080x1920 untuk Reels, TikTok, Shorts)" },
  { id: "1:1", label: "Square 1:1", spec: "square 1:1 (1080x1080 untuk Feed)" },
  { id: "16:9", label: "Landscape 16:9", spec: "landscape 16:9 (1920x1080 untuk YouTube)" },
];

export const PROMPT_TEMPOS = [
  { id: "punchy", label: "Cepat & Punchy", spec: "tempo cepat dan punchy dengan cut rapat serta aksen keyframe tegas" },
  { id: "smooth", label: "Halus & Santai", spec: "tempo halus dan santai dengan easing mulus tanpa hentakan kasar" },
];

export const PROMPT_DURATIONS = [
  { id: "15s", label: "15 detik", spec: "15 detik" },
  { id: "30s", label: "30 detik", spec: "30 detik" },
  { id: "60s", label: "60 detik", spec: "60 detik" },
];

export function sanitizeTopic(rawTopic) {
  if (typeof rawTopic !== "string") return "";
  return rawTopic
    .replace(/[\u0000-\u001F\u007F<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);
}

export function sanitizeHandle(rawHandle) {
  const clean = sanitizeTopic(rawHandle).replace(/^@+/, "").replace(/[^a-zA-Z0-9._]/g, "").slice(0, 40);
  return clean ? `@${clean}` : "@[nama ig kamu]";
}

export function isFotoPlusIg(skill) {
  return String(skill?.inputType || "").toLowerCase().includes("ig");
}

export function isVideoInput(skill) {
  return String(skill?.inputType || "").toLowerCase().includes("video");
}

export function getSkillSlashCommand(skill, bundle) {
  const rootCmd = bundle?.slashCommand || "/presetor-motion";
  const styleSlug = skill?.styleSlug || skill?.slug || "gaya";
  return `${rootCmd} gaya ${styleSlug}`;
}

/**
 * Menghasilkan seluruh prompt Satuan (1 & 2) dan Member (1, 2, & 3 Custom) secara otomatis.
 */
export function buildSkillPrompts(skill, bundle, custom = {}) {
  const title = skill?.title || "Presetor Motion";
  const hasIg = isFotoPlusIg(skill);
  const isVideo = isVideoInput(skill);
  const slash = getSkillSlashCommand(skill, bundle);
  const igTag = sanitizeHandle(custom.igHandle || "");

  // Satuan Prompts
  const defaultSatuanDirect = isVideo
    ? `Pakai skill ${title} ini, edit pakai video/teks ini ya.`
    : hasIg
      ? `Pakai skill ${title} ini, ganti pakai foto-foto ini dan ubah username IG jadi ${igTag}.`
      : `Pakai skill ${title} ini, ganti pakai foto-foto ini ya.`;

  const defaultSatuanAskFirst = hasIg
    ? `Pakai skill ${title} ini ya, nanti aku kirim foto dan username IG ${igTag}.`
    : `Pakai skill ${title} ini ya.`;

  const satuanDirect = skill?.prompts?.direct || defaultSatuanDirect;
  const satuanAskFirst = skill?.prompts?.askFirst || defaultSatuanAskFirst;

  // Member Prompts (memakai Slash Command + Prompt ke-3 Custom Lengkap)
  const defaultMemberDirect = isVideo
    ? `${slash}: edit pakai video/teks ini ya.`
    : hasIg
      ? `${slash}: ganti pakai foto-foto ini dan ubah username IG jadi ${igTag}.`
      : `${slash}: ganti pakai foto-foto ini ya.`;

  const defaultMemberAskFirst = hasIg
    ? `${slash} (foto & IG ${igTag} menyusul).`
    : `${slash}`;

  const memberDirect = skill?.prompts?.memberDirect || defaultMemberDirect;
  const memberAskFirst = skill?.prompts?.memberAskFirst || defaultMemberAskFirst;

  const endText = sanitizeTopic(custom.endingText || "") || "[teks kamu]";
  const accentColor = sanitizeTopic(custom.accentColor || "") || "[warna]";
  const speed = sanitizeTopic(custom.speed || "") || "0.72x / 1.0x";

  const hasCustomInput = Boolean(
    sanitizeTopic(custom.endingText || "") ||
      sanitizeTopic(custom.accentColor || "") ||
      sanitizeTopic(custom.speed || "") ||
      (hasIg && sanitizeTopic(custom.igHandle || ""))
  );

  let memberCustom;
  if (!hasCustomInput && skill?.prompts?.memberCustom) {
    memberCustom = skill.prompts.memberCustom;
  } else if (isVideo) {
    memberCustom = `${slash}: pakai video/teks ini, ubah teks/font jadi "${endText}", warna aksen jadi "${accentColor}", dan tempo [${speed}].`;
  } else if (hasIg) {
    memberCustom = `${slash}: pakai foto-foto ini, ubah username IG jadi ${igTag}, teks akhir jadi "${endText}", warna aksen jadi "${accentColor}", dan kecepatan [${speed}].`;
  } else {
    memberCustom = `${slash}: pakai foto-foto ini, ubah teks akhir jadi "${endText}", warna aksen jadi "${accentColor}", dan kecepatan [${speed}].`;
  }

  return {
    slashCommand: slash,
    hasIg,
    satuanDirect,
    satuanAskFirst,
    memberDirect,
    memberAskFirst,
    memberCustom,
  };
}

/**
 * Legacy helper kept for compatibility with existing scripts/tests.
 */
export function buildPrompt({ skill, ratioId = "9:16", tempoId = "punchy", durationId = "15s", topic = "" }) {
  const ratio = PROMPT_RATIOS.find((r) => r.id === ratioId) || PROMPT_RATIOS[0];
  const tempo = PROMPT_TEMPOS.find((t) => t.id === tempoId) || PROMPT_TEMPOS[0];
  const duration = PROMPT_DURATIONS.find((d) => d.id === durationId) || PROMPT_DURATIONS[0];
  const cleanTopic =
    sanitizeTopic(topic) ||
    "Perkenalan produk atau cerita singkat yang langsung menarik perhatian di 3 detik pertama";
  const zipRef = skill?.zipFilename || "presetor-id-skill.zip";

  return [
    `[SKILL: ${zipRef}]`,
    `Gunakan skill ${zipRef} (${skill?.title || "Presetor.id"}) untuk merakit video motion.`,
    `- Format & Rasio: ${ratio.spec}`,
    `- Tempo & Mood: ${tempo.spec}`,
    `- Target Durasi: ${duration.spec}`,
    `- Topik Video: ${cleanTopic}`,
  ].join("\n");
}
