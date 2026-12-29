/**
 * PresetorLab v3.0: Racik Prompt Engine (Pure, Sanitized, XSS-Safe)
 */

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

export function buildPrompt({ skill, ratioId = "9:16", tempoId = "punchy", durationId = "15s", topic = "" }) {
  const ratio = PROMPT_RATIOS.find((r) => r.id === ratioId) || PROMPT_RATIOS[0];
  const tempo = PROMPT_TEMPOS.find((t) => t.id === tempoId) || PROMPT_TEMPOS[0];
  const duration = PROMPT_DURATIONS.find((d) => d.id === durationId) || PROMPT_DURATIONS[0];
  const cleanTopic =
    sanitizeTopic(topic) ||
    "Perkenalan produk atau cerita singkat yang langsung menarik perhatian di 3 detik pertama";

  const base =
    skill?.promptBase ||
    "Gunakan skill PresetorLab untuk membuat video motion bergaya Alight Motion yang rapi dan konsisten.";
  const zipRef = skill?.zipFilename || "presetorlab-skill.zip";

  return [
    `[SKILL: ${zipRef}]`,
    base,
    `- Format & Rasio: ${ratio.spec}`,
    `- Tempo & Mood: ${tempo.spec}`,
    `- Target Durasi: ${duration.spec}`,
    `- Topik Video: ${cleanTopic}`,
    `- Output: Ikuti struktur keyframe, timing, dan arah visual dari ${zipRef}, lalu tanyakan detail teks, warna, atau aset yang dibutuhkan sebelum merakit videonya.`,
  ].join("\n");
}
