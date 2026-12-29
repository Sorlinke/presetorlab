/**
 * PresetorLab v2.0 — Cloudflare Pages Function: POST /api/download
 * Memverifikasi JWT Supabase + status Member Lifetime aktif, lalu membuat
 * Signed URL 60 detik dari Private Storage Bucket `skill-presets`.
 */

import {
  jsonResponse,
  isValidUUID,
  sanitizeStoragePath,
} from "../_lib/security.js";

const SIGNED_URL_TTL_SECONDS = 60;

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

  const packId = body?.pack_id;
  if (!isValidUUID(packId)) {
    return jsonResponse({ error: "Invalid pack_id format" }, 400);
  }

  const fetchImpl = context.fetchImpl || fetch;

  // 1. Verify user JWT directly with Supabase Auth (never trust client-decoded claims)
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

  // 2. Confirm active Member Lifetime entitlement in database
  const entUrl =
    `${env.SUPABASE_URL}/rest/v1/entitlements` +
    `?user_email=eq.${encodeURIComponent(verifiedEmail)}` +
    `&status=eq.active&select=id,status,skill_packs!inner(purchase_type)&skill_packs.purchase_type=eq.member_lifetime&limit=1`;

  const entRes = await fetchImpl(entUrl, { headers: serviceHeaders });
  if (!entRes.ok) {
    return jsonResponse({ error: "Failed to verify membership" }, 502);
  }

  const entitlements = await entRes.json();
  if (!Array.isArray(entitlements) || entitlements.length === 0) {
    return jsonResponse({ error: "Forbidden: Active Member Lifetime required" }, 403);
  }

  // 3. Look up protected .zip asset path
  const assetUrl =
    `${env.SUPABASE_URL}/rest/v1/skill_assets` +
    `?pack_id=eq.${encodeURIComponent(packId)}` +
    `&select=zip_filename,storage_path&limit=1`;

  const assetRes = await fetchImpl(assetUrl, { headers: serviceHeaders });
  if (!assetRes.ok) {
    return jsonResponse({ error: "Failed to load skill asset" }, 502);
  }

  const assets = await assetRes.json();
  if (!Array.isArray(assets) || assets.length === 0) {
    return jsonResponse({ error: "Skill asset not found" }, 404);
  }

  const safePath = sanitizeStoragePath(assets[0].storage_path);
  if (!safePath) {
    return jsonResponse({ error: "Unsafe storage path rejected" }, 400);
  }

  // 4. Generate 60-second Signed URL from Private Bucket `skill-presets`
  const signEndpoint = `${env.SUPABASE_URL}/storage/v1/object/sign/skill-presets/${safePath
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;

  const signRes = await fetchImpl(signEndpoint, {
    method: "POST",
    headers: serviceHeaders,
    body: JSON.stringify({ expiresIn: SIGNED_URL_TTL_SECONDS }),
  });

  if (!signRes.ok) {
    return jsonResponse({ error: "Failed to generate signed download URL" }, 502);
  }

  const signData = await signRes.json();
  const signedPath = signData?.signedURL || signData?.signedUrl;
  if (!signedPath) {
    return jsonResponse({ error: "Invalid storage response" }, 502);
  }

  const fullSignedUrl = signedPath.startsWith("http")
    ? signedPath
    : `${env.SUPABASE_URL}/storage/v1${signedPath}`;

  return jsonResponse(
    {
      signedUrl: fullSignedUrl,
      filename: assets[0].zip_filename || "presetorlab-skill.zip",
      expiresIn: SIGNED_URL_TTL_SECONDS,
    },
    200
  );
}
