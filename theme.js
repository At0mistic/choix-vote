(() => {
  const STORAGE_KEY = "choix-vote-theme";
  const root = document.documentElement;

  function storedTheme() {
    try {
      const value = window.localStorage.getItem(STORAGE_KEY);
      return value === "dark" || value === "light" ? value : null;
    } catch (error) {
      console.warn("Impossible de lire le thème enregistré.", error);
      return null;
    }
  }

  function preferredTheme() {
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;

    const toggle = document.querySelector("[data-theme-toggle]");
    if (!toggle) return;

    const isDark = theme === "dark";
    const label = toggle.querySelector("[data-theme-label]");
    const icon = toggle.querySelector("[data-theme-icon]");
    toggle.setAttribute("aria-pressed", String(isDark));
    toggle.setAttribute("aria-label", isDark ? "Activer le mode clair" : "Activer le mode sombre");
    if (label) label.textContent = isDark ? "Mode clair" : "Mode sombre";
    if (icon) icon.textContent = isDark ? "☀" : "☾";
  }

  function persistTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      console.warn("Impossible d’enregistrer le thème.", error);
    }
  }

  applyTheme(storedTheme() ?? preferredTheme());

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(root.dataset.theme);
    const toggle = document.querySelector("[data-theme-toggle]");
    toggle?.addEventListener("click", () => {
      const theme = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(theme);
      persistTheme(theme);
    });
  });
})();
