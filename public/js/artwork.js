/**
 * Presetor.id: XSS-Safe Portrait 9:16 Motion Poster & Safe Video Embed Renderer
 * Mendukung video MP4/WebM langsung, embed iframe YouTube/Google Drive aman,
 * serta fallback artwork poster Coral Wave murni tanpa innerHTML.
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

function getSafeEmbedUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.startsWith("https://")) return null;
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();
    if (host === "www.youtube.com" || host === "youtube.com" || host === "www.youtube-nocookie.com") {
      if (u.pathname.startsWith("/embed/")) return rawUrl;
      const vid = u.searchParams.get("v");
      if (vid) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}`;
    }
    if (host === "youtu.be" && u.pathname.length > 1) {
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(u.pathname.slice(1))}`;
    }
    if (host === "drive.google.com") {
      const m = /\/file\/d\/([^/]+)/.exec(u.pathname);
      if (m) return `https://drive.google.com/file/d/${encodeURIComponent(m[1])}/preview`;
    }
  } catch {
    return null;
  }
  return null;
}

export function buildPortraitPoster(skill, options = {}) {
  const { showPlay = true, topRightEl = null, allowVideo = false } = options;

  if (allowVideo && skill.previewVideoUrl && skill.previewVideoUrl.startsWith("https://")) {
    const embedUrl = getSafeEmbedUrl(skill.previewVideoUrl);
    if (embedUrl) {
      const iframe = document.createElement("iframe");
      iframe.src = embedUrl;
      iframe.title = `Preview video ${skill.title}`;
      iframe.width = "360";
      iframe.height = "640";
      iframe.allow = "autoplay; encrypted-media; picture-in-picture";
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

  const artClassMap = {
    mario: "art-mario",
    arsip: "art-arsip",
    blueprint: "art-blueprint",
    sketsa: "art-sketsa",
    geometrik: "art-geometrik",
    editorial: "art-editorial",
    "coming-2d-a": "art-coming-2d",
    "coming-2d-b": "art-coming-2d",
    "coming-mg-a": "art-coming-mg",
    "coming-mg-b": "art-coming-mg",
    "coming-bonus-a": "art-coming-bonus",
    "coming-bonus-b": "art-coming-bonus",
  };

  const root = el("div", `poster-root ${artClassMap[skill.artwork] || "art-arsip"}`);

  const top = el("div", "poster-top");
  top.appendChild(el("span", "poster-chip", skill.code));
  if (topRightEl) {
    top.appendChild(topRightEl);
  } else if (skill.status === "coming_soon") {
    top.appendChild(
      el(
        "span",
        skill.category === "bonus" ? "poster-chip poster-chip--sun" : "poster-chip poster-chip--soon",
        skill.category === "bonus" ? "ALL-ACCESS" : "SEGERA HADIR"
      )
    );
  } else {
    top.appendChild(el("span", "poster-chip", skill.version || "v8.0"));
  }
  root.appendChild(top);

  const center = el("div", "poster-center");

  if (skill.artwork === "mario") {
    const stage3d = el("div", "art-mario-cube");
    stage3d.appendChild(el("div", "art-mario-badge", "3D PHOTO"));
    stage3d.appendChild(el("div", "art-mario-title", "MARIO MOTION"));
    stage3d.appendChild(el("div", "art-mario-bar", "ORBIT • DEPTH • 60FPS"));
    center.appendChild(stage3d);
  } else if (skill.artwork === "arsip") {
    const sheet = el("div", "art-arsip-card");
    sheet.appendChild(el("div", "art-arsip-month", "FEBRUARI"));
    const grid = el("div", "art-arsip-grid");
    for (let d = 1; d <= 28; d++) {
      grid.appendChild(el("span", d === 28 ? "art-arsip-hot" : "", String(d)));
    }
    sheet.appendChild(grid);
    center.appendChild(sheet);
    center.appendChild(el("span", "art-arsip-sub", "Arsip Kinetic Cut"));
  } else if (skill.artwork === "blueprint") {
    const box = el("div", "art-bp-frame");
    box.appendChild(el("div", "art-bp-ring", "1.6x"));
    box.appendChild(el("div", "art-bp-title", "ZOOM CALLOUT"));
    center.appendChild(box);
  } else if (skill.artwork === "sketsa") {
    center.appendChild(el("div", "art-sketsa-hl", "Whip Cut Motion"));
    const bars = el("div", "art-sketsa-bars");
    bars.appendChild(el("span", "art-sketsa-cone"));
    bars.appendChild(el("span", "art-sketsa-cone"));
    bars.appendChild(el("span", "art-sketsa-cone"));
    center.appendChild(bars);
  } else if (skill.artwork === "geometrik") {
    center.appendChild(el("div", "art-geo-circle", "60"));
    center.appendChild(el("span", "art-geo-sub", "FPS KEYFRAME"));
  } else if (skill.artwork === "editorial") {
    const stack = el("div", "art-ed-stack");
    stack.appendChild(el("div", "art-ed-card", "01. Kartu Pembuka"));
    stack.appendChild(el("div", "art-ed-card", "02. Transisi Geser"));
    stack.appendChild(el("div", "art-ed-card", "03. Penutup Tajam"));
    center.appendChild(stack);
  } else {
    center.appendChild(
      el(
        "div",
        "art-soon-badge",
        skill.category === "bonus" ? "BONUS ALL-ACCESS\nSEGERA HADIR" : `${skill.title}\nSEGERA HADIR`
      )
    );
  }

  root.appendChild(center);

  const bottom = el("div", "poster-bottom");
  if (showPlay && skill.status === "available") {
    const play = el("span", "poster-play-badge");
    play.appendChild(createPlayIconSvg(13));
    bottom.appendChild(play);
  } else {
    bottom.appendChild(el("span", "poster-bottom-label", skill.heroLabel || skill.code));
  }
  bottom.appendChild(el("span", "poster-bottom-label", skill.duration));
  root.appendChild(bottom);

  return root;
}
