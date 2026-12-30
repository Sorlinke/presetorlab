/**
 * Presetor.id: XSS-Safe Portrait 9:16 Motion Poster & Safe YouTube/Google Drive Video Embed Renderer
 * Mendukung YouTube Shorts, youtu.be, watch?v=, embed, Google Drive preview, & fallback poster Coral Wave.
 * Zero innerHTML.
 */

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (typeof text === "string") node.textContent = text;
  return node;
}

export function createPlayIconSvg(size = 14) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  const poly = document.createElementNS(svgNS, "polygon");
  poly.setAttribute("points", "7,4 20,12 7,20");
  svg.appendChild(poly);
  return svg;
}

export function extractYouTubeId(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.startsWith("https://")) return null;
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();
    let id = "";
    if (host === "youtu.be") {
      id = u.pathname.replace(/^\/+/, "").split("/")[0];
    } else if (
      host === "www.youtube.com" ||
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "www.youtube-nocookie.com"
    ) {
      if (u.pathname.startsWith("/shorts/")) {
        id = u.pathname.slice("/shorts/".length).split("/")[0];
      } else if (u.pathname.startsWith("/embed/")) {
        id = u.pathname.slice("/embed/".length).split("/")[0];
      } else {
        id = u.searchParams.get("v") || "";
      }
    }
    if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) return id;
  } catch {
    return null;
  }
  return null;
}

export function getSafeEmbedUrl(rawUrl, autoplay = false) {
  if (typeof rawUrl !== "string" || !rawUrl.startsWith("https://")) return null;
  const ytId = extractYouTubeId(rawUrl);
  if (ytId) {
    const params = autoplay ? "autoplay=1&rel=0&modestbranding=1" : "rel=0&modestbranding=1";
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?${params}`;
  }
  try {
    const u = new URL(rawUrl);
    if (u.hostname.toLowerCase() === "drive.google.com") {
      const m = /\/file\/d\/([^/]+)/.exec(u.pathname);
      if (m) return `https://drive.google.com/file/d/${encodeURIComponent(m[1])}/preview`;
    }
  } catch {
    return null;
  }
  return null;
}

export function buildPortraitPoster(skill, options = {}) {
  const {
    showPlay = true,
    topRightEl = null,
    allowVideo = false,
    autoplay = false,
    isHeroPrimary = false,
  } = options;

  if (allowVideo && skill.previewVideoUrl && skill.previewVideoUrl.startsWith("https://")) {
    const embedUrl = getSafeEmbedUrl(skill.previewVideoUrl, autoplay);
    if (embedUrl) {
      const iframe = document.createElement("iframe");
      iframe.src = embedUrl;
      iframe.title = `Preview video ${skill.title}`;
      iframe.width = "360";
      iframe.height = "640";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.setAttribute("allowfullscreen", "");
      iframe.style.width = "100%";
      iframe.style.height = "100%";
      iframe.style.border = "0";
      return iframe;
    }
    const video = document.createElement("video");
    video.src = skill.previewVideoUrl;
    video.controls = true;
    video.playsInline = true;
    video.width = 360;
    video.height = 640;
    video.style.width = "100%";
    video.style.height = "100%";
    video.style.objectFit = "cover";
    return video;
  }

  const ytId = extractYouTubeId(skill.previewVideoUrl || "");
  const artClassMap = {
    mario: "art-mario",
    arsip: "art-arsip",
    blueprint: "art-blueprint",
    sketsa: "art-sketsa",
    geometrik: "art-geometrik",
    editorial: "art-editorial",
  };

  const root = el("div", `poster-root ${ytId ? "poster-root--yt" : artClassMap[skill.artwork] || "art-mario"}`);

  if (ytId) {
    const thumb = document.createElement("img");
    thumb.className = "poster-thumb-img";
    thumb.src = `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/hqdefault.jpg`;
    thumb.alt = `Preview video ${skill.title}`;
    thumb.width = 360;
    thumb.height = 640;
    if (isHeroPrimary) {
      thumb.setAttribute("fetchpriority", "high");
    } else {
      thumb.loading = "lazy";
    }
    root.appendChild(thumb);
    root.appendChild(el("div", "poster-scrim"));
  }

  const top = el("div", "poster-top");
  top.appendChild(el("span", "poster-chip", skill.code));
  if (topRightEl) {
    top.appendChild(topRightEl);
  } else {
    top.appendChild(el("span", "poster-chip", skill.version || "v1.0"));
  }
  root.appendChild(top);

  const center = el("div", "poster-center");
  if (ytId) {
    const playCenter = el("span", "poster-play-center");
    playCenter.appendChild(createPlayIconSvg(20));
    center.appendChild(playCenter);
  } else if (skill.artwork === "mario") {
    const stage3d = el("div", "art-mario-cube");
    stage3d.appendChild(el("div", "art-mario-badge", "3D PHOTO"));
    stage3d.appendChild(el("div", "art-mario-title", skill.title.toUpperCase()));
    stage3d.appendChild(el("div", "art-mario-bar", "ALIGHT MOTION • 60FPS"));
    center.appendChild(stage3d);
  } else if (skill.artwork === "arsip") {
    const sheet = el("div", "art-arsip-card");
    sheet.appendChild(el("div", "art-arsip-month", "BLANK SPACE"));
    const grid = el("div", "art-arsip-grid");
    for (let d = 1; d <= 14; d++) {
      grid.appendChild(el("span", d === 13 ? "art-arsip-hot" : "", String(d)));
    }
    sheet.appendChild(grid);
    center.appendChild(sheet);
    center.appendChild(el("span", "art-arsip-sub", "Motion Edit"));
  } else {
    const box = el("div", "art-bp-frame");
    box.appendChild(el("div", "art-bp-ring", "60"));
    box.appendChild(el("div", "art-bp-title", skill.title.toUpperCase()));
    center.appendChild(box);
  }
  root.appendChild(center);

  const bottom = el("div", "poster-bottom");
  if (!ytId && showPlay && skill.status === "available") {
    const play = el("span", "poster-play-badge");
    play.appendChild(createPlayIconSvg(13));
    bottom.appendChild(play);
  } else {
    bottom.appendChild(el("span", "poster-bottom-label", skill.heroLabel || skill.code));
  }
  bottom.appendChild(el("span", "poster-bottom-label", ytId ? "9:16 VIDEO" : skill.duration));
  root.appendChild(bottom);

  return root;
}
