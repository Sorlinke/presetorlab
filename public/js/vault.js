/**
 * PresetorLab v2.0 — Member Skill Vault Controller (/vault)
 * Menu bersih tanpa duplikat: Gaya (tab Alight Motion & ★ Favoritku) + Panduan.
 */

import {
  LYNK_CONFIG,
  SKILL_CATALOG,
  isPlaceholderCheckoutUrl,
} from "./config.js";
import { initThemeToggle } from "./theme.js";
import {
  PROMPT_RATIOS,
  PROMPT_TEMPOS,
  PROMPT_DURATIONS,
  buildPrompt,
} from "./prompt-builder.js";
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
  activeSection: "gaya", // 'gaya' | 'guide'
  activeCategory: "alight-motion", // 'alight-motion' | 'favorites'
  userEmail: "",
  accessToken: "",
  selectedSkill: SKILL_CATALOG[0],
  ratio: "9:16",
  tempo: "punchy",
  duration: "15s",
  topic: "",
  favorites: new Set(),
  serverAssetsByPackId: new Map(),
};

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === "string") el.textContent = text;
  return el;
}

function createPlayIconSvg() {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  const poly = document.createElementNS(svgNS, "polygon");
  poly.setAttribute("points", "6,4 20,12 6,20");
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
    // Ignore storage write failure
  }
  renderVaultWorkspace();
}

function setActiveSection(section) {
  state.activeSection = section;
  document.querySelectorAll("[data-vault-menu]").forEach((b) => {
    b.classList.toggle("is-active", b.getAttribute("data-vault-menu") === section);
  });
  renderVaultWorkspace();
}

function setActiveCategory(category) {
  state.activeSection = "gaya";
  state.activeCategory = category;
  document.querySelectorAll("[data-vault-menu]").forEach((b) => {
    b.classList.toggle("is-active", b.getAttribute("data-vault-menu") === "gaya");
  });
  document.querySelectorAll("[data-vault-tab]").forEach((t) => {
    const active = t.getAttribute("data-vault-tab") === category;
    t.classList.toggle("is-active", active);
    t.setAttribute("aria-selected", active ? "true" : "false");
  });
  renderVaultWorkspace();
}

function openStyleModal(skill) {
  state.selectedSkill = skill;
  updateVaultPromptModal();
  const modal = document.getElementById("modal-vault-style");
  if (modal) {
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modal.querySelector("[data-modal-close]")?.focus();
  }
}

function closeStyleModal() {
  const modal = document.getElementById("modal-vault-style");
  if (modal) modal.hidden = true;
  document.body.style.overflow = "";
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
  const emailEl = document.getElementById("sidebar-user-email");

  if (emailEl) emailEl.textContent = state.userEmail || "Belum masuk akun";
  if (statusBadge) {
    if (state.viewMode === "unlocked") {
      statusBadge.className = "badge-green";
      statusBadge.textContent = "MEMBER LIFETIME AKTIF";
    } else if (state.viewMode === "locked") {
      statusBadge.className = "badge-danger";
      statusBadge.textContent = "BELUM MEMBER (RLS 0 BARIS)";
    } else if (state.viewMode === "error403") {
      statusBadge.className = "badge-danger";
      statusBadge.textContent = "TAUTAN HABIS (403)";
    } else {
      statusBadge.className = "badge-neutral";
      statusBadge.textContent = "MEMERIKSA SESI...";
    }
  }
}

function renderChipGroup(containerId, items, activeId, onSelect) {
  const wrap = document.getElementById(containerId);
  if (!wrap) return;
  wrap.textContent = "";
  items.forEach((item) => {
    const btn = createEl("button", "choice-chip", item.label);
    btn.type = "button";
    btn.setAttribute("aria-pressed", item.id === activeId ? "true" : "false");
    if (item.id === activeId) btn.classList.add("is-active");
    btn.addEventListener("click", () => onSelect(item.id));
    wrap.appendChild(btn);
  });
}

function updateVaultPromptModal() {
  const skill = state.selectedSkill;
  const asset = state.serverAssetsByPackId.get(skill.id);

  const stage = document.getElementById("vault-modal-stage");
  const selectedLabel = document.getElementById("vault-selected-style");
  const zipMeta = document.getElementById("vault-selected-zip");
  const promptOut = document.getElementById("vault-prompt-output");
  const changelogOut = document.getElementById("vault-changelog");
  const dlStatus = document.getElementById("vault-download-status");

  if (stage) {
    stage.textContent = "";
    if (skill.previewVideoUrl && skill.previewVideoUrl.startsWith("https://")) {
      const video = document.createElement("video");
      video.src = skill.previewVideoUrl;
      video.controls = true;
      video.playsInline = true;
      video.style.width = "100%";
      video.style.height = "100%";
      video.style.objectFit = "cover";
      stage.appendChild(video);
    } else {
      stage.appendChild(createEl("div", "stage-grid-lines"));
      const top = createEl("div", "portrait-stage-top");
      top.appendChild(createEl("span", "stage-chip", skill.code));
      top.appendChild(createEl("span", "stage-chip", "9:16"));
      stage.appendChild(top);
      const center = createEl("div", "stage-visual");
      const play = createEl("span", "stage-play-btn");
      play.appendChild(createPlayIconSvg());
      center.appendChild(play);
      stage.appendChild(center);
      const footer = createEl("div", "stage-footer-bar");
      footer.appendChild(createEl("span", "", skill.title));
      footer.appendChild(createEl("span", "", skill.duration));
      stage.appendChild(footer);
    }
  }

  if (dlStatus) dlStatus.hidden = true;
  if (selectedLabel) selectedLabel.textContent = `${skill.code} ${skill.title}`;
  if (zipMeta) {
    const fname = asset?.zip_filename || skill.zipFilename;
    const fsize = asset?.zip_size_kb || skill.zipSizeKb;
    zipMeta.textContent = `${fname} (${fsize} KB • Signed URL 60s)`;
  }
  if (promptOut) {
    promptOut.textContent = buildPrompt({
      skill,
      ratioId: state.ratio,
      tempoId: state.tempo,
      durationId: state.duration,
      topic: state.topic,
    });
  }
  if (changelogOut) changelogOut.textContent = asset?.changelog || skill.changelog;

  const rerenderChips = () => {
    renderChipGroup("vault-ratio-chips", PROMPT_RATIOS, state.ratio, (id) => {
      state.ratio = id;
      rerenderChips();
      updateVaultPromptModal();
    });
    renderChipGroup("vault-tempo-chips", PROMPT_TEMPOS, state.tempo, (id) => {
      state.tempo = id;
      rerenderChips();
      updateVaultPromptModal();
    });
    renderChipGroup("vault-duration-chips", PROMPT_DURATIONS, state.duration, (id) => {
      state.duration = id;
      rerenderChips();
      updateVaultPromptModal();
    });
  };
  rerenderChips();
}

function renderVaultWorkspace() {
  const gayaSec = document.getElementById("vault-gaya-section");
  const guideSec = document.getElementById("vault-guide-section");
  const grid = document.getElementById("vault-style-grid");
  const countEl = document.getElementById("vault-skill-count");
  const amCount = document.getElementById("vault-count-am");
  const favCount = document.getElementById("vault-count-fav");
  if (!grid) return;

  if (amCount) amCount.textContent = String(SKILL_CATALOG.length);
  if (favCount) favCount.textContent = String(state.favorites.size);
  if (countEl) countEl.textContent = `${SKILL_CATALOG.length} SKILL TERBUKA`;

  if (gayaSec) gayaSec.hidden = state.activeSection !== "gaya";
  if (guideSec) guideSec.hidden = state.activeSection !== "guide";
  if (state.activeSection !== "gaya") return;

  grid.textContent = "";
  const list =
    state.activeCategory === "favorites"
      ? SKILL_CATALOG.filter((s) => state.favorites.has(s.id))
      : SKILL_CATALOG;

  if (list.length === 0) {
    grid.appendChild(createEl("p", "section-desc", "Belum ada gaya favorit. Klik bintang (★) di kartu Alight Motion untuk menandainya."));
    return;
  }

  list.forEach((skill, idx) => {
    const card = createEl("article", "skill-card");
    card.style.animationDelay = `${idx * 45}ms`;

    const stage = createEl("div", "portrait-stage");
    stage.appendChild(createEl("div", "stage-grid-lines"));

    const top = createEl("div", "portrait-stage-top");
    top.appendChild(createEl("span", "stage-chip", skill.code));

    const favBtn = createEl("button", state.favorites.has(skill.id) ? "fav-btn is-fav" : "fav-btn", "★");
    favBtn.type = "button";
    favBtn.setAttribute("aria-label", `Tandai ${skill.title} sebagai Favoritku`);
    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(skill.id);
    });
    top.appendChild(favBtn);
    stage.appendChild(top);

    const footer = createEl("div", "stage-footer-bar");
    footer.appendChild(createEl("span", "", "9:16"));
    footer.appendChild(createEl("span", "", skill.duration));
    stage.appendChild(footer);

    stage.addEventListener("click", () => openStyleModal(skill));

    const body = createEl("div", "skill-body");
    body.appendChild(createEl("h3", "skill-name", skill.title));

    const useBtn = createEl("button", "btn btn-primary btn-sm btn-full", "✦ Pakai gaya ini");
    useBtn.type = "button";
    useBtn.addEventListener("click", () => openStyleModal(skill));

    body.appendChild(useBtn);
    card.appendChild(stage);
    card.appendChild(body);
    grid.appendChild(card);
  });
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
      statusEl.textContent = `Siap mengunduh ${state.selectedSkill.zipFilename} (Signed URL 60s).`;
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
        statusEl.textContent = `Mengunduh ${res.filename} (berlaku ${res.expiresIn}s).`;
      }
    }
  } catch (err) {
    if (err.status === 403) {
      closeStyleModal();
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

function initDevPreviewBar() {
  const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.protocol === "file:";
  const devBar = document.getElementById("vault-dev-bar");
  if (!devBar || isSupabaseConfigured() || !isLocal) return;

  devBar.hidden = false;
  devBar.querySelectorAll("[data-dev-state]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeStyleModal();
      state.viewMode = btn.getAttribute("data-dev-state");
      renderStateVisibility();
      if (state.viewMode === "unlocked") renderVaultWorkspace();
    });
  });
}

async function bootstrapVault() {
  initThemeToggle();
  loadFavorites();
  initSidebarAndTabs();
  initDevPreviewBar();

  captureSessionFromUrlHash();
  const session = getStoredSession();

  if (!isSupabaseConfigured()) {
    state.userEmail = "alvin@gmail.com";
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

  state.viewMode = "unlocked";
  renderStateVisibility();
  renderVaultWorkspace();
}

document.addEventListener("DOMContentLoaded", () => {
  bootstrapVault();

  const topicInput = document.getElementById("vault-topic-input");
  if (topicInput) {
    topicInput.addEventListener("input", () => {
      state.topic = topicInput.value;
      updateVaultPromptModal();
    });
  }

  const copyBtn = document.getElementById("vault-copy-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const orig = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(document.getElementById("vault-prompt-output")?.textContent || "");
        copyBtn.textContent = "✓ Prompt Tersalin";
        copyBtn.classList.add("btn-tertiary");
      } catch {
        copyBtn.textContent = "Salin manual";
      }
      window.setTimeout(() => {
        copyBtn.textContent = orig;
        copyBtn.classList.remove("btn-tertiary");
      }, 2000);
    });
  }

  document.getElementById("vault-download-btn")?.addEventListener("click", handleZipDownload);
  document.getElementById("vault-retry-download")?.addEventListener("click", () => {
    state.viewMode = "unlocked";
    renderStateVisibility();
    openStyleModal(state.selectedSkill);
  });
  document.getElementById("vault-logout-btn")?.addEventListener("click", () => {
    clearStoredSession();
    window.location.assign("/");
  });
  document.getElementById("vault-login-btn")?.addEventListener("click", () => startGoogleOAuth("/vault"));
  document.getElementById("vault-upgrade-member")?.addEventListener("click", () => {
    if (!isPlaceholderCheckoutUrl(LYNK_CONFIG.memberLifetimeUrl)) {
      window.open(LYNK_CONFIG.memberLifetimeUrl, "_blank", "noopener,noreferrer");
    } else {
      window.location.assign("/#jadi-member");
    }
  });

  document.querySelectorAll("[data-modal-close]").forEach((btn) => btn.addEventListener("click", closeStyleModal));
  document.getElementById("modal-vault-style")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeStyleModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeStyleModal();
  });
});
