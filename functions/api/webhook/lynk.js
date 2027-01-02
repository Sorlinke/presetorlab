/**
 * Presetor.id: Cloudflare Pages Function POST /api/webhook/lynk
 * Memverifikasi pembayaran paket Lifetime (per kategori atau All-Access) dari Lynk.id
 * Mendukung payload resmi Lynk.id (event: "payment.received" + data.message_data)
 * maupun format standar, lalu membuka akses kategori terkait di Supabase (idempoten).
 */

import {
  jsonResponse,
  isValidEmail,
  verifyLynkSignature,
} from "../../_lib/security.js";

const MAX_BODY_BYTES = 65536; // 64 KB cap

function extractLynkSlug(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  try {
    if (s.startsWith("http://") || s.startsWith("https://")) {
      const u = new URL(s);
      const segs = u.pathname.split("/").filter(Boolean);
      return segs[segs.length - 1] || "";
    }
  } catch {
    return s;
  }
  return s;
}

/**
 * Mencocokkan item pembelian Lynk.id dengan daftar paket Lifetime di Supabase.
 * Prioritas:
 * 1. Cocok exact pada lynk_product_id / slug URL Lynk.id (misal: g4g4wgopgnk6, d0m0zn66pj4g, 3kwk8gnglm2v)
 * 2. Cocok exact/keyword pada judul produk Lynk.id khusus paket Lifetime (tidak pernah cocok ke produk satuan)
 */
export function matchLifetimePacks(packs, { productIds = [], titles = [] }) {
  if (!Array.isArray(packs) || packs.length === 0) return [];

  const normalizedIds = new Set(
    productIds
      .flatMap((v) => [String(v || "").trim(), extractLynkSlug(v)])
      .filter(Boolean)
      .map((v) => v.toLowerCase())
  );

  const normalizedTitles = titles
    .map((t) => String(t || "").trim().toLowerCase())
    .filter(Boolean);

  const matched = [];
  const seenPackIds = new Set();

  for (const pack of packs) {
    if (!pack?.id || seenPackIds.has(pack.id)) continue;

    const packPid = String(pack.lynk_product_id || "").trim().toLowerCase();
    const packUrlSlug = extractLynkSlug(pack.lynk_checkout_url || "").toLowerCase();
    const packTitle = String(pack.title || "").trim().toLowerCase();
    const packSlug = String(pack.slug || "").trim().toLowerCase();

    // 1. Exact ID / URL slug match
    const idHit =
      (packPid && !packPid.includes("placeholder") && normalizedIds.has(packPid)) ||
      (packUrlSlug && !packUrlSlug.includes("placeholder") && normalizedIds.has(packUrlSlug)) ||
      (packPid && normalizedIds.has(packPid));

    if (idHit) {
      matched.push(pack);
      seenPackIds.add(pack.id);
      continue;
    }

    // 2. Title matching (strictly for Lifetime/Package titles; ignores single-skill titles)
    const titleHit = normalizedTitles.some((t) => {
      if (packTitle && t === packTitle) return true;
      if (packPid && !packPid.includes("placeholder") && t.includes(packPid)) return true;

      if (packSlug === "paket-all-access" || pack.purchase_type === "all_access_lifetime") {
        return t.includes("all-access") || t.includes("all access") || t.includes("semua kategori");
      }

      const isPackageLabel =
        t.includes("lifetime") || t.includes("paket") || t.includes("member") || t.includes("bundle");
      if (!isPackageLabel) return false;

      if (packSlug === "paket-alight-motion") return t.includes("alight motion");
      if (packSlug === "paket-video-editor") return t.includes("video editor");
      if (packSlug === "paket-animasi") return t.includes("animasi");
      return false;
    });

    if (titleHit) {
      matched.push(pack);
      seenPackIds.add(pack.id);
    }
  }

  return matched;
}

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, { Allow: "POST" });
  }

  if (!env?.LYNK_MERCHANT_KEY || !env?.SUPABASE_URL || !env?.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonResponse({ error: "Server configuration incomplete" }, 500);
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json" }, 415);
  }

  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_BYTES) {
    return jsonResponse({ error: "Payload too large" }, 413);
  }

  const isAuthentic = await verifyLynkSignature({
    rawBody,
    headers: request.headers,
    merchantKey: env.LYNK_MERCHANT_KEY,
  });

  if (!isAuthentic) {
    return jsonResponse({ error: "Unauthorized webhook signature" }, 401);
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: "Malformed JSON payload" }, 400);
  }

  const eventName = String(payload?.event || payload?.status || "").toLowerCase();
  const data = payload?.data || payload;
  const msgData = data?.message_data || data;

  // Handle Lynk.id "Test URL" ping gracefully
  if (eventName === "test" || eventName === "webhook.test" || payload?.test === true) {
    return jsonResponse({ ok: true, ignored: true, reason: "webhook_test_ping" }, 200);
  }

  const paymentStatus = String(
    msgData?.status || data?.status || data?.payment_status || eventName
  ).toLowerCase();

  const isPaid =
    eventName === "payment.received" ||
    eventName === "order.paid" ||
    eventName === "order.completed" ||
    paymentStatus === "paid" ||
    paymentStatus === "completed" ||
    paymentStatus === "success" ||
    paymentStatus === "settled";

  if (!isPaid) {
    return jsonResponse({ ok: true, ignored: true, reason: "order_not_paid" }, 200);
  }

  const buyerEmail = String(
    msgData?.customer?.email ||
      data?.customer_email ||
      data?.email ||
      data?.buyer?.email ||
      ""
  )
    .trim()
    .toLowerCase();

  const orderId = String(
    msgData?.refId || data?.order_id || data?.ref_id || data?.message_id || data?.id || ""
  ).trim();

  if (!isValidEmail(buyerEmail) || !orderId || orderId.length > 128) {
    return jsonResponse({ error: "Invalid buyer email or order_id" }, 400);
  }

  const items = Array.isArray(msgData?.items) ? msgData.items : [];
  const productIds = [];
  const titles = [];

  if (data?.product_id) productIds.push(data.product_id);
  if (data?.item_id) productIds.push(data.item_id);
  if (data?.product_slug) productIds.push(data.product_slug);
  if (data?.product_url) productIds.push(data.product_url);
  if (data?.product_title) titles.push(data.product_title);
  if (data?.title) titles.push(data.title);

  for (const item of items) {
    if (item?.id) productIds.push(item.id);
    if (item?.product_id) productIds.push(item.product_id);
    if (item?.slug) productIds.push(item.slug);
    if (item?.url) productIds.push(item.url);
    if (item?.title) titles.push(item.title);
    if (item?.name) titles.push(item.name);
  }

  const fetchImpl = context.fetchImpl || fetch;
  const sbHeaders = {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
  };

  // Ambil daftar paket Lifetime dari Supabase (hanya beberapa baris)
  const packLookupUrl =
    `${env.SUPABASE_URL}/rest/v1/skill_packs` +
    `?purchase_type=in.(category_lifetime,all_access_lifetime,member_lifetime)` +
    `&select=id,slug,title,purchase_type,unlocks_categories,lynk_product_id,lynk_checkout_url`;

  const packRes = await fetchImpl(packLookupUrl, { headers: sbHeaders });
  if (!packRes.ok) {
    return jsonResponse({ error: "Failed to verify product catalog" }, 502);
  }

  const allLifetimePacks = await packRes.json();
  const matchedPacks = matchLifetimePacks(allLifetimePacks, { productIds, titles });

  if (matchedPacks.length === 0) {
    // Pembelian satuan dikirim langsung oleh Lynk.id tanpa membuka Member Area
    return jsonResponse({ ok: true, ignored: true, reason: "not_member_package_product" }, 200);
  }

  const unlockedAll = new Set();
  for (let i = 0; i < matchedPacks.length; i++) {
    const memberPack = matchedPacks[i];
    const entitlementOrderId =
      matchedPacks.length === 1 ? orderId : `${orderId}:${memberPack.slug || i}`.slice(0, 128);

    const insertRes = await fetchImpl(
      `${env.SUPABASE_URL}/rest/v1/entitlements?on_conflict=lynk_order_id`,
      {
        method: "POST",
        headers: {
          ...sbHeaders,
          Prefer: "resolution=ignore-duplicates,return=minimal",
        },
        body: JSON.stringify({
          user_email: buyerEmail,
          pack_id: memberPack.id,
          lynk_order_id: entitlementOrderId,
          status: "active",
        }),
      }
    );

    if (!insertRes.ok) {
      return jsonResponse({ error: "Failed to grant entitlement" }, 502);
    }

    (memberPack.unlocks_categories || []).forEach((c) => unlockedAll.add(c));
  }

  const primaryPack = matchedPacks[0];
  return jsonResponse(
    {
      ok: true,
      granted: true,
      order_id: orderId,
      package_slug: primaryPack.slug || null,
      purchase_type: primaryPack.purchase_type,
      unlocks_categories: [...unlockedAll],
    },
    200
  );
}
