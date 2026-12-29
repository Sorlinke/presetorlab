/**
 * PresetorLab v2.0 — Lightweight Supabase Auth & RLS Client (Zero Secrets)
 * Menggunakan SUPABASE_URL + SUPABASE_ANON_KEY publik saja.
 */

import { SUPABASE_PUBLIC_CONFIG } from "./config.js";

const SESSION_KEY = "presetorlab_sb_session";

export function isSupabaseConfigured() {
  return Boolean(
    SUPABASE_PUBLIC_CONFIG.url &&
      SUPABASE_PUBLIC_CONFIG.anonKey &&
      SUPABASE_PUBLIC_CONFIG.url.startsWith("https://")
  );
}

/**
 * Parses OAuth hash fragment returned by Supabase Google Auth redirect (#access_token=...)
 * and strips tokens from the URL immediately so they never linger in browser history.
 */
export function captureSessionFromUrlHash() {
  if (!window.location.hash || !window.location.hash.includes("access_token=")) {
    return null;
  }
  const params = new URLSearchParams(window.location.hash.slice(1));
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token") || "";
  const expiresIn = Number(params.get("expires_in") || "3600");

  if (!accessToken) return null;

  const session = {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_at: Date.now() + expiresIn * 1000,
  };

  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Fallback ignored
  }

  // Clean URL hash immediately
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  return session;
}

export function getStoredSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.access_token) return null;
    if (parsed.expires_at && Date.now() > parsed.expires_at) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearStoredSession() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function startGoogleOAuth(redirectPath = "/vault") {
  if (!isSupabaseConfigured()) {
    return { ok: false, reason: "SUPABASE_NOT_CONFIGURED" };
  }
  const redirectTo = `${window.location.origin}${redirectPath}`;
  const authUrl =
    `${SUPABASE_PUBLIC_CONFIG.url}/auth/v1/authorize` +
    `?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`;
  window.location.assign(authUrl);
  return { ok: true };
}

export async function fetchVerifiedUser(accessToken) {
  if (!isSupabaseConfigured() || !accessToken) return null;
  const res = await fetch(`${SUPABASE_PUBLIC_CONFIG.url}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_PUBLIC_CONFIG.anonKey,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) {
    if (res.status === 401) clearStoredSession();
    return null;
  }
  return res.json();
}

/**
 * Queries Supabase PostgREST under RLS using the user's JWT.
 * For non-members, RLS on `skill_assets` and `entitlements` returns 0 rows.
 */
export async function fetchMemberEntitlement(accessToken) {
  if (!isSupabaseConfigured() || !accessToken) {
    return { isMember: false, entitlements: [], assets: [] };
  }

  const headers = {
    apikey: SUPABASE_PUBLIC_CONFIG.anonKey,
    Authorization: `Bearer ${accessToken}`,
    Accept: "application/json",
  };

  const [entRes, assetsRes] = await Promise.all([
    fetch(`${SUPABASE_PUBLIC_CONFIG.url}/rest/v1/entitlements?status=eq.active&select=id,pack_id,status,granted_at`, {
      headers,
    }),
    fetch(`${SUPABASE_PUBLIC_CONFIG.url}/rest/v1/skill_assets?select=id,pack_id,zip_filename,zip_size_kb,install_guide_md,changelog`, {
      headers,
    }),
  ]);

  if (!entRes.ok || !assetsRes.ok) {
    return { isMember: false, entitlements: [], assets: [] };
  }

  const entitlements = await entRes.json();
  const assets = await assetsRes.json();
  return {
    isMember: Array.isArray(entitlements) && entitlements.length > 0,
    entitlements: Array.isArray(entitlements) ? entitlements : [],
    assets: Array.isArray(assets) ? assets : [],
  };
}

/**
 * Calls Cloudflare Pages Function /api/download to obtain a 60-second Signed URL.
 */
export async function requestSignedZipDownload(packId, accessToken) {
  const res = await fetch("/api/download", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ pack_id: packId }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || "Gagal membuat tautan unduh.");
    err.status = res.status;
    throw err;
  }
  return data;
}
