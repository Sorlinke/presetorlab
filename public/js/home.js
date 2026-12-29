/**
 * PresetorLab v2.0 — Home Page Controller (Split 9:16 Preview Modal, Discount Pricing, XSS-Safe)
 * Catatan: Fitur Racik Prompt eksklusif untuk Member di /vault.
 */

import {
  LYNK_CONFIG,
  SKILL_CATALOG,
  formatIdr,
  getDiscountPercent,
  isPlaceholderCheckoutUrl,
} from "./config.js";
import { initThemeToggle } from "./theme.js";
import {
  captureSessionFromUrlHash,
  getStoredSession,
  fetchVerifiedUser,
  fetchMemberEntitlement,
  startGoogleOAuth,
  isSupabaseConfigured,
} from "./supabase-client.js";

const state = {
  isMemberActive: false,
  userEmail: "",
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

function handleCheckout(itemTitle, priceIdr, checkoutUrl, isMember) {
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
  if (urlEl) urlEl.textContent = checkoutUrl;
  if (noteEl) {
    noteEl.textContent = isMember
      ? "Gunakan Gmail aktif di Lynk.id agar akses /vault terbuka otomatis."
      : "Checkout langsung di Lynk.id tanpa login website.";
  }
  openModal("modal-checkout-preview");
}

function openVideoPreview(skill) {
  const codeEl = document.getElementById("preview-modal-code");
  const titleEl = document.getElementById("preview-modal-title");
  const metaEl = document.getElementById("preview-modal-meta");
  const descEl = document.getElementById("preview-modal-desc");
  const origPriceEl = document.getElementById("preview-modal-original-price");
  const discountEl = document.getElementById("preview-modal-discount");
  const priceEl = document.getElementById("preview-modal-price");
  const container = document.getElementById("preview-modal-stage");
  const buyBtn = document.getElementById("preview-modal-buy");

  const discPct = getDiscountPercent(skill.originalPriceIdr, skill.priceIdr);

  if (codeEl) codeEl.textContent = `${skill.code} • ${skill.version}`;
  if (titleEl) titleEl.textContent = skill.title;
  if (metaEl) metaEl.textContent = `9:16 • ${skill.duration}`;
  if (descEl) descEl.textContent = skill.summary;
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
    if (skill.previewVideoUrl && skill.previewVideoUrl.startsWith("https://")) {
      const video = document.createElement("video");
      video.src = skill.previewVideoUrl;
      video.controls = true;
      video.playsInline = true;
      video.style.width = "100%";
      video.style.height = "100%";
      video.style.objectFit = "cover";
      container.appendChild(video);
    } else {
      container.appendChild(createEl("div", "stage-grid-lines"));
      const topBar = createEl("div", "portrait-stage-top");
      topBar.appendChild(createEl("span", "stage-chip", skill.code));
      topBar.appendChild(createEl("span", "stage-chip", "9:16"));
      container.appendChild(topBar);

      const center = createEl("div", "stage-visual");
      const play = createEl("span", "stage-play-btn");
      play.appendChild(createPlayIconSvg());
      center.appendChild(play);
      container.appendChild(center);

      const footer = createEl("div", "stage-footer-bar");
      footer.appendChild(createEl("span", "", skill.title));
      footer.appendChild(createEl("span", "", skill.duration));
      container.appendChild(footer);
    }
  }

  if (buyBtn) {
    if (state.isMemberActive) {
      buyBtn.textContent = "Buka di Vault →";
      buyBtn.onclick = () => window.location.assign("/vault");
    } else {
      buyBtn.textContent = `Beli (${formatIdr(skill.priceIdr)})`;
      buyBtn.onclick = () => {
        closeAllModals();
        handleCheckout(`${skill.code} ${skill.title}`, skill.priceIdr, skill.lynkCheckoutUrl, false);
      };
    }
  }

  openModal("modal-video-preview");
}

function renderCatalog() {
  const grid = document.getElementById("catalog-grid");
  if (!grid) return;
  grid.textContent = "";

  const homeItems = SKILL_CATALOG.filter((item) => item.showOnHome);
  homeItems.forEach((skill, idx) => {
    const card = createEl("article", "skill-card");
    card.style.animationDelay = `${idx * 55}ms`;

    const stage = createEl("div", "portrait-stage");
    stage.setAttribute("role", "button");
    stage.setAttribute("tabindex", "0");
    stage.setAttribute("aria-label", `Putar preview ${skill.code} ${skill.title}`);

    stage.appendChild(createEl("div", "stage-grid-lines"));

    const topBar = createEl("div", "portrait-stage-top");
    topBar.appendChild(createEl("span", "stage-chip", skill.code));
    topBar.appendChild(createEl("span", "stage-chip", "9:16"));
    stage.appendChild(topBar);

    const centerVisual = createEl("div", "stage-visual");
    const playBtn = createEl("span", "stage-play-btn");
    playBtn.appendChild(createPlayIconSvg());
    centerVisual.appendChild(playBtn);
    stage.appendChild(centerVisual);

    const footerBar = createEl("div", "stage-footer-bar");
    footerBar.appendChild(createEl("span", "", skill.title));
    footerBar.appendChild(createEl("span", "", skill.duration));
    stage.appendChild(footerBar);

    const triggerPreview = () => openVideoPreview(skill);
    stage.addEventListener("click", triggerPreview);
    stage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerPreview();
      }
    });

    const body = createEl("div", "skill-body");
    const metaRow = createEl("div", "skill-meta-row");
    metaRow.style.alignItems = "flex-start";
    metaRow.appendChild(createEl("span", "skill-code", skill.code));

    // Discount Price Stack (strikethrough + % badge on top, final price below)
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

    const title = createEl("h3", "skill-name", skill.title);

    const actions = createEl("div", "skill-actions");
    const buyBtn = createEl(
      "button",
      state.isMemberActive ? "btn btn-tertiary btn-sm btn-full" : "btn btn-primary btn-sm btn-full",
      state.isMemberActive ? "Buka di Vault →" : "Beli"
    );
    buyBtn.type = "button";
    buyBtn.addEventListener("click", () => {
      if (state.isMemberActive) {
        window.location.assign("/vault");
      } else {
        handleCheckout(`${skill.code} ${skill.title}`, skill.priceIdr, skill.lynkCheckoutUrl, false);
      }
    });

    actions.appendChild(buyBtn);

    body.appendChild(metaRow);
    body.appendChild(title);
    body.appendChild(actions);

    card.appendChild(stage);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

function initFaq() {
  document.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      trigger.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) panel.hidden = expanded;
    });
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

  document.querySelectorAll("[data-auth-trigger]").forEach((btn) => {
    btn.textContent = "Buka Vault";
  });
  renderCatalog();
}

function initEvents() {
  document.querySelectorAll("[data-buy-member]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeAllModals();
      handleCheckout(
        "Member Lifetime All-Access",
        LYNK_CONFIG.memberLifetimePriceIdr,
        LYNK_CONFIG.memberLifetimeUrl,
        true
      );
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
          msg.textContent = "Mengarahkan ke /vault...";
        }
        window.setTimeout(() => window.location.assign("/vault"), 400);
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
  renderCatalog();
  initFaq();
  initEvents();
  syncAuthState();
});
