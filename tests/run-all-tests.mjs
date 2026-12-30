/**
 * Presetor.id: Automated Functional, 0-Storage Google Drive, Per-Category RLS, Security & Anti-Slop Test Suite
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildPrompt, buildSkillPrompts, sanitizeTopic } from "../public/js/prompt-builder.js";
import { extractYouTubeId, getSafeEmbedUrl } from "../public/js/artwork.js";
import {
  STYLE_CATEGORIES,
  MEMBER_BUNDLES,
  PACKAGE_CATALOG,
  SKILL_CATALOG,
  LYNK_CONFIG,
  getBundleByCategory,
  getPackageBySlug,
  getSatuanSkillsByCategory,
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
  isValidCategorySlug,
  isSafeGoogleDriveUrl,
  sanitizeStoragePath,
} from "../functions/_lib/security.js";
import { onRequest as lynkWebhook } from "../functions/api/webhook/lynk.js";
import { onRequest as downloadBundle, hasCategoryEntitlement } from "../functions/api/download.js";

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

console.log("=== Presetor.id: Automated Functional, 0-Storage Google Drive & Security Audit ===\n");

// ---------------------------------------------------------------------------
// 1. MULTI-CATEGORY, MEMBER BUNDLES & SINGLE-SOURCE CATALOG TESTS
// ---------------------------------------------------------------------------
await test("CATALOG", "4 kategori (Alight Motion, Animasi 2D, Animasi 3D, Bonus) & 4 bundle Google Drive terdefinisi jujur", () => {
  const ids = STYLE_CATEGORIES.map((c) => c.id);
  assert.deepEqual(ids, ["alight-motion", "animasi-2d", "animasi-3d", "bonus"]);
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "alight-motion").status, "available");
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "animasi-2d").name, "Animasi 2D");
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "animasi-3d").name, "Animasi 3D");

  const amBundle = getBundleByCategory("alight-motion");
  assert.equal(MEMBER_BUNDLES.length, 4);
  assert.equal(amBundle.name, "Skill Alight Motion");
  assert.equal(amBundle.version, "v1.0");
  assert.equal(amBundle.slashCommand, "/presetor-motion");
  assert.equal(amBundle.expiresAt, "2027-01-29");
  assert.ok(amBundle.gdriveDownloadUrl.startsWith("https://drive.google.com/"));
});

await test("CATALOG", "3 Paket Lifetime (Alight Motion 35rb, Animasi 20rb, All-Access 45rb) hanya berbeda di kategori terbuka", () => {
  assert.equal(PACKAGE_CATALOG.length, 3);
  const amPkg = getPackageBySlug("paket-alight-motion");
  const anmPkg = getPackageBySlug("paket-animasi");
  const allPkg = getPackageBySlug("paket-all-access");

  assert.equal(amPkg.priceIdr, 35000);
  assert.equal(amPkg.originalPriceIdr, 50000);
  assert.equal(amPkg.purchaseType, "category_lifetime");
  assert.deepEqual(amPkg.unlocksCategories, ["alight-motion"]);

  assert.equal(anmPkg.priceIdr, 20000);
  assert.equal(anmPkg.status, "coming_soon");
  assert.deepEqual(anmPkg.unlocksCategories, ["animasi-2d", "animasi-3d"]);

  assert.equal(allPkg.priceIdr, 45000);
  assert.equal(allPkg.originalPriceIdr, 55000);
  assert.equal(allPkg.purchaseType, "all_access_lifetime");
  assert.deepEqual(allPkg.unlocksCategories, ["alight-motion", "animasi-2d", "animasi-3d", "bonus"]);

  const prodIds = new Set(PACKAGE_CATALOG.map((p) => p.lynkProductId));
  const urls = new Set(PACKAGE_CATALOG.map((p) => p.lynkCheckoutUrl));
  assert.equal(prodIds.size, PACKAGE_CATALOG.length);
  assert.equal(urls.size, PACKAGE_CATALOG.length);
  assert.equal(formatIdr(35000), "Rp 35.000");
  assert.equal(formatIdr(20000), "Rp 20.000");
  assert.equal(formatIdr(45000), "Rp 45.000");
});

await test("CATALOG", "3 gaya Alight Motion satuan aktif dengan video YouTube & link Lynk.id asli + 6 gaya di paket Member", () => {
  assert.equal(SKILL_CATALOG.length, 6);
  const satuanSkills = getSatuanSkillsByCategory("all");
  assert.equal(satuanSkills.length, 3);
  assert.deepEqual(
    satuanSkills.map((s) => s.title),
    ["Isih Tak Kangeni", "Foto Kita Blur", "Sayang Istimewa"]
  );
  for (const item of satuanSkills) {
    assert.equal(isPlaceholderCheckoutUrl(item.lynkCheckoutUrl), false, `${item.title} wajib link Lynk.id asli`);
    assert.ok(extractYouTubeId(item.previewVideoUrl), `${item.title} wajib video YouTube valid`);
    assert.ok(getSafeEmbedUrl(item.previewVideoUrl).includes("youtube-nocookie.com/embed/"));
  }
  const inputTypes = new Set(satuanSkills.map((s) => s.inputType));
  assert.ok(inputTypes.has("Foto Saja"));
  assert.ok(inputTypes.has("Foto + IG"));
});

await test("CATALOG", "Deteksi URL placeholder Lynk.id mengaktifkan Pratinjau Checkout", () => {
  assert.equal(isPlaceholderCheckoutUrl(LYNK_CONFIG.memberLifetimeUrl), true);
  assert.equal(isPlaceholderCheckoutUrl("https://lynk.id/presetorid/paket-all-access-asli"), false);
  assert.equal(isPlaceholderCheckoutUrl(""), true);
});

// ---------------------------------------------------------------------------
// 2. AUTO-PROMPT ENGINE (SATUAN 1 & 2 + MEMBER 1, 2, 3 CUSTOM)
// ---------------------------------------------------------------------------
await test("FUNCTIONAL", "Auto-Prompt membangkitkan Satuan (1 & 2) & Member (1, 2, 3 Custom) sesuai Foto Saja vs Foto + IG", () => {
  const amBundle = getBundleByCategory("alight-motion");

  // Foto Saja (Isih Tak Kangeni): TIDAK boleh ada placeholder IG
  const isih = SKILL_CATALOG.find((s) => s.styleSlug === "isih-tak-kangeni");
  const pIsih = buildSkillPrompts(isih, amBundle);
  assert.equal(pIsih.hasIg, false);
  assert.equal(pIsih.slashCommand, "/presetor-motion gaya isih-tak-kangeni");
  assert.ok(!pIsih.satuanDirect.includes("@[nama ig kamu]"));
  assert.ok(!pIsih.satuanAskFirst.includes("@[nama ig kamu]"));
  assert.ok(pIsih.memberDirect.includes("/presetor-motion gaya isih-tak-kangeni"));
  assert.ok(pIsih.memberCustom.includes("[nama]"));
  assert.ok(!pIsih.memberCustom.includes("\u2014"));

  // Foto + IG (Sayang Istimewa): WAJIB otomatis menyertakan @[nama ig kamu]
  const sayang = SKILL_CATALOG.find((s) => s.styleSlug === "sayang-istimewa");
  const pSayang = buildSkillPrompts(sayang, amBundle);
  assert.equal(pSayang.hasIg, true);
  assert.ok(pSayang.satuanDirect.includes("@[nama ig kamu]"));
  assert.ok(pSayang.memberDirect.includes("@[nama ig kamu]"));
  assert.ok(pSayang.memberAskFirst.includes("@[nama ig kamu]"));
  assert.ok(pSayang.memberCustom.includes("@[nama ig kamu]"));

  // Live Custom Prompt ke-3 Member
  const pCustom = buildSkillPrompts(sayang, amBundle, {
    igHandle: "@alvinmotion",
    endingText: "Promo Akhir Tahun",
    accentColor: "Coral",
    speed: "0.72x",
  });
  assert.ok(pCustom.memberCustom.includes("@alvinmotion"));
  assert.ok(pCustom.memberCustom.includes("Promo Akhir Tahun"));
  assert.ok(pCustom.memberCustom.includes("Coral"));
  assert.ok(pCustom.memberCustom.includes("0.72x"));

  // Legacy buildPrompt compatibility
  const legacyOut = buildPrompt({ skill: isih, ratioId: "9:16", tempoId: "punchy", durationId: "30s", topic: "Test" });
  assert.ok(legacyOut.includes("9:16"));
  assert.ok(!legacyOut.includes("\u2014"));
});

await test("SECURITY-XSS", "sanitizeTopic membuang tag HTML/XSS, null byte, dan membatasi panjang 140 karakter", () => {
  const dirty = "<script>alert(1)</script>\x00   Promo   " + "A".repeat(200);
  const clean = sanitizeTopic(dirty);
  assert.ok(!clean.includes("<") && !clean.includes(">") && !clean.includes("\x00") && clean.length <= 140);
});

await test("ENTITLEMENT", "resolveUnlockedCategories & hasCategoryEntitlement membedakan Paket Kategori, All-Access, & Legacy", () => {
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
  assert.equal(hasCategoryEntitlement(amOnlyEnt, "alight-motion"), true);
  assert.equal(hasCategoryEntitlement(amOnlyEnt, "bonus"), false);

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
  assert.equal(resolveUnlockedCategories(legacyEnt).hasAllAccess, true);
  assert.equal(hasCategoryEntitlement(legacyEnt, "bonus"), true);
});

// ---------------------------------------------------------------------------
// 3. SECURITY UTILITY UNIT TESTS
// ---------------------------------------------------------------------------
await test("SECURITY-CRYPTO", "constantTimeEqual akurat dan menolak panjang berbeda / non-string", () => {
  assert.equal(constantTimeEqual("secret123", "secret123"), true);
  assert.equal(constantTimeEqual("secret123", "secret124"), false);
  assert.equal(constantTimeEqual("short", "longerstring"), false);
  assert.equal(constantTimeEqual(null, "abc"), false);
});

await test("SECURITY-GDRIVE", "isSafeGoogleDriveUrl & isValidCategorySlug hanya menerima HTTPS Google Drive & kategori valid", () => {
  assert.equal(isSafeGoogleDriveUrl("https://drive.google.com/file/d/abc123/view"), true);
  assert.equal(isSafeGoogleDriveUrl("https://docs.google.com/uc?export=download&id=abc"), true);
  assert.equal(isSafeGoogleDriveUrl("http://drive.google.com/file/d/abc/view"), false);
  assert.equal(isSafeGoogleDriveUrl("https://evil.example.com/drive.google.com"), false);
  assert.equal(isSafeGoogleDriveUrl("javascript:alert(1)"), false);

  assert.equal(isValidCategorySlug("alight-motion"), true);
  assert.equal(isValidCategorySlug("animasi-3d"), true);
  assert.equal(isValidCategorySlug("bonus"), true);
  assert.equal(isValidCategorySlug("../etc/passwd"), false);

  assert.equal(sanitizeStoragePath("packs/am-01.zip"), "packs/am-01.zip");
  assert.equal(sanitizeStoragePath("../secret.zip"), null);
  assert.equal(isValidUUID("11111111-1111-4111-8111-111111111101"), true);
  assert.equal(isValidEmail("alvin@gmail.com"), true);
});

// ---------------------------------------------------------------------------
// 4. WEBHOOK /api/webhook/lynk TESTS
// ---------------------------------------------------------------------------
await test("WEBHOOK-SEC", "Menolak method GET (405), non-JSON (415), unauthorized (401), oversized (413), & JSON rusak (400)", async () => {
  assert.equal((await lynkWebhook({ request: new Request("https://presetor.id/api/webhook/lynk", { method: "GET" }), env: TEST_ENV })).status, 405);
  assert.equal((await lynkWebhook({ request: new Request("https://presetor.id/api/webhook/lynk", { method: "POST", headers: { "content-type": "text/plain" }, body: "hi" }), env: TEST_ENV })).status, 415);
  assert.equal((await lynkWebhook({ request: new Request("https://presetor.id/api/webhook/lynk", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }), env: TEST_ENV })).status, 401);
  assert.equal((await lynkWebhook({ request: new Request("https://presetor.id/api/webhook/lynk", { method: "POST", headers: { "content-type": "application/json", "x-lynk-merchant-key": TEST_ENV.LYNK_MERCHANT_KEY }, body: JSON.stringify({ pad: "x".repeat(70000) }) }), env: TEST_ENV })).status, 413);
  const broken = "{not-json";
  const sig = await computeHmacSha256Hex(TEST_ENV.LYNK_MERCHANT_KEY, broken);
  assert.equal((await lynkWebhook({ request: new Request("https://presetor.id/api/webhook/lynk", { method: "POST", headers: { "content-type": "application/json", "x-lynk-signature": `sha256=${sig}` }, body: broken }), env: TEST_ENV })).status, 400);
});

await test("WEBHOOK-FLOW", "Mengabaikan pembelian satuan & memberi entitlement paket Lifetime idempoten saat HMAC valid", async () => {
  const singleBody = JSON.stringify({
    event: "order.paid",
    data: { order_id: "ORD-S1", status: "paid", customer_email: "satuan@gmail.com", product_id: "SATUAN-1" },
  });
  const sigSingle = await computeHmacSha256Hex(TEST_ENV.LYNK_MERCHANT_KEY, singleBody);
  const resSingle = await lynkWebhook({
    request: new Request("https://presetor.id/api/webhook/lynk", {
      method: "POST",
      headers: { "content-type": "application/json", "x-lynk-signature": sigSingle },
      body: singleBody,
    }),
    env: TEST_ENV,
    fetchImpl: async () => new Response(JSON.stringify([]), { status: 200 }),
  });
  assert.equal((await resSingle.json()).ignored, true);

  const memberBody = JSON.stringify({
    event: "order.paid",
    data: { order_id: "ORD-ALL-1", status: "paid", customer_email: "VIP@gmail.com", product_id: "PLACEHOLDER-PAKET-ALL-ACCESS" },
  });
  const sigMember = await computeHmacSha256Hex(TEST_ENV.LYNK_MERCHANT_KEY, memberBody);
  const resMember = await lynkWebhook({
    request: new Request("https://presetor.id/api/webhook/lynk", {
      method: "POST",
      headers: { "content-type": "application/json", "x-lynk-signature": `sha256=${sigMember}` },
      body: memberBody,
    }),
    env: TEST_ENV,
    fetchImpl: async (url) => {
      if (url.includes("/rest/v1/skill_packs")) {
        return new Response(
          JSON.stringify([{ id: "99999999-9999-4999-8999-999999999999", slug: "paket-all-access", purchase_type: "all_access_lifetime", unlocks_categories: ["alight-motion", "animasi-2d", "animasi-3d", "bonus"] }]),
          { status: 200 }
        );
      }
      return new Response("", { status: 201 });
    },
  });
  const grantedData = await resMember.json();
  assert.equal(resMember.status, 200);
  assert.equal(grantedData.granted, true);
  assert.ok(grantedData.unlocks_categories.includes("bonus"));
});

// ---------------------------------------------------------------------------
// 5. DOWNLOAD /api/download — ZERO SUPABASE STORAGE + GOOGLE DRIVE TESTS
// ---------------------------------------------------------------------------
await test("DOWNLOAD-SEC", "Menolak request tanpa Bearer (401), kategori tidak valid (400), & non-member (403)", async () => {
  assert.equal(
    (await downloadBundle({ request: new Request("https://presetor.id/api/download", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ category_slug: "alight-motion" }) }), env: TEST_ENV })).status,
    401
  );
  assert.equal(
    (await downloadBundle({ request: new Request("https://presetor.id/api/download", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer jwt" }, body: JSON.stringify({ category_slug: "evil" }) }), env: TEST_ENV })).status,
    400
  );
  const resNonMember = await downloadBundle({
    request: new Request("https://presetor.id/api/download", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer non_member" },
      body: JSON.stringify({ category_slug: "alight-motion" }),
    }),
    env: TEST_ENV,
    fetchImpl: async (url) => {
      if (url.includes("/auth/v1/user")) return new Response(JSON.stringify({ email: "free@gmail.com" }), { status: 200 });
      return new Response(JSON.stringify([]), { status: 200 });
    },
  });
  assert.equal(resNonMember.status, 403);
});

await test("DOWNLOAD-SEC", "Member Paket Alight Motion DITOLAK (HTTP 403) saat mencoba mengunduh bundle Bonus", async () => {
  const res = await downloadBundle({
    request: new Request("https://presetor.id/api/download", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer am_only" },
      body: JSON.stringify({ category_slug: "bonus" }),
    }),
    env: TEST_ENV,
    fetchImpl: async (url) => {
      if (url.includes("/auth/v1/user")) return new Response(JSON.stringify({ email: "am@gmail.com" }), { status: 200 });
      if (url.includes("/rest/v1/entitlements")) {
        return new Response(
          JSON.stringify([{ id: "e1", status: "active", skill_packs: { purchase_type: "category_lifetime", unlocks_categories: ["alight-motion"] } }]),
          { status: 200 }
        );
      }
      return new Response("Unexpected", { status: 500 });
    },
  });
  const data = await res.json();
  assert.equal(res.status, 403);
  assert.equal(data.required_category, "bonus");
});

await test("DOWNLOAD-GDRIVE", "Member aktif menerima link Google Drive paket gabungan dengan 0 pemanggilan Supabase Storage", async () => {
  let calledStorage = false;
  const res = await downloadBundle({
    request: new Request("https://presetor.id/api/download", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer am_jwt" },
      body: JSON.stringify({ category_slug: "alight-motion" }),
    }),
    env: TEST_ENV,
    fetchImpl: async (url) => {
      if (url.includes("/storage/v1/")) calledStorage = true;
      if (url.includes("/auth/v1/user")) return new Response(JSON.stringify({ email: "member@gmail.com" }), { status: 200 });
      if (url.includes("/rest/v1/entitlements")) {
        return new Response(
          JSON.stringify([{ id: "e1", status: "active", skill_packs: { purchase_type: "category_lifetime", unlocks_categories: ["alight-motion"] } }]),
          { status: 200 }
        );
      }
      if (url.includes("/rest/v1/member_bundles")) {
        return new Response(
          JSON.stringify([
            {
              category_slug: "alight-motion",
              bundle_name: "Skill Alight Motion",
              version: "v8.0",
              slash_command: "/presetor-motion",
              expires_at: "2027-01-31",
              gdrive_download_url: "https://drive.google.com/file/d/LIVE-AM-V8/view",
              is_published: true,
            },
          ]),
          { status: 200 }
        );
      }
      return new Response("Not found", { status: 404 });
    },
  });

  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(calledStorage, false, "Tidak boleh memanggil Supabase Storage!");
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(data.source, "google_drive");
  assert.equal(data.bundleName, "Skill Alight Motion");
  assert.equal(data.version, "v8.0");
  assert.equal(data.downloadUrl, "https://drive.google.com/file/d/LIVE-AM-V8/view");
});

await test("DOWNLOAD-DEV", "Akun Developer terverifikasi Google (erlanggasans021@gmail.com) otomatis mendapat semua akses Google Drive", async () => {
  const res = await downloadBundle({
    request: new Request("https://presetor.id/api/download", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer dev_jwt" },
      body: JSON.stringify({ category_slug: "alight-motion" }),
    }),
    env: TEST_ENV,
    fetchImpl: async (url) => {
      if (url.includes("/auth/v1/user")) {
        return new Response(JSON.stringify({ email: "erlanggasans021@gmail.com" }), { status: 200 });
      }
      if (url.includes("/rest/v1/member_bundles")) {
        return new Response(
          JSON.stringify([
            {
              category_slug: "alight-motion",
              bundle_name: "Skill Alight Motion",
              version: "v1.0",
              slash_command: "/presetor-motion",
              expires_at: "2027-01-29",
              gdrive_download_url: "https://drive.google.com/file/d/1JLuc_5CxTrcjckQteIidbxXS0a856BfH/view",
              is_published: true,
            },
          ]),
          { status: 200 }
        );
      }
      return new Response("Not found", { status: 404 });
    },
  });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.source, "google_drive");
  assert.equal(data.version, "v1.0");
});

// ---------------------------------------------------------------------------
// 6. STATIC SECURITY, ZERO-STORAGE SQL RLS & ANTI-SLOP AUDIT
// ---------------------------------------------------------------------------
await test("AUDIT-SECRETS", "Zero secret keys di seluruh folder public/", () => {
  const publicDir = path.join(ROOT, "public");
  const walk = (dir, acc = []) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full, acc);
      else acc.push(full);
    }
    return acc;
  };
  for (const file of walk(publicDir)) {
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

await test("AUDIT-HEADERS", "Security headers & CSP frame-src (YouTube/Google Drive embed) lengkap di public/_headers", () => {
  const headers = fs.readFileSync(path.join(ROOT, "public", "_headers"), "utf8");
  assert.ok(headers.includes("X-Content-Type-Options: nosniff"));
  assert.ok(headers.includes("X-Frame-Options: DENY"));
  assert.ok(headers.includes("frame-ancestors 'none'"));
  assert.ok(headers.includes("frame-src"));
  assert.ok(headers.includes("https://drive.google.com"));
  assert.ok(!fs.existsSync(path.join(ROOT, "public", "_redirects")));
});

await test("AUDIT-ZERO-STORAGE", "0 Storage Supabase di functions/api/download.js & RLS aktif di 003_gdrive_zero_storage.sql", () => {
  const dlSrc = fs.readFileSync(path.join(ROOT, "functions", "api", "download.js"), "utf8");
  const sql3 = fs.readFileSync(path.join(ROOT, "supabase", "migrations", "003_gdrive_zero_storage.sql"), "utf8");
  assert.ok(!dlSrc.includes("/storage/v1/"), "download.js tidak boleh memakai Supabase Storage!");
  assert.ok(dlSrc.includes("member_bundles"));
  assert.ok(sql3.includes("CREATE TABLE IF NOT EXISTS public.member_bundles"));
  assert.ok(sql3.includes("FORCE ROW LEVEL SECURITY"));
});

await test("AUDIT-UI-V3", "Presetor.id Coral Wave, Satuan Prompt 1&2, Member 3 Prompt + Menu Unduh Skill, 4 langkah, Logo Google, zero em dash", () => {
  const tokens = fs.readFileSync(path.join(ROOT, "public", "css", "tokens.css"), "utf8");
  const indexHtml = fs.readFileSync(path.join(ROOT, "public", "index.html"), "utf8");
  const vaultHtml = fs.readFileSync(path.join(ROOT, "public", "vault.html"), "utf8");
  const homeJs = fs.readFileSync(path.join(ROOT, "public", "js", "home.js"), "utf8");
  const vaultJs = fs.readFileSync(path.join(ROOT, "public", "js", "vault.js"), "utf8");
  const configJs = fs.readFileSync(path.join(ROOT, "public", "js", "config.js"), "utf8");

  assert.ok(indexHtml.includes("Presetor.id") && vaultHtml.includes("Presetor.id"));
  assert.ok(!indexHtml.includes("PresetorLab") && !vaultHtml.includes("PresetorLab"));

  assert.ok(indexHtml.includes('data-theme="light"') && vaultHtml.includes('data-theme="light"'));
  assert.ok(tokens.includes("#fcedd8") && tokens.includes("#ffd464") && tokens.includes("#ff5e5e") && tokens.includes("#e23c64") && tokens.includes("#b0183d"));

  for (const [name, content] of [
    ["index.html", indexHtml],
    ["vault.html", vaultHtml],
    ["home.js", homeJs],
    ["vault.js", vaultJs],
    ["config.js", configJs],
  ]) {
    assert.ok(!content.includes("\u2014"), `Em dash terdeteksi di ${name}`);
  }

  for (const [name, html] of [["index.html", indexHtml], ["vault.html", vaultHtml]]) {
    const idx01 = html.indexOf("Unduh skill");
    const idx02 = html.indexOf("Kirim skill ke AI kalian");
    const idx03 = html.indexOf("Ceritakan ide videomu");
    const idx04 = html.indexOf("Jawab pertanyaan dari AI");
    assert.ok(idx01 > -1 && idx02 > idx01 && idx03 > idx02 && idx04 > idx03, `Urutan 4 langkah salah di ${name}`);
    assert.ok(html.includes('class="google-icon"') && html.includes("#4285F4") && html.includes("#EA4335"), `Logo Google SVG kurang di ${name}`);
  }

  assert.ok(indexHtml.includes('id="hero-fanned-deck"'));
  assert.ok(indexHtml.includes('id="preview-prompt-tab-1"') && indexHtml.includes('id="preview-prompt-tab-2"'));
  assert.ok(vaultHtml.includes('data-vault-menu="download"'));
  assert.ok(vaultHtml.includes('id="vault-bundle-grid"'));
  assert.ok(vaultHtml.includes('data-member-ptab="3"'));
  assert.ok(vaultHtml.includes("KEUNGGULAN MEMBER"));
  assert.ok(!/kenaikan harga|harga naik|remotion|SKILL\.md|Beli \.zip/i.test(indexHtml), "Copy terlarang di index.html");
  assert.ok(!vaultHtml.includes("vault-dev-bar") && !vaultHtml.includes("RLS 0 BARIS"));
});

console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);
