/**
 * Presetor.id: Member Area Controller (/vault)
 * Per-category unlock (Alight Motion, Animasi 2D, Motion Graphics, Bonus + Favoritku),
 * live search, smart upgrade banner, Racik Prompt interaktif, dan Signed URL download.
 * Zero innerHTML (XSS-safe DOM creation).
 */

import {
  STYLE_CATEGORIES,
  SKILL_CATALOG,
  getCategoryById,
  getPackageBySlug,
  formatIdr,
  isPlaceholderCheckoutUrl,
} from "./config.js";
import { buildPortraitPoster } from "./artwork.js";
import {
  PROMPT_RATIOS,
  PROMPT_TEMPOS,
  PROMPT_DURATIONS,
  buildPrompt,
} from "./prompt-builder.js";
import { initThemeToggle } from "./theme.js";
import {
  captureSessionFromUrlHash,
  getStoredSession,
  clearStoredSession,
  fetchVerifiedUser,
  fetchMemberEntitlement,
  requestSignedZipDownload,
  isSupabaseConfigured,
  startGoogleOAuth,
} from "./supabase-client.js";

const FAV_STORAGE_KEY = "presetorlab_favorites";

const state = {
  viewMode: "loading",
  activeSection: "gaya",
  activeCategory: "alight-motion",
  searchQuery: "",
  userEmail: "",
  accessToken: "",
  hasAllAccess: false,
  unlockedCategories: new Set(),
  activePackages: [],
  selectedSkill: SKILL_CATALOG[0],
  favorites: new Set(),
  serverAssetsByPackId: new Map(),
  promptRatio: "9:16",
  promptTempo: "punchy",
  promptDuration: "15s",
  promptTopic: "",
};

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === "string") el.textContent = text;
  return el;
}

function createStarIconSvg(filled) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", "15");
  svg.setAttribute("height", "15");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", filled ? "currentColor" : "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const poly = document.createElementNS(svgNS, "polygon");
  poly.setAttribute(
    "points",
    "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
  );
  svg.appendChild(poly);
  return svg;
}

function loadFavorites() {
  try {
    const raw = window.localStorage.getItem(FAV_STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    if (Array.isArray(arr)) state.favorites = new Set(arr);
  } catch {
    state.favorites = new Set();
  }
}

function toggleFavorite(packId) {
  if (state.favorites.has(packId)) state.favorites.delete(packId);
  else state.favorites.add(packId);
  try {
    window.localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify([...state.favorites]));
  } catch {
    // Abaikan jika localStorage dibatasi
  }
  renderVaultWorkspace();
}

function openModalById(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  modal.querySelector("[data-modal-close]")?.focus();
}

function closeAllModals() {
  document.querySelectorAll(".modal-backdrop").forEach((m) => {
    m.hidden = true;
  });
  document.body.style.overflow = "";
}

function openUpgradeCheckout(packageSlug) {
  const pkg = getPackageBySlug(packageSlug);
  if (!pkg) return;

  if (!isPlaceholderCheckoutUrl(pkg.lynkCheckoutUrl)) {
    window.open(pkg.lynkCheckoutUrl, "_blank", "noopener,noreferrer");
    return;
  }

  const titleEl = document.getElementById("vault-checkout-title");
  const priceEl = document.getElementById("vault-checkout-price");
  const urlEl = document.getElementById("vault-checkout-url");
  if (titleEl) titleEl.textContent = pkg.name;
  if (priceEl) priceEl.textContent = formatIdr(pkg.priceIdr);
  if (urlEl) urlEl.textContent = pkg.lynkCheckoutUrl;
  openModalById("modal-vault-checkout");
}

function setActiveSection(section) {
  state.activeSection = section;
  document.querySelectorAll("[data-vault-menu]").forEach((btn) => {
    const active = btn.getAttribute("data-vault-menu") === section;
    btn.classList.toggle("is-active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
  renderVaultWorkspace();
}

function setActiveCategory(category) {
  state.activeSection = "gaya";
  state.activeCategory = category;
  document.querySelectorAll("[data-vault-menu]").forEach((btn) => {
    const active = btn.getAttribute("data-vault-menu") === "gaya";
    btn.classList.toggle("is-active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
  document.querySelectorAll("[data-vault-tab]").forEach((tab) => {
    const active = tab.getAttribute("data-vault-tab") === category;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });
  renderVaultWorkspace();
}

function renderPromptBuilder() {
  const ratioWrap = document.getElementById("vault-ratio-chips");
  const tempoWrap = document.getElementById("vault-tempo-chips");
  const durWrap = document.getElementById("vault-duration-chips");
  const outputEl = document.getElementById("vault-prompt-output");

  const renderGroup = (wrap, options, activeVal, onSelect) => {
    if (!wrap) return;
    wrap.textContent = "";
    options.forEach((opt) => {
      const active = opt.id === activeVal;
      const chip = createEl("button", active ? "choice-chip is-active" : "choice-chip", opt.label);
      chip.type = "button";
      chip.setAttribute("aria-pressed", active ? "true" : "false");
      chip.addEventListener("click", () => {
        onSelect(opt.id);
        renderPromptBuilder();
      });
      wrap.appendChild(chip);
    });
  };

  renderGroup(ratioWrap, PROMPT_RATIOS, state.promptRatio, (v) => {
    state.promptRatio = v;
  });
  renderGroup(tempoWrap, PROMPT_TEMPOS, state.promptTempo, (v) => {
    state.promptTempo = v;
  });
  renderGroup(durWrap, PROMPT_DURATIONS, state.promptDuration, (v) => {
    state.promptDuration = v;
  });

  if (outputEl) {
    outputEl.textContent = buildPrompt({
      skill: state.selectedSkill,
      ratioId: state.promptRatio,
      tempoId: state.promptTempo,
      durationId: state.promptDuration,
      topic: state.promptTopic,
    });
  }
}

function openStyleModal(skill) {
  state.selectedSkill = skill;
  updateVaultStyleModal();
  renderPromptBuilder();
  openModalById("modal-vault-style");
}

function updateVaultStyleModal() {
  const skill = state.selectedSkill;
  const cat = getCategoryById(skill.category);
  const asset = state.serverAssetsByPackId.get(skill.id);

  const stage = document.getElementById("vault-modal-stage");
  const badgeEl = document.getElementById("vault-modal-badge");
  const selectedLabel = document.getElementById("vault-selected-style");
  const metaEl = document.getElementById("vault-selected-meta");
  const descEl = document.getElementById("vault-selected-desc");
  const changelogOut = document.getElementById("vault-changelog");
  const dlStatus = document.getElementById("vault-download-status");

  if (stage) {
    stage.textContent = "";
    stage.appendChild(buildPortraitPoster(skill, { showPlay: true, allowVideo: true }));
  }

  if (dlStatus) dlStatus.hidden = true;
  if (badgeEl) badgeEl.textContent = cat.name.toUpperCase();
  if (selectedLabel) selectedLabel.textContent = `${skill.code} ${skill.title}`;
  if (metaEl) {
    const fsize = asset?.zip_size_kb || skill.zipSizeKb;
    metaEl.textContent = `9:16 • ${skill.duration} • ${fsize} KB • ${skill.version}`;
  }
  if (descEl) descEl.textContent = skill.summary;
  if (changelogOut) changelogOut.textContent = asset?.changelog || skill.changelog;
}

function renderStateVisibility() {
  const sections = {
    loading: document.getElementById("vault-state-loading"),
    locked: document.getElementById("vault-state-locked"),
    error403: document.getElementById("vault-state-error403"),
    unauthenticated: document.getElementById("vault-state-unauth"),
    unlocked: document.getElementById("vault-state-unlocked"),
  };

  Object.entries(sections).forEach(([key, el]) => {
    if (el) el.hidden = key !== state.viewMode;
  });

  const statusBadge = document.getElementById("sidebar-member-badge");
  const pkgSummary = document.getElementById("sidebar-package-summary");
  const emailEl = document.getElementById("sidebar-user-email");
  const logoutBtn = document.getElementById("vault-logout-btn");

  if (emailEl) emailEl.textContent = state.userEmail || "Belum masuk akun";
  if (logoutBtn) {
    logoutBtn.hidden = state.viewMode === "unauthenticated" || state.viewMode === "loading";
  }
  if (pkgSummary) {
    if (state.viewMode === "unlocked") {
      pkgSummary.textContent =
        state.activePackages.length > 0
          ? state.activePackages.join(" + ")
          : state.hasAllAccess
            ? "Lifetime All-Access"
            : "Paket Alight Motion";
    } else if (state.viewMode === "locked") {
      pkgSummary.textContent = "Belum memiliki paket aktif";
    } else {
      pkgSummary.textContent = "Menunggu verifikasi Google";
    }
  }

  if (statusBadge) {
    if (state.viewMode === "unlocked") {
      if (state.hasAllAccess) {
        statusBadge.className = "badge-espresso";
        statusBadge.textContent = "ALL-ACCESS + BONUS";
      } else {
        statusBadge.className = "badge-teal";
        statusBadge.textContent = "MEMBER KATEGORI AKTIF";
      }
    } else if (state.viewMode === "locked") {
      statusBadge.className = "badge-danger";
      statusBadge.textContent = "BELUM MEMBER";
    } else if (state.viewMode === "error403") {
      statusBadge.className = "badge-danger";
      statusBadge.textContent = "AKSES TERBATAS";
    } else {
      statusBadge.className = "badge-neutral";
      statusBadge.textContent = "MEMERIKSA SESI...";
    }
  }
}

function renderUpgradeBanner() {
  const banner = document.getElementById("vault-upgrade-banner");
  const kicker = document.getElementById("vault-banner-kicker");
  const title = document.getElementById("vault-banner-title");
  const desc = document.getElementById("vault-banner-desc");
  const cta = document.getElementById("vault-banner-cta");
  if (!banner) return;

  if (state.activeCategory === "favorites") {
    banner.hidden = true;
    return;
  }

  const cat = getCategoryById(state.activeCategory);
  const isUnlocked = state.unlockedCategories.has(cat.id);
  const allAccessPkg = getPackageBySlug("paket-all-access");

  if (!isUnlocked) {
    banner.hidden = false;
    banner.className = "vault-upgrade-banner";
    if (kicker) {
      kicker.textContent =
        cat.id === "bonus" ? "KHUSUS LIFETIME ALL-ACCESS" : "KATEGORI BELUM TERBUKA DI PAKETMU";
    }
    if (title) {
      title.textContent =
        cat.id === "bonus"
          ? "Kategori Bonus eksklusif untuk member Lifetime All-Access"
          : `Paket aktifmu belum mencakup kategori ${cat.name}`;
    }
    if (desc) {
      desc.textContent =
        cat.status === "coming_soon"
          ? `Kategori ${cat.name} sedang disiapkan. Upgrade ke Lifetime All-Access (${formatIdr(allAccessPkg.priceIdr)}) agar otomatis terbuka saat rilis plus dapat Bonus.`
          : `Upgrade ke Lifetime All-Access (${formatIdr(allAccessPkg.priceIdr)}) untuk membuka ${cat.name} beserta seluruh kategori dan Bonus.`;
    }
    if (cta) {
      cta.hidden = false;
      cta.textContent = `Upgrade All-Access ${formatIdr(allAccessPkg.priceIdr)}`;
      cta.onclick = () => openUpgradeCheckout("paket-all-access");
    }
    return;
  }

  if (cat.status === "coming_soon") {
    banner.hidden = false;
    banner.className = "vault-upgrade-banner vault-upgrade-banner--info";
    if (kicker) kicker.textContent = "SUDAH TERCAKUP DI PAKETMU";
    if (title) title.textContent = `Kategori ${cat.name} sedang diproduksi`;
    if (desc) {
      desc.textContent =
        "Paket Lifetime kamu sudah mencakup kategori ini. Begitu gaya baru dirilis, tombol Pakai gaya ini dan Unduh Skill otomatis aktif tanpa bayar lagi.";
    }
    if (cta) cta.hidden = true;
    return;
  }

  banner.hidden = true;
}

function renderVaultWorkspace() {
  const gayaSec = document.getElementById("vault-gaya-section");
  const guideSec = document.getElementById("vault-guide-section");
  const grid = document.getElementById("vault-style-grid");
  const countBadge = document.getElementById("vault-skill-count");
  const descEl = document.getElementById("vault-category-desc");
  const favCount = document.getElementById("vault-count-fav");
  if (!grid) return;

  // Update category tab counts & lock tags
  STYLE_CATEGORIES.forEach((cat) => {
    const catItems = SKILL_CATALOG.filter((s) => s.category === cat.id);
    const countNode = document.getElementById(`vault-count-${cat.id}`);
    const lockNode = document.getElementById(`vault-lock-${cat.id}`);
    if (countNode) countNode.textContent = String(catItems.length);
    if (lockNode) {
      lockNode.hidden = state.unlockedCategories.has(cat.id);
    }
  });

  if (favCount) favCount.textContent = String(state.favorites.size);

  const unlockedAvailableCount = SKILL_CATALOG.filter(
    (s) => s.status === "available" && state.unlockedCategories.has(s.category)
  ).length;
  if (countBadge) {
    countBadge.textContent = `${unlockedAvailableCount} SKILL SIAP UNDUH`;
  }

  if (gayaSec) gayaSec.hidden = state.activeSection !== "gaya";
  if (guideSec) guideSec.hidden = state.activeSection !== "guide";
  if (state.activeSection !== "gaya") return;

  if (descEl) {
    if (state.activeCategory === "favorites") {
      descEl.textContent = "Daftar gaya yang sudah kamu tandai bintang agar cepat dipakai lagi.";
    } else {
      descEl.textContent = getCategoryById(state.activeCategory).summary;
    }
  }

  renderUpgradeBanner();

  grid.textContent = "";
  const q = state.searchQuery.trim().toLowerCase();
  const list = SKILL_CATALOG.filter((item) => {
    if (state.activeCategory === "favorites") {
      if (!state.favorites.has(item.id)) return false;
    } else if (item.category !== state.activeCategory) {
      return false;
    }
    if (q) {
      const hay = `${item.code} ${item.title} ${item.summary}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (list.length === 0) {
    const empty = createEl("div", "empty-state-box");
    empty.appendChild(
      createEl(
        "p",
        "section-lead",
        state.activeCategory === "favorites" && !q
          ? "Belum ada gaya favorit. Klik ikon bintang pada kartu gaya untuk menandainya."
          : `Tidak ada gaya yang cocok dengan pencarian "${state.searchQuery}".`
      )
    );
    if (q) {
      const resetBtn = createEl("button", "btn btn-outline btn-sm", "Reset pencarian");
      resetBtn.type = "button";
      resetBtn.addEventListener("click", () => {
        state.searchQuery = "";
        const input = document.getElementById("vault-search");
        if (input) input.value = "";
        renderVaultWorkspace();
      });
      empty.appendChild(resetBtn);
    }
    grid.appendChild(empty);
    return;
  }

  list.forEach((skill) => {
    const catUnlocked = state.unlockedCategories.has(skill.category);
    const isAvailable = skill.status === "available";
    const canUse = isAvailable && catUnlocked;
    const isFav = state.favorites.has(skill.id);

    const card = createEl("article", "skill-card");
    const stageWrap = createEl("div", "portrait-stage-wrap");

    const stageTrigger = createEl("button", "portrait-stage portrait-card-trigger");
    stageTrigger.type = "button";
    stageTrigger.disabled = !canUse;
    stageTrigger.setAttribute(
      "aria-label",
      canUse
        ? `Buka Racik Prompt dan unduh ${skill.title}`
        : !catUnlocked
          ? `${skill.title} terkunci, perlu upgrade paket`
          : `${skill.title} segera hadir`
    );

    // Kosongkan pojok kanan atas poster jika ada tombol favorit overlay
    const topRightSpacer = isAvailable
      ? createEl("span", "poster-top-spacer")
      : null;
    if (topRightSpacer) topRightSpacer.setAttribute("aria-hidden", "true");

    stageTrigger.appendChild(
      buildPortraitPoster(skill, {
        showPlay: canUse,
        topRightEl: topRightSpacer,
      })
    );
    if (canUse) {
      stageTrigger.addEventListener("click", () => openStyleModal(skill));
    }
    stageWrap.appendChild(stageTrigger);

    if (isAvailable) {
      const favBtn = createEl("button", isFav ? "fav-btn is-fav" : "fav-btn");
      favBtn.type = "button";
      favBtn.setAttribute("aria-pressed", isFav ? "true" : "false");
      favBtn.setAttribute("aria-label", isFav ? `Hapus ${skill.title} dari Favoritku` : `Simpan ${skill.title} ke Favoritku`);
      favBtn.appendChild(createStarIconSvg(isFav));
      favBtn.addEventListener("click", () => toggleFavorite(skill.id));
      stageWrap.appendChild(favBtn);
    }

    const body = createEl("div", "skill-body");
    const metaRow = createEl("div", "skill-meta-row");
    metaRow.appendChild(createEl("span", "skill-code", skill.code));
    metaRow.appendChild(
      createEl(
        "span",
        canUse ? "badge-teal" : !catUnlocked ? "badge-vermilion" : "badge-neutral",
        canUse ? "Terbuka" : !catUnlocked ? "Terkunci" : "Segera"
      )
    );
    body.appendChild(metaRow);
    body.appendChild(createEl("h3", "skill-name", skill.title));
    body.appendChild(createEl("p", "skill-desc", skill.summary));

    if (canUse) {
      const useBtn = createEl("button", "btn btn-primary btn-sm btn-full", "Pakai gaya ini");
      useBtn.type = "button";
      useBtn.addEventListener("click", () => openStyleModal(skill));
      body.appendChild(useBtn);
    } else if (!catUnlocked) {
      const upgBtn = createEl("button", "btn btn-ink btn-sm btn-full", "Upgrade All-Access");
      upgBtn.type = "button";
      upgBtn.addEventListener("click", () => openUpgradeCheckout("paket-all-access"));
      body.appendChild(upgBtn);
    } else {
      const soonBtn = createEl("button", "btn btn-outline btn-sm btn-full", "Segera Hadir");
      soonBtn.type = "button";
      soonBtn.disabled = true;
      body.appendChild(soonBtn);
    }

    card.appendChild(stageWrap);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

async function handleCopyPrompt() {
  const btn = document.getElementById("vault-copy-prompt");
  const outputEl = document.getElementById("vault-prompt-output");
  if (!btn || !outputEl) return;

  const text = outputEl.textContent || "";
  const originalLabel = "Salin Prompt";
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    }
    btn.textContent = "Tersalin";
    window.setTimeout(() => {
      btn.textContent = originalLabel;
    }, 2000);
  } catch {
    btn.textContent = "Pilih & salin manual";
    window.setTimeout(() => {
      btn.textContent = originalLabel;
    }, 2000);
  }
}

async function handleZipDownload() {
  const btn = document.getElementById("vault-download-btn");
  const statusEl = document.getElementById("vault-download-status");
  if (!btn) return;

  btn.disabled = true;
  const orig = btn.textContent;
  btn.textContent = "Menyiapkan tautan...";

  if (!isSupabaseConfigured()) {
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = `Mode pratinjau lokal: siap mengunduh ${state.selectedSkill.zipFilename} (Signed URL 60 detik di produksi).`;
    }
    btn.disabled = false;
    btn.textContent = orig;
    return;
  }

  try {
    const res = await requestSignedZipDownload(state.selectedSkill.id, state.accessToken);
    if (res?.signedUrl) {
      window.location.assign(res.signedUrl);
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent = `Mengunduh ${res.filename} (tautan aman berlaku ${res.expiresIn} detik).`;
      }
    }
  } catch (err) {
    if (err.status === 403) {
      closeAllModals();
      const errMsg = document.getElementById("vault-error403-msg");
      if (errMsg && err.message) errMsg.textContent = err.message;
      state.viewMode = "error403";
      renderStateVisibility();
    } else if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = err.message || "Gagal mengunduh file skill.";
    }
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
}

function initSidebarAndTabs() {
  document.querySelectorAll("[data-vault-menu]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-vault-menu");
      if (target === "home") {
        window.location.assign("/");
        return;
      }
      setActiveSection(target);
    });
  });

  document.querySelectorAll("[data-vault-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      setActiveCategory(tab.getAttribute("data-vault-tab"));
    });
  });
}

async function bootstrapVault() {
  initThemeToggle();
  loadFavorites();
  initSidebarAndTabs();

  captureSessionFromUrlHash();
  const session = getStoredSession();

  if (!isSupabaseConfigured()) {
    // Mode pratinjau lokal tanpa backend: mendukung simulasi paket via query param (?plan=alight-motion | ?plan=locked | ?plan=unauth)
    const params = new URLSearchParams(window.location.search);
    const plan = params.get("plan") || "all-access";

    if (plan === "unauth") {
      state.userEmail = "";
      state.viewMode = "unauthenticated";
      renderStateVisibility();
      return;
    }

    state.userEmail = "alvin@gmail.com";

    if (plan === "locked") {
      state.hasAllAccess = false;
      state.unlockedCategories = new Set();
      state.activePackages = [];
      state.viewMode = "locked";
      renderStateVisibility();
      return;
    }

    if (plan === "alight-motion") {
      state.hasAllAccess = false;
      state.unlockedCategories = new Set(["alight-motion"]);
      state.activePackages = ["Paket Alight Motion"];
    } else {
      state.hasAllAccess = true;
      state.unlockedCategories = new Set(["alight-motion", "animasi-2d", "motion-graphics", "bonus"]);
      state.activePackages = ["Lifetime All-Access"];
    }

    state.viewMode = "unlocked";
    renderStateVisibility();
    renderVaultWorkspace();
    return;
  }

  if (!session) {
    state.viewMode = "unauthenticated";
    renderStateVisibility();
    return;
  }

  state.accessToken = session.access_token;
  state.viewMode = "loading";
  renderStateVisibility();

  const user = await fetchVerifiedUser(session.access_token);
  if (!user) {
    state.viewMode = "unauthenticated";
    renderStateVisibility();
    return;
  }

  state.userEmail = user.email || "";
  const ent = await fetchMemberEntitlement(session.access_token);
  ent.assets.forEach((a) => state.serverAssetsByPackId.set(a.pack_id, a));

  if (!ent.isMember) {
    state.viewMode = "locked";
    renderStateVisibility();
    return;
  }

  state.hasAllAccess = ent.hasAllAccess;
  state.unlockedCategories = ent.unlockedCategories;
  state.activePackages = ent.activePackages;
  state.viewMode = "unlocked";
  renderStateVisibility();
  renderVaultWorkspace();
}

document.addEventListener("DOMContentLoaded", () => {
  bootstrapVault();

  document.getElementById("vault-search")?.addEventListener("input", (e) => {
    state.searchQuery = e.target.value || "";
    renderVaultWorkspace();
  });

  document.getElementById("vault-prompt-topic")?.addEventListener("input", (e) => {
    state.promptTopic = e.target.value || "";
    renderPromptBuilder();
  });

  document.getElementById("vault-copy-prompt")?.addEventListener("click", handleCopyPrompt);
  document.getElementById("vault-download-btn")?.addEventListener("click", handleZipDownload);

  document.getElementById("vault-retry-download")?.addEventListener("click", () => {
    state.viewMode = "unlocked";
    renderStateVisibility();
    renderVaultWorkspace();
  });

  document.getElementById("vault-logout-btn")?.addEventListener("click", () => {
    clearStoredSession();
    window.location.assign("/");
  });

  document.getElementById("vault-login-btn")?.addEventListener("click", () => {
    if (!isSupabaseConfigured()) {
      window.location.assign(window.location.pathname);
      return;
    }
    startGoogleOAuth("/vault");
  });

  document.querySelectorAll("[data-vault-buy-package]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openUpgradeCheckout(btn.getAttribute("data-vault-buy-package"));
    });
  });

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
});
