/**
 * PresetorLab v2.0 — Cloudflare Pages Function: POST /api/webhook/lynk
 * Memverifikasi pembayaran Member Lifetime Rp50.000 dari Lynk.id dan
 * membuka akses /vault secara otomatis di Supabase (idempoten).
 */

import {
  jsonResponse,
  isValidEmail,
  verifyLynkSignature,
} from "../../_lib/security.js";

const MAX_BODY_BYTES = 65536; // 64 KB cap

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

  // Normalize common Lynk.id webhook payload shapes
  const eventName = String(payload?.event || payload?.status || "").toLowerCase();
  const data = payload?.data || payload;
  const paymentStatus = String(data?.status || data?.payment_status || eventName).toLowerCase();

  const isPaid =
    paymentStatus === "paid" ||
    paymentStatus === "completed" ||
    paymentStatus === "success" ||
    eventName === "order.paid" ||
    eventName === "order.completed";

  if (!isPaid) {
    return jsonResponse({ ok: true, ignored: true, reason: "order_not_paid" }, 200);
  }

  const buyerEmail = String(data?.customer_email || data?.email || data?.buyer?.email || "")
    .trim()
    .toLowerCase();
  const orderId = String(data?.order_id || data?.ref_id || data?.id || "").trim();
  const productId = String(data?.product_id || data?.item_id || "").trim();

  if (!isValidEmail(buyerEmail) || !orderId || orderId.length > 128) {
    return jsonResponse({ error: "Invalid buyer email or order_id" }, 400);
  }

  const fetchImpl = context.fetchImpl || fetch;
  const sbHeaders = {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
  };

  // Match Lynk.id product_id to Member Lifetime pack in Supabase
  const packLookupUrl =
    `${env.SUPABASE_URL}/rest/v1/skill_packs` +
    `?lynk_product_id=eq.${encodeURIComponent(productId)}` +
    `&purchase_type=eq.member_lifetime&select=id,purchase_type&limit=1`;

  const packRes = await fetchImpl(packLookupUrl, { headers: sbHeaders });
  if (!packRes.ok) {
    return jsonResponse({ error: "Failed to verify product catalog" }, 502);
  }

  const packs = await packRes.json();
  if (!Array.isArray(packs) || packs.length === 0) {
    // Single-pack purchase: file delivered directly by Lynk.id, no Vault unlock required
    return jsonResponse({ ok: true, ignored: true, reason: "not_member_lifetime_product" }, 200);
  }

  const memberPack = packs[0];

  // Idempotent insert into entitlements (duplicate lynk_order_id ignored safely)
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
        lynk_order_id: orderId,
        status: "active",
      }),
    }
  );

  if (!insertRes.ok) {
    return jsonResponse({ error: "Failed to grant entitlement" }, 502);
  }

  return jsonResponse({ ok: true, granted: true, order_id: orderId }, 200);
}
