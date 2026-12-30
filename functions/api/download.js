/**
 * Presetor.id: Cloudflare Pages Function POST /api/download (ZERO SUPABASE STORAGE)
 * - Supabase hanya dipakai untuk verifikasi Login Google (JWT) & Entitlements Member.
 * - Seluruh paket .zip gabungan Member diunduh langsung dari Google Drive (`member_bundles`).
 */

import {
  jsonResponse,
  isValidUUID,
  isValidCategorySlug,
  isSafeGoogleDriveUrl,
} from "../_lib/security.js";

const DEVELOPER_EMAILS = new Set(["erlanggasans021@gmail.com"]);

export function isDeveloperEmail(email) {
  return typeof email === "string" && DEVELOPER_EMAILS.has(email.trim().toLowerCase());
}

export function hasCategoryEntitlement(entitlements, targetCategorySlug) {
  if (!Array.isArray(entitlements) || entitlements.length === 0) return false;
  return entitlements.some((ent) => {
    const pack = ent?.skill_packs;
    if (!pack) return false;
    if (pack.purchase_type === "all_access_lifetime" || pack.purchase_type === "member_lifetime") {
      return true;
    }
    if (pack.purchase_type === "category_lifetime") {
      return (
        typeof targetCategorySlug === "string" &&
        Array.isArray(pack.unlocks_categories) &&
        pack.unlocks_categories.includes(targetCategorySlug)
      );
    }
    return false;
  });
}

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, { Allow: "POST" });
  }

  if (!env?.SUPABASE_URL || !env?.SUPABASE_ANON_KEY || !env?.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonResponse({ error: "Server configuration incomplete" }, 500);
  }

  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return jsonResponse({ error: "Missing bearer token" }, 401);
  }
  const userJwt = authHeader.slice(7).trim();
  if (!userJwt || userJwt.length > 4096) {
    return jsonResponse({ error: "Invalid bearer token" }, 401);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Malformed JSON body" }, 400);
  }

  const rawCategory = body?.category_slug;
  const rawPackId = body?.pack_id;

  if (!rawCategory && !rawPackId) {
    return jsonResponse({ error: "Missing category_slug or pack_id" }, 400);
  }
  if (rawCategory && !isValidCategorySlug(rawCategory)) {
    return jsonResponse({ error: "Invalid category_slug" }, 400);
  }
  if (!rawCategory && !isValidUUID(rawPackId)) {
    return jsonResponse({ error: "Invalid pack_id format" }, 400);
  }

  const fetchImpl = context.fetchImpl || fetch;

  // 1. Verifikasi JWT Google Login langsung ke Supabase Auth
  const userRes = await fetchImpl(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${userJwt}`,
    },
  });

  if (!userRes.ok) {
    return jsonResponse({ error: "Invalid or expired session" }, 401);
  }

  const user = await userRes.json();
  const verifiedEmail = String(user?.email || "").trim().toLowerCase();
  if (!verifiedEmail) {
    return jsonResponse({ error: "Verified email not found in session" }, 401);
  }

  const serviceHeaders = {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
  };

  // 2. Ambil seluruh paket Member aktif milik user (Developer terverifikasi Google otomatis All-Access)
  const isDevAccount = isDeveloperEmail(verifiedEmail);
  let entitlements = [];

  if (!isDevAccount) {
    const entUrl =
      `${env.SUPABASE_URL}/rest/v1/entitlements` +
      `?user_email=eq.${encodeURIComponent(verifiedEmail)}` +
      `&status=eq.active&select=id,status,skill_packs!inner(purchase_type,unlocks_categories)`;

    const entRes = await fetchImpl(entUrl, { headers: serviceHeaders });
    if (!entRes.ok) {
      return jsonResponse({ error: "Failed to verify membership" }, 502);
    }

    entitlements = await entRes.json();
    if (!Array.isArray(entitlements) || entitlements.length === 0) {
      return jsonResponse({ error: "Forbidden: Active member package required" }, 403);
    }
  }

  // 3. Tentukan target kategori (langsung dari category_slug atau lookup dari pack_id)
  let targetCategory = rawCategory ? rawCategory.trim() : "";
  if (!targetCategory) {
    const packRes = await fetchImpl(
      `${env.SUPABASE_URL}/rest/v1/skill_packs?id=eq.${encodeURIComponent(rawPackId)}&select=category_slug&limit=1`,
      { headers: serviceHeaders }
    );
    if (!packRes.ok) {
      return jsonResponse({ error: "Failed to resolve skill category" }, 502);
    }
    const packs = await packRes.json();
    if (!Array.isArray(packs) || packs.length === 0 || !isValidCategorySlug(packs[0]?.category_slug)) {
      return jsonResponse({ error: "Skill pack not found" }, 404);
    }
    targetCategory = packs[0].category_slug;
  }

  // 4. Cek hak akses kategori user
  if (!isDevAccount && !hasCategoryEntitlement(entitlements, targetCategory)) {
    return jsonResponse(
      {
        error: "Forbidden: Paket aktifmu belum mencakup kategori skill ini",
        required_category: targetCategory,
      },
      403
    );
  }

  // 5. Ambil link Google Drive paket gabungan kategori dari `member_bundles` (0 Storage Supabase)
  const bundleUrl =
    `${env.SUPABASE_URL}/rest/v1/member_bundles` +
    `?category_slug=eq.${encodeURIComponent(targetCategory)}` +
    `&select=category_slug,bundle_name,version,slash_command,expires_at,gdrive_download_url,is_published&limit=1`;

  const bundleRes = await fetchImpl(bundleUrl, { headers: serviceHeaders });
  if (!bundleRes.ok) {
    return jsonResponse({ error: "Failed to load Google Drive bundle metadata" }, 502);
  }

  const bundles = await bundleRes.json();
  if (!Array.isArray(bundles) || bundles.length === 0) {
    return jsonResponse({ error: "Bundle unduhan belum tersedia untuk kategori ini" }, 404);
  }

  const bundle = bundles[0];
  const driveLink = String(bundle.gdrive_download_url || "").trim();
  if (!isSafeGoogleDriveUrl(driveLink)) {
    return jsonResponse({ error: "Tautan Google Drive belum valid atau belum diisi admin" }, 400);
  }

  return jsonResponse(
    {
      downloadUrl: driveLink,
      bundleName: bundle.bundle_name,
      version: bundle.version,
      slashCommand: bundle.slash_command,
      expiresAt: bundle.expires_at || null,
      categorySlug: bundle.category_slug,
      source: "google_drive",
    },
    200
  );
}
