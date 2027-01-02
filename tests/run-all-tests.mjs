/**
 * Presetor.id: Automated Functional, Lynk.id Official Webhook, Per-Category RLS, Security & Anti-Slop Test Suite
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
  computeSha256Hex,
  computeHmacSha256Hex,
  isValidEmail,
  isValidUUID,
  isValidCategorySlug,
  isSafeGoogleDriveUrl,
  sanitizeStoragePath,
} from "../functions/_lib/security.js";
import { onRequest as lynkWebhook, matchLifetimePacks } from "../functions/api/webhook/lynk.js";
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

const MOCK_LIFETIME_PACKS = [
  {
    id: "99999999-9999-4999-8999-999999999901",
    slug: "paket-alight-motion",
    title: "Lifetime Alight Motion",
    purchase_type: "category_lifetime",
    unlocks_categories: ["alight-motion"],
    lynk_product_id: "g4g4wgopgnk6",
    lynk_checkout_url: "https://lynk.id/yorukai/g4g4wgopgnk6",
  },
  {
    id: "99999999-9999-4999-8999-999999999905",
    slug: "paket-video-editor",
    title: "Lifetime Video Editor",
    purchase_type: "category_lifetime",
    unlocks_categories: ["video-editor"],
    lynk_product_id: "d0m0zn66pj4g",
    lynk_checkout_url: "https://lynk.id/yorukai/d0m0zn66pj4g",
  },
  {
    id: "99999999-9999-4999-8999-999999999999",
    slug: "paket-all-access",
    title: "Lifetime All-Access",
    purchase_type: "all_access_lifetime",
    unlocks_categories: ["alight-motion", "video-editor", "animasi-2d", "animasi-3d", "bonus"],
    lynk_product_id: "3kwk8gnglm2v",
    lynk_checkout_url: "https://lynk.id/yorukai/3kwk8gnglm2v",
  },
];

console.log("=== Presetor.id: Automated Functional, Lynk.id Webhook & UI Audit ===\n");

// ---------------------------------------------------------------------------
// 1. MULTI-CATEGORY, MEMBER BUNDLES & SINGLE-SOURCE CATALOG TESTS
// ---------------------------------------------------------------------------
await test("CATALOG", "5 kategori (Alight Motion, Video Editor, Animasi 2D, Animasi 3D, Bonus) & 5 bundle sinkron", () => {
  const ids = STYLE_CATEGORIES.map((c) => c.id);
  assert.deepEqual(ids, ["alight-motion", "video-editor", "animasi-2d", "animasi-3d", "bonus"]);
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "alight-motion").status, "available");
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "video-editor").status, "available");
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "animasi-2d").status, "coming_soon");
  assert.equal(STYLE_CATEGORIES.find((c) => c.id === "animasi-3d").status, "coming_soon");

  assert.equal(MEMBER_BUNDLES.length, 5);
  const amBundle = getBundleByCategory("alight-motion");
  assert.equal(amBundle.version, "v2.2");
  assert.equal(amBundle.slashCommand, "/presetor-motion");
  assert.equal(amBundle.expiresAt, "2027-02-14");
  assert.ok(amBundle.gdriveDownloadUrl.includes("1D5YTsEN7HsXXGlBDVwOQQCy0TauroN4w"));

  const veBundle = getBundleByCategory("video-editor");
  assert.equal(veBundle.version, "v2.2");
  assert.equal(veBundle.slashCommand, "/presetor-editor");
  assert.equal(veBundle.expiresAt, "2027-02-02");
  assert.ok(veBundle.gdriveDownloadUrl.includes("1pnk4pGcz2C6V85irFin4wk5TYcEnshxD"));
});

await test("CATALOG", "4 Paket Lifetime (Alight Motion 39.400, Video Editor 12.000, Animasi Segera, All-Access 56.750)", () => {
  assert.equal(PACKAGE_CATALOG.length, 4);
  const amPkg = getPackageBySlug("paket-alight-motion");
  const vePkg = getPackageBySlug("paket-video-editor");
  const anmPkg = getPackageBySlug("paket-animasi");
  const allPkg = getPackageBySlug("paket-all-access");

  assert.equal(amPkg.priceIdr, 39400);
  assert.equal(amPkg.originalPriceIdr, 98500);
  assert.equal(amPkg.lynkProductId, "g4g4wgopgnk6");
  assert.equal(getDiscountPercent(amPkg.originalPriceIdr, amPkg.priceIdr), 60);

  assert.equal(vePkg.priceIdr, 12000);
  assert.equal(vePkg.originalPriceIdr, 15000);
  assert.equal(vePkg.status, "available");
  assert.equal(vePkg.lynkProductId, "d0m0zn66pj4g");
  assert.equal(getDiscountPercent(vePkg.originalPriceIdr, vePkg.priceIdr), 20);

  assert.equal(anmPkg.status, "coming_soon");
  assert.deepEqual(anmPkg.unlocksCategories, ["animasi-2d", "animasi-3d"]);

  assert.equal(allPkg.priceIdr, 56750);
  assert.equal(allPkg.originalPriceIdr, 113500);
  assert.equal(allPkg.lynkProductId, "3kwk8gnglm2v");
  assert.deepEqual(allPkg.unlocksCategories, [
    "alight-motion",
    "video-editor",
    "animasi-2d",
    "animasi-3d",
    "bonus",
  ]);
  assert.equal(formatIdr(39400), "Rp 39.400");
  assert.equal(formatIdr(12000), "Rp 12.000");
  assert.equal(formatIdr(56750), "Rp 56.750");
});

await test("CATALOG", "10 gaya aktif (9 Alight Motion + 1 Video Editor) dengan YouTube & link Lynk.id HTTPS asli", () => {
  assert.equal(SKILL_CATALOG.length, 10);
  const satuanAll = getSatuanSkillsByCategory("all");
  assert.equal(satuanAll.length, 10);
  assert.equal(getSatuanSkillsByCategory("alight-motion").length, 9);
  assert.equal(getSatuanSkillsByCategory("video-editor").length, 1);

  for (const item of satuanAll) {
    assert.equal(isPlaceholderCheckoutUrl(item.lynkCheckoutUrl), false, `${item.title} wajib link Lynk.id asli`);
    assert.ok(item.lynkCheckoutUrl.startsWith("https://lynk.id/"), `${item.title} wajib HTTPS Lynk.id`);
    assert.ok(extractYouTubeId(item.previewVideoUrl), `${item.title} wajib video YouTube valid`);
    assert.ok(getSafeEmbedUrl(item.previewVideoUrl).includes("youtube-nocookie.com/embed/"));
  }
});

// ---------------------------------------------------------------------------
// 2. AUTO-PROMPT ENGINE (FOTO SAJA, FOTO + IG, VIDEO / TEKS)
// ---------------------------------------------------------------------------
await test("FUNCTIONAL", "Auto-Prompt mendukung Foto Saja, Foto + IG, dan Video / Teks tanpa em dash", () => {
  const amBundle = getBundleByCategory("alight-motion");
  const veBundle = getBundleByCategory("video-editor");

  const mario = SKILL_CATALOG.find((s) => s.styleSlug === "mario");
  const pMario = buildSkillPrompts(mario, amBundle);
  assert.equal(pMario.hasIg, false);
  assert.equal(pMario.slashCommand, "/presetor-motion gaya mario");
  assert.ok(!pMario.satuanDirect.includes("@[nama ig kamu]"));
  assert.ok(pMario.memberDirect.includes("/presetor-motion gaya mario"));

  const sayang = SKILL_CATALOG.find((s) => s.styleSlug === "sayang-istimewa");
  const pSayang = buildSkillPrompts(sayang, amBundle);
  assert.equal(pSayang.hasIg, true);
  assert.ok(pSayang.satuanDirect.includes("@[nama ig kamu]"));
  assert.ok(pSayang.memberCustom.includes("@[nama ig kamu]"));

  const kinetik = SKILL_CATALOG.find((s) => s.styleSlug === "kinetik-video");
  const pKinetik = buildSkillPrompts(kinetik, veBundle);
  assert.equal(pKinetik.slashCommand, "/presetor-editor gaya kinetik-video");
  assert.ok(pKinetik.satuanDirect.includes("video/teks"));
  assert.ok(pKinetik.memberDirect.includes("/presetor-editor gaya kinetik-video"));

  const legacyOut = buildPrompt({ skill: mario, ratioId: "9:16", tempoId: "punchy", durationId: "30s", topic: "Test" });
  assert.ok(legacyOut.includes("9:16"));
  assert.ok(!legacyOut.includes("\u2014"));
});

await test("SECURITY-XSS", "sanitizeTopic membuang tag HTML/XSS, null byte, dan membatasi panjang 140 karakter", () => {
  const dirty = "<script>alert(1)</script>\x00   Promo   " + "A".repeat(200);
  const clean = sanitizeTopic(dirty);
  assert.ok(!clean.includes("<") && !clean.includes(">") && !clean.includes("\x00") && clean.length <= 140);
});

await test("ENTITLEMENT", "resolveUnlockedCategories & hasCategoryEntitlement mendukung video-editor & all-access", () => {
  const veOnlyEnt = [
    {
      id: "ent-ve",
      skill_packs: {
        slug: "paket-video-editor",
        title: "Lifetime Video Editor",
        purchase_type: "category_lifetime",
        unlocks_categories: ["video-editor"],
      },
    },
  ];
  const resolvedVe = resolveUnlockedCategories(veOnlyEnt);
  assert.equal(resolvedVe.hasAllAccess, false);
  assert.equal(resolvedVe.unlockedCategories.has("video-editor"), true);
  assert.equal(resolvedVe.unlockedCategories.has("alight-motion"), false);
  assert.equal(hasCategoryEntitlement(veOnlyEnt, "video-editor"), true);
  assert.equal(hasCategoryEntitlement(veOnlyEnt, "bonus"), false);

  const allEnt = [
    {
      id: "ent-all",
      skill_packs: {
        slug: "paket-all-access",
        title: "Lifetime All-Access",
        purchase_type: "all_access_lifetime",
        unlocks_categories: ["alight-motion", "video-editor", "animasi-2d", "animasi-3d", "bonus"],
      },
    },
  ];
  assert.equal(resolveUnlockedCategories(allEnt).hasAllAccess, true);
  assert.equal(resolveUnlockedCategories(allEnt).unlockedCategories.has("video-editor"), true);
  assert.equal(hasCategoryEntitlement(allEnt, "video-editor"), true);
});

// ---------------------------------------------------------------------------
// 3. SECURITY UTILITY UNIT TESTS
// ---------------------------------------------------------------------------
await test("SECURITY-CRYPTO", "constantTimeEqual & isValidCategorySlug mencakup video-editor", () => {
  assert.equal(constantTimeEqual("secret123", "secret123"), true);
  assert.equal(constantTimeEqual("secret123", "secret124"), false);
  assert.equal(isValidCategorySlug("alight-motion"), true);
  assert.equal(isValidCategorySlug("video-editor"), true);
  assert.equal(isValidCategorySlug("bonus"), true);
  assert.equal(isValidCategorySlug("../etc/passwd"), false);

  assert.equal(isSafeGoogleDriveUrl("https://drive.google.com/file/d/abc123/view"), true);
  assert.equal(isSafeGoogleDriveUrl("https://evil.example.com/drive.google.com"), false);
  assert.equal(sanitizeStoragePath("packs/am-01.zip"), "packs/am-01.zip");
  assert.equal(sanitizeStoragePath("../secret.zip"), null);
  assert.equal(isValidUUID("11111111-1111-4111-8111-111111111101"), true);
  assert.equal(isValidEmail("erlanggasans021@gmail.com"), true);
});

// ---------------------------------------------------------------------------
// 4. WEBHOOK /api/webhook/lynk TESTS (OFFICIAL LYNK.ID + STANDARD FORMAT)
// ---------------------------------------------------------------------------
await test("WEBHOOK-SEC", "Menolak method GET (405), non-JSON (415), unauthorized (401), oversized (413), & JSON rusak (400)", async () => {
  assert.equal((await lynkWebhook({ request: new Request("https://presetorlab.pages.dev/api/webhook/lynk", { method: "GET" }), env: TEST_ENV })).status, 405);
  assert.equal((await lynkWebhook({ request: new Request("https://presetorlab.pages.dev/api/webhook/lynk", { method: "POST", headers: { "content-type": "text/plain" }, body: "hi" }), env: TEST_ENV })).status, 415);
  assert.equal((await lynkWebhook({ request: new Request("https://presetorlab.pages.dev/api/webhook/lynk", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }), env: TEST_ENV })).status, 401);
  assert.equal((await lynkWebhook({ request: new Request("https://presetorlab.pages.dev/api/webhook/lynk", { method: "POST", headers: { "content-type": "application/json", "x-lynk-merchant-key": TEST_ENV.LYNK_MERCHANT_KEY }, body: JSON.stringify({ pad: "x".repeat(70000) }) }), env: TEST_ENV })).status, 413);
  const broken = "{not-json";
  const sig = await computeHmacSha256Hex(TEST_ENV.LYNK_MERCHANT_KEY, broken);
  assert.equal((await lynkWebhook({ request: new Request("https://presetorlab.pages.dev/api/webhook/lynk", { method: "POST", headers: { "content-type": "application/json", "x-lynk-signature": `sha256=${sig}` }, body: broken }), env: TEST_ENV })).status, 400);
});

await test("WEBHOOK-OFFICIAL", "Format resmi Lynk.id (payment.received + SHA256(grandTotal+refId+message_id+key) + items[].title)", async () => {
  const lynkPayload = {
    event: "payment.received",
    data: {
      message_id: "MSG-20270102-001",
      message_data: {
        refId: "LYNK-REF-9901",
        customer: { email: "PembeliBaru@gmail.com", name: "Budi" },
        totals: { grandTotal: 39400 },
        items: [{ title: "Lifetime Alight Motion", qty: 1, price: 39400 }],
      },
    },
  };
  const rawBody = JSON.stringify(lynkPayload);
  const officialSig = await computeSha256Hex(
    `39400LYNK-REF-9901MSG-20270102-001${TEST_ENV.LYNK_MERCHANT_KEY}`
  );

  let insertedPayload = null;
  const res = await lynkWebhook({
    request: new Request("https://presetorlab.pages.dev/api/webhook/lynk", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-lynk-signature": officialSig,
      },
      body: rawBody,
    }),
    env: TEST_ENV,
    fetchImpl: async (url, init) => {
      if (url.includes("/rest/v1/skill_packs")) {
        return new Response(JSON.stringify(MOCK_LIFETIME_PACKS), { status: 200 });
      }
      if (url.includes("/rest/v1/entitlements")) {
        insertedPayload = JSON.parse(init.body);
        return new Response("", { status: 201 });
      }
      return new Response("Not found", { status: 404 });
    },
  });

  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.granted, true);
  assert.equal(data.package_slug, "paket-alight-motion");
  assert.deepEqual(data.unlocks_categories, ["alight-motion"]);
  assert.equal(insertedPayload.user_email, "pembelibaru@gmail.com");
  assert.equal(insertedPayload.lynk_order_id, "LYNK-REF-9901");
});

await test("WEBHOOK-FLOW", "Mengabaikan satuan (Mario 3D / Kinetik Video) & menerima slug Lynk.id (d0m0zn66pj4g / 3kwk8gnglm2v)", async () => {
  assert.equal(
    matchLifetimePacks(MOCK_LIFETIME_PACKS, { titles: ["Mario 3D"], productIds: ["odwdqyj2pqne"] }).length,
    0
  );
  assert.equal(
    matchLifetimePacks(MOCK_LIFETIME_PACKS, { titles: ["Kinetik Video"], productIds: ["enknqkxn6163"] }).length,
    0
  );
  const veMatch = matchLifetimePacks(MOCK_LIFETIME_PACKS, { productIds: ["d0m0zn66pj4g"] });
  assert.equal(veMatch.length, 1);
  assert.equal(veMatch[0].slug, "paket-video-editor");

  const allMatch = matchLifetimePacks(MOCK_LIFETIME_PACKS, { titles: ["Paket Lifetime All-Access"] });
  assert.equal(allMatch.length, 1);
  assert.equal(allMatch[0].slug, "paket-all-access");

  const testBody = JSON.stringify({ event: "test" });
  const testSig = await computeHmacSha256Hex(TEST_ENV.LYNK_MERCHANT_KEY, testBody);
  const testRes = await lynkWebhook({
    request: new Request("https://presetorlab.pages.dev/api/webhook/lynk", {
      method: "POST",
      headers: { "content-type": "application/json", "x-lynk-signature": testSig },
      body: testBody,
    }),
    env: TEST_ENV,
  });
  assert.equal(testRes.status, 200);
  assert.equal((await testRes.json()).reason, "webhook_test_ping");
});

// ---------------------------------------------------------------------------
// 5. DOWNLOAD /api/download — ZERO SUPABASE STORAGE + GOOGLE DRIVE TESTS
// ---------------------------------------------------------------------------
await test("DOWNLOAD-GDRIVE", "Member Video Editor & Developer All-Access menerima tautan unduhan tanpa Supabase Storage", async () => {
  let calledStorage = false;
  const res = await downloadBundle({
    request: new Request("https://presetorlab.pages.dev/api/download", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer ve_jwt" },
      body: JSON.stringify({ category_slug: "video-editor" }),
    }),
    env: TEST_ENV,
    fetchImpl: async (url) => {
      if (url.includes("/storage/v1/")) calledStorage = true;
      if (url.includes("/auth/v1/user")) return new Response(JSON.stringify({ email: "member@gmail.com" }), { status: 200 });
      if (url.includes("/rest/v1/entitlements")) {
        return new Response(
          JSON.stringify([{ id: "e1", status: "active", skill_packs: { purchase_type: "category_lifetime", unlocks_categories: ["video-editor"] } }]),
          { status: 200 }
        );
      }
      if (url.includes("/rest/v1/member_bundles")) {
        return new Response(
          JSON.stringify([
            {
              category_slug: "video-editor",
              bundle_name: "Skill Video Editor",
              version: "v2.2",
              slash_command: "/presetor-editor",
              expires_at: "2027-02-02",
              gdrive_download_url: "https://drive.google.com/file/d/1pnk4pGcz2C6V85irFin4wk5TYcEnshxD/view?usp=drive_link",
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
  assert.equal(calledStorage, false);
  assert.equal(data.version, "v2.2");
  assert.ok(data.downloadUrl.includes("1pnk4pGcz2C6V85irFin4wk5TYcEnshxD"));
});

// ---------------------------------------------------------------------------
// 6. STATIC SECURITY & ALL 6 WORD-DOC REVISIONS + TAB TITLE AUDIT
// ---------------------------------------------------------------------------
await test("AUDIT-SECRETS-XSS", "Zero secret keys di public/ & zero unsafe DOM sinks di public/js/", () => {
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
  const jsDir = path.join(ROOT, "public", "js");
  for (const name of fs.readdirSync(jsDir)) {
    const content = fs.readFileSync(path.join(jsDir, name), "utf8");
    assert.ok(!/\.innerHTML\s*=|\.outerHTML\s*=|document\.write\s*\(|\beval\s*\(|new Function\s*\(/i.test(content), `Unsafe sink di ${name}`);
  }
});

await test("AUDIT-REVISIONS", "Judul tab Presetor.id, zero Google Drive/GDrive di UI, clean gallery, 4 paket, sticky sidebar, zero em dash", () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, "public", "index.html"), "utf8");
  const vaultHtml = fs.readFileSync(path.join(ROOT, "public", "vault.html"), "utf8");
  const homeJs = fs.readFileSync(path.join(ROOT, "public", "js", "home.js"), "utf8");
  const vaultJs = fs.readFileSync(path.join(ROOT, "public", "js", "vault.js"), "utf8");
  const configJs = fs.readFileSync(path.join(ROOT, "public", "js", "config.js"), "utf8");
  const stylesCss = fs.readFileSync(path.join(ROOT, "public", "css", "styles.css"), "utf8");

  // Browser tab titles
  assert.ok(indexHtml.includes("<title>Presetor.id</title>"), "Tab title index.html harus Presetor.id");
  assert.ok(vaultHtml.includes("<title>Presetor.id</title>"), "Tab title vault.html harus Presetor.id");

  // Zero Google Drive / GDrive visible copy
  for (const [name, content] of [
    ["index.html", indexHtml],
    ["vault.html", vaultHtml],
    ["home.js", homeJs],
    ["vault.js", vaultJs],
  ]) {
    assert.ok(!/google drive|\bgdrive\b/i.test(content), `Teks Google Drive/GDrive terdeteksi di ${name}`);
    assert.ok(!content.includes("\u2014"), `Em dash terdeteksi di ${name}`);
    assert.ok(!/antigravity|claude code/i.test(content), `Nama tool AI terdeteksi di ${name}`);
  }
  assert.ok(!configJs.includes("\u2014"), "Em dash terdeteksi di config.js");

  // Rev 1: No deck-pills or deck-active-title below hero deck
  assert.ok(!indexHtml.includes('id="deck-pills"'));
  assert.ok(!indexHtml.includes('id="deck-active-title"'));
  assert.ok(indexHtml.includes('id="deck-prev"') && indexHtml.includes('id="deck-next"'));

  // Rev 2 & 4: Clean portrait cards (gallery-card-trigger, no inline prompt box on card, no Racik)
  assert.ok(homeJs.includes("skill-card--gallery"));
  assert.ok(vaultJs.includes("skill-card--gallery"));
  assert.ok(!vaultHtml.includes("Katalog Gaya Member"));
  assert.ok(vaultHtml.includes(">Katalog Gaya<"));
  assert.ok(!/racik custom|racik prompt/i.test(vaultHtml + vaultJs));
  assert.ok(!vaultHtml.includes('id="vault-skill-count"'));

  // Rev 3: 3 category packages + All-Access + comparison table without prices in headers
  assert.ok(indexHtml.includes("package-cards-3"));
  assert.ok(indexHtml.includes("Lifetime Video Editor"));
  assert.ok(indexHtml.includes("Rp 39.400") && indexHtml.includes("Rp 12.000") && indexHtml.includes("Rp 56.750"));
  assert.ok(!indexHtml.includes("compare-price-head"));

  // Rev 5: Menu Unduh Skill clean (no SIAP UNDUH, no GAYA TERMASUK, no DAFTAR GAYA)
  assert.ok(!vaultJs.includes("SIAP UNDUH"));
  assert.ok(!vaultJs.includes("GAYA TERMASUK"));
  assert.ok(!vaultJs.includes("DAFTAR GAYA"));

  // Rev 6: Sticky sidebar in CSS
  assert.ok(stylesCss.includes(".vault-sidebar {\n  position: sticky;") || stylesCss.includes(".vault-sidebar {\r\n  position: sticky;"));
});

console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);
