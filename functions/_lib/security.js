/**
 * PresetorLab v2.0 — Server-Side Security Utilities
 * Berjalan eksklusif di Cloudflare Pages Functions (dan Node 18+ saat pengujian).
 */

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_CATEGORIES = new Set(["alight-motion", "animasi-2d", "motion-graphics", "bonus"]);

export function isValidCategorySlug(value) {
  return typeof value === "string" && VALID_CATEGORIES.has(value.trim());
}

/**
 * Validates that a Member download link points strictly to HTTPS Google Drive.
 */
export function isSafeGoogleDriveUrl(value) {
  if (typeof value !== "string") return false;
  const cleaned = value.trim();
  if (!cleaned || cleaned.length > 2048) return false;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return host === "drive.google.com" || host === "docs.google.com" || host === "drive.usercontent.google.com";
  } catch {
    return false;
  }
}

export function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

export function isValidUUID(value) {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

export function isValidEmail(value) {
  return typeof value === "string" && value.length <= 254 && EMAIL_REGEX.test(value.trim());
}

/**
 * Validates that a Private Bucket storage path is safe (no path traversal, must end in .zip).
 */
export function sanitizeStoragePath(storagePath) {
  if (typeof storagePath !== "string") return null;
  const cleaned = storagePath.trim();
  if (
    !cleaned ||
    cleaned.startsWith("/") ||
    cleaned.includes("..") ||
    cleaned.includes("\\") ||
    cleaned.includes("\0") ||
    !/^[a-zA-Z0-9._/-]+\.zip$/i.test(cleaned)
  ) {
    return null;
  }
  return cleaned;
}

/**
 * Constant-time string comparison to mitigate timing attacks.
 */
export function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const enc = new TextEncoder();
  const bufA = enc.encode(a);
  const bufB = enc.encode(b);
  const maxLen = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (bufA[i] || 0) ^ (bufB[i] || 0);
  }
  return diff === 0;
}

async function getSubtleCrypto() {
  if (globalThis.crypto?.subtle) return globalThis.crypto.subtle;
  const { webcrypto } = await import("node:crypto");
  return webcrypto.subtle;
}

export async function computeHmacSha256Hex(secret, message) {
  const subtle = await getSubtleCrypto();
  const enc = new TextEncoder();
  const key = await subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuffer = await subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Verifies Lynk.id webhook authenticity using HMAC-SHA256 signature or Merchant Key header.
 */
export async function verifyLynkSignature({ rawBody, headers, merchantKey }) {
  if (!merchantKey || typeof merchantKey !== "string" || merchantKey.trim().length < 8) {
    return false;
  }

  const sigHeader =
    headers.get("x-lynk-signature") ||
    headers.get("x-signature") ||
    "";

  if (sigHeader) {
    const normalizedSig = sigHeader.replace(/^sha256=/i, "").trim().toLowerCase();
    const expected = await computeHmacSha256Hex(merchantKey, rawBody);
    return constantTimeEqual(normalizedSig, expected);
  }

  const keyHeader =
    headers.get("x-lynk-merchant-key") ||
    headers.get("x-merchant-key") ||
    "";

  if (keyHeader) {
    return constantTimeEqual(keyHeader.trim(), merchantKey.trim());
  }

  return false;
}
