try {
  var savedTheme = window.localStorage.getItem("presetorid_theme_v1");
  if (savedTheme === "dark" || savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", savedTheme);
  }
} catch (err) {
  // Abaikan jika localStorage dibatasi
}
