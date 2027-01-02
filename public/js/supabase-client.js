/**
 * Presetor.id: Lightweight Supabase Google Auth & Per-Category Entitlements Client
 * ZERO Supabase Storage: Supabase hanya dipakai untuk akun Google & cek hak akses paket Member.
 * File .zip gabungan Member diunduh langsung dari Google Drive via /api/download.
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
      ["alight-motion", "animasi-2d", "animasi-3d", "video-editor", "bonus"].forEach((c) => unlocked.add(c));
    } else if (pack.purchase_type === "category_lifetime" && Array.isArray(pack.unlocks_categories)) {
      pack.unlocks_categories.forEach((c) => unlocked.add(c));
    }
  }

  return { unlockedCategories: unlocked, hasAllAccess, activePackages };
}

const DEVELOPER_EMAILS = new Set(["erlanggasans021@gmail.com"]);

export function isDeveloperEmail(email) {
  return typeof email === "string" && DEVELOPER_EMAILS.has(email.trim().toLowerCase());
}

/**
 * Mengambil entitlements aktif milik user + metadata bundle Google Drive (via RLS).
 */
export async function fetchMemberEntitlement(accessToken, verifiedEmail = "") {
  if (!isSupabaseConfigured() || !accessToken) {
    return {
      isMember: false,
      isDeveloper: false,
      hasAllAccess: false,
      unlockedCategories: new Set(),
      activePackages: [],
      entitlements: [],
      bundles: [],
    };
  }

  const headers = {
    apikey: SUPABASE_PUBLIC_CONFIG.anonKey,
    Authorization: `Bearer ${accessToken}`,
    Accept: "application/json",
  };

  const [entRes, bundlesRes] = await Promise.all([
    fetch(
      `${SUPABASE_PUBLIC_CONFIG.url}/rest/v1/entitlements?status=eq.active&select=id,pack_id,status,granted_at,skill_packs(slug,title,purchase_type,unlocks_categories)`,
      { headers }
    ),
    fetch(
      `${SUPABASE_PUBLIC_CONFIG.url}/rest/v1/member_bundles?select=category_slug,bundle_name,version,slash_command,expires_at,is_published`,
      { headers }
    ).catch(() => ({ ok: false })),
  ]);

  const bundles = bundlesRes && bundlesRes.ok ? await bundlesRes.json() : [];

  // Akun Developer resmi (diverifikasi langsung dari JWT Google OAuth) otomatis terbuka semua akses
  if (isDeveloperEmail(verifiedEmail)) {
    return {
      isMember: true,
      isDeveloper: true,
      hasAllAccess: true,
      unlockedCategories: new Set(["alight-motion", "animasi-2d", "animasi-3d", "video-editor", "bonus"]),
      activePackages: ["Developer All-Access"],
      entitlements: entRes.ok ? await entRes.json() : [],
      bundles: Array.isArray(bundles) ? bundles : [],
    };
  }

  if (!entRes.ok) {
    return {
      isMember: false,
      isDeveloper: false,
      hasAllAccess: false,
      unlockedCategories: new Set(),
      activePackages: [],
      entitlements: [],
      bundles: [],
    };
  }

  const entitlements = await entRes.json();
  const resolved = resolveUnlockedCategories(entitlements);

  return {
    isMember: Array.isArray(entitlements) && entitlements.length > 0,
    isDeveloper: false,
    hasAllAccess: resolved.hasAllAccess,
    unlockedCategories: resolved.unlockedCategories,
    activePackages: resolved.activePackages,
    entitlements: Array.isArray(entitlements) ? entitlements : [],
    bundles: Array.isArray(bundles) ? bundles : [],
  };
}

/**
 * Meminta link unduhan Google Drive paket gabungan kategori dari backend /api/download
 * (0 Storage Supabase; backend memverifikasi JWT & hak akses kategori terlebih dahulu).
 */
export async function requestBundleDriveDownload(categorySlug, accessToken) {
  const res = await fetch("/api/download", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ category_slug: categorySlug }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || "Gagal mengambil tautan unduhan skill.");
    err.status = res.status;
    throw err;
  }
  return data;
}
