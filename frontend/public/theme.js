(() => {
  const root = document.documentElement;
  const theme = localStorage.getItem("theme") ?? "system";
  const dark =
    theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const scale = Number(localStorage.getItem("textScale")) || 100;

  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.largeText = String(scale >= 150);
  root.style.setProperty("--text-scale", String(scale / 100));
})();
