/**
 * PresetorLab v2.0 — Comprehensive Automated Bug, Error & Security Test Suite
 * Menjalankan pengujian fungsional, skenario error/edge-case, dan audit keamanan tingkat lanjut.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildPrompt, sanitizeTopic } from "../public/js/prompt-builder.js";
import { SKILL_CATALOG, LYNK_CONFIG, formatIdr, getDiscountPercent, isPlaceholderCheckoutUrl } from "../public/js/config.js";
import {
  constantTimeEqual,
  computeHmacSha256Hex,
  verifyLynkSignature,
  isValidEmail,
  isValidUUID,
  sanitizeStoragePath,
} from "../functions/_lib/security.js";
import { onRequest as lynkWebhook } from "../functions/api/webhook/lynk.js";
import { onRequest as downloadZip } from "../functions/api/download.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let passed = 0;
let failed = 0;
const results = [];

async function test(category, name, fn) {
  try {
    await fn();
    passed++;
    results.push({ category, name, status: "PASS" });
    console.log(`  [PASS] [${category}] ${name}`);
  } catch (err) {
    failed++;
    results.push({ category, name, status: "FAIL", error: err.message });
    console.error(`  [FAIL] [${category}] ${name}\n         ${err.message}`);
  }
}

const TEST_ENV = {
  LYNK_MERCHANT_KEY: "mk_live_super_secret_test_key_2026",
  SUPABASE_URL: "https://mockproj.supabase.co",
  SUPABASE_ANON_KEY: "anon_public_key_mock",
  SUPABASE_SERVICE_ROLE_KEY: "service_role_secret_key_mock",
};

console.log("=== PresetorLab v2.0 — Automated Bug, Error & Security Audit ===\n");

// ---------------------------------------------------------------------------
// 1. FUNCTIONAL & PRD v2.0 COMPLIANCE TESTS
// ---------------------------------------------------------------------------
await test("PRD", "Katalog satuan berada di rentang Rp 8.000 - Rp 15.000 & Member Rp 35.000", () => {
  assert.equal(LYNK_CONFIG.memberLifetimePriceIdr, 35000);
  const homePacks = SKILL_CATALOG.filter((s) => s.showOnHome);
  assert.equal(homePacks.length, 4);
  for (const item of homePacks) {
    assert.ok(item.priceIdr >= 8000 && item.priceIdr <= 15000, `Harga ${item.code} di luar rentang`);
    assert.ok(item.zipFilename.endsWith(".zip"), `${item.code} wajib .zip`);
  }
  assert.equal(formatIdr(35000), "Rp 35.000");
});

await test("PRD", "Deteksi URL placeholder Lynk.id mengaktifkan Checkout Preview Mode", () => {
  assert.equal(isPlaceholderCheckoutUrl(LYNK_CONFIG.memberLifetimeUrl), true);
  assert.equal(isPlaceholderCheckoutUrl("https://lynk.id/presetorlab/member-asli"), false);
  assert.equal(isPlaceholderCheckoutUrl(""), true);
  assert.equal(isPlaceholderCheckoutUrl(null), true);
});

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
});

await test("SECURITY-XSS", "sanitizeTopic membuang tag HTML/XSS, null byte, dan membatasi panjang 140 karakter", () => {
  const dirty = "<script>alert(1)</script>\x00   Promo   " + "A".repeat(200);
  const clean = sanitizeTopic(dirty);
  assert.ok(!clean.includes("<"));
  assert.ok(!clean.includes(">"));
  assert.ok(!clean.includes("\x00"));
  assert.ok(clean.length <= 140);
});

// ---------------------------------------------------------------------------
// 2. SECURITY UTILITY UNIT TESTS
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
// 3. WEBHOOK /api/webhook/lynk — ERROR & PENETRATION TESTS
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

await test("WEBHOOK-FLOW", "Mengabaikan pembelian satuan (bukan member_lifetime) tanpa membuka Vault", async () => {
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
  assert.equal(data.reason, "not_member_lifetime_product");
});

await test("WEBHOOK-FLOW", "Memberikan entitlement Member Lifetime secara idempoten saat HMAC signature valid", async () => {
  const body = JSON.stringify({
    event: "order.paid",
    data: {
      order_id: "ORD-VIP-999",
      status: "paid",
      customer_email: "ALVIN.Member@gmail.com",
      product_id: "PLACEHOLDER-MEMBER-LIFETIME",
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
        JSON.stringify([{ id: "99999999-9999-4999-8999-999999999999", purchase_type: "member_lifetime" }]),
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
  assert.equal(usedIdempotentHeader, true);
  assert.equal(insertedPayload.user_email, "alvin.member@gmail.com");
  assert.equal(insertedPayload.lynk_order_id, "ORD-VIP-999");
});

// ---------------------------------------------------------------------------
// 4. DOWNLOAD /api/download — ERROR & AUTHORIZATION PENETRATION TESTS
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

await test("DOWNLOAD-SEC", "Menolak user login yang BUKAN Member Lifetime dengan HTTP 403", async () => {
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

await test("DOWNLOAD-FLOW", "Member Lifetime aktif mendapat Signed URL 60 detik dengan Cache-Control: no-store", async () => {
  const req = new Request("https://presetorlab.pages.dev/api/download", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer member_jwt",
    },
    body: JSON.stringify({ pack_id: "11111111-1111-4111-8111-111111111101" }),
  });

  const mockFetch = async (url) => {
    if (url.includes("/auth/v1/user")) {
      return new Response(JSON.stringify({ email: "member@gmail.com" }), { status: 200 });
    }
    if (url.includes("/rest/v1/entitlements")) {
      return new Response(JSON.stringify([{ id: "ent-1", status: "active" }]), { status: 200 });
    }
    if (url.includes("/rest/v1/skill_assets")) {
      return new Response(
        JSON.stringify([{ zip_filename: "am-01-arsip-kinetic.zip", storage_path: "packs/am-01-arsip-kinetic.zip" }]),
        { status: 200 }
      );
    }
    if (url.includes("/storage/v1/object/sign/skill-presets/")) {
      return new Response(JSON.stringify({ signedURL: "/object/sign/skill-presets/packs/am-01-arsip-kinetic.zip?token=abc" }), {
        status: 200,
      });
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

// ---------------------------------------------------------------------------
// 5. STATIC SECURITY, RLS SQL & ANTI-SLOP CODEBASE AUDIT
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
});

await test("AUDIT-SQL-RLS", "RLS aktif & forced di seluruh tabel + Private Bucket public=FALSE", () => {
  const sql = fs.readFileSync(path.join(ROOT, "supabase", "migrations", "001_init_presetorlab.sql"), "utf8");
  assert.ok(sql.includes("ALTER TABLE public.skill_packs ENABLE ROW LEVEL SECURITY;"));
  assert.ok(sql.includes("ALTER TABLE public.skill_assets ENABLE ROW LEVEL SECURITY;"));
  assert.ok(sql.includes("ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;"));
  assert.ok(sql.includes("VALUES ('skill-presets', 'skill-presets', FALSE)"));
});

await test("AUDIT-ANTISLOP", "Kepatuhan desain FigCraft v4: Dark/Light tokens, 9:16 portrait, tanpa copy kenaikan harga/Remotion", () => {
  const tokens = fs.readFileSync(path.join(ROOT, "public", "css", "tokens.css"), "utf8");
  const indexHtml = fs.readFileSync(path.join(ROOT, "public", "index.html"), "utf8");
  assert.ok(tokens.includes("#16161a"));
  assert.ok(tokens.includes("#f6f7fb"));
  assert.ok(tokens.includes("#7f5af0"));
  assert.ok(tokens.includes("#2cb67d"));
  assert.ok(!/kenaikan harga|harga naik|remotion|SKILL\.md/i.test(indexHtml), "Copy terlarang ditemukan di index.html");
});


await test("UI-SPEC", "Harga coret & persentase diskon valid untuk seluruh katalog & Member", () => {
  assert.equal(getDiscountPercent(12000, 8000), 33);
  assert.equal(getDiscountPercent(50000, 35000), 30);
  assert.equal(getDiscountPercent(10000, 10000), 0);
  assert.ok(LYNK_CONFIG.memberLifetimeOriginalPriceIdr > LYNK_CONFIG.memberLifetimePriceIdr);
  for (const item of SKILL_CATALOG) {
    assert.ok(item.originalPriceIdr > item.priceIdr, `Diskon ${item.code} tidak valid`);
    assert.ok(getDiscountPercent(item.originalPriceIdr, item.priceIdr) > 0);
  }
});

await test("UI-SPEC", "CTA Home memakai 'Beli' (bukan 'Beli .zip'), Racik Prompt khusus Member, & Vault bebas duplikat Favoritku", () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, "public", "index.html"), "utf8");
  const homeJs = fs.readFileSync(path.join(ROOT, "public", "js", "home.js"), "utf8");
  const vaultHtml = fs.readFileSync(path.join(ROOT, "public", "vault.html"), "utf8");
  assert.ok(!/Beli \.zip/i.test(indexHtml), "Masih ada 'Beli .zip' di index.html");
  assert.ok(!/Beli \.zip/i.test(homeJs), "Masih ada 'Beli .zip' di home.js");
  assert.ok(!indexHtml.includes("modal-racik-prompt"), "Racik Prompt publik harus dihapus dari Home");
  assert.ok(!vaultHtml.includes('data-vault-menu="favorites"'), "Favoritku tidak boleh duplikat di sidebar Vault");
  assert.ok(vaultHtml.includes('data-vault-tab="favorites"'), "Favoritku harus ada di tab dalam menu Gaya");
  assert.ok(indexHtml.includes('id="panduan"'), "Section Panduan wajib ada di Home");
  assert.ok(!/\bzip\b|\.zip/i.test(indexHtml), "Kata ZIP tidak boleh tampil di UI Home");
  assert.ok(!indexHtml.includes("eyebrow-pill"), "Eyebrow pill Hero harus dihapus");
});

console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);
