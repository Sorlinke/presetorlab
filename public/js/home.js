/**
 * Presetor.id: Home Page Controller
 * - Hero perkenalan + 3-Card Fanned Deck interaktif
 * - Katalog Terpadu (#katalog): pilih kategori, banner Lifetime kategori tersebut,
 *   kartu split (video 9:16 kiri + Prompt 1/2 kanan), & tombol "Lihat Selengkapnya" saat gaya > 4
 * - Clean UI tanpa badge kode AM-01 atau "Foto Saja" yang repetitif.
 * Zero innerHTML (XSS-safe DOM rendering).
 */

import {
  STYLE_CATEGORIES,
  SKILL_CATALOG,
  getCategoryById,
  getBundleByCategory,
  getPackageBySlug,
  formatIdr,
  getDiscountPercent,
  isPlaceholderCheckoutUrl,
} from "./config.js";
import { buildPortraitPoster } from "./artwork.js";
import { buildSkillPrompts } from "./prompt-builder.js";
import { initThemeToggle } from "./theme.js";
import {
  captureSessionFromUrlHash,
  getStoredSession,
  fetchVerifiedUser,
  fetchMemberEntitlement,
  startGoogleOAuth,
  isSupabaseConfigured,
} from "./supabase-client.js";

const CATALOG_INITIAL_LIMIT = 4;
const heroItems = SKILL_CATALOG.filter((s) => s.featuredInHero);

const state = {
  isMemberActive: false,
  unlockedCategories: new Set(),
  userEmail: "",
  heroIndex: 0,
  galleryCategory: "alight-motion",
  galleryQuery: "",
  catalogExpanded: false,
  previewModalSkill: heroItems[0] || SKILL_CATALOG[0],
  previewModalPromptTab: 1,
};

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === "string") el.textContent = text;
  return el;
}

async function copyTextWithFeedback(text, btn) {
  const original = btn.textContent;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    }
    btn.textContent = "Tersalin";
    window.setTimeout(() => {
      btn.textContent = original;
    }, 2000);
  } catch {
    btn.textContent = "Salin manual";
    window.setTimeout(() => {
      btn.textContent = original;
    }, 2000);
  }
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
      ? "Gunakan Gmail aktif saat checkout di Lynk.id agar paket Member dan link Google Drive di Menu Unduh Skill otomatis terbuka saat login Google."
      : "Checkout satuan lewat Lynk.id tanpa perlu login website. Setelah bayar, link Google Drive file satuan dikirim ke email kamu.";
  }
  openModal("modal-checkout-preview");
}

function handlePackagePurchase(packageSlug) {
  const pkg = getPackageBySlug(packageSlug);
  if (!pkg || pkg.status !== "available") return;
  closeAllModals();
  handleCheckout(pkg.name, pkg.priceIdr, pkg.lynkCheckoutUrl, true);
}

function updatePreviewModalPrompt() {
  const skill = state.previewModalSkill;
  const bundle = getBundleByCategory(skill.category);
  const prompts = buildSkillPrompts(skill, bundle);
  const textEl = document.getElementById("preview-prompt-text");
  const tab1 = document.getElementById("preview-prompt-tab-1");
  const tab2 = document.getElementById("preview-prompt-tab-2");
  const copyBtn = document.getElementById("preview-prompt-copy");

  const activeText = state.previewModalPromptTab === 2 ? prompts.satuanAskFirst : prompts.satuanDirect;
  if (textEl) textEl.textContent = activeText;
  if (tab1) {
    tab1.classList.toggle("is-active", state.previewModalPromptTab === 1);
    tab1.setAttribute("aria-selected", state.previewModalPromptTab === 1 ? "true" : "false");
  }
  if (tab2) {
    tab2.classList.toggle("is-active", state.previewModalPromptTab === 2);
    tab2.setAttribute("aria-selected", state.previewModalPromptTab === 2 ? "true" : "false");
  }
  if (copyBtn) {
    copyBtn.onclick = () => copyTextWithFeedback(activeText, copyBtn);
  }
}

function openVideoPreview(skill) {
  state.previewModalSkill = skill;
  state.previewModalPromptTab = 1;

  const cat = getCategoryById(skill.category);
  const catEl = document.getElementById("preview-modal-category");
  const versionEl = document.getElementById("preview-modal-version");
  const titleEl = document.getElementById("preview-modal-title");
  const metaEl = document.getElementById("preview-modal-meta");
  const descEl = document.getElementById("preview-modal-desc");
  const promptBox = document.getElementById("preview-modal-prompt-box");
  const priceBox = document.getElementById("preview-modal-price-box");
  const origPriceEl = document.getElementById("preview-modal-original-price");
  const discountEl = document.getElementById("preview-modal-discount");
  const priceEl = document.getElementById("preview-modal-price");
  const container = document.getElementById("preview-modal-stage");
  const buyBtn = document.getElementById("preview-modal-buy");

  const isUnlocked = state.unlockedCategories.has(skill.category);
  const discPct = getDiscountPercent(skill.originalPriceIdr, skill.priceIdr);

  if (catEl) catEl.textContent = cat.name;
  if (versionEl) versionEl.textContent = skill.version || "v1.0";
  if (titleEl) titleEl.textContent = skill.title;
  if (metaEl) metaEl.textContent = `Portrait 9:16 • Satuan Google Drive`;
  if (descEl) descEl.textContent = skill.summary;

  if (promptBox) promptBox.hidden = skill.status !== "available";
  if (skill.status === "available") updatePreviewModalPrompt();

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
      buyBtn.textContent = "Sudah Member (Buka Menu Unduh Skill)";
      buyBtn.onclick = () => window.location.assign("/vault");
    } else {
      buyBtn.disabled = false;
      buyBtn.textContent = `Beli Satuan (${formatIdr(skill.priceIdr)})`;
      buyBtn.onclick = () => {
        closeAllModals();
        handleCheckout(skill.title, skill.priceIdr, skill.lynkCheckoutUrl, false);
      };
    }
  }

  openModal("modal-video-preview");
}

/* ==========================================================================
   1. Interactive Fanned Hero Deck
   ========================================================================== */
function getDeckOffset(index, activeIndex, total) {
  let diff = index - activeIndex;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

function renderHeroDeck() {
  const deckEl = document.getElementById("hero-fanned-deck");
  const pillsEl = document.getElementById("deck-pills");
  const titleEl = document.getElementById("deck-active-title");
  const priceEl = document.getElementById("deck-active-price");
  const openBtn = document.getElementById("deck-open-preview");
  if (!deckEl || heroItems.length === 0) return;

  const activeSkill = heroItems[state.heroIndex];

  if (deckEl.children.length === 0) {
    heroItems.forEach((skill, idx) => {
      const cardBtn = createEl("button", "deck-card");
      cardBtn.type = "button";
      cardBtn.dataset.deckIdx = String(idx);
      cardBtn.setAttribute("aria-label", `Pilih contoh gaya ${skill.title}`);
      cardBtn.appendChild(
        buildPortraitPoster(skill, { showPlay: true, isHeroPrimary: idx === 0 })
      );
      cardBtn.addEventListener("click", () => {
        if (state.heroIndex === idx) {
          openVideoPreview(skill);
        } else {
          state.heroIndex = idx;
          renderHeroDeck();
        }
      });
      deckEl.appendChild(cardBtn);
    });
  }

  Array.from(deckEl.children).forEach((node, idx) => {
    const offset = getDeckOffset(idx, state.heroIndex, heroItems.length);
    node.setAttribute("data-offset", String(offset));
    node.setAttribute("aria-current", offset === 0 ? "true" : "false");
  });

  if (pillsEl) {
    pillsEl.textContent = "";
    heroItems.forEach((skill, idx) => {
      const pill = createEl(
        "button",
        idx === state.heroIndex ? "deck-pill is-active" : "deck-pill",
        skill.title
      );
      pill.type = "button";
      pill.setAttribute("role", "tab");
      pill.setAttribute("aria-selected", idx === state.heroIndex ? "true" : "false");
      pill.addEventListener("click", () => {
        state.heroIndex = idx;
        renderHeroDeck();
      });
      pillsEl.appendChild(pill);
    });
  }

  if (titleEl) titleEl.textContent = activeSkill.title;
  if (priceEl) priceEl.textContent = formatIdr(activeSkill.priceIdr);
  if (openBtn) {
    openBtn.onclick = () => openVideoPreview(activeSkill);
  }
}

/* ==========================================================================
   2. Katalog Terpadu (#katalog): Kategori + Opsi Lifetime Kategori + Satuan
   ========================================================================== */
function renderGalleryFilters() {
  const tabsEl = document.getElementById("gallery-filter-tabs");
  if (!tabsEl) return;
  tabsEl.textContent = "";

  STYLE_CATEGORIES.forEach((cat) => {
    const active = state.galleryCategory === cat.id;
    const label = cat.status === "available" ? cat.name : `${cat.name} (Segera)`;
    const btn = createEl("button", active ? "filter-tab is-active" : "filter-tab", label);
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", active ? "true" : "false");
    btn.addEventListener("click", () => {
      state.galleryCategory = cat.id;
      state.catalogExpanded = false;
      renderGalleryFilters();
      renderCatalogCategoryBanner();
      renderGalleryGrid();
    });
    tabsEl.appendChild(btn);
  });
}

function renderCatalogCategoryBanner() {
  const banner = document.getElementById("katalog-category-banner");
  const searchWrap = document.getElementById("gallery-search-wrap");
  if (!banner) return;

  const cat = getCategoryById(state.galleryCategory);
  const bundle = getBundleByCategory(cat.id);
  const pkg = getPackageBySlug(cat.packageSlug);
  const memberTotal = SKILL_CATALOG.filter(
    (s) => s.category === cat.id && s.status === "available"
  ).length;
  const isBonus = cat.id === "bonus";

  if (searchWrap) searchWrap.hidden = cat.status !== "available";

  banner.className = isBonus
    ? "katalog-cat-banner katalog-cat-banner--berry"
    : "katalog-cat-banner";
  banner.textContent = "";

  const left = createEl("div");
  if (cat.status === "available") {
    left.appendChild(
      createEl(
        "div",
        "katalog-banner-title",
        `${cat.name}: pilih satuan di bawah, atau ambil Lifetime kategori ini (${memberTotal} gaya)`
      )
    );
    left.appendChild(
      createEl(
        "p",
        "katalog-banner-desc",
        `${cat.summary} Paket Lifetime mencakup slash command ${bundle.slashCommand} & update rutin.`
      )
    );
  } else {
    left.appendChild(createEl("div", "katalog-banner-title", `${cat.name} (Segera Hadir)`));
    left.appendChild(createEl("p", "katalog-banner-desc", cat.summary));
  }
  banner.appendChild(left);

  if (cat.status === "available" && pkg) {
    const cta = createEl(
      "button",
      "btn btn-primary btn-pill btn-sm",
      `Ambil ${pkg.name} ${formatIdr(pkg.priceIdr)}`
    );
    cta.type = "button";
    cta.addEventListener("click", () => handlePackagePurchase(pkg.slug));
    banner.appendChild(cta);
  } else {
    const link = createEl("a", isBonus ? "btn btn-sun btn-pill btn-sm" : "btn btn-outline btn-sm", "Lihat Pilihan Paket");
    link.href = "#harga";
    banner.appendChild(link);
  }
}

function buildSatuanPromptWidget(skill, bundle) {
  const prompts = buildSkillPrompts(skill, bundle);
  let activeIdx = 1;

  const box = createEl("div", "satuan-prompt-box");
  const head = createEl("div", "prompt-mini-head");
  const tabs = createEl("div", "prompt-mini-tabs");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", `Preview prompt ${skill.title}`);

  const t1 = createEl("button", "prompt-mini-tab is-active", "Prompt 1");
  t1.type = "button";
  t1.setAttribute("role", "tab");
  t1.setAttribute("aria-selected", "true");

  const t2 = createEl("button", "prompt-mini-tab", "Prompt 2");
  t2.type = "button";
  t2.setAttribute("role", "tab");
  t2.setAttribute("aria-selected", "false");

  const copyBtn = createEl("button", "prompt-copy-mini", "Salin");
  copyBtn.type = "button";
  copyBtn.setAttribute("aria-label", `Salin prompt ${skill.title}`);

  const textEl = createEl("p", "prompt-mini-text", prompts.satuanDirect);

  const sync = () => {
    const current = activeIdx === 2 ? prompts.satuanAskFirst : prompts.satuanDirect;
    textEl.textContent = current;
    t1.classList.toggle("is-active", activeIdx === 1);
    t1.setAttribute("aria-selected", activeIdx === 1 ? "true" : "false");
    t2.classList.toggle("is-active", activeIdx === 2);
    t2.setAttribute("aria-selected", activeIdx === 2 ? "true" : "false");
  };

  t1.addEventListener("click", () => {
    activeIdx = 1;
    sync();
  });
  t2.addEventListener("click", () => {
    activeIdx = 2;
    sync();
  });
  copyBtn.addEventListener("click", () => {
    const current = activeIdx === 2 ? prompts.satuanAskFirst : prompts.satuanDirect;
    copyTextWithFeedback(current, copyBtn);
  });

  tabs.appendChild(t1);
  tabs.appendChild(t2);
  head.appendChild(tabs);
  head.appendChild(copyBtn);
  box.appendChild(head);
  box.appendChild(textEl);
  return box;
}

function renderGalleryGrid() {
  const grid = document.getElementById("catalog-grid");
  const moreWrap = document.getElementById("catalog-more-wrap");
  const moreBtn = document.getElementById("catalog-more-btn");
  if (!grid) return;
  grid.textContent = "";

  const selectedCat = getCategoryById(state.galleryCategory);
  if (selectedCat && selectedCat.status !== "available") {
    if (moreWrap) moreWrap.hidden = true;
    const isBonus = selectedCat.id === "bonus";
    const soon = createEl("div", "soon-stage-notice");
    const info = createEl("div");
    info.appendChild(createEl("span", isBonus ? "badge-sun" : "badge-neutral", "SEGERA HADIR"));
    info.appendChild(createEl("h3", "soon-stage-title", `Kategori ${selectedCat.name} sedang disiapkan.`));
    info.appendChild(
      createEl(
        "p",
        "soon-stage-desc",
        isBonus
          ? "Koleksi Bonus otomatis terbuka untuk pemilik Lifetime All-Access (Rp 45.000) saat dirilis."
          : `Saat dirilis, ${selectedCat.name} masuk ke Lifetime Member Animasi (Rp 20.000) dan otomatis terbuka di Lifetime All-Access (Rp 45.000).`
      )
    );
    soon.appendChild(info);

    const backBtn = createEl("button", "btn btn-outline btn-sm", "Kembali ke Alight Motion");
    backBtn.type = "button";
    backBtn.addEventListener("click", () => {
      state.galleryCategory = "alight-motion";
      renderGalleryFilters();
      renderCatalogCategoryBanner();
      renderGalleryGrid();
    });
    soon.appendChild(backBtn);
    grid.appendChild(soon);
    return;
  }

  const q = state.galleryQuery.trim().toLowerCase();
  const items = SKILL_CATALOG.filter((item) => {
    if (item.category !== state.galleryCategory) return false;
    if (item.status !== "available" || item.satuanAvailable === false) return false;
    if (q) {
      const hay = `${item.title} ${item.summary} ${item.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (items.length === 0) {
    if (moreWrap) moreWrap.hidden = true;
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
      state.galleryQuery = "";
      const input = document.getElementById("gallery-search");
      if (input) input.value = "";
      renderGalleryGrid();
    });
    empty.appendChild(resetBtn);
    grid.appendChild(empty);
    return;
  }

  const hasOverflow = !q && items.length > CATALOG_INITIAL_LIMIT;
  const visibleItems =
    hasOverflow && !state.catalogExpanded ? items.slice(0, CATALOG_INITIAL_LIMIT) : items;

  if (moreWrap && moreBtn) {
    moreWrap.hidden = !hasOverflow;
    if (hasOverflow) {
      const remaining = items.length - CATALOG_INITIAL_LIMIT;
      moreBtn.textContent = state.catalogExpanded
        ? "Tampilkan Lebih Sedikit"
        : `Lihat Selengkapnya (+${remaining} gaya lainnya)`;
    }
  }

  visibleItems.forEach((skill) => {
    const cat = getCategoryById(skill.category);
    const bundle = getBundleByCategory(skill.category);
    const isUnlocked = state.unlockedCategories.has(skill.category);
    const card = createEl("article", "skill-card skill-card--split");

    // Kiri: Video Portrait 9:16 (klik langsung putar YouTube inline di sebelah prompt)
    const stageWrap = createEl("div", "portrait-stage-wrap");
    const stage = createEl("button", "portrait-stage portrait-card-trigger");
    stage.type = "button";
    stage.setAttribute("aria-label", `Putar video ${skill.title}`);
    stage.appendChild(buildPortraitPoster(skill, { showPlay: true }));
    stage.addEventListener("click", () => {
      if (skill.previewVideoUrl && skill.previewVideoUrl.startsWith("https://")) {
        const inlineFrameWrap = createEl("div", "portrait-stage");
        inlineFrameWrap.appendChild(buildPortraitPoster(skill, { allowVideo: true, autoplay: true }));
        stageWrap.replaceChild(inlineFrameWrap, stage);
      } else {
        openVideoPreview(skill);
      }
    });
    stageWrap.appendChild(stage);

    // Kanan: Clean tanpa AM-01 & tanpa Foto Saja + Prompt 1 & 2 di sebelah video
    const body = createEl("div", "skill-body");
    const topStack = createEl("div", "skill-top-stack");

    const metaRow = createEl("div", "skill-meta-row");
    metaRow.appendChild(createEl("span", "skill-code", cat.name));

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
    topStack.appendChild(metaRow);

    topStack.appendChild(createEl("h3", "skill-name", skill.title));
    topStack.appendChild(createEl("p", "skill-desc", skill.summary));
    topStack.appendChild(buildSatuanPromptWidget(skill, bundle));
    body.appendChild(topStack);

    if (isUnlocked) {
      const openVaultBtn = createEl("button", "btn btn-tertiary btn-sm btn-full", "Buka di Menu Unduh Skill");
      openVaultBtn.type = "button";
      openVaultBtn.addEventListener("click", () => window.location.assign("/vault"));
      body.appendChild(openVaultBtn);
    } else {
      const buyBtn = createEl("button", "btn btn-ink btn-sm btn-full", "Beli Satuan");
      buyBtn.type = "button";
      buyBtn.addEventListener("click", () => {
        handleCheckout(skill.title, skill.priceIdr, skill.lynkCheckoutUrl, false);
      });
      body.appendChild(buyBtn);
    }

    card.appendChild(stageWrap);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

/* ==========================================================================
   3. FAQ, Mobile Nav Drawer, & Auth State Sync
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
  const ent = await fetchMemberEntitlement(session.access_token, state.userEmail);
  state.isMemberActive = ent.isMember;
  state.unlockedCategories = ent.unlockedCategories;

  document.querySelectorAll("[data-auth-trigger]").forEach((btn) => {
    btn.textContent = "Buka Member Area";
  });
  renderGalleryGrid();
}

function initEvents() {
  document.getElementById("deck-prev")?.addEventListener("click", () => {
    state.heroIndex = (state.heroIndex - 1 + heroItems.length) % heroItems.length;
    renderHeroDeck();
  });

  document.getElementById("deck-next")?.addEventListener("click", () => {
    state.heroIndex = (state.heroIndex + 1) % heroItems.length;
    renderHeroDeck();
  });

  document.getElementById("preview-prompt-tab-1")?.addEventListener("click", () => {
    state.previewModalPromptTab = 1;
    updatePreviewModalPrompt();
  });

  document.getElementById("preview-prompt-tab-2")?.addEventListener("click", () => {
    state.previewModalPromptTab = 2;
    updatePreviewModalPrompt();
  });

  document.getElementById("gallery-search")?.addEventListener("input", (e) => {
    state.galleryQuery = e.target.value || "";
    renderGalleryGrid();
  });

  document.getElementById("catalog-more-btn")?.addEventListener("click", () => {
    state.catalogExpanded = !state.catalogExpanded;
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
  renderHeroDeck();
  renderGalleryFilters();
  renderCatalogCategoryBanner();
  renderGalleryGrid();
  initFaq();
  initMobileMenu();
  initEvents();
  syncAuthState();
});
