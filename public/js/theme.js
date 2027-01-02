/**
 * Presetor.id: Dual Theme Manager (Warm Paper Light Default + Obsidian Dark Toggle)
 */

const THEME_STORAGE_KEY = "presetorid_theme_v1";

export function getSavedTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return "light";
}

export function applyTheme(theme) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  document.documentElement.style.colorScheme = next;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Abaikan jika penyimpanan dibatasi
  }
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    btn.setAttribute(
      "aria-label",
      next === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap"
    );
    const label = btn.querySelector("[data-theme-label]");
    if (label) {
      label.textContent = next === "dark" ? "Dark" : "Light";
    }
    const sunIcon = btn.querySelector("[data-icon-sun]");
    const moonIcon = btn.querySelector("[data-icon-moon]");
    if (sunIcon) sunIcon.toggleAttribute("hidden", next === "dark");
    if (moonIcon) moonIcon.toggleAttribute("hidden", next !== "dark");
  });
  return next;
}

export function initThemeToggle() {
  applyTheme(getSavedTheme());
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(current === "light" ? "dark" : "light");
    });
  });
}
