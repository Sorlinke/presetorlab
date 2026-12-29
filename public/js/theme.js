/**
 * PresetorLab v2.0 — Dual Theme Manager (Dark #16161a / Light #f6f7fb)
 */

const THEME_STORAGE_KEY = "presetorlab_theme";

export function getSavedTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return "dark";
}

export function applyTheme(theme) {
  const next = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage write errors
  }
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.setAttribute("aria-pressed", next === "light" ? "true" : "false");
    const icon = btn.querySelector("[data-theme-icon]");
    if (icon) {
      icon.textContent = next === "light" ? "☀" : "☾";
    }
    const label = btn.querySelector("[data-theme-label]");
    if (label) {
      label.textContent = next === "light" ? "Light" : "Dark";
    }
  });
  return next;
}

export function initThemeToggle() {
  applyTheme(getSavedTheme());
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  });
}
