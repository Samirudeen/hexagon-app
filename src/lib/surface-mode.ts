"use client";

import { useEffect, useState } from "react";
import type { ResolvedSurface, SurfaceMode, ThemePreset } from "@/types/portfolio";

export const SURFACE_STORAGE_KEY = "hx_surface_mode";
export const THEME_STORAGE_KEY = "hx_theme";

export const VALID_SURFACE_MODES = new Set<SurfaceMode>([
  "light",
  "gray",
  "dark",
  "system",
]);

export const VALID_THEMES = new Set<ThemePreset>([
  "lilac",
  "amethyst",
  "orchid",
  "ultraviolet",
  "olive",
]);

export function resolveSurfaceMode(
  mode: SurfaceMode,
  systemPref: "light" | "dark"
): ResolvedSurface {
  if (mode === "system") {
    return systemPref === "light" ? "light" : "dark";
  }
  return mode;
}

export function useSurfaceMode(defaultMode: SurfaceMode = "dark") {
  const safeDefault: SurfaceMode = VALID_SURFACE_MODES.has(defaultMode)
    ? defaultMode
    : "dark";

  const [surfaceMode, setSurfaceModeState] = useState<SurfaceMode>(safeDefault);
  const [systemPref, setSystemPref] = useState<"light" | "dark">("dark");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SURFACE_STORAGE_KEY) as SurfaceMode | null;
      if (saved && VALID_SURFACE_MODES.has(saved)) {
        queueMicrotask(() => setSurfaceModeState(saved));
      }
    } catch {
      // ignore storage access errors
    }

    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const syncPref = () => {
      const next: "light" | "dark" = mq.matches ? "dark" : "light";
      queueMicrotask(() => setSystemPref(next));
    };

    syncPref();
    mq.addEventListener("change", syncPref);
    return () => mq.removeEventListener("change", syncPref);
  }, []);

  const resolvedSurface = resolveSurfaceMode(surfaceMode, systemPref);

  useEffect(() => {
    document.documentElement.setAttribute("data-surface", resolvedSurface);
    document.documentElement.style.colorScheme =
      resolvedSurface === "light" ? "light" : "dark";
  }, [resolvedSurface]);

  const setSurfaceMode = (next: SurfaceMode) => {
    setSurfaceModeState(next);
    try {
      localStorage.setItem(SURFACE_STORAGE_KEY, next);
    } catch {
      // ignore storage access errors
    }
  };

  return { surfaceMode, resolvedSurface, systemPref, setSurfaceMode };
}
