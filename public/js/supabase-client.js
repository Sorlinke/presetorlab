/**
 * PresetorLab v3.0: Lightweight Supabase Auth & Per-Category RLS Client (Zero Secrets)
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
    // Abaikan jika sessionStorage dibatasi
  }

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
    // Abaikan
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
 * Menghitung kategori apa saja yang terbuka dari daftar entitlement aktif user.
 */
export function resolveUnlockedCategories(entitlements) {
  const unlocked = new Set();
  let hasAllAccess = false;
  const activePackages = [];

  if (!Array.isArray(entitlements)) {
    return { unlockedCategories: unlocked, hasAllAccess, activePackages };
  }

  for (const ent of entitlements) {
    const pack = ent?.skill_packs;
    if (!pack) continue;
    activePackages.push(pack.title || pack.slug || "Member");
    if (pack.purchase_type === "all_access_lifetime" || pack.purchase_type === "member_lifetime") {
      hasAllAccess = true;
      ["alight-motion", "animasi-2d", "motion-graphics", "bonus"].forEach((c) => unlocked.add(c));
    } else if (pack.purchase_type === "category_lifetime" && Array.isArray(pack.unlocks_categories)) {
      pack.unlocks_categories.forEach((c) => unlocked.add(c));
    }
  }

  return { unlockedCategories: unlocked, hasAllAccess, activePackages };
}

/**
 * Query Supabase PostgREST di bawah RLS memakai JWT user.
 * Untuk non-member, RLS pada `skill_assets` & `entitlements` mengembalikan 0 baris.
 */
export async function fetchMemberEntitlement(accessToken) {
  if (!isSupabaseConfigured() || !accessToken) {
    return {
      isMember: false,
      hasAllAccess: false,
      unlockedCategories: new Set(),
      activePackages: [],
      entitlements: [],
      assets: [],
    };
  }

  const headers = {
    apikey: SUPABASE_PUBLIC_CONFIG.anonKey,
    Authorization: `Bearer ${accessToken}`,
    Accept: "application/json",
  };

  const [entRes, assetsRes] = await Promise.all([
    fetch(
      `${SUPABASE_PUBLIC_CONFIG.url}/rest/v1/entitlements?status=eq.active&select=id,pack_id,status,granted_at,skill_packs(slug,title,purchase_type,unlocks_categories)`,
      { headers }
    ),
    fetch(
      `${SUPABASE_PUBLIC_CONFIG.url}/rest/v1/skill_assets?select=id,pack_id,zip_filename,zip_size_kb,install_guide_md,changelog`,
      { headers }
    ),
  ]);

  if (!entRes.ok || !assetsRes.ok) {
    return {
      isMember: false,
      hasAllAccess: false,
      unlockedCategories: new Set(),
      activePackages: [],
      entitlements: [],
      assets: [],
    };
  }

  const entitlements = await entRes.json();
  const assets = await assetsRes.json();
  const resolved = resolveUnlockedCategories(entitlements);

  return {
    isMember: Array.isArray(entitlements) && entitlements.length > 0,
    hasAllAccess: resolved.hasAllAccess,
    unlockedCategories: resolved.unlockedCategories,
    activePackages: resolved.activePackages,
    entitlements: Array.isArray(entitlements) ? entitlements : [],
    assets: Array.isArray(assets) ? assets : [],
  };
}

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
