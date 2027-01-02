/**
 * Presetor.id: Member Area Controller (/vault)
 * - Katalog Gaya clean (hanya video portrait 9:16 + bintang favorit + nama gaya; klik kartu buka popup 3 Prompt).
 * - Menu Unduh Skill clean (hanya badge versi, Slash Command, & Batas Aktif EXPIRES_AT).
 * - Sticky left sidebar di desktop.
 * Zero innerHTML (XSS-safe DOM creation).
 */

import {
  STYLE_CATEGORIES,
  MEMBER_BUNDLES,
  SKILL_CATALOG,
  getCategoryById,
  getBundleByCategory,
  getPackageBySlug,
  formatIdr,
  isPlaceholderCheckoutUrl,
} from "./config.js";
import { buildPortraitPoster } from "./artwork.js";
import { buildSkillPrompts } from "./prompt-builder.js";
import { initThemeToggle } from "./theme.js";
import {
  captureSessionFromUrlHash,
  getStoredSession,
  clearStoredSession,
  fetchVerifiedUser,
  fetchMemberEntitlement,
  requestBundleDriveDownload,
  isSupabaseConfigured,
  startGoogleOAuth,
} from "./supabase-client.js";

const FAV_STORAGE_KEY = "presetorlab_favorites";
const VAULT_INITIAL_LIMIT = 4;

const state = {
  viewMode: "loading",
  activeSection: "gaya",
  activeCategory: "alight-motion",
  highlightedBundleCategory: "",
  searchQuery: "",
  vaultExpanded: false,
  userEmail: "",
  accessToken: "",
  isDeveloper: false,
  hasAllAccess: false,
  unlockedCategories: new Set(),
  activePackages: [],
  selectedSkill: SKILL_CATALOG[0],
  favorites: new Set(),
  serverBundlesByCategory: new Map(),
  activeMemberPromptTab: 1,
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
  const stage = document.getElementById("vault-modal-stage");
  if (stage) stage.textContent = "";
  document.body.style.overflow = "";
}

function openInfoModal({ heading, title, priceOrVersion, url, note }) {
  const hEl = document.getElementById("vault-checkout-heading");
  const tEl = document.getElementById("vault-checkout-title");
  const pEl = document.getElementById("vault-checkout-price");
  const uEl = document.getElementById("vault-checkout-url");
  const nEl = document.getElementById("vault-checkout-note");

  if (hEl) hEl.textContent = heading;
  if (tEl) tEl.textContent = title;
  if (pEl) pEl.textContent = priceOrVersion;
  if (uEl) uEl.textContent = url;
  if (nEl) nEl.textContent = note;
  openModalById("modal-vault-checkout");
}

function openUpgradeCheckout(packageSlug) {
  const pkg = getPackageBySlug(packageSlug);
  if (!pkg || pkg.status !== "available") return;

  if (!isPlaceholderCheckoutUrl(pkg.lynkCheckoutUrl)) {
    window.open(pkg.lynkCheckoutUrl, "_blank", "noopener,noreferrer");
    return;
  }

  openInfoModal({
    heading: "Pratinjau Checkout",
    title: pkg.name,
    priceOrVersion: formatIdr(pkg.priceIdr),
    url: pkg.lynkCheckoutUrl,
    note: "Gunakan Gmail yang sama dengan akun Member Area Presetor.id kamu saat checkout di Lynk.id supaya kategori baru otomatis terbuka.",
  });
}

function setActiveSection(section, highlightCategory = "") {
  state.activeSection = section;
  state.highlightedBundleCategory = highlightCategory;
  document.querySelectorAll("[data-vault-menu]").forEach((btn) => {
    const active = btn.getAttribute("data-vault-menu") === section;
    btn.classList.toggle("is-active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
  renderVaultWorkspace();
  if (section === "download" && highlightCategory) {
    window.setTimeout(() => {
      document.getElementById(`bundle-card-${highlightCategory}`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 60);
  }
}

function setActiveCategory(category) {
  state.activeSection = "gaya";
  state.activeCategory = category;
  state.vaultExpanded = false;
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

function getEffectiveBundle(categoryId) {
  const local = getBundleByCategory(categoryId);
  const remote = state.serverBundlesByCategory.get(categoryId);
  if (!remote) return local;
  return {
    ...local,
    name: remote.bundle_name || local.name,
    version: remote.version || local.version,
    slashCommand: remote.slash_command || local.slashCommand,
    expiresAt: remote.expires_at || local.expiresAt,
  };
}

function renderMemberPromptModalContent() {
  const skill = state.selectedSkill;
  const bundle = getEffectiveBundle(skill.category);
  const prompts = buildSkillPrompts(skill, bundle);

  const customHint = document.getElementById("vault-custom-hint");
  const outputEl = document.getElementById("vault-prompt-output");

  document.querySelectorAll("[data-member-ptab]").forEach((tab) => {
    const active = Number(tab.getAttribute("data-member-ptab")) === state.activeMemberPromptTab;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });

  if (customHint) customHint.hidden = state.activeMemberPromptTab !== 3;

  let text = prompts.memberDirect;
  if (state.activeMemberPromptTab === 2) text = prompts.memberAskFirst;
  if (state.activeMemberPromptTab === 3) text = prompts.memberCustom;

  if (outputEl) outputEl.textContent = text;
}

function openStyleModal(skill) {
  state.selectedSkill = skill;
  state.activeMemberPromptTab = 1;

  const bundle = getEffectiveBundle(skill.category);
  const prompts = buildSkillPrompts(skill, bundle);

  const stage = document.getElementById("vault-modal-stage");
  const selectedLabel = document.getElementById("vault-selected-style");
  const metaEl = document.getElementById("vault-selected-meta");
  const slashEl = document.getElementById("vault-selected-slash");
  const descEl = document.getElementById("vault-selected-desc");
  const gotoBtn = document.getElementById("vault-goto-bundle-btn");
  const dlStatus = document.getElementById("vault-download-status");

  if (stage) {
    stage.textContent = "";
    stage.appendChild(buildPortraitPoster(skill, { showPlay: true, allowVideo: true }));
  }
  if (dlStatus) dlStatus.hidden = true;
  if (selectedLabel) selectedLabel.textContent = skill.title;
  if (metaEl) metaEl.textContent = `${bundle.name} • ${skill.version || bundle.version}`;
  if (slashEl) slashEl.textContent = prompts.slashCommand;
  if (descEl) descEl.textContent = skill.summary;
  if (gotoBtn) {
    gotoBtn.textContent = `Unduh ${bundle.name} ${bundle.version} di Menu Unduh Skill`;
    gotoBtn.onclick = () => {
      closeAllModals();
      setActiveSection("download", skill.category);
    };
  }

  renderMemberPromptModalContent();
  openModalById("modal-vault-style");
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

  const statusLine = document.getElementById("sidebar-member-status");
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
            : "Paket Aktif";
    } else if (state.viewMode === "locked") {
      pkgSummary.textContent = "Belum memiliki paket aktif";
    } else if (state.viewMode === "unauthenticated") {
      pkgSummary.textContent = "Masuk dengan akun Google";
    } else {
      pkgSummary.textContent = "Menunggu verifikasi Google";
    }
  }

  if (statusLine) {
    if (state.viewMode === "unlocked") {
      if (state.isDeveloper) {
        statusLine.className = "vault-status-line";
        statusLine.textContent = "Developer All-Access";
      } else if (state.hasAllAccess) {
        statusLine.className = "vault-status-line";
        statusLine.textContent = "All-Access Aktif";
      } else {
        statusLine.className = "vault-status-line vault-status-line--teal";
        statusLine.textContent = "Member Aktif";
      }
    } else if (state.viewMode === "locked") {
      statusLine.className = "vault-status-line vault-status-line--danger";
      statusLine.textContent = "Belum Member";
    } else if (state.viewMode === "error403") {
      statusLine.className = "vault-status-line vault-status-line--danger";
      statusLine.textContent = "Akses Terbatas";
    } else if (state.viewMode === "unauthenticated") {
      statusLine.className = "vault-status-line vault-status-line--muted";
      statusLine.textContent = "Belum Masuk";
    } else {
      statusLine.className = "vault-status-line vault-status-line--muted";
      statusLine.textContent = "Memeriksa sesi...";
    }
  }
}

function renderUpgradeBanner() {
  const banner = document.getElementById("vault-upgrade-banner");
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
  const catPkg = getPackageBySlug(cat.packageSlug);

  if (!isUnlocked) {
    banner.hidden = false;
    banner.className = "vault-upgrade-banner";
    if (title) {
      title.textContent =
        cat.id === "bonus"
          ? "Kategori Bonus eksklusif untuk Lifetime All-Access"
          : `Paket aktifmu belum mencakup kategori ${cat.name}`;
    }
    if (desc) {
      desc.textContent =
        cat.status === "coming_soon"
          ? `Kategori ${cat.name} sedang disiapkan. Upgrade ke Lifetime All-Access (${formatIdr(allAccessPkg.priceIdr)}) agar otomatis terbuka saat rilis plus Bonus.`
          : `Buka kategori ${cat.name} dengan mengambil ${catPkg.name} (${formatIdr(catPkg.priceIdr)}) atau upgrade ke Lifetime All-Access (${formatIdr(allAccessPkg.priceIdr)}).`;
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
    if (title) title.textContent = `${cat.bundleName} sedang disiapkan`;
    if (desc) {
      desc.textContent =
        "Paket Lifetime kamu sudah mencakup kategori ini. Begitu dirilis, file unduhan otomatis aktif di Menu Unduh Skill tanpa biaya tambahan.";
    }
    if (cta) cta.hidden = true;
    return;
  }

  banner.hidden = true;
}

async function handleBundleDownload(bundle, btn, statusNode) {
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Menyiapkan tautan unduh...";

  if (!isSupabaseConfigured()) {
    if (!isPlaceholderCheckoutUrl(bundle.gdriveDownloadUrl)) {
      window.open(bundle.gdriveDownloadUrl, "_blank", "noopener,noreferrer");
    } else {
      openInfoModal({
        heading: `${bundle.name} (${bundle.version})`,
        title: `Slash Command ${bundle.slashCommand}`,
        priceOrVersion: bundle.expiresAt ? `EXPIRES_AT: ${bundle.expiresAt}` : bundle.version,
        url: bundle.gdriveDownloadUrl || "Tautan unduhan paket belum diisi",
        note: "Saat aktif di produksi, tombol ini langsung membuka tautan unduhan file paket terbaru setelah verifikasi akun.",
      });
    }
    btn.disabled = false;
    btn.textContent = orig;
    return;
  }

  try {
    const res = await requestBundleDriveDownload(bundle.category, state.accessToken);
    if (res?.downloadUrl) {
      if (isPlaceholderCheckoutUrl(res.downloadUrl)) {
        openInfoModal({
          heading: `${res.bundleName || bundle.name} (${res.version || bundle.version})`,
          title: "Tautan Unduhan Belum Diisi Admin",
          priceOrVersion: res.expiresAt ? `EXPIRES_AT: ${res.expiresAt}` : res.version || "",
          url: res.downloadUrl,
          note: "Admin perlu memperbarui tautan unduhan paket di database untuk kategori ini.",
        });
      } else {
        window.open(res.downloadUrl, "_blank", "noopener,noreferrer");
        if (statusNode) {
          statusNode.hidden = false;
          statusNode.textContent = `Membuka tautan unduhan ${res.bundleName} (${res.version}).`;
        }
      }
    }
  } catch (err) {
    if (err.status === 403) {
      const errMsg = document.getElementById("vault-error403-msg");
      if (errMsg && err.message) errMsg.textContent = err.message;
      state.viewMode = "error403";
      renderStateVisibility();
    } else if (statusNode) {
      statusNode.hidden = false;
      statusNode.textContent = err.message || "Gagal mengambil tautan unduhan.";
    }
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
}

function renderBundleDownloadMenu() {
  const grid = document.getElementById("vault-bundle-grid");
  if (!grid) return;
  grid.textContent = "";

  const allAccessPkg = getPackageBySlug("paket-all-access");

  MEMBER_BUNDLES.forEach((rawBundle) => {
    const bundle = getEffectiveBundle(rawBundle.category);
    const cat = getCategoryById(bundle.category);
    const catPkg = getPackageBySlug(cat.packageSlug);
    const isUnlocked = state.unlockedCategories.has(bundle.category);
    const isAvailable = bundle.status === "available";
    const isBonus = bundle.category === "bonus";

    const cardCls = [
      "bundle-card",
      isBonus ? "bundle-card--berry" : "",
      state.highlightedBundleCategory === bundle.category ? "is-highlighted" : "",
    ]
      .filter(Boolean)
      .join(" ");

    const card = createEl("article", cardCls);
    card.id = `bundle-card-${bundle.category}`;

    const top = createEl("div");

    // Clean single version tag ONLY
    const badgeRow = createEl("div", "skill-badge-row");
    badgeRow.appendChild(
      createEl(
        "span",
        isAvailable && isUnlocked
          ? "badge-teal"
          : isBonus
            ? "badge-sun"
            : !isUnlocked
              ? "badge-coral"
              : "badge-neutral",
        isAvailable && isUnlocked
          ? bundle.version
          : !isUnlocked
            ? "Terkunci"
            : "Segera Hadir"
      )
    );
    top.appendChild(badgeRow);

    top.appendChild(createEl("h2", "bundle-title", bundle.name));
    top.appendChild(createEl("p", "bundle-desc", bundle.releaseNote));

    // Clean metadata box: ONLY Slash Command & Batas Aktif (EXPIRES_AT)
    const metaGrid = createEl("div", "bundle-meta-grid");
    metaGrid.style.marginTop = "14px";

    const mSlash = createEl("div");
    mSlash.appendChild(createEl("span", "bundle-meta-label", "SLASH COMMAND"));
    mSlash.appendChild(createEl("span", "bundle-meta-value", bundle.slashCommand));
    metaGrid.appendChild(mSlash);

    const mExp = createEl("div");
    mExp.appendChild(createEl("span", "bundle-meta-label", "BATAS AKTIF (EXPIRES_AT)"));
    mExp.appendChild(
      createEl(
        "span",
        "bundle-meta-value",
        bundle.expiresAt ? bundle.expiresAt : "Mengikuti rilis"
      )
    );
    metaGrid.appendChild(mExp);

    top.appendChild(metaGrid);

    const expiryNote = createEl(
      "p",
      "offer-note",
      bundle.expiresAt
        ? "Akses Lifetime: jika batas aktif lewat, unduh versi terbaru di sini tanpa biaya tambahan."
        : `Kategori ${cat.name} otomatis aktif di sini saat dirilis.`
    );
    if (isBonus) expiryNote.style.color = "var(--text-on-berry-muted)";
    top.appendChild(expiryNote);

    const actions = createEl("div");
    actions.style.display = "grid";
    actions.style.gap = "8px";

    const statusNode = createEl("p", "offer-note");
    statusNode.hidden = true;
    statusNode.style.marginTop = "0";

    if (isAvailable && isUnlocked) {
      const dlBtn = createEl(
        "button",
        "btn btn-primary btn-full",
        `Unduh ${bundle.name} ${bundle.version}`
      );
      dlBtn.type = "button";
      dlBtn.addEventListener("click", () => handleBundleDownload(bundle, dlBtn, statusNode));
      actions.appendChild(dlBtn);
    } else if (!isUnlocked) {
      const targetPkg = !isBonus && catPkg && catPkg.status === "available" ? catPkg : allAccessPkg;
      const upBtn = createEl(
        "button",
        isBonus ? "btn btn-sun btn-pill btn-full" : "btn btn-ink btn-full",
        targetPkg.slug === "paket-all-access"
          ? `Upgrade Lifetime All-Access ${formatIdr(allAccessPkg.priceIdr)}`
          : `Buka ${targetPkg.name} ${formatIdr(targetPkg.priceIdr)}`
      );
      upBtn.type = "button";
      upBtn.addEventListener("click", () => openUpgradeCheckout(targetPkg.slug));
      actions.appendChild(upBtn);
    } else {
      const soonBtn = createEl("button", "btn btn-outline btn-full", "Segera Hadir (Sudah Tercakup Paketmu)");
      soonBtn.type = "button";
      soonBtn.disabled = true;
      actions.appendChild(soonBtn);
    }

    actions.appendChild(statusNode);
    card.appendChild(top);
    card.appendChild(actions);
    grid.appendChild(card);
  });
}

function renderVaultWorkspace() {
  const gayaSec = document.getElementById("vault-gaya-section");
  const dlSec = document.getElementById("vault-download-section");
  const guideSec = document.getElementById("vault-guide-section");
  const grid = document.getElementById("vault-style-grid");
  const descEl = document.getElementById("vault-category-desc");
  const favCount = document.getElementById("vault-count-fav");
  if (!grid) return;

  STYLE_CATEGORIES.forEach((cat) => {
    const catItems = SKILL_CATALOG.filter((s) => s.category === cat.id && s.status === "available");
    const countNode = document.getElementById(`vault-count-${cat.id}`);
    const lockNode = document.getElementById(`vault-lock-${cat.id}`);
    if (countNode) countNode.textContent = cat.status === "available" ? String(catItems.length) : "Segera";
    if (lockNode) lockNode.hidden = state.unlockedCategories.has(cat.id);
  });

  if (favCount) favCount.textContent = String(state.favorites.size);

  if (gayaSec) gayaSec.hidden = state.activeSection !== "gaya";
  if (dlSec) dlSec.hidden = state.activeSection !== "download";
  if (guideSec) guideSec.hidden = state.activeSection !== "guide";

  if (state.activeSection === "download") {
    renderBundleDownloadMenu();
    return;
  }
  if (state.activeSection !== "gaya") return;

  if (descEl) {
    if (state.activeCategory === "favorites") {
      descEl.textContent = "Daftar gaya favoritmu. Klik kartu video untuk membuka preview dan 3 pilihan prompt.";
    } else {
      const cat = getCategoryById(state.activeCategory);
      descEl.textContent = `${cat.summary} Klik kartu video untuk melihat preview & menyalin prompt.`;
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
      const hay = `${item.title} ${item.summary} ${item.inputType}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const moreWrap = document.getElementById("vault-more-wrap");
  const moreBtn = document.getElementById("vault-more-btn");

  if (list.length === 0) {
    if (moreWrap) moreWrap.hidden = true;
    if (state.activeCategory !== "favorites" && !q) {
      const cat = getCategoryById(state.activeCategory);
      const soon = createEl("div", "soon-stage-notice");
      const soonText = createEl("div");
      soonText.appendChild(createEl("h2", "soon-stage-title", `Kategori ${cat.name} segera hadir.`));
      soonText.appendChild(
        createEl(
          "p",
          "soon-stage-desc",
          state.unlockedCategories.has(cat.id)
            ? "Paketmu sudah mencakup kategori ini. Saat dirilis, seluruh gaya & tombol unduh otomatis aktif tanpa biaya tambahan."
            : "Upgrade ke Lifetime All-Access agar otomatis terbuka saat dirilis tanpa biaya tambahan."
        )
      );
      soon.appendChild(soonText);
      grid.appendChild(soon);
      return;
    }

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

  const hasMoreVault = !q && list.length > VAULT_INITIAL_LIMIT;
  const visibleList =
    hasMoreVault && !state.vaultExpanded ? list.slice(0, VAULT_INITIAL_LIMIT) : list;

  if (moreWrap && moreBtn) {
    moreWrap.hidden = !hasMoreVault;
    if (hasMoreVault) {
      const rem = list.length - VAULT_INITIAL_LIMIT;
      moreBtn.textContent = state.vaultExpanded
        ? "Tampilkan Lebih Sedikit"
        : `Lihat Selengkapnya (+${rem} gaya lainnya)`;
    }
  }

  visibleList.forEach((skill) => {
    const catUnlocked = state.unlockedCategories.has(skill.category);
    const isAvailable = skill.status === "available";
    const canUse = isAvailable && catUnlocked;
    const isFav = state.favorites.has(skill.id);

    const card = createEl("article", "skill-card skill-card--gallery");
    const stageWrap = createEl("div", "portrait-stage-wrap");

    const cardTrigger = createEl("button", "gallery-card-trigger");
    cardTrigger.type = "button";
    cardTrigger.disabled = !canUse && isAvailable && false;
    cardTrigger.setAttribute(
      "aria-label",
      canUse
        ? `Buka preview video dan 3 prompt untuk ${skill.title}`
        : !catUnlocked
          ? `${skill.title} terkunci, klik untuk upgrade paket`
          : `${skill.title} segera hadir`
    );

    const stage = createEl("div", "portrait-stage");
    const topRightSpacer = isAvailable ? createEl("span", "poster-top-spacer") : null;
    if (topRightSpacer) topRightSpacer.setAttribute("aria-hidden", "true");

    stage.appendChild(
      buildPortraitPoster(skill, {
        showPlay: canUse,
        topRightEl: topRightSpacer,
      })
    );

    const footer = createEl("div", "skill-card-footer");
    footer.appendChild(createEl("h3", "skill-name", skill.title));
    if (!catUnlocked) {
      footer.appendChild(createEl("span", "vault-status-line vault-status-line--muted", "Terkunci"));
    }

    cardTrigger.appendChild(stage);
    cardTrigger.appendChild(footer);

    if (canUse) {
      cardTrigger.addEventListener("click", () => openStyleModal(skill));
    } else if (!catUnlocked) {
      const cat = getCategoryById(skill.category);
      const catPkg = getPackageBySlug(cat.packageSlug);
      cardTrigger.addEventListener("click", () =>
        openUpgradeCheckout(catPkg && catPkg.status === "available" ? catPkg.slug : "paket-all-access")
      );
    } else {
      cardTrigger.disabled = true;
    }

    stageWrap.appendChild(cardTrigger);

    if (isAvailable) {
      const favBtn = createEl("button", isFav ? "fav-btn is-fav" : "fav-btn");
      favBtn.type = "button";
      favBtn.setAttribute("aria-pressed", isFav ? "true" : "false");
      favBtn.setAttribute(
        "aria-label",
        isFav ? `Hapus ${skill.title} dari Favoritku` : `Simpan ${skill.title} ke Favoritku`
      );
      favBtn.appendChild(createStarIconSvg(isFav));
      favBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(skill.id);
      });
      stageWrap.appendChild(favBtn);
    }

    card.appendChild(stageWrap);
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

  document.querySelectorAll("[data-member-ptab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.activeMemberPromptTab = Number(tab.getAttribute("data-member-ptab")) || 1;
      renderMemberPromptModalContent();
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
    const params = new URLSearchParams(window.location.search);
    const plan = params.get("plan") || "all-access";

    if (plan === "unauth") {
      state.userEmail = "";
      state.viewMode = "unauthenticated";
      renderStateVisibility();
      return;
    }

    state.userEmail = "erlanggasans021@gmail.com";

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
      state.activePackages = ["Lifetime Alight Motion"];
    } else if (plan === "video-editor") {
      state.hasAllAccess = false;
      state.unlockedCategories = new Set(["video-editor"]);
      state.activePackages = ["Lifetime Video Editor"];
    } else {
      state.hasAllAccess = true;
      state.unlockedCategories = new Set([
        "alight-motion",
        "video-editor",
        "animasi-2d",
        "animasi-3d",
        "bonus",
      ]);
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
  const ent = await fetchMemberEntitlement(session.access_token, state.userEmail);
  (ent.bundles || []).forEach((b) => state.serverBundlesByCategory.set(b.category_slug, b));

  if (!ent.isMember) {
    state.viewMode = "locked";
    renderStateVisibility();
    return;
  }

  state.isDeveloper = Boolean(ent.isDeveloper);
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

  document.getElementById("vault-more-btn")?.addEventListener("click", () => {
    state.vaultExpanded = !state.vaultExpanded;
    renderVaultWorkspace();
  });

  document.getElementById("vault-copy-prompt")?.addEventListener("click", handleCopyPrompt);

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
