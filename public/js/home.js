/**
 * Presetor.id: Home Page Controller
 * Split Studio Preview Monitor + 5-Track Rail, Tabbed 4-Category Stage,
 * Galeri Satuan + Filter/Search, Multi-Package Lynk.id Checkout, Google OAuth.
 * Zero innerHTML (XSS-safe DOM rendering).
 */

import {
  STYLE_CATEGORIES,
  SKILL_CATALOG,
  getCategoryById,
  getPackageBySlug,
  formatIdr,
  getDiscountPercent,
  isPlaceholderCheckoutUrl,
} from "./config.js";
import { buildPortraitPoster } from "./artwork.js";
import { initThemeToggle } from "./theme.js";
import {
  captureSessionFromUrlHash,
  getStoredSession,
  fetchVerifiedUser,
  fetchMemberEntitlement,
  startGoogleOAuth,
  isSupabaseConfigured,
} from "./supabase-client.js";

const heroItems = SKILL_CATALOG.filter((s) => s.featuredInHero);

const state = {
  isMemberActive: false,
  unlockedCategories: new Set(),
  userEmail: "",
  heroIndex: 0,
  activeShowcaseCategory: "alight-motion",
  galleryCategory: "all",
  galleryQuery: "",
};

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === "string") el.textContent = text;
  return el;
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  const closeBtn = modal.querySelector("[data-modal-close]");
  if (closeBtn) closeBtn.focus();
}

function closeAllModals() {
  document.querySelectorAll(".modal-backdrop").forEach((m) => {
    m.hidden = true;
  });
  document.body.style.overflow = "";
}

function handleCheckout(itemTitle, priceIdr, checkoutUrl, isPackage) {
  if (!isPlaceholderCheckoutUrl(checkoutUrl)) {
    window.open(checkoutUrl, "_blank", "noopener,noreferrer");
    return;
  }
  const titleEl = document.getElementById("checkout-preview-title");
  const priceEl = document.getElementById("checkout-preview-price");
  const urlEl = document.getElementById("checkout-preview-url");
  const noteEl = document.getElementById("checkout-preview-note");

  if (titleEl) titleEl.textContent = itemTitle;
  if (priceEl) priceEl.textContent = formatIdr(priceIdr);
  if (urlEl) urlEl.textContent = checkoutUrl || "URL Lynk.id belum diisi di config.js";
  if (noteEl) {
    noteEl.textContent = isPackage
      ? "Gunakan Gmail aktif saat checkout di Lynk.id agar kategori paketmu otomatis terbuka saat login Google di Member Area Presetor.id."
      : "Checkout satuan langsung lewat Lynk.id tanpa perlu login website.";
  }
  openModal("modal-checkout-preview");
}

function handlePackagePurchase(packageSlug) {
  const pkg = getPackageBySlug(packageSlug);
  if (!pkg || pkg.status !== "available") return;
  closeAllModals();
  handleCheckout(pkg.name, pkg.priceIdr, pkg.lynkCheckoutUrl, true);
}

function openVideoPreview(skill) {
  const cat = getCategoryById(skill.category);
  const codeEl = document.getElementById("preview-modal-code");
  const titleEl = document.getElementById("preview-modal-title");
  const metaEl = document.getElementById("preview-modal-meta");
  const descEl = document.getElementById("preview-modal-desc");
  const priceBox = document.getElementById("preview-modal-price-box");
  const origPriceEl = document.getElementById("preview-modal-original-price");
  const discountEl = document.getElementById("preview-modal-discount");
  const priceEl = document.getElementById("preview-modal-price");
  const container = document.getElementById("preview-modal-stage");
  const buyBtn = document.getElementById("preview-modal-buy");

  const isUnlocked = state.unlockedCategories.has(skill.category);
  const discPct = getDiscountPercent(skill.originalPriceIdr, skill.priceIdr);

  if (codeEl) codeEl.textContent = `${skill.code} • ${cat.name}`;
  if (titleEl) titleEl.textContent = skill.title;
  if (metaEl) metaEl.textContent = `9:16 • ${skill.duration} • ${skill.version}`;
  if (descEl) descEl.textContent = skill.summary;

  if (priceBox) priceBox.hidden = skill.status !== "available";
  if (origPriceEl) {
    origPriceEl.textContent = discPct > 0 ? formatIdr(skill.originalPriceIdr) : "";
    origPriceEl.hidden = discPct <= 0;
  }
  if (discountEl) {
    discountEl.textContent = discPct > 0 ? `-${discPct}%` : "";
    discountEl.hidden = discPct <= 0;
  }
  if (priceEl) priceEl.textContent = formatIdr(skill.priceIdr);

  if (container) {
    container.textContent = "";
    container.appendChild(buildPortraitPoster(skill, { showPlay: true, allowVideo: true }));
  }

  if (buyBtn) {
    if (skill.status !== "available") {
      buyBtn.disabled = true;
      buyBtn.textContent = "Segera Hadir";
      buyBtn.onclick = null;
    } else if (isUnlocked) {
      buyBtn.disabled = false;
      buyBtn.textContent = "Sudah Dimiliki (Buka Member Area)";
      buyBtn.onclick = () => window.location.assign("/vault");
    } else {
      buyBtn.disabled = false;
      buyBtn.textContent = `Beli Satuan (${formatIdr(skill.priceIdr)})`;
      buyBtn.onclick = () => {
        closeAllModals();
        handleCheckout(`${skill.code} ${skill.title}`, skill.priceIdr, skill.lynkCheckoutUrl, false);
      };
    }
  }

  openModal("modal-video-preview");
}

/* ==========================================================================
   1. Interactive Studio Preview Monitor + 5-Track Rail
   ========================================================================== */
function renderHeroConsole() {
  const monitorEl = document.getElementById("hero-monitor-stage");
  const railEl = document.getElementById("hero-track-rail");
  const tcEl = document.getElementById("hero-monitor-timecode");
  const titleEl = document.getElementById("hero-monitor-title");
  const priceEl = document.getElementById("hero-monitor-price");
  const openBtn = document.getElementById("hero-open-preview");
  if (!monitorEl || !railEl || heroItems.length === 0) return;

  const activeSkill = heroItems[state.heroIndex];

  monitorEl.textContent = "";
  monitorEl.appendChild(buildPortraitPoster(activeSkill, { showPlay: true }));
  monitorEl.setAttribute("aria-label", `Putar detail gaya ${activeSkill.title}`);
  monitorEl.onclick = () => openVideoPreview(activeSkill);

  if (tcEl) tcEl.textContent = `${activeSkill.code} • ${activeSkill.duration}`;
  if (titleEl) titleEl.textContent = activeSkill.title;
  if (priceEl) priceEl.textContent = `Satuan ${formatIdr(activeSkill.priceIdr)}`;
  if (openBtn) openBtn.onclick = () => openVideoPreview(activeSkill);

  railEl.textContent = "";
  heroItems.forEach((skill, idx) => {
    const active = idx === state.heroIndex;
    const btn = createEl("button", active ? "track-btn is-active" : "track-btn");
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", active ? "true" : "false");

    const left = createEl("span", "", skill.title);
    const code = createEl("span", "track-btn-code", skill.code);
    btn.appendChild(left);
    btn.appendChild(code);

    btn.addEventListener("click", () => {
      state.heroIndex = idx;
      renderHeroConsole();
    });
    railEl.appendChild(btn);
  });
}

/* ==========================================================================
   2. Tabbed Interactive 4-Category Showcase Stage (#kategori)
   ========================================================================== */
function renderCategoryStage() {
  const tabBar = document.getElementById("category-tab-bar");
  const panel = document.getElementById("category-stage-panel");
  if (!tabBar || !panel) return;

  tabBar.textContent = "";
  STYLE_CATEGORIES.forEach((cat, idx) => {
    const active = cat.id === state.activeShowcaseCategory;
    const isBonus = cat.id === "bonus";
    const cls = [
      "cat-tab-btn",
      isBonus ? "cat-tab-btn--bonus" : "",
      active ? "is-active" : "",
    ]
      .filter(Boolean)
      .join(" ");

    const tab = createEl("button", cls);
    tab.type = "button";
    tab.id = `tab-cat-${cat.id}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", active ? "true" : "false");

    const statusText =
      cat.status === "available"
        ? `0${idx + 1} • TERSEDIA`
        : isBonus
          ? `0${idx + 1} • ALL-ACCESS`
          : `0${idx + 1} • SEGERA`;

    tab.appendChild(createEl("span", "cat-tab-num", statusText));
    tab.appendChild(createEl("span", "cat-tab-name", cat.name));

    tab.addEventListener("click", () => {
      state.activeShowcaseCategory = cat.id;
      renderCategoryStage();
    });
    tabBar.appendChild(tab);
  });

  const activeCat = getCategoryById(state.activeShowcaseCategory);
  const items = SKILL_CATALOG.filter((s) => s.category === activeCat.id);
  const pkg = getPackageBySlug(activeCat.packageSlug);
  const allPkg = getPackageBySlug("paket-all-access");
  const isBonus = activeCat.id === "bonus";

  panel.className = isBonus ? "cat-stage-panel cat-stage-panel--espresso" : "cat-stage-panel";
  panel.setAttribute("aria-labelledby", `tab-cat-${activeCat.id}`);
  panel.textContent = "";

  const head = createEl("div", "cat-stage-head");
  const info = createEl("div");

  const statusBadge = createEl(
    "span",
    activeCat.status === "available"
      ? "badge-teal"
      : isBonus
        ? "badge-vermilion"
        : "badge-neutral",
    activeCat.status === "available"
      ? "TERSEDIA SEKARANG"
      : isBonus
        ? "KHUSUS ALL-ACCESS • SEGERA HADIR"
        : "SEGERA HADIR"
  );
  info.appendChild(statusBadge);
  info.appendChild(createEl("h3", "cat-stage-title", activeCat.name));
  info.appendChild(createEl("p", "cat-stage-desc", activeCat.summary));
  info.appendChild(
    createEl(
      "div",
      "cat-stage-meta",
      `${activeCat.tierLabel} • ${
        activeCat.status === "available"
          ? `${items.length} gaya aktif`
          : `${items.length} konsep disiapkan`
      }`
    )
  );
  head.appendChild(info);

  const ctaWrap = createEl("div");
  if (activeCat.status === "available" && pkg) {
    const ctaBtn = createEl(
      "button",
      "btn btn-primary",
      `Ambil ${pkg.name} (${formatIdr(pkg.priceIdr)})`
    );
    ctaBtn.type = "button";
    ctaBtn.addEventListener("click", () => handlePackagePurchase(pkg.slug));
    ctaWrap.appendChild(ctaBtn);
  } else {
    const ctaBtn = createEl(
      "button",
      isBonus ? "btn btn-paper" : "btn btn-ink",
      `Ambil All-Access (${formatIdr(allPkg.priceIdr)})`
    );
    ctaBtn.type = "button";
    ctaBtn.addEventListener("click", () => handlePackagePurchase("paket-all-access"));
    ctaWrap.appendChild(ctaBtn);
  }
  head.appendChild(ctaWrap);
  panel.appendChild(head);

  const strip = createEl(
    "div",
    items.length <= 2 ? "cat-portrait-strip cat-portrait-strip--compact" : "cat-portrait-strip"
  );

  items.forEach((skill) => {
    const thumbBtn = createEl("button", "cat-thumb-btn portrait-card-trigger");
    thumbBtn.type = "button";
    thumbBtn.disabled = skill.status !== "available";
    thumbBtn.setAttribute(
      "aria-label",
      skill.status === "available"
        ? `Lihat preview ${skill.title}`
        : `${skill.title} segera hadir`
    );

    const frame = createEl("div", "cat-thumb-frame");
    frame.appendChild(buildPortraitPoster(skill, { showPlay: skill.status === "available" }));
    thumbBtn.appendChild(frame);

    const caption = createEl("div", "cat-thumb-caption");
    caption.appendChild(createEl("span", "cat-thumb-name", skill.title));
    if (skill.status === "available") {
      caption.appendChild(createEl("span", "mono", formatIdr(skill.priceIdr)));
    }
    thumbBtn.appendChild(caption);

    if (skill.status === "available") {
      thumbBtn.addEventListener("click", () => openVideoPreview(skill));
    }
    strip.appendChild(thumbBtn);
  });

  panel.appendChild(strip);
}

/* ==========================================================================
   3. Galeri Beli Satuan (Category Tabs + Real-time Search)
   ========================================================================== */
function renderGalleryFilters() {
  const tabsEl = document.getElementById("gallery-filter-tabs");
  if (!tabsEl) return;
  tabsEl.textContent = "";

  const filterOptions = [
    { id: "all", label: "Semua Kategori" },
    ...STYLE_CATEGORIES.filter((c) => c.id !== "bonus").map((c) => ({
      id: c.id,
      label: c.status === "available" ? c.name : `${c.name} (Segera)`,
    })),
  ];

  filterOptions.forEach((opt) => {
    const active = state.galleryCategory === opt.id;
    const btn = createEl("button", active ? "filter-tab is-active" : "filter-tab", opt.label);
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", active ? "true" : "false");
    btn.addEventListener("click", () => {
      state.galleryCategory = opt.id;
      renderGalleryFilters();
      renderGalleryGrid();
    });
    tabsEl.appendChild(btn);
  });
}

function renderGalleryGrid() {
  const grid = document.getElementById("catalog-grid");
  if (!grid) return;
  grid.textContent = "";

  const q = state.galleryQuery.trim().toLowerCase();
  const items = SKILL_CATALOG.filter((item) => {
    if (item.category === "bonus") return false;
    if (state.galleryCategory !== "all" && item.category !== state.galleryCategory) return false;
    if (q) {
      const hay = `${item.code} ${item.title} ${item.summary} ${item.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (items.length === 0) {
    const empty = createEl("div", "empty-state-box");
    empty.appendChild(
      createEl(
        "p",
        "section-lead",
        `Tidak ada gaya yang cocok dengan pencarian "${state.galleryQuery}".`
      )
    );
    const resetBtn = createEl("button", "btn btn-outline btn-sm", "Reset pencarian");
    resetBtn.type = "button";
    resetBtn.addEventListener("click", () => {
      state.galleryCategory = "all";
      state.galleryQuery = "";
      const input = document.getElementById("gallery-search");
      if (input) input.value = "";
      renderGalleryFilters();
      renderGalleryGrid();
    });
    empty.appendChild(resetBtn);
    grid.appendChild(empty);
    return;
  }

  items.forEach((skill) => {
    const cat = getCategoryById(skill.category);
    const isUnlocked = state.unlockedCategories.has(skill.category);
    const card = createEl("article", "skill-card");

    const stage = createEl("button", "portrait-stage portrait-card-trigger");
    stage.type = "button";
    stage.disabled = skill.status !== "available";
    stage.setAttribute(
      "aria-label",
      skill.status === "available"
        ? `Putar preview ${skill.code} ${skill.title}`
        : `${skill.title} segera hadir`
    );
    stage.appendChild(buildPortraitPoster(skill, { showPlay: skill.status === "available" }));
    if (skill.status === "available") {
      stage.addEventListener("click", () => openVideoPreview(skill));
    }

    const body = createEl("div", "skill-body");
    const metaRow = createEl("div", "skill-meta-row");
    metaRow.appendChild(createEl("span", "skill-code", `${skill.code} • ${cat.name}`));

    if (skill.status === "available") {
      const priceStack = createEl("div", "price-stack");
      const discPct = getDiscountPercent(skill.originalPriceIdr, skill.priceIdr);
      if (discPct > 0) {
        const strikeRow = createEl("div", "price-strike-row");
        strikeRow.appendChild(createEl("span", "price-original", formatIdr(skill.originalPriceIdr)));
        strikeRow.appendChild(createEl("span", "discount-badge", `-${discPct}%`));
        priceStack.appendChild(strikeRow);
      }
      priceStack.appendChild(createEl("span", "skill-price", formatIdr(skill.priceIdr)));
      metaRow.appendChild(priceStack);
    } else {
      metaRow.appendChild(createEl("span", "badge-neutral", "Segera"));
    }

    body.appendChild(metaRow);
    body.appendChild(createEl("h3", "skill-name", skill.title));
    body.appendChild(createEl("p", "skill-desc", skill.summary));

    if (skill.status !== "available") {
      const soonBtn = createEl("button", "btn btn-outline btn-sm btn-full", "Segera Hadir");
      soonBtn.type = "button";
      soonBtn.disabled = true;
      body.appendChild(soonBtn);
    } else if (isUnlocked) {
      const openVaultBtn = createEl("button", "btn btn-tertiary btn-sm btn-full", "Buka di Member Area");
      openVaultBtn.type = "button";
      openVaultBtn.addEventListener("click", () => window.location.assign("/vault"));
      body.appendChild(openVaultBtn);
    } else {
      const buyBtn = createEl("button", "btn btn-ink btn-sm btn-full", "Beli Satuan");
      buyBtn.type = "button";
      buyBtn.addEventListener("click", () => {
        handleCheckout(`${skill.code} ${skill.title}`, skill.priceIdr, skill.lynkCheckoutUrl, false);
      });
      body.appendChild(buyBtn);
    }

    card.appendChild(stage);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

/* ==========================================================================
   4. FAQ, Mobile Nav Drawer, & Auth State Sync
   ========================================================================== */
function initFaq() {
  document.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      const icon = trigger.querySelector(".mono");
      trigger.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) panel.hidden = expanded;
      if (icon) icon.textContent = expanded ? "+" : "-";
    });
  });
}

function initMobileMenu() {
  const trigger = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-nav-drawer");
  if (!trigger || !drawer) return;

  const setOpen = (open) => {
    drawer.hidden = !open;
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
    trigger.textContent = open ? "Tutup" : "Menu";
  };

  trigger.addEventListener("click", () => {
    setOpen(drawer.hidden);
  });

  drawer.querySelectorAll("a, button").forEach((item) => {
    item.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !drawer.hidden) {
      setOpen(false);
      trigger.focus();
    }
  });
}

async function syncAuthState() {
  captureSessionFromUrlHash();
  const session = getStoredSession();
  if (!session) return;

  const user = await fetchVerifiedUser(session.access_token);
  if (!user) return;

  state.userEmail = user.email || "";
  const ent = await fetchMemberEntitlement(session.access_token);
  state.isMemberActive = ent.isMember;
  state.unlockedCategories = ent.unlockedCategories;

  document.querySelectorAll("[data-auth-trigger]").forEach((btn) => {
    btn.textContent = "Buka Member Area";
  });
  renderGalleryGrid();
}

function initEvents() {
  document.getElementById("gallery-search")?.addEventListener("input", (e) => {
    state.galleryQuery = e.target.value || "";
    renderGalleryGrid();
  });

  document.querySelectorAll("[data-buy-package]").forEach((btn) => {
    btn.addEventListener("click", () => {
      handlePackagePurchase(btn.getAttribute("data-buy-package"));
    });
  });

  document.querySelectorAll("[data-auth-trigger]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (getStoredSession()) {
        window.location.assign("/vault");
      } else {
        openModal("modal-login");
      }
    });
  });

  const googleLoginBtn = document.getElementById("btn-google-oauth");
  if (googleLoginBtn) {
    googleLoginBtn.addEventListener("click", () => {
      const msg = document.getElementById("login-modal-status");
      if (!isSupabaseConfigured()) {
        if (msg) {
          msg.hidden = false;
          msg.textContent = "Mode pratinjau lokal: mengarahkan ke Member Area (/vault)...";
        }
        window.setTimeout(() => window.location.assign("/vault"), 350);
        return;
      }
      startGoogleOAuth("/vault");
    });
  }

  document.querySelectorAll("[data-modal-close]").forEach((btn) => {
    btn.addEventListener("click", closeAllModals);
  });
  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  renderHeroConsole();
  renderCategoryStage();
  renderGalleryFilters();
  renderGalleryGrid();
  initFaq();
  initMobileMenu();
  initEvents();
  syncAuthState();
});
