import { useSyncExternalStore } from "react";

export type Theme = "system" | "light" | "dark";

const root = document.documentElement;
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<() => void>();

const getTheme = () => (localStorage.getItem("theme") as Theme | null) ?? "system";

const getTextScale = () => Number(localStorage.getItem("textScale")) || 100;

const apply = () => {
  const theme = getTheme();
  const scale = getTextScale();
  const dark = theme === "dark" || (theme === "system" && systemDark.matches);

  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.largeText = String(scale >= 150);
  root.style.setProperty("--text-scale", String(scale / 100));
  listeners.forEach((listener) => listener());
};

systemDark.addEventListener("change", apply);
window.addEventListener("storage", apply);

const save = (name: string, value: string) => {
  localStorage.setItem(name, value);
  apply();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useAppearance = () => ({
  theme: useSyncExternalStore(subscribe, getTheme),
  textScale: useSyncExternalStore(subscribe, getTextScale),
  setTheme: (theme: Theme) => save("theme", theme),
  setTextScale: (scale: number) => save("textScale", String(scale)),
});
