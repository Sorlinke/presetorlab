/**
 * PresetorLab v3.0: Automated Functional, Multi-Category RLS, Security & Anti-Slop Test Suite
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildPrompt, sanitizeTopic } from "../public/js/prompt-builder.js";
import {
  STYLE_CATEGORIES,
  PACKAGE_CATALOG,
  SKILL_CATALOG,
  LYNK_CONFIG,
  getPackageBySlug,
  formatIdr,
  getDiscountPercent,
  isPlaceholderCheckoutUrl,
} from "../public/js/config.js";
import { resolveUnlockedCategories } from "../public/js/supabase-client.js";
import {
  constantTimeEqual,
  computeHmacSha256Hex,
  isValidEmail,
  isValidUUID,
  sanitizeStoragePath,
} from "../functions/_lib/security.js";
import { onRequest as lynkWebhook } from "../functions/api/webhook/lynk.js";
import { onRequest as downloadZip, hasCategoryEntitlement } from "../functions/api/download.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let passed = 0;
let failed = 0;

async function test(category, name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] [${category}] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] [${category}] ${name}\n         ${err.message}`);
  }
}

const TEST_ENV = {
  LYNK_MERCHANT_KEY: "mk_live_super_secret_test_key_2026",
  SUPABASE_URL: "https://mockproj.supabase.co",
  SUPABASE_ANON_KEY: "anon_public_key_mock",
  SUPABASE_SERVICE_ROLE_KEY: "service_role_secret_key_mock",
};

console.log("=== PresetorLab v3.0: Automated Functional, Security & Anti-Slop Audit ===\n");

// ---------------------------------------------------------------------------
// 1. MULTI-CATEGORY & PACKAGE CATALOG TESTS
// ---------------------------------------------------------------------------
await test("CATALOG", "4 kategori utama terdefinisi jujur (Alight Motion aktif; Animasi 2D, Motion Graphics, Bonus Segera Hadir)", () => {
  const ids = STYLE_CATEGORIES.map((c) => c.id);
  assert.deepEqual(ids, ["alight-motion", "animasi-2d", "motion-graphics", "bonus"]);
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "alight-motion").status, "available");
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "animasi-2d").status, "coming_soon");
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "motion-graphics").status, "coming_soon");
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "bonus").status, "coming_soon");
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "bonus").tierGroup, "all_access_only");
});

await test("CATALOG", "Paket bernama lengkap dengan link Lynk.id terpisah & harga diskon valid", () => {
  const amPkg = getPackageBySlug("paket-alight-motion");
  const allPkg = getPackageBySlug("paket-all-access");
  const d2Pkg = getPackageBySlug("paket-animasi-2d");
  const mgPkg = getPackageBySlug("paket-motion-graphics");

  assert.equal(amPkg.priceIdr, 35000);
  assert.equal(amPkg.originalPriceIdr, 50000);
  assert.equal(amPkg.purchaseType, "category_lifetime");
  assert.deepEqual(amPkg.unlocksCategories, ["alight-motion"]);
  assert.equal(amPkg.includesBonus, false);

  assert.equal(allPkg.priceIdr, 79000);
  assert.equal(allPkg.originalPriceIdr, 120000);
  assert.equal(allPkg.purchaseType, "all_access_lifetime");
  assert.deepEqual(allPkg.unlocksCategories, ["alight-motion", "animasi-2d", "motion-graphics", "bonus"]);
  assert.equal(allPkg.includesBonus, true);

  assert.equal(d2Pkg.status, "coming_soon");
  assert.equal(mgPkg.status, "coming_soon");

  // Setiap paket punya product_id & checkout URL unik
  const prodIds = new Set(PACKAGE_CATALOG.map((p) => p.lynkProductId));
  const urls = new Set(PACKAGE_CATALOG.map((p) => p.lynkCheckoutUrl));
  assert.equal(prodIds.size, PACKAGE_CATALOG.length);
  assert.equal(urls.size, PACKAGE_CATALOG.length);
  assert.equal(formatIdr(35000), "Rp 35.000");
  assert.equal(formatIdr(79000), "Rp 79.000");
});

await test("CATALOG", "5 gaya Alight Motion aktif berada di rentang Rp 8.000 - Rp 15.000 & berformat .zip", () => {
  const activeSkills = SKILL_CATALOG.filter((s) => s.status === "available");
  assert.equal(activeSkills.length, 5);
  for (const item of activeSkills) {
    assert.equal(item.category, "alight-motion");
    assert.ok(item.priceIdr >= 8000 && item.priceIdr <= 15000, `Harga ${item.code} di luar rentang`);
    assert.ok(item.originalPriceIdr > item.priceIdr, `Harga coret ${item.code} tidak valid`);
    assert.ok(getDiscountPercent(item.originalPriceIdr, item.priceIdr) > 0);
    assert.ok(item.zipFilename.endsWith(".zip"), `${item.code} wajib .zip`);
  }
  assert.equal(getDiscountPercent(12000, 8000), 33);
  assert.equal(getDiscountPercent(50000, 35000), 30);
  assert.equal(getDiscountPercent(120000, 79000), 34);
});

await test("CATALOG", "Deteksi URL placeholder Lynk.id mengaktifkan Pratinjau Checkout", () => {
  assert.equal(isPlaceholderCheckoutUrl(LYNK_CONFIG.memberLifetimeUrl), true);
  assert.equal(isPlaceholderCheckoutUrl("https://lynk.id/presetorlab/paket-all-access-asli"), false);
  assert.equal(isPlaceholderCheckoutUrl(""), true);
  assert.equal(isPlaceholderCheckoutUrl(null), true);
});

// ---------------------------------------------------------------------------
// 2. RACIK PROMPT & CLIENT ENTITLEMENT RESOLUTION
// ---------------------------------------------------------------------------
await test("FUNCTIONAL", "Racik Prompt menyusun output sesuai gaya .zip, rasio, tempo, durasi & topik", () => {
  const out = buildPrompt({
    skill: SKILL_CATALOG[0],
    ratioId: "9:16",
    tempoId: "punchy",
    durationId: "30s",
    topic: "Launch kopi susu",
  });
  assert.ok(out.includes("am-01-arsip-kinetic.zip"));
  assert.ok(out.includes("9:16"));
  assert.ok(out.includes("punchy"));
  assert.ok(out.includes("30 detik"));
  assert.ok(out.includes("Launch kopi susu"));
  assert.ok(!out.includes("\u2014"), "Output prompt tidak boleh mengandung em dash");
});

await test("SECURITY-XSS", "sanitizeTopic membuang tag HTML/XSS, null byte, dan membatasi panjang 140 karakter", () => {
  const dirty = "<script>alert(1)</script>\x00   Promo   " + "A".repeat(200);
  const clean = sanitizeTopic(dirty);
  assert.ok(!clean.includes("<"));
  assert.ok(!clean.includes(">"));
  assert.ok(!clean.includes("\x00"));
  assert.ok(clean.length <= 140);
});

await test("ENTITLEMENT", "resolveUnlockedCategories & hasCategoryEntitlement membedakan Paket Kategori vs All-Access", () => {
  const amOnlyEnt = [
    {
      id: "ent-1",
      skill_packs: {
        slug: "paket-alight-motion",
        title: "Paket Alight Motion",
        purchase_type: "category_lifetime",
        unlocks_categories: ["alight-motion"],
      },
    },
  ];
  const resolvedAm = resolveUnlockedCategories(amOnlyEnt);
  assert.equal(resolvedAm.hasAllAccess, false);
  assert.equal(resolvedAm.unlockedCategories.has("alight-motion"), true);
  assert.equal(resolvedAm.unlockedCategories.has("bonus"), false);
  assert.equal(resolvedAm.unlockedCategories.has("animasi-2d"), false);

  assert.equal(hasCategoryEntitlement(amOnlyEnt, "alight-motion"), true);
  assert.equal(hasCategoryEntitlement(amOnlyEnt, "bonus"), false);
  assert.equal(hasCategoryEntitlement(amOnlyEnt, "motion-graphics"), false);

  const allAccessEnt = [
    {
      id: "ent-2",
      skill_packs: {
        slug: "paket-all-access",
        title: "Lifetime All-Access",
        purchase_type: "all_access_lifetime",
        unlocks_categories: ["alight-motion", "animasi-2d", "motion-graphics", "bonus"],
      },
    },
  ];
  const resolvedAll = resolveUnlockedCategories(allAccessEnt);
  assert.equal(resolvedAll.hasAllAccess, true);
  assert.equal(resolvedAll.unlockedCategories.has("bonus"), true);
  assert.equal(hasCategoryEntitlement(allAccessEnt, "bonus"), true);
  assert.equal(hasCategoryEntitlement(allAccessEnt, "animasi-2d"), true);

  // Backwards-compatibility: member_lifetime dari v2.0 tetap aktif penuh
  const legacyEnt = [
    {
      id: "ent-legacy",
      skill_packs: {
        slug: "member-lifetime-all-access",
        title: "Member Lifetime All-Access",
        purchase_type: "member_lifetime",
        unlocks_categories: [],
      },
    },
  ];
  const resolvedLegacy = resolveUnlockedCategories(legacyEnt);
  assert.equal(resolvedLegacy.hasAllAccess, true);
  assert.equal(hasCategoryEntitlement(legacyEnt, "alight-motion"), true);
  assert.equal(hasCategoryEntitlement(legacyEnt, "bonus"), true);
});

// ---------------------------------------------------------------------------
// 3. SECURITY UTILITY UNIT TESTS
// ---------------------------------------------------------------------------
await test("SECURITY-CRYPTO", "constantTimeEqual akurat dan menolak panjang berbeda / tipe non-string", () => {
  assert.equal(constantTimeEqual("secret123", "secret123"), true);
  assert.equal(constantTimeEqual("secret123", "secret124"), false);
  assert.equal(constantTimeEqual("short", "longerstring"), false);
  assert.equal(constantTimeEqual(null, "abc"), false);
});

await test("SECURITY-PATH", "sanitizeStoragePath menolak path traversal (..), leading slash, null byte, dan non-.zip", () => {
  assert.equal(sanitizeStoragePath("packs/am-01-arsip-kinetic.zip"), "packs/am-01-arsip-kinetic.zip");
  assert.equal(sanitizeStoragePath("../secret.zip"), null);
  assert.equal(sanitizeStoragePath("packs/../../etc/passwd.zip"), null);
  assert.equal(sanitizeStoragePath("/packs/am-01.zip"), null);
  assert.equal(sanitizeStoragePath("packs/shell.js"), null);
  assert.equal(sanitizeStoragePath("packs/evil.zip\x00.png"), null);
});

await test("SECURITY-INPUT", "Validasi UUID dan Email menolak payload SQLi/malformed", () => {
  assert.equal(isValidUUID("11111111-1111-4111-8111-111111111101"), true);
  assert.equal(isValidUUID("11111111-1111-4111-8111-111111111101' OR '1'='1"), false);
  assert.equal(isValidEmail("alvin@gmail.com"), true);
  assert.equal(isValidEmail("not-an-email"), false);
});

// ---------------------------------------------------------------------------
// 4. WEBHOOK /api/webhook/lynk TESTS
// ---------------------------------------------------------------------------
await test("WEBHOOK-ERR", "Menolak method GET dengan HTTP 405", async () => {
  const req = new Request("https://presetorlab.pages.dev/api/webhook/lynk", { method: "GET" });
  const res = await lynkWebhook({ request: req, env: TEST_ENV });
  assert.equal(res.status, 405);
});

await test("WEBHOOK-ERR", "Menolak Content-Type bukan JSON dengan HTTP 415", async () => {
  const req = new Request("https://presetorlab.pages.dev/api/webhook/lynk", {
    method: "POST",
    headers: { "content-type": "text/plain" },
    body: "hello",
  });
  const res = await lynkWebhook({ request: req, env: TEST_ENV });
  assert.equal(res.status, 415);
});

await test("WEBHOOK-SEC", "Menolak request tanpa signature/merchant key dengan HTTP 401", async () => {
  const req = new Request("https://presetorlab.pages.dev/api/webhook/lynk", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ event: "order.paid", data: {} }),
  });
  const res = await lynkWebhook({ request: req, env: TEST_ENV });
  assert.equal(res.status, 401);
});

await test("WEBHOOK-SEC", "Menolak Merchant Key salah dengan HTTP 401", async () => {
  const req = new Request("https://presetorlab.pages.dev/api/webhook/lynk", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-lynk-merchant-key": "mk_live_wrong_attacker_key",
    },
    body: JSON.stringify({ event: "order.paid", data: {} }),
  });
  const res = await lynkWebhook({ request: req, env: TEST_ENV });
  assert.equal(res.status, 401);
});

await test("WEBHOOK-SEC", "Menolak payload oversized (>64KB) dengan HTTP 413", async () => {
  const hugeBody = JSON.stringify({ pad: "x".repeat(70000) });
  const req = new Request("https://presetorlab.pages.dev/api/webhook/lynk", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-lynk-merchant-key": TEST_ENV.LYNK_MERCHANT_KEY,
    },
    body: hugeBody,
  });
  const res = await lynkWebhook({ request: req, env: TEST_ENV });
  assert.equal(res.status, 413);
});

await test("WEBHOOK-ERR", "Menolak JSON rusak dengan HTTP 400 meski signature valid", async () => {
  const broken = "{not-valid-json";
  const sig = await computeHmacSha256Hex(TEST_ENV.LYNK_MERCHANT_KEY, broken);
  const req = new Request("https://presetorlab.pages.dev/api/webhook/lynk", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-lynk-signature": `sha256=${sig}`,
    },
    body: broken,
  });
  const res = await lynkWebhook({ request: req, env: TEST_ENV });
  assert.equal(res.status, 400);
});

await test("WEBHOOK-FLOW", "Mengabaikan pembelian satuan tanpa membuka Member Area", async () => {
  const body = JSON.stringify({
    event: "order.paid",
    data: {
      order_id: "ORD-SINGLE-01",
      status: "paid",
      customer_email: "satuan@gmail.com",
      product_id: "PLACEHOLDER-SATUAN-01",
    },
  });
  const sig = await computeHmacSha256Hex(TEST_ENV.LYNK_MERCHANT_KEY, body);
  const req = new Request("https://presetorlab.pages.dev/api/webhook/lynk", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-lynk-signature": sig,
    },
    body,
  });

  const mockFetch = async () => new Response(JSON.stringify([]), { status: 200 });
  const res = await lynkWebhook({ request: req, env: TEST_ENV, fetchImpl: mockFetch });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.ignored, true);
  assert.equal(data.reason, "not_member_package_product");
});

await test("WEBHOOK-FLOW", "Memberikan entitlement Paket Alight Motion (category_lifetime) secara idempoten", async () => {
  const body = JSON.stringify({
    event: "order.paid",
    data: {
      order_id: "ORD-AM-101",
      status: "paid",
      customer_email: "ALVIN.AM@gmail.com",
      product_id: "PLACEHOLDER-PAKET-ALIGHT-MOTION",
    },
  });
  const sig = await computeHmacSha256Hex(TEST_ENV.LYNK_MERCHANT_KEY, body);
  const req = new Request("https://presetorlab.pages.dev/api/webhook/lynk", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-lynk-signature": `sha256=${sig}`,
    },
    body,
  });

  let insertedPayload = null;
  let usedIdempotentHeader = false;
  const mockFetch = async (url, opts) => {
    if (url.includes("/rest/v1/skill_packs")) {
      return new Response(
        JSON.stringify([
          {
            id: "99999999-9999-4999-8999-999999999901",
            slug: "paket-alight-motion",
            purchase_type: "category_lifetime",
            unlocks_categories: ["alight-motion"],
          },
        ]),
        { status: 200 }
      );
    }
    if (url.includes("/rest/v1/entitlements")) {
      usedIdempotentHeader = String(opts?.headers?.Prefer || "").includes("ignore-duplicates");
      insertedPayload = JSON.parse(opts.body);
      return new Response("", { status: 201 });
    }
    return new Response("Not found", { status: 404 });
  };

  const res = await lynkWebhook({ request: req, env: TEST_ENV, fetchImpl: mockFetch });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.granted, true);
  assert.equal(data.package_slug, "paket-alight-motion");
  assert.equal(data.purchase_type, "category_lifetime");
  assert.deepEqual(data.unlocks_categories, ["alight-motion"]);
  assert.equal(usedIdempotentHeader, true);
  assert.equal(insertedPayload.user_email, "alvin.am@gmail.com");
  assert.equal(insertedPayload.lynk_order_id, "ORD-AM-101");
});

await test("WEBHOOK-FLOW", "Memberikan entitlement Lifetime All-Access termasuk Bonus secara idempoten", async () => {
  const body = JSON.stringify({
    event: "order.paid",
    data: {
      order_id: "ORD-ALL-999",
      status: "paid",
      customer_email: "VIP@gmail.com",
      product_id: "PLACEHOLDER-PAKET-ALL-ACCESS",
    },
  });
  const sig = await computeHmacSha256Hex(TEST_ENV.LYNK_MERCHANT_KEY, body);
  const req = new Request("https://presetorlab.pages.dev/api/webhook/lynk", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-lynk-signature": `sha256=${sig}`,
    },
    body,
  });

  const mockFetch = async (url) => {
    if (url.includes("/rest/v1/skill_packs")) {
      return new Response(
        JSON.stringify([
          {
            id: "99999999-9999-4999-8999-999999999999",
            slug: "paket-all-access",
            purchase_type: "all_access_lifetime",
            unlocks_categories: ["alight-motion", "animasi-2d", "motion-graphics", "bonus"],
          },
        ]),
        { status: 200 }
      );
    }
    if (url.includes("/rest/v1/entitlements")) {
      return new Response("", { status: 201 });
    }
    return new Response("Not found", { status: 404 });
  };

  const res = await lynkWebhook({ request: req, env: TEST_ENV, fetchImpl: mockFetch });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.granted, true);
  assert.equal(data.purchase_type, "all_access_lifetime");
  assert.ok(data.unlocks_categories.includes("bonus"));
});

// ---------------------------------------------------------------------------
// 5. DOWNLOAD /api/download — PER-CATEGORY AUTHORIZATION TESTS
// ---------------------------------------------------------------------------
await test("DOWNLOAD-SEC", "Menolak request tanpa Authorization Bearer dengan HTTP 401", async () => {
  const req = new Request("https://presetorlab.pages.dev/api/download", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ pack_id: "11111111-1111-4111-8111-111111111101" }),
  });
  const res = await downloadZip({ request: req, env: TEST_ENV });
  assert.equal(res.status, 401);
});

await test("DOWNLOAD-SEC", "Menolak pack_id injeksi/non-UUID dengan HTTP 400", async () => {
  const req = new Request("https://presetorlab.pages.dev/api/download", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer valid_looking_jwt",
    },
    body: JSON.stringify({ pack_id: "../../etc/passwd" }),
  });
  const res = await downloadZip({ request: req, env: TEST_ENV });
  assert.equal(res.status, 400);
});

await test("DOWNLOAD-SEC", "Menolak user login yang BUKAN member paket aktif dengan HTTP 403", async () => {
  const req = new Request("https://presetorlab.pages.dev/api/download", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer non_member_jwt",
    },
    body: JSON.stringify({ pack_id: "11111111-1111-4111-8111-111111111101" }),
  });

  const mockFetch = async (url) => {
    if (url.includes("/auth/v1/user")) {
      return new Response(JSON.stringify({ email: "belumbayar@gmail.com" }), { status: 200 });
    }
    if (url.includes("/rest/v1/entitlements")) {
      return new Response(JSON.stringify([]), { status: 200 });
    }
    return new Response("Unexpected", { status: 500 });
  };

  const res = await downloadZip({ request: req, env: TEST_ENV, fetchImpl: mockFetch });
  assert.equal(res.status, 403);
});

await test("DOWNLOAD-SEC", "Member Paket Alight Motion DITOLAK (HTTP 403) saat mencoba mengunduh aset kategori Bonus", async () => {
  const req = new Request("https://presetorlab.pages.dev/api/download", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer am_only_jwt",
    },
    body: JSON.stringify({ pack_id: "44444444-4444-4444-8444-444444444401" }),
  });

  const mockFetch = async (url) => {
    if (url.includes("/auth/v1/user")) {
      return new Response(JSON.stringify({ email: "am.only@gmail.com" }), { status: 200 });
    }
    if (url.includes("/rest/v1/entitlements")) {
      return new Response(
        JSON.stringify([
          {
            id: "ent-am",
            status: "active",
            skill_packs: {
              purchase_type: "category_lifetime",
              unlocks_categories: ["alight-motion"],
            },
          },
        ]),
        { status: 200 }
      );
    }
    if (url.includes("/rest/v1/skill_assets")) {
      return new Response(
        JSON.stringify([
          {
            zip_filename: "bn-01-transisi-ekstra.zip",
            storage_path: "packs/bn-01-transisi-ekstra.zip",
            skill_packs: { category_slug: "bonus" },
          },
        ]),
        { status: 200 }
      );
    }
    return new Response("Not found", { status: 404 });
  };

  const res = await downloadZip({ request: req, env: TEST_ENV, fetchImpl: mockFetch });
  const data = await res.json();
  assert.equal(res.status, 403);
  assert.equal(data.required_category, "bonus");
});

await test("DOWNLOAD-FLOW", "Member Paket Alight Motion mendapat Signed URL 60s untuk aset Alight Motion dengan Cache-Control: no-store", async () => {
  const req = new Request("https://presetorlab.pages.dev/api/download", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer am_member_jwt",
    },
    body: JSON.stringify({ pack_id: "11111111-1111-4111-8111-111111111101" }),
  });

  const mockFetch = async (url) => {
    if (url.includes("/auth/v1/user")) {
      return new Response(JSON.stringify({ email: "member@gmail.com" }), { status: 200 });
    }
    if (url.includes("/rest/v1/entitlements")) {
      return new Response(
        JSON.stringify([
          {
            id: "ent-1",
            status: "active",
            skill_packs: {
              purchase_type: "category_lifetime",
              unlocks_categories: ["alight-motion"],
            },
          },
        ]),
        { status: 200 }
      );
    }
    if (url.includes("/rest/v1/skill_assets")) {
      return new Response(
        JSON.stringify([
          {
            zip_filename: "am-01-arsip-kinetic.zip",
            storage_path: "packs/am-01-arsip-kinetic.zip",
            skill_packs: { category_slug: "alight-motion" },
          },
        ]),
        { status: 200 }
      );
    }
    if (url.includes("/storage/v1/object/sign/skill-presets/")) {
      return new Response(
        JSON.stringify({ signedURL: "/object/sign/skill-presets/packs/am-01-arsip-kinetic.zip?token=abc" }),
        { status: 200 }
      );
    }
    return new Response("Not found", { status: 404 });
  };

  const res = await downloadZip({ request: req, env: TEST_ENV, fetchImpl: mockFetch });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(data.expiresIn, 60);
  assert.equal(data.filename, "am-01-arsip-kinetic.zip");
  assert.ok(data.signedUrl.includes("token=abc"));
});

await test("DOWNLOAD-FLOW", "Member Lifetime All-Access mendapat Signed URL 60s untuk aset Bonus", async () => {
  const req = new Request("https://presetorlab.pages.dev/api/download", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer all_access_jwt",
    },
    body: JSON.stringify({ pack_id: "44444444-4444-4444-8444-444444444401" }),
  });

  const mockFetch = async (url) => {
    if (url.includes("/auth/v1/user")) {
      return new Response(JSON.stringify({ email: "allaccess@gmail.com" }), { status: 200 });
    }
    if (url.includes("/rest/v1/entitlements")) {
      return new Response(
        JSON.stringify([
          {
            id: "ent-all",
            status: "active",
            skill_packs: {
              purchase_type: "all_access_lifetime",
              unlocks_categories: ["alight-motion", "animasi-2d", "motion-graphics", "bonus"],
            },
          },
        ]),
        { status: 200 }
      );
    }
    if (url.includes("/rest/v1/skill_assets")) {
      return new Response(
        JSON.stringify([
          {
            zip_filename: "bn-01-transisi-ekstra.zip",
            storage_path: "packs/bn-01-transisi-ekstra.zip",
            skill_packs: { category_slug: "bonus" },
          },
        ]),
        { status: 200 }
      );
    }
    if (url.includes("/storage/v1/object/sign/skill-presets/")) {
      return new Response(
        JSON.stringify({ signedURL: "/object/sign/skill-presets/packs/bn-01-transisi-ekstra.zip?token=xyz" }),
        { status: 200 }
      );
    }
    return new Response("Not found", { status: 404 });
  };

  const res = await downloadZip({ request: req, env: TEST_ENV, fetchImpl: mockFetch });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.filename, "bn-01-transisi-ekstra.zip");
});

// ---------------------------------------------------------------------------
// 6. STATIC SECURITY, SQL RLS & ANTI-SLOP v3.0 AUDIT
// ---------------------------------------------------------------------------
await test("AUDIT-SECRETS", "Zero secret keys di seluruh folder public/", () => {
  const publicDir = path.join(ROOT, "public");
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(full);
    }
  };
  walk(publicDir);

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    assert.ok(!/service_role_secret|mk_live_[a-zA-Z0-9]+/i.test(content), `Secret terdeteksi di ${file}`);
  }
});

await test("AUDIT-DOM-XSS", "Zero unsafe DOM sinks (innerHTML/outerHTML/eval/document.write) di public/js/", () => {
  const jsDir = path.join(ROOT, "public", "js");
  for (const name of fs.readdirSync(jsDir)) {
    const content = fs.readFileSync(path.join(jsDir, name), "utf8");
    assert.ok(!/\.innerHTML\s*=|\.outerHTML\s*=|document\.write\s*\(|\beval\s*\(|new Function\s*\(/i.test(content), `Unsafe sink di ${name}`);
  }
});

await test("AUDIT-HEADERS", "Security headers lengkap di public/_headers (CSP, X-Frame-Options, nosniff)", () => {
  const headers = fs.readFileSync(path.join(ROOT, "public", "_headers"), "utf8");
  assert.ok(headers.includes("X-Content-Type-Options: nosniff"));
  assert.ok(headers.includes("X-Frame-Options: DENY"));
  assert.ok(headers.includes("Referrer-Policy: strict-origin-when-cross-origin"));
  assert.ok(headers.includes("Content-Security-Policy:"));
  assert.ok(headers.includes("frame-ancestors 'none'"));
  assert.ok(!fs.existsSync(path.join(ROOT, "public", "_redirects")), "public/_redirects tidak boleh ada");
});

await test("AUDIT-SQL-RLS", "RLS per-kategori aktif di semua tabel + Private Bucket public=FALSE", () => {
  const sql = fs.readFileSync(path.join(ROOT, "supabase", "migrations", "001_init_presetorlab.sql"), "utf8");
  assert.ok(sql.includes("ALTER TABLE public.skill_packs ENABLE ROW LEVEL SECURITY;"));
  assert.ok(sql.includes("ALTER TABLE public.skill_assets ENABLE ROW LEVEL SECURITY;"));
  assert.ok(sql.includes("ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;"));
  assert.ok(sql.includes("unlocks_categories"));
  assert.ok(sql.includes("Members can view unlocked category assets"));
  assert.ok(sql.includes("VALUES ('skill-presets', 'skill-presets', FALSE)"));
});

await test("AUDIT-UI-V3", "Presetor.id Coral Wave (#FCEDD8/#FFD464/#FF5E5E/#E23C64/#B0183D), Hybrid Fanned Hero + Tabbed Stage, 4 langkah Cara Pakai, Logo Google resmi, zero em dash", () => {
  const tokens = fs.readFileSync(path.join(ROOT, "public", "css", "tokens.css"), "utf8");
  const indexHtml = fs.readFileSync(path.join(ROOT, "public", "index.html"), "utf8");
  const vaultHtml = fs.readFileSync(path.join(ROOT, "public", "vault.html"), "utf8");
  const homeJs = fs.readFileSync(path.join(ROOT, "public", "js", "home.js"), "utf8");
  const vaultJs = fs.readFileSync(path.join(ROOT, "public", "js", "vault.js"), "utf8");
  const configJs = fs.readFileSync(path.join(ROOT, "public", "js", "config.js"), "utf8");

  // Brand Presetor.id (zero leftover PresetorLab in visible HTML)
  assert.ok(indexHtml.includes("Presetor.id"));
  assert.ok(vaultHtml.includes("Presetor.id"));
  assert.ok(!indexHtml.includes("PresetorLab"), "Nama lama PresetorLab masih muncul di index.html");
  assert.ok(!vaultHtml.includes("PresetorLab"), "Nama lama PresetorLab masih muncul di vault.html");

  // Light Mode Coral Wave default + Dark Berry tokens
  assert.ok(indexHtml.includes('data-theme="light"'));
  assert.ok(vaultHtml.includes('data-theme="light"'));
  assert.ok(tokens.includes('[data-theme="dark"]'));
  assert.ok(tokens.includes("#fcedd8"));
  assert.ok(tokens.includes("#ffd464"));
  assert.ok(tokens.includes("#ff5e5e"));
  assert.ok(tokens.includes("#e23c64"));
  assert.ok(tokens.includes("#b0183d"));

  // Zero em dash across all public UI & JS copy
  for (const [name, content] of [
    ["index.html", indexHtml],
    ["vault.html", vaultHtml],
    ["home.js", homeJs],
    ["vault.js", vaultJs],
    ["config.js", configJs],
  ]) {
    assert.ok(!content.includes("\u2014"), `Em dash terdeteksi di ${name}`);
  }

  // Exact 4-step Cara Pakai sequence (Step 01 Unduh skill -> Step 02 Kirim skill ke AI kalian)
  for (const [name, html] of [["index.html", indexHtml], ["vault.html", vaultHtml]]) {
    const idx01 = html.indexOf("Unduh skill");
    const idx02 = html.indexOf("Kirim skill ke AI kalian");
    const idx03 = html.indexOf("Ceritakan ide videomu");
    const idx04 = html.indexOf("Jawab pertanyaan dari AI");
    assert.ok(idx01 > -1 && idx02 > idx01 && idx03 > idx02 && idx04 > idx03, `Urutan 4 langkah Cara Pakai salah di ${name}`);
  }

  // Official multicolor Google SVG logo on both login buttons
  for (const [name, html] of [["index.html", indexHtml], ["vault.html", vaultHtml]]) {
    assert.ok(html.includes('class="google-icon"'), `Logo Google SVG hilang di ${name}`);
    assert.ok(html.includes("#4285F4") && html.includes("#34A853") && html.includes("#FBBC05") && html.includes("#EA4335"), `Warna resmi Google SVG kurang di ${name}`);
  }

  // Hybrid Presetor.id layout: 5-Card Fanned Hero Deck, Tabbed Category Stage, Galeri Search, Timeline 4 Langkah
  assert.ok(indexHtml.includes('id="hero-fanned-deck"'));
  assert.ok(indexHtml.includes('id="category-tab-bar"'));
  assert.ok(indexHtml.includes('id="category-stage-panel"'));
  assert.ok(indexHtml.includes('id="gallery-search"'));
  assert.ok(indexHtml.includes('class="timeline-4"'));
  assert.ok(!indexHtml.includes("modal-racik-prompt"), "Racik Prompt publik tidak boleh di Home");
  assert.ok(vaultHtml.includes('id="vault-prompt-output"'), "Racik Prompt wajib ada di Member Area (/vault)");
  assert.ok(vaultHtml.includes('data-vault-tab="alight-motion"'));
  assert.ok(vaultHtml.includes('data-vault-tab="animasi-2d"'));
  assert.ok(vaultHtml.includes('data-vault-tab="motion-graphics"'));
  assert.ok(vaultHtml.includes('data-vault-tab="bonus"'));
  assert.ok(vaultHtml.includes('data-vault-tab="favorites"'));
  assert.ok(!vaultHtml.includes('data-vault-menu="favorites"'), "Favoritku tidak boleh duplikat di sidebar");

  // Zero forbidden jargon / debug artifacts
  assert.ok(!/kenaikan harga|harga naik|remotion|SKILL\.md|Beli \.zip|\bzip\b|\.zip/i.test(indexHtml), "Copy terlarang di index.html");
  assert.ok(!indexHtml.includes("eyebrow-pill"), "Eyebrow pill Hero harus dihapus");
  assert.ok(!vaultHtml.includes("vault-dev-bar"), "DEV bar tidak boleh ada di vault.html");
  assert.ok(!vaultHtml.includes("RLS 0 BARIS"), "Teks teknis RLS 0 BARIS tidak boleh ada di vault.html");
});

console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);
